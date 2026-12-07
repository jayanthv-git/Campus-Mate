import { useState } from 'react';
import {
  Bell,
  Calendar,
  Coffee,
  Leaf,
  MapPin,
  Megaphone,
  Search,
  ShoppingBag,
  UserCheck,
  Users,
} from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  GlassButton,
  GlassNotification,
  GlassPanel,
  GlassTable,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { LostFoundItem, StudentSuggestion } from '../../types/campus';

type AdminSection =
  | 'students'
  | 'announcements'
  | 'locations'
  | 'events'
  | 'mentorship'
  | 'feedback'
  | 'lost-found'
  | 'marketplace'
  | 'canteen'
  | 'sustainability';

const NAV_ITEMS: Array<{ id: AdminSection; label: string; icon: typeof Users }> = [
  { id: 'students', label: 'Student management', icon: Users },
  { id: 'announcements', label: 'Announcements', icon: Bell },
  { id: 'locations', label: 'Campus locations', icon: MapPin },
  { id: 'events', label: 'Event management', icon: Calendar },
  { id: 'mentorship', label: 'Mentorship requests', icon: UserCheck },
  { id: 'feedback', label: 'Student feedback', icon: Megaphone },
  { id: 'lost-found', label: 'Lost-and-found moderation', icon: Search },
  { id: 'marketplace', label: 'Marketplace moderation', icon: ShoppingBag },
  { id: 'canteen', label: 'Canteen orders', icon: Coffee },
  { id: 'sustainability', label: 'Sustainability challenges', icon: Leaf },
];

