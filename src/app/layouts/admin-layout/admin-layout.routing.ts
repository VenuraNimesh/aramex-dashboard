import { Routes } from '@angular/router';
import { RoleGuardService as RoleGuard} from '../../auth/role-guard.service';
import { RedirectGuardService as RedirectGuard} from '../../auth/redirect-guard.service';
import { Role } from '../../models/role'

import { DashboardComponent } from '../../dashboard/dashboard.component';
import { UserProfileComponent } from '../../user-profile/user-profile.component';
import { TableListComponent } from '../../table-list/table-list.component';
import { TypographyComponent } from '../../typography/typography.component';
import { IconsComponent } from '../../icons/icons.component';
import { MapsComponent } from '../../maps/maps.component';
import { NotificationsComponent } from '../../notifications/notifications.component';
import { UpgradeComponent } from '../../upgrade/upgrade.component';
import { AddUserComponent } from 'app/user-management/add-user/add-user.component';
import { UpdateUserComponent } from 'app/user-management/update-user/update-user.component';
import { ViewUserComponent } from 'app/user-management/view-user/view-user.component';
import { AddRidersComponent } from 'app/riders-management/add-riders/add-riders.component';
import { ViewRidersComponent } from 'app/riders-management/view-riders/view-riders.component';
import { UpdateRidersComponent } from 'app/riders-management/update-riders/update-riders.component';
import { AddOrdersComponent } from 'app/order-management/add-orders/add-orders.component';
import { PrintOrdersComponent } from 'app/order-management/print-orders/print-orders.component';
import {DashboardRiderComponent} from '../../dashboard-rider/dashboard-rider.component';
import { ReturnedOrdersComponent } from 'app/order-management/returned-orders/returned-orders.component';

export const AdminLayoutRoutes: Routes = [
    { path: '', canActivate: [RedirectGuard] },
    { path: 'dashboard', component: DashboardComponent,
        // canActivate: [RoleGuard], data: { roles: [Role.Admin]}
        },
    { path: 'dashboard-rider', component: DashboardRiderComponent,
        // canActivate: [RoleGuard], data: { roles: [Role.Rider]}
        },
    // { path: 'user-profile', component: UserProfileComponent },
    // { path: 'table-list', component: TableListComponent },
    // { path: 'typography', component: TypographyComponent },
    // { path: 'icons', component: IconsComponent },
    // { path: 'maps', component: MapsComponent },
    // { path: 'notifications', component: NotificationsComponent },
    // { path: 'upgrade', component: UpgradeComponent },
    { path: 'add-user', component: AddUserComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin]} },
    { path: 'update-user', component: UpdateUserComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin]} },
    { path: 'view-user', component: ViewUserComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin]} },
    { path: 'add-riders', component: AddRidersComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin, Role.OperationalUser]}},
    { path: 'view-riders', component: ViewRidersComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin, Role.OperationalUser]}},
    { path: 'update-riders', component: UpdateRidersComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin, Role.OperationalUser]}},
    { path: 'add-orders', component: AddOrdersComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin, Role.OperationalUser]}},
    { path: 'print-orders', component: PrintOrdersComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin, Role.OperationalUser]}},
    { path: 'returned-orders', component: ReturnedOrdersComponent, canActivate: [RoleGuard], data: { roles: [Role.Admin, Role.OperationalUser]}}
];
