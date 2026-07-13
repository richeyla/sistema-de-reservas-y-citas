import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Lock, Mail, ArrowRight, Sun, Moon, AlertCircle, CalendarClock } from 'lucide-react';
import { api } from '../services/api';
import { useAuth } from '../hooks/useAuth';
import { useTheme } from '../hooks/useTheme';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [cargando, setCargando] = useState(false);
  const [focused, setFocused] = useState<'email' | 'password' | null>(null);
  const { login } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  const handleSubmit = async () => {
    setError('');
    setCargando(true);
    try {
      const data = await api('/auth/login', {
        method: 'POST',
        body: JSON.stringify({ email, password }),
      });
      login(data.token, data.usuario);
      navigate('/');
    } catch (err) {
      setError((err as Error).message);
    } finally {
      setCargando(false);
    }
  };

  const focusRing = (field: 'email' | 'password') => ({
    width: '100%',
    padding: '11px 14px 11px 40px',
    borderRadius: '10px',
    border: `1px solid ${focused === field ? 'var(--accent)' : 'var(--border)'}`,
    background: 'var(--surface)',
    color: 'var(--text-primary)',
    fontSize: '14px',
    outline: 'none',
    boxShadow: focused === field ? '0 0 0 3px var(--accent-soft)' : 'none',
    transition: `border-color var(--dur-fast) var(--ease-out-expo), box-shadow var(--dur-fast) var(--ease-out-expo)`,
  });

  return (
    <div style={{ minHeight: '100vh', display: 'flex', background: 'var(--bg)' }}>
      <button
        onClick={toggleTheme}
        aria-label={theme === 'dark' ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
        style={{
          position: 'absolute',
          top: '24px',
          right: '24px',
          width: '36px',
          height: '36px',
          borderRadius: '99px',
          border: '1px solid var(--border)',
          background: 'var(--surface)',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
        }}
      >
        {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
      </button>

      <div
        className="login-panel"
        style={{
          flex: '1 1 46%',
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          padding: '56px',
          background: 'var(--frame-bg)',
          borderRight: '1px solid var(--frame-border)',
        }}
      >
        <span style={{ fontSize: '13px', fontWeight: 700, color: 'var(--frame-accent)', letterSpacing: '0.04em' }}>
          RESERVAS<span style={{ color: 'var(--frame-text-muted)' }}>HORA</span>
        </span>

        <div style={{ maxWidth: '420px' }}>
          <div style={{ width: '52px', height: '52px', borderRadius: '14px', background: 'var(--frame-accent)', display: 'flex', alignItems: 'center', justifyContent: 'center', marginBottom: '24px' }}>
            <CalendarClock size={26} color="var(--frame-accent-contrast)" />
          </div>
          <p style={{ fontFamily: 'var(--font-display)', fontWeight: 700, fontSize: 'clamp(24px, 3.4vw, 32px)', lineHeight: 1.3, color: '#F3EFE4', margin: '0 0 16px' }}>
            Cada cita, a tiempo, sin fricción.
          </p>
          <p style={{ color: 'var(--frame-text)', fontSize: '14px', lineHeight: 1.6, margin: 0 }}>
            Organiza tu agenda, gestiona tus clientes y servicios, y no dejes que
            ninguna reserva se te escape.
          </p>
        </div>

        <p style={{ color: 'var(--frame-text-muted)', fontSize: '12px', margin: 0 }}>Sistema ligero de reservas y citas</p>
      </div>

      <div style={{ flex: '1 1 54%', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: '32px' }}>
        <div style={{ width: '100%', maxWidth: '360px', animation: 'fadeInUp var(--dur-slow) var(--ease-out-expo)' }}>
          <h1 style={{ fontSize: '24px', color: 'var(--text-primary)', marginBottom: '6px' }}>Bienvenido de vuelta</h1>
          <p style={{ color: 'var(--text-secondary)', fontSize: '13.5px', marginBottom: '28px' }}>Inicia sesión para continuar</p>

          {error && (
            <div
              role="alert"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                background: 'var(--danger-bg)',
                border: '1px solid var(--danger-border)',
                color: 'var(--danger-text)',
                padding: '10px 13px',
                borderRadius: '9px',
                marginBottom: '18px',
                fontSize: '13px',
              }}
            >
              <AlertCircle size={15} style={{ flexShrink: 0 }} />
              {error}
            </div>
          )}

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSubmit();
            }}
            style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}
          >
            <div>
              <label htmlFor="email" style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Correo electrónico
              </label>
              <div style={{ position: 'relative' }}>
                <Mail size={16} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="email"
                  type="email"
                  autoComplete="username"
                  placeholder="tucorreo@empresa.com"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  onFocus={() => setFocused('email')}
                  onBlur={() => setFocused(null)}
                  style={focusRing('email')}
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" style={{ display: 'block', fontSize: '12.5px', fontWeight: 600, color: 'var(--text-secondary)', marginBottom: '6px' }}>
                Contraseña
              </label>
              <div style={{ position: 'relative' }}>
                <Lock size={16} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
                <input
                  id="password"
                  type="password"
                  autoComplete="current-password"
                  placeholder="••••••••"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  onFocus={() => setFocused('password')}
                  onBlur={() => setFocused(null)}
                  style={focusRing('password')}
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={cargando}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                gap: '8px',
                width: '100%',
                marginTop: '8px',
                padding: '11px',
                borderRadius: '10px',
                border: 'none',
                background: 'var(--accent)',
                color: 'var(--accent-contrast)',
                fontWeight: 600,
                fontSize: '14px',
                opacity: cargando ? 0.7 : 1,
                transition: `background var(--dur-fast) var(--ease-out-expo), transform var(--dur-fast) var(--ease-spring)`,
              }}
              onMouseEnter={(e) => !cargando && (e.currentTarget.style.background = 'var(--accent-hover)')}
              onMouseLeave={(e) => (e.currentTarget.style.background = 'var(--accent)')}
              onMouseDown={(e) => !cargando && (e.currentTarget.style.transform = 'scale(0.98)')}
              onMouseUp={(e) => (e.currentTarget.style.transform = 'scale(1)')}
            >
              {cargando ? (
                <span
                  style={{
                    width: '15px',
                    height: '15px',
                    borderRadius: '99px',
                    border: '2px solid var(--accent-contrast)',
                    borderTopColor: 'transparent',
                    animation: 'spin 0.7s linear infinite',
                  }}
                />
              ) : (
                <>
                  Iniciar sesión
                  <ArrowRight size={15} />
                </>
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        @media (max-width: 820px) {
          .login-panel { display: none; }
        }
      `}</style>
    </div>
  );
}
