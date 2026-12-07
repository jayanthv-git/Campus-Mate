import type {
  ButtonHTMLAttributes,
  InputHTMLAttributes,
  ReactNode,
  SelectHTMLAttributes,
} from 'react';
import { Loader2, Search, X } from 'lucide-react';

interface GlassButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: 'default' | 'primary' | 'accent' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  loading?: boolean;
  iconLeft?: ReactNode;
  iconRight?: ReactNode;
}

export function GlassButton({
  variant = 'default',
  size = 'md',
  loading = false,
  disabled,
  iconLeft,
  iconRight,
  className = '',
  children,
  ...rest
}: GlassButtonProps) {
  const vClass = variant !== 'default' ? `cm-btn--${variant}` : '';
  const sClass = size !== 'md' ? `cm-btn--${size}` : '';
  return (
    <button
      className={`cm-btn ${vClass} ${sClass} ${className}`.trim()}
      disabled={disabled || loading}
      {...rest}
    >
      {loading ? <Loader2 size={15} className="cm-spin" /> : iconLeft}
      <span>{children}</span>
      {iconRight}
    </button>
  );
}

interface GlassIconButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  size?: 'sm' | 'md';
  children: ReactNode;
}

export function GlassIconButton({
  label,
  size = 'md',
  className = '',
  children,
  ...rest
}: GlassIconButtonProps) {
  return (
    <button
      type="button"
      aria-label={label}
      title={label}
      className={`cm-icon-btn ${size === 'sm' ? 'cm-icon-btn--sm' : ''} ${className}`.trim()}
      {...rest}
    >
      {children}
    </button>
  );
}

interface GlassInputProps extends InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
  hint?: string;
  icon?: ReactNode;
  rightAction?: ReactNode;
}

export function GlassInput({
  label,
  error,
  hint,
  icon,
  rightAction,
  id,
  className = '',
  ...rest
}: GlassInputProps) {
  const inputId = id || (label ? `cm-input-${label.toLowerCase().replace(/\W+/g, '-')}` : undefined);
  return (
    <div className="cm-field">
      {label && (
        <label className="cm-field-label" htmlFor={inputId}>
          {label}
        </label>
      )}
      <div className="cm-input-wrap">
        {icon && <span className="cm-input-icon">{icon}</span>}
        <input
          id={inputId}
          className={`cm-input ${icon ? 'cm-input--with-icon' : ''} ${rightAction ? 'cm-input--with-action' : ''} ${className}`.trim()}
          aria-invalid={error ? 'true' : undefined}
          {...rest}
        />
        {rightAction && <span className="cm-input-action">{rightAction}</span>}
      </div>
      {error && <span className="cm-field-error">{error}</span>}
      {!error && hint && <span className="cm-field-hint">{hint}</span>}
    </div>
  );
}

interface GlassSearchProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  ariaLabel?: string;
  className?: string;
}

export function GlassSearch({
  value,
  onChange,
  placeholder = 'Search...',
  ariaLabel = 'Search',
  className = '',
}: GlassSearchProps) {
  return (
    <div className={`cm-input-wrap ${className}`.trim()}>
      <span className="cm-input-icon">
        <Search size={15} />
      </span>
      <input
        type="search"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        placeholder={placeholder}
        aria-label={ariaLabel}
        className="cm-input cm-input--with-icon cm-input--with-action"
      />
      {value && (
        <button
          type="button"
          className="cm-input-action cm-icon-btn cm-icon-btn--sm"
          style={{ width: 26, height: 26, border: 0 }}
          onClick={() => onChange('')}
          aria-label="Clear search"
        >
          <X size={13} />
        </button>
      )}
    </div>
  );
}

interface GlassSelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
  label?: string;
  options: Array<{ value: string; label: string }>;
}

export function GlassSelect({
  label,
  options,
  id,
  className = '',
  ...rest
}: GlassSelectProps) {
  const selectId = id || (label ? `cm-select-${label.toLowerCase().replace(/\W+/g, '-')}` : undefined);
  return (
    <div className="cm-field">
      {label && (
        <label className="cm-field-label" htmlFor={selectId}>
          {label}
        </label>
      )}
      <select id={selectId} className={`cm-select ${className}`.trim()} {...rest}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.label}
          </option>
        ))}
      </select>
    </div>
  );
}

export interface TabOption<T extends string = string> {
  value: T;
  label: string;
  badge?: string | number;
}

export function GlassTabs<T extends string>({
  tabs,
  value,
  onChange,
  ariaLabel = 'Section tabs',
}: {
  tabs: TabOption<T>[];
  value: T;
  onChange: (value: T) => void;
  ariaLabel?: string;
}) {
  return (
    <div className="cm-tabs" role="tablist" aria-label={ariaLabel}>
      {tabs.map((tab) => {
        const active = tab.value === value;
        return (
          <button
            key={tab.value}
            type="button"
            role="tab"
            aria-selected={active}
            className={`cm-tab ${active ? 'cm-tab--active' : ''}`}
            onClick={() => onChange(tab.value)}
          >
            <span>{tab.label}</span>
            {tab.badge !== undefined && <span className="cm-tab-badge">{tab.badge}</span>}
          </button>
        );
      })}
    </div>
  );
}

export function GlassToggle({
  checked,
  onChange,
  label,
  description,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
  description?: string;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      className={`cm-toggle ${checked ? 'cm-toggle--on' : ''}`}
      onClick={() => onChange(!checked)}
      style={{ justifyContent: 'space-between', width: '100%', textAlign: 'left' }}
    >
      <span>
        <span style={{ display: 'block', fontSize: 13, fontWeight: 500, color: 'var(--cm-pearl)' }}>{label}</span>
        {description && (
          <span style={{ display: 'block', fontSize: 11, color: 'var(--cm-muted)', marginTop: 2 }}>{description}</span>
        )}
      </span>
      <span className="cm-toggle-track">
        <span className="cm-toggle-thumb" />
      </span>
    </button>
  );
}
