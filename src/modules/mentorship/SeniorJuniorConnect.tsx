import { useMemo, useState } from 'react';
import {
  CheckCircle2,
  Clock,
  Send,
  Sparkles,
  UserCheck,
  XCircle,
} from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  EmptyState,
  GlassAvatar,
  GlassButton,
  GlassCard,
  GlassInput,
  GlassModal,
  GlassNotification,
  GlassPanel,
  GlassSearch,
  GlassSelect,
  GlassTabs,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { Mentor } from '../../types/campus';

export default function SeniorJuniorConnect() {
  const mentors = useCampusStore((s) => s.mentors);
  const requests = useCampusStore((s) => s.mentorshipRequests);
  const sendRequest = useCampusStore((s) => s.sendMentorshipRequest);
  const updateRequestStatus = useCampusStore((s) => s.updateMentorshipRequestStatus);

  const [tab, setTab] = useState<'discover' | 'requests' | 'active'>('discover');
  const [query, setQuery] = useState('');
  const [department, setDepartment] = useState('All');
  const [skillFilter, setSkillFilter] = useState('All');

  const [detailMentor, setDetailMentor] = useState<Mentor | null>(null);
  const [requestMentor, setRequestMentor] = useState<Mentor | null>(null);
  const [topic, setTopic] = useState('');
  const [slot, setSlot] = useState('Fri · 03:30 PM');
  const [message, setMessage] = useState('');
  const [formError, setFormError] = useState('');

  const featuredMentor = mentors.find((m) => m.featured) ?? mentors[0];

  const departments = useMemo(
    () => ['All', ...Array.from(new Set(mentors.map((m) => m.department)))],
    [mentors],
  );
  const allSkills = useMemo(
    () => ['All', ...Array.from(new Set(mentors.flatMap((m) => m.skills)))],
    [mentors],
  );

  const filteredMentors = useMemo(() => {
    return mentors.filter((m) => {
      if (department !== 'All' && m.department !== department) return false;
      if (skillFilter !== 'All' && !m.skills.includes(skillFilter)) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        m.name.toLowerCase().includes(q) ||
        m.roleTitle.toLowerCase().includes(q) ||
        m.skills.some((s) => s.toLowerCase().includes(q))
      );
    });
  }, [mentors, department, skillFilter, query]);

  const outgoing = requests.filter((r) => r.direction === 'outgoing');
  const incoming = requests.filter((r) => r.direction === 'incoming');
  const activeMentorships = requests.filter((r) => r.status === 'Scheduled' || r.status === 'Accepted');

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!requestMentor) return;
    if (topic.trim().length < 4 || message.trim().length < 10) {
      setFormError('Please provide a brief mentorship topic and message (at least 10 characters).');
      return;
    }
    setFormError('');
    sendRequest(requestMentor.id, topic.trim(), slot.trim() || requestMentor.officeHours, message.trim());
    setTopic('');
    setMessage('');
    setRequestMentor(null);
    setTab('requests');
  };

  const availabilityBadge = (status: Mentor['availability']) => {
    if (status === 'Available') return 'cm-badge--success';
    if (status === 'Limited') return 'cm-badge--warning';
    return 'cm-badge--danger';
  };

  return (
    <ModuleShell accentColor="#d4acff">
      <ModuleHeader
        eyebrow="SENIOR-JUNIOR CONNECT · MENTORSHIP"
        moduleNumber="04"
        signature
        title="Guidance across batches."
        subtitle="Connect with senior students who have navigated your courses, lab projects, and internships. Match scores are placeholder values until Phase 3 matching."
        actions={
          <GlassTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'discover', label: 'Discover Mentors', badge: mentors.length },
              { value: 'requests', label: 'Requests', badge: requests.length },
              { value: 'active', label: 'Active Mentorships', badge: activeMentorships.length },
            ]}
          />
        }
      />

      {tab === 'discover' && (
        <>
          {/* Featured Mentor Spotlight */}
          <GlassCard accentColor="#d4acff" style={{ padding: 24 }}>
            <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', justifyContent: 'space-between', gap: 20 }}>
              <div style={{ display: 'flex', gap: 18, alignItems: 'center', maxWidth: 680 }}>
                <GlassAvatar initials={featuredMentor.avatarInitials} color={featuredMentor.avatarColor} size={64} />
                <div>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 6 }}>
                    <span className="cm-badge cm-badge--accent">
                      <Sparkles size={11} /> Featured Mentor
                    </span>
                    <span className={`cm-badge ${availabilityBadge(featuredMentor.availability)}`}>
                      {featuredMentor.availability}
                    </span>
                    <span className="cm-badge">{featuredMentor.matchScore}% Match (Demo)</span>
                  </div>
                  <h2 style={{ margin: '0 0 4px', fontSize: 22, fontWeight: 500 }}>{featuredMentor.name}</h2>
                  <div style={{ fontSize: 13, color: '#cabee6', marginBottom: 6 }}>
                    {featuredMentor.roleTitle} · {featuredMentor.department} (Year {featuredMentor.year})
                  </div>
                  <p style={{ margin: 0, fontSize: 13, color: 'var(--cm-muted)', lineHeight: 1.55 }}>{featuredMentor.bio}</p>
                </div>
              </div>
              <div style={{ display: 'flex', gap: 10 }}>
                <GlassButton variant="default" onClick={() => setDetailMentor(featuredMentor)}>
                  View Profile
                </GlassButton>
                <GlassButton
                  variant="primary"
                  onClick={() => setRequestMentor(featuredMentor)}
                  iconLeft={<Send size={14} />}
                >
                  Request Mentorship
                </GlassButton>
              </div>
            </div>
          </GlassCard>

          {/* Filters */}
          <GlassPanel padding={16}>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: 12, alignItems: 'end' }}>
              <GlassSearch
                value={query}
                onChange={setQuery}
                placeholder="Search mentors by name, role, skill..."
                ariaLabel="Search mentors"
              />
              <GlassSelect
                label="Department"
                value={department}
                onChange={(e) => setDepartment(e.target.value)}
                options={departments.map((d) => ({ value: d, label: d }))}
              />
              <GlassSelect
                label="Expertise"
                value={skillFilter}
                onChange={(e) => setSkillFilter(e.target.value)}
                options={allSkills.map((s) => ({ value: s, label: s }))}
              />
            </div>
          </GlassPanel>

          {filteredMentors.length === 0 ? (
            <EmptyState
              title="No mentors match these filters"
              description="Broaden your department or expertise selection to discover more senior mentors."
            />
          ) : (
            <div className="cm-grid-3">
              {filteredMentors.map((mentor) => (
                <GlassCard
                  key={mentor.id}
                  accentColor={mentor.avatarColor}
                  tilt
                  style={{ display: 'flex', flexDirection: 'column', gap: 14 }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
                    <div style={{ display: 'flex', gap: 12, alignItems: 'center' }}>
                      <GlassAvatar initials={mentor.avatarInitials} color={mentor.avatarColor} size={46} />
                      <div>
                        <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{mentor.name}</h3>
                        <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>
                          {mentor.department.split('&')[0].trim()} · Year {mentor.year}
                        </div>
                      </div>
                    </div>
                    <span className="cm-badge cm-badge--accent">{mentor.matchScore}% Match</span>
                  </div>

                  <div style={{ fontSize: 13, color: '#ddd6f2', fontWeight: 500 }}>{mentor.roleTitle}</div>
                  <p style={{ margin: 0, fontSize: 12.5, color: 'var(--cm-muted)', lineHeight: 1.55, flex: 1 }}>
                    {mentor.bio}
                  </p>

                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                    {mentor.skills.map((skill) => (
                      <span key={skill} className="cm-badge">
                        {skill}
                      </span>
                    ))}
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, paddingTop: 6, borderTop: '1px solid rgba(255,255,255,0.07)' }}>
                    <span className={`cm-badge ${availabilityBadge(mentor.availability)}`}>{mentor.availability}</span>
                    <span style={{ color: 'var(--cm-muted)', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
                      <Clock size={12} /> {mentor.officeHours}
                    </span>
                  </div>

                  <div style={{ display: 'flex', gap: 8 }}>
                    <GlassButton size="sm" variant="default" style={{ flex: 1 }} onClick={() => setDetailMentor(mentor)}>
                      Profile
                    </GlassButton>
                    <GlassButton size="sm" variant="primary" style={{ flex: 1 }} onClick={() => setRequestMentor(mentor)}>
                      Request Mentorship
                    </GlassButton>
                  </div>
                </GlassCard>
              ))}
            </div>
          )}
        </>
      )}

      {tab === 'requests' && (
        <div className="cm-grid-2">
          <GlassPanel style={{ display: 'grid', gap: 14 }}>
            <div>
              <span className="cm-mono-label">OUTGOING REQUESTS</span>
              <h2 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 500 }}>Sent to Senior Mentors</h2>
            </div>
            {outgoing.map((req) => {
              const mentor = mentors.find((m) => m.id === req.mentorId);
              return (
                <GlassCard key={req.id} style={{ padding: 16, display: 'grid', gap: 8 }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{mentor?.name ?? 'Mentor'}</div>
                    <span className={`cm-badge ${req.status === 'Scheduled' ? 'cm-badge--success' : 'cm-badge--warning'}`}>
                      {req.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: '#dfd9f2' }}>{req.topic}</div>
                  <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{req.message}</div>
                  <div style={{ fontSize: 11, color: '#8e88a6' }}>
                    Preferred: {req.preferredSlot} · {req.createdAt}
                  </div>
                </GlassCard>
              );
            })}
          </GlassPanel>

          <GlassPanel style={{ display: 'grid', gap: 14 }}>
            <div>
              <span className="cm-mono-label">INCOMING REQUESTS</span>
              <h2 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 500 }}>From Junior Students</h2>
            </div>
            {incoming.map((req) => (
              <GlassCard key={req.id} style={{ padding: 16, display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', gap: 10 }}>
                  <div>
                    <div style={{ fontSize: 14, fontWeight: 600 }}>{req.studentName}</div>
                    <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>{req.studentDept}</div>
                  </div>
                  <span className={`cm-badge ${req.status === 'Accepted' ? 'cm-badge--success' : ''}`}>{req.status}</span>
                </div>
                <div style={{ fontSize: 13, color: '#dfd9f2' }}>{req.topic}</div>
                <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{req.message}</div>
                {req.status === 'Pending' && (
                  <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                    <GlassButton
                      size="sm"
                      variant="accent"
                      onClick={() => updateRequestStatus(req.id, 'Accepted')}
                      iconLeft={<CheckCircle2 size={14} />}
                    >
                      Accept (Demo)
                    </GlassButton>
                    <GlassButton
                      size="sm"
                      variant="ghost"
                      onClick={() => updateRequestStatus(req.id, 'Declined')}
                      iconLeft={<XCircle size={14} />}
                    >
                      Decline
                    </GlassButton>
                  </div>
                )}
              </GlassCard>
            ))}
          </GlassPanel>
        </div>
      )}

      {tab === 'active' && (
        <div className="cm-grid-2">
          {activeMentorships.length === 0 ? (
            <EmptyState
              title="No active mentorships yet"
              description="Accept an incoming peer request or send a request to a senior mentor."
            />
          ) : (
            activeMentorships.map((req) => {
              const mentor = mentors.find((m) => m.id === req.mentorId);
              return (
                <GlassCard key={req.id} accentColor="#d4acff" style={{ display: 'grid', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                    <GlassAvatar
                      initials={mentor?.avatarInitials ?? 'CM'}
                      color={mentor?.avatarColor ?? '#d4acff'}
                      size={44}
                    />
                    <div style={{ flex: 1 }}>
                      <div style={{ fontSize: 16, fontWeight: 600 }}>{mentor?.name ?? req.studentName}</div>
                      <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{req.topic}</div>
                    </div>
                    <span className="cm-badge cm-badge--success">
                      <UserCheck size={12} /> {req.status}
                    </span>
                  </div>
                  <div style={{ fontSize: 13, color: '#d0cae4' }}>{req.message}</div>
                  <div style={{ fontSize: 12, color: 'var(--accent)' }}>Session slot: {req.preferredSlot}</div>
                </GlassCard>
              );
            })
          )}
        </div>
      )}

      {/* Mentor Details Modal */}
      <GlassModal
        open={Boolean(detailMentor)}
        onClose={() => setDetailMentor(null)}
        title={detailMentor?.name ?? ''}
        subtitle={detailMentor ? `${detailMentor.department} · Year ${detailMentor.year}` : ''}
      >
        {detailMentor && (
          <div style={{ display: 'grid', gap: 16 }}>
            <p style={{ margin: 0, fontSize: 14, color: '#dcd6ef', lineHeight: 1.65 }}>{detailMentor.bio}</p>
            <div className="cm-grid-2" style={{ gap: 10 }}>
              <GlassPanel padding={12} variant="subtle">
                <div className="cm-mono-label">Office Hours</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{detailMentor.officeHours}</div>
              </GlassPanel>
              <GlassPanel padding={12} variant="subtle">
                <div className="cm-mono-label">Sessions Hosted</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{detailMentor.sessionsHosted} student check-ins</div>
              </GlassPanel>
            </div>
            <div>
              <div className="cm-mono-label" style={{ marginBottom: 8 }}>Guidance Focus Areas</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
                {detailMentor.focusAreas.map((f) => (
                  <span key={f} className="cm-badge cm-badge--accent">
                    {f}
                  </span>
                ))}
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
              <GlassButton
                variant="primary"
                onClick={() => {
                  const target = detailMentor;
                  setDetailMentor(null);
                  setRequestMentor(target);
                }}
              >
                Request Mentorship
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>

      {/* Request Mentorship Modal */}
      <GlassModal
        open={Boolean(requestMentor)}
        onClose={() => setRequestMentor(null)}
        title={`Request Mentorship · ${requestMentor?.name ?? ''}`}
        subtitle="Demo mentorship request (stored locally for Phase 2)"
      >
        <form onSubmit={handleSubmitRequest} style={{ display: 'grid', gap: 14 }}>
          <GlassNotification
            tone="info"
            title="Local Demo Request"
            description="Automated mentor matching and email alerts will connect in Phase 3 & 4."
          />
          <GlassInput
            label="Mentorship Topic"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="e.g. Data Structures prep or Systems elective guidance"
            required
          />
          <GlassInput
            label="Preferred Time Slot"
            value={slot}
            onChange={(e) => setSlot(e.target.value)}
            placeholder="e.g. Fri · 03:30 PM"
          />
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="mentor-msg">
              Introduction & Goal
            </label>
            <textarea
              id="mentor-msg"
              className="cm-textarea"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Share your academic context and what you hope to learn..."
            />
          </div>
          {formError && <div className="cm-field-error">{formError}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GlassButton type="button" variant="ghost" onClick={() => setRequestMentor(null)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary" iconLeft={<Send size={14} />}>
              Send Request (Demo)
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </ModuleShell>
  );
}
