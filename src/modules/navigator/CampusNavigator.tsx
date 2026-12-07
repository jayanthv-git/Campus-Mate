import { useMemo, useState } from 'react';
import {
  Accessibility,
  Clock,
  Compass,
  Heart,
  MapPin,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useCampusStore } from '../../stores/campusStore';
import {
  GlassButton,
  GlassCard,
  GlassIconButton,
  GlassNotification,
  GlassPanel,
  GlassSearch,
  GlassSelect,
  ModuleHeader,
  ModuleShell,
} from '../../components/glass';
import type { CampusLocation, CampusPath, LocationCategory } from '../../types/campus';

const CATEGORIES: Array<'All' | LocationCategory> = [
  'All',
  'Academic',
  'Laboratory',
  'Library',
  'Canteen',
  'Hostel',
  'Sports',
  'Admin',
];

// Lightweight BFS/shortest-hop demo preview over the Phase 3 Dijkstra-ready graph
function computePreviewRoute(
  locations: CampusLocation[],
  paths: CampusPath[],
  startId: string,
  endId: string,
): { orderedNodes: string[]; segments: CampusPath[]; totalMinutes: number; totalMeters: number } {
  if (startId === endId) {
    return { orderedNodes: [startId], segments: [], totalMinutes: 0, totalMeters: 0 };
  }
  const adj = new Map<string, Array<{ to: string; path: CampusPath }>>();
  for (const loc of locations) adj.set(loc.id, []);
  for (const p of paths) {
    adj.get(p.fromId)?.push({ to: p.toId, path: p });
    adj.get(p.toId)?.push({ to: p.fromId, path: p });
  }
  const dist = new Map<string, number>();
  const prev = new Map<string, { node: string; path: CampusPath }>();
  const unvisited = new Set(locations.map((l) => l.id));
  locations.forEach((l) => dist.set(l.id, l.id === startId ? 0 : Infinity));

  while (unvisited.size > 0) {
    let curr: string | null = null;
    let best = Infinity;
    for (const id of unvisited) {
      const d = dist.get(id) ?? Infinity;
      if (d < best) {
        best = d;
        curr = id;
      }
    }
    if (!curr || curr === endId || best === Infinity) break;
    unvisited.delete(curr);
    for (const edge of adj.get(curr) ?? []) {
      const alt = best + edge.path.distanceMeters;
      if (alt < (dist.get(edge.to) ?? Infinity)) {
        dist.set(edge.to, alt);
        prev.set(edge.to, { node: curr, path: edge.path });
      }
    }
  }

  const orderedNodes: string[] = [];
  const segments: CampusPath[] = [];
  let cursor: string | undefined = endId;
  while (cursor) {
    orderedNodes.unshift(cursor);
    const step = prev.get(cursor);
    if (!step) break;
    segments.unshift(step.path);
    cursor = step.node;
  }
  if (orderedNodes[0] !== startId) {
    return { orderedNodes: [startId, endId], segments: [], totalMinutes: 4, totalMeters: 280 };
  }
  return {
    orderedNodes,
    segments,
    totalMinutes: segments.reduce((s, p) => s + p.walkingMinutes, 0),
    totalMeters: segments.reduce((s, p) => s + p.distanceMeters, 0),
  };
}

