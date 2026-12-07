import type { CSSProperties, HTMLAttributes, PointerEvent, ReactNode } from 'react';
import { AlertTriangle, Inbox, Info, CheckCircle2, AlertCircle } from 'lucide-react';
import { runtime } from '../../config/scene';

interface GlassPanelProps extends HTMLAttributes<HTMLDivElement> {
  variant?: 'default' | 'elevated' | 'subtle';
  padding?: string | number;
  children: ReactNode;
}

export function GlassPanel({
  variant = 'default',
  padding = '20px',
  className = '',
  style,
  children,
  ...rest
}: GlassPanelProps) {
  const variantClass = variant !== 'default' ? `cm-glass-panel--${variant}` : '';
  return (
    <div
      className={`cm-glass-panel ${variantClass} ${className}`.trim()}
      style={{ padding, ...style }}
      {...rest}
    >
      {children}
    </div>
  );
}

interface GlassCardProps extends HTMLAttributes<HTMLDivElement> {
  accentColor?: string;
  tilt?: boolean;
  interactive?: boolean;
  children: ReactNode;
}

export function GlassCard({
  accentColor,
  tilt = false,
  interactive = false,
  className = '',
  style,
  onPointerMove,
  onPointerLeave,
  children,
  ...rest
}: GlassCardProps) {
  const handleMove = (e: PointerEvent<HTMLDivElement>) => {
    const el = e.currentTarget;
    const rect = el.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    el.style.setProperty('--mx', `${x.toFixed(1)}%`);
    el.style.setProperty('--my', `${y.toFixed(1)}%`);
    if (tilt && !runtime.reduced && !runtime.paused) {
      const rx = ((0.5 - y / 100) * 6).toFixed(2);
      const ry = ((x / 100 - 0.5) * 7).toFixed(2);
      el.style.transform = `perspective(900px) rotateX(${rx}deg) rotateY(${ry}deg) translateY(-2px)`;
    }
    onPointerMove?.(e);
  };

  const handleLeave = (e: PointerEvent<HTMLDivElement>) => {
    if (tilt) {
      e.currentTarget.style.transform = '';
    }
    onPointerLeave?.(e);
  };

  return (
    <div
      className={`cm-glass-card ${interactive ? 'cm-glass-card--interactive' : ''} ${className}`.trim()}
      style={{ '--card-accent': accentColor, ...style } as CSSProperties}
      onPointerMove={handleMove}
      onPointerLeave={handleLeave}
      {...rest}
    >
      {children}
    </div>
  );
}

interface GlassAvatarProps {
  initials: string;
  color?: string;
  size?: number;
  src?: string;
  alt?: string;
}

export function GlassAvatar({
  initials,
  color = '#7857FF',
  size = 40,
  src,
  alt = 'Avatar',
}: GlassAvatarProps) {
  if (src) {
    return (
      <img
        src={src}
        alt={alt}
        className="cm-avatar"
        style={{ width: size, height: size, objectFit: 'cover' }}
      />
    );
  }
  return (
    <span
      className="cm-avatar"
      aria-hidden="true"
      style={{
        width: size,
        height: size,
        fontSize: Math.max(11, Math.round(size * 0.34)),
        background: `linear-gradient(135deg, ${color}55, rgba(23, 21, 43, 0.9))`,
      }}
    >
      {initials}
    </span>
  );
}

interface GlassProgressProps {
  value: number;
  max?: number;
  label?: string;
  showValue?: boolean;
  accentColor?: string;
}

export function GlassProgress({
  value,
  max = 100,
  label,
  showValue = false,
  accentColor,
}: GlassProgressProps) {
  const pct = Math.max(0, Math.min(100, (value / Math.max(1, max)) * 100));
  return (
    <div className="cm-progress" style={accentColor ? ({ '--accent': accentColor } as CSSProperties) : undefined}>
      {(label || showValue) && (
        <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12 }}>
          <span className="cm-muted">{label}</span>
          {showValue && <span>{Math.round(pct)}%</span>}
        </div>
      )}
      <div className="cm-progress-track" role="progressbar" aria-valuenow={value} aria-valuemin={0} aria-valuemax={max}>
        <div className="cm-progress-fill" style={{ width: `${pct}%` }} />
      </div>
    </div>
  );
}

export function GlassSkeleton({
  width = '100%',
  height = 18,
  className = '',
}: {
  width?: string | number;
  height?: string | number;
  className?: string;
}) {
  return <div className={`cm-skeleton ${className}`.trim()} style={{ width, height }} aria-hidden="true" />;
}

interface GlassNotificationProps {
  title: string;
  description?: string;
  tone?: 'info' | 'success' | 'warning';
  action?: ReactNode;
}

export function GlassNotification({
  title,
  description,
  tone = 'info',
  action,
}: GlassNotificationProps) {
  const Icon = tone === 'success' ? CheckCircle2 : tone === 'warning' ? AlertCircle : Info;
  const iconColor = tone === 'success' ? '#6EE7B7' : tone === 'warning' ? '#F4CF85' : '#85CAFF';
  return (
    <div className={`cm-notification cm-notification--${tone}`} role="status">
      <Icon size={18} style={{ color: iconColor, marginTop: 2, flexShrink: 0 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        <div style={{ fontSize: 13, fontWeight: 600 }}>{title}</div>
        {description && <div style={{ fontSize: 12, color: '#b5afd0', marginTop: 3, lineHeight: 1.5 }}>{description}</div>}
      </div>
      {action}
    </div>
  );
}

export function EmptyState({
  title,
  description,
  action,
  icon,
}: {
  title: string;
  description: string;
  action?: ReactNode;
  icon?: ReactNode;
}) {
  return (
    <div className="cm-state-box">
      <div style={{ color: 'var(--accent)', opacity: 0.85 }}>{icon ?? <Inbox size={28} strokeWidth={1.5} />}</div>
      <div style={{ fontSize: 16, fontWeight: 500 }}>{title}</div>
      <p style={{ margin: 0, fontSize: 13, color: 'var(--cm-muted)', maxWidth: 380, lineHeight: 1.6 }}>
        {description}
      </p>
      {action}
    </div>
  );
}

export function ErrorState({
  title = 'Unable to load section',
  description = 'Something interrupted this view. You can retry without leaving CampusMate.',
  onRetry,
}: {
  title?: string;
  description?: string;
  onRetry?: () => void;
}) {
  return (
    <div className="cm-state-box" role="alert">
      <AlertTriangle size={28} style={{ color: '#F3A0C0' }} />
      <div style={{ fontSize: 16, fontWeight: 500 }}>{title}</div>
      <p style={{ margin: 0, fontSize: 13, color: 'var(--cm-muted)', maxWidth: 380 }}>{description}</p>
      {onRetry && (
        <button className="cm-btn cm-btn--sm" onClick={onRetry}>
          Try again
        </button>
      )}
    </div>
  );
}
