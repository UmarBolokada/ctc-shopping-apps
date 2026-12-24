export function getSlideDurationSeconds(durationSeconds?: number | null) {
  if (!Number.isFinite(durationSeconds) || !durationSeconds) return 30;
  return Math.min(120, Math.max(5, Math.floor(durationSeconds)));
}

export function getNextSlideIndex(index: number, slideCount: number, direction: 1 | -1) {
  if (slideCount < 1) return -1;
  return (index + direction + slideCount) % slideCount;
}

export function shouldAutoRotate(slideCount: number, reduceMotion: boolean) {
  return slideCount > 1 && !reduceMotion;
}
