const MOTION: KeyframeAnimationOptions = {
  duration: 280,
  easing: 'cubic-bezier(0.2, 0.7, 0.2, 1)',
}

// Общее правило в global.scss отключает только анимации из CSS.
export function animate(element: HTMLElement, keyframes: Keyframe[]): Animation | null {
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return null
  return element.animate(keyframes, MOTION)
}
