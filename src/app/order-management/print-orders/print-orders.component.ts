import { AfterViewInit, Component, OnInit, ViewChild, ElementRef } from '@angular/core';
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
import jspdf from 'jspdf';
import html2canvas from 'html2canvas';
import autoTable, { Cell, CellHookData } from 'jspdf-autotable'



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
  updateOrderID: any;
  previousRiderID: string;
  newRiderID: string;
  orderDate: string;

  addForm: FormGroup;
  updateForm: FormGroup;
  submitted = false;

  public displayedColumns: string[] = ['orderID', 'customerName', 'address', 'codAmount', 'createdDate', 'rider', 'qrCode', 'status', 'checkBox', 'edit'];
  public printingColumns: string[] = ['orderID', 'customerName', 'address', 'codAmount', 'createdDate', 'rider', 'qrCode'];
  dataSource: MatTableDataSource<Order>;

  closeModal: string | undefined;

  @ViewChild('paginator', { static: false }) paginator: MatPaginator;

  @ViewChild('content', { static: false }) content: ElementRef;

  @ViewChild('check', { static: false }) check: ElementRef;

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
      console.log("Orders", this.ordersArr)
      this.orderCount = this.ordersArr.length;

      //Initially printing array is equal to all the orders of the day
      this.printingOrdersArr = this.ordersArr;

      this.dataSource = new MatTableDataSource(this.ordersArr);
      this.dataSource.paginator = this.paginator;
    })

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
      this.riderCount = this.ridersNameArr.length
      // let riderDetails = {} as any;
      // riderDetails.riderName = "ALL"
      // this.ridersNameArr.push(riderDetails)
      console.log("Rider", this.ridersNameArr)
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

  ngOnInit() {
    this.addForm = this.formBuilder.group({
      startPicker1: [''],
      endPicker1: ['']
    });

    this.updateForm = this.formBuilder.group({
      dt_rider: ['', Validators.required],
      dt_address: ['', Validators.required]
    });

    // this.updateForm = new FormGroup({
    //   dt_rider: new FormControl(),
    //   dt_address: new FormControl()
    // })
  }

  get f() { return this.addForm.controls; }
  get g() { return this.updateForm.controls; }

  filterByDate() {
    this.submitted = true;

    if (this.addForm.invalid) {
      return;
    }

    const startDate = Date.parse(this.addForm.get('startPicker1').value);
    const endDate = Date.parse(this.addForm.get('endPicker1').value);
    console.log("Start,end", startDate)

    this.orderService.getOrderByDate(startDate, endDate).subscribe((data) => {
      console.log("docREd", data)
      this.filteredOrdersArr = data;
      this.printingOrdersArr = data;
      this.dataSource = new MatTableDataSource(data);
    })
  }

  viewAllOrders() {
    this.dataSource = new MatTableDataSource(this.ordersArr);
  }

  selectChangeHandler(event) {
    this.ridersNameArr.forEach((riderData: any) => {
      if (riderData.riderName == event)
        this.newRiderID = riderData.riderID;
    })

    if (this.filteredOrdersArr.length != 0) {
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
    else {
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
    if (ev.target.checked) {
      this.printingOrdersArr.push(element);
    }

    else {
      let removeIndex = this.printingOrdersArr.findIndex(itm => itm === element);

      if (removeIndex !== -1) {
        this.printingOrdersArr.splice(removeIndex, 1);
      }
    }
    console.log("Array", this.printingOrdersArr)
  }

  triggerModal(content: any, element: Order) {
    console.log("eleme", element)
    //Rider dosen't change when try to change the rider when in the same forms
    this.previousRiderID = element.riderID;
    //let orderCreatedDate = new Date(element.createdDate).toLocaleString();
    //console.log("orderCreatedDate",orderCreatedDate)
    //this.orderDate = (orderCreatedDate.split(",")[0]).replace(/[/]/g, "-");
    this.orderDate = (element.createdDate).replace(/[/]/g, "-");
    console.log("orderDate", this.orderDate)

    this.updateOrderID = element.orderID;

    this.updateForm.get('dt_address').setValue(element.address);
    this.updateForm.get('dt_rider').setValue(element.rider);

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

  updateOrder() {
    this.submitted = true;

    if (this.updateForm.invalid) {
      return;
    }

    let order = {} as Order;
    order.orderID = this.updateOrderID;
    order.rider = this.updateForm.get('dt_rider').value;
    order.riderID = this.newRiderID;
    order.address = this.updateForm.get('dt_address').value;

    console.log("ordesChange", order)

    this.orderService.updateOrders(order, this.previousRiderID, this.newRiderID, this.orderDate).then(() => {
      this.snackBar.open('Order Updated', 'Undo', {
        duration: 3000
      });
    })
      .catch(err => {
        console.log(err)
        this.snackBar.open('Order Not Updated', 'Undo', {
          duration: 3000
        });
      })
  }

  printOrders() {
    //let w = window.open('width=300,height=400')
    //window.print();


    //let DATA = doc.autoTableHtmlToJson()
    //const doc: jspdf = new jspdf("p", "mm", "a4");
    // console.log("Printing",this.printingOrdersArr)
    let DATA = document.getElementById('hello');
    let DATA3 = document.getElementsByClassName('.checkx');
    let DATA2 = document.querySelectorAll<HTMLElement>('.checkx')
    let DATA4 = document.querySelectorAll<HTMLElement>('.editbtn')

    for (var i = 0; i < DATA2.length; i++) {
      DATA2[i].style.display = 'none';
      DATA4[i].style.display = 'none';
    }


    //let DATA1 = DATA.removeChild(DATA3);
    console.log("data", DATA)
    console.log("data3", DATA3)

    html2canvas(DATA).then(canvas => {

      let fileWidth = 208;
      let fileHeight = canvas.height * fileWidth / canvas.width;

      const FILEURI = canvas.toDataURL('image/png')
      let PDF = new jspdf('p', 'mm', 'a4');
      let position = 0;
      PDF.addImage(FILEURI, 'PNG', 0, position, fileWidth, fileHeight)

      //PDF.save('angular-demo.pdf');
      //PDF.output("dataurlnewwindow");
      PDF.save('AramexReport.pdf')

      for (var i = 0; i < DATA2.length; i++) {
        DATA2[i].style.display = 'visible';
        DATA4[i].style.display = 'visible';
      }
    });

    //   let doc = new jspdf('p', 'mm', 'a4');
    //   const col = [["Order Id", "Customer Name", "Address", "COD Amount", "Date", "QR"]];
    //   let rows = [[]];
    //   let rider: string;
    //   let qrCode;

    //   //var data = doc.autoTableHtmlToJson(tablaDatos[0]);

    //   this.printingOrdersArr.forEach(element => {

    //     if(element.qrCode){
    //       qrCode = 'data:image/png;base64,'+element.qrCode;
    //       console.log("QR", qrCode)
    //     }
    //     let image = doc.addImage(qrCode, 'PNG', 15, 15, 10, 10);
    //     console.log("Image",image)

    //     let temp = [element.orderID, element.customerName, element.address, element.codAmount, element.createdDate ];
    //     //temp.push(doc.addImage(qrCode, 'JPEG', 15, 15, 10, 10))
    //     console.log("Temp",temp)
    //     rows.push(temp);
    //     rider = element.rider;
    //   });

    //   autoTable(doc, {
    //     head: col,
    //     body: rows,
    //     didDrawPage: (dataArg) => { 
    //       dataArg.table.body.forEach(cells => {
    //       let td = cells.raw;

    //         //console.log("Body",cells)
    //       })

    //       // if(qrCode){
    //       //   doc.addImage(qrCode, 'JPEG', 180, 50, 10, 10)
    //       // }
    //      doc.text(rider, dataArg.settings.margin.left, 10);
    //     }
    // }); 
    // //doc.addImage(qrCode, 'PNG',15, 40, 180, 160);
    // doc.save('table.pdf');
  }

  printingOrdersUsingArray() {
    let DATA = document.getElementById('content');
    console.log("data", DATA)

    let doc = new jspdf('p', 'mm', 'a4');
    const col = [["Order Id", "Customer Name", "Address", "COD Amount", "Date", "QR"]];
    let rows = [[]];
    let rider: string;
    let qrCode;

    this.printingOrdersArr.forEach(element => {

      if (element.qrCode) {
        qrCode = 'data:image/png;base64,' + element.qrCode;
        console.log("QR", qrCode)
      }
      let image = doc.addImage(qrCode, 'PNG', 15, 15, 10, 10);
      console.log("Image", image)

      let temp = [element.orderID, element.customerName, element.address, element.codAmount, element.createdDate];
      //temp.push(doc.addImage(qrCode, 'JPEG', 15, 15, 10, 10))
      console.log("Temp", temp)
      rows.push(temp);
      rider = element.rider;
    });

    autoTable(doc, {
      head: col,
      body: rows,
      didDrawPage: (dataArg) => {
        dataArg.table.body.forEach(cells => {
          let td = cells.raw;

          //console.log("Body",cells)
        })

        // if(qrCode){
        //   doc.addImage(qrCode, 'JPEG', 180, 50, 10, 10)
        // }
        doc.text(rider, dataArg.settings.margin.left, 10);
      }
    });
    //doc.addImage(qrCode, 'PNG',15, 40, 180, 160);
    doc.save('table.pdf');
  }

  // printOrderss(){
  //   let doc = new jspdf('p', 'mm', 'a4');
  // autoTable(doc, {
  //   html: '#mytable',
  //   bodyStyles: {minCellHeight: 15},
  //   didDrawCell: function(data) {
  //     if (data.column.index === 5 && data.cell.section === 'body') {
  //        var td = data.cell.raw;
  //        var img = td.getElementsByTagName('img')[0];
  //        var dim = data.cell.height - data.cell.padding('vertical');
  //        var textPos = data.cell.textPos;
  //        doc.addImage(img.src, textPos.x,  textPos.y, dim, dim);
  //     }
  //   }
  // });

  //     doc.save("table.pdf");

  // }



}
