import { Injectable } from '@angular/core';
import { Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot } from '@angular/router';
import { AuthService } from './auth.service';

@Injectable({
  providedIn: 'root'
})
export class RoleGuardService implements CanActivate {
 // role: boolean = false;
  role: String;


  constructor(
    public router: Router,
    public authService: AuthService
  ) { 
    this.authService.roleguard
    .subscribe(value => {
      this.role = value});


  }

  canActivate(route: ActivatedRouteSnapshot): boolean {
    console.log("role",this.role)
    //REmove this
    //this.role = 'admin'

      // if (this.role && this.role == 'rider') {
      //     this.router.navigate(['dashboard-rider']);
      // } else  if (this.role && this.role == 'admin') {
      //     this.router.navigate(['dashboard']);
      // }
      // if (this.role == null) {
      //     this.role = localStorage.getItem('role')
      //     console.log('yyyyyyyyyyyy role')
      //     console.log(this.role)
      // }
      if (this.role) {
      if(route.data.roles && route.data.roles.indexOf(this.role) === -1){
        return false;
      }
      return true; 
    }
  }
}
