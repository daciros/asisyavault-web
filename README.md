# AsisyaVault Web (Frontend — Create React App + TypeScript + Tailwind CSS v3)

SPA administrativa construida con **`npx create-react-app`** + **TypeScript** + **Tailwind CSS v3** (sin Vite ni Next.js), conectada a **AsisyaVault API** con cifrado por bloques AES-256 en tránsito y formularios reactivos (`react-hook-form`).

---

## 1. Arquitectura Frontend

```mermaid
flowchart LR
    UI["Pages Tailwind + React Hook Form"] --> Guard["AuthGuard (sessionStorage JWT)"]
    UI --> Svc["src/services/apiServices.ts"]
    Svc --> Http["httpClient (Axios Interceptor)"]
    Http --> Crypto["aesCrypto (AES-256-CBC + PKCS7)"]
    Crypto --> API["AsisyaVault API (.NET 8)"]
```

### Estructura (`src/`)
- `core/crypto/aesCrypto.ts`: Cifrado/descifrado AES-256-CBC + PKCS7 (IV 16 bytes + Ciphertext en Base64).
- `core/interceptors/httpClient.ts`: Adjunta JWT, `X-Terminal-Id`, `X-Encrypted: true` y cifra/descifra `{ payload }`.
- `core/guards/AuthGuard.tsx`: Protege todas las rutas privadas.
- `services/apiServices.ts`: Flujo automático `/Auth/authorize` -> `/Auth/login` y CRUD multiparámetro para todas las entidades.
- `pages/`: `LoginPage`, `ProductsPage` (+ carga masiva 100.000), `OrdersPage` (`Orders` + `OrderDetails`) y `EntityCrudPage` (`Categories`, `Customers`, `Suppliers`, `Employees`, `Shippers`).
- `routes/AppRoutingModule.tsx`: Enrutamiento modular con React Router v6.

---

## 2. Ejecución Local

```bash
cp .env.example .env
npm install
npm start
```

- **URL local:** `http://localhost:3000`
- **Build de producción:** `npm run build`
- **Documentación de páginas y despliegue:** [Páginas y Rutas](../docs/frontend/05_pages_reactive_forms.md) · [Manual de Despliegue](../docs/MANUAL_DESPLIEGUE.md)
