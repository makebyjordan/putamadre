import { useState, useEffect } from 'react';
import { fichajeService } from '../services/api';
import { DataTable } from '../components/DataTable';
import { Clock, LogIn, LogOut as LogOutIcon, MapPin } from 'lucide-react';
import { getCurrentLocation } from '../services/geolocation';

export function DashboardTrabajador() {
  const [fichajes, setFichajes] = useState<any[]>([]);
  const [ultimoFichaje, setUltimoFichaje] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [f, u] = await Promise.all([
        fichajeService.misFichajes(),
        fichajeService.ultimo()
      ]);
      setFichajes(f);
      setUltimoFichaje(u);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleFichar = async (tipo: 'entrada' | 'salida') => {
    setLoading(true);
    setError('');
    setSuccess('');

    try {
      // Obtener ubicación actual
      setSuccess('📍 Obteniendo ubicación...');
      const location = await getCurrentLocation();
      
      // Registrar fichaje con ubicación
      await fichajeService.registrar(tipo, location.address);
      setSuccess(`✅ Fichaje de ${tipo} registrado en: ${location.address}`);
      loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const fichajesColumns = [
    { 
      key: 'tipo', 
      label: 'Tipo',
      render: (tipo: string) => (
        <span className={`badge ${tipo === 'entrada' ? 'badge-success' : 'badge-error'}`}>
          {tipo === 'entrada' ? '→ Entrada' : '← Salida'}
        </span>
      )
    },
    { 
      key: 'timestamp', 
      label: 'Fecha y Hora',
      render: (ts: string) => new Date(ts).toLocaleString('es-ES')
    },
    { key: 'localizacion', label: 'Localización' }
  ];

  const puedeEntrar = !ultimoFichaje || ultimoFichaje.tipo === 'salida';
  const puedeSalir = ultimoFichaje && ultimoFichaje.tipo === 'entrada';

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
      <h1 style={{ fontSize: '2rem', fontWeight: 'bold', marginBottom: '2rem' }}>
        Panel de Trabajador
      </h1>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Estado Actual */}
      <div className="card" style={{ marginBottom: '2rem', textAlign: 'center' }}>
        <Clock size={48} color="var(--color-primary-light)" style={{ margin: '0 auto 1rem' }} />
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
          Estado Actual
        </h2>
        
        {ultimoFichaje ? (
          <div>
            <p className="text-muted">Último fichaje:</p>
            <p style={{ fontSize: '1.25rem', marginTop: '0.5rem' }}>
              <span className={`badge ${ultimoFichaje.tipo === 'entrada' ? 'badge-success' : 'badge-error'}`}>
                {ultimoFichaje.tipo === 'entrada' ? '✓ Entrada registrada' : '✓ Salida registrada'}
              </span>
            </p>
            <p className="text-sm text-muted" style={{ marginTop: '0.5rem' }}>
              {new Date(ultimoFichaje.timestamp).toLocaleString('es-ES')}
            </p>
            {ultimoFichaje.localizacion && (
              <p className="text-sm" style={{ marginTop: '0.5rem', display: 'flex', alignItems: 'center', justifyContent: 'center', gap: '0.5rem' }}>
                <MapPin size={16} color="var(--color-secondary)" />
                {ultimoFichaje.localizacion}
              </p>
            )}
          </div>
        ) : (
          <p className="text-muted">No has fichado hoy</p>
        )}
      </div>

      {/* Botones de Fichaje */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem', marginBottom: '2rem' }}>
        <button 
          onClick={() => handleFichar('entrada')}
          className="btn btn-success"
          style={{ padding: '1.5rem', fontSize: '1.125rem' }}
          disabled={loading || !puedeEntrar}
        >
          <LogIn size={24} />
          {loading ? 'Obteniendo ubicación...' : 'Fichar Entrada'}
        </button>

        <button 
          onClick={() => handleFichar('salida')}
          className="btn btn-error"
          style={{ padding: '1.5rem', fontSize: '1.125rem' }}
          disabled={loading || !puedeSalir}
        >
          <LogOutIcon size={24} />
          {loading ? 'Obteniendo ubicación...' : 'Fichar Salida'}
        </button>
      </div>

      {/* Historial */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
          Historial de Fichajes
        </h2>
        <DataTable 
          columns={fichajesColumns} 
          data={fichajes}
          emptyMessage="No tienes fichajes registrados"
        />
      </div>
    </div>
  );
}
