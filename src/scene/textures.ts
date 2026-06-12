import { CanvasTexture, RepeatWrapping, SRGBColorSpace } from 'three';
import { PALETTE } from '../stations/stations';

/** Diagonal amber hazard striping, tileable. */
export function hazardStripeTexture(repeatX: number): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 128;
  canvas.height = 32;
  const ctx = canvas.getContext('2d')!;
  ctx.fillStyle = '#11141d';
  ctx.fillRect(0, 0, 128, 32);
  ctx.strokeStyle = PALETTE.amber;
  ctx.lineWidth = 12;
  for (let x = -32; x < 160; x += 32) {
    ctx.beginPath();
    ctx.moveTo(x, 36);
    ctx.lineTo(x + 28, -4);
    ctx.stroke();
  }
  const texture = new CanvasTexture(canvas);
  texture.wrapS = RepeatWrapping;
  texture.wrapT = RepeatWrapping;
  texture.repeat.set(repeatX, 1);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}

/**
 * Glowing signage text on a transparent canvas. Font size shrinks until the
 * line fits, so long classified phrases and short section labels share one
 * plane size.
 */
export function signTexture(text: string, color: string): CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 160;
  const ctx = canvas.getContext('2d')!;
  let size = 72;
  do {
    ctx.font = `600 ${size}px 'Cascadia Mono', Consolas, monospace`;
    size -= 4;
  } while (ctx.measureText(text).width > 920 && size > 24);
  ctx.fillStyle = color;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(text, 512, 80);
  const texture = new CanvasTexture(canvas);
  texture.colorSpace = SRGBColorSpace;
  return texture;
}
