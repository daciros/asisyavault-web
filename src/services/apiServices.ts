import httpClient, {
  getOrCreateTerminalId,
  TOKEN_STORAGE_KEY,
} from '../core/interceptors/httpClient';
import {
  Category,
  Customer,
  Employee,
  LoginResponse,
  Order,
  OrderDetail,
  PagedResult,
  Product,
  Shipper,
  Supplier,
} from '../types/models';

export interface BulkImportResponse {
  insertedCount: number;
  skippedCount: number;
  elapsedMilliseconds: number;
  errors: string[];
}

async function triggerCsvDownload(endpoint: string, filename: string): Promise<void> {
  const response = await httpClient.get(endpoint, { responseType: 'blob' });
  const blob = new Blob([response.data], { type: 'text/csv;charset=utf-8;' });
  const url = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(url);
}

async function uploadCsvFile(endpoint: string, file: File): Promise<BulkImportResponse> {
  const formData = new FormData();
  formData.append('file', file);
  const { data } = await httpClient.post<BulkImportResponse>(endpoint, formData);
  return data;
}

function cleanParams(params: Record<string, unknown>): Record<string, unknown> {
  const result: Record<string, unknown> = {};
  Object.entries(params).forEach(([k, v]) => {
    if (v !== '' && v !== null && v !== undefined) {
      result[k] = v;
    }
  });
  return result;
}

export const authService = {
  async login(username: string, password: string): Promise<LoginResponse> {
    // 1. Primera petición: obtener JWT de pre-autorización (guardado en tabla Authorizations)
    const { data: authData } = await httpClient.post<{ token: string }>('/Auth/authorize', {
      origin: window.location.origin || 'AsisyaVault.Web',
      ipAddress: null,
    });

    // 2. Segunda petición: login autorizado con el JWT de pre-autorización
    const { data } = await httpClient.post<LoginResponse>(
      '/Auth/login',
      {
        username,
        password,
        terminalId: getOrCreateTerminalId(),
        criterio: 'login',
      },
      {
        headers: {
          Authorization: `Bearer ${authData.token}`,
        },
      }
    );
    sessionStorage.setItem(TOKEN_STORAGE_KEY, data.token);
    return data;
  },
  logout(): void {
    sessionStorage.removeItem(TOKEN_STORAGE_KEY);
  },
};

export const categoryService = {
  getPaged: (params: Record<string, unknown>) =>
    httpClient.get<PagedResult<Category>>('/Category', { params: cleanParams(params) }).then((r) => r.data),
  create: (payload: Record<string, unknown>) =>
    httpClient.post<Category>('/Category', payload).then((r) => r.data),
  update: (id: string, payload: Record<string, unknown>) =>
    httpClient.put<Category>(`/Category/${id}`, payload).then((r) => r.data),
  remove: (id: string) => httpClient.delete(`/Category/${id}`),
};

export const productService = {
  getPaged: (params: Record<string, unknown>) =>
    httpClient.get<PagedResult<Product>>('/Products', { params: cleanParams(params) }).then((r) => r.data),
  getById: (id: string) => httpClient.get<Product>(`/Products/${id}`).then((r) => r.data),
  create: (payload: Record<string, unknown>) =>
    httpClient.post<Product>('/Product', payload).then((r) => r.data),
  bulkCreate: (count: number, categoryId: string) =>
    httpClient
      .post<{ insertedCount: number; elapsedMilliseconds: number }>('/Product/bulk', { count, categoryId })
      .then((r) => r.data),
  bulkImportCsv: (file: File, categoryId?: string) =>
    uploadCsvFile(categoryId ? `/Product/bulk/csv?categoryId=${encodeURIComponent(categoryId)}` : '/Product/bulk/csv', file),
  downloadCsvTemplate: () => triggerCsvDownload('/Product/bulk/template', 'products_template.csv'),
  update: (id: string, payload: Record<string, unknown>) =>
    httpClient.put<Product>(`/Products/${id}`, payload).then((r) => r.data),
  remove: (id: string) => httpClient.delete(`/Products/${id}`),
};

