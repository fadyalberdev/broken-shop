/**
 * Scenes that are played by scrolling. A stage is a tall section with one screen pinned inside it.
 * How far the visitor has scrolled through the stage is a number from 0 to 1, and a scene only turns
 * that number into positions. Adapted from the patterns in scrolltide/ai-studio-skill, see
 * docs/credits.md.
 */

export const clamp = (value: number) => Math.min(1, Math.max(0, value));
export const mix = (from: number, to: number, share: number) => from + (to - from) * share;
/** Where a value sits between two others, from 0 to 1. Every step of a scene is written in this. */
export const between = (value: number, from: number, to: number) =>
  clamp((value - from) / (to - from));
/** Starts and ends slowly. */
export const ease = (share: number) => share * share * (3 - 2 * share);

/** 0 when the stage reaches the top of the screen, 1 when its pinned screen is about to leave. */
export function pinnedProgress(stage: HTMLElement) {
  const { top, height } = stage.getBoundingClientRect();
  const screen = stage.firstElementChild!.clientHeight;
  return clamp(-top / Math.max(1, height - screen));
}

/** 0 when the section comes in at the bottom of the screen, 1 when it has left at the top. */
export function passingProgress(section: HTMLElement) {
  const { top, height } = section.getBoundingClientRect();
  return clamp((window.innerHeight - top) / (window.innerHeight + height));
}

export const prefersLessMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

/**
 * Calls `draw` whenever the progress changes. The scene follows the scroll a little softly, but the
 * page itself scrolls as the browser wants. Nothing runs while nobody scrolls.
 */
export function playOnScroll(measure: () => number, draw: (progress: number) => void) {
  const direct = prefersLessMotion();
  let shown = measure();
  let frame = 0;

  const step = () => {
    const target = measure();
    const close = Math.abs(target - shown) < 0.0005;
    shown = direct || close ? target : mix(shown, target, 0.16);
    draw(shown);
    frame = shown === target ? 0 : requestAnimationFrame(step);
  };
  const wake = () => {
    if (!frame) frame = requestAnimationFrame(step);
  };

  draw(shown);
  window.addEventListener("scroll", wake, { passive: true });
  window.addEventListener("resize", wake);
  return () => {
    cancelAnimationFrame(frame);
    window.removeEventListener("scroll", wake);
    window.removeEventListener("resize", wake);
  };
}

/** Scrolls to a moment of a stage. The scroll stays the only thing that decides what is shown. */
export function scrollToMoment(stage: HTMLElement, progress: number) {
  const length = stage.offsetHeight - stage.firstElementChild!.clientHeight;
  const top = window.scrollY + stage.getBoundingClientRect().top + length * progress;
  window.scrollTo({ top, behavior: prefersLessMotion() ? "instant" : "smooth" });
}
