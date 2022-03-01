import { Injectable } from '@angular/core';
import { HttpClient, HttpHeaders, HttpParams } from '@angular/common/http';
import { environment } from 'environments/environment';
import { Order } from 'app/models/order-model';
import { AngularFirestore } from '@angular/fire/firestore';
import { BehaviorSubject, Observable } from 'rxjs';

@Injectable({
  providedIn: 'root'
})
export class OrderService {
  ordersArr: Array<Order> = [];
  todayOrdersArr: Array<Order> = [];
  filteredOrdersArr: Array<Order> = [];
  private ordersArr$ = new BehaviorSubject(this.ordersArr);
  private filteredOrdersArr$ = new BehaviorSubject(this.filteredOrdersArr);
  private todayOrdersArr$ = new BehaviorSubject(this.todayOrdersArr);

  constructor(private http: HttpClient, private firestore: AngularFirestore) {
    this.firestore.collection('order-table')
      .snapshotChanges()
      .subscribe(querySnapshot => {
        this.ordersArr = [];
        querySnapshot.forEach(doc => {
          let orderDoc = {} as Order;
          orderDoc = doc.payload.doc.data() as Order;

          const date = new Date(orderDoc.createdDate)
          const year = date.getFullYear().toString();
          const month = (date.getMonth() + 1).toString();
          const day = date.getDate().toString();

          const createdDate = month + '/' + day + '/' + year;
          orderDoc.createdDate = createdDate;
          this.ordersArr.push(orderDoc);
        })
        this.ordersArr$.next(this.ordersArr);
      })
  }

  getAllOrders(): Observable<any> {
    return this.ordersArr$.asObservable();
  }

  public getQRCode(amount: number, orderID: string) {
    const body = {} as any;
    body.merchantId = environment.MERCHANT_ID;
    body.amount = amount;
    body.referenceId = orderID;

    return this.http.post(environment.API_URL, body);
  }

  addOrders(order: Order, rider_id: string, orderDate: string) {
    return new Promise<void>((resolve, reject) => {
      console.log("ORdddd", orderDate)
      var docRef = this.firestore.collection('order-table').doc(order.orderID);
      let riderDocRef = this.firestore.collection('rider-table').doc(rider_id).collection('orders').doc(orderDate);

      docRef.get().toPromise().then(function (doc) {
        if (!(doc.exists)) {

          docRef.set(order)
            .then(() => {
              resolve();
            })
            .catch((err) => {
              reject(err)
            })

          riderDocRef.get().toPromise().then(function (doc) {
            if (!(doc.exists)) {
              let ordersArr: any = [];
              ordersArr.push(order.orderID)

              riderDocRef.set({ ['ordersArray']: ordersArr })
                .then(() => {
                  resolve();
                })
                .catch((err) => {
                  reject(err)
                })
            }
            else {
              let ordersArr: any = [];
              riderDocRef.get().toPromise().then(data => {
                ordersArr = (data.data())['ordersArray'];
                ordersArr.push(order.orderID)

                riderDocRef.update({ ['ordersArray']: ordersArr })
                  .then(() => {
                    resolve();
                  })
                  .catch((err) => {
                    reject(err)
                  })

              })
            }

          }).catch(function (error) {
            reject(error);
          });
        }
        else {
          reject();
        }

      }).catch(function (error) {
        reject(error);
      });

    })
  }

  updateOrders(order: Order, previousRiderID: string, newRiderID: string, orderDate: string) {
    return new Promise<void>((resolve, reject) => {
      let preRiderDocRef = this.firestore.collection('rider-table').doc(previousRiderID).collection('orders').doc(orderDate);
      let newRiderDocRef = this.firestore.collection('rider-table').doc(newRiderID).collection('orders').doc(orderDate);

      this.firestore.collection('order-table').doc(order.orderID)
        .update(order)
        .then(() => {
          resolve();
        }).catch((err) => {
          console.log(err)
          reject(order)
        })

      preRiderDocRef.get().toPromise().then(data => {
        let ordersArr: any;

        ordersArr = (data.data())['ordersArray'];
        console.log("ordersArr", ordersArr)
        let index = ordersArr.indexOf(order.orderID);
        console.log("index", index)

        if (index > -1)
          ordersArr.splice(index, 1)

        preRiderDocRef.update({ ['ordersArray']: ordersArr })
          .then(() => {
            resolve();
          })
          .catch((err) => {
            reject(err)
          })
      })

      newRiderDocRef.get().toPromise().then(function (doc) {
        if (!(doc.exists)) {
          let ordersArr: any = [];
          ordersArr.push(order.orderID)

          newRiderDocRef.set({ ['ordersArray']: ordersArr })
            .then(() => {
              resolve();
            })
            .catch((err) => {
              reject(err)
            })
        }
        else {
          let ordersArr: any = [];
          newRiderDocRef.get().toPromise().then(data => {
            ordersArr = (data.data())['ordersArray'];
            ordersArr.push(order.orderID)

            newRiderDocRef.update({ ['ordersArray']: ordersArr })
              .then(() => {
                resolve();
              })
              .catch((err) => {
                reject(err)
              })

          })
        }

      }).catch(function (error) {
        reject(error);
      });
    })
  }

