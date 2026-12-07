import { useState } from 'react';
import { Award, Calendar, CheckCircle2, Edit3, Pause, Play, Sparkles, UserCheck } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import { useNavigation } from '../../stores/navigationStore';
import { runtime, type Quality } from '../../config/scene';
import {
  GlassAvatar,
  GlassButton,
  GlassCard,
  GlassInput,
  GlassModal,
  GlassPanel,
  GlassSelect,
  GlassToggle,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';

export default function StudentProfilePage() {
  const profile = useCampusStore((s) => s.profile);
  const updateProfile = useCampusStore((s) => s.updateProfile);
  const mentors = useCampusStore((s) => s.mentors);
  const events = useCampusStore((s) => s.events);
  const registrations = useCampusStore((s) => s.eventRegistrations);
  const skillExchanges = useCampusStore((s) => s.skillExchanges);
  const completions = useCampusStore((s) => s.challengeCompletions);
  const challenges = useCampusStore((s) => s.challenges);

  const quality = useNavigation((s) => s.quality);
  const setQuality = useNavigation((s) => s.setQuality);
  const paused = useNavigation((s) => s.paused);
  const setPaused = useNavigation((s) => s.setPaused);

  const [editOpen, setEditOpen] = useState(false);
  const [name, setName] = useState(profile.name);
  const [department, setDepartment] = useState(profile.department);
  const [year, setYear] = useState(String(profile.year));
  const [bio, setBio] = useState(profile.bio);
  const [skillsText, setSkillsText] = useState(profile.skills.join(', '));
  const [interestsText, setInterestsText] = useState(profile.interests.join(', '));

  const mentor = mentors.find((m) => m.id === profile.mentorId);
  const registeredEvents = events.filter((ev) => registrations.some((r) => r.eventId === ev.id));

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim()) return;
    updateProfile({
      name: name.trim(),
      department,
      year: Number(year) || 2,
      bio: bio.trim(),
      skills: skillsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      interests: interestsText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
    });
    setEditOpen(false);
  };

  return (
    <ModuleShell accentColor="#b4a0ff">
      <ModuleHeader
        eyebrow="STUDENT PROFILE & PREFERENCES"
        title={profile.name}
        subtitle={`${profile.rollNumber} · ${profile.department} · Year ${profile.year} (Semester ${profile.semester})`}
        badge={<span className="cm-badge">Local Demo Session</span>}
        actions={
          <GlassButton variant="primary" onClick={() => setEditOpen(true)} iconLeft={<Edit3 size={14} />}>
            Edit Profile
          </GlassButton>
        }
      />

      {/* Identity Overview */}
      <div className="cm-grid-aside">
        <GlassCard accentColor="#b4a0ff" style={{ display: 'grid', gap: 18 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 18, alignItems: 'center' }}>
            <GlassAvatar initials={profile.avatarInitials} color={profile.avatarHue} size={72} />
            <div style={{ flex: 1, minWidth: 220 }}>
              <div style={{ fontSize: 13, color: 'var(--cm-muted)' }}>{profile.email}</div>
              <p style={{ margin: '8px 0 0', fontSize: 14, color: '#dcd6ef', lineHeight: 1.6 }}>{profile.bio}</p>
            </div>
          </div>

          <div className="cm-grid-2">
            <div>
              <div className="cm-mono-label" style={{ marginBottom: 8 }}>Skills</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {profile.skills.map((s) => (
                  <span key={s} className="cm-badge cm-badge--accent">
                    {s}
                  </span>
                ))}
              </div>
            </div>
            <div>
              <div className="cm-mono-label" style={{ marginBottom: 8 }}>Interests</div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {profile.interests.map((i) => (
                  <span key={i} className="cm-badge">
                    {i}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </GlassCard>

        {/* Preferences & 3D Graphics Controls */}
        <GlassPanel variant="elevated" style={{ display: 'grid', gap: 16 }}>
          <span className="cm-mono-label">EXPERIENCE & ACCESSIBILITY SETTINGS</span>

          <GlassToggle
            checked={profile.notificationsEnabled}
            onChange={(v) => updateProfile({ notificationsEnabled: v })}
            label="In-app campus notifications"
            description="Timetable updates, SkillSwap matches, and canteen queue alerts."
          />
          <GlassToggle
            checked={profile.emailDigest}
            onChange={(v) => updateProfile({ emailDigest: v })}
            label="Weekly academic digest"
            description="Placeholder toggle for Phase 4 email notifications."
          />

          <div style={{ borderTop: '1px solid rgba(255,255,255,0.08)', paddingTop: 12, display: 'grid', gap: 10 }}>
            <GlassSelect
              label="3D Spatial Graphics Quality"
              value={quality}
              onChange={(e) => setQuality(e.target.value as Quality)}
              options={[
                { value: 'high', label: 'High — Bloom, shadows & full transmission' },
                { value: 'balanced', label: 'Balanced — Active-card transmission' },
                { value: 'low', label: 'Low — Lightweight glass & 1× DPR' },
              ]}
            />

            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
              <span style={{ fontSize: 12, color: 'var(--cm-muted)' }}>
                Ambient 3D Motion ({runtime.reduced ? 'OS reduced-motion active' : paused ? 'Paused' : 'Active'})
              </span>
              <GlassButton
                size="sm"
                onClick={setPaused}
                iconLeft={paused ? <Play size={13} /> : <Pause size={13} />}
              >
                {paused ? 'Resume' : 'Pause'}
              </GlassButton>
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* Activity Summary Grid */}
      <div className="cm-grid-3">
        <GlassPanel style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="cm-mono-label">MENTOR CONNECTION</span>
            <UserCheck size={15} style={{ color: '#d4acff' }} />
          </div>
          {mentor ? (
            <>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <GlassAvatar initials={mentor.avatarInitials} color={mentor.avatarColor} size={40} />
                <div>
                  <div style={{ fontSize: 15, fontWeight: 600 }}>{mentor.name}</div>
                  <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{mentor.roleTitle}</div>
                </div>
              </div>
              <div style={{ fontSize: 12, color: '#cabee6' }}>Office hours: {mentor.officeHours}</div>
            </>
          ) : (
            <div style={{ fontSize: 13, color: 'var(--cm-muted)' }}>No mentor paired yet.</div>
          )}
        </GlassPanel>

        <GlassPanel style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="cm-mono-label">REGISTERED EVENTS ({registeredEvents.length})</span>
            <Calendar size={15} style={{ color: '#ffa979' }} />
          </div>
          {registeredEvents.map((ev) => (
            <div key={ev.id} style={{ fontSize: 13 }}>
              <div style={{ fontWeight: 500 }}>{ev.title}</div>
              <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>{ev.dateLabel} · {ev.venue}</div>
            </div>
          ))}
        </GlassPanel>

        <GlassPanel style={{ display: 'grid', gap: 12 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="cm-mono-label">SKILLSWAP & GREEN IMPACT</span>
            <Sparkles size={15} style={{ color: '#6ee7b7' }} />
          </div>
          <div style={{ fontSize: 13 }}>
            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
              <CheckCircle2 size={14} style={{ color: '#87e3c8' }} /> {skillExchanges.length} SkillSwap exchanges tracked
            </div>
            <div style={{ fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6, marginTop: 8 }}>
              <Award size={14} style={{ color: '#6ee7b7' }} /> {profile.sustainabilityPoints} Green Points · {completions.length} actions logged
            </div>
            <div style={{ fontSize: 11, color: 'var(--cm-muted)', marginTop: 6 }}>
              Latest: {challenges.find((c) => c.id === completions[0]?.challengeId)?.title ?? 'Sustainability Pledge'}
            </div>
          </div>
        </GlassPanel>
      </div>

      {/* Edit Profile Modal */}
      <GlassModal open={editOpen} onClose={() => setEditOpen(false)} title="Edit Student Profile" subtitle="Saved in local session">
        <form onSubmit={handleSaveProfile} style={{ display: 'grid', gap: 14 }}>
          <GlassInput label="Full Name" value={name} onChange={(e) => setName(e.target.value)} required />
          <div className="cm-grid-2">
            <GlassSelect
              label="Department"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              options={[
                { value: 'Computer Science & Engineering', label: 'Computer Science & Engineering' },
                { value: 'Electronics & Communication', label: 'Electronics & Communication' },
                { value: 'Design & Human Factors', label: 'Design & Human Factors' },
                { value: 'Mechanical & Sustainability', label: 'Mechanical & Sustainability' },
              ]}
            />
            <GlassSelect
              label="Academic Year"
              value={year}
              onChange={(e) => setYear(e.target.value)}
              options={[
                { value: '1', label: '1st Year' },
                { value: '2', label: '2nd Year' },
                { value: '3', label: '3rd Year' },
                { value: '4', label: '4th Year' },
              ]}
            />
          </div>
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="prof-bio">
              Bio
            </label>
            <textarea id="prof-bio" className="cm-textarea" value={bio} onChange={(e) => setBio(e.target.value)} />
          </div>
          <GlassInput
            label="Skills (comma-separated)"
            value={skillsText}
            onChange={(e) => setSkillsText(e.target.value)}
          />
          <GlassInput
            label="Interests (comma-separated)"
            value={interestsText}
            onChange={(e) => setInterestsText(e.target.value)}
          />
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GlassButton type="button" variant="ghost" onClick={() => setEditOpen(false)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              Save Changes
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </ModuleShell>
  );
}
