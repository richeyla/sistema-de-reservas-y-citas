const variantesColor = [
  { bg: 'var(--accent-soft)', color: 'var(--accent)' },
  { bg: 'var(--success-bg)', color: 'var(--success-text)' },
  { bg: 'var(--warning-bg)', color: 'var(--warning-text)' },
  { bg: 'var(--surface-hover)', color: 'var(--text-secondary)' },
];

const hash = (texto: string) => {
  let h = 0;
  for (let i = 0; i < texto.length; i++) {
    h = (h << 5) - h + texto.charCodeAt(i);
    h |= 0;
  }
  return Math.abs(h);
};

export const getAvatarTile = (semilla: string) => variantesColor[hash(semilla) % variantesColor.length];

export const getIniciales = (nombre: string) => {
  const partes = nombre.trim().split(/\s+/);
  if (partes.length === 1) return partes[0].slice(0, 2).toUpperCase();
  return `${partes[0].charAt(0)}${partes[partes.length - 1].charAt(0)}`.toUpperCase();
};
