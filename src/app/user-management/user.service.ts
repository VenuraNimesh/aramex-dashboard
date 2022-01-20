import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { Observable, BehaviorSubject } from 'rxjs';
import { User } from '../models/user-model';
import { reject } from 'q';

@Injectable({
  providedIn: 'root'
})
export class UserService {
  users: Array<User> = [];
  private users$ = new BehaviorSubject(this.users);

  constructor(
    private firestore: AngularFirestore
  ) {
    this.firestore.collection('staff-users')
      .snapshotChanges()
      .subscribe(querySnapshot => {
        this.users = [];
        querySnapshot.forEach(doc => {
          let user = {} as User;
          user = doc.payload.doc.data() as User;
          user.email = doc.payload.doc.id;
          this.users.push(user);
        });
        this.users$.next(this.users);
      });
  }

  getUser(): Observable<any> {
    return this.users$.asObservable();
  }

  getUserByEmail(reqEmail: string) {
    let index = this.users.findIndex((user) => user.email === reqEmail);
    if (index >= 0) {
      return this.users[index];
    } else {
      return null;
    }
  }

  userStateChange(email: string, state: Boolean) {
    return new Promise((resolve, reject) => {
      this.firestore.collection('staff-users')
        .doc(email)
        .update({
          isActive: state
        })
        .then(() => {
          resolve(state);
        })
        .catch(() => {
          reject(state);
        })
    })
  }

  updateUser(email: string, user:User){
    return new Promise((resolve, reject) => {
      this.firestore.collection('staff-users')
      .doc(email)
      .update({
        email: email,
        firstName: user.firstName,
        lastName: user.lastName,
        isActive: user.isActive
      })
      .then(() => {
        resolve(user);
      })
      .catch((err) => {
        console.log(err)
        reject(user);
      })
    })
  }

  getStaffUserCount() {
    let staffCount = 0;
    return new Promise((resolve, reject) => {
      this.firestore.collection('staff-users').get().toPromise().then(data => {
        staffCount = data.size;
        console.log("staffCount",staffCount)
        resolve(staffCount);
      })
    })
  }

  deleteUser(email:any){
    return new Promise((resolve, reject) => {
      this.firestore.collection('staff-users').doc(email)
      .delete()
      .then(()=> {
        resolve(email);
      })
      .catch((err) => {
        console.log(err);
        reject(email);
      })
    })
  }
}
