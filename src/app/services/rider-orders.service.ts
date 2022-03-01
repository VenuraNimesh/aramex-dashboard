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
    // const userId = localStorage.getItem('userId');
    // console.log('UserID', userId)
    // const todayDate = new Date(Date.now()).toLocaleString();
    // const orderDate = (todayDate.split(',')[0]).replace(/[/]/g, '-');
    // console.log('orderDate', orderDate)
    //
    // this.subscription = this.firestore.collection('rider-table').doc(userId).collection('orders').doc(orderDate)
    //   .snapshotChanges()
    //   .subscribe(async doc => {
    //     this.ordersArr = [];
    //     const orderIDArray = doc.payload.data() as any;
    //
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

  private orderData(): void {
    const userId = localStorage.getItem('userId');
    console.log('UserID', userId)
    const todayDate = new Date(Date.now()).toLocaleString();
    const orderDate = (todayDate.split(',')[0]).replace(/[/]/g, '-');
    console.log('orderDate', orderDate)

    this.subscription = this.firestore.collection('rider-table').doc(userId).collection('orders').doc(orderDate)
      .snapshotChanges()
      .subscribe(async doc => {
        this.ordersArr = [];
        const orderIDArray = doc.payload.data() as any;

        orderIDArray['ordersArray'].forEach(async orderDocID => {
          console.log('docID', orderDocID);
          await this.firestore.collection('order-table').doc(orderDocID).get().toPromise().then(docs => {
            const orderDoc = docs.data() as Order;
            this.ordersArr.push(orderDoc);
          })
          this.ordersArr$.next(this.ordersArr);
        })

        // await orderIDArray['ordersArray'].forEach(async orderDocID => {
        //   console.log('docID', orderDocID);
        //   await this.firestore.collection('order-table').doc(orderDocID).snapshotChanges().subscribe(async doc => {
        //     const orderDoc = await doc.payload.data() as Order;
        //     this.ordersArr.push(orderDoc);
        //   })
        //   this.ordersArr$.next(this.ordersArr);
        // })
      })
  }

  private orderDataa() {
    const userId = localStorage.getItem('userId');
    console.log('UserID', userId)
    const todayDate = new Date(Date.now()).toLocaleString();
    const orderDate = (todayDate.split(',')[0]).replace(/[/]/g, '-');
    console.log('orderDate', orderDate)

    this.firestore.collection('rider-table').doc(userId).collection('orders').doc(orderDate).snapshotChanges().subscribe(async doc => {
        this.ordersArr = [];
        const orderIDArray = doc.payload.data() as any;

        await orderIDArray['ordersArray'].forEach(async orderDocID => {
          console.log('docIDs', orderDocID);
          await this.firestore.collection('order-table').doc(orderDocID).get().subscribe(async docs => {
            const orderDoc = await docs.data() as Order;
            this.ordersArr.push(orderDoc);
          })
          this.ordersArr$.next(this.ordersArr);
        })

        // await orderIDArray['ordersArray'].forEach(async orderDocID => {
        //   console.log('docID', orderDocID);
        //   await this.firestore.collection('order-table').doc(orderDocID).snapshotChanges().subscribe(async doc => {
        //     const orderDoc = await doc.payload.data() as Order;
        //     this.ordersArr.push(orderDoc);
        //   })
        //   this.ordersArr$.next(this.ordersArr);
        // })
      })
  }

  getAllRiderOrders(): Observable<any> {
    // this.orderDataa();
    this.ordersArr = [];
   this.ordersArr$ = new BehaviorSubject(this.ordersArr);

      const userId = localStorage.getItem('userId');
      console.log('UserID', userId)
      const todayDate = new Date(Date.now()).toLocaleString();
      const orderDate = (todayDate.split(',')[0]).replace(/[/]/g, '-');
      console.log('orderDate', orderDate)

      this.subscription = this.firestore.collection('rider-table').doc(userId).collection('orders').doc(orderDate)
          .snapshotChanges()
          .subscribe(async doc => {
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
    return this.ordersArr$.asObservable();
  }

  updateRiderOrders(updatingOrder) {
    return new Promise<void>((resolve, reject) => {
      this.firestore.collection('order-table').doc(updatingOrder.orderID)
      .update(updatingOrder)
      .then(() => {
        resolve(updatingOrder.orderID);
      }).catch((err) => {
        console.log(err)
        reject(updatingOrder.orderID)
      })
    })
  }

}
