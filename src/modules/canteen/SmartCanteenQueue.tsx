import { useMemo, useState } from 'react';
import { CheckCircle2, Clock, Minus, Plus, ShoppingBag, Sparkles, Utensils } from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  EmptyState,
  GlassButton,
  GlassCard,
  GlassIconButton,
  GlassNotification,
  GlassPanel,
  GlassSearch,
  GlassTabs,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { CanteenItem, CanteenOrder } from '../../types/campus';

const FOOD_CATEGORIES: Array<'All' | CanteenItem['category']> = [
  'All',
  'Breakfast',
  'Meals',
  'Snacks',
  'Beverages',
  'Desserts',
];

const QUEUE_STEPS: CanteenOrder['status'][] = ['Queued', 'Preparing', 'Ready for Pickup', 'Collected'];

export default function SmartCanteenQueue() {
  const items = useCampusStore((s) => s.canteenItems);
  const cart = useCampusStore((s) => s.cart);
  const orders = useCampusStore((s) => s.canteenOrders);
  const addToCart = useCampusStore((s) => s.addToCart);
  const updateCartQty = useCampusStore((s) => s.updateCartQty);
  const placeSimulatedOrder = useCampusStore((s) => s.placeSimulatedOrder);
  const advanceStatus = useCampusStore((s) => s.advanceSimulatedOrderStatus);

  const [category, setCategory] = useState<'All' | CanteenItem['category']>('All');
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState<'menu' | 'orders'>('menu');
  const [latestOrder, setLatestOrder] = useState<CanteenOrder | null>(orders[0] ?? null);

  const filteredMenu = useMemo(() => {
    return items.filter((it) => {
      if (category !== 'All' && it.category !== category) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return it.name.toLowerCase().includes(q) || it.description.toLowerCase().includes(q);
    });
  }, [items, category, query]);

  const cartDetails = useMemo(() => {
    return cart
      .map((line) => {
        const item = items.find((i) => i.id === line.itemId);
        return item ? { ...item, quantity: line.quantity } : null;
      })
      .filter((x): x is CanteenItem & { quantity: number } => Boolean(x));
  }, [cart, items]);

  const cartTotal = cartDetails.reduce((s, l) => s + l.priceInr * l.quantity, 0);
  const activeOrder = orders.find((o) => o.status !== 'Collected') ?? latestOrder ?? orders[0];

  const handlePlaceOrder = () => {
    const placed = placeSimulatedOrder();
    if (placed) {
      setLatestOrder(placed);
      setTab('orders');
    }
  };

  return (
    <ModuleShell accentColor="#ffb08f">
      <ModuleHeader
        eyebrow="SMART CANTEEN QUEUE · SIMULATED PICKUP"
        moduleNumber="10"
        title="More lunch. Less waiting."
        subtitle="Browse Atrium Canteen menus, build a local pickup tray, and preview queue token progress."
        badge={<span className="cm-badge">Simulated Queue · No Real Payments</span>}
        actions={
          <GlassTabs
            value={tab}
            onChange={setTab}
            tabs={[
              { value: 'menu', label: 'Menu & Cart', badge: items.length },
              { value: 'orders', label: 'Queue & Orders', badge: orders.length },
            ]}
          />
        }
      />

      <GlassNotification
        tone="warning"
        title="Simulated Canteen Queue"
        description="Wait times, queue tokens (#C-118+), and order progress steps are local Phase 2 simulations — not connected to live kitchen POS or payment gateways."
      />

      {/* Intuitive Queue Progress Banner */}
      {activeOrder && (
        <GlassPanel variant="elevated" style={{ display: 'grid', gap: 16 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', justifyContent: 'space-between', alignItems: 'center', gap: 12 }}>
            <div>
              <span className="cm-mono-label">ACTIVE SIMULATED TOKEN</span>
              <div style={{ display: 'flex', alignItems: 'baseline', gap: 12, marginTop: 4 }}>
                <span style={{ fontSize: 28, fontWeight: 600, color: '#ffb08f' }}>{activeOrder.token}</span>
                <span style={{ fontSize: 13, color: 'var(--cm-muted)' }}>{activeOrder.counterName}</span>
              </div>
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
              {activeOrder.status !== 'Collected' && (
                <div style={{ textAlign: 'right' }}>
                  <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>Estimated wait (Simulated)</div>
                  <div style={{ fontSize: 18, fontWeight: 600, display: 'inline-flex', alignItems: 'center', gap: 6 }}>
                    <Clock size={15} style={{ color: '#ffb08f' }} /> {activeOrder.estimatedWaitMinutes} mins
                  </div>
                </div>
              )}
              {activeOrder.status !== 'Collected' && (
                <GlassButton size="sm" variant="accent" onClick={() => advanceStatus(activeOrder.id)}>
                  Simulate Next Step
                </GlassButton>
              )}
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, minmax(0, 1fr))', gap: 10 }}>
            {QUEUE_STEPS.map((step, idx) => {
              const currentIdx = QUEUE_STEPS.indexOf(activeOrder.status);
              const reached = idx <= currentIdx;
              return (
                <div
                  key={step}
                  style={{
                    padding: '10px 12px',
                    borderRadius: 12,
                    border: reached ? '1px solid rgba(255, 176, 143, 0.45)' : '1px solid rgba(255,255,255,0.08)',
                    background: reached ? 'rgba(255, 176, 143, 0.14)' : 'rgba(255,255,255,0.02)',
                  }}
                >
                  <div style={{ fontSize: 10, color: 'var(--cm-muted)' }}>Step 0{idx + 1}</div>
                  <div style={{ fontSize: 12.5, fontWeight: reached ? 600 : 400, marginTop: 2 }}>{step}</div>
                </div>
              );
            })}
          </div>
        </GlassPanel>
      )}

      {tab === 'menu' ? (
        <div className="cm-grid-aside">
          <div style={{ display: 'grid', gap: 16 }}>
            <GlassPanel padding={14} style={{ display: 'grid', gap: 12 }}>
              <GlassSearch
                value={query}
                onChange={setQuery}
                placeholder="Search dosa, paneer roll, filter coffee..."
                ariaLabel="Search canteen menu"
              />
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {FOOD_CATEGORIES.map((cat) => (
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

            {filteredMenu.length === 0 ? (
              <EmptyState title="No menu items found" description="Try another category or search term." />
            ) : (
              <div className="cm-grid-2">
                {filteredMenu.map((item) => {
                  const inCart = cart.find((c) => c.itemId === item.id);
                  return (
                    <GlassCard key={item.id} accentColor={item.accentTint} tilt style={{ display: 'grid', gap: 12 }}>
                      <div
                        style={{
                          height: 82,
                          borderRadius: 12,
                          padding: 12,
                          background: `linear-gradient(135deg, ${item.accentTint}2e, rgba(23, 21, 43, 0.85))`,
                          border: '1px solid rgba(255,255,255,0.08)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'flex-start',
                        }}
                      >
                        <span className="cm-badge">{item.category}</span>
                        {item.popular && (
                          <span className="cm-badge cm-badge--accent">
                            <Sparkles size={11} /> Popular
                          </span>
                        )}
                      </div>

                      <div>
                        <h3 style={{ margin: '0 0 4px', fontSize: 16, fontWeight: 600 }}>{item.name}</h3>
                        <p style={{ margin: 0, fontSize: 12.5, color: 'var(--cm-muted)', lineHeight: 1.5 }}>
                          {item.description}
                        </p>
                      </div>

                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', fontSize: 12, color: '#d0cae4' }}>
                        <span>{item.calories} · ~{item.prepMinutes} mins</span>
                        <span style={{ fontSize: 18, fontWeight: 600, color: 'var(--cm-pearl)' }}>₹{item.priceInr}</span>
                      </div>

                      {inCart ? (
                        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 10 }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                            <GlassIconButton size="sm" label={`Decrease ${item.name}`} onClick={() => updateCartQty(item.id, -1)}>
                              <Minus size={14} />
                            </GlassIconButton>
                            <span style={{ fontSize: 14, fontWeight: 600, minWidth: 20, textAlign: 'center' }}>
                              {inCart.quantity}
                            </span>
                            <GlassIconButton size="sm" label={`Increase ${item.name}`} onClick={() => updateCartQty(item.id, 1)}>
                              <Plus size={14} />
                            </GlassIconButton>
                          </div>
                          <span style={{ fontSize: 13, color: '#ffb08f', fontWeight: 600 }}>
                            ₹{inCart.quantity * item.priceInr}
                          </span>
                        </div>
                      ) : (
                        <GlassButton size="sm" variant="default" onClick={() => addToCart(item.id)} iconLeft={<Plus size={14} />}>
                          Add to Tray
                        </GlassButton>
                      )}
                    </GlassCard>
                  );
                })}
              </div>
            )}
          </div>

          {/* Order Tray Summary */}
          <GlassPanel variant="elevated" style={{ display: 'grid', gap: 16, position: 'sticky', top: 96 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <span className="cm-mono-label">ORDER SUMMARY</span>
                <h2 style={{ margin: '4px 0 0', fontSize: 18, fontWeight: 500 }}>Your Canteen Tray</h2>
              </div>
              <ShoppingBag size={18} style={{ color: '#ffb08f' }} />
            </div>

            {cartDetails.length === 0 ? (
              <div style={{ padding: '22px 0', textAlign: 'center', fontSize: 13, color: 'var(--cm-muted)' }}>
                Your tray is empty. Add items from the canteen menu.
              </div>
            ) : (
              <>
                <div style={{ display: 'grid', gap: 10 }}>
                  {cartDetails.map((line) => (
                    <div
                      key={line.id}
                      style={{
                        display: 'flex',
                        justifyContent: 'space-between',
                        alignItems: 'center',
                        gap: 10,
                        paddingBottom: 10,
                        borderBottom: '1px solid rgba(255,255,255,0.07)',
                      }}
                    >
                      <div style={{ minWidth: 0 }}>
                        <div style={{ fontSize: 13, fontWeight: 500 }}>{line.name}</div>
                        <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>
                          ₹{line.priceInr} × {line.quantity}
                        </div>
                      </div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                        <GlassIconButton size="sm" label="Remove one" onClick={() => updateCartQty(line.id, -1)}>
                          <Minus size={12} />
                        </GlassIconButton>
                        <GlassIconButton size="sm" label="Add one" onClick={() => updateCartQty(line.id, 1)}>
                          <Plus size={12} />
                        </GlassIconButton>
                      </div>
                    </div>
                  ))}
                </div>

                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'baseline' }}>
                  <span style={{ fontSize: 13, color: 'var(--cm-muted)' }}>Simulated Total</span>
                  <span style={{ fontSize: 22, fontWeight: 600 }}>₹{cartTotal}</span>
                </div>

                <GlassButton variant="primary" onClick={handlePlaceOrder} iconLeft={<Utensils size={15} />}>
                  Generate Queue Token (Demo)
                </GlassButton>
              </>
            )}
          </GlassPanel>
        </div>
      ) : (
        <div className="cm-grid-2">
          {orders.map((ord) => (
            <GlassCard key={ord.id} accentColor="#ffb08f" style={{ display: 'grid', gap: 12 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <div>
                  <span style={{ fontSize: 20, fontWeight: 600, color: '#ffb08f' }}>{ord.token}</span>
                  <div style={{ fontSize: 12, color: 'var(--cm-muted)' }}>{ord.placedAt} · {ord.counterName}</div>
                </div>
                <span className={`cm-badge ${ord.status === 'Collected' ? 'cm-badge--success' : 'cm-badge--accent'}`}>
                  {ord.status === 'Collected' && <CheckCircle2 size={12} />} {ord.status}
                </span>
              </div>
              <div style={{ display: 'grid', gap: 4, fontSize: 13 }}>
                {ord.items.map((it) => (
                  <div key={it.itemId} style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <span>{it.quantity}× {it.name}</span>
                    <span>₹{it.priceInr * it.quantity}</span>
                  </div>
                ))}
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', paddingTop: 8, borderTop: '1px solid rgba(255,255,255,0.08)', fontWeight: 600 }}>
                <span>Total</span>
                <span>₹{ord.totalInr}</span>
              </div>
            </GlassCard>
          ))}
        </div>
      )}
    </ModuleShell>
  );
}
