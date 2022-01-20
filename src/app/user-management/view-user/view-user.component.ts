import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { User } from '../../models/user-model';
import { MatTableDataSource } from '@angular/material';
import { UserService } from '../user.service'

@Component({
  selector: 'app-view-user',
  templateUrl: './view-user.component.html',
  styleUrls: ['./view-user.component.scss']
})
export class ViewUserComponent implements OnInit {
  dataSource: MatTableDataSource<any>;
  users: Array<User> = [];
  public displayedColumns: string[] = ['firstName', 'lastName', 'email', 'role', 'isActive', 'delete'];

  constructor(
    private snackBar: MatSnackBar,
    private serviceUser: UserService
  ) {
    serviceUser.getUser().subscribe(usersData => {
      this.users = [];
      usersData.forEach(doc => {
        let user = {} as User;
        user = doc as User;
        this.users.push(user);

      });
      this.dataSource = new MatTableDataSource(this.users)
    })
  }

  ngOnInit() {
  }

  deleteUser(email: string){
    console.log("Email",email)
    this.serviceUser.deleteUser(email)
    .then(() => {
      this.snackBar.open('User Deleted', 'Undo', {
        duration:3000
      });
    })
    .catch(err => {
      console.log(err)
      this.snackBar.open('User Not Deleted', 'Undo', {
        duration: 3000
      });
    })
  }

  toggleActiveState(user: User) {
    this.serviceUser
      .userStateChange(user.email, !user.isActive)
      .then((res) => {
        if (res == true) {
          this.snackBar.open('User Activation successful', 'Undo', {
            duration: 3000
          });
        } else {
          this.snackBar.open('User Deactivation successful', 'Undo', {
            duration: 3000
          });
        }

      })
      .catch((res) => {
        if (res == true) {
          this.snackBar.open('User Activation unsuccessful', 'Undo', {
            duration: 3000
          });
        } else {
          this.snackBar.open('User Deactivation unsuccessful', 'Undo', {
            duration: 3000
          });
        }
      })
  }

}

