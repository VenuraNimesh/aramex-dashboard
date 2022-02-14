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
    this.firestore.collection('rider-table').doc('venolishehara@gmail.com').collection('orders').doc('4-1-2022')
      .snapshotChanges()
      .subscribe(async doc => {
        this.ordersArr = [];
        let orderIDArray = doc.payload.data() as any;
        console.log("orderIDArray",orderIDArray)
        
        await orderIDArray['ordersArray'].forEach(async orderDocID => {
          console.log('docID',orderDocID);
          await this.firestore.collection('order-table').doc(orderDocID).snapshotChanges().subscribe(doc => {
            
            let orderDoc = doc.payload.data() as Order;
            console.log("orderDoc",orderDoc)
            this.ordersArr.push(orderDoc);
          })
        });
        
        this.ordersArr$.next(this.ordersArr);
      })
  }

  getAllRiderOrders(): Observable<any> {
    return this.ordersArr$.asObservable();
  }
}
