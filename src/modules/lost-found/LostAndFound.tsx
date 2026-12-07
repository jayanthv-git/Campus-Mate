import { useMemo, useState } from 'react';
import { Calendar, CheckCircle2, ImagePlus, MapPin, Plus, SearchCheck } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  GlassInput,
  GlassModal,
  GlassPanel,
  GlassSearch,
  GlassSelect,
  GlassTabs,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { LostFoundCategory, LostFoundItem } from '../../types/campus';

const CATEGORIES: Array<'All' | LostFoundCategory> = [
  'All',
  'ID Cards',
  'Electronics',
  'Accessories',
  'Books',
  'Stationery',
  'Other',
];

export default function LostAndFound() {
  const items = useCampusStore((s) => s.lostFoundItems);
  const addItem = useCampusStore((s) => s.addLostFoundItem);
  const submitClaim = useCampusStore((s) => s.submitItemClaim);

  const [tab, setTab] = useState<'all' | 'lost' | 'found' | 'resolved'>('all');
  const [category, setCategory] = useState<'All' | LostFoundCategory>('All');
  const [query, setQuery] = useState('');

  const [detailItem, setDetailItem] = useState<LostFoundItem | null>(null);
  const [claimItem, setClaimItem] = useState<LostFoundItem | null>(null);
  const [claimNote, setClaimNote] = useState('');
  const [claimError, setClaimError] = useState('');

  const [reportKind, setReportKind] = useState<'lost' | 'found' | null>(null);
  const [title, setTitle] = useState('');
  const [itemCat, setItemCat] = useState<LostFoundCategory>('Electronics');
  const [location, setLocation] = useState('');
  const [dateLabel, setDateLabel] = useState('Today');
  const [description, setDescription] = useState('');
  const [pickupDesk, setPickupDesk] = useState('Central Library Helpdesk');
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [reportError, setReportError] = useState('');

  const filtered = useMemo(() => {
    return items.filter((item) => {
      if (tab === 'lost' && item.status !== 'Lost') return false;
      if (tab === 'found' && item.status !== 'Found') return false;
      if (tab === 'resolved' && item.status !== 'Claimed' && item.status !== 'Returned') return false;
      if (category !== 'All' && item.category !== category) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.location.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q)
      );
    });
  }, [items, tab, category, query]);

  const statusTone = (status: LostFoundItem['status']) => {
    if (status === 'Lost') return 'cm-badge--danger';
    if (status === 'Found') return 'cm-badge--warning';
    if (status === 'Claimed') return 'cm-badge--accent';
    return 'cm-badge--success';
  };

  const handleImageFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleReportSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!reportKind) return;
    if (title.trim().length < 3 || location.trim().length < 3 || description.trim().length < 8) {
      setReportError('Please enter item title, campus location, and a brief identifying description.');
      return;
    }
    setReportError('');
    addItem({
      title: title.trim(),
      kind: reportKind,
      category: itemCat,
      location: location.trim(),
      dateLabel: dateLabel.trim() || 'Today',
      description: description.trim(),
      pickupDesk: reportKind === 'found' ? pickupDesk.trim() : undefined,
      imagePreview,
    });
    setTitle('');
    setLocation('');
    setDescription('');
    setImagePreview(undefined);
    setReportKind(null);
  };

  const handleClaimSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!claimItem) return;
    if (claimNote.trim().length < 8) {
      setClaimError('Provide specific identifying details (at least 8 characters) to verify ownership.');
      return;
    }
    setClaimError('');
    submitClaim(claimItem.id, claimNote.trim());
    setClaimNote('');
    setClaimItem(null);
  };

  return (
    <ModuleShell accentColor="#f4cf85">
      <ModuleHeader
        eyebrow="LOST & FOUND · CAMPUS NOTICEBOARD"
        moduleNumber="06"
        title="Back where it belongs."
        subtitle="Report missing belongings, browse found items held at campus desks, and submit ownership claims."
        actions={
          <>
            <GlassButton variant="default" onClick={() => setReportKind('lost')} iconLeft={<Plus size={14} />}>
              Report Lost Item
            </GlassButton>
            <GlassButton variant="primary" onClick={() => setReportKind('found')} iconLeft={<SearchCheck size={14} />}>
              Report Found Item
            </GlassButton>
          </>
        }
      />

      <GlassPanel padding={16} style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
          <GlassTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'all', label: 'All Notices', badge: items.length },
              { value: 'lost', label: 'Lost', badge: items.filter((i) => i.status === 'Lost').length },
              { value: 'found', label: 'Found', badge: items.filter((i) => i.status === 'Found').length },
              {
                value: 'resolved',
                label: 'Claimed & Returned',
                badge: items.filter((i) => i.status === 'Claimed' || i.status === 'Returned').length,
              },
            ]}
          />
          <div style={{ flex: '1 1 240px', maxWidth: 340 }}>
            <GlassSearch
              value={query}
              onChange={setQuery}
              placeholder="Search ID card, calculator, bottle..."
              ariaLabel="Search lost and found items"
            />
          </div>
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

      {filtered.length === 0 ? (
        <EmptyState
          title="No notices match this filter"
          description="Adjust your search term or status tab to see other campus reports."
        />
      ) : (
        <div className="cm-grid-3">
          {filtered.map((item) => (
            <GlassCard key={item.id} accentColor="#f4cf85" tilt style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 }}>
                <span className={`cm-badge ${statusTone(item.status)}`}>{item.status}</span>
                <span className="cm-badge">{item.category}</span>
              </div>

              {item.imagePreview && (
                <img
                  src={item.imagePreview}
                  alt={item.title}
                  style={{ width: '100%', height: 130, objectFit: 'cover', borderRadius: 10 }}
                />
              )}

              <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600 }}>{item.title}</h3>
              <p style={{ margin: 0, fontSize: 13, color: 'var(--cm-muted)', lineHeight: 1.55, flex: 1 }}>
                {item.description}
              </p>

              <div style={{ display: 'grid', gap: 5, fontSize: 12, color: '#d7d1ea' }}>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <MapPin size={13} style={{ color: '#f4cf85' }} /> {item.location}
                </span>
                <span style={{ display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                  <Calendar size={13} /> {item.dateLabel}
                </span>
              </div>

              <div style={{ display: 'flex', gap: 8, paddingTop: 6 }}>
                <GlassButton size="sm" variant="default" style={{ flex: 1 }} onClick={() => setDetailItem(item)}>
                  Details
                </GlassButton>
                {(item.status === 'Found' || item.status === 'Lost') && (
                  <GlassButton
                    size="sm"
                    variant="primary"
                    style={{ flex: 1 }}
                    onClick={() => setClaimItem(item)}
                  >
                    {item.status === 'Found' ? 'Claim Item' : 'I Found This'}
                  </GlassButton>
                )}
              </div>
            </GlassCard>
          ))}
        </div>
      )}

      {/* Item Details Modal */}
      <GlassModal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.title ?? ''}
        subtitle={detailItem ? `${detailItem.status} · ${detailItem.category}` : ''}
      >
        {detailItem && (
          <div style={{ display: 'grid', gap: 14 }}>
            {detailItem.imagePreview && (
              <img
                src={detailItem.imagePreview}
                alt={detailItem.title}
                style={{ width: '100%', maxHeight: 220, objectFit: 'cover', borderRadius: 12 }}
              />
            )}
            <p style={{ margin: 0, fontSize: 14, color: '#ded8f2', lineHeight: 1.65 }}>{detailItem.description}</p>
            <div className="cm-grid-2" style={{ gap: 10 }}>
              <GlassPanel padding={12} variant="subtle">
                <div className="cm-mono-label">Location</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{detailItem.location}</div>
              </GlassPanel>
              <GlassPanel padding={12} variant="subtle">
                <div className="cm-mono-label">Reported</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{detailItem.dateLabel} · {detailItem.reporterName}</div>
              </GlassPanel>
            </div>
            {detailItem.pickupDesk && (
              <div style={{ fontSize: 13, color: '#6EE7B7', display: 'flex', alignItems: 'center', gap: 8 }}>
                <CheckCircle2 size={15} /> Pickup Desk: {detailItem.pickupDesk}
              </div>
            )}
          </div>
        )}
      </GlassModal>

      {/* Report Lost / Found Modal */}
      <GlassModal
        open={Boolean(reportKind)}
        onClose={() => setReportKind(null)}
        title={reportKind === 'found' ? 'Report Found Item' : 'Report Lost Item'}
        subtitle="Local demonstration submission"
      >
        <form onSubmit={handleReportSubmit} style={{ display: 'grid', gap: 14 }}>
          <GlassInput
            label="Item Name"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Black Leather Wallet or Scientific Calculator"
            required
          />
          <div className="cm-grid-2">
            <GlassSelect
              label="Category"
              value={itemCat}
              onChange={(e) => setItemCat(e.target.value as LostFoundCategory)}
              options={CATEGORIES.filter((c) => c !== 'All').map((c) => ({ value: c, label: c }))}
            />
            <GlassInput
              label="Date / Time"
              value={dateLabel}
              onChange={(e) => setDateLabel(e.target.value)}
              placeholder="e.g. Today · 2:30 PM"
            />
          </div>
          <GlassInput
            label={reportKind === 'found' ? 'Where it was found' : 'Last seen location'}
            value={location}
            onChange={(e) => setLocation(e.target.value)}
            placeholder="e.g. Academic Block A · Room 101"
            required
          />
          {reportKind === 'found' && (
            <GlassInput
              label="Held at Pickup Desk"
              value={pickupDesk}
              onChange={(e) => setPickupDesk(e.target.value)}
            />
          )}
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="lf-desc">
              Identifying Details
            </label>
            <textarea
              id="lf-desc"
              className="cm-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Color, stickers, initials, or distinguishing marks..."
            />
          </div>
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="lf-photo">
              Optional Photo (Local preview only)
            </label>
            <label
              htmlFor="lf-photo"
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 10,
                border: '1px dashed rgba(255,255,255,0.22)',
                cursor: 'pointer',
                fontSize: 13,
                color: 'var(--cm-muted)',
              }}
            >
              <ImagePlus size={16} style={{ color: '#f4cf85' }} />
              <span>{imagePreview ? 'Image selected — click to replace' : 'Choose an image from device'}</span>
              <input
                id="lf-photo"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleImageFile(e.target.files?.[0])}
              />
            </label>
          </div>
          {reportError && <div className="cm-field-error">{reportError}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GlassButton type="button" variant="ghost" onClick={() => setReportKind(null)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              Publish Notice (Demo)
            </GlassButton>
          </div>
        </form>
      </GlassModal>

      {/* Claim Modal */}
      <GlassModal
        open={Boolean(claimItem)}
        onClose={() => setClaimItem(null)}
        title={`Claim Request · ${claimItem?.title ?? ''}`}
        subtitle="Verification notes are reviewed locally in Phase 2 demo"
      >
        <form onSubmit={handleClaimSubmit} style={{ display: 'grid', gap: 14 }}>
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="claim-note">
              Proof / Identifying Description
            </label>
            <textarea
              id="claim-note"
              className="cm-textarea"
              value={claimNote}
              onChange={(e) => setClaimNote(e.target.value)}
              placeholder="Describe unique marks, contents, or serial details..."
            />
          </div>
          {claimError && <div className="cm-field-error">{claimError}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GlassButton type="button" variant="ghost" onClick={() => setClaimItem(null)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              Submit Claim (Demo)
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </ModuleShell>
  );
}
