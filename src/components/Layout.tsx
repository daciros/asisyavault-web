import React from 'react';
import { NavLink, useNavigate } from 'react-router-dom';
import { authService } from '../services/apiServices';

const navItems = [
  { to: '/products', label: 'Productos' },
  { to: '/categories', label: 'Categorías' },
  { to: '/orders', label: 'Órdenes y Detalles' },
  { to: '/customers', label: 'Clientes' },
  { to: '/suppliers', label: 'Proveedores' },
  { to: '/employees', label: 'Empleados' },
  { to: '/shippers', label: 'Transportadores' },
];

export const Layout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const navigate = useNavigate();

  const handleLogout = () => {
    authService.logout();
    navigate('/login', { replace: true });
  };

  return (
    <div className="min-h-screen flex bg-slate-50">
      <aside className="w-64 bg-slate-900 text-slate-100 flex flex-col shrink-0">
        <div className="px-6 py-5 border-b border-slate-800">
          <h1 className="text-lg font-bold tracking-tight text-white">AsisyaVault</h1>
          <p className="text-xs text-slate-400 mt-0.5">Panel Administrativo Seguro</p>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `block px-3 py-2 rounded-lg text-sm font-medium transition-colors ${
                  isActive
                    ? 'bg-indigo-600 text-white'
                    : 'text-slate-300 hover:bg-slate-800 hover:text-white'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800">
          <button
            onClick={handleLogout}
            className="w-full px-3 py-2 text-sm font-medium text-rose-300 hover:text-white hover:bg-rose-600/20 rounded-lg transition-colors"
          >
            Cerrar sesión
          </button>
        </div>
      </aside>

      <main className="flex-1 p-6 overflow-x-auto">{children}</main>
    </div>
  );
};
