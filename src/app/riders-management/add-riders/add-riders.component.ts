import { Component, OnInit } from '@angular/core';
import { AngularFireAuth } from '@angular/fire/auth';
import { MatSnackBar } from '@angular/material/snack-bar';
import { AngularFirestore } from '@angular/fire/firestore';
import { Validators, FormGroup, FormBuilder } from '@angular/forms';
import { RiderService } from '../../services/rider.service';
import { Rider } from '../../models/rider-model';

@Component({
  selector: 'app-add-riders',
  templateUrl: './add-riders.component.html',
  styleUrls: ['./add-riders.component.scss']
})
export class AddRidersComponent implements OnInit {

  addForm: FormGroup;
  submitted = false;

  constructor(
    private afAuth: AngularFireAuth,
    private snackBar: MatSnackBar,
    private firestore: AngularFirestore,
    private formBuilder: FormBuilder,
    private riderService: RiderService
  ) { }

  ngOnInit() {
    this.addForm = this.formBuilder.group({
      dt_fname: ['', Validators.required],
      dt_lname: ['', Validators.required],
      dt_email: ['', Validators.required],
      dt_nic: ['', Validators.required],
      dt_address: ['', Validators.required],
      dt_branch: [''],
      dt_number: ['', Validators.required],
      dt_vtype: ['', Validators.required],
      dt_vnumber: ['', Validators.required]
    });
  }

  get f() { return this.addForm.controls; }

  createRider() {
    this.submitted = true;

    if (this.addForm.invalid) {
      return;
    }


    const rider = {} as Rider;
    rider.firstName = this.addForm.get('dt_fname').value;
    rider.lastName = this.addForm.get('dt_lname').value;
    rider.email = this.addForm.get('dt_email').value;
    rider.nic = this.addForm.get('dt_nic').value;
    rider.address = this.addForm.get('dt_address').value;
    rider.branch = this.addForm.get('dt_branch').value;
    rider.contactNo = this.addForm.get('dt_number').value;
    rider.vehicleType = this.addForm.get('dt_vtype').value;
    rider.vehicleNumber = this.addForm.get('dt_vnumber').value;
    rider.role = 'rider';
    rider.isActive = true;


    this.riderService.addRiders(rider).then(() => {
      this.snackBar.open('Rider Added', 'Undo', {
        duration: 3000
      });
      this.addForm.reset();
      this.submitted = false;
    })
    .catch(err => {
      console.log(err)
      this.snackBar.open('Rider Not Added', 'Undo', {
        duration: 3000
      });
    })
  }
}
