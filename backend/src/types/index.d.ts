export interface User {
  id: number;
  email: string;
  password_hash: string;
  role: 'empresa' | 'trabajador';
  created_at: string;
}

export interface Empresa {
  id: number;
  nombre: string;
  email: string;
  user_id: number;
  created_at: string;
}

export interface Trabajador {
  id: number;
  nombre: string;
  email: string;
  codigo: string; // 6 dígitos
  localizacion: string;
  horario_entrada: string; // HH:MM
  horario_salida: string; // HH:MM
  empresa_id: number;
  user_id: number;
  created_at: string;
}

export interface Fichaje {
  id: number;
  trabajador_id: number;
  tipo: 'entrada' | 'salida';
  timestamp: string;
  localizacion?: string;
  created_at: string;
}

export interface AuditLog {
  id: number;
  action: string;
  entity: string;
  entity_id: number;
  user_id: number;
  ts: string;
}

export interface JwtPayload {
  uid: number;
  role: 'empresa' | 'trabajador';
  empresaId?: number;
  trabajadorId?: number;
}

declare global {
  namespace Express {
    interface Request {
      user?: JwtPayload;
    }
  }
}
