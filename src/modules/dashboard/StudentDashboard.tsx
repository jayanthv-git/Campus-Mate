import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router';
import {
  ArrowUpRight,
  BellRing,
  Calendar,
  Check,
  Clock,
  MapPin,
  Plus,
  Sparkles,
  Trash2,
  UserCheck,
} from 'lucide-react';
import { modules } from '../../config/modules';
import { useCampusStore } from '../../stores/campusStore';
import {
  GlassAvatar,
  GlassButton,
  GlassCard,
  GlassInput,
  GlassPanel,
  GlassProgress,
  GlassTabs,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { TimetableEntry } from '../../types/campus';

const DAYS: TimetableEntry['day'][] = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri'];

export default function StudentDashboard() {
  const navigate = useNavigate();
  const profile = useCampusStore((s) => s.profile);
  const timetable = useCampusStore((s) => s.timetable);
  const announcements = useCampusStore((s) => s.announcements);
  const reminders = useCampusStore((s) => s.reminders);
  const addReminder = useCampusStore((s) => s.addReminder);
  const toggleReminder = useCampusStore((s) => s.toggleReminder);
  const removeReminder = useCampusStore((s) => s.removeReminder);
  const events = useCampusStore((s) => s.events);
  const mentors = useCampusStore((s) => s.mentors);

  const [selectedDay, setSelectedDay] = useState<TimetableEntry['day']>('Mon');
  const [newReminder, setNewReminder] = useState('');
  const [newDue, setNewDue] = useState('Tomorrow · 04:00 PM');
  const [reminderError, setReminderError] = useState('');

  const todayLabel = new Intl.DateTimeFormat('en-IN', {
    weekday: 'long',
    month: 'long',
    day: 'numeric',
    year: 'numeric',
  }).format(new Date());

  const daySchedule = useMemo(
    () => timetable.filter((t) => t.day === selectedDay),
    [timetable, selectedDay],
  );

  const nextClass = timetable.find((t) => t.courseName.includes('Python Lab')) ?? timetable[0];
  const recommendedMentor = mentors.find((m) => m.id === profile.mentorId) ?? mentors[0];
  const completedReminders = reminders.filter((r) => r.completed).length;

  const handleAddReminder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newReminder.trim()) {
      setReminderError('Enter a reminder title before adding.');
      return;
    }
    setReminderError('');
    addReminder(newReminder.trim(), newDue.trim() || 'Upcoming');
    setNewReminder('');
  };

  const quickModules = modules.filter((m) =>
    ['campus-navigator', 'event-radar', 'senior-junior-connect', 'skillswap', 'ai-campus-assistant', 'smart-canteen-queue'].includes(
      m.slug,
    ),
  );

  return (
    <ModuleShell accentColor="#b4a0ff">
      <ModuleHeader
        eyebrow="STUDENT DASHBOARD · DEMO WORKSPACE"
        moduleNumber="01"
        title={`Good day, ${profile.name.split(' ')[0]}.`}
        subtitle={`${todayLabel} · ${profile.department} (Semester ${profile.semester})`}
        badge={<span className="cm-badge cm-badge--success">Mentor Match Available</span>}
        actions={
          <>
            <GlassButton
              variant="default"
              size="sm"
              onClick={() => navigate('/modules/campus-navigator')}
              iconLeft={<MapPin size={14} />}
            >
              Locate Room 204
            </GlassButton>
            <GlassButton
              variant="accent"
              size="sm"
              onClick={() => navigate('/modules/ai-campus-assistant')}
              iconLeft={<Sparkles size={14} />}
            >
              Ask AI Companion
            </GlassButton>
          </>
        }
      />

      {/* Asymmetric Hero Row: Upcoming Class + Weekly Overview + Mentor Match */}
      <div className="cm-grid-aside">
        <GlassCard accentColor="#b4a0ff" tilt style={{ padding: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16 }}>
            <div>
              <span className="cm-mono-label">NEXT IN YOUR TIMETABLE</span>
              <h2 style={{ margin: '10px 0 6px', fontSize: 26, fontWeight: 500, letterSpacing: '-0.03em' }}>
                {nextClass.courseName}
              </h2>
              <p style={{ margin: 0, fontSize: 13, color: '#c4bedb' }}>
                {nextClass.courseCode} · {nextClass.instructor}
              </p>
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'flex-end', gap: 8 }}>
              <span className="cm-badge cm-badge--accent">{nextClass.type}</span>
              <span style={{ fontSize: 13, color: 'var(--cm-pearl)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                <Clock size={14} style={{ color: 'var(--accent)' }} /> {nextClass.startTime} – {nextClass.endTime}
              </span>
            </div>
          </div>

          <div
            style={{
              marginTop: 20,
              paddingTop: 16,
              borderTop: '1px solid rgba(255,255,255,0.08)',
              display: 'flex',
              flexWrap: 'wrap',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
            }}
          >
            <span style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: 13, color: '#dcd7f0' }}>
              <MapPin size={15} style={{ color: '#85CAFF' }} /> {nextClass.location}
            </span>
            <GlassButton
              size="sm"
              variant="primary"
              onClick={() => navigate('/modules/campus-navigator')}
              iconRight={<ArrowUpRight size={14} />}
            >
              Preview Walking Route
            </GlassButton>
          </div>
        </GlassCard>

        <GlassPanel variant="elevated" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="cm-mono-label">WEEKLY ACADEMIC OVERVIEW</span>
            <span className="cm-badge">Week 14 · Demo</span>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12 }}>
            <div>
              <div style={{ fontSize: 24, fontWeight: 500 }}>10</div>
              <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>Sessions / wk</div>
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 500 }}>{reminders.filter((r) => !r.completed).length}</div>
              <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>Open tasks</div>
            </div>
            <div>
              <div style={{ fontSize: 24, fontWeight: 500, color: '#6EE7B7' }}>{profile.sustainabilityPoints}</div>
              <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>Green pts</div>
            </div>
          </div>
          <GlassProgress
            value={completedReminders}
            max={Math.max(1, reminders.length)}
            label="Personal reminder completion"
            showValue
          />
          <div
            style={{
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'space-between',
              gap: 12,
              padding: '10px 12px',
              borderRadius: 12,
              background: 'rgba(212, 172, 255, 0.08)',
              border: '1px solid rgba(212, 172, 255, 0.22)',
            }}
          >
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <GlassAvatar initials={recommendedMentor.avatarInitials} color={recommendedMentor.avatarColor} size={34} />
              <div>
                <div style={{ fontSize: 12, fontWeight: 600 }}>{recommendedMentor.name}</div>
                <div style={{ fontSize: 11, color: '#cfc4e6' }}>
                  {recommendedMentor.matchScore}% mentor match · {recommendedMentor.officeHours}
                </div>
              </div>
            </div>
            <GlassButton
              size="sm"
              variant="ghost"
              onClick={() => navigate('/modules/senior-junior-connect')}
              iconRight={<UserCheck size={14} />}
            >
              Connect
            </GlassButton>
          </div>
        </GlassPanel>
      </div>

      {/* Main Content Split: Distinctive Timetable + Reminders & Announcements */}
      <div className="cm-grid-aside">
        <GlassPanel style={{ display: 'grid', gap: 18 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <span className="cm-mono-label">DAILY TIMETABLE</span>
              <h2 style={{ margin: '4px 0 0', fontSize: 20, fontWeight: 500 }}>Spatial Class Schedule</h2>
            </div>
            <GlassTabs
              value={selectedDay}
              onChange={setSelectedDay}
              tabs={DAYS.map((d) => ({
                value: d,
                label: d,
                badge: timetable.filter((t) => t.day === d).length,
              }))}
              ariaLabel="Select timetable day"
            />
          </div>

          <div style={{ display: 'grid', gap: 12 }}>
            {daySchedule.map((entry) => (
              <div
                key={entry.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '108px minmax(0, 1fr) auto',
                  gap: 16,
                  alignItems: 'center',
                  padding: '14px 16px',
                  borderRadius: 14,
                  background: 'rgba(255,255,255,0.032)',
                  border: '1px solid rgba(255,255,255,0.08)',
                }}
              >
                <div style={{ borderRight: '1px solid rgba(255,255,255,0.1)', paddingRight: 12 }}>
                  <div style={{ fontSize: 14, fontWeight: 600 }}>{entry.startTime}</div>
                  <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>to {entry.endTime}</div>
                </div>
                <div style={{ minWidth: 0 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                    <span style={{ fontSize: 15, fontWeight: 500 }}>{entry.courseName}</span>
                    <span className="cm-badge">{entry.courseCode}</span>
                  </div>
                  <div style={{ fontSize: 12, color: 'var(--cm-muted)', marginTop: 4 }}>
                    {entry.location} · {entry.instructor}
                  </div>
                </div>
                <span className={`cm-badge ${entry.type === 'Lab' || entry.type === 'Workshop' ? 'cm-badge--accent' : ''}`}>
                  {entry.type}
                </span>
              </div>
            ))}
          </div>
        </GlassPanel>

        <div style={{ display: 'grid', gap: 18 }}>
          <GlassPanel style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="cm-mono-label">PERSONAL REMINDERS</span>
                <h2 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 500 }}>Keep in Focus</h2>
              </div>
              <span className="cm-badge">{reminders.length}</span>
            </div>

            <form onSubmit={handleAddReminder} style={{ display: 'grid', gap: 8 }}>
              <GlassInput
                value={newReminder}
                onChange={(e) => {
                  setNewReminder(e.target.value);
                  if (reminderError) setReminderError('');
                }}
                placeholder="Add a reminder (e.g. Lab notebook check)"
                error={reminderError}
                aria-label="New reminder title"
              />
              <div style={{ display: 'flex', gap: 8 }}>
                <GlassInput
                  value={newDue}
                  onChange={(e) => setNewDue(e.target.value)}
                  placeholder="Due label"
                  aria-label="Reminder due time"
                />
                <GlassButton type="submit" variant="accent" iconLeft={<Plus size={14} />}>
                  Add
                </GlassButton>
              </div>
            </form>

            <div style={{ display: 'grid', gap: 8 }}>
              {reminders.map((rem) => (
                <div
                  key={rem.id}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: 10,
                    padding: '10px 12px',
                    borderRadius: 12,
                    background: 'rgba(255,255,255,0.03)',
                    border: '1px solid rgba(255,255,255,0.07)',
                    opacity: rem.completed ? 0.58 : 1,
                  }}
                >
                  <button
                    type="button"
                    onClick={() => toggleReminder(rem.id)}
                    aria-label={rem.completed ? `Mark ${rem.title} incomplete` : `Mark ${rem.title} complete`}
                    style={{
                      width: 22,
                      height: 22,
                      borderRadius: 6,
                      border: '1px solid rgba(255,255,255,0.28)',
                      background: rem.completed ? 'var(--accent)' : 'transparent',
                      color: '#080911',
                      display: 'grid',
                      placeItems: 'center',
                      flexShrink: 0,
                    }}
                  >
                    {rem.completed && <Check size={13} strokeWidth={2.5} />}
                  </button>
                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div
                      style={{
                        fontSize: 13,
                        textDecoration: rem.completed ? 'line-through' : 'none',
                      }}
                    >
                      {rem.title}
                    </div>
                    <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>{rem.dueLabel}</div>
                  </div>
                  <button
                    type="button"
                    onClick={() => removeReminder(rem.id)}
                    aria-label={`Remove ${rem.title}`}
                    style={{ color: 'var(--cm-muted)', padding: 4 }}
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              ))}
            </div>
          </GlassPanel>

          <GlassPanel style={{ display: 'grid', gap: 12 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="cm-mono-label">CAMPUS ANNOUNCEMENTS</span>
              <BellRing size={14} style={{ color: 'var(--accent)' }} />
            </div>
            {announcements.map((a) => (
              <div
                key={a.id}
                style={{
                  padding: '12px 14px',
                  borderRadius: 12,
                  background: 'rgba(255,255,255,0.025)',
                  border: '1px solid rgba(255,255,255,0.07)',
                }}
              >
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 8, marginBottom: 4 }}>
                  <span className="cm-badge">{a.category}</span>
                  <span style={{ fontSize: 11, color: 'var(--cm-muted)' }}>{a.publishedAt}</span>
                </div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{a.title}</div>
                <div style={{ fontSize: 12, color: 'var(--cm-muted)', marginTop: 4, lineHeight: 1.5 }}>{a.summary}</div>
              </div>
            ))}
          </GlassPanel>
        </div>
      </div>

      {/* Upcoming Events + Quick Access Modules */}
      <div className="cm-grid-2">
        <GlassPanel style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <div>
              <span className="cm-mono-label">UPCOMING EVENTS</span>
              <h2 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 500 }}>Happening This Week</h2>
            </div>
            <GlassButton size="sm" variant="ghost" onClick={() => navigate('/modules/event-radar')} iconRight={<ArrowUpRight size={14} />}>
              Event Radar
            </GlassButton>
          </div>
          {events.slice(0, 3).map((ev) => (
            <div
              key={ev.id}
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                gap: 12,
                padding: '11px 14px',
                borderRadius: 12,
                background: 'rgba(255,255,255,0.03)',
                border: '1px solid rgba(255,255,255,0.07)',
              }}
            >
              <div>
                <div style={{ fontSize: 13, fontWeight: 600 }}>{ev.title}</div>
                <div style={{ fontSize: 11, color: 'var(--cm-muted)', marginTop: 2, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={12} /> {ev.dateLabel} · {ev.venue}
                </div>
              </div>
              <span className="cm-badge">{ev.category}</span>
            </div>
          ))}
        </GlassPanel>

        <GlassPanel style={{ display: 'grid', gap: 14 }}>
          <div>
            <span className="cm-mono-label">QUICK-ACCESS MODULES</span>
            <h2 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 500 }}>Jump Across Campus</h2>
          </div>
          <div className="cm-grid-2" style={{ gap: 10 }}>
            {quickModules.map((m) => (
              <GlassCard
                key={m.id}
                accentColor={m.color}
                interactive
                onClick={() => navigate(`/modules/${m.slug}`)}
                style={{ padding: 14, display: 'flex', alignItems: 'center', gap: 12 }}
              >
                <span
                  style={{
                    width: 36,
                    height: 36,
                    borderRadius: 10,
                    display: 'grid',
                    placeItems: 'center',
                    background: `${m.color}1e`,
                    color: m.color,
                    flexShrink: 0,
                  }}
                >
                  <m.icon size={18} />
                </span>
                <div style={{ minWidth: 0, flex: 1 }}>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{m.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--cm-muted)', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {m.short}
                  </div>
                </div>
              </GlassCard>
            ))}
          </div>
        </GlassPanel>
      </div>
    </ModuleShell>
  );
}
