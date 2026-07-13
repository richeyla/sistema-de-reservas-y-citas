import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { Plus, Search, Pencil, Trash2 } from 'lucide-react';
import { api } from '../services/api';
import Modal from '../components/Modal';
import Pagination from '../components/Pagination';
import { usePaginacion } from '../hooks/usePaginacion';
import { getAvatarTile, getIniciales } from '../utils/avatarTile';
import { label, input, inputFocused, primaryButton, secondaryButton, skeletonRow } from '../components/formStyles';

interface Cliente {
  id: number;
  nombre: string;
  email: string | null;
  telefono: string | null;
  notas: string | null;
}

const vacio = { nombre: '', email: '', telefono: '', notas: '' };

export default function Clientes() {
  const [searchParams] = useSearchParams();
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');
  const [busqueda, setBusqueda] = useState(searchParams.get('q') || '');
  const [modal, setModal] = useState<'crear' | 'editar' | null>(null);
  const [editando, setEditando] = useState<Cliente | null>(null);
  const [form, setForm] = useState(vacio);
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState('');
  const [focusedField, setFocusedField] = useState('');

  const cargar = () => {
    api('/clientes')
      .then(setClientes)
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

  const abrirEditar = (c: Cliente) => {
    setForm({ nombre: c.nombre, email: c.email || '', telefono: c.telefono || '', notas: c.notas || '' });
    setEditando(c);
    setFormError('');
    setModal('editar');
  };

  const guardar = async () => {
    setFormError('');
    setGuardando(true);
    try {
      if (modal === 'editar' && editando) {
        await api(`/clientes/${editando.id}`, { method: 'PUT', body: JSON.stringify(form) });
      } else {
        await api('/clientes', { method: 'POST', body: JSON.stringify(form) });
      }
      setModal(null);
      cargar();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const eliminar = async (c: Cliente) => {
    if (!confirm(`¿Eliminar a ${c.nombre}?`)) return;
    try {
      await api(`/clientes/${c.id}`, { method: 'DELETE' });
      cargar();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const filtrados = clientes.filter((c) => {
    const q = busqueda.toLowerCase();
    return c.nombre.toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) || (c.telefono || '').includes(q);
  });

  const { pagina, setPagina, totalPaginas, paginados, total, porPagina } = usePaginacion(filtrados, 8);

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
          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '4px' }}>Clientes</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>{clientes.length} registrados</p>
        </div>
        <div style={{ display: 'flex', gap: '10px' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} style={{ position: 'absolute', left: '11px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
            <input
              placeholder="Buscar..."
              value={busqueda}
              onChange={(e) => setBusqueda(e.target.value)}
              onFocus={() => setFocusedField('busqueda')}
              onBlur={() => setFocusedField('')}
              style={{ ...(focusedField === 'busqueda' ? inputFocused : input), paddingLeft: '32px', width: '200px' }}
            />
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
            Nuevo cliente
          </button>
        </div>
      </div>

      {error && (
        <div role="alert" style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '12px 16px', borderRadius: '10px', fontSize: '13.5px' }}>
          {error}
        </div>
      )}

      {!error && (
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', overflow: 'hidden' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ borderBottom: '1px solid var(--border)' }}>
                {['Cliente', 'Contacto', 'Notas', ''].map((h) => (
                  <th
                    key={h}
                    style={{
                      textAlign: 'left',
                      padding: '12px 18px',
                      fontSize: '11px',
                      fontWeight: 600,
                      textTransform: 'uppercase',
                      letterSpacing: '0.04em',
                      color: 'var(--text-muted)',
                    }}
                  >
                    {h}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {cargando &&
                Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i} style={{ borderBottom: '1px solid var(--border)' }}>
                    <td colSpan={4} style={{ padding: '16px 18px' }}>
                      <div style={skeletonRow} />
                    </td>
                  </tr>
                ))}

              {!cargando && filtrados.length === 0 && (
                <tr>
                  <td colSpan={4} style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)', fontSize: '13.5px' }}>
                    No se encontraron clientes
                  </td>
                </tr>
              )}

              {!cargando &&
                paginados.map((c) => {
                  const tile = getAvatarTile(String(c.id));
                  return (
                    <tr
                      key={c.id}
                      style={{ borderBottom: '1px solid var(--border)', transition: `background var(--dur-fast) var(--ease-out-expo)` }}
                      onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                      onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                    >
                      <td style={{ padding: '13px 18px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div
                            style={{
                              width: '32px',
                              height: '32px',
                              borderRadius: '9px',
                              background: tile.bg,
                              color: tile.color,
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              fontSize: '12px',
                              fontWeight: 700,
                              fontFamily: 'var(--font-mono)',
                              flexShrink: 0,
                            }}
                          >
                            {getIniciales(c.nombre)}
                          </div>
                          <span style={{ fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{c.nombre}</span>
                        </div>
                      </td>
                      <td style={{ padding: '13px 18px' }}>
                        <p style={{ margin: 0, fontSize: '13px', color: 'var(--text-secondary)' }}>{c.email || 'sin correo'}</p>
                        <p style={{ margin: 0, fontSize: '12px', color: 'var(--text-muted)' }}>{c.telefono || 'sin teléfono'}</p>
                      </td>
                      <td style={{ padding: '13px 18px', fontSize: '13px', color: 'var(--text-secondary)', maxWidth: '240px' }}>
                        {c.notas || '—'}
                      </td>
                      <td style={{ padding: '13px 18px' }}>
                        <div style={{ display: 'flex', gap: '4px', justifyContent: 'flex-end' }}>
                          <button
                            onClick={() => abrirEditar(c)}
                            aria-label={`Editar a ${c.nombre}`}
                            style={iconBtn}
                            onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                            onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            onClick={() => eliminar(c)}
                            aria-label={`Eliminar a ${c.nombre}`}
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
                            <Trash2 size={14} />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
            </tbody>
          </table>
          <Pagination pagina={pagina} totalPaginas={totalPaginas} total={total} porPagina={porPagina} onCambiarPagina={setPagina} />
        </div>
      )}

      {modal && (
        <Modal title={modal === 'crear' ? 'Nuevo cliente' : 'Editar cliente'} onClose={() => setModal(null)} width="480px">
          {formError && (
            <div role="alert" style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '10px 13px', borderRadius: '9px', marginBottom: '16px', fontSize: '13px' }}>
              {formError}
            </div>
          )}
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Nombre</label>
              {campo('nombre', 'Nombre del cliente')}
            </div>
            <div>
              <label style={label}>Correo electrónico</label>
              {campo('email', 'correo@ejemplo.com', 'email')}
            </div>
            <div>
              <label style={label}>Teléfono</label>
              {campo('telefono', '809-000-0000')}
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Notas</label>
              {campo('notas', 'Notas sobre este cliente')}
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
  width: '30px',
  height: '30px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '8px',
  border: 'none',
  background: 'transparent',
  color: 'var(--text-secondary)',
  transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo)`,
} as const;
