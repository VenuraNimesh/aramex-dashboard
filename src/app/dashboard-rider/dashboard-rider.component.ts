import { AfterViewInit, Component, OnInit, ViewChild } from '@angular/core';
import * as Chartist from 'chartist';
import { UserService } from '../user-management/user.service';
import { FormControl, Validators, FormGroup, FormBuilder } from '@angular/forms';
import { MatSnackBar } from '@angular/material/snack-bar';
import { OrderService } from 'app/services/order.service';
import { RiderService } from 'app/services/rider.service';
import { Order } from 'app/models/order-model';
import { MatPaginator } from '@angular/material/paginator';
import { MatTableDataSource } from '@angular/material';
import { ModalDismissReasons, NgbModal } from '@ng-bootstrap/ng-bootstrap';
import { Rider } from 'app/models/rider-model';
import { BehaviorSubject } from 'rxjs/BehaviorSubject';
import { AngularFirestore } from '@angular/fire/firestore';
import { RiderOrdersService } from 'app/services/rider-orders.service';

@Component({
    selector: 'app-dashboard',
    templateUrl: './dashboard-rider.component.html',
    styleUrls: ['./dashboard-rider.component.scss']
})
export class DashboardRiderComponent implements AfterViewInit, OnInit {

    staffUserCount: String;
    orderCount: any;
    ordersArr: any;
    returnReasonsArr: Array<string> = ['No Reply', 'No Response', 'Nobody', 'Unhappy Customer', 'Other'];
    returnReasonsUptoDate: Array<string> = [];

    printingOrdersArr: Array<Order> = [];
    filteredOrdersArr: Array<Order> = [];
    subscription: any;

    returnOrderId: string;
    riderReturnReason: string;
    riderAttempt: number;

    addForm: FormGroup;
    returnForm: FormGroup;
    submitted = false;

    public displayedColumns: string[] = ['orderID', 'customerName', 'address', 'codAmount', 'createdDate', 'rider', 'qrCode', 'status', 'returnStatus', 'success', 'return'];
    dataSource: MatTableDataSource<Order>;

    closeModal: string | undefined;

    @ViewChild('paginator', { static: false }) paginator: MatPaginator;


    constructor(private firestore: AngularFirestore,
        private formBuilder: FormBuilder,
        private modalService: NgbModal,
        private orderService: OrderService,
        private snackBar: MatSnackBar,
        private riderOrderService: RiderOrdersService
    ) {
        // console.log("user", localStorage.getItem("userId"))
        // this.subscription = this.riderOrderService.getAllRiderOrders().subscribe(async orderData => {
        //     this.ordersArr = await orderData as any;
        //     console.log("OrderA", this.ordersArr)
        //     this.orderCount = this.ordersArr.length;
        //     this.dataSource = new MatTableDataSource(this.ordersArr);
        // })

        // const docref = this.firestore.collection('rider-table').doc( 'venolishehara@gmail.com' + '/orders/' + '4-1-2022');
        // docref.get().toPromise().then((snap) => {
        //     const data = snap.data();
        //     console.log('data');
        //     console.log(data);
        //     data['ordersArray'].forEach(docID => {
        //         console.log('docID');
        //         console.log(docID);
        //         this.firestore.collection('order-table' ).doc(docID).get().toPromise().then((ordersnap) => {
        //             console.log('ordersnap');
        //             console.log(ordersnap.data());
        //             let order = {} as Order;
        //             order = ordersnap.data() as Order;
        //             console.log('order');
        //             console.log(order);
        //             this.ordersArr.push(order);
        //         });
        //     });
        // }).then(() => {
        //     this.dataSource = new MatTableDataSource(this.ordersArr);
        //     this.orderCount = this.ordersArr.length;

        // }).catch((err) => {
        //     console.error(err)
        // });


    }

