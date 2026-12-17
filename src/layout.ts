import { tuning as t } from './config';

// Visual-only bleed. Simulation and HUD continue to use precisely 480 × 640.
export const bleedX = 34;
export const bleedY = 16;
export const renderWidth = t.width + 2 * bleedX;
export const renderHeight = t.height + 2 * bleedY;

export function fittedFrame(parent: HTMLElement) {
 const bounds = parent.getBoundingClientRect();
 const scale = Math.min(bounds.width / t.width, bounds.height / t.height);
 const width = t.width * scale, height = t.height * scale;
 return { scale, width, height, left: bounds.left + (bounds.width - width) / 2,
  top: bounds.top + (bounds.height - height) / 2 };
}
