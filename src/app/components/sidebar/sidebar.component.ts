import { Component, OnInit } from '@angular/core';

declare const $: any;
declare interface RouteInfo {
  path: string;
  title: string;
  icon: string;
  class: string;
}

export const ROUTES: RouteInfo[] = [
  { path: '', title: 'Dashboard', icon: 'dashboard', class: '' },
  { path: '/add-orders', title: 'Add Orders', icon: 'add_to_queue', class: '' },
  { path: '/returned-orders', title: 'Returned Orders', icon: 'add_to_queue', class: '' },
  // { path: '/add-user', title: 'Add Staff User', icon: 'person_add', class: '' },
  // { path: '/update-user', title: 'Update Staff User', icon: 'edit', class: '' },
  // { path: '/view-user', title: 'View Staff User', icon: 'perm_contact_calendar', class: '' },
  // { path: '/add-device-type', title: 'Add Device Type',  icon:'add_to_queue', class: '' },
  // { path: '/list-device-type', title: 'List Device Types',  icon:'devices_other', class: '' },
  // { path: '/add-products', title: 'Add Products',  icon:'add_to_queue', class: '' },
  // { path: '/view-products', title: 'View Products',  icon:'devices_other', class: '' },
  // { path: '/generate-serial-id', title: 'Generate SerilaIDs',  icon:'dns', class: '' },
  // { path: '/view-serial-idinfo', title: 'View SerilaID Info',  icon:'devices_other', class: '' },
  // { path: '/view-home', title: 'View Home Info',  icon:'home', class: '' },
  // { path: '/orelhome-users', title: 'OrelHome Users',  icon:'person', class: '' },
  // { path: '/user-profile', title: 'User Profile',  icon:'person', class: '' },
  // { path: '/table-list', title: 'Table List',  icon:'content_paste', class: '' },
  // { path: '/typography', title: 'Typography',  icon:'library_books', class: '' },
  // { path: '/icons', title: 'Icons',  icon:'bubble_chart', class: '' },
  // { path: '/maps', title: 'Maps',  icon:'location_on', class: '' },
  // { path: '/notifications', title: 'Notifications',  icon:'notifications', class: '' }
];

export const ROUTESUM: RouteInfo[] = [
  { path: '/add-user', title: 'Add Staff User', icon: 'person_add', class: '' },
  { path: '/update-user', title: 'Update Staff User', icon: 'edit', class: '' },
  { path: '/view-user', title: 'View Staff User', icon: 'perm_contact_calendar', class: '' },
]

export const ROUTESDM: RouteInfo[] = [
  // { path: '/add-device-type', title: 'Add Device Type', icon: 'add_to_queue', class: '' },
  // { path: '/list-device-type', title: 'List Device Types', icon: 'devices_other', class: '' },
  // { path: '/add-products', title: 'Add Products', icon: 'add_to_queue', class: '' },
  // { path: '/view-products', title: 'View Products', icon: 'devices_other', class: '' },
  // { path: '/generate-serial-id', title: 'Generate SerilaIDs', icon: 'dns', class: '' },
  // { path: '/view-serial-idinfo', title: 'View SerilaID Info', icon: 'devices_other', class: '' },
  { path: '/add-riders', title: 'Add Riders', icon: 'add_to_queue', class: '' },
  { path: '/view-riders', title: 'View Riders', icon: 'perm_contact_calendar', class: '' },
  // { path: '/update-riders', title: 'Update Riders', icon: 'edit', class: '' }
]

// export const ROUTESHM: RouteInfo[] = [
//   { path: '/view-home', title: 'View Home Info', icon: 'home', class: '' },
//   { path: '/orelhome-users', title: 'OrelHome Users', icon: 'person', class: '' },
// ]

@Component({
  selector: 'app-sidebar',
  templateUrl: './sidebar.component.html',
  styleUrls: ['./sidebar.component.css']
})
export class SidebarComponent implements OnInit {
  menuItems: any[];
  umMenuItems: any[];
  dmMenuItems: any[];
  hmMenuItems: any[];

  constructor() { }

  ngOnInit() {
    this.menuItems = ROUTES.filter(menuItem => menuItem);
    this.umMenuItems = ROUTESUM.filter(umMenuItems => umMenuItems);
    this.dmMenuItems = ROUTESDM.filter(dmMenuItems => dmMenuItems);
    // this.hmMenuItems = ROUTESHM.filter(hmMenuItems => hmMenuItems);
  }
  isMobileMenu() {
    if ($(window).width() > 991) {
      return false;
    }
    return true;
  };
}
