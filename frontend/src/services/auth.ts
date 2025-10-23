export interface User {
  id: number;
  email: string;
  role: 'empresa' | 'trabajador';
  empresaId?: number;
  trabajadorId?: number;
}

export function getToken(): string | null {
  return localStorage.getItem('token');
}

export function setToken(token: string): void {
  localStorage.setItem('token', token);
}

export function removeToken(): void {
  localStorage.removeItem('token');
}

export function isAuthenticated(): boolean {
  return !!getToken();
}

export function logout(): void {
  removeToken();
  window.location.href = '/login';
}
