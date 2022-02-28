import { Component, OnInit } from '@angular/core';
import { MatSnackBar } from '@angular/material/snack-bar';
import { FormControl, Validators, FormGroup, FormBuilder } from '@angular/forms';
import { RiderService } from 'app/services/rider.service';
import { OrderService } from 'app/services/order.service';
import { Rider } from 'app/models/rider-model';
import { Order } from 'app/models/order-model';
import { MatRadioChange } from '@angular/material';

@Component({
  selector: 'app-add-orders',
  templateUrl: './add-orders.component.html',
  styleUrls: ['./add-orders.component.scss']
})
export class AddOrdersComponent implements OnInit {
  addForm: FormGroup;
  submitted = false;
  ridersNameArr: Array<String> = [];
  isCod: boolean;
  activeState: boolean;

  constructor(
    private snackBar: MatSnackBar,
    private formBuilder: FormBuilder,
    private riderService: RiderService,
    private orderService: OrderService
  ) { 
    this.riderService.getAllRiders().subscribe(riderData => {
      this.ridersNameArr = [];
      riderData.forEach(doc => {
        let rider = {} as Rider;
        rider = doc as Rider;
        let riderName = rider.firstName + ' ' + rider.lastName;
        let riderID = rider.email;

        let riderDetails = {} as any;
        riderDetails.riderName = riderName;
        riderDetails.riderID = riderID;

        this.ridersNameArr.push(riderDetails);
      });
      console.log("Rider",this.ridersNameArr)
    })
  }

  ngOnInit() {
    this.addForm = this.formBuilder.group({
      dt_name: ['', Validators.required],
      dt_address: ['', Validators.required],
      dt_orderID: ['', Validators.required],
      dt_rider: ['', Validators.required],
      dt_cod: ['']
    });
  }

 

  get f() { return this.addForm.controls; }

  paymentType($event: MatRadioChange){
    if ($event.value === 'COD') {
      this.isCod = true;
    } 
    else if ($event.value === 'Paid') {
      this.isCod = false;
    }
  }

  createOrder(){
    this.submitted = true;

    if (this.addForm.invalid) {
      return;
    }

    let orderCreatedDate = new Date(Date.now()).toLocaleString();
    let orderDate = (orderCreatedDate.split(",")[0]).replace(/[/]/g, "-");
    //const orderDate = orderCreatedDate.getDay() + "-" + orderCreatedDate.getMonth() + "-" + orderCreatedDate.getFullYear();
    console.log("orderDate",orderDate)

    let riderName = this.addForm.get('dt_rider').value;
    let rider_id: string;
    this.ridersNameArr.forEach((riderData:any) => {
      if(riderData.riderName == riderName)
        rider_id = riderData.riderID;
    })

    console.log("rider_id",rider_id);

    let order = {} as Order;
    order.customerName = this.addForm.get('dt_name').value;
    order.address = this.addForm.get('dt_address').value;
    order.orderID = this.addForm.get('dt_orderID').value;
    order.rider = riderName;
    order.riderID = rider_id;
    order.createdDate = Date.now();
    order.updateDate = Date.now();
    order.state = 0;
    order.riderReasons = [];
    console.log("Orders",order)

    if(this.isCod) {
      // order.codAmount = parseFloat(this.addForm.get('dt_cod').value);
      order.codAmount = this.addForm.get('dt_cod').value;

      this.orderService.getQRCode(order.codAmount, order.orderID).subscribe(qrData => {
        if(qrData){
          let qrDoc = qrData as any;
          order.qrCode = qrDoc.data.qrDataString;
         
          this.orderService.addOrders(order, rider_id, orderDate).then(() => {
            this.snackBar.open('Order Added', 'Undo', {
              duration: 3000
            });
          })
          .catch(err => {
            console.log(err)
            this.snackBar.open('Order Not Added', 'Undo', {
              duration: 3000
            });
          })
        }
      })
    }
    else {
      this.orderService.addOrders(order, rider_id, orderDate).then(() => {
        this.snackBar.open('Order Added', 'Undo', {
          duration: 3000
        });
      })
      .catch(err => {
        console.log(err)
        this.snackBar.open('Order Not Added', 'Undo', {
          duration: 3000
        });
      })
    }
  }
  
}
