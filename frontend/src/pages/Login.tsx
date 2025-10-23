import { useState } from 'react';
import { authService } from '../services/api';
import { setToken } from '../services/auth';
import { LogIn } from 'lucide-react';

export function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      const result = await authService.login(email, password);
      setToken(result.token);
      window.location.href = '/dashboard'; // Forzar recarga para actualizar estado
    } catch (err: any) {
      setError(err.message || 'Error en login');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      padding: '1rem'
    }}>
      <div className="card" style={{ width: '100%', maxWidth: '400px' }}>
        <div style={{ textAlign: 'center', marginBottom: '2rem' }}>
          <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '0.5rem' }}>
            📋 Sistema de Fichaje
          </h1>
          <p className="text-muted">Inicia sesión para continuar</p>
        </div>

        {error && (
          <div className="alert alert-error">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              placeholder="tu@email.com"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              placeholder="••••••"
            />
          </div>

          <button 
            type="submit" 
            className="btn btn-primary" 
            style={{ width: '100%' }}
            disabled={loading}
          >
            <LogIn size={20} />
            {loading ? 'Iniciando...' : 'Iniciar Sesión'}
          </button>
        </form>

        <div style={{ marginTop: '1.5rem', padding: '1rem', backgroundColor: 'var(--color-bg-dark)', borderRadius: 'var(--radius)' }}>
          <p className="text-sm text-muted" style={{ marginBottom: '0.5rem' }}>
            <strong>Cuentas de prueba:</strong>
          </p>
          <p className="text-sm">
            Empresa: <code>empresa@test.com</code> / <code>123456</code>
          </p>
          <p className="text-sm">
            Trabajador: <code>juan@test.com</code> / <code>123456</code>
          </p>
        </div>
      </div>
    </div>
  );
}
