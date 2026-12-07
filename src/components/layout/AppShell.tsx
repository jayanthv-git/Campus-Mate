import { useEffect, useMemo, useState, type CSSProperties, type ReactNode } from 'react';
import { Link, useLocation, useNavigate } from 'react-router';
import {
  ArrowLeft,
  Bell,
  ChevronRight,
  GraduationCap,
  LogIn,
  Menu,
  Search,
  Shield,
  SlidersHorizontal,
  User,
} from 'lucide-react';
import { modules } from '../../config/modules';
import { useNavigation } from '../../stores/navigationStore';
import { useCampusStore } from '../../stores/campusStore';
import {
  GlassAvatar,
  GlassButton,
  GlassDrawer,
  GlassDropdown,
  GlassIconButton,
  GlassModal,
  GlassSearch,
} from '../glass';

interface SearchEntry {
  id: string;
  label: string;
  category: string;
  route: string;
  color?: string;
}

export function AppShell({
  accentColor,
  breadcrumbLabel,
  children,
}: {
  accentColor?: string;
  breadcrumbLabel: string;
  children: ReactNode;
}) {
  const navigate = useNavigate();
  const location = useLocation();
  const setSection = useNavigation((s) => s.setSection);
  const quality = useNavigation((s) => s.quality);
  const setQuality = useNavigation((s) => s.setQuality);

  const profile = useCampusStore((s) => s.profile);
  const isAuthenticatedDemo = useCampusStore((s) => s.isAuthenticatedDemo);
  const notifications = useCampusStore((s) => s.notifications);
  const markNotificationRead = useCampusStore((s) => s.markNotificationRead);
  const markAllNotificationsRead = useCampusStore((s) => s.markAllNotificationsRead);
  const locations = useCampusStore((s) => s.locations);
  const events = useCampusStore((s) => s.events);
  const mentors = useCampusStore((s) => s.mentors);
  const canteenItems = useCampusStore((s) => s.canteenItems);

  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [globalQuery, setGlobalQuery] = useState('');

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const unreadCount = notifications.filter((n) => !n.read).length;

  const searchEntries = useMemo<SearchEntry[]>(() => {
    const modEntries: SearchEntry[] = modules.map((m) => ({
      id: `mod-${m.id}`,
      label: m.name,
      category: 'Module',
      route: `/modules/${m.slug}`,
      color: m.color,
    }));
    const locEntries: SearchEntry[] = locations.map((l) => ({
      id: l.id,
      label: `${l.name} (${l.code})`,
      category: 'Campus Location',
      route: '/modules/campus-navigator',
    }));
    const evtEntries: SearchEntry[] = events.map((e) => ({
      id: e.id,
      label: e.title,
      category: 'Event',
      route: '/modules/event-radar',
    }));
    const mentorEntries: SearchEntry[] = mentors.map((m) => ({
      id: m.id,
      label: `${m.name} · ${m.department}`,
      category: 'Mentor',
      route: '/modules/senior-junior-connect',
    }));
    const foodEntries: SearchEntry[] = canteenItems.map((c) => ({
      id: c.id,
      label: `${c.name} · ₹${c.priceInr}`,
      category: 'Canteen',
      route: '/modules/smart-canteen-queue',
    }));
    return [
      ...modEntries,
      { id: 'page-profile', label: 'Student Profile & Preferences', category: 'Account', route: '/profile' },
      { id: 'page-admin', label: 'CampusMate Admin Workspace', category: 'Admin', route: '/admin' },
      { id: 'page-login', label: 'Sign In / Demo Auth', category: 'Auth', route: '/login' },
      ...locEntries,
      ...evtEntries,
      ...mentorEntries,
      ...foodEntries,
    ];
  }, [locations, events, mentors, canteenItems]);

  const searchResults = useMemo(() => {
    const q = globalQuery.trim().toLowerCase();
    if (!q) return searchEntries.slice(0, 11);
    return searchEntries.filter(
      (item) => item.label.toLowerCase().includes(q) || item.category.toLowerCase().includes(q),
    );
  }, [globalQuery, searchEntries]);

  const backToExplorer = () => {
    navigate('/');
    setSection(1);
  };

  return (
    <div
      className="cm-app-shell"
      style={accentColor ? ({ '--accent': accentColor } as CSSProperties) : undefined}
    >
      <a className="skip-link" href="#module-main">
        Skip to content
      </a>

      <header className="cm-topbar">
        <div className="cm-topbar-left">
          <GlassIconButton
            label="Open navigation menu"
            onClick={() => setMobileNavOpen(true)}
            className="cm-mobile-menu-btn"
          >
            <Menu size={18} />
          </GlassIconButton>

          <Link
            to="/"
            onClick={() => setSection(0)}
            className="wordmark"
            style={{ textDecoration: 'none', fontSize: 19, padding: 0 }}
            aria-label="CampusMate Home"
          >
            <span className="brand-symbol">
              <GraduationCap size={22} strokeWidth={1.6} />
            </span>
            <span>CampusMate</span>
          </Link>

          <GlassButton
            size="sm"
            variant="ghost"
            onClick={backToExplorer}
            iconLeft={<ArrowLeft size={14} />}
          >
            Explorer
          </GlassButton>
        </div>

        <div className="cm-topbar-right">
          <div className="cm-topbar-search">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="cm-input"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                color: 'var(--cm-muted)',
                textAlign: 'left',
                cursor: 'pointer',
              }}
              aria-label="Open global campus search"
            >
              <Search size={14} />
              <span style={{ flex: 1, fontSize: 12 }}>Search modules, rooms, events...</span>
              <span className="cm-badge" style={{ fontSize: 10, padding: '1px 6px' }}>
                ⌘K
              </span>
            </button>
          </div>

          <GlassIconButton label="Search CampusMate" onClick={() => setSearchOpen(true)}>
            <Search size={16} />
          </GlassIconButton>

          <GlassDropdown
            trigger={
              <div style={{ position: 'relative' }}>
                <GlassIconButton label="Notifications">
                  <Bell size={16} />
                </GlassIconButton>
                {unreadCount > 0 && (
                  <span
                    style={{
                      position: 'absolute',
                      top: -2,
                      right: -2,
                      minWidth: 17,
                      height: 17,
                      borderRadius: 999,
                      background: 'var(--accent)',
                      color: '#0b0916',
                      fontSize: 10,
                      fontWeight: 700,
                      display: 'grid',
                      placeItems: 'center',
                      padding: '0 4px',
                      pointerEvents: 'none',
                    }}
                  >
                    {unreadCount}
                  </span>
                )}
              </div>
            }
          >
            <div style={{ width: 290, padding: 8 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
                <span className="cm-mono-label">Notifications</span>
                {unreadCount > 0 && (
                  <button
                    type="button"
                    style={{ fontSize: 11, color: 'var(--accent)' }}
                    onClick={markAllNotificationsRead}
                  >
                    Mark all read
                  </button>
                )}
              </div>
              <div style={{ display: 'grid', gap: 6 }}>
                {notifications.map((n) => (
                  <button
                    key={n.id}
                    type="button"
                    onClick={() => {
                      markNotificationRead(n.id);
                      navigate(`/modules/${n.moduleSlug}`);
                    }}
                    style={{
                      textAlign: 'left',
                      padding: '9px 10px',
                      borderRadius: 10,
                      background: n.read ? 'transparent' : 'rgba(255,255,255,0.05)',
                      border: '1px solid rgba(255,255,255,0.07)',
                    }}
                  >
                    <div style={{ fontSize: 12, fontWeight: 600, color: 'var(--cm-pearl)' }}>{n.title}</div>
                    <div style={{ fontSize: 11, color: 'var(--cm-muted)', marginTop: 2 }}>{n.detail}</div>
                    <div style={{ fontSize: 10, color: '#7d7796', marginTop: 4 }}>{n.timeLabel}</div>
                  </button>
                ))}
              </div>
            </div>
          </GlassDropdown>

          <GlassDropdown
            trigger={
              <button
                type="button"
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 9,
                  padding: '4px 10px 4px 4px',
                  borderRadius: 999,
                  border: '1px solid var(--glass-border)',
                  background: 'rgba(255,255,255,0.04)',
                }}
                aria-label="Student profile menu"
              >
                <GlassAvatar initials={profile.avatarInitials} color={profile.avatarHue} size={30} />
                <span style={{ fontSize: 12, fontWeight: 500 }} className="cm-hide-sm">
                  {isAuthenticatedDemo ? profile.name.split(' ')[0] : 'Guest'}
                </span>
              </button>
            }
          >
            <div style={{ padding: 6, display: 'grid', gap: 4, minWidth: 210 }}>
              <div style={{ padding: '6px 10px', borderBottom: '1px solid rgba(255,255,255,0.08)', marginBottom: 4 }}>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{profile.name}</div>
                <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>
                  {profile.rollNumber} · Demo Session
                </div>
              </div>
              <button
                type="button"
                className="cm-btn cm-btn--ghost cm-btn--sm"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => navigate('/profile')}
              >
                <User size={14} /> Student Profile
              </button>
              <button
                type="button"
                className="cm-btn cm-btn--ghost cm-btn--sm"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => navigate('/admin')}
              >
                <Shield size={14} /> Admin Workspace
              </button>
              <button
                type="button"
                className="cm-btn cm-btn--ghost cm-btn--sm"
                style={{ justifyContent: 'flex-start' }}
                onClick={() => navigate('/login')}
              >
                <LogIn size={14} /> {isAuthenticatedDemo ? 'Switch / Auth Demo' : 'Sign In'}
              </button>
            </div>
          </GlassDropdown>
        </div>
      </header>

      <nav className="cm-module-strip" aria-label="CampusMate Modules">
        {modules.map((m) => {
          const active = location.pathname === `/modules/${m.slug}`;
          return (
            <Link
              key={m.id}
              to={`/modules/${m.slug}`}
              className={`cm-strip-link ${active ? 'cm-strip-link--active' : ''}`}
              style={active ? ({ '--accent': m.color } as CSSProperties) : undefined}
            >
              <m.icon size={14} style={{ color: active ? m.color : undefined }} />
              <span>{m.name}</span>
            </Link>
          );
        })}
      </nav>

      <main id="module-main" className="cm-shell-main" tabIndex={-1}>
        <nav className="cm-breadcrumbs" aria-label="Breadcrumb">
          <Link to="/" onClick={() => setSection(1)}>
            Spatial Explorer
          </Link>
          <ChevronRight size={13} />
          <span style={{ color: 'var(--cm-pearl)' }}>{breadcrumbLabel}</span>
        </nav>

        {children}
      </main>

      <GlassDrawer
        open={mobileNavOpen}
        onClose={() => setMobileNavOpen(false)}
        title="CampusMate Navigation"
        subtitle="11 Spatial Modules & Workspace"
      >
        <div style={{ display: 'grid', gap: 18 }}>
          <div style={{ display: 'grid', gap: 6 }}>
            <div className="cm-mono-label" style={{ marginBottom: 4 }}>Modules</div>
            {modules.map((m) => {
              const active = location.pathname === `/modules/${m.slug}`;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    navigate(`/modules/${m.slug}`);
                    setMobileNavOpen(false);
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 12,
                    padding: '10px 12px',
                    borderRadius: 10,
                    textAlign: 'left',
                    background: active ? 'rgba(255,255,255,0.08)' : 'rgba(255,255,255,0.025)',
                    border: '1px solid rgba(255,255,255,0.08)',
                  }}
                >
                  <m.icon size={17} style={{ color: m.color }} />
                  <span style={{ flex: 1, fontSize: 13 }}>{m.name}</span>
                  <span style={{ fontSize: 11, color: 'var(--cm-muted)' }}>{m.id}</span>
                </button>
              );
            })}
          </div>

          <div style={{ display: 'grid', gap: 8, borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 14 }}>
            <div className="cm-mono-label">Workspace & Settings</div>
            <GlassButton variant="default" onClick={() => { navigate('/profile'); setMobileNavOpen(false); }} iconLeft={<User size={15} />}>
              Student Profile
            </GlassButton>
            <GlassButton variant="default" onClick={() => { navigate('/admin'); setMobileNavOpen(false); }} iconLeft={<Shield size={15} />}>
              Admin Console
            </GlassButton>
            <GlassButton variant="default" onClick={() => { navigate('/login'); setMobileNavOpen(false); }} iconLeft={<LogIn size={15} />}>
              Authentication Demo
            </GlassButton>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginTop: 8 }}>
              <span style={{ fontSize: 12, color: 'var(--cm-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <SlidersHorizontal size={13} /> 3D Graphics:
              </span>
              <div style={{ display: 'flex', gap: 6 }}>
                {(['high', 'balanced', 'low'] as const).map((q) => (
                  <button
                    key={q}
                    type="button"
                    onClick={() => setQuality(q)}
                    className={`cm-badge ${quality === q ? 'cm-badge--accent' : ''}`}
                    style={{ textTransform: 'capitalize' }}
                  >
                    {q}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </GlassDrawer>

      <GlassModal
        open={searchOpen}
        onClose={() => setSearchOpen(false)}
        title="Search CampusMate"
        subtitle="Modules · Locations · Events · Mentors · Canteen"
      >
        <div style={{ display: 'grid', gap: 16 }}>
          <GlassSearch
            value={globalQuery}
            onChange={setGlobalQuery}
            placeholder="Type e.g. Python Lab, Calculator, Mentor, Dosa..."
            ariaLabel="Global campus search"
          />
          <div style={{ display: 'grid', gap: 8, maxHeight: 360, overflowY: 'auto' }} data-scroll>
            {searchResults.length === 0 ? (
              <div style={{ padding: 24, textAlign: 'center', color: 'var(--cm-muted)', fontSize: 13 }}>
                No matching campus records found for “{globalQuery}”.
              </div>
            ) : (
              searchResults.map((entry) => (
                <button
                  key={entry.id}
                  type="button"
                  onClick={() => {
                    navigate(entry.route);
                    setSearchOpen(false);
                    setGlobalQuery('');
                  }}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'space-between',
                    gap: 12,
                    padding: '11px 14px',
                    borderRadius: 12,
                    border: '1px solid rgba(255,255,255,0.08)',
                    background: 'rgba(255,255,255,0.03)',
                    textAlign: 'left',
                  }}
                >
                  <span style={{ fontSize: 13, color: 'var(--cm-pearl)' }}>{entry.label}</span>
                  <span className="cm-badge">{entry.category}</span>
                </button>
              ))
            )}
          </div>
        </div>
      </GlassModal>
    </div>
  );
}
