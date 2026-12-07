import { useMemo, useState } from 'react';
import {
  Bookmark,
  Calendar,
  CheckCircle2,
  Clock,
  MapPin,
  Sparkles,
  Users,
} from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  GlassIconButton,
  GlassModal,
  GlassNotification,
  GlassPanel,
  GlassProgress,
  GlassSearch,
  GlassTabs,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { Event, EventCategory } from '../../types/campus';

const EVENT_CATEGORIES: Array<'All' | EventCategory> = [
  'All',
  'Technical',
  'Cultural',
  'Sports',
  'Workshops',
  'Hackathons',
  'Club activities',
];

export default function EventRadar() {
  const events = useCampusStore((s) => s.events);
  const savedIds = useCampusStore((s) => s.savedEventIds);
  const registrations = useCampusStore((s) => s.eventRegistrations);
  const toggleSave = useCampusStore((s) => s.toggleSaveEvent);
  const registerForEvent = useCampusStore((s) => s.registerForEvent);

  const [viewTab, setViewTab] = useState<'feed' | 'calendar' | 'saved' | 'registered'>('feed');
  const [category, setCategory] = useState<'All' | EventCategory>('All');
  const [query, setQuery] = useState('');
  const [selectedEvent, setSelectedEvent] = useState<Event | null>(null);

  const featured = events.find((e) => e.featured) ?? events[0];
  const registeredIds = useMemo(() => new Set(registrations.map((r) => r.eventId)), [registrations]);

  const filteredEvents = useMemo(() => {
    return events.filter((ev) => {
      if (viewTab === 'saved' && !savedIds.includes(ev.id)) return false;
      if (viewTab === 'registered' && !registeredIds.has(ev.id)) return false;
      if (category !== 'All' && ev.category !== category) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        ev.title.toLowerCase().includes(q) ||
        ev.venue.toLowerCase().includes(q) ||
        ev.organizer.toLowerCase().includes(q) ||
        ev.summary.toLowerCase().includes(q)
      );
    });
  }, [events, viewTab, savedIds, registeredIds, category, query]);

  const calendarDays = useMemo(() => {
    const grouped = new Map<string, Event[]>();
    for (const ev of filteredEvents) {
      const list = grouped.get(ev.dateLabel) ?? [];
      list.push(ev);
      grouped.set(ev.dateLabel, list);
    }
    return Array.from(grouped.entries());
  }, [filteredEvents]);

  return (
    <ModuleShell accentColor="#ffa979">
      <ModuleHeader
        eyebrow="EVENT RADAR · CAMPUS DISCOVERY"
        moduleNumber="03"
        title="Be where campus happens."
        subtitle="Explore upcoming workshops, hackathons, acoustic nights, and inter-department tournaments."
        badge={<span className="cm-badge">Demo Registrations Only</span>}
      />

      {/* Featured Upcoming Event */}
      <GlassCard
        accentColor="#ffa979"
        style={{
          padding: 26,
          background: `${featured.coverGradient}, rgba(23, 21, 43, 0.78)`,
        }}
      >
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 20 }}>
          <div style={{ maxWidth: 660 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 10 }}>
              <span className="cm-badge cm-badge--accent">
                <Sparkles size={11} /> Featured Event
              </span>
              <span className="cm-badge">{featured.category}</span>
            </div>
            <h2 style={{ margin: '0 0 8px', fontSize: 28, fontWeight: 500, letterSpacing: '-0.03em' }}>
              {featured.title}
            </h2>
            <p style={{ margin: '0 0 16px', fontSize: 14, color: '#dcd5ee', lineHeight: 1.6 }}>
              {featured.summary}
            </p>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 16, fontSize: 13, color: '#e9e4f5' }}>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Calendar size={14} style={{ color: '#ffa979' }} /> {featured.dateLabel} · {featured.timeLabel}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <MapPin size={14} style={{ color: '#85CAFF' }} /> {featured.venue}
              </span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Users size={14} /> {featured.registeredCount}/{featured.capacity} seats (demo)
              </span>
            </div>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'space-between', alignItems: 'flex-end', gap: 12 }}>
            <GlassIconButton
              label={savedIds.includes(featured.id) ? 'Unsave featured event' : 'Save featured event'}
              onClick={() => toggleSave(featured.id)}
            >
              <Bookmark
                size={16}
                fill={savedIds.includes(featured.id) ? '#ffa979' : 'none'}
                color={savedIds.includes(featured.id) ? '#ffa979' : 'currentColor'}
              />
            </GlassIconButton>
            <div style={{ display: 'flex', gap: 10 }}>
              <GlassButton variant="default" onClick={() => setSelectedEvent(featured)}>
                View Details
              </GlassButton>
              <GlassButton
                variant={registeredIds.has(featured.id) ? 'accent' : 'primary'}
                onClick={() => registerForEvent(featured.id)}
                iconLeft={registeredIds.has(featured.id) ? <CheckCircle2 size={15} /> : undefined}
              >
                {registeredIds.has(featured.id) ? 'Registered (Demo)' : 'Register Seat'}
              </GlassButton>
            </div>
          </div>
        </div>
      </GlassCard>

      {/* Filter Toolbar */}
      <GlassPanel padding={16} style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
          <GlassTabs
            value={viewTab}
            onChange={setViewTab}
            tabs={[
              { value: 'feed', label: 'Discovery Feed', badge: events.length },
              { value: 'calendar', label: 'Calendar View' },
              { value: 'saved', label: 'Saved', badge: savedIds.length },
              { value: 'registered', label: 'Registered', badge: registrations.length },
            ]}
          />
          <div style={{ flex: '1 1 260px', maxWidth: 360 }}>
            <GlassSearch
              value={query}
              onChange={setQuery}
              placeholder="Search events, clubs, venues..."
              ariaLabel="Search events"
            />
          </div>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {EVENT_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cm-badge ${category === cat ? 'cm-badge--accent' : ''}`}
              style={{ cursor: 'pointer', padding: '5px 12px' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </GlassPanel>

      {/* Content View */}
      {filteredEvents.length === 0 ? (
        <EmptyState
          title="No matching events"
          description="Try clearing your category filter or search phrase to view upcoming campus sessions."
          action={
            <GlassButton
              size="sm"
              onClick={() => {
                setCategory('All');
                setQuery('');
                setViewTab('feed');
              }}
            >
              Reset filters
            </GlassButton>
          }
        />
      ) : viewTab === 'calendar' ? (
        <div style={{ display: 'grid', gap: 16 }}>
          {calendarDays.map(([dateLabel, dayEvents]) => (
            <GlassPanel key={dateLabel} style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <Calendar size={16} style={{ color: '#ffa979' }} />
                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 500 }}>{dateLabel}</h3>
                <span className="cm-badge">{dayEvents.length} event(s)</span>
              </div>
              <div className="cm-grid-2">
                {dayEvents.map((ev) => (
                  <GlassCard key={ev.id} accentColor="#ffa979" interactive onClick={() => setSelectedEvent(ev)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
                      <span className="cm-badge">{ev.category}</span>
                      <span style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{ev.timeLabel}</span>
                    </div>
                    <div style={{ fontSize: 16, fontWeight: 500, marginBottom: 4 }}>{ev.title}</div>
                    <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{ev.venue} · {ev.organizer}</div>
                  </GlassCard>
                ))}
              </div>
            </GlassPanel>
          ))}
        </div>
      ) : (
        <div className="cm-grid-3">
          {filteredEvents.map((ev) => {
            const isSaved = savedIds.includes(ev.id);
            const isReg = registeredIds.has(ev.id);
            return (
              <GlassCard
                key={ev.id}
                accentColor="#ffa979"
                tilt
                style={{ display: 'flex', flexDirection: 'column', gap: 14, padding: 0 }}
              >
                <div
                  style={{
                    height: 112,
                    padding: 16,
                    background: ev.coverGradient,
                    borderBottom: '1px solid rgba(255,255,255,0.08)',
                    display: 'flex',
                    flexDirection: 'column',
                    justifyContent: 'space-between',
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <span className="cm-badge">{ev.category}</span>
                    <GlassIconButton
                      size="sm"
                      label={isSaved ? 'Unsave event' : 'Save event'}
                      onClick={() => toggleSave(ev.id)}
                    >
                      <Bookmark size={14} fill={isSaved ? '#ffa979' : 'none'} color={isSaved ? '#ffa979' : 'currentColor'} />
                    </GlassIconButton>
                  </div>
                  <div style={{ fontSize: 12, color: '#f3eefb', fontWeight: 600 }}>{ev.dateLabel}</div>
                </div>

                <div style={{ padding: '0 18px 18px', display: 'flex', flexDirection: 'column', gap: 10, flex: 1 }}>
                  <h3 style={{ margin: 0, fontSize: 17, fontWeight: 500, lineHeight: 1.3 }}>{ev.title}</h3>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--cm-muted)', lineHeight: 1.55, flex: 1 }}>
                    {ev.summary}
                  </p>
                  <div style={{ display: 'grid', gap: 4, fontSize: 12, color: '#cfc9e3' }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <Clock size={13} style={{ color: '#ffa979' }} /> {ev.timeLabel}
                    </span>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                      <MapPin size={13} style={{ color: '#85CAFF' }} /> {ev.venue}
                    </span>
                  </div>
                  <GlassProgress value={ev.registeredCount} max={ev.capacity} label={`${ev.registeredCount}/${ev.capacity} demo seats`} />
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <GlassButton size="sm" variant="default" style={{ flex: 1 }} onClick={() => setSelectedEvent(ev)}>
                      Details
                    </GlassButton>
                    <GlassButton
                      size="sm"
                      variant={isReg ? 'accent' : 'primary'}
                      style={{ flex: 1 }}
                      onClick={() => registerForEvent(ev.id)}
                    >
                      {isReg ? 'Registered' : 'Register'}
                    </GlassButton>
                  </div>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Event Details & Demo Registration Modal */}
      <GlassModal
        open={Boolean(selectedEvent)}
        onClose={() => setSelectedEvent(null)}
        title={selectedEvent?.title ?? ''}
        subtitle={selectedEvent ? `${selectedEvent.category} · ${selectedEvent.organizer}` : ''}
      >
        {selectedEvent && (
          <div style={{ display: 'grid', gap: 16 }}>
            <GlassNotification
              tone="warning"
              title="Demonstration Registration"
              description="Registrations are stored locally for Phase 2 UI demonstration and are not connected to an official college ticketing backend."
            />
            <p style={{ margin: 0, fontSize: 14, color: '#dcd7ef', lineHeight: 1.65 }}>
              {selectedEvent.summary}
            </p>
            <div className="cm-grid-2" style={{ gap: 10 }}>
              <GlassPanel padding={12} variant="subtle">
                <div className="cm-mono-label">When</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{selectedEvent.dateLabel} · {selectedEvent.timeLabel}</div>
              </GlassPanel>
              <GlassPanel padding={12} variant="subtle">
                <div className="cm-mono-label">Where</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{selectedEvent.venue}</div>
              </GlassPanel>
            </div>
            <div>
              <div className="cm-mono-label" style={{ marginBottom: 8 }}>Highlights</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {selectedEvent.highlights.map((h) => (
                  <span key={h} className="cm-badge cm-badge--accent">
                    {h}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10, paddingTop: 8 }}>
              <GlassButton variant="default" onClick={() => toggleSave(selectedEvent.id)}>
                {savedIds.includes(selectedEvent.id) ? 'Saved' : 'Save Event'}
              </GlassButton>
              <GlassButton
                variant="primary"
                onClick={() => registerForEvent(selectedEvent.id)}
                disabled={registeredIds.has(selectedEvent.id)}
              >
                {registeredIds.has(selectedEvent.id) ? 'Registered (Demo)' : 'Confirm Demo Registration'}
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>
    </ModuleShell>
  );
}
