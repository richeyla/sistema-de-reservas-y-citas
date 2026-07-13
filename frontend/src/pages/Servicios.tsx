import { useEffect, useState } from 'react';
import { Plus, Pencil, Trash2, Clock, Sparkles } from 'lucide-react';
import { api } from '../services/api';
import Modal from '../components/Modal';
import { label, input, inputFocused, primaryButton, secondaryButton } from '../components/formStyles';

interface Servicio {
  id: number;
  nombre: string;
  duracion_minutos: number;
  precio: number;
  descripcion: string | null;
}

const vacio = { nombre: '', duracion_minutos: '30', precio: '', descripcion: '' };

const formatoRD = (valor: number) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP', maximumFractionDigits: 0 }).format(valor);

export default function Servicios() {
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [modal, setModal] = useState<'crear' | 'editar' | null>(null);
  const [editando, setEditando] = useState<Servicio | null>(null);
  const [form, setForm] = useState(vacio);
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState('');
  const [focusedField, setFocusedField] = useState('');

  const cargar = () => {
    api('/servicios')
      .then(setServicios)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargar();
  }, []);

  const abrirCrear = () => {
    setForm(vacio);
    setEditando(null);
    setFormError('');
    setModal('crear');
  };

  const abrirEditar = (s: Servicio) => {
    setForm({ nombre: s.nombre, duracion_minutos: String(s.duracion_minutos), precio: String(s.precio), descripcion: s.descripcion || '' });
    setEditando(s);
    setFormError('');
    setModal('editar');
  };

  const guardar = async () => {
    setFormError('');
    setGuardando(true);
    try {
      const payload = {
        nombre: form.nombre,
        duracion_minutos: Number(form.duracion_minutos),
        precio: Number(form.precio),
        descripcion: form.descripcion,
      };
      if (modal === 'editar' && editando) {
        await api(`/servicios/${editando.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/servicios', { method: 'POST', body: JSON.stringify(payload) });
      }
      setModal(null);
      cargar();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (s: Servicio) => {
    if (!confirm(`¿Eliminar "${s.nombre}"?`)) return;
    try {
      await api(`/servicios/${s.id}`, { method: 'DELETE' });
      cargar();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const campo = (key: keyof typeof vacio, placeholder: string, type = 'text') => (
    <input
      type={type}
      value={form[key]}
      placeholder={placeholder}
      onChange={(e) => setForm({ ...form, [key]: e.target.value })}
      onFocus={() => setFocusedField(key)}
      onBlur={() => setFocusedField('')}
      style={focusedField === key ? inputFocused : input}
    />
  );

  return (
    <div>
      <div style={{ display: 'flex', alignItems: 'flex-end', justifyContent: 'space-between', marginBottom: '24px', gap: '16px', flexWrap: 'wrap' }}>
        <div>
          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '4px' }}>Servicios</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>{servicios.length} disponibles</p>
        </div>
        <button
          onClick={abrirCrear}
          style={{ ...primaryButton, display: 'flex', alignItems: 'center', gap: '6px' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
          onMouseDown={(e) => (e.currentTarget.style.transform = 'scale(0.97)')}
          onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
        >
          <Plus size={15} />
          Nuevo servicio
        </button>
      </div>

      {error && (
        <div role="alert" style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '12px 16px', borderRadius: '10px', fontSize: '13.5px' }}>
          {error}
        </div>
      )}

      {!error && cargando && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} style={{ height: '140px', borderRadius: '14px', background: 'var(--surface)', border: '1px solid var(--border)' }} />
          ))}
        </div>
      )}

      {!error && !cargando && servicios.length === 0 && (
        <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px', background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px' }}>
          No hay servicios registrados
        </div>
      )}

      {!error && !cargando && servicios.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))', gap: '14px' }}>
          {servicios.map((s, i) => (
            <div
              key={s.id}
              style={{
                background: 'var(--surface)',
                border: '1px solid var(--border)',
                borderRadius: '14px',
                padding: '18px',
                animation: 'fadeInUp var(--dur-slow) var(--ease-out-expo) both',
                animationDelay: `${Math.min(i, 8) * 40}ms`,
              }}
            >
              <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', marginBottom: '12px' }}>
                <div style={{ width: '36px', height: '36px', borderRadius: '10px', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
                  <Sparkles size={17} />
                </div>
                <div style={{ display: 'flex', gap: '4px' }}>
                  <button
                    onClick={() => abrirEditar(s)}
                    aria-label={`Editar ${s.nombre}`}
                    style={iconBtn}
                    onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                    onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                  >
                    <Pencil size={13} />
                  </button>
                  <button
                    onClick={() => eliminar(s)}
                    aria-label={`Eliminar ${s.nombre}`}
                    style={iconBtn}
                    onMouseEnter={(e) => {
                      e.currentTarget.style.background = 'var(--danger-bg)';
                      e.currentTarget.style.color = 'var(--danger-text)';
                    }}
                    onMouseLeave={(e) => {
                      e.currentTarget.style.background = 'transparent';
                      e.currentTarget.style.color = 'var(--text-secondary)';
                    }}
                  >
                    <Trash2 size={13} />
                  </button>
                </div>
              </div>
              <h3 style={{ fontSize: '15px', color: 'var(--text-primary)', marginBottom: '6px' }}>{s.nombre}</h3>
              <p style={{ fontSize: '12.5px', color: 'var(--text-muted)', minHeight: '18px', marginBottom: '14px' }}>{s.descripcion || 'Sin descripción'}</p>
              <div style={{ display: 'flex', alignItems: 'center', gap: '14px' }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: '5px', fontSize: '12.5px', color: 'var(--text-secondary)' }}>
                  <Clock size={13} />
                  {s.duracion_minutos} min
                </span>
                <span style={{ fontFamily: 'var(--font-mono)', fontSize: '14px', fontWeight: 700, color: 'var(--accent)' }}>
                  {formatoRD(s.precio)}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}

      {modal && (
        <Modal title={modal === 'crear' ? 'Nuevo servicio' : 'Editar servicio'} onClose={() => setModal(null)} width="440px">
          {formError && (
            <div role="alert" style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '10px 13px', borderRadius: '9px', marginBottom: '16px', fontSize: '13px' }}>
              {formError}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Nombre</label>
              {campo('nombre', 'Nombre del servicio')}
            </div>
            <div>
              <label style={label}>Duración (minutos)</label>
              {campo('duracion_minutos', '30', 'number')}
            </div>
            <div>
              <label style={label}>Precio (RD$)</label>
              {campo('precio', '0', 'number')}
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Descripción</label>
              {campo('descripcion', 'Descripción breve (opcional)')}
            </div>
          </div>

          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '22px' }}>
            <button onClick={() => setModal(null)} style={secondaryButton}>
              Cancelar
            </button>
            <button
              onClick={guardar}
              disabled={guardando}
              style={{ ...primaryButton, opacity: guardando ? 0.7 : 1 }}
              onMouseEnter={(e) => !guardando && (e.currentTarget.style.background = 'var(--accent-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
            >
              {guardando ? 'Guardando...' : 'Guardar'}
            </button>
          </div>
        </Modal>
      )}
    </div>
  );
}

const iconBtn = {
  width: '26px',
  height: '26px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '7px',
  border: 'none',
  background: 'transparent',
  color: 'var(--text-secondary)',
  transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo)`,
} as const;
