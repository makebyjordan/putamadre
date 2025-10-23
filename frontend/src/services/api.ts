const API_URL = import.meta.env.VITE_API_URL || '/api';

export async function api<T = any>(path: string, options: RequestInit = {}): Promise<T> {
  const token = localStorage.getItem('token');
  
  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers
  };

  const res = await fetch(`${API_URL}${path}`, {
    ...options,
    headers
  });

  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || `HTTP ${res.status}`);
  }

  return res.json();
}

export const authService = {
  login: (email: string, password: string) =>
    api<{ token: string; user: any }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, password })
    }),
  
  registerEmpresa: (nombre: string, email: string, password: string) =>
    api('/auth/register/empresa', {
      method: 'POST',
      body: JSON.stringify({ nombre, email, password })
    }),
  
  me: () => api('/auth/me')
};

export const trabajadorService = {
  list: () => api('/trabajadores'),
  
  create: (data: any) =>
    api('/trabajadores', {
      method: 'POST',
      body: JSON.stringify(data)
    }),
  
  update: (id: number, data: any) =>
    api(`/trabajadores/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data)
    }),
  
  delete: (id: number) =>
    api(`/trabajadores/${id}`, { method: 'DELETE' })
};

export const fichajeService = {
  registrar: (tipo: 'entrada' | 'salida', localizacion?: string) =>
    api('/fichajes/registrar', {
      method: 'POST',
      body: JSON.stringify({ tipo, localizacion })
    }),
  
  misFichajes: () => api('/fichajes/mis-fichajes'),
  
  ultimo: () => api('/fichajes/ultimo'),
  
  fichajesEmpresa: (fecha?: string) => {
    const query = fecha ? `?fecha=${fecha}` : '';
    return api(`/fichajes/empresa${query}`);
  },
  
  sinFichar: (fecha?: string) => {
    const query = fecha ? `?fecha=${fecha}` : '';
    return api(`/fichajes/sin-fichar${query}`);
  }
};
