export interface PagedResult<T> {
  items: T[];
  totalCount: number;
  page: number;
  size: number;
}

export interface LoginRequest {
  username: string;
  password: string;
  terminalId: string;
  criterio: 'login';
}

export interface LoginResponse {
  token: string;
  expiresAt: string;
  terminalId: string;
}

export interface Category {
  categoryId: string;
  categoryName: string;
  description?: string;
  pictureBase64?: string;
}

export interface Product {
  productId: string;
  productName: string;
  categoryId?: string;
  categoryName?: string;
  categoryPictureBase64?: string;
  unitPrice: number;
  unitsInStock: number;
  discontinued: boolean;
}

export interface Supplier {
  supplierId: string;
  companyName: string;
  contactName?: string;
  contactTitle?: string;
  address?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  fax?: string;
  homePage?: string;
}

export interface Customer {
  customerId: string;
  companyName: string;
  contactName?: string;
  contactTitle?: string;
  address?: string;
  city?: string;
  region?: string;
  postalCode?: string;
  country?: string;
  phone?: string;
  fax?: string;
}

export interface Employee {
  employeeId: string;
  lastName: string;
  firstName: string;
  title?: string;
  titleOfCourtesy?: string;
  birthDate?: string;
  hireDate?: string;
  city?: string;
  country?: string;
  homePhone?: string;
  reportsTo?: string;
  photoBase64?: string;
}

export interface Shipper {
  shipperId: string;
  companyName: string;
  phone?: string;
}

export interface OrderDetail {
  orderId: string;
  productId: string;
  productName?: string;
  unitPrice: number;
  quantity: number;
  discount: number;
  lineTotal: number;
}

export interface Order {
  orderId: string;
  customerId?: string;
  customerCompanyName?: string;
  employeeId?: string;
  employeeFullName?: string;
  orderDate?: string;
  requiredDate?: string;
  shippedDate?: string;
  shipVia?: string;
  shipperCompanyName?: string;
  freight?: number;
  shipName?: string;
  shipAddress?: string;
  shipCity?: string;
  shipRegion?: string;
  shipPostalCode?: string;
  shipCountry?: string;
  totalAmount: number;
  details: OrderDetail[];
}
