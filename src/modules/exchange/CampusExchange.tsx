import { useMemo, useState } from 'react';
import { Bookmark, ImagePlus, MapPin, MessageCircle, Plus, Tag } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  GlassIconButton,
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
import type { MarketplaceCategory, MarketplaceListing } from '../../types/campus';

const CATEGORIES: Array<'All' | MarketplaceCategory> = [
  'All',
  'Textbooks',
  'Electronics',
  'Calculators',
  'Stationery',
  'College essentials',
  'Other items',
];

export default function CampusExchange() {
  const listings = useCampusStore((s) => s.listings);
  const savedIds = useCampusStore((s) => s.savedListingIds);
  const toggleSave = useCampusStore((s) => s.toggleSaveListing);
  const addListing = useCampusStore((s) => s.addListing);
  const sendInquiry = useCampusStore((s) => s.sendListingInquiry);

  const [tab, setTab] = useState<'all' | 'saved' | 'mine'>('all');
  const [category, setCategory] = useState<'All' | MarketplaceCategory>('All');
  const [maxPrice, setMaxPrice] = useState<string>('2000');
  const [query, setQuery] = useState('');

  const [detailItem, setDetailItem] = useState<MarketplaceListing | null>(null);
  const [inquiryOpen, setInquiryOpen] = useState<MarketplaceListing | null>(null);
  const [inquiryMessage, setInquiryMessage] = useState('');
  const [inquiryOffer, setInquiryOffer] = useState('');
  const [inquirySent, setInquirySent] = useState(false);

  const [createOpen, setCreateOpen] = useState(false);
  const [title, setTitle] = useState('');
  const [newCat, setNewCat] = useState<MarketplaceCategory>('Textbooks');
  const [priceInr, setPriceInr] = useState('');
  const [condition, setCondition] = useState<MarketplaceListing['condition']>('Like New');
  const [pickupSpot, setPickupSpot] = useState('Central Library Steps');
  const [description, setDescription] = useState('');
  const [imagePreview, setImagePreview] = useState<string | undefined>(undefined);
  const [formError, setFormError] = useState('');

  const filtered = useMemo(() => {
    const cap = Number(maxPrice) || Infinity;
    return listings.filter((item) => {
      if (tab === 'saved' && !savedIds.includes(item.id)) return false;
      if (tab === 'mine' && !item.isMine) return false;
      if (category !== 'All' && item.category !== category) return false;
      if (item.priceInr > cap) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.description.toLowerCase().includes(q) ||
        item.sellerName.toLowerCase().includes(q)
      );
    });
  }, [listings, tab, savedIds, category, maxPrice, query]);

  const handleImageFile = (file?: File) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') setImagePreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPrice = Number(priceInr);
    if (!title.trim() || !numericPrice || numericPrice <= 0 || !description.trim()) {
      setFormError('Enter an item title, valid price in ₹, and description.');
      return;
    }
    setFormError('');
    addListing({
      title: title.trim(),
      category: newCat,
      priceInr: numericPrice,
      condition,
      pickupSpot: pickupSpot.trim() || 'Campus Atrium',
      description: description.trim(),
      imagePreview,
    });
    setTitle('');
    setPriceInr('');
    setDescription('');
    setImagePreview(undefined);
    setCreateOpen(false);
  };

  const handleInquiry = (e: React.FormEvent) => {
    e.preventDefault();
    if (!inquiryOpen || inquiryMessage.trim().length < 5) return;
    sendInquiry(inquiryOpen.id, inquiryMessage.trim(), Number(inquiryOffer) || undefined);
    setInquirySent(true);
    setInquiryMessage('');
    setInquiryOffer('');
  };

  return (
    <ModuleShell accentColor="#9eb7ff">
      <ModuleHeader
        eyebrow="CAMPUS EXCHANGE · STUDENT MARKETPLACE"
        moduleNumber="08"
        title="Pass it forward across batches."
        subtitle="Buy, pass on, and trade pre-owned textbooks, calculators, electronics, and study essentials on campus."
        badge={<span className="cm-badge">Peer Pickup Only · No Online Payments</span>}
        actions={
          <GlassButton variant="primary" onClick={() => setCreateOpen(true)} iconLeft={<Plus size={15} />}>
            Create Listing
          </GlassButton>
        }
      />

      <GlassPanel padding={16} style={{ display: 'grid', gap: 14 }}>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, alignItems: 'center', justifyContent: 'space-between' }}>
          <GlassTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'all', label: 'Marketplace', badge: listings.length },
              { value: 'saved', label: 'Saved', badge: savedIds.length },
              { value: 'mine', label: 'My Listings', badge: listings.filter((l) => l.isMine).length },
            ]}
          />
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center' }}>
            <div style={{ width: 230 }}>
              <GlassSearch
                value={query}
                onChange={setQuery}
                placeholder="Search CLRS, Casio, lamp..."
                ariaLabel="Search marketplace listings"
              />
            </div>
            <GlassSelect
              value={maxPrice}
              onChange={(e) => setMaxPrice(e.target.value)}
              aria-label="Maximum price filter"
              options={[
                { value: '500', label: 'Under ₹500' },
                { value: '1000', label: 'Under ₹1,000' },
                { value: '2000', label: 'Under ₹2,000' },
                { value: '10000', label: 'Any Price' },
              ]}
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
          title="No listings match your filters"
          description="Increase your price limit or clear the search filter to browse available campus items."
        />
      ) : (
        <div className="cm-grid-3">
          {filtered.map((item) => {
            const isSaved = savedIds.includes(item.id);
            return (
              <GlassCard key={item.id} accentColor="#9eb7ff" tilt style={{ display: 'flex', flexDirection: 'column', gap: 12 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <span className="cm-badge">{item.category}</span>
                  <GlassIconButton
                    size="sm"
                    label={isSaved ? 'Remove saved listing' : 'Save listing'}
                    onClick={() => toggleSave(item.id)}
                  >
                    <Bookmark size={14} fill={isSaved ? '#9eb7ff' : 'none'} color={isSaved ? '#9eb7ff' : 'currentColor'} />
                  </GlassIconButton>
                </div>

                {item.imagePreview ? (
                  <img
                    src={item.imagePreview}
                    alt={item.title}
                    style={{ width: '100%', height: 140, objectFit: 'cover', borderRadius: 12 }}
                  />
                ) : (
                  <div
                    style={{
                      height: 112,
                      borderRadius: 12,
                      background: 'linear-gradient(135deg, rgba(158, 183, 255, 0.16), rgba(23, 21, 43, 0.72))',
                      border: '1px solid rgba(255,255,255,0.08)',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: 16,
                    }}
                  >
                    <div>
                      <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>Condition</div>
                      <div style={{ fontSize: 14, fontWeight: 600 }}>{item.condition}</div>
                    </div>
                    <Tag size={26} style={{ color: '#9eb7ff', opacity: 0.75 }} />
                  </div>
                )}

                <h3 style={{ margin: 0, fontSize: 16, fontWeight: 600, lineHeight: 1.35 }}>{item.title}</h3>
                <p style={{ margin: 0, fontSize: 12.5, color: 'var(--cm-muted)', lineHeight: 1.55, flex: 1 }}>
                  {item.description}
                </p>

                <div style={{ display: 'flex', alignItems: 'baseline', justifyContent: 'space-between', gap: 8 }}>
                  <div>
                    <span style={{ fontSize: 22, fontWeight: 600 }}>₹{item.priceInr}</span>
                    {item.originalPriceInr && (
                      <span style={{ fontSize: 12, color: 'var(--cm-muted)', textDecoration: 'line-through', marginLeft: 8 }}>
                        ₹{item.originalPriceInr}
                      </span>
                    )}
                  </div>
                  <span className="cm-badge cm-badge--success">{item.status}</span>
                </div>

                <div style={{ fontSize: 12, color: '#cfc9e3', display: 'flex', justifyContent: 'space-between', borderTop: '1px solid rgba(255,255,255,0.07)', paddingTop: 10 }}>
                  <span>{item.sellerName}</span>
                  <span style={{ display: 'inline-flex', alignItems: 'center', gap: 4 }}>
                    <MapPin size={12} style={{ color: '#9eb7ff' }} /> {item.pickupSpot}
                  </span>
                </div>

                <div style={{ display: 'flex', gap: 8 }}>
                  <GlassButton size="sm" variant="default" style={{ flex: 1 }} onClick={() => setDetailItem(item)}>
                    Details
                  </GlassButton>
                  <GlassButton
                    size="sm"
                    variant="primary"
                    style={{ flex: 1 }}
                    onClick={() => {
                      setInquirySent(false);
                      setInquiryOpen(item);
                    }}
                    iconLeft={<MessageCircle size={14} />}
                  >
                    Inquire
                  </GlassButton>
                </div>
              </GlassCard>
            );
          })}
        </div>
      )}

      {/* Product Details Modal */}
      <GlassModal
        open={Boolean(detailItem)}
        onClose={() => setDetailItem(null)}
        title={detailItem?.title ?? ''}
        subtitle={detailItem ? `${detailItem.category} · ₹${detailItem.priceInr}` : ''}
      >
        {detailItem && (
          <div style={{ display: 'grid', gap: 14 }}>
            <p style={{ margin: 0, fontSize: 14, color: '#ded8f2', lineHeight: 1.65 }}>{detailItem.description}</p>
            <div className="cm-grid-2" style={{ gap: 10 }}>
              <GlassPanel padding={12} variant="subtle">
                <div className="cm-mono-label">Seller</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{detailItem.sellerName} ({detailItem.sellerDept})</div>
              </GlassPanel>
              <GlassPanel padding={12} variant="subtle">
                <div className="cm-mono-label">Pickup Spot</div>
                <div style={{ fontSize: 13, marginTop: 4 }}>{detailItem.pickupSpot}</div>
              </GlassPanel>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <GlassButton
                variant="primary"
                onClick={() => {
                  const target = detailItem;
                  setDetailItem(null);
                  setInquirySent(false);
                  setInquiryOpen(target);
                }}
              >
                Send Inquiry
              </GlassButton>
            </div>
          </div>
        )}
      </GlassModal>

      {/* Inquiry Modal */}
      <GlassModal
        open={Boolean(inquiryOpen)}
        onClose={() => setInquiryOpen(null)}
        title={`Inquire · ${inquiryOpen?.title ?? ''}`}
        subtitle={`Seller: ${inquiryOpen?.sellerName ?? ''} · ₹${inquiryOpen?.priceInr ?? ''}`}
      >
        {inquirySent ? (
          <div style={{ display: 'grid', gap: 14 }}>
            <GlassNotification
              tone="success"
              title="Demo Inquiry Logged"
              description="Direct student messaging & real-time notifications will connect in Phase 3 & 4."
            />
            <GlassButton variant="primary" onClick={() => setInquiryOpen(null)}>
              Done
            </GlassButton>
          </div>
        ) : (
          <form onSubmit={handleInquiry} style={{ display: 'grid', gap: 14 }}>
            <GlassInput
              label="Optional Offer (₹ INR)"
              type="number"
              value={inquiryOffer}
              onChange={(e) => setInquiryOffer(e.target.value)}
              placeholder={`Listed at ₹${inquiryOpen?.priceInr ?? ''}`}
            />
            <div className="cm-field">
              <label className="cm-field-label" htmlFor="inq-msg">
                Message to Seller
              </label>
              <textarea
                id="inq-msg"
                className="cm-textarea"
                value={inquiryMessage}
                onChange={(e) => setInquiryMessage(e.target.value)}
                placeholder="Ask about pickup timing near Central Library or item condition..."
                required
              />
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
              <GlassButton type="button" variant="ghost" onClick={() => setInquiryOpen(null)}>
                Cancel
              </GlassButton>
              <GlassButton type="submit" variant="primary">
                Send Demo Inquiry
              </GlassButton>
            </div>
          </form>
        )}
      </GlassModal>

      {/* Create Listing Modal */}
      <GlassModal
        open={createOpen}
        onClose={() => setCreateOpen(false)}
        title="Create Marketplace Listing"
        subtitle="Student-to-student listing (Demo)"
      >
        <form onSubmit={handleCreate} style={{ display: 'grid', gap: 14 }}>
          <GlassInput
            label="Item Title"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="e.g. Discrete Mathematics Textbook"
            required
          />
          <div className="cm-grid-2">
            <GlassSelect
              label="Category"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value as MarketplaceCategory)}
              options={CATEGORIES.filter((c) => c !== 'All').map((c) => ({ value: c, label: c }))}
            />
            <GlassInput
              label="Price (₹ INR)"
              type="number"
              value={priceInr}
              onChange={(e) => setPriceInr(e.target.value)}
              placeholder="e.g. 450"
              required
            />
          </div>
          <div className="cm-grid-2">
            <GlassSelect
              label="Condition"
              value={condition}
              onChange={(e) => setCondition(e.target.value as MarketplaceListing['condition'])}
              options={[
                { value: 'Like New', label: 'Like New' },
                { value: 'Good', label: 'Good' },
                { value: 'Fair', label: 'Fair' },
              ]}
            />
            <GlassInput
              label="Campus Pickup Spot"
              value={pickupSpot}
              onChange={(e) => setPickupSpot(e.target.value)}
            />
          </div>
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="mkt-desc">
              Description
            </label>
            <textarea
              id="mkt-desc"
              className="cm-textarea"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              placeholder="Edition, condition notes, accessories included..."
            />
          </div>
          <div className="cm-field">
            <label className="cm-field-label" htmlFor="mkt-photo">
              Optional Photo (Local preview)
            </label>
            <label
              htmlFor="mkt-photo"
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
              <ImagePlus size={16} style={{ color: '#9eb7ff' }} />
              <span>{imagePreview ? 'Photo attached — click to replace' : 'Upload item image'}</span>
              <input
                id="mkt-photo"
                type="file"
                accept="image/*"
                style={{ display: 'none' }}
                onChange={(e) => handleImageFile(e.target.files?.[0])}
              />
            </label>
          </div>
          {formError && <div className="cm-field-error">{formError}</div>}
          <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 10 }}>
            <GlassButton type="button" variant="ghost" onClick={() => setCreateOpen(false)}>
              Cancel
            </GlassButton>
            <GlassButton type="submit" variant="primary">
              Publish Listing (Demo)
            </GlassButton>
          </div>
        </form>
      </GlassModal>
    </ModuleShell>
  );
}
