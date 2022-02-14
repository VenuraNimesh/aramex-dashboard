import { Component, OnInit, ChangeDetectorRef } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { Router } from '@angular/router';
import { AuthService } from '../auth.service';

@Component({
  selector: 'app-login',
  templateUrl: './login.component.html',
  styleUrls: ['./login.component.scss']
})
export class LoginComponent implements OnInit {

  email: string;
  password: string;
  visible = false;
  inputType = 'password';

  isLoggedIn: boolean;

  constructor(
    private snackBar: MatSnackBar,
    private router: Router,
    private cd: ChangeDetectorRef,
    private authService: AuthService
  ) { }

  ngOnInit() { }

  login(): void {
    this.authService.login(this.email, this.password)
      .then((res) => {

        this.router.navigate(['/dashboard']);
        this.snackBar.open('Login Successful', 'Undo', {
          duration: 3000
        });
      })
      .catch((err) => {
        this.snackBar.open(err, 'Undo', {
          duration: 3000
        });
      });
  }

  toggleVisibility() {
    if (this.visible) {
      this.inputType = 'password';
      this.visible = false;
      this.cd.markForCheck();
    } else {
      this.inputType = 'text';
      this.visible = true;
      this.cd.markForCheck();
    }
  }

}
