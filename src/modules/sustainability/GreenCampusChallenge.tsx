import { useState } from 'react';
import { Award, CheckCircle2, Leaf, Sparkles, Trophy, Users } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import { demoSustainabilityLeaderboard } from '../../data/demo/marketplaceAssistantCanteenGreen';
import {
  GlassButton,
  GlassCard,
  GlassInput,
  GlassModal,
  GlassPanel,
  GlassProgress,
  GlassTable,
  GlassTabs,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { SustainabilityChallenge } from '../../types/campus';

export default function GreenCampusChallenge() {
  const profile = useCampusStore((s) => s.profile);
  const challenges = useCampusStore((s) => s.challenges);
  const joinedIds = useCampusStore((s) => s.joinedChallengeIds);
  const completions = useCampusStore((s) => s.challengeCompletions);
  const joinChallenge = useCampusStore((s) => s.joinChallenge);
  const completeChallenge = useCampusStore((s) => s.completeChallenge);

  const [tab, setTab] = useState<'challenges' | 'leaderboard' | 'history'>('challenges');
  const [selectedChallenge, setSelectedChallenge] = useState<SustainabilityChallenge | null>(null);
  const [completionNote, setCompletionNote] = useState('');

  const featured = challenges.find((c) => c.featured) ?? challenges[0];
  const earnedBadges = Array.from(
    new Set(
      completions
        .map((c) => challenges.find((ch) => ch.id === c.challengeId)?.badgeName)
        .filter((x): x is string => Boolean(x)),
    ),
  );

  const handleLogCompletion = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedChallenge) return;
    completeChallenge(selectedChallenge.id, completionNote.trim());
    setCompletionNote('');
    setSelectedChallenge(null);
  };

  return (
    <ModuleShell accentColor="#6ee7b7">
      <ModuleHeader
        eyebrow="GREEN CAMPUS CHALLENGE · SUSTAINABILITY"
        moduleNumber="11"
        title="Small choices. A greener campus."
        subtitle="Track everyday sustainable habits—from refillable bottles to lab power-downs—and measure collective campus impact."
        badge={<span className="cm-badge cm-badge--success">{profile.sustainabilityPoints} Green Points</span>}
      />

      {/* Sustainability Score + Weekly Spotlight */}
      <div className="cm-grid-aside">
        <GlassCard
          accentColor="#6ee7b7"
          style={{
            padding: 24,
            background: 'linear-gradient(145deg, rgba(16, 48, 42, 0.56), rgba(14, 18, 30, 0.85))',
          }}
        >
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', gap: 16 }}>
            <div style={{ maxWidth: 540 }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 10 }}>
                <span className="cm-badge cm-badge--success">
                  <Sparkles size={11} /> Featured Weekly Challenge
                </span>
                <span className="cm-badge">+{featured.points} pts</span>
              </div>
              <h2 style={{ margin: '0 0 8px', fontSize: 25, fontWeight: 500 }}>{featured.title}</h2>
              <p style={{ margin: '0 0 14px', fontSize: 13.5, color: '#cbe3db', lineHeight: 1.6 }}>
                {featured.description}
              </p>
              <div style={{ fontSize: 12, color: '#9edbc4', display: 'flex', flexWrap: 'wrap', gap: 14 }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Leaf size={14} /> {featured.impactMetric}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Users size={14} /> {featured.participants} students participating
                </span>
              </div>
            </div>

            <div style={{ display: 'flex', flexDirection: 'column', justifyContent: 'flex-end', gap: 8 }}>
              <GlassButton variant="primary" onClick={() => setSelectedChallenge(featured)}>
                Log Action (+{featured.points} pts)
              </GlassButton>
            </div>
          </div>
        </GlassCard>

        <GlassPanel variant="elevated" style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <span className="cm-mono-label">PERSONAL IMPACT</span>
            <Award size={16} style={{ color: '#6ee7b7' }} />
          </div>
          <div style={{ display: 'flex', alignItems: 'baseline', gap: 10 }}>
            <span style={{ fontSize: 34, fontWeight: 600, color: '#6ee7b7' }}>{profile.sustainabilityPoints}</span>
            <span style={{ fontSize: 12, color: 'var(--cm-muted)' }}>pts · Semester Goal 600</span>
          </div>
          <GlassProgress
            value={profile.sustainabilityPoints}
            max={600}
            label="Campus Steward Milestone"
            showValue
            accentColor="#6ee7b7"
          />
          <div>
            <div className="cm-mono-label" style={{ marginBottom: 8 }}>Achievement Badges</div>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {earnedBadges.map((b) => (
                <span key={b} className="cm-badge cm-badge--success">
                  <Award size={11} /> {b}
                </span>
              ))}
            </div>
          </div>
        </GlassPanel>
      </div>

      <GlassPanel padding={14}>
        <GlassTabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'challenges', label: 'Available Challenges', badge: challenges.length },
            { value: 'leaderboard', label: 'Student Leaderboard' },
            { value: 'history', label: 'My Impact History', badge: completions.length },
          ]}
        />
      </GlassPanel>

      {tab === 'challenges' && (
        <div className="cm-grid-3">
          {challenges.map((ch) => {
            const joined = joinedIds.includes(ch.id);
            return (
              <GlassCard key={ch.id} accentColor="#6ee7b7" tilt style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="cm-badge">{ch.category}</span>
                  <span className="cm-badge cm-badge--success">+{ch.points} pts</span>
                </div>
                <h3 style={{ margin: 0, fontSize: 17, fontWeight: 500 }}>{ch.title}</h3>
                <p style={{ margin: 0, fontSize: 13, color: 'var(--cm-muted)', lineHeight: 1.55, flex: 1 }}>
                  {ch.description}
                </p>
                <div style={{ fontSize: 12, color: '#a5ded0' }}>{ch.impactMetric}</div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 11, color: 'var(--cm-muted)' }}>
                  <span>{ch.cadence} · {ch.difficulty}</span>
                  <span>{ch.participants} joined</span>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {!joined ? (
                    <GlassButton size="sm" variant="default" style={{ flex: 1 }} onClick={() => joinChallenge(ch.id)}>
                      Join Challenge
                    </GlassButton>
                  ) : (
                    <span className="cm-badge cm-badge--accent" style={{ flex: 1, justifyContent: 'center' }}>
                      <CheckCircle2 size={12} /> Joined
                    </span>
                  )}
                  <GlassButton size="sm" variant="primary" style={{ flex: 1 }} onClick={() => setSelectedChallenge(ch)}>
                    Log Progress
                  </GlassButton>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {tab === 'leaderboard' && (
        <GlassTable
          rows={demoSustainabilityLeaderboard}
          rowKey={(r) => String(r.rank)}
          columns={[
            {
              key: 'rank',
              header: 'Rank',
              render: (r) => (
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6, fontWeight: 600 }}>
                  {r.rank <= 3 && <Trophy size={14} style={{ color: '#F4CF85' }} />} #{r.rank}
                </span>
              ),
            },
            { key: 'name', header: 'Student', render: (r) => r.name },
            { key: 'dept', header: 'Department', render: (r) => <span className="cm-muted">{r.dept}</span> },
            { key: 'badge', header: 'Top Badge', render: (r) => <span className="cm-badge cm-badge--success">{r.badge}</span> },
            { key: 'points', header: 'Points', render: (r) => <strong>{r.points}</strong> },
          ]}
        />
      )}

      {tab === 'history' && (
        <div className="cm-grid-2">
          {completions.map((comp) => {
            const ch = challenges.find((c) => c.id === comp.challengeId);
            return (
              <GlassCard key={comp.id} accentColor="#6ee7b7" style={{ display: 'grid', gap: 8 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span style={{ fontSize: 15, fontWeight: 600 }}>{ch?.title ?? 'Sustainability Action'}</span>
                  <span className="cm-badge cm-badge--success">+{comp.pointsEarned} pts</span>
                </div>
                <div style={{ fontSize: 13, color: '#c8ddd6' }}>{comp.note}</div>
                <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>{comp.completedAt}</div>
              </GlassCard>
            );
          })}
        </div>
      )}

      <GlassModal
        open={Boolean(selectedChallenge)}
        onClose={() => setSelectedChallenge(null)}
        title={selectedChallenge?.title ?? ''}
        subtitle={selectedChallenge ? `Earn +${selectedChallenge.points} Green Points (Demo)` : ''}
      >
        {selectedChallenge && (
          <form onSubmit={handleLogCompletion} style={{ display: 'grid', gap: 14 }}>
            <p style={{ margin: 0, fontSize: 14, color: '#d5eae2', lineHeight: 1.6 }}>
              {selectedChallenge.description}
            </p>
            <GlassInput
              label="Optional Activity Note"
              value={completionNote}
              onChange={(e) => setCompletionNote(e.target.value)}
              placeholder="e.g. Used steel flask at Innovation Wing station"
            />
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <GlassButton type="button" variant="ghost" onClick={() => setSelectedChallenge(null)}>
                Cancel
              </GlassButton>
              <GlassButton type="submit" variant="primary">
                Record Action (+{selectedChallenge.points} pts)
              </GlassButton>
            </div>
          </form>
        )}
      </GlassModal>
    </ModuleShell>
  );
}
