import { useEffect, useRef, useState, type ReactNode } from 'react';
import { X } from 'lucide-react';
import { GlassIconButton } from './GlassControls';

export function GlassModal({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  const modalRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const prevFocus = document.activeElement as HTMLElement | null;
    modalRef.current?.focus();
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('keydown', onKey);
      prevFocus?.focus?.();
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="cm-overlay"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cm-modal" ref={modalRef} tabIndex={-1} data-scroll>
        <div className="cm-modal-head">
          <div>
            {subtitle && <div className="cm-mono-label" style={{ marginBottom: 4 }}>{subtitle}</div>}
            <h2 style={{ margin: 0, fontSize: 20, fontWeight: 500, letterSpacing: '-0.02em' }}>{title}</h2>
          </div>
          <GlassIconButton label="Close modal" onClick={onClose}>
            <X size={18} />
          </GlassIconButton>
        </div>
        <div className="cm-modal-body" data-scroll>
          {children}
        </div>
      </div>
    </div>
  );
}

export function GlassDrawer({
  open,
  onClose,
  title,
  subtitle,
  children,
}: {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        e.stopPropagation();
        onClose();
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="cm-drawer-backdrop"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="cm-drawer" data-scroll>
        <div className="cm-modal-head">
          <div>
            {subtitle && <div className="cm-mono-label" style={{ marginBottom: 4 }}>{subtitle}</div>}
            <h2 style={{ margin: 0, fontSize: 18, fontWeight: 500 }}>{title}</h2>
          </div>
          <GlassIconButton label="Close drawer" onClick={onClose}>
            <X size={18} />
          </GlassIconButton>
        </div>
        <div className="cm-modal-body" style={{ flex: 1 }} data-scroll>
          {children}
        </div>
      </div>
    </div>
  );
}

export function GlassTooltip({
  label,
  children,
}: {
  label: string;
  children: ReactNode;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <span
      className="cm-tooltip-wrap"
      onMouseEnter={() => setVisible(true)}
      onMouseLeave={() => setVisible(false)}
      onFocus={() => setVisible(true)}
      onBlur={() => setVisible(false)}
    >
      {children}
      {visible && (
        <span className="cm-tooltip" role="tooltip">
          {label}
        </span>
      )}
    </span>
  );
}

export function GlassDropdown({
  trigger,
  children,
  open: controlledOpen,
  onOpenChange,
}: {
  trigger: ReactNode;
  children: ReactNode;
  open?: boolean;
  onOpenChange?: (next: boolean) => void;
}) {
  const [internalOpen, setInternalOpen] = useState(false);
  const open = controlledOpen ?? internalOpen;
  const setOpen = (v: boolean) => {
    setInternalOpen(v);
    onOpenChange?.(v);
  };
  const wrapRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!open) return;
    const onPointerDown = (e: MouseEvent) => {
      if (wrapRef.current && !wrapRef.current.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('mousedown', onPointerDown);
    window.addEventListener('keydown', onKey);
    return () => {
      window.removeEventListener('mousedown', onPointerDown);
      window.removeEventListener('keydown', onKey);
    };
  }, [open]);

  return (
    <div className="cm-dropdown" ref={wrapRef}>
      <div onClick={() => setOpen(!open)}>{trigger}</div>
      {open && (
        <div className="cm-dropdown-menu" role="menu" onClick={() => setOpen(false)}>
          {children}
        </div>
      )}
    </div>
  );
}

export interface GlassTableColumn<T> {
  key: string;
  header: string;
  render: (row: T) => ReactNode;
}

export function GlassTable<T>({
  columns,
  rows,
  rowKey,
  emptyMessage = 'No records available.',
}: {
  columns: GlassTableColumn<T>[];
  rows: T[];
  rowKey: (row: T) => string;
  emptyMessage?: string;
}) {
  if (rows.length === 0) {
    return (
      <div className="cm-table-wrap" style={{ padding: 28, textAlign: 'center', color: 'var(--cm-muted)', fontSize: 13 }}>
        {emptyMessage}
      </div>
    );
  }
  return (
    <div className="cm-table-wrap">
      <table className="cm-table">
        <thead>
          <tr>
            {columns.map((c) => (
              <th key={c.key}>{c.header}</th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={rowKey(row)}>
              {columns.map((c) => (
                <td key={c.key}>{c.render(row)}</td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
