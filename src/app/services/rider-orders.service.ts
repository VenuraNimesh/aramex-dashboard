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

  constructor(private http: HttpClient, private firestore: AngularFirestore) {
      const userId = localStorage.getItem('userId');
    this.firestore.collection('rider-table').doc(userId).collection('orders').doc('4-1-2022')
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
    return this.ordersArr$.asObservable();
  }
}
