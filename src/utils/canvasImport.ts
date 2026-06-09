import type { CanvasItem } from '../types/moodboard';
import { newId } from '../services/storage';

const IMAGE_EXT = /\.(png|jpe?g|webp|gif|bmp|heic|tif(f)?)$/i;

export function isImageFile(file: File): boolean {
  if (file.type.startsWith('image/')) return true;
  return IMAGE_EXT.test(file.name);
}

export function isImagePath(path: string): boolean {
  return IMAGE_EXT.test(path);
}

export function readImageFile(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

export function viewportCenterWorld(
  camera: { x: number; y: number; scale: number },
  viewport?: DOMRect | null
): { x: number; y: number } {
  const w = viewport?.width ?? 800;
  const h = viewport?.height ?? 600;
  return {
    x: (-camera.x + w / 2) / camera.scale,
    y: (-camera.y + h / 2) / camera.scale
  };
}

export function screenToWorld(
  clientX: number,
  clientY: number,
  camera: { x: number; y: number; scale: number },
  viewport: DOMRect
): { x: number; y: number } {
  const localX = clientX - viewport.left;
  const localY = clientY - viewport.top;
  return {
    x: (localX - camera.x) / camera.scale,
    y: (localY - camera.y) / camera.scale
  };
}

/** Staggered grid positions in world space (top-left of each cell). */
export function staggeredLayout(
  count: number,
  anchor: { x: number; y: number },
  cellW = 300,
  cellH = 240,
  gap = 52
): { x: number; y: number }[] {
  if (count <= 0) return [];
  const cols = Math.min(4, Math.max(1, Math.ceil(Math.sqrt(count))));
  return Array.from({ length: count }, (_, i) => {
    const col = i % cols;
    const row = Math.floor(i / cols);
    return {
      x: anchor.x + col * (cellW + gap),
      y: anchor.y + row * (cellH + gap)
    };
  });
}

async function measureDataUrl(src: string, maxW = 280) {
  const img = new Image();
  await new Promise<void>((res, rej) => {
    img.onload = () => res();
    img.onerror = () => rej(new Error('Could not load image'));
    img.src = src;
  });
  const scale = Math.min(1, maxW / Math.max(img.width, 1));
  return {
    src,
    w: Math.max(60, img.width * scale),
    h: Math.max(60, img.height * scale)
  };
}

export async function buildCanvasItemsFromDataUrls(
  dataUrls: string[],
  anchor: { x: number; y: number },
  startZIndex: number
): Promise<CanvasItem[]> {
  const measured = await Promise.all(dataUrls.map(src => measureDataUrl(src)));
  const slots = staggeredLayout(measured.length, anchor);

  return measured.map((m, i) => {
    const slot = slots[i];
    return {
      id: newId(),
      type: 'image',
      x: slot.x,
      y: slot.y,
      width: m.w,
      height: m.h,
      src: m.src,
      zIndex: startZIndex + i
    };
  });
}

export function nextZIndex(items: CanvasItem[]): number {
  if (!items.length) return 1;
  return Math.max(...items.map(it => it.zIndex ?? 1)) + 1;
}
