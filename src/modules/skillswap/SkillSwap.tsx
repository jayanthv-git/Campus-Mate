import { useMemo, useState } from 'react';
import { ArrowLeftRight, CheckCircle2, Plus, Sparkles } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  EmptyState,
  GlassAvatar,
  GlassButton,
  GlassCard,
  GlassInput,
  GlassModal,
  GlassPanel,
  GlassProgress,
  GlassSearch,
  GlassSelect,
  GlassTabs,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { SkillOffering } from '../../types/campus';

export default function SkillSwap() {
  const offerings = useCampusStore((s) => s.skillOfferings);
  const exchanges = useCampusStore((s) => s.skillExchanges);
  const addOffering = useCampusStore((s) => s.addSkillOffering);
  const proposeExchange = useCampusStore((s) => s.proposeSkillExchange);
  const profile = useCampusStore((s) => s.profile);

  const [tab, setTab] = useState<'discover' | 'pending' | 'active' | 'completed'>('discover');
  const [query, setQuery] = useState('');
  const [formatFilter, setFormatFilter] = useState('All');
  const [createOpen, setCreateOpen] = useState(false);

  const [offerSkill, setOfferSkill] = useState('');
  const [wantSkill, setWantSkill] = useState('');
  const [level, setLevel] = useState<SkillOffering['level']>('Beginner-friendly');
  const [format, setFormat] = useState<SkillOffering['format']>('Hybrid');
  const [availability, setAvailability] = useState('');
  const [description, setDescription] = useState('');
  const [formError, setFormError] = useState('');

  const filteredOfferings = useMemo(() => {
    return offerings.filter((o) => {
      if (formatFilter !== 'All' && o.format !== formatFilter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        o.offerSkill.toLowerCase().includes(q) ||
        o.wantSkill.toLowerCase().includes(q) ||
        o.studentName.toLowerCase().includes(q) ||
        o.description.toLowerCase().includes(q)
      );
    });
  }, [offerings, formatFilter, query]);

  const featuredComplement = offerings[0];

  const handleCreateOffering = (e: React.FormEvent) => {
    e.preventDefault();
    if (!offerSkill.trim() || !wantSkill.trim() || !description.trim()) {
      setFormError('Fill in the skill you offer, the skill you want, and a short session description.');
      return;
    }
    setFormError('');
    addOffering({
      offerSkill: offerSkill.trim(),
      wantSkill: wantSkill.trim(),
      level,
      format,
      availability: availability.trim() || 'Flexible weekdays',
      description: description.trim(),
    });
    setOfferSkill('');
    setWantSkill('');
    setAvailability('');
    setDescription('');
    setCreateOpen(false);
  };

  const tabExchanges = exchanges.filter((ex) => {
    if (tab === 'pending') return ex.status === 'Pending';
    if (tab === 'active') return ex.status === 'Active';
    if (tab === 'completed') return ex.status === 'Completed';
    return false;
  });

  return (
    <ModuleShell accentColor="#87e3c8">
      <ModuleHeader
        eyebrow="SKILLSWAP · PEER-TO-PEER EXCHANGE"
        moduleNumber="05"
        signature
        title="Trade what you know. Learn what’s next."
        subtitle="Pair complementary student strengths across engineering, design, mathematics, and creative media."
        actions={
          <GlassButton variant="primary" onClick={() => setCreateOpen(true)} iconLeft={<Plus size={15} />}>
            Create Skill Offering
          </GlassButton>
        }
      />

      {/* Signature Two-Sided Complementary Exchange Spotlight */}
      {featuredComplement && (
        <GlassCard accentColor="#87e3c8" style={{ padding: 24 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12, marginBottom: 18 }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
              <span className="cm-badge cm-badge--accent">
                <Sparkles size={11} /> Complementary Exchange Match (Demo)
              </span>
              <span className="cm-badge cm-badge--success">{featuredComplement.matchScore}% Compatibility</span>
            </div>
            <GlassButton
              size="sm"
              variant="accent"
              onClick={() => {
                proposeExchange(featuredComplement);
                setTab('pending');
              }}
              iconLeft={<ArrowLeftRight size={14} />}
            >
              Propose This Exchange
            </GlassButton>
          </div>

          <div
            style={{
              display: 'grid',
              gridTemplateColumns: '1fr auto 1fr',
              gap: 16,
              alignItems: 'center',
            }}
          >
            <GlassPanel variant="subtle" padding={16}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <GlassAvatar initials={profile.avatarInitials} color={profile.avatarHue} size={34} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{profile.name} (You)</div>
                  <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>Student A · Offers</div>
                </div>
              </div>
              <div style={{ fontSize: 18, fontWeight: 500, color: '#87e3c8' }}>
                {featuredComplement.wantSkill}
              </div>
            </GlassPanel>

            <div
              style={{
                width: 48,
                height: 48,
                borderRadius: '50%',
                border: '1px solid rgba(135, 227, 200, 0.45)',
                background: 'rgba(135, 227, 200, 0.14)',
                display: 'grid',
                placeItems: 'center',
                color: '#87e3c8',
                boxShadow: '0 0 24px rgba(135, 227, 200, 0.25)',
              }}
              aria-hidden="true"
            >
              <ArrowLeftRight size={20} />
            </div>

            <GlassPanel variant="subtle" padding={16}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
                <GlassAvatar initials={featuredComplement.avatarInitials} color="#87e3c8" size={34} />
                <div>
                  <div style={{ fontSize: 13, fontWeight: 600 }}>{featuredComplement.studentName}</div>
                  <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>Student B · Offers</div>
                </div>
              </div>
              <div style={{ fontSize: 18, fontWeight: 500, color: '#d4acff' }}>
                {featuredComplement.offerSkill}
              </div>
            </GlassPanel>
          </div>
        </GlassCard>
      )}

      {/* Tabs & Search */}
      <GlassPanel padding={16} style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
        <GlassTabs
          value={tab}
          onChange={setTab}
          tabs={[
            { value: 'discover', label: 'Discover Skills', badge: offerings.length },
            { value: 'pending', label: 'Pending', badge: exchanges.filter((e) => e.status === 'Pending').length },
            { value: 'active', label: 'Active', badge: exchanges.filter((e) => e.status === 'Active').length },
            { value: 'completed', label: 'Completed', badge: exchanges.filter((e) => e.status === 'Completed').length },
          ]}
        />
        {tab === 'discover' && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 240 }}>
              <GlassSearch
                value={query}
                onChange={setQuery}
                placeholder="Search Python, UI/UX, Arduino..."
                ariaLabel="Search skill offerings"
              />
            </div>
            <GlassSelect
              value={formatFilter}
              onChange={(e) => setFormatFilter(e.target.value)}
              aria-label="Filter by session format"
              options={[
                { value: 'All', label: 'All Formats' },
                { value: 'In-person', label: 'In-person' },
                { value: 'Hybrid', label: 'Hybrid' },
                { value: 'Online', label: 'Online' },
              ]}
            />
          </div>
        )}
      </GlassPanel>

      {tab === 'discover' ? (
        filteredOfferings.length === 0 ? (
          <EmptyState
            title="No matching skill offerings"
            description="Try a different skill keyword or create your own offering to invite peer matches."
          />
        ) : (
          <div className="cm-grid-2">
            {filteredOfferings.map((item) => (
              <GlassCard key={item.id} accentColor="#87e3c8" tilt style={{ display: 'grid', gap: 14 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <GlassAvatar initials={item.avatarInitials} color="#87e3c8" size={40} />
                    <div>
                      <div style={{ fontSize: 15, fontWeight: 600 }}>{item.studentName}</div>
                      <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{item.department}</div>
                    </div>
                  </div>
                  <span className="cm-badge cm-badge--success">{item.matchScore}% Match</span>
                </div>

                <div className="cm-grid-2" style={{ gap: 10 }}>
                  <div style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(135, 227, 200, 0.08)', border: '1px solid rgba(135, 227, 200, 0.2)' }}>
                    <div className="cm-mono-label">Offers</div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginTop: 3 }}>{item.offerSkill}</div>
                  </div>
                  <div style={{ padding: '10px 12px', borderRadius: 10, background: 'rgba(180, 160, 255, 0.08)', border: '1px solid rgba(180, 160, 255, 0.2)' }}>
                    <div className="cm-mono-label">Wants</div>
                    <div style={{ fontSize: 14, fontWeight: 600, marginTop: 3 }}>{item.wantSkill}</div>
                  </div>
                </div>

                <p style={{ margin: 0, fontSize: 13, color: '#c8c3dd', lineHeight: 1.55 }}>{item.description}</p>

                <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                  <div style={{ display: 'flex', gap: 6 }}>
                    <span className="cm-badge">{item.level}</span>
                    <span className="cm-badge">{item.format}</span>
                  </div>
                  <GlassButton
                    size="sm"
                    variant="primary"
                    onClick={() => {
                      proposeExchange(item);
                      setTab('pending');
                    }}
                    iconLeft={<ArrowLeftRight size={14} />}
                  >
                    Request Exchange
                  </GlassButton>
                </div>
              </GlassCard>
            ))}
          </div>
        )
      ) : tabExchanges.length === 0 ? (
        <EmptyState
          title={`No ${tab} exchanges`}
          description="Proposed and active peer learning exchanges appear here."
        />
      ) : (
        <div className="cm-grid-2">
          {tabExchanges.map((ex) => (
            <GlassCard key={ex.id} accentColor="#87e3c8" style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <div style={{ fontSize: 16, fontWeight: 600 }}>{ex.partnerName}</div>
                  <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{ex.partnerDept}</div>
                </div>
                <span
                  className={`cm-badge ${
                    ex.status === 'Completed'
                      ? 'cm-badge--success'
                      : ex.status === 'Active'
                        ? 'cm-badge--accent'
                        : 'cm-badge--warning'
                  }`}
                >
                  {ex.status === 'Completed' && <CheckCircle2 size={12} />} {ex.status}
                </span>
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: 10, fontSize: 13 }}>
                <span className="cm-badge">You offer: {ex.youOffer}</span>
                <ArrowLeftRight size={14} style={{ color: '#87e3c8' }} />
                <span className="cm-badge">You learn: {ex.youLearn}</span>
              </div>
              <GlassProgress
                value={ex.sessionsDone}
                max={ex.totalSessions}
                label={`Sessions (${ex.sessionsDone}/${ex.totalSessions})`}
                showValue
              />
              {ex.nextSession && <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{ex.nextSession}</div>}
            </GlassCard>
          ))}
        </div>
      )}

      {/* Create Skill Offering Modal */}
      <GlassModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Publish Skill Offering"
        subtitle="Peer-to-peer exchange listing (Demo state)"
      >
        <form onSubmit={handleCreateOffering} style={{ display: 'grid', gap: 14 }}>
          <GlassInput
            label="Skill You Offer"
            value={offerSkill}
            onChange={(e) => setOfferSkill(e.target.value)}
            placeholder="e.g. Python Scripting & Pandas"
            required
          />
          <GlassInput
            label="Skill You Want to Learn"
            value={wantSkill}
            onChange={(e) => setWantSkill(e.target.value)}
            placeholder="e.g. UI/UX Prototyping in Figma"
            required
          />
          <div className="cm-grid-2">
            <GlassSelect
              label="Level"
              value={level}
              onChange={(e) => setLevel(e.target.value as SkillOffering['level'])}
              options={[
                { value: 'Beginner-friendly', label: 'Beginner-friendly' },
                { value: 'Intermediate', label: 'Intermediate' },
                { value: 'Advanced', label: 'Advanced' },
              ]}
            />
            <GlassSelect
              label="Format"
              value={format}
              onChange={(e) => setFormat(e.target.value as SkillOffering['format'])}
              options={[
                { value: 'Hybrid', label: 'Hybrid' },
                { value: 'In-person', label: 'In-person' },
                { value: 'Online', label: 'Online' },
              ]}
            />
          </div>
          <GlassInput
            label="Availability"
            value={availability}
            onChange={(e) => setAvailability(e.target.value)}
            placeholder="e.g. Tue & Thu · 5:00 PM"
          />
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="skill-desc">
              What you’ll cover
            </label>
            <textarea
              id="skill-desc"
              className="cm-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Describe how many sessions you'd like to swap and what you can help with..."
            />
          </div>
          {formError && <div className="cm-field-error">{formError}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GlassButton type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              Publish Offering (Demo)
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </ModuleShell>
  );
}