export const supplierService = {
  getPaged: (params: Record<string, unknown>) =>
    httpClient.get<PagedResult<Supplier>>('/Suppliers', { params: cleanParams(params) }).then((r) => r.data),
  create: (payload: Record<string, unknown>) =>
    httpClient.post<Supplier>('/Suppliers', payload).then((r) => r.data),
  bulkImportCsv: (file: File) => uploadCsvFile('/Suppliers/bulk/csv', file),
  downloadCsvTemplate: () => triggerCsvDownload('/Suppliers/bulk/template', 'suppliers_template.csv'),
  update: (id: string, payload: Record<string, unknown>) =>
    httpClient.put<Supplier>(`/Suppliers/${id}`, payload).then((r) => r.data),
  remove: (id: string) => httpClient.delete(`/Suppliers/${id}`),
};

export const customerService = {
  getPaged: (params: Record<string, unknown>) =>
    httpClient.get<PagedResult<Customer>>('/Customers', { params: cleanParams(params) }).then((r) => r.data),
  create: (payload: Record<string, unknown>) =>
    httpClient.post<Customer>('/Customers', payload).then((r) => r.data),
  bulkImportCsv: (file: File) => uploadCsvFile('/Customers/bulk/csv', file),
  downloadCsvTemplate: () => triggerCsvDownload('/Customers/bulk/template', 'customers_template.csv'),
  update: (id: string, payload: Record<string, unknown>) =>
    httpClient.put<Customer>(`/Customers/${id}`, payload).then((r) => r.data),
  remove: (id: string) => httpClient.delete(`/Customers/${id}`),
};

export const employeeService = {
  getPaged: (params: Record<string, unknown>) =>
    httpClient.get<PagedResult<Employee>>('/Employees', { params: cleanParams(params) }).then((r) => r.data),
  create: (payload: Record<string, unknown>) =>
    httpClient.post<Employee>('/Employees', payload).then((r) => r.data),
  bulkImportCsv: (file: File) => uploadCsvFile('/Employees/bulk/csv', file),
  downloadCsvTemplate: () => triggerCsvDownload('/Employees/bulk/template', 'employees_template.csv'),
  update: (id: string, payload: Record<string, unknown>) =>
    httpClient.put<Employee>(`/Employees/${id}`, payload).then((r) => r.data),
  remove: (id: string) => httpClient.delete(`/Employees/${id}`),
};

export const shipperService = {
  getPaged: (params: Record<string, unknown>) =>
    httpClient.get<PagedResult<Shipper>>('/Shippers', { params: cleanParams(params) }).then((r) => r.data),
  create: (payload: Record<string, unknown>) =>
    httpClient.post<Shipper>('/Shippers', payload).then((r) => r.data),
  update: (id: string, payload: Record<string, unknown>) =>
    httpClient.put<Shipper>(`/Shippers/${id}`, payload).then((r) => r.data),
  remove: (id: string) => httpClient.delete(`/Shippers/${id}`),
};

export const orderService = {
  getPaged: (params: Record<string, unknown>) =>
    httpClient.get<PagedResult<Order>>('/Orders', { params: cleanParams(params) }).then((r) => r.data),
  create: (payload: Record<string, unknown>) =>
    httpClient.post<Order>('/Orders', payload).then((r) => r.data),
  update: (id: string, payload: Record<string, unknown>) =>
    httpClient.put<Order>(`/Orders/${id}`, payload).then((r) => r.data),
  remove: (id: string) => httpClient.delete(`/Orders/${id}`),
  getPagedDetails: (params: Record<string, unknown>) =>
    httpClient.get<PagedResult<OrderDetail>>('/OrderDetails', { params: cleanParams(params) }).then((r) => r.data),
  upsertDetail: (orderId: string, payload: Record<string, unknown>) =>
    httpClient.put<OrderDetail>(`/Orders/${orderId}/details`, payload).then((r) => r.data),
  removeDetail: (orderId: string, productId: string) =>
    httpClient.delete(`/Orders/${orderId}/details/${productId}`),
};
