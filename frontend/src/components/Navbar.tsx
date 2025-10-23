import { LogOut, User } from 'lucide-react';
import { logout } from '../services/auth';

interface NavbarProps {
  user?: { email: string; role: string };
}

export function Navbar({ user }: NavbarProps) {
  return (
    <nav style={{
      backgroundColor: 'var(--color-bg-medium)',
      borderBottom: '1px solid var(--color-border)',
      padding: '1rem 0'
    }}>
      <div className="container" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <h1 style={{ fontSize: '1.5rem', fontWeight: 'bold', color: 'var(--color-primary-light)' }}>
          📋 Sistema de Fichaje
        </h1>
        
        {user && (
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <User size={20} />
              <span className="text-sm">{user.email}</span>
              <span className={`badge ${user.role === 'empresa' ? 'badge-success' : 'badge-warning'}`}>
                {user.role}
              </span>
            </div>
            <button onClick={logout} className="btn btn-secondary btn-sm">
              <LogOut size={16} />
              Salir
            </button>
          </div>
        )}
      </div>
    </nav>
  );
}
