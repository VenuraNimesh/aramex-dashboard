import { Component, OnInit } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/auth';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AngularFirestore } from '@angular/fire/firestore';
import { Validators, FormGroup, FormBuilder } from '@angular/forms';
import { AuthService } from '../../auth/auth.service'
import { User } from '../../models/user-model';

@Component({
  selector: 'app-add-user',
  templateUrl: './add-user.component.html',
  styleUrls: ['./add-user.component.scss']
})
export class AddUserComponent implements OnInit {

  addForm: FormGroup;
  submitted = false;

  constructor(
    private afAuth: AngularFireAuth,
    private snackBar: MatSnackBar,
    private firestore: AngularFirestore,
    private formBuilder: FormBuilder,
    private authservice: AuthService
  ) { }

  ngOnInit() {
    this.addForm = this.formBuilder.group({
      dt_fname: ['', Validators.required],
      dt_lname: ['', Validators.required],
      dt_email: ['', Validators.required],
      dt_password: ['', Validators.required],
      dt_role: ['', Validators.required]
    });
  }

  get f() { return this.addForm.controls; }

  createUser() {
   
    this.submitted = true;

    if (this.addForm.invalid) {
      return;
    }

    const email = this.addForm.get('dt_email').value;
    const password = this.addForm.get('dt_password').value;
   
    let user = {} as User;
    user.firstName = this.addForm.get('dt_fname').value;
    user.lastName = this.addForm.get('dt_lname').value;
    user.email = email;
    user.role = this.addForm.get('dt_role').value;

    this.authservice.createNewStaffUser(user, email, password)
      .then(() => {
        this.snackBar.open('User Added', 'Undo', {
          duration: 3000
        });
      })
      .catch(err => {
        console.log(err)
        this.snackBar.open('User Not Added', 'Undo', {
          duration: 3000
        });
      })

  }
}
