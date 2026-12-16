import axios from 'axios';
import {
  decryptBlock,
  encryptBlock,
  getMasterKey,
  getSessionKey,
} from '../crypto/aesCrypto';

export const TOKEN_STORAGE_KEY = 'asisya_token';
export const TERMINAL_STORAGE_KEY = 'asisya_terminal_id';

export function getOrCreateTerminalId(): string {
  let id = sessionStorage.getItem(TERMINAL_STORAGE_KEY);
  if (!id) {
    id = `web-${Math.random().toString(36).substring(2, 10)}`;
    sessionStorage.setItem(TERMINAL_STORAGE_KEY, id);
  }
  return id;
}

const httpClient = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'https://localhost:7168',
  headers: {
    'Content-Type': 'application/json',
  },
});

httpClient.interceptors.request.use((config) => {
  const url = config.url?.toLowerCase() || '';
  const isBootstrapAuth = url.includes('/auth/authorize') || url.includes('/auth/login');
  const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);

  if (token && !isBootstrapAuth) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  config.headers['X-Encrypted'] = 'true';
  config.headers['X-Terminal-Id'] = getOrCreateTerminalId();

  if (config.data instanceof FormData) {
    delete config.headers['Content-Type'];
  } else if (config.data !== undefined && config.data !== null) {
    const key = !isBootstrapAuth && token ? getSessionKey(token) : getMasterKey();
    const json = typeof config.data === 'string' ? config.data : JSON.stringify(config.data);
    config.data = { payload: encryptBlock(json, key) };
  }

  return config;
});

httpClient.interceptors.response.use(
  (response) => {
    const data = response.data;
    if (data && typeof data === 'object' && typeof data.payload === 'string') {
      const url = response.config.url?.toLowerCase() || '';
      const isBootstrapAuth = url.includes('/auth/authorize') || url.includes('/auth/login');
      const token = sessionStorage.getItem(TOKEN_STORAGE_KEY);
      const key = !isBootstrapAuth && token ? getSessionKey(token) : getMasterKey();
      const plain = decryptBlock(data.payload, key);
      response.data = plain ? JSON.parse(plain) : null;
    }
    return response;
  },
  (error) => {
    if (error.response?.status === 401) {
      sessionStorage.removeItem(TOKEN_STORAGE_KEY);
      if (window.location.pathname !== '/login') {
        window.location.href = '/login';
      }
    }
    return Promise.reject(error);
  }
);

export default httpClient;
