import { Component, OnInit } from '@angular/core';
import { AngularFirestore } from '@angular/fire/firestore';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormControl, Validators, FormGroup, FormBuilder } from '@angular/forms';
import { User } from '../../models/user-model';
import { UserService } from '../user.service'
import { Observable } from 'rxjs';
import { map, startWith } from 'rxjs/operators';
import { MatAutocompleteSelectedEvent, MatRadioChange } from '@angular/material';
import { AngularMaterialModule } from '../../shared/angular-material/angular-material.module'

@Component({
  selector: 'app-update-user',
  templateUrl: './update-user.component.html',
  styleUrls: ['./update-user.component.scss']
})
export class UpdateUserComponent implements OnInit {
  updateForm: FormGroup;
  submitted = false;
  enableForm: Boolean = false;
  activeState: Boolean;
  selectedState: string;
  user: User;
  userEmail: string;
  isActive: Boolean;
 
  users: Array<User> = [];

  constructor(
    private snackBar: MatSnackBar,
    private firestore: AngularFirestore,
    private formBuilder: FormBuilder,
    private serviceUser: UserService
  ) {
    serviceUser.getUser().subscribe(usersData => {
      this.users = [];
      usersData.forEach(doc => {
        let user = {} as User;
        user = doc as User;
        this.users.push(user);
      });
    })

    this.updateForm = this.formBuilder.group({
      dt_fname: ['', Validators.required],
      dt_lname: ['', Validators.required]
      // dt_email: ['', Validators.required, Validators.email]
    });

    this.filteredOptions = this.myControl.valueChanges
      .pipe(
        startWith(''),
        map(value => typeof value === 'string' ? value : value.email),
        map(email => email ? this._filter(email) : this.users.slice())
      );
  }

  clear() {
    this.enableForm = false;
  }

  onSelectionChanged(event: MatAutocompleteSelectedEvent) {
    this.userEmail = event.option.value.email;
    this.user = this.serviceUser.getUserByEmail(event.option.value.email) as User;
    if (this.user) {
      this.updateForm.get('dt_fname').setValue(this.user.firstName);
      this.updateForm.get('dt_lname').setValue(this.user.lastName);

      if (this.user.isActive == true) {
        this.activeState = true;
        this.selectedState = 'Activate';
      } else {
        this.activeState = false;
        this.selectedState = 'Deactivate';
      }

      this.enableForm = true;
    } else {
      this.enableForm = false;
    }
  }

  myControl = new FormControl();
  filteredOptions: Observable<User[]>;

  ngOnInit() {

  }

  displayFn(user?: User): string | undefined {
    return user ? user.email : undefined;
  }

  private _filter(email: string): User[] {
    const filterValue = email.toLowerCase();

    return this.users.filter(user => user.email.toLowerCase().indexOf(filterValue) === 0);
  }

  get f() { return this.updateForm.controls; }

  statusOfUser($event: MatRadioChange){

    if ($event.value === 'Activate') {
      this.isActive = true;
    } 
    else if ($event.value === 'Deactivate') {
      this.isActive = false;
    }
  }

  updateUser() {
    console.log("fsfd")
    this.submitted = true;
   
    if (this.updateForm.invalid) {
      return;
    }

    this.user.firstName = this.updateForm.get('dt_fname').value;
    this.user.lastName = this.updateForm.get('dt_lname').value;
    this.user.isActive = this.isActive;
    console.log(this.user.firstName)
   
    this.serviceUser.updateUser(this.userEmail, this.user)
    .then(() => {
      this.snackBar.open('User Updated', 'Undo', {
        duration: 3000
      });
    })
    .catch(err => {
      this.snackBar.open('User Not Updated', 'Undo', {
        duration: 3000
      });
    })
  

  }

}
