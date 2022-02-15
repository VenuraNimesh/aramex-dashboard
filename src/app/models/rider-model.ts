import { Role } from './role';

export interface Rider {
    // id: string;
    firstName: string;
    lastName: string;
    email: string
    nic: string;
    address: string;
    branch: string;
    contactNo: string;
    vehicleType: string;
    vehicleNumber: string;
    role: string;
    isActive: Boolean;
}
