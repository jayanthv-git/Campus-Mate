import { useEffect, useRef, useState, type CSSProperties } from 'react';
import {
  ArrowUpRight,
  ArrowLeft,
  ArrowRight,
  GraduationCap,
  Grid2X2,
  X,
  SlidersHorizontal,
  Pause,
  Play,
  MoveRight,
  User,
  Shield,
} from 'lucide-react';
import { useNavigate } from 'react-router';
import gsap from 'gsap';
import { modules } from '../../config/modules';
import { runtime, type Quality } from '../../config/scene';
import { useNavigation } from '../../stores/navigationStore';
import { skipIntro } from '../../animations/intro';

export function ExperienceUI({ fallback }: { fallback: boolean }) {
  const state = useNavigation();
  const navigate = useNavigate();
  const [indexOpen, setIndexOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [displayIndex, setDisplayIndex] = useState(state.activeIndex);
  const module = modules[displayIndex];
  const isExplore = state.section === 1;
  const content = useRef<HTMLDivElement>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const settings = useRef<HTMLDialogElement>(null);
  const initial = useRef(true);
  const lastFocus = useRef<HTMLElement | null>(null);

  useEffect(() => {
    if (initial.current) {
      initial.current = false;
      return;
    }
    if (!content.current) return;
    const animation = gsap
      .timeline()
      .to(content.current, { opacity: 0, y: runtime.reduced ? 0 : -8, duration: runtime.reduced ? 0 : 0.16 })
      .call(() => setDisplayIndex(state.activeIndex))
      .fromTo(
        content.current,
        { opacity: 0, y: runtime.reduced ? 0 : 14 },
        { opacity: 1, y: 0, duration: runtime.reduced ? 0.01 : 0.55, ease: 'power2.out' },
      );
    return () => {
      animation.kill();
    };
  }, [state.activeIndex, isExplore]);

  useEffect(() => {
    const el = indexOpen ? dialog.current : settingsOpen ? settings.current : null;
    if (el) {
      lastFocus.current = document.activeElement as HTMLElement;
      el.showModal();
      return () => {
        el.close();
        lastFocus.current?.focus();
      };
    }
  }, [indexOpen, settingsOpen]);

  const home = () => {
    navigate('/');
    state.setSection(0);
  };
  const open = () => {
    navigate(`/modules/${modules[state.activeIndex].slug}`);
    state.setSection(1);
  };
  const choose = (i: number) => {
    state.select(i);
    state.setSection(1);
    setIndexOpen(false);
  };
  const openModuleFromIndex = (i: number) => {
    state.select(i, true);
    state.setSection(1);
    setIndexOpen(false);
    navigate(`/modules/${modules[i].slug}`);
  };

  return (
    <div
      className={`interface ${state.ready ? 'is-ready' : ''} ${isExplore ? 'is-exploring' : ''} ${fallback ? 'has-fallback' : ''}`}
      style={{ '--accent': module.color } as CSSProperties}
    >
      <a className="skip-link" href="#main-content">
        Skip to content
      </a>

      <header className="header">
        <button className="wordmark" onClick={home} aria-label="CampusMate home">
          <span className="brand-symbol">
            <GraduationCap size={25} strokeWidth={1.6} />
          </span>
          CampusMate
        </button>

        <nav aria-label="Main navigation">
          <button className={!isExplore ? 'nav-active' : ''} onClick={home}>
            The experience
          </button>
          <button className={isExplore ? 'nav-active' : ''} onClick={() => state.setSection(1)}>
            Explore modules <span className="nav-count">11</span>
          </button>
          <button onClick={() => navigate('/profile')}>Student profile</button>
          <button onClick={() => navigate('/login')}>Sign in</button>
        </nav>

        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <button className="index-button" onClick={() => setIndexOpen(true)} aria-haspopup="dialog">
            Campus index <Grid2X2 size={15} />
          </button>
        </div>
      </header>

      <main id="main-content" tabIndex={-1}>
        <section className="hero wrap" aria-label="CampusMate experience">
          <div className="hero-copy" ref={content}>
            {isExplore ? (
              <>
                <button className="back-link" onClick={home}>
                  <ArrowLeft size={14} /> Back to the experience
                </button>
                <div className="eyebrow">
                  <span className="status-dot" />
                  EXPLORE YOUR CAMPUS
                  <span className="eyebrow-number">{module.id} / 11</span>
                </div>
                <h1 className="module-heading">{module.name}</h1>
                <p className="module-short">{module.short}</p>
                <p className="description">{module.description}</p>
                <button className="primary" onClick={open}>
                  Open Module <ArrowUpRight size={18} />
                </button>
                {module.signature && (
                  <div className="signature-label">
                    <span>✧</span> A CampusMate signature
                  </div>
                )}
              </>
            ) : (
              <>
                <div className="eyebrow">
                  <span className="status-dot" /> A NEW DIMENSION OF CAMPUS LIFE
                </div>
                <h1>
                  Your entire <br />
                  campus.
                  <br />
                  <span>At your fingertips.</span>
                </h1>
                <p className="description">
                  A smarter way to explore, connect
                  <br className="desktop-break" /> and experience college life.
                </p>
                <button className="primary" onClick={() => state.setSection(1)}>
                  Explore CampusMate <ArrowUpRight size={19} />
                </button>
                <p className="hero-footnote">Eleven possibilities. One connected campus.</p>
              </>
            )}
          </div>

          {fallback ? (
            <section className="fallback-explorer" aria-label="2D module explorer">
              <p>2D experience · {module.id} / 11</p>
              <module.icon size={64} strokeWidth={1} />
              <h2>{module.name}</h2>
              <p>{module.description}</p>
              <button className="primary" onClick={open}>
                Open Module <ArrowUpRight size={17} />
              </button>
            </section>
          ) : (
            <div className="scene-caption">
              <span className="caption-line" />
              <span>POINT. EXPLORE. CONNECT.</span>
            </div>
          )}

          <div className="module-dock">
            <div className="dock-top">
              <span className="micro-label">IN YOUR ORBIT</span>
              <button onClick={() => setIndexOpen(true)} aria-label="View all eleven modules">
                View all <ArrowUpRight size={13} />
              </button>
            </div>
            <div className="dock-main">
              <span className="dock-icon">
                <module.icon size={24} strokeWidth={1.25} />
              </span>
              <button className="dock-title" onClick={open}>
                <span>{module.name}</span>
                <small>{module.signature ? 'CampusMate signature' : 'Made for your campus life'}</small>
              </button>
              <span className="counter" aria-live="polite" aria-atomic="true">
                <strong>{module.id}</strong>
                <span>/ 11</span>
              </span>
              <div className="arrows">
                <button aria-label="Previous module" onClick={() => state.step(-1)} disabled={state.transitioning}>
                  <ArrowLeft size={18} />
                </button>
                <button aria-label="Next module" onClick={() => state.step(1)} disabled={state.transitioning}>
                  <ArrowRight size={18} />
                </button>
              </div>
            </div>
            <div className="orbit-index" aria-label="Choose a module">
              {modules.map((m, i) => (
                <button
                  key={m.id}
                  aria-label={`Select ${m.name}`}
                  aria-current={i === state.activeIndex ? 'true' : undefined}
                  onClick={() => choose(i)}
                  disabled={state.transitioning}
                >
                  <span />
                </button>
              ))}
            </div>
          </div>
        </section>
      </main>

      <footer className="footer">
        <span className="tagline">Your Campus. Your Community. Your Companion.</span>
        <span className="control-hint">
          <kbd>←</kbd>
          <kbd>→</kbd> to explore <span className="hint-divider" /> scroll or swipe <MoveRight size={13} />
        </span>
        <button className="quality-button" onClick={() => setSettingsOpen(true)} aria-haspopup="dialog">
          <span className="quality-dot" />
          {state.quality} <SlidersHorizontal size={14} />
        </button>
      </footer>

      {!state.ready && (
        <div className="loader" role="status">
          <div className="loader-mark">
            <GraduationCap size={34} />
          </div>
          <span>Bringing your campus closer</span>
          <div className="loader-line" />
          <button onClick={skipIntro}>
            Skip intro <ArrowRight size={14} />
          </button>
        </div>
      )}

      <dialog
        ref={dialog}
        className="index-dialog"
        aria-label="Campus index"
        onCancel={() => setIndexOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setIndexOpen(false);
        }}
      >
        <div className="dialog-inner" data-scroll>
          <div className="dialog-head">
            <div>
              <span className="micro-label">THE CAMPUSMATE COLLECTION</span>
              <h2>Your campus, connected.</h2>
            </div>
            <button className="icon-button" onClick={() => setIndexOpen(false)} aria-label="Close campus index">
              <X size={22} />
            </button>
          </div>
          <div className="module-list">
            {modules.map((m, i) => (
              <button
                key={m.id}
                onClick={() => openModuleFromIndex(i)}
                className={i === state.activeIndex ? 'selected' : ''}
              >
                <span className="list-number">{m.id}</span>
                <m.icon size={22} style={{ color: m.color }} />
                <span>
                  {m.name}
                  {m.signature && <small>Signature</small>}
                </span>
                <ArrowUpRight size={17} />
              </button>
            ))}
          </div>
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: 12, marginTop: 22, paddingTop: 18, borderTop: '1px solid rgba(255,255,255,0.1)' }}>
            <button className="pause-button" onClick={() => { setIndexOpen(false); navigate('/profile'); }}>
              <User size={15} /> Student Profile
            </button>
            <button className="pause-button" onClick={() => { setIndexOpen(false); navigate('/admin'); }}>
              <Shield size={15} /> Admin Workspace
            </button>
            <button className="pause-button" onClick={() => { setIndexOpen(false); navigate('/login'); }}>
              Sign In / Demo Auth
            </button>
          </div>
          <p className="dialog-foot">11 ways to make campus your own.</p>
        </div>
      </dialog>

      <dialog
        ref={settings}
        className="settings-dialog"
        aria-label="Experience settings"
        onCancel={() => setSettingsOpen(false)}
        onClick={(e) => {
          if (e.target === e.currentTarget) setSettingsOpen(false);
        }}
      >
        <div className="dialog-head">
          <h2>Make yourself comfortable.</h2>
          <button className="icon-button" onClick={() => setSettingsOpen(false)} aria-label="Close settings">
            <X size={20} />
          </button>
        </div>
        <p className="settings-copy">Choose the right balance for your device.</p>
        <fieldset>
          <legend>Graphics quality</legend>
          {(['high', 'balanced', 'low'] as Quality[]).map((q) => (
            <label key={q}>
              <input
                type="radio"
                name="quality"
                value={q}
                checked={q === state.quality}
                onChange={() => state.setQuality(q)}
              />
              <span>
                {q}
                <small>
                  {q === 'high'
                    ? 'Full reflections & shadows'
                    : q === 'balanced'
                      ? 'A little lighter. Just as immersive.'
                      : 'Simplified glass & lower resolution'}
                </small>
              </span>
            </label>
          ))}
        </fieldset>
        <button className="pause-button" onClick={state.setPaused}>
          {state.paused ? <Play size={16} /> : <Pause size={16} />}{' '}
          {state.paused ? 'Resume ambient motion' : 'Pause ambient motion'}
        </button>
        <p className="settings-copy">Your system’s reduced-motion preference is respected.</p>
      </dialog>
    </div>
  );
}
