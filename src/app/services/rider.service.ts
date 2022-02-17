import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { Observable, BehaviorSubject } from 'rxjs';
import { Rider } from '../models/rider-model';
import {promise} from 'selenium-webdriver';
import {AngularFireAuth} from '@angular/fire/auth';
import {environment} from '../../environments/environment';
import * as Firebase from 'firebase';

@Injectable({
  providedIn: 'root'
})
export class RiderService {
  allRiders: Array<Rider> = [];
  private allRiders$ = new BehaviorSubject(this.allRiders);

  constructor(
      private afAuth: AngularFireAuth,
      private firestore: AngularFirestore
  ) {
    this.firestore.collection('rider-table').snapshotChanges().subscribe(snapShot => {
      this.allRiders = [];
      snapShot.forEach(doc => {
        let rider = {} as Rider
        rider = doc.payload.doc.data() as Rider;
        this.allRiders.push(rider);
      })
      this.allRiders$.next(this.allRiders);
    })
  }

  getAllRiders(): Observable<any> {
    return this.allRiders$.asObservable();
  }

  addRiders(rider: Rider) {

    return new Promise<void>((resolve, reject) => {
        let  secondaryApp;
        if (Firebase.apps.length === 1) {
            secondaryApp = Firebase.initializeApp(environment.firebaseConfig, 'secondary');
        } else if (Firebase.apps.length === 2) {
            secondaryApp = Firebase.apps[1];
        }

        secondaryApp.auth().createUserWithEmailAndPassword(rider.email, "rider123").then((res) => {
            console.log(res.user.uid);
            const docRef = this.firestore.collection('rider-table').doc(rider.email);

            docRef.get().toPromise().then(function (doc) {
                if (!(doc.exists)) {
                    docRef.set(rider)
                        .then(() => {
                            resolve();
                        })
                        .catch((err) => {
                            reject(err)
                        })
                }
                else {
                    reject();
                }

            }).catch(function (error) {
                reject(error);
            });
        })
        //     .then(secondaryApp.auth().signOut()
        // )
        //     .then(secondaryApp.delete()
        //     )

      //   this.afAuth.auth
      //       .createUserWithEmailAndPassword(rider.email, "rider123")
      //       .then(res => {
      // const docRef = this.firestore.collection('rider-table').doc(rider.email);
      //
      // docRef.get().toPromise().then(function (doc) {
      //   if (!(doc.exists)) {
      //     docRef.set(rider)
      //       .then(() => {
      //         resolve();
      //       })
      //       .catch((err) => {
      //         reject(err)
      //       })
      //   }
      //   else {
      //     reject();
      //   }
      //
      // }).catch(function (error) {
      //   reject(error);
      // });
      //       })
      //       .catch((err) => {
      //           reject();
      //       })
    })
  }

  updateRiders(rider: Rider) {
    return new Promise((resolve, reject) => {
      this.firestore.collection('rider-table').doc(rider.nic)
      .update(rider)
      .then(()=> {
        resolve(rider);
      }).catch((err) => {
        console.log(err)
        reject(rider);
      })
    })
  }

  deleteRiders(id:any) {
    return new Promise((resolve, reject) => {
      this.firestore.collection('rider-table').doc(id)
      .delete()
      .then(()=>{
        resolve(id);
      })
      .catch((err) => {
        console.log(err);
        reject(id);
      })
    })
  }
}


