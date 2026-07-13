import { useEffect, useMemo, useState } from 'react';
import { ChevronLeft, ChevronRight, Plus, Check, X as XIcon, CheckCheck } from 'lucide-react';
import { api } from '../services/api';
import Modal from '../components/Modal';
import Badge from '../components/Badge';
import { label, input, inputFocused, primaryButton, secondaryButton } from '../components/formStyles';

interface Cita {
  id: number;
  fecha: string;
  hora: string;
  estado: 'pendiente' | 'confirmada' | 'completada' | 'cancelada';
  notas: string | null;
  cliente_id: number;
  cliente_nombre: string;
  cliente_telefono: string | null;
  servicio_id: number;
  servicio_nombre: string;
  duracion_minutos: number;
  precio: number;
}

interface Cliente {
  id: number;
  nombre: string;
}

interface Servicio {
  id: number;
  nombre: string;
  duracion_minutos: number;
  precio: number;
}

const diasSemana = ['Dom', 'Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb'];
const nombresMes = [
  'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
  'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre',
];

const etiquetaEstado: Record<string, string> = {
  pendiente: 'Pendiente',
  confirmada: 'Confirmada',
  completada: 'Completada',
  cancelada: 'Cancelada',
};

const tonoEstado: Record<string, 'accent' | 'success' | 'danger' | 'neutral'> = {
  pendiente: 'accent',
  confirmada: 'success',
  completada: 'neutral',
  cancelada: 'danger',
};

const pad2 = (n: number) => String(n).padStart(2, '0');

const formatoHora = (hora: string) => {
  const [h, m] = hora.split(':');
  const hNum = Number(h);
  const periodo = hNum >= 12 ? 'PM' : 'AM';
  const h12 = hNum % 12 === 0 ? 12 : hNum % 12;
  return `${h12}:${m} ${periodo}`;
};

const hoyISO = () => {
  const ahora = new Date();
  return `${ahora.getFullYear()}-${pad2(ahora.getMonth() + 1)}-${pad2(ahora.getDate())}`;
};

const formaVacia = { cliente_id: '', servicio_id: '', fecha: '', hora: '', notas: '' };