  getOrderByDate(startTime: any, endTime: any): Observable<any> {

    const orderData = this.firestore.collection('order-table', ref => ref.where('createdDate', '>=', startTime).where('createdDate', '<=', endTime));

    orderData.snapshotChanges()
      .subscribe(querySnapshot => {
        this.filteredOrdersArr = [];
        querySnapshot.forEach(doc => {
          let filteredOrderDoc = {} as Order;
          filteredOrderDoc = doc.payload.doc.data() as Order;

          const date = new Date(filteredOrderDoc.createdDate)
          const year = date.getFullYear().toString();
          const month = (date.getMonth() + 1).toString();
          const day = date.getDate().toString();

          const createdDate = month + '/' + day + '/' + year;
          filteredOrderDoc.createdDate = createdDate;
          this.filteredOrdersArr.push(filteredOrderDoc);
        })
        this.filteredOrdersArr$.next(this.filteredOrdersArr);
      })
    return this.filteredOrdersArr$.asObservable();
  }

  getTodayOrders(): Observable<any> {
    const nowTime = Date.now();

    const timeOfYesterDay = Date.now() - (24 * 60 * 60 * 1000);

    const todayOrders = this.firestore.collection('order-table', ref => ref.where('createdDate', '>=', timeOfYesterDay).where('createdDate', '<=', nowTime) && ref.where('state', '!=', 4));
    todayOrders.snapshotChanges()
      .subscribe(orderSnapshot => {
        this.todayOrdersArr = [];
        orderSnapshot.forEach(doc => {
          let todayOrderDoc = {} as Order;
          todayOrderDoc = doc.payload.doc.data() as Order;

          const date = new Date(todayOrderDoc.createdDate)
          const year = date.getFullYear().toString();
          const month = (date.getMonth() + 1).toString();
          const day = date.getDate().toString();

          const createdDate = month + '/' + day + '/' + year;
          todayOrderDoc.createdDate = createdDate;
          this.todayOrdersArr.push(todayOrderDoc);
        })
        this.todayOrdersArr$.next(this.todayOrdersArr);
      })
    return this.todayOrdersArr$.asObservable();
  }

  getReturnedOrders(): Observable<any> {

    const orderData = this.firestore.collection('order-table', ref => ref.where('state', '==', 4));

    orderData.snapshotChanges()
      .subscribe(querySnapshot => {
        this.filteredOrdersArr = [];
        querySnapshot.forEach(doc => {
          let filteredOrderDoc = {} as Order;
          filteredOrderDoc = doc.payload.doc.data() as Order;

          const date = new Date(filteredOrderDoc.createdDate)
          const year = date.getFullYear().toString();
          const month = (date.getMonth() + 1).toString();
          const day = date.getDate().toString();

          const createdDate = month + '/' + day + '/' + year;
          filteredOrderDoc.createdDate = createdDate;
          this.filteredOrdersArr.push(filteredOrderDoc);
        })
        this.filteredOrdersArr$.next(this.filteredOrdersArr);
      })
    return this.filteredOrdersArr$.asObservable();
  }

  getSuccessOrders(): Observable<any> {

    const orderData = this.firestore.collection('order-table', ref => ref.where('state', '!=', 4));

    orderData.snapshotChanges()
      .subscribe(querySnapshot => {
        this.filteredOrdersArr = [];
        querySnapshot.forEach(doc => {
          let filteredOrderDoc = {} as Order;
          filteredOrderDoc = doc.payload.doc.data() as Order;

          const date = new Date(filteredOrderDoc.createdDate)
          const year = date.getFullYear().toString();
          const month = (date.getMonth() + 1).toString();
          const day = date.getDate().toString();

          const createdDate = month + '/' + day + '/' + year;
          filteredOrderDoc.createdDate = createdDate;
          this.filteredOrdersArr.push(filteredOrderDoc);
        })
        this.filteredOrdersArr$.next(this.filteredOrdersArr);
      })
    return this.filteredOrdersArr$.asObservable();
  }

  updateReturnedOrder(order: Order, orderId: string) {
    return new Promise<void>((resolve, reject) => {

      this.firestore.collection('order-table').doc(orderId)
        .update(order)
        .then(() => {
          resolve();
        }).catch((err) => {
          console.log(err)
          reject(order)
        })
    })
  }

  getOrderCount() {
    let orderCount = 0;
    return new Promise((resolve, reject) => {
      this.firestore.collection('order-table').get().toPromise().then(data => {
        orderCount = data.size;
        console.log('orderCount', orderCount)
        resolve(orderCount);
      })
    })
  }
}
