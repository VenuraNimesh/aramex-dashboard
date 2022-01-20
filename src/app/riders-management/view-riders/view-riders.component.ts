import { Component, OnInit } from '@angular/core';
import { FormGroup, Validators, FormBuilder, FormArray } from '@angular/forms';
import { MatDialog } from '@angular/material/dialog';
import { Rider } from '../../models/rider-model';
import { RiderService } from '../../services/rider.service';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { MatSnackBar } from '@angular/material/snack-bar';

@Component({
  selector: 'app-view-riders',
  templateUrl: './view-riders.component.html',
  styleUrls: ['./view-riders.component.scss']
})
export class ViewRidersComponent implements OnInit {
  ridersArr: Array<Rider> = [];
  updateForm: FormGroup;
  submitted = false;

  public displayedColumns: string[] = ['firstName', 'lastName', 'nic', 'address', 'branch', 'contactNo', 'edit', 'delete'];
  closeModal: string | undefined;

  constructor(
    private formBuilder: FormBuilder,
    private dialog: MatDialog,
    private riderService: RiderService,
    private modalService: NgbModal,
    private snackBar: MatSnackBar,
  ) { 
    this.riderService.getAllRiders().subscribe(riderData => {
     this.ridersArr = riderData as Array<Rider>
     
    })

  }

  ngOnInit() {
    this.updateForm = this.formBuilder.group({
      dt_fname: ['', Validators.required],
      dt_lname: ['', Validators.required],
      dt_nic: ['', Validators.required],
      dt_address: ['', Validators.required],
      dt_branch: [''],
      dt_number: ['', Validators.required],
      dt_vtype: ['', Validators.required],
      dt_vnumber: ['', Validators.required]
    });
  }

  get f() { return this.updateForm.controls; }

  triggerModal(content: any, element:Rider) {

    this.updateForm.get('dt_fname').setValue(element.firstName);
    this.updateForm.get('dt_lname').setValue(element.lastName);
    this.updateForm.get('dt_nic').setValue(element.nic);
    this.updateForm.get('dt_address').setValue(element.address);
    this.updateForm.get('dt_branch').setValue(element.branch);
    this.updateForm.get('dt_number').setValue(element.contactNo);
    this.updateForm.get('dt_vtype').setValue(element.vehicleType);
    this.updateForm.get('dt_vnumber').setValue(element.vehicleNumber);

    this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((res) => {
      this.closeModal = `Closed with: ${res}`;
    }, (res) => {
      this.closeModal = `Dismissed ${this.getDismissReason(res)}`;
    });
  }

  private getDismissReason(reason: any): string {
    if (reason === ModalDismissReasons.ESC) {
      return 'by pressing ESC';
    } else if (reason === ModalDismissReasons.BACKDROP_CLICK) {
      return 'by clicking on a backdrop';
    } else {
      return `with: ${reason}`;
    }
  }

  updateRider(){
    this.submitted = true;
   
    if (this.updateForm.invalid) {
      return;
    }

    let rider = {} as any;
    rider.firstName = this.updateForm.get('dt_fname').value;
    rider.lastName = this.updateForm.get('dt_lname').value;
    rider.nic = this.updateForm.get('dt_nic').value;
    rider.address = this.updateForm.get('dt_address').value;
    rider.branch = this.updateForm.get('dt_branch').value;
    rider.contactNo = this.updateForm.get('dt_number').value;
    rider.vehicleType = this.updateForm.get('dt_vtype').value;
    rider.vehicleNumber = this.updateForm.get('dt_vnumber').value;

    this.riderService.updateRiders(rider).then(()=>{
      this.snackBar.open('Rider Updated', 'Undo', {
        duration: 3000
      });
    })
    .catch(err => {
      console.log(err)
      this.snackBar.open('Rider Not Updated', 'Undo', {
        duration: 3000
      });
    })
  }

  deleteRider(id:any){
    this.riderService.deleteRiders(id)
    .then(() => {
      this.snackBar.open('Rider Deleted', 'Undo', {
        duration: 3000
      });
    })
    .catch(err => {
      console.log(err)
      this.snackBar.open('Rider Not Deleted', 'Undo', {
        duration: 3000
      });
    })
  }
  
}
