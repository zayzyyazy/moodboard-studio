import { useEffect } from 'react';
import { isImagePath } from '../utils/canvasImport';

export function isTauriRuntime(): boolean {
  return typeof window !== 'undefined' && ('__TAURI_INTERNALS__' in window || '__TAURI__' in window);
}

/** Read a local file path into a data URL (Tauri desktop). */
export async function pathToDataUrl(path: string): Promise<string> {
  if (isTauriRuntime()) {
    const { invoke } = await import('@tauri-apps/api/core');
    return invoke<string>('read_image_file', { path });
  }
  const { convertFileSrc } = await import('@tauri-apps/api/core');
  const url = convertFileSrc(path);
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Could not read ${path}`);
  const blob = await res.blob();
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result));
    reader.onerror = reject;
    reader.readAsDataURL(blob);
  });
}

export function useTauriFileDrop(
  viewportRef: React.RefObject<HTMLElement | null>,
  onDropRef: React.RefObject<
    ((paths: string[], clientPosition: { x: number; y: number }) => void) | null
  >
) {
  useEffect(() => {
    if (!isTauriRuntime()) return;

    let unlisten: (() => void) | undefined;
    let active = true;

    void (async () => {
      try {
        const { getCurrentWindow } = await import('@tauri-apps/api/window');
        const win = getCurrentWindow();

        unlisten = await win.onDragDropEvent(event => {
          if (!active) return;
          const payload = event.payload;
          if (payload.type !== 'drop') return;

          const imagePaths = payload.paths.filter(isImagePath);
          const rejected = payload.paths.length - imagePaths.length;
          if (rejected) {
            console.info('[canvas import] rejected non-image files:', rejected);
          }
          if (!imagePaths.length) return;

          void (async () => {
            const scale = await win.scaleFactor();
            const logical = payload.position.toLogical(scale);
            const rect = viewportRef.current?.getBoundingClientRect();
            const clientX = rect ? rect.left + logical.x : logical.x;
            const clientY = rect ? rect.top + logical.y : logical.y;

            console.info('[canvas import] tauri drop:', imagePaths.length, 'files');
            onDropRef.current?.(imagePaths, { x: clientX, y: clientY });
          })();
        });
      } catch (e) {
        console.warn('[canvas import] Tauri drag-drop unavailable', e);
      }
    })();

    return () => {
      active = false;
      unlisten?.();
    };
  }, [viewportRef, onDropRef]);
}
