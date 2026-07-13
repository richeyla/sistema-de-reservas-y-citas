import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { LayoutDashboard, Users, Sparkles, CalendarDays, LogOut, Sun, Moon } from 'lucide-react';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';
import TopBar from './TopBar';

const enlaces = [
  { to: '/', texto: 'Resumen', icono: LayoutDashboard },
  { to: '/clientes', texto: 'Clientes', icono: Users },
  { to: '/servicios', texto: 'Servicios', icono: Sparkles },
  { to: '/citas', texto: 'Citas', icono: CalendarDays },
];

export default function Layout() {
  const { usuario, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const cerrarSesion = () => {
    logout();
    navigate('/login');
  };

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      <aside
        style={{
          width: '228px',
          minHeight: '100vh',
          background: 'var(--frame-bg)',
          borderRight: '1px solid var(--frame-border)',
          display: 'flex',
          flexDirection: 'column',
          position: 'fixed',
          left: 0,
          top: 0,
          bottom: 0,
          zIndex: 100,
        }}
      >
        <div style={{ padding: '24px 20px 20px', borderBottom: '1px solid var(--frame-border)' }}>
          <h1 style={{ fontFamily: 'var(--font-display)', fontSize: '17px', fontWeight: 700, color: '#F3EFE4', margin: 0 }}>
            Reservas<span style={{ color: 'var(--frame-accent)' }}>Hora</span>
          </h1>
          <p style={{ color: 'var(--frame-text-muted)', fontSize: '12px', margin: '4px 0 0' }}>Sistema de citas</p>
        </div>

        <nav style={{ flex: 1, padding: '14px 12px' }}>
          {enlaces.map(({ to, texto, icono: Icono }) => (
            <NavLink
              key={to}
              to={to}
              end={to === '/'}
              style={({ isActive }) => ({
                display: 'flex',
                alignItems: 'center',
                gap: '11px',
                padding: '10px 13px',
                borderRadius: '9px',
                marginBottom: '3px',
                textDecoration: 'none',
                fontSize: '13.5px',
                fontWeight: isActive ? 600 : 500,
                color: isActive ? 'var(--frame-accent)' : 'var(--frame-text)',
                background: isActive ? 'var(--frame-accent-soft)' : 'transparent',
                transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo)`,
              })}
              onMouseEnter={(e) => {
                if (e.currentTarget.getAttribute('aria-current') !== 'page') {
                  e.currentTarget.style.background = 'rgba(255,255,255,0.05)';
                  e.currentTarget.style.color = '#F3EFE4';
                }
              }}
              onMouseLeave={(e) => {
                if (e.currentTarget.getAttribute('aria-current') !== 'page') {
                  e.currentTarget.style.background = 'transparent';
                  e.currentTarget.style.color = 'var(--frame-text)';
                }
              }}
            >
              <Icono size={16} strokeWidth={2} />
              {texto}
            </NavLink>
          ))}
        </nav>

        <div style={{ padding: '12px', borderTop: '1px solid var(--frame-border)' }}>
          <button
            onClick={toggleTheme}
            aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              padding: '9px 13px',
              borderRadius: '9px',
              border: '1px solid var(--frame-border)',
              background: 'transparent',
              color: 'var(--frame-text)',
              fontSize: '13px',
              marginBottom: '8px',
              transition: `background var(--dur-fast) var(--ease-out-expo)`,
            }}
          >
            <span style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
              {theme === 'dark' ? <Sun size={14} /> : <Moon size={14} />}
              {theme === 'dark' ? 'Modo claro' : 'Modo oscuro'}
            </span>
            <div
              style={{
                width: '30px',
                height: '17px',
                background: theme === 'dark' ? 'var(--frame-border)' : 'var(--frame-accent)',
                borderRadius: '99px',
                position: 'relative',
                transition: `background var(--dur-base) var(--ease-out-expo)`,
              }}
            >
              <div
                style={{
                  width: '11px',
                  height: '11px',
                  background: 'var(--frame-bg)',
                  borderRadius: '99px',
                  position: 'absolute',
                  top: '3px',
                  left: theme === 'dark' ? '3px' : '16px',
                  transition: `left var(--dur-base) var(--ease-spring)`,
                }}
              />
            </div>
          </button>

          <div style={{ padding: '9px 13px', marginBottom: '4px' }}>
            <p style={{ color: '#F3EFE4', fontSize: '13px', fontWeight: 600, margin: 0 }}>{usuario?.nombre}</p>
            <p style={{ color: 'var(--frame-text-muted)', fontSize: '11px', margin: '2px 0 0', textTransform: 'capitalize' }}>{usuario?.rol}</p>
          </div>

          <button
            onClick={cerrarSesion}
            style={{
              width: '100%',
              display: 'flex',
              alignItems: 'center',
              gap: '11px',
              padding: '9px 13px',
              borderRadius: '9px',
              border: 'none',
              background: 'transparent',
              color: 'var(--frame-text)',
              fontSize: '13.5px',
              fontWeight: 500,
              transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo)`,
            }}
            onMouseEnter={(e) => {
              e.currentTarget.style.background = 'rgba(240, 90, 90, 0.14)';
              e.currentTarget.style.color = '#F08080';
            }}
            onMouseLeave={(e) => {
              e.currentTarget.style.background = 'transparent';
              e.currentTarget.style.color = 'var(--frame-text)';
            }}
          >
            <LogOut size={16} />
            Cerrar sesión
          </button>
        </div>
      </aside>

      <div style={{ flex: 1, marginLeft: '228px', display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
        <TopBar />
        <main style={{ flex: 1, padding: '32px 44px' }}>
          <Outlet />
        </main>
      </div>
    </div>
  );
}
