import { Injectable } from '@angular/core';
import { AuthService } from './auth.service';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { MatSnackBar } from '@angular/material/snack-bar';

@Injectable({
  providedIn: 'root'
})
export class AuthGuardService implements CanActivate {

  isLoggedIn: boolean = false;

  constructor(
    public authService: AuthService,
    public router: Router,
    private snackBar: MatSnackBar) {

      this.authService.isLoggedIn
      .subscribe(value => this.isLoggedIn = value);
  }

  canActivate(route: ActivatedRouteSnapshot): boolean {
    if (!this.isLoggedIn) {
      //this.router.navigate(['login']);
      return false;
    } else {
      return true;
    }
  }
}
