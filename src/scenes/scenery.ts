import { tuning as t } from '../config';

// The decorative background is outside the transparent Phaser canvas.
// Use the fitted CSS scale, not the backing buffer's pixel density.
export class Scenery {
 private readonly element = document.getElementById('scenery')!;
 private readonly game = document.getElementById('game')!;
 private scale = 1;
 private distance = 0;
 private readonly observer: ResizeObserver;
 constructor() {
  this.observer = new ResizeObserver(() => this.resize());
  this.observer.observe(this.game);
  this.resize();
 }
 private resize() {
  this.scale = Math.min(this.game.clientWidth / t.width, this.game.clientHeight / t.height);
  this.render();
 }
 private render() {
  this.element.style.setProperty('--far', (this.distance * this.scale * .05) + 'px');
  this.element.style.setProperty('--near', (this.distance * this.scale * .4) + 'px');
 }
 advance(worldPixels: number) {
  this.distance += worldPixels;
  this.render();
 }
 destroy() { this.observer.disconnect(); }
}
