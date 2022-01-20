import { Component, OnInit } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/auth';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-forgetpassword',
  templateUrl: './forgetpassword.component.html',
  styleUrls: ['./forgetpassword.component.scss']
})
export class ForgetpasswordComponent implements OnInit {

  email: string;

  constructor(
    private angularFireAuth: AngularFireAuth,
    private snackBar: MatSnackBar
    ) { }

  ngOnInit() {
  }

  submit(): void {
    this.angularFireAuth
      .auth
      .sendPasswordResetEmail(this.email)
      .then(res => {
        this.snackBar.open(`Password Reset Link Sent to ${this.email}`, 'Undo', {
          duration: 3000
        });
      })
      .catch(err => {
        this.snackBar.open('Email Not Found', 'Undo', {
          duration: 3000
        });
      });
  }

}
