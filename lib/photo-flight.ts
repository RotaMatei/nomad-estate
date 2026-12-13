'use client';

import { useRouter } from 'next/navigation';
import * as React from 'react';

// The photo a visitor clicked, as the browser already has it: the property page shows it at once, before its own
// data arrives, and the browser slides it from the card into its place (a view transition) where it can.
let handoff: { id: string; src: string } | null = null;
let arrived: (() => void) | null = null;
let landing: Promise<void> | null = null;

/** False while a photo is in the air: replacing the element it is flying to would cut the flight off. */
export function useLanded() {
  const [landed, setLanded] = React.useState(() => !landing);
  // the flight may have ended between this page rendering and this running, so no flight counts as landed
  React.useEffect(() => void (landing ?? Promise.resolve()).then(() => setLanded(true)), []);
  return landed;
}

/** The clicked photo of this property, if the visitor came from a card. */
export const flownPhoto = (id: string) => (handoff?.id === id ? handoff.src : null);

/** The property page calls this once it is on screen. */
export function photoArrived() {
  arrived?.();
  arrived = null;
}

/** `onClick` for a link to a property: `fly(listing.id)`. The photo is looked for in the link, then in its card. */
export function usePhotoFlight() {
  const router = useRouter();
  return (id: string) => (e: React.MouseEvent<HTMLAnchorElement>) => {
    const link = e.currentTarget;
    const img = link.querySelector('img') ?? link.closest('article')?.querySelector('img');
    if (!img?.currentSrc) return;
    handoff = { id, src: img.currentSrc };
    // a new tab, a browser without view transitions, or reduced motion: the link works as any other
    if (e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (!document.startViewTransition || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    e.preventDefault();
    // a property page already has a photo with this name, and with two of them the browser drops the whole flight
    const others = document.querySelectorAll<HTMLElement>('.flown-photo');
    others.forEach((el) => (el.style.viewTransitionName = 'none'));
    img.style.viewTransitionName = 'listing-photo';
    // marks this transition as a photo flight: the pages cross-fade under the photo (see globals.css)
    const root = document.documentElement;
    root.classList.add('photo-flight');
    const transition = document.startViewTransition(
      () =>
        new Promise<void>((resolve) => {
          img.style.viewTransitionName = '';
          others.forEach((el) => (el.style.viewTransitionName = ''));
          arrived = resolve;
          // shortcut: a page that takes longer than this to mount gets no flight, only the usual page change
          window.setTimeout(resolve, 1500);
          router.push(link.href);
        }),
    );
    const flight: Promise<void> = transition.finished
      .catch(() => {})
      .then(() => {
        // a second click starts a new flight before this one ends: leave that one alone
        if (landing !== flight) return;
        root.classList.remove('photo-flight');
        landing = null;
      });
    landing = flight;
  };
}
