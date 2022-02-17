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
    if (this.role) {
      if(route.data.roles && route.data.roles.indexOf(this.role) === -1){
        return false;
      }
      return true; 
    }
  }
}
