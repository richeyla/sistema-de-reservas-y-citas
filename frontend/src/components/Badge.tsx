import type { ReactNode } from 'react';

type BadgeTone = 'success' | 'warning' | 'danger' | 'neutral' | 'accent';

const tones: Record<BadgeTone, { bg: string; border: string; text: string }> = {
  success: { bg: 'var(--success-bg)', border: 'var(--success-border)', text: 'var(--success-text)' },
  warning: { bg: 'var(--warning-bg)', border: 'var(--warning-border)', text: 'var(--warning-text)' },
  danger: { bg: 'var(--danger-bg)', border: 'var(--danger-border)', text: 'var(--danger-text)' },
  neutral: { bg: 'var(--surface-hover)', border: 'var(--border)', text: 'var(--text-secondary)' },
  accent: { bg: 'var(--accent-soft)', border: 'var(--accent)', text: 'var(--accent)' },
};

export default function Badge({ tone, children }: { tone: BadgeTone; children: ReactNode }) {
  const c = tones[tone] || tones.neutral;
  return (
    <span
      style={{
        display: 'inline-flex',
        alignItems: 'center',
        gap: '5px',
        padding: '3px 10px',
        borderRadius: '99px',
        fontSize: '11.5px',
        fontWeight: 600,
        textTransform: 'capitalize',
        background: c.bg,
        border: `1px solid ${c.border}`,
        color: c.text,
      }}
    >
      {children}
    </span>
  );
}
