import { useEffect, useState } from 'react';
import { CalendarCheck, CalendarClock, CalendarDays, Wallet } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from 'recharts';
import { api } from '../services/api';
import { useTheme } from '../hooks/useTheme';
import Badge from '../components/Badge';

interface Resumen {
  total_citas: number;
  citas_hoy: number;
  citas_semana: number;
  ingresos_mes: number;
  citas_por_estado: { estado: string; cantidad: number }[];
  citas_por_dia: { fecha: string; cantidad: number }[];
  proximas_citas: {
    id: number;
    fecha: string;
    hora: string;
    estado: string;
    cliente_nombre: string;
    servicio_nombre: string;
  }[];
}

const formatoRD = (valor: number) =>
  new Intl.NumberFormat('es-DO', { style: 'currency', currency: 'DOP', maximumFractionDigits: 0 }).format(valor);

const formatoDia = (fecha: string) =>
  new Date(`${fecha}T00:00:00`).toLocaleDateString('es-DO', { day: '2-digit', month: 'short', timeZone: 'UTC' });

const formatoHora = (hora: string) => {
  const [h, m] = hora.split(':');
  const hNum = Number(h);
  const periodo = hNum >= 12 ? 'PM' : 'AM';
  const h12 = hNum % 12 === 0 ? 12 : hNum % 12;
  return `${h12}:${m} ${periodo}`;
};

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

function StatCard({ icon: Icon, label, value, delay }: { icon: typeof CalendarDays; label: string; value: string; delay: number }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        padding: '20px',
        animation: 'fadeInUp var(--dur-slow) var(--ease-out-expo) both',
        animationDelay: `${delay}ms`,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '12px' }}>
        <div style={{ width: '30px', height: '30px', borderRadius: '9px', background: 'var(--accent-soft)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--accent)' }}>
          <Icon size={15} />
        </div>
        <span style={{ color: 'var(--text-secondary)', fontSize: '12px', fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.03em' }}>{label}</span>
      </div>
      <p style={{ fontFamily: 'var(--font-mono)', fontSize: '26px', fontWeight: 700, color: 'var(--text-primary)', margin: 0 }}>{value}</p>
    </div>
  );
}

function SkeletonBlock({ delay, height = '108px' }: { delay: number; height?: string }) {
  return (
    <div
      style={{
        background: 'var(--surface)',
        border: '1px solid var(--border)',
        borderRadius: '14px',
        height,
        overflow: 'hidden',
        animation: 'fadeInUp var(--dur-slow) var(--ease-out-expo) both',
        animationDelay: `${delay}ms`,
      }}
    >
      <div
        style={{
          width: '100%',
          height: '100%',
          background: 'linear-gradient(90deg, var(--surface-hover) 25%, var(--border) 50%, var(--surface-hover) 75%)',
          backgroundSize: '200% 100%',
          animation: 'shimmer 1.4s ease-in-out infinite',
        }}
      />
    </div>
  );
}

