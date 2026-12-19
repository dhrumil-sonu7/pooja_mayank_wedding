/**
 * Smoothly scrolls to a section by DOM id while clearing the sticky SacredHeader.
 * Uses native smooth scroll first, then falls back cleanly (with html scroll-behavior: auto)
 * if a mobile browser/WebView ignores smooth scroll or stalls short of the target.
 */
export function scrollToSection(sectionId, extraOffset = 14) {
  if (typeof document === 'undefined' || typeof window === 'undefined') return;

  const getScrollY = () => window.scrollY ?? document.documentElement.scrollTop ?? 0;

  const getTargetTop = () => {
    const target = document.getElementById(sectionId);
    if (!target) return null;
    const header = document.querySelector('header');
    const headerHeight = header ? header.getBoundingClientRect().height : 0;
    return Math.max(
      0,
      getScrollY() + target.getBoundingClientRect().top - headerHeight - extraOffset,
    );
  };

  const targetTop = getTargetTop();
  if (targetTop === null) return;

  const startY = getScrollY();
  if (Math.abs(targetTop - startY) < 2) return;

  let userCancelled = false;
  let rafId = 0;
  const cancelAutoScroll = () => {
    userCancelled = true;
    cancelAnimationFrame(rafId);
    cleanupCancelListeners();
  };

  const cleanupCancelListeners = () => {
    window.removeEventListener('touchstart', cancelAutoScroll);
    window.removeEventListener('wheel', cancelAutoScroll);
  };

  window.addEventListener('touchstart', cancelAutoScroll, { passive: true, once: true });
  window.addEventListener('wheel', cancelAutoScroll, { passive: true, once: true });

  const runRafScroll = () => {
    if (userCancelled) return;
    const freshTarget = getTargetTop();
    const initialDest = freshTarget !== null ? freshTarget : targetTop;
    const fromY = getScrollY();
    if (Math.abs(initialDest - fromY) <= 12) {
      cleanupCancelListeners();
      return;
    }

    const htmlEl = document.documentElement;
    const prevBehavior = htmlEl.style.scrollBehavior;
    htmlEl.style.scrollBehavior = 'auto';

    const distance = Math.abs(initialDest - fromY);
    const duration = Math.min(750, Math.max(380, distance * 0.18));
    const t0 = performance.now();

    const step = (now) => {
      if (userCancelled) {
        htmlEl.style.scrollBehavior = prevBehavior;
        return;
      }
      const elapsed = Math.min(1, (now - t0) / duration);
      const eased = 1 - Math.pow(1 - elapsed, 3);
      const liveTarget = getTargetTop();
      const dest = liveTarget !== null ? liveTarget : initialDest;
      window.scrollTo(0, fromY + (dest - fromY) * eased);

      if (elapsed < 1) {
        rafId = requestAnimationFrame(step);
      } else {
        htmlEl.style.scrollBehavior = prevBehavior;
        cleanupCancelListeners();
      }
    };

    rafId = requestAnimationFrame(step);
  };

  try {
    window.scrollTo({ top: targetTop, behavior: 'smooth' });
  } catch {
    runRafScroll();
    return;
  }

  // Fallback 1: native smooth scroll didn't start moving within 120ms
  setTimeout(() => {
    if (userCancelled) return;
    const nowY = getScrollY();
    if (Math.abs(nowY - startY) <= 6 && Math.abs(targetTop - nowY) > 24) {
      runRafScroll();
    }
  }, 120);

  // Fallback 2: native smooth scroll stalled short on long mobile jumps
  setTimeout(() => {
    if (userCancelled) {
      cleanupCancelListeners();
      return;
    }
    const freshTarget = getTargetTop();
    const nowY = getScrollY();
    if (freshTarget !== null && Math.abs(freshTarget - nowY) > 80) {
      runRafScroll();
    } else {
      cleanupCancelListeners();
    }
  }, 950);
}
