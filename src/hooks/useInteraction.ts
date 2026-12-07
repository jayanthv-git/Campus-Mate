import { useEffect } from 'react';
import { useNavigate } from 'react-router';
import { pointer, runtime } from '../config/scene';
import { useNavigation } from '../stores/navigationStore';

export function useInteraction() {
  const navigate = useNavigate();
  useEffect(() => {
    const media = matchMedia('(prefers-reduced-motion: reduce)');
    const reduced = () => {
      runtime.reduced = media.matches;
    };
    reduced();
    media.addEventListener('change', reduced);

    let settleTimer = 0;
    const move = (e: PointerEvent) => {
      pointer.x = (e.clientX / innerWidth) * 2 - 1;
      pointer.y = 1 - (e.clientY / innerHeight) * 2;
      clearTimeout(settleTimer);
      settleTimer = window.setTimeout(() => {
        pointer.x = 0;
        pointer.y = 0;
      }, 1800);
    };
    const reset = () => {
      pointer.x = 0;
      pointer.y = 0;
    };
    const isExplorerHome = () => window.location.pathname === '/';
    const typing = (target: EventTarget | null) =>
      target instanceof HTMLElement &&
      !!target.closest('input,textarea,select,[contenteditable="true"],[role="dialog"],dialog');

    const key = (e: KeyboardEvent) => {
      if (!isExplorerHome()) return;
      if (typing(e.target) || e.altKey || e.metaKey || e.ctrlKey) return;
      const state = useNavigation.getState();
      if (!state.ready) return;
      if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown'].includes(e.key)) {
        e.preventDefault();
        if (e.repeat) return;
      }
      if (e.key === 'ArrowLeft') state.step(-1);
      if (e.key === 'ArrowRight') state.step(1);
      if (e.key === 'ArrowUp') state.setSection(1);
      if (e.key === 'ArrowDown') {
        navigate('/');
        state.setSection(0);
      }
      if (e.key === 'Enter' && !(e.target instanceof HTMLElement && e.target.closest('button,a'))) {
        navigate(`/modules/${state.selectedModule}`);
        state.setSection(1);
      }
      if (e.key === 'Escape') {
        navigate('/');
        state.setSection(0);
      }
    };

    let wheelTotal = 0,
      lastWheel = 0,
      touchX = 0,
      touchY = 0;
    const wheel = (e: WheelEvent) => {
      if (!isExplorerHome()) return;
      if (typing(e.target) || e.ctrlKey || (e.target instanceof HTMLElement && e.target.closest('[data-scroll]')))
        return;
      e.preventDefault();
      const now = performance.now();
      if (now - lastWheel > 220) wheelTotal = 0;
      lastWheel = now;
      if (useNavigation.getState().transitioning) {
        wheelTotal = 0;
        return;
      }
      wheelTotal += (Math.abs(e.deltaX) > Math.abs(e.deltaY) ? e.deltaX : e.deltaY) * (e.deltaMode === 1 ? 16 : 1);
      if (Math.abs(wheelTotal) > 65) {
        useNavigation.getState().step(Math.sign(wheelTotal));
        wheelTotal = 0;
      }
    };
    const start = (e: TouchEvent) => {
      touchX = e.touches[0].clientX;
      touchY = e.touches[0].clientY;
    };
    const end = (e: TouchEvent) => {
      if (!isExplorerHome() || typing(e.target)) return;
      const dx = touchX - e.changedTouches[0].clientX,
        dy = touchY - e.changedTouches[0].clientY;
      if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) useNavigation.getState().step(Math.sign(dx));
    };

    window.addEventListener('pointermove', move);
    document.addEventListener('pointerleave', reset);
    window.addEventListener('blur', reset);
    window.addEventListener('keydown', key);
    window.addEventListener('wheel', wheel, { passive: false });
    window.addEventListener('touchstart', start, { passive: true });
    window.addEventListener('touchend', end);

    return () => {
      clearTimeout(settleTimer);
      media.removeEventListener('change', reduced);
      window.removeEventListener('pointermove', move);
      document.removeEventListener('pointerleave', reset);
      window.removeEventListener('blur', reset);
      window.removeEventListener('keydown', key);
      window.removeEventListener('wheel', wheel);
      window.removeEventListener('touchstart', start);
      window.removeEventListener('touchend', end);
    };
  }, [navigate]);
}
