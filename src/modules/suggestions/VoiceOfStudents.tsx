import { useMemo, useState } from 'react';
import { ArrowBigUp, Flame, Lock, MessageSquarePlus, ShieldCheck } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  GlassInput,
  GlassModal,
  GlassNotification,
  GlassPanel,
  GlassSelect,
  GlassTabs,
  GlassToggle,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { StudentSuggestion, SuggestionCategory } from '../../types/campus';

const CATEGORIES: Array<'All' | SuggestionCategory> = [
  'All',
  'Academics',
  'Campus facilities',
  'Canteen',
  'Transportation',
  'Student welfare',
  'Events',
  'General suggestions',
];

export default function VoiceOfStudents() {
  const suggestions = useCampusStore((s) => s.suggestions);
  const toggleVote = useCampusStore((s) => s.toggleSuggestionVote);
  const addSuggestion = useCampusStore((s) => s.addSuggestion);

  const [tab, setTab] = useState<'feed' | 'trending' | 'mine'>('feed');
  const [category, setCategory] = useState<'All' | SuggestionCategory>('All');
  const [submitOpen, setSubmitOpen] = useState(false);

  const [title, setTitle] = useState('');
  const [body, setBody] = useState('');
  const [formCategory, setFormCategory] = useState<SuggestionCategory>('Campus facilities');
  const [anonymous, setAnonymous] = useState(true);
  const [formError, setFormError] = useState('');

  const visibleSuggestions = useMemo(() => {
    let list = suggestions.filter((s) => {
      if (tab === 'mine' && !s.isMine) return false;
      if (category !== 'All' && s.category !== category) return false;
      return true;
    });
    if (tab === 'trending') {
      list = [...list].sort((a, b) => b.votes - a.votes);
    }
    return list;
  }, [suggestions, tab, category]);

  const statusTone = (status: StudentSuggestion['status']) => {
    if (status === 'Implemented') return 'cm-badge--success';
    if (status === 'In Progress') return 'cm-badge--accent';
    if (status === 'Planned') return 'cm-badge--warning';
    return '';
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (title.trim().length < 6 || body.trim().length < 15) {
      setFormError('Please provide a clear title (6+ chars) and constructive details (15+ chars).');
      return;
    }
    setFormError('');
    addSuggestion({
      title: title.trim(),
      body: body.trim(),
      category: formCategory,
      anonymous,
    });
    setTitle('');
    setBody('');
    setSubmitOpen(false);
    setTab('feed');
  };

  return (
    <ModuleShell accentColor="#f3a0c0">
      <ModuleHeader
        eyebrow="VOICE OF STUDENTS · CAMPUS FEEDBACK"
        moduleNumber="07"
        title="Shape a campus that listens."
        subtitle="Propose improvements, upvote community priorities, and follow transparent administrative responses."
        actions={
          <GlassButton variant="primary" onClick={() => setSubmitOpen(true)} iconLeft={<MessageSquarePlus size={15} />}>
            Submit Suggestion
          </GlassButton>
        }
      />

      <GlassPanel padding={16} style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
          <GlassTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'feed', label: 'Community Feed', badge: suggestions.length },
              { value: 'trending', label: 'Trending' },
              { value: 'mine', label: 'My Submissions', badge: suggestions.filter((s) => s.isMine).length },
            ]}
          />
          <span style={{ fontSize: 12, color: 'var(--cm-muted)', display: 'inline-flex', alignItems: 'center', gap: 6 }}>
            <Lock size={13} style={{ color: '#f3a0c0' }} /> Phase 4 adds cryptographic anonymous submission relays
          </span>
        </div>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`cm-badge ${category === cat ? 'cm-badge--accent' : ''}`}
              style={{ cursor: 'pointer', padding: '5px 11px' }}
            >
              {cat}
            </button>
          ))}
        </div>
      </GlassPanel>

      {visibleSuggestions.length === 0 ? (
        <EmptyState
          title="No suggestions in this view"
          description="Switch categories or submit a new campus suggestion."
        />
      ) : (
        <div style={{ display: 'grid', gap: 16 }}>
          {visibleSuggestions.map((item) => (
            <GlassCard key={item.id} accentColor="#f3a0c0" style={{ padding: 20 }}>
              <div style={{ display: 'grid', gridTemplateColumns: '64px minmax(0, 1fr)', gap: 18, alignItems: 'start' }}>
                <button
                  type="button"
                  onClick={() => toggleVote(item.id)}
                  aria-pressed={item.hasVoted}
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: 'center',
                    gap: 4,
                    padding: '10px 8px',
                    borderRadius: 12,
                    border: item.hasVoted ? '1px solid rgba(243, 160, 192, 0.55)' : '1px solid rgba(255,255,255,0.12)',
                    background: item.hasVoted ? 'rgba(243, 160, 192, 0.16)' : 'rgba(255,255,255,0.03)',
                    color: item.hasVoted ? '#ffd9e8' : 'var(--cm-pearl)',
                  }}
                >
                  <ArrowBigUp size={20} fill={item.hasVoted ? 'currentColor' : 'none'} />
                  <span style={{ fontSize: 14, fontWeight: 600 }}>{item.votes}</span>
                </button>

                <div style={{ display: 'grid', gap: 10 }}>
                  <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8 }}>
                    <span className="cm-badge">{item.category}</span>
                    <span className={`cm-badge ${statusTone(item.status)}`}>{item.status}</span>
                    {item.votes >= 100 && (
                      <span className="cm-badge cm-badge--warning">
                        <Flame size={11} /> Trending
                      </span>
                    )}
                    <span style={{ fontSize: 12, color: 'var(--cm-muted)', marginLeft: 'auto' }}>
                      {item.authorLabel} · {item.createdAt}
                    </span>
                  </div>

                  <h3 style={{ margin: 0, fontSize: 18, fontWeight: 500 }}>{item.title}</h3>
                  <p style={{ margin: 0, fontSize: 13.5, color: '#cbc5e0', lineHeight: 1.65 }}>{item.body}</p>

                  {item.adminResponse && (
                    <div
                      style={{
                        marginTop: 4,
                        padding: '12px 14px',
                        borderRadius: 12,
                        background: 'rgba(133, 202, 255, 0.07)',
                        border: '1px solid rgba(133, 202, 255, 0.2)',
                      }}
                    >
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: '#b7deff' }}>
                        <ShieldCheck size={14} /> {item.adminResponse.responder} · {item.adminResponse.respondedAt}
                      </div>
                      <div style={{ fontSize: 13, color: '#e2ddf3', marginTop: 4, lineHeight: 1.55 }}>
                        {item.adminResponse.message}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      <GlassModal
        open={submitOpen}
        onClose={() => setSubmitOpen(false)}
        title="Submit Campus Suggestion"
        subtitle="Phase 2 demo form · Phase 4 secures anonymous submissions"
      >
        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: 14 }}>
          <GlassNotification
            tone="info"
            title="Anonymous Option Preview"
            description="When anonymous mode is enabled, your student name is omitted from the demonstration feed. Production encryption arrives in Phase 4."
          />
          <GlassInput
            label="Suggestion Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="Concise summary of the idea or issue"
            required
          />
          <GlassSelect
            label="Category"
            value={formCategory}
            onChange={(e) => setFormCategory(e.target.value as SuggestionCategory)}
            options={CATEGORIES.filter((c) => c !== 'All').map((c) => ({ value: c, label: c }))}
          />
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="sug-body">
              Details & Proposed Impact
            </label>
            <textarea
              id="sug-body"
              className="cm-textarea"
              value={body}
              onChange={(e) => setBody(e.target.value)}
              placeholder="Explain the context and how this helps campus life..."
            />
          </div>
          <GlassToggle
            checked={anonymous}
            onChange={setAnonymous}
            label="Submit anonymously"
            description="Hide your name from the public discussion card."
          />
          {formError && <div className="cm-field-error">{formError}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GlassButton type="button" variant="ghost" onClick={() => setSubmitOpen(false)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              Post Suggestion (Demo)
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </ModuleShell>
  );
}
