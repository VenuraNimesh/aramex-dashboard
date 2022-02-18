import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { Order } from 'app/models/order-model';
import { AngularFirestore } from '@angular/fire/firestore';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class RiderOrdersService {
  ordersArr: Array<any> = [];
  private ordersArr$ = new BehaviorSubject(this.ordersArr);
  subscription: any

  constructor(private http: HttpClient, private firestore: AngularFirestore) {
    // let userId = localStorage.getItem('userId');
    // console.log("UserID",userId)
    // let todayDate = new Date(Date.now()).toLocaleString();
    // let orderDate = (todayDate.split(",")[0]).replace(/[/]/g, "-");
    // console.log("orderDate",orderDate)

    // this.subscription = this.firestore.collection('rider-table').doc(userId).collection('orders').doc(orderDate)
    //   .snapshotChanges()
    //   .subscribe(doc => {
    //     this.ordersArr = [];
    //     const orderIDArray = doc.payload.data() as any;

    //     orderIDArray['ordersArray'].forEach(async orderDocID => {
    //       console.log('docID', orderDocID);
    //       await this.firestore.collection('order-table').doc(orderDocID).get().toPromise().then(doc => {
    //         const orderDoc = doc.data() as Order;
    //         this.ordersArr.push(orderDoc);
    //       })
    //       this.ordersArr$.next(this.ordersArr);
    //     })
    //   })
  }

  private orderData():void {
    let userId = localStorage.getItem('userId');
    console.log("UserID",userId)
    let todayDate = new Date(Date.now()).toLocaleString();
    let orderDate = (todayDate.split(",")[0]).replace(/[/]/g, "-");
    console.log("orderDate",orderDate)

    this.subscription = this.firestore.collection('rider-table').doc(userId).collection('orders').doc(orderDate)
      .snapshotChanges()
      .subscribe(doc => {
        this.ordersArr = [];
        const orderIDArray = doc.payload.data() as any;

        orderIDArray['ordersArray'].forEach(async orderDocID => {
          console.log('docID', orderDocID);
          await this.firestore.collection('order-table').doc(orderDocID).get().toPromise().then(doc => {
            const orderDoc = doc.data() as Order;
            this.ordersArr.push(orderDoc);
          })
          this.ordersArr$.next(this.ordersArr);
        })
      })
  }

  getAllRiderOrders(): Observable<any> {
    this.orderData();
    return this.ordersArr$.asObservable();
  }

  updateRiderOrders(updatingOrder) {
    return new Promise<void>((resolve, reject) => {
      this.firestore.collection('order-table').doc(updatingOrder.orderID)
      .update(updatingOrder)
      .then(() => {
        resolve();
      }).catch((err) => {
        console.log(err)
        reject(updatingOrder.orderID)
      })
    })
  }

}
