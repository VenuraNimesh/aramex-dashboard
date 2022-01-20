import { Role } from './role';

export interface User{
    firstName : string;
    lastName : string;
    password : string;
    email : string;
    isActive: Boolean;
    role: string;
}