import {NgModule} from '@angular/core';
import {RouterModule} from '@angular/router';
import {CommonModule} from '@angular/common';
import {FormsModule, ReactiveFormsModule} from '@angular/forms';
import {AdminLayoutRoutes} from './admin-layout.routing';
import {DashboardComponent} from '../../dashboard/dashboard.component';
import {UserProfileComponent} from '../../user-profile/user-profile.component';
import {TableListComponent} from '../../table-list/table-list.component';
import {TypographyComponent} from '../../typography/typography.component';
import {IconsComponent} from '../../icons/icons.component';
import {MapsComponent} from '../../maps/maps.component';
import {NotificationsComponent} from '../../notifications/notifications.component';
import {UpgradeComponent} from '../../upgrade/upgrade.component';
import {IgxGridModule} from 'igniteui-angular';
import {IgxHierarchicalGridModule} from 'igniteui-angular';
import {MaterialDesignFrameworkModule} from 'angular6-json-schema-form';
import {Bootstrap4FrameworkModule} from 'angular6-json-schema-form';

import {
    MatButtonModule,
    MatInputModule,
    MatRippleModule,
    MatFormFieldModule,
    MatTooltipModule,
    MatSelectModule
} from '@angular/material';
import {AddUserComponent} from 'app/user-management/add-user/add-user.component';
import {ViewUserComponent} from 'app/user-management/view-user/view-user.component';
import {UpdateUserComponent} from 'app/user-management/update-user/update-user.component';
import {AngularMaterialModule} from 'app/shared/angular-material/angular-material.module';
import {AngularFireFunctions} from '@angular/fire/functions';
import {AddRidersComponent} from 'app/riders-management/add-riders/add-riders.component';
import {ViewRidersComponent} from 'app/riders-management/view-riders/view-riders.component';
import {UpdateRidersComponent} from 'app/riders-management/update-riders/update-riders.component';
import {AddOrdersComponent} from 'app/order-management/add-orders/add-orders.component';
import {PrintOrdersComponent} from 'app/order-management/print-orders/print-orders.component';

import {HttpClientModule} from '@angular/common/http';
import {DashboardRiderComponent} from '../../dashboard-rider/dashboard-rider.component';
import { ReturnedOrdersComponent } from 'app/order-management/returned-orders/returned-orders.component';


@NgModule({
    imports: [
        CommonModule,
        RouterModule.forChild(AdminLayoutRoutes),
        FormsModule,
        ReactiveFormsModule,
        AngularMaterialModule,
        MatButtonModule,
        MatRippleModule,
        MatFormFieldModule,
        MatInputModule,
        MatSelectModule,
        MatTooltipModule,
        IgxGridModule,
        IgxHierarchicalGridModule,
        MaterialDesignFrameworkModule,
        Bootstrap4FrameworkModule,
        HttpClientModule
    ],
    declarations: [
        DashboardComponent,
        DashboardRiderComponent,
        UserProfileComponent,
        TableListComponent,
        TypographyComponent,
        IconsComponent,
        MapsComponent,
        NotificationsComponent,
        UpgradeComponent,
        AddUserComponent,
        UpdateUserComponent,
        ViewUserComponent,
        AddRidersComponent,
        ViewRidersComponent,
        UpdateRidersComponent,
        AddOrdersComponent,
        ReturnedOrdersComponent,
        PrintOrdersComponent
    ],
    providers: [
        AngularFireFunctions
    ],
})

export class AdminLayoutModule {
}
