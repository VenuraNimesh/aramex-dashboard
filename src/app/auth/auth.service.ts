import {Injectable} from '@angular/core';
import {BehaviorSubject} from 'rxjs';
import {AngularFireAuth} from '@angular/fire/auth';
import {Router} from '@angular/router';
import {MatSnackBar} from '@angular/material/snack-bar';
import {AngularFirestore} from '@angular/fire/firestore';
import {Validators, FormGroup, FormBuilder} from '@angular/forms';
import {User} from './../models/user-model';
import {Role} from './../models/role';
import {Rider} from '../models/rider-model';

import {environment} from '../../environments/environment';
import {AngularFireModule} from '@angular/fire';
import * as Firebase from 'firebase';

@Injectable({
    providedIn: 'root'
})
export class AuthService {

    addForm: FormGroup;

    private loggedIn: BehaviorSubject<boolean> = new BehaviorSubject<boolean>(null);
    private role: BehaviorSubject<String> = new BehaviorSubject<String>(null);

    constructor(
        private afAuth: AngularFireAuth,
        private firestore: AngularFirestore,
        private router: Router,
        private snackBar: MatSnackBar) {

        this.afAuth.authState.subscribe(user => {
            if (user) {
                this.firestore.collection('staff-users').doc(user.email).get().toPromise()
                    .then(doc => {
                        if (!doc.exists) {
                            // this.afAuth.authState.subscribe(rider => {
                            //     if (rider) {
                                    this.firestore.collection('rider-table').doc(user.email).get().toPromise()
                                        .then(riderdoc => {
                                            if (!riderdoc.exists) {
                                                this.loggedIn.next(false);
                                            } else {
                                                let rider = {} as Rider;
                                                rider = riderdoc.data() as Rider;
                                                if (rider.isActive == true) {
                                                    this.loggedIn.next(true);
                                                    if (rider.role) {
                                                        this.role.next(rider.role);
                                                    }
                                                } else {
                                                    this.loggedIn.next(false);
                                                }
                                            }
                                        })
                                        .catch(err => {
                                            this.role.next('error');
                                        });
                                // } else {
                                //     this.role.next('error');
                                // }
                            // });
                        } else {
                            let user = {} as User;
                            user = doc.data() as User;
                            if (user.isActive == true) {
                                this.loggedIn.next(true);
                                if (user.role) {
                                    this.role.next(user.role);
                                }
                            } else {
                                this.loggedIn.next(false);
                            }

                        }
                    })
                    .catch(err => {
                        this.loggedIn.next(false);
                    });
            } else {
                this.loggedIn.next(false);
            }
        });

        // this.afAuth.authState.subscribe(user => {
        //     if (user) {
        //         this.firestore.collection('staff-users').doc(user.email).get().toPromise()
        //             .then(doc => {
        //                 if (!doc.exists) {
        //                     this.loggedIn.next(false);
        //                 } else {
        //                     let user = {} as User;
        //                     user = doc.data() as User;
        //                     if (user.role) {
        //                         this.role.next(user.role);
        //                     } else {
        //                         this.role.next(user.role);
        //                     }
        //                 }
        //             })
        //             .catch(err => {
        //                 this.role.next('error');
        //             });
        //     } else {
        //         this.role.next('error');
        //     }
        // });



    }

    get isLoggedIn() {
        return this.loggedIn.asObservable();
    }

    get roleguard() {
        return this.role.asObservable();
    }

    createNewStaffUser(user: User, email, password) {
        return new Promise<void>((resolve, reject) => {
            let secondaryApp;
            if (Firebase.apps.length === 1) {
                secondaryApp = Firebase.initializeApp(environment.firebaseConfig, 'secondary');
            } else if (Firebase.apps.length === 2) {
                secondaryApp = Firebase.apps[1];
            }

            secondaryApp.auth().createUserWithEmailAndPassword(email, password).then((userCredential) => {
                console.log(userCredential.user.uid);
                this.firestore.collection('staff-users').doc(email).set({
                    email: user.email,
                    firstName: user.firstName,
                    lastName: user.lastName,
                    uid: userCredential.user.uid,
                    isActive: true,
                    role: user.role
                })
                    .then(() => {
                        resolve();
                    })
                    .catch((err) => {
                        // handle the errror
                        console.log('Err', err)
                    })
            })
            //     .then(secondaryApp.auth().signOut()
            // )
            //     .then(secondaryApp.delete()
            //     )

            // this.afAuth.auth
            //   .createUserWithEmailAndPassword(email, password)
            //   .then(res => {
            //     this.firestore.collection('staff-users').doc(email).set({
            //       email: user.email,
            //       firstName: user.firstName,
            //       lastName: user.lastName,
            //       uid: res.user.uid,
            //       isActive: true,
            //       role: user.role
            //     })
            //       .then(() => {
            //         resolve();
            //       })
            //       .catch((err) => {
            //         // handle the errror
            //         console.log('Err', err)
            //       })
            //   })
            //   .catch((err) => {
            //     reject();
            //   })
        })
    }

    login(email, password) {
        return new Promise<void>((resolve, reject) => {
            this.afAuth.auth.signInWithEmailAndPassword(email, password)
                .then(res => {
                    this.firestore.collection('staff-users').doc(email).get().toPromise()
                        .then(doc => {
                            if (!doc.exists) {

                                this.firestore.collection('rider-table').doc(email).get().toPromise()
                                    .then(rdoc => {
                                        if (!rdoc.exists) {
                                            this.loggedIn.next(false);
                                            reject();
                                        } else {
                                            let rider = {} as Rider;
                                            rider = rdoc.data() as Rider;
                                            // user.role = 'rider';

                                            if (rider.isActive == true) {
                                                this.loggedIn.next(true);
                                                localStorage.setItem('userId', rider.email);
                                                resolve();
                                                this.role.next(rider.role);
                                                localStorage.setItem('role', rider.role);
                                                console.log(localStorage.getItem('role'))
                                                this.router.navigate(['/dashboard-rider']);
                                                return rider;
                                            } else {
                                                this.loggedIn.next(false);
                                                reject('Account has been deactivated');
                                            }
                                        }

                                    })
                            } else {
                                let user = {} as User;
                                user = doc.data() as User;
                                // user.role = 'admin';

                                if (user.isActive == true) {
                                    this.loggedIn.next(true);
                                    resolve();
                                    this.role.next(user.role);
                                    localStorage.setItem('userId', user.email);
                                    localStorage.setItem('role', 'admin');
                                    this.router.navigate(['/dashboard']);
                                    return user;
                                } else {
                                    this.loggedIn.next(false);
                                    reject('Account has been deactivated');
                                }
                            }
                        })
                        .catch(err => {

                            this.loggedIn.next(false);
                            reject();
                        });
                })
                .catch(err => {

                    this.loggedIn.next(false);
                    reject('Email/Password invalid');
                });
        });
    }

    logout() {
        this.loggedIn.next(false);
        localStorage.removeItem('role');
        localStorage.removeItem('userId');

     // this.loggedIn = new BehaviorSubject<boolean>(null);
     // this.role = new BehaviorSubject<String>(null);
        localStorage.clear();
        this.router.navigate(['/login']);
        this.afAuth.auth.signOut()
            .then(response => {
                this.snackBar.open('Signed Out', 'Undo', {
                    duration: 3000
                });
            })
            .catch(error => {
                this.snackBar.open('Error signing out: ' + error, 'Undo', {
                    duration: 3000
                });
            });
    }


}
