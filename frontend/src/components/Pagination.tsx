import { ChevronLeft, ChevronRight } from 'lucide-react';

interface Props {
  pagina: number;
  totalPaginas: number;
  total: number;
  porPagina: number;
  onCambiarPagina: (pagina: number) => void;
}

const pageBtn = {
  minWidth: '30px',
  height: '30px',
  padding: '0 8px',
  display: 'flex',
  alignItems: 'center',
  justifyContent: 'center',
  borderRadius: '7px',
  border: '1px solid var(--border)',
  background: 'transparent',
  color: 'var(--text-secondary)',
  fontSize: '12.5px',
  fontFamily: 'var(--font-mono)',
  transition: `background var(--dur-fast) var(--ease-out-expo), color var(--dur-fast) var(--ease-out-expo), border-color var(--dur-fast) var(--ease-out-expo)`,
} as const;

export default function Pagination({ pagina, totalPaginas, total, porPagina, onCambiarPagina }: Props) {
  if (total === 0) return null;

  const desde = (pagina - 1) * porPagina + 1;
  const hasta = Math.min(pagina * porPagina, total);

  const paginas: (number | '...')[] = [];
  for (let i = 1; i <= totalPaginas; i++) {
    if (i === 1 || i === totalPaginas || Math.abs(i - pagina) <= 1) {
      paginas.push(i);
    } else if (paginas[paginas.length - 1] !== '...') {
      paginas.push('...');
    }
  }

  return (
    <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '14px 18px', flexWrap: 'wrap', gap: '10px' }}>
      <span style={{ fontSize: '12.5px', color: 'var(--text-muted)' }}>
        Mostrando {desde}-{hasta} de {total}
      </span>
      <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
        <button
          onClick={() => onCambiarPagina(pagina - 1)}
          disabled={pagina === 1}
          aria-label="Página anterior"
          style={{ ...pageBtn, opacity: pagina === 1 ? 0.4 : 1 }}
          onMouseEnter={(e) => pagina !== 1 && (e.currentTarget.style.background = 'var(--surface-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <ChevronLeft size={13} />
        </button>

        {paginas.map((p, i) =>
          p === '...' ? (
            <span key={`dots-${i}`} style={{ padding: '0 4px', color: 'var(--text-muted)', fontSize: '12.5px' }}>
              …
            </span>
          ) : (
            <button
              key={p}
              onClick={() => onCambiarPagina(p)}
              aria-label={`Página ${p}`}
              aria-current={p === pagina ? 'page' : undefined}
              style={{
                ...pageBtn,
                background: p === pagina ? 'var(--accent)' : 'transparent',
                color: p === pagina ? 'var(--accent-contrast)' : 'var(--text-secondary)',
                borderColor: p === pagina ? 'var(--accent)' : 'var(--border)',
                fontWeight: p === pagina ? 700 : 400,
              }}
              onMouseEnter={(e) => {
                if (p !== pagina) e.currentTarget.style.background = 'var(--surface-hover)';
              }}
              onMouseLeave={(e) => {
                if (p !== pagina) e.currentTarget.style.background = 'transparent';
              }}
            >
              {p}
            </button>
          )
        )}

        <button
          onClick={() => onCambiarPagina(pagina + 1)}
          disabled={pagina === totalPaginas}
          aria-label="Página siguiente"
          style={{ ...pageBtn, opacity: pagina === totalPaginas ? 0.4 : 1 }}
          onMouseEnter={(e) => pagina !== totalPaginas && (e.currentTarget.style.background = 'var(--surface-hover)')}
          onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
        >
          <ChevronRight size={13} />
        </button>
      </div>
    </div>
  );
}
