export interface Products {
  id: string;
  name: string;
  manufacturer: string;
  platformType: string;
  deviceTypeID: string;
  deviceParentTypeID: string;
  components: {};
  isActive: boolean;
  productData : any;
  deviceName: string;
}

export interface ProductsView {
  id: string;
  name: string;
  manufacturer: string;
  platformType: string;
  deviceTypeID: string;
  deviceParentTypeID: string;
  deviceName: string;
  isActive: boolean;
  components: {};
}
