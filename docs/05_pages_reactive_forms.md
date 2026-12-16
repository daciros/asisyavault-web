# Guía 05: Documentación de Páginas, Rutas y Formularios Reactivos (`asisyavault-web`)

Todas las vistas están implementadas con **React 18 + TypeScript + Create React App + Tailwind CSS v3 + React Hook Form** y protegidas mediante `AuthGuard` en `src/routes/AppRoutingModule.tsx`.

---

## 1. Mapa de Rutas (`AppRoutingModule`)

| Ruta | Componente | Protección | Descripción |
| :--- | :--- | :--- | :--- |
| `/login` | `LoginPage` | Pública | Inicio de sesión con cifrado AES-256 (`criterio: "login"` + `terminalId`) |
| `/products` | `ProductsPage` | `AuthGuard` | Listado paginado, búsqueda multiparámetro, CRUD y **Carga Masiva (100.000)** |
| `/categories` | `EntityCrudPage<Category>` | `AuthGuard` | CRUD y búsqueda de categorías (`SERVIDORES`, `CLOUD`, imagen Base64) |
| `/orders` | `OrdersPage` | `AuthGuard` | Gestión integral de **Órdenes (`Orders`)** y **Detalles (`OrderDetails`)** |
| `/customers` | `EntityCrudPage<Customer>` | `AuthGuard` | CRUD y búsqueda multiparámetro de clientes |
| `/suppliers` | `EntityCrudPage<Supplier>` | `AuthGuard` | CRUD y búsqueda multiparámetro de proveedores |
| `/employees` | `EntityCrudPage<Employee>` | `AuthGuard` | CRUD y búsqueda multiparámetro de empleados |
| `/shippers` | `EntityCrudPage<Shipper>` | `AuthGuard` | CRUD y búsqueda de transportadores |
| `*` | `Navigate` | — | Redirige a `/products` (o `/login` si no hay sesión) |

---

## 2. Detalle de Cada Página

### 2.1. `LoginPage` (`src/pages/LoginPage.tsx`)
- **Formulario Reactivo (`react-hook-form`):** `username` (requerido), `password` (requerido).
- **Flujo de seguridad:** Adjunta `terminalId` y `criterio: "login"`, el interceptor `httpClient` cifra el body con la **Clave Maestra AES-256**, envía `POST /Auth/login`, descifra el JWT de respuesta y lo guarda en `sessionStorage`.

### 2.2. `ProductsPage` (`src/pages/ProductsPage.tsx`)
- **Carga Masiva:** Selector de categoría + cantidad (por defecto `100.000`) -> `POST /Product/bulk`. Muestra registros insertados y tiempo total en milisegundos.
- **Filtros multiparámetro (`GET /Products`):** `search`, `category`, `minPrice`, `maxPrice`, `discontinued`, `sortBy`, `sortDir`, `page`, `size`.
- **Modal CRUD:** Crear (`POST /Product`), Editar (`PUT /Products/{id}`) y Eliminar (`DELETE /Products/{id}`).

### 2.3. `OrdersPage` (`src/pages/OrdersPage.tsx`)
- **Pestaña Órdenes (`GET /Orders`):** Filtros por `search`, `shipCountry`, `shipCity`, `orderDateFrom`, `orderDateTo`, `shipped` (enviadas/pendientes). Permite crear órdenes junto con su detalle inicial (`POST /Orders`) y eliminarlas (`DELETE /Orders/{id}`).
- **Pestaña Detalles (`GET /OrderDetails`):** Filtros por `orderId`, `productSearch`, `minUnitPrice`, `maxUnitPrice`, `hasDiscount`.

### 2.4. `EntityCrudPage<T>` (`src/pages/EntityCrudPage.tsx`)
Componente genérico reutilizable con Tailwind CSS y `react-hook-form` que provee barra de filtros multiparámetro, ordenamiento (`ASC`/`DESC`), paginación y modal de creación/edición para:
- **Categorías:** `search`, `hasPicture`.
- **Clientes:** `search`, `country`, `city`, `region`.
- **Proveedores:** `search`, `country`, `city`, `contactTitle`.
- **Empleados:** `search`, `title`, `country`, `city`.
- **Transportadores:** `search`, `phone`.
