import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { Layout } from '../components/Layout';
import { AuthGuard } from '../core/guards/AuthGuard';
import { EntityCrudPage } from '../pages/EntityCrudPage';
import { LoginPage } from '../pages/LoginPage';
import { OrdersPage } from '../pages/OrdersPage';
import { ProductsPage } from '../pages/ProductsPage';
import {
  categoryService,
  customerService,
  employeeService,
  shipperService,
  supplierService,
} from '../services/apiServices';
import { Category, Customer, Employee, Shipper, Supplier } from '../types/models';

const Protected: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <AuthGuard>
    <Layout>{children}</Layout>
  </AuthGuard>
);

export const AppRoutingModule: React.FC = () => (
  <BrowserRouter>
    <Routes>
      <Route path="/login" element={<LoginPage />} />
      <Route path="/products" element={<Protected><ProductsPage /></Protected>} />
      <Route path="/orders" element={<Protected><OrdersPage /></Protected>} />

      <Route
        path="/categories"
        element={
          <Protected>
            <EntityCrudPage<Category>
              title="Categorías"
              subtitle="Gestión y búsqueda de categorías (SERVIDORES, CLOUD, etc.)"
              idField="categoryId"
              service={categoryService}
              columns={[
                { key: 'categoryName', label: 'Nombre' },
                { key: 'description', label: 'Descripción' },
              ]}
              filterFields={[
                { name: 'search', label: 'Buscar nombre / descripción' },
                { name: 'hasPicture', label: '¿Tiene imagen?', type: 'select', options: [{ value: 'true', label: 'Sí' }, { value: 'false', label: 'No' }] },
              ]}
              formFields={[
                { name: 'categoryName', label: 'Nombre de categoría', required: true },
                { name: 'description', label: 'Descripción' },
                { name: 'pictureBase64', label: 'Imagen (Base64 opcional)' },
              ]}
              sortOptions={[
                { value: 'categoryName', label: 'Nombre' },
                { value: 'createdAt', label: 'Fecha creación' },
              ]}
            />
          </Protected>
        }
      />

      <Route
        path="/customers"
        element={
          <Protected>
            <EntityCrudPage<Customer>
              title="Clientes"
              subtitle="Búsqueda multiparámetro y administración de clientes"
              idField="customerId"
              service={customerService}
              columns={[
                { key: 'companyName', label: 'Empresa' },
                { key: 'contactName', label: 'Contacto' },
                { key: 'city', label: 'Ciudad' },
                { key: 'country', label: 'País' },
                { key: 'phone', label: 'Teléfono' },
              ]}
              filterFields={[
                { name: 'search', label: 'Empresa / Contacto' },
                { name: 'country', label: 'País' },
                { name: 'city', label: 'Ciudad' },
                { name: 'region', label: 'Región' },
              ]}
              formFields={[
                { name: 'companyName', label: 'Empresa', required: true },
                { name: 'contactName', label: 'Contacto' },
                { name: 'contactTitle', label: 'Cargo' },
                { name: 'address', label: 'Dirección' },
                { name: 'city', label: 'Ciudad' },
                { name: 'country', label: 'País' },
                { name: 'phone', label: 'Teléfono' },
              ]}
              sortOptions={[
                { value: 'companyName', label: 'Empresa' },
                { value: 'country', label: 'País' },
                { value: 'city', label: 'Ciudad' },
              ]}
            />
          </Protected>
        }
      />

      <Route
        path="/suppliers"
        element={
          <Protected>
            <EntityCrudPage<Supplier>
              title="Proveedores"
              subtitle="Búsqueda multiparámetro y administración de proveedores"
              idField="supplierId"
              service={supplierService}
              columns={[
                { key: 'companyName', label: 'Empresa' },
                { key: 'contactName', label: 'Contacto' },
                { key: 'city', label: 'Ciudad' },
                { key: 'country', label: 'País' },
                { key: 'phone', label: 'Teléfono' },
              ]}
              filterFields={[
                { name: 'search', label: 'Empresa / Contacto' },
                { name: 'country', label: 'País' },
                { name: 'city', label: 'Ciudad' },
                { name: 'contactTitle', label: 'Cargo' },
              ]}
              formFields={[
                { name: 'companyName', label: 'Empresa', required: true },
                { name: 'contactName', label: 'Contacto' },
                { name: 'contactTitle', label: 'Cargo' },
                { name: 'city', label: 'Ciudad' },
                { name: 'country', label: 'País' },
                { name: 'phone', label: 'Teléfono' },
              ]}
              sortOptions={[
                { value: 'companyName', label: 'Empresa' },
                { value: 'country', label: 'País' },
              ]}
            />
          </Protected>
        }
      />

      <Route
        path="/employees"
        element={
          <Protected>
            <EntityCrudPage<Employee>
              title="Empleados"
              subtitle="Búsqueda multiparámetro y administración de empleados"
              idField="employeeId"
              service={employeeService}
              columns={[
                { key: 'firstName', label: 'Nombre' },
                { key: 'lastName', label: 'Apellido' },
                { key: 'title', label: 'Cargo' },
                { key: 'city', label: 'Ciudad' },
                { key: 'country', label: 'País' },
              ]}
              filterFields={[
                { name: 'search', label: 'Nombre / Apellido' },
                { name: 'title', label: 'Cargo' },
                { name: 'country', label: 'País' },
                { name: 'city', label: 'Ciudad' },
              ]}
              formFields={[
                { name: 'firstName', label: 'Nombre', required: true },
                { name: 'lastName', label: 'Apellido', required: true },
                { name: 'title', label: 'Cargo' },
                { name: 'city', label: 'Ciudad' },
                { name: 'country', label: 'País' },
                { name: 'homePhone', label: 'Teléfono' },
              ]}
              sortOptions={[
                { value: 'lastName', label: 'Apellido' },
                { value: 'firstName', label: 'Nombre' },
                { value: 'hireDate', label: 'Fecha contratación' },
              ]}
            />
          </Protected>
        }
      />

      <Route
        path="/shippers"
        element={
          <Protected>
            <EntityCrudPage<Shipper>
              title="Transportadores"
              subtitle="Búsqueda y administración de empresas de envío"
              idField="shipperId"
              service={shipperService}
              columns={[
                { key: 'companyName', label: 'Empresa' },
                { key: 'phone', label: 'Teléfono' },
              ]}
              filterFields={[
                { name: 'search', label: 'Empresa' },
                { name: 'phone', label: 'Teléfono' },
              ]}
              formFields={[
                { name: 'companyName', label: 'Empresa', required: true },
                { name: 'phone', label: 'Teléfono' },
              ]}
              sortOptions={[
                { value: 'companyName', label: 'Empresa' },
                { value: 'createdAt', label: 'Fecha creación' },
              ]}
            />
          </Protected>
        }
      />

      <Route path="*" element={<Navigate to="/products" replace />} />
    </Routes>
  </BrowserRouter>
);
