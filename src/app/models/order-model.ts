export interface Order {
    customerName: string;
    address: string;
    orderID: string;
    codAmount: number;
    rider: string;
    riderID: string;
    createdDate: any;
    updateDate: any;
    qrCode: string;
    state: number;
    description: string;
    riderReasons: Array<string>;
    isReceived: boolean;
}