    // constructor(
    //     private orderService: OrderService,
    //     private riderService: RiderService,
    //     private staffUserService: UserService,
    //     private formBuilder: FormBuilder,
    //     private snackBar: MatSnackBar,
    //     private modalService: NgbModal,
    // ) {
    //
    //     this.orderService.getAllOrders().subscribe(orderData => {
    //         this.ordersArr = orderData as Array<Order>;
    //         console.log('Orders', this.ordersArr)
    //         this.orderCount = this.ordersArr.length;
    //
    //         this.dataSource = new MatTableDataSource(this.ordersArr);
    //         this.dataSource.paginator = this.paginator;
    //     })
    //
    //
    //
    //     staffUserService.getStaffUserCount().then((sCount => {
    //         this.staffUserCount = sCount as any;
    //     }))
    // }
    ngAfterViewInit(): void {
        console.log("user", localStorage.getItem("userId"))
        this.subscription = this.riderOrderService.getAllRiderOrders().subscribe(async orderData => {
            this.ordersArr = await orderData as any;
            console.log("OrderA", this.ordersArr)
            this.orderCount = this.ordersArr.length;
            this.dataSource = new MatTableDataSource(this.ordersArr);
        })

        this.dataSource = new MatTableDataSource(this.ordersArr);
        this.dataSource.paginator = this.paginator;
        this.orderCount = this.ordersArr.length;
        console.log('orderArrayAfter', this.ordersArr);
    }

    // ngOnDestroy() {
    //     if (this.subscription) {
    //         console.log("destroy2")
    //         this.subscription.unsubscribe();
    //     }
    // }

    get f() { return this.addForm.controls; }

    filterByDate() {
        const startDate = Date.parse(this.addForm.get('startPicker').value);
        const endDate = Date.parse(this.addForm.get('endPicker').value);
        console.log('Start,end', startDate)

        this.orderService.getOrderByDate(startDate, endDate).subscribe((data) => {
            console.log('docREd', data)
            this.filteredOrdersArr = data;
            this.dataSource = new MatTableDataSource(data);
        })
    }

    viewAllOrders() {
        this.dataSource = new MatTableDataSource(this.ordersArr);
        this.dataSource.paginator = this.paginator;
        this.orderCount = this.ordersArr.length;
        console.log('orderCount');
        console.log(this.orderCount);
    }

    selectChangeHandler(event) {
        if (this.filteredOrdersArr.length != 0) {
            if (event == 'All') {
                this.dataSource = new MatTableDataSource(this.filteredOrdersArr);
            } else {
                const eventOrdersArr = [];
                // this.printingOrdersArr = []; //Remove if necessary
                this.filteredOrdersArr.forEach(orderDoc => {
                    if (orderDoc.rider == event) {
                        eventOrdersArr.push(orderDoc);
                    }
                })
                this.dataSource = new MatTableDataSource(eventOrdersArr);
            }
        } else {
            if (event == 'All') {
                this.viewAllOrders();
            } else {
                const eventOrdersArr = [];
                // this.printingOrdersArr = []; //Remove if necessary
                this.ordersArr.forEach(orderDoc => {
                    if (orderDoc.rider == event) {
                        eventOrdersArr.push(orderDoc);
                    }
                })
                this.dataSource = new MatTableDataSource(eventOrdersArr);
            }
        }
    }

