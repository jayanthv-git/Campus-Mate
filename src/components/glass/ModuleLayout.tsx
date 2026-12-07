import type { CSSProperties, ReactNode } from 'react';
import { Sparkles } from 'lucide-react';

export function SectionTransition({
  children,
  className = '',
}: {
  children: ReactNode;
  className?: string;
}) {
  return <div className={`cm-section-transition ${className}`.trim()}>{children}</div>;
}

export function ModuleHeader({
  eyebrow,
  title,
  subtitle,
  moduleNumber,
  signature,
  badge,
  actions,
}: {
  eyebrow: string;
  title: string;
  subtitle: string;
  moduleNumber?: string;
  signature?: boolean;
  badge?: ReactNode;
  actions?: ReactNode;
}) {
  return (
    <header className="cm-module-header">
      <div>
        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 10 }}>
          <span className="cm-mono-label" style={{ display: 'inline-flex', alignItems: 'center', gap: 8 }}>
            <span
              style={{
                width: 6,
                height: 6,
                borderRadius: '50%',
                background: 'var(--accent)',
                boxShadow: '0 0 10px var(--accent)',
              }}
            />
            {eyebrow}
          </span>
          {moduleNumber && (
            <span className="cm-badge">{moduleNumber} / 11</span>
          )}
          {signature && (
            <span className="cm-badge cm-badge--accent">
              <Sparkles size={11} /> CampusMate Signature
            </span>
          )}
          {badge}
        </div>
        <h1 className="cm-module-title">{title}</h1>
        <p className="cm-module-subtitle">{subtitle}</p>
      </div>
      {actions && <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>{actions}</div>}
    </header>
  );
}

export function ModuleShell({
  accentColor,
  children,
  className = '',
}: {
  accentColor?: string;
  children: ReactNode;
  className?: string;
}) {
  return (
    <SectionTransition>
      <div
        className={`cm-stagger-grid ${className}`.trim()}
        style={accentColor ? ({ '--accent': accentColor } as CSSProperties) : undefined}
      >
        {children}
      </div>
    </SectionTransition>
  );
}
