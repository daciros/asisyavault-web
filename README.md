# AsisyaVault Web (Frontend — React CRA + TypeScript + Tailwind CSS v3)

SPA administrativa construida con **Create React App + TypeScript + Tailwind CSS v3**, conectada a **AsisyaVault API (.NET 8 + PostgreSQL)** con cifrado por bloques AES-256 en tránsito, formularios reactivos (`react-hook-form`) y **carga masiva por archivo CSV con descarga de plantillas de ejemplo** para Proveedores, Clientes, Empleados y Productos.

---

## 1. Requerimientos Técnicos — Arquitectura y Decisiones Arquitectónicas

- **Integración con Backend .NET 8 (Arquitectura Limpia + DTOs):** El frontend consume exclusivamente contratos **DTO** tipados en `src/types/models.ts` (nunca entidades internas de base de datos), desacoplando completamente la UI del modelo de persistencia del backend en `.NET Core 7+ / .NET 8 (C#)`.
- **Arquitectura Modular en Capas (`src/`):**
  - `core/crypto/aesCrypto.ts`: Cifrado/descifrado AES-256-CBC + PKCS7 (IV 16 bytes + Ciphertext en Base64).
  - `core/interceptors/httpClient.ts`: Interceptor Axios que adjunta JWT, `X-Terminal-Id`, `X-Encrypted: true`, cifra/descifra `{ payload }` JSON y permite envío nativo de `FormData` para carga de archivos CSV.
  - `core/guards/AuthGuard.tsx`: Protección de rutas privadas mediante `sessionStorage`.
  - `services/apiServices.ts`: Capa de servicios HTTP (flujo `/Auth/authorize` -> `/Auth/login`, CRUD multiparámetro, carga masiva CSV y descarga de plantillas).
  - `pages/`: `LoginPage`, `ProductsPage` (carga masiva 100k + CSV), `OrdersPage` y `EntityCrudPage` reutilizable (`Categories`, `Customers`, `Suppliers`, `Employees`, `Shippers`).
  - `routes/AppRoutingModule.tsx`: Enrutamiento modular con React Router v6.

```mermaid
flowchart LR
    UI["Pages Tailwind + React Hook Form + CSV Upload"] --> Guard["AuthGuard (sessionStorage JWT)"]
    UI --> Svc["src/services/apiServices.ts"]
    Svc --> Http["httpClient (Axios Interceptor)"]
    Http --> Crypto["aesCrypto (AES-256-CBC + PKCS7)"]
    Crypto --> API["AsisyaVault API (.NET 8 - Clean Architecture + DTOs)"]
```

---

## 2. Carga Masiva por Archivo CSV y Plantillas de Ejemplo

En los módulos de **Proveedores** (`/suppliers`), **Clientes** (`/customers`), **Empleados** (`/employees`) y **Productos** (`/products`), la interfaz ofrece:
- **Descargar plantilla CSV:** Descarga el archivo de ejemplo desde el backend (`GET /.../bulk/template`) listo para editar en Excel o editor de texto.
- **Seleccionar y cargar archivo `.csv`:** Sube el archivo vía `multipart/form-data` (`POST /.../bulk/csv`) y muestra un resumen con registros insertados, omitidos, errores de validación y duración en milisegundos.
- **Archivos de ejemplo incluidos en el repositorio:**
  - [suppliers_template.csv](../docs/samples/suppliers_template.csv)
  - [customers_template.csv](../docs/samples/customers_template.csv)
  - [employees_template.csv](../docs/samples/employees_template.csv)
  - [products_template.csv](../docs/samples/products_template.csv)

---

## 3. Escalabilidad y Performance

- **Soporte para Cargas Altas:** La SPA delega la paginación, filtrado multiparámetro y ordenamiento al backend (`.AsNoTracking()` + PostgreSQL), evitando cargar grandes volúmenes en memoria del navegador. Las cargas masivas (100.000+ productos o archivos CSV extensos) se procesan de forma asíncrona en el backend mediante **batch inserts (`COPY BINARY`)**, preparados para escalar con **colas (RabbitMQ / Azure Service Bus)** y **caché distribuida (Redis)**.
- **Escalado Horizontal en Entorno Cloud:**

```mermaid
flowchart TB
    Users["Usuarios Globales"] --> CDN["CDN (CloudFront / Azure Front Door / Cloudflare)"]
    CDN --> Static["Storage Estático / Nginx Containers (asisyavault-web)"]
    Users --> LB["Load Balancer"] --> APICluster["Cluster Stateless AsisyaVault API (.NET 8 HPA)"]
    APICluster --> Redis["Redis Cache"]
    APICluster --> PG[("PostgreSQL Primary + Read Replicas")]
    APICluster --> Queue["Cola de Mensajes + Bulk Workers"]
```

- Al compilarse como artefacto estático (`npm run build`), `asisyavault-web` escala horizontalmente de forma prácticamente ilimitada detrás de un **CDN** o múltiples contenedores Nginx sin estado, mientras la API `.NET 8` escala independientemente con Kubernetes HPA / ECS / Azure Container Apps.

---

## 4. Clonar, Construir y Ejecutar Localmente

```bash
# 1. Clonar el repositorio
git clone <URL_DEL_REPOSITORIO>
cd "prueba tecnica/asisyavault-web"

# 2. Configurar variables de entorno
cp .env.example .env

# 3. Instalar dependencias
npm install

# 4. Construir versión de producción
npm run build

# 5. Ejecutar en modo desarrollo local
npm start
```

- **URL local:** `http://localhost:3000`
- **Credenciales iniciales:** `admin` / `Asisya2026!`
- **Documentación adicional:** [Páginas y Rutas](../docs/frontend/05_pages_reactive_forms.md) · [Manual de Despliegue](../docs/MANUAL_DESPLIEGUE.md)
