import { Injectable } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { Observable, BehaviorSubject } from 'rxjs';
import { OrelHomeUser } from '../models/orelhome-user-model'
import { AngularFireFunctions } from '@angular/fire/functions';
import * as FileSaver from 'file-saver';
import * as XLSX from 'xlsx';
const EXCEL_TYPE = 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet;charset=UTF-8';
const EXCEL_EXTENSION = '.xlsx';

@Injectable({
  providedIn: 'root'
})

export class OrelhomeUserService {
  orelhomeUsers: Array<OrelHomeUser> = [];
  allUsers: Array<any> = [];
  private allUsers$ = new BehaviorSubject(this.allUsers);

  //Maintain the count of clicks on Next Prev button
  pagination_clicked_count = 0;

  private orelhomeUsers$ = new BehaviorSubject(this.orelhomeUsers);

  //Save first document in snapshot of items received
  firstInResponse: any = [];

  //Save last document in snapshot of items received
  lastInResponse: any = [];

  //Keep the array of first document of previous pages
  prev_strt_at: any = [];

  constructor(
    private firestore: AngularFirestore,
    private afFun: AngularFireFunctions
  ) {
    this.firestore.collection('orelhome-users', ref => ref
      .orderBy('username', 'asc'))
      .snapshotChanges()
      .subscribe(querySnapshot => {
        this.allUsers = [];
        this.firstInResponse = querySnapshot[0].payload.doc.data();
        this.lastInResponse = querySnapshot[querySnapshot.length - 1].payload.doc.data();

        querySnapshot.forEach(doc => {
          let user = {} as any;
          user = doc.payload.doc.data() as any;
          user.email = doc.payload.doc.id;
          this.allUsers.push(user);
        });
        this.exportAsExcelFile(this.allUsers, "ProductID ")

        this.prev_strt_at = [];
        this.pagination_clicked_count = 0;

        //Push first item to use for Previous action
        this.push_prev_startAt(this.firstInResponse);

        this.allUsers$.next(this.allUsers);

      });
  }

  getAllUsers(): Observable<any> {
    return this.allUsers$.asObservable();
  }


  public exportAsExcelFile(json: any, excelFileName: string): void {
    const worksheet: XLSX.WorkSheet = XLSX.utils.json_to_sheet(json);
    const workbook: XLSX.WorkBook = { Sheets: { 'data': worksheet }, SheetNames: ['data'] };
   
    const excelBuffer: any = XLSX.write(workbook, { bookType: 'xlsx', type: 'array' });
    this.saveAsExcelFile(excelBuffer, excelFileName);
  }
  private saveAsExcelFile(buffer: any, fileName: string): void {
    const data: Blob = new Blob([buffer], { type: EXCEL_TYPE });
    FileSaver.saveAs(data, fileName + '_export_' + new Date().getTime() + EXCEL_EXTENSION);
  }

  prevPageUsers(): Observable<any> {
    this.firestore.collection('orelhome-users', ref => ref
      .orderBy('username', 'asc')
      .startAfter(this.get_prev_startAt())
      .endBefore(this.firstInResponse.name)
      .limit(15)
    ).snapshotChanges()
      .subscribe(querySnapshot => {
        console.log("querySnapshot", querySnapshot)
        console.log("this.firstInResponse1", this.firstInResponse)
        this.firstInResponse = querySnapshot[0].payload.doc.data();
        this.lastInResponse = querySnapshot[querySnapshot.length - 1].payload.doc.data();

        this.allUsers = [];
        querySnapshot.forEach(doc => {
          let user = {} as any;
          user = doc.payload.doc.data() as any;
          user.email = doc.payload.doc.id;
          this.allUsers.push(user);
        });
        this.allUsers$.next(this.allUsers);
        this.pagination_clicked_count--;

        console.log("this.firstInResponse2", this.firstInResponse)
        //Pop not required value in array
        this.pop_prev_startAt(this.firstInResponse);
      })
    return this.allUsers$.asObservable();
  }

  // nextPageUsers(): Observable<any> {
  //   this.firestore.collection('orelhome-users', ref => ref
  //     .limit(15)
  //     .orderBy('name', 'asc')
  //     .startAfter(this.lastInResponse.name)
  //   ).snapshotChanges()
  //     .subscribe(querySnapshot => {

