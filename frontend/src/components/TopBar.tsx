import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, Bell } from 'lucide-react';
import { api } from '../services/api';

export default function TopBar() {
  const navigate = useNavigate();
  const [query, setQuery] = useState('');
  const [focused, setFocused] = useState(false);
  const [citasHoy, setCitasHoy] = useState(0);

  useEffect(() => {
    api('/dashboard')
      .then((data) => setCitasHoy(data.citas_hoy || 0))
      .catch(() => {});
  }, []);

  const buscar = (e: React.FormEvent) => {
    e.preventDefault();
    navigate(`/clientes${query ? `?q=${encodeURIComponent(query)}` : ''}`);
  };

  return (
    <header
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: '16px',
        padding: '16px 44px',
        borderBottom: '1px solid var(--border)',
        background: 'var(--surface)',
        position: 'sticky',
        top: 0,
        zIndex: 50,
      }}
    >
      <form onSubmit={buscar} style={{ flex: 1, maxWidth: '420px', position: 'relative' }}>
        <Search size={15} style={{ position: 'absolute', left: '13px', top: '50%', transform: 'translateY(-50%)', color: 'var(--text-muted)' }} />
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          onFocus={() => setFocused(true)}
          onBlur={() => setFocused(false)}
          placeholder="Buscar clientes..."
          style={{
            width: '100%',
            background: 'var(--bg)',
            border: `1px solid ${focused ? 'var(--accent)' : 'var(--border)'}`,
            boxShadow: focused ? '0 0 0 3px var(--accent-soft)' : 'none',
            borderRadius: '9px',
            padding: '9px 12px 9px 36px',
            color: 'var(--text-primary)',
            fontSize: '13px',
            outline: 'none',
            boxSizing: 'border-box',
            transition: `border-color var(--dur-fast) var(--ease-out-expo), box-shadow var(--dur-fast) var(--ease-out-expo)`,
          }}
        />
      </form>

      <button
        onClick={() => navigate('/citas')}
        aria-label={citasHoy > 0 ? `${citasHoy} citas hoy` : 'Sin citas hoy'}
        style={{
          position: 'relative',
          width: '36px',
          height: '36px',
          borderRadius: '9px',
          border: '1px solid var(--border)',
          background: 'transparent',
          color: 'var(--text-secondary)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginLeft: 'auto',
          transition: `background var(--dur-fast) var(--ease-out-expo)`,
        }}
        onMouseEnter={(e) => (e.currentTarget.style.background = 'var(--surface-hover)')}
        onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
      >
        <Bell size={16} />
        {citasHoy > 0 && (
          <span
            style={{
              position: 'absolute',
              top: '-4px',
              right: '-4px',
              minWidth: '16px',
              height: '16px',
              padding: '0 3px',
              borderRadius: '99px',
              background: 'var(--accent)',
              color: 'var(--accent-contrast)',
              fontSize: '10px',
              fontWeight: 700,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontFamily: 'var(--font-mono)',
            }}
          >
            {citasHoy}
          </span>
        )}
      </button>
    </header>
  );
}
