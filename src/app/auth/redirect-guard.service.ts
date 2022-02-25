import {Injectable} from '@angular/core';
import {Router, CanActivate, ActivatedRouteSnapshot, RouterStateSnapshot} from '@angular/router';
import {AuthService} from './auth.service';

@Injectable({
    providedIn: 'root'
})
export class RedirectGuardService implements CanActivate {
    // role: boolean = false;
    role: String;


    constructor(
        public router: Router,
        public authService: AuthService
    ) {
        this.authService.roleguard
            .subscribe(value => {
                this.role = value
            });
    }

    canActivate(route: ActivatedRouteSnapshot): boolean {
        console.log('role', this.role)

        this.role = localStorage.getItem('role')
        console.log('role', this.role)


        if (this.role == null) {
            this.router.navigate(['/login']);
            return true;
        } else if (this.role && this.role == 'rider') {
            this.router.navigate(['/dashboard-rider']);
            return true;
        } else if (this.role && this.role == 'admin') {
            this.router.navigate(['/dashboard']);
            return true;
        }

    }


}