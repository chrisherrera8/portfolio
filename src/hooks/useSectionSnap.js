import { useEffect } from 'react';
import { SECTION_IDS } from '../sections';

// A boundary that shows less than this fraction of the viewport doesn't count
// as having "entered" the other section.
const TOLERANCE = 0.15;
// Fallback for browsers without the `scrollend` event.
const SCROLL_END_DELAY = 150;

// When scrolling stops with a section boundary on screen, scroll to the top of
// the section being entered, in either direction. Inside a tall section (no
// boundary on screen) it does nothing, so you can scroll through it freely.
export default function useSectionSnap() {
  useEffect(() => {
    let lastY = window.scrollY;
    let timer = null;

    const onScrollEnd = () => {
      const y = window.scrollY;
      const goingDown = y > lastY;
      lastY = y;
      if (y === 0) return;

      const vh = window.innerHeight;
      // The section that starts inside the viewport, if any. Sections are at
      // least one screen tall, so there is at most one.
      const index = SECTION_IDS.findIndex((id) => {
        const top = document.getElementById(id)?.getBoundingClientRect().top;
        return top > 1 && top < vh;
      });
      if (index <= 0) return;

      const lower = document.getElementById(SECTION_IDS[index]);
      const upper = document.getElementById(SECTION_IDS[index - 1]);
      const boundary = lower.getBoundingClientRect().top;

      let target = null;
      if (goingDown) {
        if (boundary < vh * (1 - TOLERANCE)) target = lower;
      } else {
        target = boundary > vh * TOLERANCE ? upper : lower;
      }
      // No `behavior`: the CSS scroll-behavior decides, so smooth scrolling
      // follows the reduce-motion setting.
      if (target) window.scrollTo({ top: target.getBoundingClientRect().top + y });
    };

    const supportsScrollEnd = 'onscrollend' in window;
    const onScroll = () => {
      clearTimeout(timer);
      timer = setTimeout(onScrollEnd, SCROLL_END_DELAY);
    };

    if (supportsScrollEnd) window.addEventListener('scrollend', onScrollEnd);
    else window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scrollend', onScrollEnd);
      window.removeEventListener('scroll', onScroll);
      clearTimeout(timer);
    };
  }, []);
}