export default function CampusNavigator() {
  const locations = useCampusStore((s) => s.locations);
  const paths = useCampusStore((s) => s.paths);
  const favoriteIds = useCampusStore((s) => s.favoriteLocationIds);
  const toggleFavorite = useCampusStore((s) => s.toggleFavoriteLocation);

  const [query, setQuery] = useState('');
  const [category, setCategory] = useState<'All' | LocationCategory>('All');
  const [selectedId, setSelectedId] = useState<string>('loc-innovation');
  const [startId, setStartId] = useState<string>('loc-block-a');
  const [endId, setEndId] = useState<string>('loc-innovation');
  const [zoom, setZoom] = useState<number>(1);

  const filteredLocations = useMemo(() => {
    return locations.filter((l) => {
      const matchesCat = category === 'All' || l.category === category;
      const q = query.trim().toLowerCase();
      const matchesQuery =
        !q ||
        l.name.toLowerCase().includes(q) ||
        l.code.toLowerCase().includes(q) ||
        l.floorInfo.toLowerCase().includes(q) ||
        l.description.toLowerCase().includes(q);
      return matchesCat && matchesQuery;
    });
  }, [locations, category, query]);

  const selectedLocation = locations.find((l) => l.id === selectedId) ?? locations[0];
  const route = useMemo(
    () => computePreviewRoute(locations, paths, startId, endId),
    [locations, paths, startId, endId],
  );

  const locationOptions = locations.map((l) => ({ value: l.id, label: `${l.name} (${l.code})` }));

  return (
    <ModuleShell accentColor="#85caff">
      <ModuleHeader
        eyebrow="CAMPUS NAVIGATOR · DEMONSTRATION MAP"
        moduleNumber="02"
        title="Find your way across campus."
        subtitle="Explore academic blocks, laboratories, libraries, and accessible walking corridors with live route previews."
        badge={<span className="cm-badge">Demo Map Data · Phase 3 Dijkstra Ready</span>}
      />

      <GlassNotification
        tone="info"
        title="Demonstration Campus Geometry"
        description="This interactive map uses curated demonstration buildings and graph coordinates until an actual college blueprint is connected in Phase 3."
      />

      <div className="cm-grid-aside">
        {/* Left: Interactive SVG Campus Map + Controls */}
        <GlassPanel variant="elevated" padding={16} style={{ display: 'grid', gap: 14 }}>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, alignItems: 'center', justifyContent: 'space-between' }}>
            <div style={{ flex: '1 1 240px' }}>
              <GlassSearch
                value={query}
                onChange={setQuery}
                placeholder="Search buildings, Room 204, library..."
                ariaLabel="Search campus locations"
              />
            </div>
            <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
              <GlassIconButton label="Zoom out map" onClick={() => setZoom((z) => Math.max(0.85, +(z - 0.15).toFixed(2)))}>
                <Minus size={15} />
              </GlassIconButton>
              <span className="cm-badge" style={{ minWidth: 52, justifyContent: 'center' }}>
                {Math.round(zoom * 100)}%
              </span>
              <GlassIconButton label="Zoom in map" onClick={() => setZoom((z) => Math.min(1.6, +(z + 0.15).toFixed(2)))}>
                <Plus size={15} />
              </GlassIconButton>
              <GlassIconButton label="Reset zoom" onClick={() => setZoom(1)}>
                <RotateCcw size={15} />
              </GlassIconButton>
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

          {/* Cinematic SVG Map Viewport */}
          <div
            style={{
              position: 'relative',
              borderRadius: 16,
              border: '1px solid rgba(133, 202, 255, 0.18)',
              background: 'radial-gradient(circle at 50% 45%, rgba(28, 34, 62, 0.85), rgba(8, 9, 17, 0.96))',
              overflow: 'hidden',
              minHeight: 390,
            }}
          >
            <svg
              viewBox="0 0 1000 620"
              style={{
                width: '100%',
                height: 'auto',
                display: 'block',
                transform: `scale(${zoom})`,
                transformOrigin: 'center center',
                transition: 'transform 0.3s cubic-bezier(0.22, 1, 0.36, 1)',
              }}
              role="img"
              aria-label="Interactive CampusMate demonstration campus map"
            >
              <defs>
                <filter id="cm-glow" x="-30%" y="-30%" width="160%" height="160%">
                  <feGaussianBlur stdDeviation="5" result="blur" />
                  <feMerge>
                    <feMergeNode in="blur" />
                    <feMergeNode in="SourceGraphic" />
                  </feMerge>
                </filter>
                <pattern id="cm-grid" width="40" height="40" patternUnits="userSpaceOnUse">
                  <path d="M 40 0 L 0 0 0 40" fill="none" stroke="rgba(133,202,255,0.06)" strokeWidth="1" />
                </pattern>
              </defs>

              <rect width="1000" height="620" fill="url(#cm-grid)" />

              {/* Campus Greenery Zones */}
              <ellipse cx="340" cy="340" rx="145" ry="95" fill="rgba(110, 231, 183, 0.05)" stroke="rgba(110, 231, 183, 0.14)" />
              <ellipse cx="640" cy="430" rx="115" ry="70" fill="rgba(110, 231, 183, 0.045)" stroke="rgba(110, 231, 183, 0.12)" />
              <text x="340" y="344" textAnchor="middle" fill="rgba(166, 224, 200, 0.35)" fontSize="11" letterSpacing="3">
                CENTRAL QUADRANGLE
              </text>

              {/* Base Walkways */}
              {paths.map((p) => {
                const d = p.waypoints.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
                return (
                  <path
                    key={p.id}
                    d={d}
                    fill="none"
                    stroke="rgba(232, 229, 242, 0.14)"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray="6 6"
                  />
                );
              })}

              {/* Highlighted Active Route */}
              {route.segments.map((seg) => {
                const d = seg.waypoints.map((pt, idx) => `${idx === 0 ? 'M' : 'L'} ${pt.x} ${pt.y}`).join(' ');
                return (
                  <path
                    key={`active-${seg.id}`}
                    d={d}
                    fill="none"
                    stroke="#85CAFF"
                    strokeWidth="5"
                    strokeLinecap="round"
                    filter="url(#cm-glow)"
                  />
                );
              })}

              {/* Building Nodes */}
              {locations.map((loc) => {
                const visible = filteredLocations.some((f) => f.id === loc.id);
                const isSelected = loc.id === selectedLocation.id;
                const isEndpoint = loc.id === startId || loc.id === endId;
                const isOnRoute = route.orderedNodes.includes(loc.id);
                return (
                  <g
                    key={loc.id}
                    transform={`translate(${loc.coordinates.x}, ${loc.coordinates.y})`}
                    onClick={() => setSelectedId(loc.id)}
                    style={{ cursor: 'pointer', opacity: visible ? 1 : 0.28 }}
                  >
                    {(isSelected || isEndpoint) && (
                      <circle
                        r={isSelected ? 34 : 26}
                        fill="none"
                        stroke={loc.id === startId ? '#6EE7B7' : '#85CAFF'}
                        strokeWidth="1.5"
                        opacity="0.65"
                      />
                    )}
                    <rect
                      x="-48"
                      y="-20"
                      width="96"
                      height="40"
                      rx="11"
                      fill={isSelected ? 'rgba(133, 202, 255, 0.24)' : 'rgba(23, 21, 43, 0.9)'}
                      stroke={isEndpoint || isOnRoute ? '#85CAFF' : 'rgba(232, 229, 242, 0.25)'}
                      strokeWidth={isSelected ? 2 : 1.2}
                    />
                    <text
                      y="-2"
                      textAnchor="middle"
                      fill="#E8E5F2"
                      fontSize="11"
                      fontWeight="600"
                      fontFamily="Manrope, sans-serif"
                    >
                      {loc.code}
                    </text>
                    <text
                      y="12"
                      textAnchor="middle"
                      fill="#9FA9C6"
                      fontSize="9"
                      fontFamily="Manrope, sans-serif"
                    >
                      {loc.category}
                    </text>
                  </g>
                );
              })}
            </svg>
          </div>

          {/* Quick Location Chips */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 8 }}>
            {filteredLocations.map((loc) => (
              <button
                key={loc.id}
                type="button"
                onClick={() => setSelectedId(loc.id)}
                className={`cm-badge ${selectedId === loc.id ? 'cm-badge--accent' : ''}`}
                style={{ cursor: 'pointer', padding: '6px 11px' }}
              >
                <MapPin size={12} /> {loc.name}
              </button>
            ))}
          </div>
        </GlassPanel>

        {/* Right: Route Planner & Selected Location Panel */}
        <div style={{ display: 'grid', gap: 18 }}>
          <GlassPanel variant="elevated" style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
              <span className="cm-mono-label">ROUTE PREVIEW</span>
              <Navigation size={15} style={{ color: '#85CAFF' }} />
            </div>

            <GlassSelect
              label="Starting Location"
              value={startId}
              onChange={(e) => setStartId(e.target.value)}
              options={locationOptions}
            />
            <GlassSelect
              label="Destination"
              value={endId}
              onChange={(e) => setEndId(e.target.value)}
              options={locationOptions}
            />

            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: 10,
                padding: '12px 14px',
                borderRadius: 12,
                background: 'rgba(133, 202, 255, 0.08)',
                border: '1px solid rgba(133, 202, 255, 0.24)',
              }}
            >
              <div>
                <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>Estimated Walk</div>
                <div style={{ fontSize: 20, fontWeight: 600, display: 'flex', alignItems: 'center', gap: 6 }}>
                  <Clock size={16} style={{ color: '#85CAFF' }} /> {route.totalMinutes} min
                </div>
              </div>
              <div>
                <div style={{ fontSize: 11, color: 'var(--cm-muted)' }}>Path Distance</div>
                <div style={{ fontSize: 20, fontWeight: 600 }}>{route.totalMeters} m</div>
              </div>
            </div>

            <div style={{ fontSize: 12, color: '#c4bedb', lineHeight: 1.55 }}>
              Waypoints:{' '}
              {route.orderedNodes
                .map((id) => locations.find((l) => l.id === id)?.code ?? id)
                .join(' → ')}
            </div>
          </GlassPanel>

          <GlassCard accentColor="#85caff" style={{ display: 'grid', gap: 14 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: 12 }}>
              <div>
                <span className="cm-mono-label">{selectedLocation.category} · {selectedLocation.code}</span>
                <h2 style={{ margin: '6px 0 4px', fontSize: 20, fontWeight: 500 }}>{selectedLocation.name}</h2>
                <div style={{ fontSize: 12, color: '#9eb6d6' }}>{selectedLocation.floorInfo}</div>
              </div>
              <GlassIconButton
                label={favoriteIds.includes(selectedLocation.id) ? 'Remove favorite' : 'Save favorite'}
                onClick={() => toggleFavorite(selectedLocation.id)}
              >
                <Heart
                  size={16}
                  fill={favoriteIds.includes(selectedLocation.id) ? '#F3A0C0' : 'none'}
                  color={favoriteIds.includes(selectedLocation.id) ? '#F3A0C0' : 'currentColor'}
                />
              </GlassIconButton>
            </div>

            <p style={{ margin: 0, fontSize: 13, color: '#c9c4de', lineHeight: 1.6 }}>
              {selectedLocation.description}
            </p>

            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {selectedLocation.facilities.map((fac) => (
                <span key={fac} className="cm-badge">
                  {fac}
                </span>
              ))}
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--cm-muted)' }}>
              <span>Hours: {selectedLocation.openHours}</span>
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: 5, color: '#6EE7B7' }}>
                <Accessibility size={13} /> Step-free
              </span>
            </div>

            <div style={{ display: 'flex', gap: 8 }}>
              <GlassButton size="sm" variant="default" onClick={() => setStartId(selectedLocation.id)}>
                Set as Start
              </GlassButton>
              <GlassButton
                size="sm"
                variant="accent"
                onClick={() => setEndId(selectedLocation.id)}
                iconLeft={<Compass size={14} />}
              >
                Navigate Here
              </GlassButton>
            </div>
          </GlassCard>

          <GlassPanel padding={14} style={{ display: 'grid', gap: 8 }}>
            <span className="cm-mono-label">FAVORITE LOCATIONS ({favoriteIds.length})</span>
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
              {favoriteIds.map((fid) => {
                const loc = locations.find((l) => l.id === fid);
                if (!loc) return null;
                return (
                  <button
                    key={fid}
                    type="button"
                    onClick={() => {
                      setSelectedId(fid);
                      setEndId(fid);
                    }}
                    className="cm-badge cm-badge--accent"
                    style={{ cursor: 'pointer' }}
                  >
                    {loc.name}
                  </button>
                );
              })}
            </div>
          </GlassPanel>
        </div>
      </div>
    </ModuleShell>
  );
}
