import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import { UserService } from '../../user-management/user.service';
import { FormControl, Validators, FormGroup, FormBuilder } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { OrderService } from 'app/services/order.service';
import { RiderService } from 'app/services/rider.service';
import { Order } from 'app/models/order-model';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Rider } from 'app/models/rider-model';

@Component({
  selector: 'app-print-orders',
  templateUrl: './print-orders.component.html',
  styleUrls: ['./print-orders.component.scss']
})
export class PrintOrdersComponent implements AfterViewInit, OnInit {

  productCount: String
  riderCount: any
  staffUserCount: String
  orderCount: any
  ordersArr: Array<Order> = [];
  ridersNameArr: Array<String> = [];
  printingOrdersArr: Array<Order> = [];
  ordersView: Array<any> = [];
  filteredOrdersArr: Array<Order> = [];

  addForm: FormGroup;
  submitted = false;

  public displayedColumns: string[] = ['orderID', 'customerName', 'address', 'codAmount', 'createdDate', 'rider', 'qrCode', 'checkBox'];
  public printingColumns: string[] = ['orderID', 'customerName', 'address', 'codAmount', 'createdDate', 'rider', 'qrCode'];
  dataSource: MatTableDataSource<Order>;

  closeModal: string | undefined;

  @ViewChild('paginator', { static: false }) paginator: MatPaginator;
  
  constructor(
    private orderService: OrderService,
    private riderService: RiderService,
    private staffUserService: UserService,
    private formBuilder: FormBuilder,
    private snackBar: MatSnackBar,
    private modalService: NgbModal,
    ) {

    
    this.orderService.getTodayOrders().subscribe(orderData => {
      this.ordersArr = orderData as Array<Order>;
      console.log("Orders",this.ordersArr)
      this.orderCount = this.ordersArr.length;

      this.dataSource = new MatTableDataSource(this.ordersArr);
      this.dataSource.paginator = this.paginator;
    })

    this.riderService.getAllRiders().subscribe(riderData => {
      this.ridersNameArr = [];
      riderData.forEach(doc => {
        let rider = {} as Rider;
        rider = doc as Rider;
        let riderName = rider.firstName + ' ' + rider.lastName;
        this.ridersNameArr.push(riderName);
        this.riderCount = this.ridersNameArr.length
      });
      this.ridersNameArr.push("All")
      console.log("Rider",this.ridersNameArr)
    })

   
  }
  ngAfterViewInit(): void {
    this.addForm = this.formBuilder.group({
      startPicker1: [''],
      endPicker1: ['']
    });

    this.dataSource = new MatTableDataSource(this.ordersArr);
    this.dataSource.paginator = this.paginator;
  }
  
  get f() { return this.addForm.controls; }

  filterByDate(){
    this.submitted = true;
   
    if (this.addForm.invalid) {
      return;
    }

    const startDate = Date.parse(this.addForm.get('startPicker1').value);
    const endDate = Date.parse(this.addForm.get('endPicker1').value);
    console.log("Start,end",startDate)

    this.orderService.getOrderByDate(startDate, endDate).subscribe((data)=> {
      console.log("docREd",data)
      this.filteredOrdersArr = data;
      this.dataSource = new MatTableDataSource(data);
    })
  }

  viewAllOrders() {
    this.dataSource = new MatTableDataSource(this.ordersArr);
  }

  selectChangeHandler(event) {
    if(this.filteredOrdersArr.length != 0){
      if (event == "All") {
        this.dataSource = new MatTableDataSource(this.filteredOrdersArr);
      }
      else {
        let eventOrdersArr = [];
        //this.printingOrdersArr = []; //Remove if necessary
        this.filteredOrdersArr.forEach(orderDoc => {
          if (orderDoc.rider == event) {
            eventOrdersArr.push(orderDoc);
          }
        })
        this.dataSource = new MatTableDataSource(eventOrdersArr);
      }
    }
    else{
      if (event == "All") {
        this.viewAllOrders();
      }
      else {
        let eventOrdersArr = [];
        //this.printingOrdersArr = []; //Remove if necessary
        this.ordersArr.forEach(orderDoc => {
          if (orderDoc.rider == event) {
            eventOrdersArr.push(orderDoc);
          }
        })
        this.dataSource = new MatTableDataSource(eventOrdersArr);
      }
    }
    
  }


  getCheckboxValues(ev, element) {
    if(ev.target.checked){
      this.printingOrdersArr.push(element);
    }

    else{
      let removeIndex = this.printingOrdersArr.findIndex(itm => itm === element);

      if(removeIndex !== -1) {
        this.printingOrdersArr.splice(removeIndex,1);
      }
    }
    console.log("Array",this.printingOrdersArr)
  }

  printOrders(){
    //let w = window.open('width=300,height=400')
    window.print();
  }

  ngOnInit() {
    this.addForm = this.formBuilder.group({
      startPicker1: [''],
      endPicker1: ['']
    });
  }

}
