import React from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import { TOKEN_STORAGE_KEY } from '../interceptors/httpClient';

interface AuthGuardProps {
  children: React.ReactElement;
}

export const AuthGuard: React.FC<AuthGuardProps> = ({ children }) => {
  const location = useLocation();
  const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);

  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  return children;
};