export default function Citas() {
  const [anio, setAnio] = useState(new Date().getFullYear());
  const [mes, setMes] = useState(new Date().getMonth());
  const [citas, setCitas] = useState<Cita[]>([]);
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [servicios, setServicios] = useState<Servicio[]>([]);
  const [cargando, setCargando] = useState(true);
  const [error, setError] = useState('');

  const [modal, setModal] = useState<'crear' | 'editar' | null>(null);
  const [editando, setEditando] = useState<Cita | null>(null);
  const [form, setForm] = useState(formaVacia);
  const [guardando, setGuardando] = useState(false);
  const [formError, setFormError] = useState('');
  const [focusedField, setFocusedField] = useState('');

  const cargarCitas = () => {
    setCargando(true);
    const ultimoDia = new Date(anio, mes + 1, 0).getDate();
    const desde = `${anio}-${pad2(mes + 1)}-01`;
    const hasta = `${anio}-${pad2(mes + 1)}-${pad2(ultimoDia)}`;
    api(`/citas?desde=${desde}&hasta=${hasta}`)
      .then(setCitas)
      .catch((err) => setError(err.message))
      .finally(() => setCargando(false));
  };

  useEffect(() => {
    cargarCitas();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [anio, mes]);

  useEffect(() => {
    api('/clientes').then(setClientes).catch(() => {});
    api('/servicios').then(setServicios).catch(() => {});
  }, []);

  const citasPorDia = useMemo(() => {
    const mapa: Record<string, Cita[]> = {};
    for (const c of citas) {
      if (!mapa[c.fecha]) mapa[c.fecha] = [];
      mapa[c.fecha].push(c);
    }
    for (const dia in mapa) {
      mapa[dia].sort((a, b) => a.hora.localeCompare(b.hora));
    }
    return mapa;
  }, [citas]);

  const proximasCitas = useMemo(() => {
    const hoy = hoyISO();
    return citas
      .filter((c) => c.fecha >= hoy && c.estado !== 'cancelada')
      .sort((a, b) => (a.fecha + a.hora).localeCompare(b.fecha + b.hora))
      .slice(0, 8);
  }, [citas]);

  const celdas = useMemo(() => {
    const primerDia = new Date(anio, mes, 1).getDay();
    const diasEnMes = new Date(anio, mes + 1, 0).getDate();
    const diasMesAnterior = new Date(anio, mes, 0).getDate();
    const total = 42;
    const resultado: { iso: string; dia: number; delMes: boolean }[] = [];

    for (let i = 0; i < total; i++) {
      if (i < primerDia) {
        const dia = diasMesAnterior - (primerDia - 1 - i);
        const mesAnt = mes === 0 ? 11 : mes - 1;
        const anioAnt = mes === 0 ? anio - 1 : anio;
        resultado.push({ iso: `${anioAnt}-${pad2(mesAnt + 1)}-${pad2(dia)}`, dia, delMes: false });
      } else if (i < primerDia + diasEnMes) {
        const dia = i - primerDia + 1;
        resultado.push({ iso: `${anio}-${pad2(mes + 1)}-${pad2(dia)}`, dia, delMes: true });
      } else {
        const dia = i - primerDia - diasEnMes + 1;
        const mesSig = mes === 11 ? 0 : mes + 1;
        const anioSig = mes === 11 ? anio + 1 : anio;
        resultado.push({ iso: `${anioSig}-${pad2(mesSig + 1)}-${pad2(dia)}`, dia, delMes: false });
      }
    }
    return resultado;
  }, [anio, mes]);

  const irMesAnterior = () => {
    if (mes === 0) { setMes(11); setAnio(anio - 1); } else { setMes(mes - 1); }
  };
  const irMesSiguiente = () => {
    if (mes === 11) { setMes(0); setAnio(anio + 1); } else { setMes(mes + 1); }
  };
  const irHoy = () => {
    const ahora = new Date();
    setAnio(ahora.getFullYear());
    setMes(ahora.getMonth());
  };

  const abrirCrear = (iso?: string) => {
    setForm({ ...formaVacia, fecha: iso || hoyISO() });
    setEditando(null);
    setFormError('');
    setModal('crear');
  };

  const abrirEditar = (c: Cita) => {
    setForm({
      cliente_id: String(c.cliente_id),
      servicio_id: String(c.servicio_id),
      fecha: c.fecha,
      hora: c.hora.slice(0, 5),
      notas: c.notas || '',
    });
    setEditando(c);
    setFormError('');
    setModal('editar');
  };

  const guardar = async () => {
    setFormError('');
    if (!form.cliente_id || !form.servicio_id || !form.fecha || !form.hora) {
      setFormError('Completa cliente, servicio, fecha y hora');
      return;
    }
    setGuardando(true);
    try {
      const payload = {
        cliente_id: Number(form.cliente_id),
        servicio_id: Number(form.servicio_id),
        fecha: form.fecha,
        hora: form.hora,
        notas: form.notas,
      };
      if (modal === 'editar' && editando) {
        await api(`/citas/${editando.id}`, { method: 'PUT', body: JSON.stringify(payload) });
      } else {
        await api('/citas', { method: 'POST', body: JSON.stringify(payload) });
      }
      setModal(null);
      cargarCitas();
    } catch (err) {
      setFormError((err as Error).message);
    } finally {
      setGuardando(false);
    }
  };

  const cambiarEstado = async (id: number, estado: string) => {
    try {
      await api(`/citas/${id}/estado`, { method: 'PATCH', body: JSON.stringify({ estado }) });
      setModal(null);
      cargarCitas();
    } catch (err) {
      alert((err as Error).message);
    }
  };

  const campo = (key: keyof typeof formaVacia, placeholder: string, type = 'text') => (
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
          <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '4px' }}>Citas</h2>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>Calendario de reservas</p>
        </div>
        <button
          onClick={() => abrirCrear()}
          style={{ ...primaryButton, display: 'flex', alignItems: 'center', gap: '6px' }}
          onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--accent-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
        >
          <Plus size={15} />
          Nueva cita
        </button>
      </div>

      {error && (
        <div role="alert" style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '12px 16px', borderRadius: '10px', fontSize: '13.5px', marginBottom: '16px' }}>
          {error}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 300px', gap: '16px', alignItems: 'start' }}>
        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px', opacity: cargando ? 0.6 : 1, transition: 'opacity var(--dur-base) var(--ease-out-expo)' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '15px', color: 'var(--text-primary)' }}>{nombresMes[mes]} {anio}</h3>
            <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
              <button onClick={irMesAnterior} aria-label="Mes anterior" style={navBtn}>
                <ChevronLeft size={15} />
              </button>
              <button onClick={irHoy} style={{ ...secondaryButton, padding: '6px 12px', fontSize: '12px' }}>
                Hoy
              </button>
              <button onClick={irMesSiguiente} aria-label="Mes siguiente" style={navBtn}>
                <ChevronRight size={15} />
              </button>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '1px', background: 'var(--border)', border: '1px solid var(--border)', borderRadius: '10px', overflow: 'hidden' }}>
            {diasSemana.map((d) => (
              <div key={d} style={{ background: 'var(--surface-hover)', padding: '8px 4px', textAlign: 'center', fontSize: '11px', fontWeight: 600, color: 'var(--text-muted)', textTransform: 'uppercase' }}>
                {d}
              </div>
            ))}
            {celdas.map((celda) => {
              const citasDelDia = citasPorDia[celda.iso] || [];
              const esHoy = celda.iso === hoyISO();
              return (
                <div
                  key={celda.iso}
                  onClick={() => abrirCrear(celda.iso)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => e.key === 'Enter' && abrirCrear(celda.iso)}
                  style={{
                    background: 'var(--surface)',
                    minHeight: '92px',
                    padding: '6px',
                    opacity: celda.delMes ? 1 : 0.4,
                    cursor: 'pointer',
                    transition: `background var(--dur-fast) var(--ease-out-expo)`,
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--surface)')}
                >
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '22px',
                      height: '22px',
                      borderRadius: '99px',
                      fontSize: '12px',
                      fontFamily: 'var(--font-mono)',
                      fontWeight: esHoy ? 700 : 400,
                      background: esHoy ? 'var(--accent)' : 'transparent',
                      color: esHoy ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                    }}
                  >
                    {celda.dia}
                  </span>
                  <div style={{ marginTop: '4px', display: 'flex', flexDirection: 'column', gap: '2px' }}>
                    {citasDelDia.slice(0, 2).map((c) => (
                      <div
                        key={c.id}
                        onClick={(e) => {
                          e.stopPropagation();
                          abrirEditar(c);
                        }}
                        style={{
                          fontSize: '10.5px',
                          padding: '2px 5px',
                          borderRadius: '5px',
                          background: c.estado === 'cancelada' ? 'var(--danger-bg)' : 'var(--accent-soft)',
                          color: c.estado === 'cancelada' ? 'var(--danger-text)' : 'var(--accent)',
                          textDecoration: c.estado === 'cancelada' ? 'line-through' : 'none',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          whiteSpace: 'nowrap',
                        }}
                      >
                        {c.hora.slice(0, 5)} {c.cliente_nombre}
                      </div>
                    ))}
                    {citasDelDia.length > 2 && (
                      <span style={{ fontSize: '10px', color: 'var(--text-muted)', padding: '0 5px' }}>+{citasDelDia.length - 2} más</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '18px' }}>
          <h3 style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '14px' }}>Próximas citas</h3>
          {proximasCitas.length === 0 ? (
            <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '24px 0' }}>No hay citas próximas este mes</p>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '2px' }}>
              {proximasCitas.map((c) => (
                <div
                  key={c.id}
                  onClick={() => abrirEditar(c)}
                  style={{ cursor: 'pointer', padding: '10px 6px', borderBottom: '1px solid var(--border)' }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '8px' }}>
                    <p style={{ margin: 0, fontSize: '13px', fontWeight: 600, color: 'var(--text-primary)' }}>{c.cliente_nombre}</p>
                    <Badge tone={tonoEstado[c.estado]}>{etiquetaEstado[c.estado]}</Badge>
                  </div>
                  <p style={{ margin: '3px 0 0', fontSize: '11.5px', color: 'var(--text-muted)' }}>
                    {c.servicio_nombre} · {c.fecha.slice(5).split('-').reverse().join('/')} {formatoHora(c.hora)}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {modal && (
        <Modal title={modal === 'crear' ? 'Nueva cita' : 'Editar cita'} onClose={() => setModal(null)} width="440px">
          {formError && (
            <div role="alert" style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '10px 13px', borderRadius: '9px', marginBottom: '16px', fontSize: '13px' }}>
              {formError}
            </div>
          )}

          {editando && (
            <div style={{ display: 'flex', gap: '8px', marginBottom: '16px', flexWrap: 'wrap' }}>
              <button onClick={() => cambiarEstado(editando.id, 'confirmada')} style={{ ...statusBtn, color: 'var(--success-text)', borderColor: 'var(--success-border)' }}>
                <Check size={13} /> Confirmar
              </button>
              <button onClick={() => cambiarEstado(editando.id, 'completada')} style={{ ...statusBtn, color: 'var(--text-secondary)' }}>
                <CheckCheck size={13} /> Completar
              </button>
              <button onClick={() => cambiarEstado(editando.id, 'cancelada')} style={{ ...statusBtn, color: 'var(--danger-text)', borderColor: 'var(--danger-border)' }}>
                <XIcon size={13} /> Cancelar
              </button>
            </div>
          )}

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Cliente</label>
              <select
                value={form.cliente_id}
                onChange={(e) => setForm({ ...form, cliente_id: e.target.value })}
                onFocus={() => setFocusedField('cliente_id')}
                onBlur={() => setFocusedField('')}
                style={focusedField === 'cliente_id' ? inputFocused : input}
              >
                <option value="">Selecciona un cliente</option>
                {clientes.map((c) => (
                  <option key={c.id} value={c.id}>{c.nombre}</option>
                ))}
              </select>
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Servicio</label>
              <select
                value={form.servicio_id}
                onChange={(e) => setForm({ ...form, servicio_id: e.target.value })}
                onFocus={() => setFocusedField('servicio_id')}
                onBlur={() => setFocusedField('')}
                style={focusedField === 'servicio_id' ? inputFocused : input}
              >
                <option value="">Selecciona un servicio</option>
                {servicios.map((s) => (
                  <option key={s.id} value={s.id}>{s.nombre} ({s.duracion_minutos} min)</option>
                ))}
              </select>
            </div>
            <div>
              <label style={label}>Fecha</label>
              {campo('fecha', '', 'date')}
            </div>
            <div>
              <label style={label}>Hora</label>
              {campo('hora', '', 'time')}
            </div>
            <div style={{ gridColumn: '1 / -1' }}>
              <label style={label}>Notas</label>
              {campo('notas', 'Notas sobre la cita (opcional)')}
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

const navBtn = {
  width: '30px',
  height: '30px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '8px',
  border: '1px solid var(--border)',
  background: 'transparent',
  color: 'var(--text-secondary)',
} as const;

const statusBtn = {
  display: 'flex',
  alignItems: 'center',
  gap: '5px',
  padding: '6px 12px',
  borderRadius: '8px',
  border: '1px solid var(--border)',
  background: 'transparent',
  fontSize: '12.5px',
  fontWeight: 600,
} as const;
