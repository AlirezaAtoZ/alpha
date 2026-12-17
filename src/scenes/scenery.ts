import { tuning as t } from '../config';

// One high-resolution master per layer, alternately mirrored by CSS.
// Avoid a double-width bitmap and keep the raster independent of the game canvas.
class Layer {
 private strip = document.createElement('div');
 private tileWidth = 1;
 constructor(private element: HTMLElement, private aspect: number, private origin: number) {
  this.strip.className = 'scenery-strip';
  element.append(this.strip);
 }
 resize() {
  this.tileWidth = Math.max(1, this.element.clientHeight * this.aspect);
  this.strip.style.setProperty('--tile-width', this.tileWidth + 'px');
  const count = Math.ceil(this.element.clientWidth / this.tileWidth) + 2;
  while (this.strip.children.length < count) {
   const tile = document.createElement('div');
   tile.className = 'scenery-tile';
   this.strip.append(tile);
  }
  while (this.strip.children.length > count) this.strip.lastElementChild!.remove();
 }
 render(distance: number) {
  const period = 2 * this.tileWidth;
  const x = this.element.clientWidth / 2 - this.origin * this.tileWidth - distance;
  // Full two-tile period preserves the alternating reflection at every wrap.
  const offset = ((x % period) + period) % period - period;
  this.strip.style.transform = 'translate3d(' + offset + 'px,0,0)';
 }
 destroy() { this.strip.remove(); }
}

export class Scenery {
 private readonly element = document.getElementById('scenery')!;
 private readonly game = document.getElementById('game')!;
 private readonly far = new Layer(document.getElementById('sunset')!, 3, .6);
 private readonly near = new Layer(document.getElementById('rooftops')!, 2172 / 280, .5);
 private scale = 1;
 private distance = 0;
 private readonly observer: ResizeObserver;
 constructor() {
  this.observer = new ResizeObserver(() => this.resize());
  this.observer.observe(this.game);
  this.observer.observe(this.element);
  this.resize();
 }
 private resize() {
  this.scale = Math.min(this.game.clientWidth / t.width, this.game.clientHeight / t.height);
  this.far.resize();
  this.near.resize();
  this.render();
 }
 private render() {
  const far = this.distance * this.scale * .05;
  const near = this.distance * this.scale * .4;
  this.far.render(far);
  this.near.render(near);
  this.element.style.setProperty('--far', far + 'px');
  this.element.style.setProperty('--near', near + 'px');
 }
 advance(worldPixels: number) {
  this.distance += worldPixels;
  this.render();
 }
 destroy() {
  this.observer.disconnect();
  this.far.destroy();
  this.near.destroy();
 }
}