export default function Dashboard() {
  const [resumen, setResumen] = useState<Resumen | null>(null);
  const [error, setError] = useState('');
  const { theme } = useTheme();

  useEffect(() => {
    api('/dashboard')
      .then(setResumen)
      .catch((err) => setError(err.message));
  }, []);

  const colorTexto = theme === 'dark' ? '#B8BFDA' : '#4B5165';
  const colorGrid = theme === 'dark' ? '#2C3760' : '#E6DAC0';
  const colorAccent = theme === 'dark' ? '#F0B93E' : '#9C6B0B';
  const colorSuperficie = theme === 'dark' ? '#1F2846' : '#FFFFFF';
  const paletaEstado =
    theme === 'dark'
      ? ['#F0B93E', '#6FE3A0', '#7480A8', '#F08080']
      : ['#9C6B0B', '#1E7A46', '#8A93AD', '#B3261E'];

  const tooltipStyle = {
    background: colorSuperficie,
    border: `1px solid ${colorGrid}`,
    borderRadius: '10px',
    fontSize: '12.5px',
    fontFamily: 'var(--font-body)',
    boxShadow: 'var(--shadow-md)',
  };

  return (
    <div>
      <div style={{ marginBottom: '24px' }}>
        <h2 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '4px' }}>Resumen</h2>
        <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px' }}>Vista general de tu agenda y reservas</p>
      </div>

      {error && (
        <div role="alert" style={{ background: 'var(--danger-bg)', border: '1px solid var(--danger-border)', color: 'var(--danger-text)', padding: '12px 16px', borderRadius: '10px', fontSize: '13.5px' }}>
          {error}
        </div>
      )}

      {!error && !resumen && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '20px' }}>
            {[0, 60, 120, 180].map((d) => (
              <SkeletonBlock key={d} delay={d} />
            ))}
          </div>
          <SkeletonBlock delay={0} height="280px" />
        </>
      )}

      {resumen && (
        <>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '14px', marginBottom: '20px' }}>
            <StatCard icon={CalendarDays} label="Total citas" value={String(resumen.total_citas)} delay={0} />
            <StatCard icon={CalendarCheck} label="Citas hoy" value={String(resumen.citas_hoy)} delay={60} />
            <StatCard icon={CalendarClock} label="Próximos 7 días" value={String(resumen.citas_semana)} delay={120} />
            <StatCard icon={Wallet} label="Ingresos del mes" value={formatoRD(resumen.ingresos_mes)} delay={180} />
          </div>

          <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px', marginBottom: '16px' }}>
            <h3 style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '16px' }}>Citas por día — últimas 2 semanas</h3>
            {resumen.citas_por_dia.length === 0 ? (
              <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '48px 0' }}>Aún no hay citas registradas</p>
            ) : (
              <ResponsiveContainer width="100%" height={220}>
                <BarChart data={resumen.citas_por_dia} margin={{ left: -10 }}>
                  <CartesianGrid vertical={false} stroke={colorGrid} />
                  <XAxis dataKey="fecha" tickFormatter={formatoDia} tick={{ fill: colorTexto, fontSize: 11 }} axisLine={{ stroke: colorGrid }} tickLine={false} />
                  <YAxis tick={{ fill: colorTexto, fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                  <Tooltip
                    contentStyle={tooltipStyle}
                    labelFormatter={(v) => formatoDia(String(v))}
                    formatter={(value) => [`${value} citas`, 'Citas']}
                  />
                  <Bar dataKey="cantidad" fill={colorAccent} radius={[6, 6, 0, 0]} maxBarSize={32} />
                </BarChart>
              </ResponsiveContainer>
            )}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '16px' }}>
            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px' }}>
              <h3 style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '4px' }}>Citas por estado</h3>
              {resumen.citas_por_estado.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '48px 0' }}>Sin citas registradas</p>
              ) : (
                <ResponsiveContainer width="100%" height={240}>
                  <PieChart>
                    <Pie data={resumen.citas_por_estado} dataKey="cantidad" nameKey="estado" innerRadius={50} outerRadius={75} paddingAngle={2}>
                      {resumen.citas_por_estado.map((_, i) => (
                        <Cell key={i} fill={paletaEstado[i % paletaEstado.length]} stroke="none" />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} formatter={(value, name) => [`${value} citas`, etiquetaEstado[String(name)] || name]} />
                    <Legend
                      verticalAlign="bottom"
                      height={44}
                      formatter={(value) => <span style={{ color: colorTexto, fontSize: '11.5px' }}>{etiquetaEstado[value] || value}</span>}
                    />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            <div style={{ background: 'var(--surface)', border: '1px solid var(--border)', borderRadius: '14px', padding: '20px' }}>
              <h3 style={{ fontSize: '14px', color: 'var(--text-primary)', marginBottom: '14px' }}>Próximas citas</h3>
              {resumen.proximas_citas.length === 0 ? (
                <p style={{ color: 'var(--text-muted)', fontSize: '13px', textAlign: 'center', padding: '48px 0' }}>No hay citas próximas</p>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {resumen.proximas_citas.map((c) => (
                    <div
                      key={c.id}
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '12px',
                        padding: '10px 8px',
                        borderBottom: '1px solid var(--border)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <p style={{ margin: 0, fontSize: '13.5px', fontWeight: 600, color: 'var(--text-primary)' }}>{c.cliente_nombre}</p>
                        <p style={{ margin: '2px 0 0', fontSize: '12px', color: 'var(--text-muted)' }}>
                          {c.servicio_nombre} · {formatoDia(c.fecha)}, {formatoHora(c.hora)}
                        </p>
                      </div>
                      <Badge tone={tonoEstado[c.estado]}>{etiquetaEstado[c.estado] || c.estado}</Badge>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