  //       if (!querySnapshot.length) {
  //         console.log("querySnapshot.length", querySnapshot.length)
  //         return querySnapshot.length;
  //       }

  //       this.firstInResponse = querySnapshot[0].payload.doc.data();
  //       this.lastInResponse = querySnapshot[querySnapshot.length - 1].payload.doc.data();

  //       this.allUsers = [];
  //       querySnapshot.forEach(doc => {
  //         let user = {} as any;
  //         user = doc.payload.doc.data() as any;
  //         user.email = doc.payload.doc.id;
  //         this.allUsers.push(user);
  //       });
  //       this.allUsers$.next(this.allUsers);
  //       this.pagination_clicked_count++;
  //       this.push_prev_startAt(this.firstInResponse);
  //     });
  //   return this.allUsers$.asObservable();
  // }

  nextPageUsers() {
    return new Promise((resolve, reject) => {
      const nextUserData = [];
      let userData = this.firestore.collection('orelhome-users', ref => ref
        .limit(15)
        .orderBy('username', 'asc')
        .startAfter(this.lastInResponse.name));

      userData.get().toPromise().then(data => {
        data.forEach(user => {
          let userData = user.data();
          nextUserData.push(userData)
        })
        this.firstInResponse = nextUserData[0];
        this.lastInResponse = nextUserData[nextUserData.length - 1];
        
        this.pagination_clicked_count++;
        this.push_prev_startAt(this.firstInResponse);

      }).then(() =>{
        resolve(nextUserData);
      })
    })
  }

  push_prev_startAt(prev_first_doc) {
    this.prev_strt_at.push(prev_first_doc);
  }

  pop_prev_startAt(prev_first_doc) {
    console.log("prev_first_doc", prev_first_doc)
    this.prev_strt_at.forEach(element => {
      console.log("prev_first_doc.data().id", prev_first_doc.user_id)
      console.log("element.data().id", element.user_id)
      if (prev_first_doc.user_id == element.user_id) {
        element = null;
      }
    });
  }

  get_prev_startAt() {
    if (this.prev_strt_at.length > (this.pagination_clicked_count + 1))
      this.prev_strt_at.splice(this.prev_strt_at.length - 2, this.prev_strt_at.length - 1);
    console.log("this.prev_strt_at", this.prev_strt_at[this.pagination_clicked_count - 1].name)
    return this.prev_strt_at[this.pagination_clicked_count - 1].name;
  }


  // getOrelHomeUser(sharedUsers: Array<OrelHomeUser>): Observable<any> {
  //   this.orelhomeUsers = [];
  //   console.log("sharedUsers",sharedUsers)
  //   sharedUsers.forEach(userEmail => {
  //     let usersData = this.firestore.collection('orelhome-users', ref => ref.where('username', '==', String(userEmail)));
  //     usersData.snapshotChanges().subscribe((data) => {
  //       console.log("data", data);  
  //       data.forEach(user => {
  //         this.orelhomeUsers.push(user.payload.doc.data() as any);
  //       })
  //       this.orelhomeUsers$.next(this.orelhomeUsers)
  //     })
  //   })
  //   return this.orelhomeUsers$.asObservable();
  // }

  getOrelHomeUser(sharedUsers: Array<OrelHomeUser>) {
    return new Promise((resolve, reject) => {
      this.orelhomeUsers = [];
      sharedUsers.forEach(userEmail => {
        let usersData = this.firestore.collection('orelhome-users', ref => ref.where('username', '==', String(userEmail)));
        // usersData.snapshotChanges().subscribe((data) => {
        //   console.log("data", data);  
        //   data.forEach(user => {
        //     this.orelhomeUsers.push(user.payload.doc.data() as OrelHomeUser);
        //   })
        //   resolve(this.orelhomeUsers)
        // })
        usersData.snapshotChanges().forEach(data => {
          data.forEach(user => {
            this.orelhomeUsers.push(user.payload.doc.data() as OrelHomeUser);
          })
          resolve(this.orelhomeUsers)
        })

      })

    })
  }
}

