import { useState, useEffect } from 'react';
import { trabajadorService, fichajeService } from '../services/api';
import { DataTable } from '../components/DataTable';
import { Modal } from '../components/Modal';
import { UserPlus, Clock, AlertCircle, Users } from 'lucide-react';

export function DashboardEmpresa() {
  const [trabajadores, setTrabajadores] = useState<any[]>([]);
  const [fichajes, setFichajes] = useState<any[]>([]);
  const [sinFichar, setSinFichar] = useState<any[]>([]);
  const [showModal, setShowModal] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  const [formData, setFormData] = useState({
    nombre: '',
    email: '',
    password: '',
    codigo: '',
    localizacion: '',
    horario_entrada: '09:00',
    horario_salida: '18:00'
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [t, f, s] = await Promise.all([
        trabajadorService.list(),
        fichajeService.fichajesEmpresa(),
        fichajeService.sinFichar()
      ]);
      setTrabajadores(t);
      setFichajes(f);
      setSinFichar(s);
    } catch (err: any) {
      setError(err.message);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      await trabajadorService.create(formData);
      setShowModal(false);
      setFormData({
        nombre: '',
        email: '',
        password: '',
        codigo: '',
        localizacion: '',
        horario_entrada: '09:00',
        horario_salida: '18:00'
      });
      loadData();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const trabajadoresColumns = [
    { key: 'nombre', label: 'Nombre' },
    { key: 'codigo', label: 'Código' },
    { key: 'email', label: 'Email' },
    { key: 'localizacion', label: 'Localización' },
    { 
      key: 'horario_entrada', 
      label: 'Horario',
      render: (_: any, row: any) => `${row.horario_entrada} - ${row.horario_salida}`
    }
  ];

  const fichajesColumns = [
    { key: 'trabajador_nombre', label: 'Trabajador' },
    { key: 'trabajador_codigo', label: 'Código' },
    { 
      key: 'tipo', 
      label: 'Tipo',
      render: (tipo: string) => (
        <span className={`badge ${tipo === 'entrada' ? 'badge-success' : 'badge-error'}`}>
          {tipo}
        </span>
      )
    },
    { 
      key: 'timestamp', 
      label: 'Fecha/Hora',
      render: (ts: string) => new Date(ts).toLocaleString('es-ES')
    },
    { 
      key: 'localizacion', 
      label: 'Ubicación',
      render: (loc: string) => loc || '-'
    }
  ];

  return (
    <div className="container" style={{ paddingTop: '2rem', paddingBottom: '2rem' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '2rem' }}>
        <h1 style={{ fontSize: '2rem', fontWeight: 'bold' }}>Panel de Empresa</h1>
        <button onClick={() => setShowModal(true)} className="btn btn-primary">
          <UserPlus size={20} />
          Nuevo Trabajador
        </button>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Users size={32} color="var(--color-primary-light)" />
            <div>
              <p className="text-muted text-sm">Total Trabajadores</p>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{trabajadores.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <Clock size={32} color="var(--color-success)" />
            <div>
              <p className="text-muted text-sm">Fichajes Hoy</p>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{fichajes.length}</p>
            </div>
          </div>
        </div>

        <div className="card">
          <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
            <AlertCircle size={32} color="var(--color-error)" />
            <div>
              <p className="text-muted text-sm">Sin Fichar</p>
              <p style={{ fontSize: '2rem', fontWeight: 'bold' }}>{sinFichar.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Alertas */}
      {sinFichar.length > 0 && (
        <div className="alert alert-error" style={{ marginBottom: '2rem' }}>
          <strong>⚠️ {sinFichar.length} trabajador(es) sin fichar entrada hoy:</strong>
          <div style={{ marginTop: '0.5rem' }}>
            {sinFichar.map((t: any) => (
              <span key={t.id} className="badge badge-error" style={{ marginRight: '0.5rem' }}>
                {t.nombre} ({t.codigo})
              </span>
            ))}
          </div>
        </div>
      )}

      {/* Trabajadores */}
      <div style={{ marginBottom: '2rem' }}>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
          Trabajadores
        </h2>
        <DataTable 
          columns={trabajadoresColumns} 
          data={trabajadores}
          emptyMessage="No hay trabajadores registrados"
        />
      </div>

      {/* Fichajes */}
      <div>
        <h2 style={{ fontSize: '1.5rem', fontWeight: 'bold', marginBottom: '1rem' }}>
          Fichajes Recientes
        </h2>
        <DataTable 
          columns={fichajesColumns} 
          data={fichajes.slice(0, 10)}
          emptyMessage="No hay fichajes registrados"
        />
      </div>

      {/* Modal Crear Trabajador */}
      <Modal isOpen={showModal} onClose={() => setShowModal(false)} title="Nuevo Trabajador">
        {error && <div className="alert alert-error">{error}</div>}
        
        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label">Nombre</label>
            <input
              type="text"
              className="form-input"
              value={formData.nombre}
              onChange={(e) => setFormData({ ...formData, nombre: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              type="email"
              className="form-input"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              required
            />
          </div>

          <div className="form-group">
            <label className="form-label">Contraseña</label>
            <input
              type="password"
              className="form-input"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              minLength={6}
            />
          </div>

          <div className="form-group">
            <label className="form-label">Código (6 dígitos)</label>
            <input
              type="text"
              className="form-input"
              value={formData.codigo}
              onChange={(e) => setFormData({ ...formData, codigo: e.target.value })}
              required
              pattern="\d{6}"
              placeholder="123456"
            />
          </div>

          <div className="form-group">
            <label className="form-label">Localización</label>
            <input
              type="text"
              className="form-input"
              value={formData.localizacion}
              onChange={(e) => setFormData({ ...formData, localizacion: e.target.value })}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
            <div className="form-group">
              <label className="form-label">Horario Entrada</label>
              <input
                type="time"
                className="form-input"
                value={formData.horario_entrada}
                onChange={(e) => setFormData({ ...formData, horario_entrada: e.target.value })}
                required
              />
            </div>

            <div className="form-group">
              <label className="form-label">Horario Salida</label>
              <input
                type="time"
                className="form-input"
                value={formData.horario_salida}
                onChange={(e) => setFormData({ ...formData, horario_salida: e.target.value })}
                required
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '1rem', marginTop: '1.5rem' }}>
            <button type="submit" className="btn btn-primary" disabled={loading}>
              {loading ? 'Creando...' : 'Crear Trabajador'}
            </button>
            <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">
              Cancelar
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