    triggerModal(content: any, element: Order) {
        this.returnOrderId = element.orderID;
        this.riderAttempt = element.state;
        console.log("riderAttempt",this.riderAttempt)
        console.log("eleme",element)
        this.returnReasonsUptoDate = element.riderReasons;
        this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title' }).result.then((res) => {
            this.closeModal = `Closed with: ${res}`;
        }, (res) => {
            this.closeModal = `Dismissed ${this.getDismissReason(res)}`;
        });
    }

    selectChangeReason(event) {
        switch (event) {
            case this.returnReasonsArr[1]:
                this.riderReturnReason = this.returnReasonsArr[1];
                console.log(this.returnReasonsArr[1]);
                break;
            case this.returnReasonsArr[2]:
                this.riderReturnReason = this.returnReasonsArr[2];
                console.log(this.returnReasonsArr[2]);
                break;
            case this.returnReasonsArr[3]:
                this.riderReturnReason = this.returnReasonsArr[3];
                console.log(this.returnReasonsArr[3]);
                break;
            case this.returnReasonsArr[4]:
                this.riderReturnReason = this.returnReasonsArr[4];
                console.log(this.returnReasonsArr[4]);
                break;
            default:
                this.riderReturnReason = "No such day exists!";
                break;
        }
    }

    updateReturnOrder() {
        this.submitted = true;

        if (this.returnForm.invalid) {
            return;
        }

        if (this.riderAttempt >= 3) {
            this.snackBar.open('Maximum Attempts Reached', 'Undo', {
                duration: 3000
            });
        } else {
            let order = {} as Order;
            order.riderReasons = this.returnReasonsUptoDate;
            console.log("this.returnReasonsUptoDate",this.returnReasonsUptoDate)
            order.riderReasons.push(this.riderReturnReason);
            order.state = this.riderAttempt + 1;
            order.isReceived = false;

            this.orderService.updateReturnedOrder(order, this.returnOrderId).then(() => {
                this.snackBar.open('Order Returned', 'Undo', {
                    duration: 3000
                });
            })
                .catch(err => {
                    console.log(err)
                    this.snackBar.open('Order Not Returned', 'Undo', {
                        duration: 3000
                    });
                })
        }


    }

    suceessOrder(element: Order) {

        let updatingOrder = {} as any;
        updatingOrder.orderID = element.orderID;
        updatingOrder.state = -1;

        if(element.state < 3) {
            this.riderOrderService.updateRiderOrders(updatingOrder)
            .then(() => {
                this.snackBar.open('Order Delivered', 'Undo', {
                    duration: 3000
                });
            })
            .catch(err => {
                console.log(err)
                this.snackBar.open('Order Error', 'Undo', {
                    duration: 3000
                });
            })
        }
        else {
            this.snackBar.open('Maximum Attempts Reached', 'Undo', {
                duration: 3000
            });
        }
        
    }

    returnOrder(orderDetails: Order) {
        let _state: any;

        //Once order returned again it can be return after 1 hour
        let nextReturnTime = orderDetails.updateDate + (24 * 60 * 60 * 1000);

        if (orderDetails.state < 3) {
            if (Date.now() > nextReturnTime) {
                _state = orderDetails.state + 1;

                let updatingOrder = {} as any;
                updatingOrder.orderID = orderDetails.orderID;
                updatingOrder.state = _state;
                updatingOrder.updateDate = Date.now();

                this.riderOrderService.updateRiderOrders(updatingOrder)
                    .then(() => {
                        this.snackBar.open('Order Returned', 'Undo', {
                            duration: 3000
                        });
                    })
                    .catch(err => {
                        console.log(err)
                        this.snackBar.open('Order Error', 'Undo', {
                            duration: 3000
                        });
                    })
            }

            else {
                console.log('Order cannot be return until one hour')
                this.snackBar.open('Order cannot be return until one hour within same day', 'Undo', {
                    duration: 3000
                });
            }
        }

        else {
            //Develop this part
            console.log('Return to Aramex')
            this.snackBar.open('Return Order to Aramex', 'Undo', {
                duration: 3000
            });
        }


    }


    exportOrders(content: any) {
        this.modalService.open(content, { ariaLabelledBy: 'modal-basic-title', size: 'xl' }).result.then((res) => {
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

    printOrders() {
        // let w = window.open('width=300,height=400')
        window.print();
    }

    startAnimationForLineChart(chart) {
        let seq: any, delays: any, durations: any;
        seq = 0;
        delays = 80;
        durations = 500;

        chart.on('draw', function (data) {
            if (data.type === 'line' || data.type === 'area') {
                data.element.animate({
                    d: {
                        begin: 600,
                        dur: 700,
                        from: data.path.clone().scale(1, 0).translate(0, data.chartRect.height()).stringify(),
                        to: data.path.clone().stringify(),
                        easing: Chartist.Svg.Easing.easeOutQuint
                    }
                });
            } else if (data.type === 'point') {
                seq++;
                data.element.animate({
                    opacity: {
                        begin: seq * delays,
                        dur: durations,
                        from: 0,
                        to: 1,
                        easing: 'ease'
                    }
                });
            }
        });

        seq = 0;
    };
    startAnimationForBarChart(chart) {
        let seq2: any, delays2: any, durations2: any;

        seq2 = 0;
        delays2 = 80;
        durations2 = 500;
        chart.on('draw', function (data) {
            if (data.type === 'bar') {
                seq2++;
                data.element.animate({
                    opacity: {
                        begin: seq2 * delays2,
                        dur: durations2,
                        from: 0,
                        to: 1,
                        easing: 'ease'
                    }
                });
            }
        });

        seq2 = 0;
    };
    ngOnInit() {
        /* ----------==========     Daily Sales Chart initialization For Documentation    ==========---------- */

        this.addForm = this.formBuilder.group({
            startPicker: ['', Validators.required],
            endPicker: ['', Validators.required]
        });

        this.returnForm = this.formBuilder.group({
            dt_name: ['']
        });

        const dataDailySalesChart: any = {
            labels: ['M', 'T', 'W', 'T', 'F', 'S', 'S'],
            series: [
                [12, 17, 7, 17, 23, 18, 38]
            ]
        };

        const optionsDailySalesChart: any = {
            lineSmooth: Chartist.Interpolation.cardinal({
                tension: 0
            }),
            low: 0,
            high: 50, // creative tim: we recommend you to set the high sa the biggest value + something for a better look
            chartPadding: { top: 0, right: 0, bottom: 0, left: 0 },
        }

        const dailySalesChart = new Chartist.Line('#dailySalesChart', dataDailySalesChart, optionsDailySalesChart);

        this.startAnimationForLineChart(dailySalesChart);


        /* ----------==========     Completed Tasks Chart initialization    ==========---------- */

        const dataCompletedTasksChart: any = {
            labels: ['12p', '3p', '6p', '9p', '12p', '3a', '6a', '9a'],
            series: [
                [230, 750, 450, 300, 280, 240, 200, 190]
            ]
        };

        const optionsCompletedTasksChart: any = {
            lineSmooth: Chartist.Interpolation.cardinal({
                tension: 0
            }),
            low: 0,
            high: 1000, // creative tim: we recommend you to set the high sa the biggest value + something for a better look
            chartPadding: { top: 0, right: 0, bottom: 0, left: 0 }
        }

        const completedTasksChart = new Chartist.Line('#completedTasksChart', dataCompletedTasksChart, optionsCompletedTasksChart);

        // start animation for the Completed Tasks Chart - Line Chart
        this.startAnimationForLineChart(completedTasksChart);



        /* ----------==========     Emails Subscription Chart initialization    ==========---------- */

        const datawebsiteViewsChart = {
            labels: ['J', 'F', 'M', 'A', 'M', 'J', 'J', 'A', 'S', 'O', 'N', 'D'],
            series: [
                [542, 443, 320, 780, 553, 453, 326, 434, 568, 610, 756, 895]

            ]
        };
        const optionswebsiteViewsChart = {
            axisX: {
                showGrid: false
            },
            low: 0,
            high: 1000,
            chartPadding: { top: 0, right: 5, bottom: 0, left: 0 }
        };
        const responsiveOptions: any[] = [
            ['screen and (max-width: 640px)', {
                seriesBarDistance: 5,
                axisX: {
                    labelInterpolationFnc: function (value) {
                        return value[0];
                    }
                }
            }]
        ];
        const websiteViewsChart = new Chartist.Bar('#websiteViewsChart', datawebsiteViewsChart, optionswebsiteViewsChart, responsiveOptions);

        // start animation for the Emails Subscription Chart
        this.startAnimationForBarChart(websiteViewsChart);
    }

}