export default function AdminDashboardPage() {
  const [section, setSection] = useState<AdminSection>('students');

  const profile = useCampusStore((s) => s.profile);
  const announcements = useCampusStore((s) => s.announcements);
  const locations = useCampusStore((s) => s.locations);
  const events = useCampusStore((s) => s.events);
  const mentorshipRequests = useCampusStore((s) => s.mentorshipRequests);
  const updateMentorshipStatus = useCampusStore((s) => s.updateMentorshipRequestStatus);
  const suggestions = useCampusStore((s) => s.suggestions);
  const updateSuggestionStatus = useCampusStore((s) => s.updateSuggestionStatus);
  const lostFoundItems = useCampusStore((s) => s.lostFoundItems);
  const updateLostFoundStatus = useCampusStore((s) => s.updateLostFoundStatus);
  const listings = useCampusStore((s) => s.listings);
  const updateListingStatus = useCampusStore((s) => s.updateListingStatus);
  const canteenOrders = useCampusStore((s) => s.canteenOrders);
  const advanceCanteenStatus = useCampusStore((s) => s.advanceSimulatedOrderStatus);
  const challenges = useCampusStore((s) => s.challenges);

  const demoStudents = [
    { id: profile.id, name: profile.name, roll: profile.rollNumber, dept: profile.department, year: `Year ${profile.year}`, status: 'Active (Demo)' },
    { id: 'stu-02', name: 'Rhea Sengupta', roll: 'CS22B019', dept: 'Computer Science & Engineering', year: 'Year 4', status: 'Mentor' },
    { id: 'stu-03', name: 'Ananya Verma', roll: 'DES23B014', dept: 'Design & Human Factors', year: 'Year 3', status: 'Active' },
    { id: 'stu-04', name: 'Kabir Malhotra', roll: 'EC22B052', dept: 'Electronics & Communication', year: 'Year 4', status: 'Mentor' },
  ];

  return (
    <ModuleShell accentColor="#85caff">
      <ModuleHeader
        eyebrow="ADMINISTRATION WORKSPACE · PHASE 2 LAYOUT"
        title="CampusMate Admin Console"
        subtitle="Clarity-first moderation and operational layouts across all campus services. Role-based authorization and live database mutations belong to Phase 4."
        badge={<span className="cm-badge cm-badge--warning">Demo Tables · No Live Auth</span>}
      />

      <GlassNotification
        tone="info"
        title="Administrative Layout Preview"
        description="Controls update in-memory demonstration state only. Production permissions, audit logs, and Supabase RLS policies arrive in Phase 4."
      />

      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'minmax(220px, 260px) minmax(0, 1fr)',
          gap: 20,
          alignItems: 'start',
        }}
        className="cm-admin-layout"
      >
        <GlassPanel padding={12} style={{ display: 'grid', gap: 4 }}>
          <div className="cm-mono-label" style={{ padding: '6px 10px' }}>Admin Sections</div>
          {NAV_ITEMS.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSection(item.id)}
                style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 10,
                  padding: '10px 12px',
                  borderRadius: 10,
                  textAlign: 'left',
                  fontSize: 13,
                  background: active ? 'rgba(133, 202, 255, 0.16)' : 'transparent',
                  border: active ? '1px solid rgba(133, 202, 255, 0.35)' : '1px solid transparent',
                  color: active ? '#ffffff' : 'var(--cm-muted)',
                }}
              >
                <item.icon size={15} style={{ color: active ? '#85caff' : undefined }} />
                <span>{item.label}</span>
              </button>
            );
          })}
        </GlassPanel>

        <GlassPanel variant="elevated" padding={20} style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h2 style={{ margin: 0, fontSize: 19, fontWeight: 500 }}>
              {NAV_ITEMS.find((i) => i.id === section)?.label}
            </h2>
            <span className="cm-badge">Local Demo Records</span>
          </div>

          {section === 'students' && (
            <GlassTable
              rows={demoStudents}
              rowKey={(r) => r.id}
              columns={[
                { key: 'roll', header: 'Roll No.', render: (r) => r.roll },
                { key: 'name', header: 'Student Name', render: (r) => r.name },
                { key: 'dept', header: 'Department', render: (r) => r.dept },
                { key: 'year', header: 'Year', render: (r) => r.year },
                { key: 'status', header: 'Role', render: (r) => <span className="cm-badge">{r.status}</span> },
              ]}
            />
          )}

          {section === 'announcements' && (
            <GlassTable
              rows={announcements}
              rowKey={(r) => r.id}
              columns={[
                { key: 'title', header: 'Title', render: (r) => r.title },
                { key: 'cat', header: 'Category', render: (r) => <span className="cm-badge">{r.category}</span> },
                { key: 'author', header: 'Author', render: (r) => r.author },
                { key: 'date', header: 'Published', render: (r) => r.publishedAt },
              ]}
            />
          )}

          {section === 'locations' && (
            <GlassTable
              rows={locations}
              rowKey={(r) => r.id}
              columns={[
                { key: 'code', header: 'Code', render: (r) => <strong>{r.code}</strong> },
                { key: 'name', header: 'Building / Facility', render: (r) => r.name },
                { key: 'cat', header: 'Category', render: (r) => <span className="cm-badge">{r.category}</span> },
                { key: 'hours', header: 'Hours', render: (r) => r.openHours },
              ]}
            />
          )}

          {section === 'events' && (
            <GlassTable
              rows={events}
              rowKey={(r) => r.id}
              columns={[
                { key: 'title', header: 'Event', render: (r) => r.title },
                { key: 'cat', header: 'Category', render: (r) => <span className="cm-badge">{r.category}</span> },
                { key: 'date', header: 'Schedule', render: (r) => `${r.dateLabel} · ${r.venue}` },
                { key: 'cap', header: 'Seats (Demo)', render: (r) => `${r.registeredCount}/${r.capacity}` },
              ]}
            />
          )}

          {section === 'mentorship' && (
            <GlassTable
              rows={mentorshipRequests}
              rowKey={(r) => r.id}
              columns={[
                { key: 'student', header: 'Student', render: (r) => `${r.studentName} (${r.studentDept})` },
                { key: 'topic', header: 'Topic', render: (r) => r.topic },
                { key: 'status', header: 'Status', render: (r) => <span className="cm-badge">{r.status}</span> },
                {
                  key: 'actions',
                  header: 'Demo Action',
                  render: (r) => (
                    <GlassButton size="sm" onClick={() => updateMentorshipStatus(r.id, 'Scheduled')}>
                      Mark Scheduled
                    </GlassButton>
                  ),
                },
              ]}
            />
          )}

          {section === 'feedback' && (
            <GlassTable
              rows={suggestions}
              rowKey={(r) => r.id}
              columns={[
                { key: 'title', header: 'Suggestion', render: (r) => r.title },
                { key: 'cat', header: 'Category', render: (r) => <span className="cm-badge">{r.category}</span> },
                { key: 'votes', header: 'Votes', render: (r) => r.votes },
                { key: 'status', header: 'Status', render: (r) => <span className="cm-badge">{r.status}</span> },
                {
                  key: 'act',
                  header: 'Set Status',
                  render: (r) => {
                    const next: Record<StudentSuggestion['status'], StudentSuggestion['status']> = {
                      'Under Review': 'Planned',
                      Planned: 'In Progress',
                      'In Progress': 'Implemented',
                      Implemented: 'Under Review',
                    };
                    return (
                      <GlassButton
                        size="sm"
                        onClick={() => updateSuggestionStatus(r.id, next[r.status], 'Updated via Admin Demo Console.')}
                      >
                        Advance
                      </GlassButton>
                    );
                  },
                },
              ]}
            />
          )}

          {section === 'lost-found' && (
            <GlassTable
              rows={lostFoundItems}
              rowKey={(r) => r.id}
              columns={[
                { key: 'title', header: 'Item', render: (r) => r.title },
                { key: 'loc', header: 'Location', render: (r) => r.location },
                { key: 'status', header: 'Status', render: (r) => <span className="cm-badge">{r.status}</span> },
                {
                  key: 'act',
                  header: 'Moderation',
                  render: (r) => {
                    const next: Record<LostFoundItem['status'], LostFoundItem['status']> = {
                      Lost: 'Found',
                      Found: 'Claimed',
                      Claimed: 'Returned',
                      Returned: 'Returned',
                    };
                    return (
                      <GlassButton size="sm" onClick={() => updateLostFoundStatus(r.id, next[r.status])}>
                        Mark {next[r.status]}
                      </GlassButton>
                    );
                  },
                },
              ]}
            />
          )}

          {section === 'marketplace' && (
            <GlassTable
              rows={listings}
              rowKey={(r) => r.id}
              columns={[
                { key: 'title', header: 'Listing', render: (r) => r.title },
                { key: 'seller', header: 'Seller', render: (r) => r.sellerName },
                { key: 'price', header: 'Price', render: (r) => `₹${r.priceInr}` },
                { key: 'status', header: 'Status', render: (r) => <span className="cm-badge">{r.status}</span> },
                {
                  key: 'act',
                  header: 'Moderation',
                  render: (r) => (
                    <GlassButton
                      size="sm"
                      onClick={() => updateListingStatus(r.id, r.status === 'Available' ? 'Reserved' : 'Available')}
                    >
                      Toggle Status
                    </GlassButton>
                  ),
                },
              ]}
            />
          )}

          {section === 'canteen' && (
            <GlassTable
              rows={canteenOrders}
              rowKey={(r) => r.id}
              columns={[
                { key: 'token', header: 'Token', render: (r) => <strong>{r.token}</strong> },
                { key: 'items', header: 'Items', render: (r) => r.items.map((i) => `${i.quantity}× ${i.name}`).join(', ') },
                { key: 'total', header: 'Total', render: (r) => `₹${r.totalInr}` },
                { key: 'status', header: 'Status', render: (r) => <span className="cm-badge">{r.status}</span> },
                {
                  key: 'act',
                  header: 'Queue Control',
                  render: (r) => (
                    <GlassButton size="sm" disabled={r.status === 'Collected'} onClick={() => advanceCanteenStatus(r.id)}>
                      Advance Step
                    </GlassButton>
                  ),
                },
              ]}
            />
          )}

          {section === 'sustainability' && (
            <GlassTable
              rows={challenges}
              rowKey={(r) => r.id}
              columns={[
                { key: 'title', header: 'Challenge', render: (r) => r.title },
                { key: 'cat', header: 'Category', render: (r) => <span className="cm-badge">{r.category}</span> },
                { key: 'pts', header: 'Points', render: (r) => `+${r.points}` },
                { key: 'part', header: 'Participants', render: (r) => r.participants },
              ]}
            />
          )}
        </GlassPanel>
      </div>
    </ModuleShell>
  );
}
