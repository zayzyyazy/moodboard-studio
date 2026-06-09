import { useCallback, useEffect, useRef, useState } from 'react';
import type { Camera, CanvasItem, Moodboard } from '../../types/moodboard';
import {
  buildCanvasItemsFromDataUrls,
  isImageFile,
  nextZIndex,
  readImageFile,
  screenToWorld,
  viewportCenterWorld
} from '../../utils/canvasImport';
import { isTauriRuntime, pathToDataUrl, useTauriFileDrop } from '../../hooks/useTauriFileDrop';

type Props = {
  board: Moodboard;
  onChange: (patch: Partial<Moodboard>) => void;
  exportRef?: React.RefObject<HTMLDivElement | null>;
};

export function WorkspaceCanvas({ board, onChange, exportRef }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null);
  const itemsRef = useRef<CanvasItem[]>(board.items);
  const cameraRef = useRef<Camera>(board.camera);
  const [camera, setCamera] = useState<Camera>(board.camera);
  const [items, setItems] = useState<CanvasItem[]>(board.items);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [dragOver, setDragOver] = useState(false);
  const panRef = useRef<{ active: boolean; x: number; y: number; cx: number; cy: number } | null>(null);
  const dragRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origX: number;
    origY: number;
    moved: boolean;
  } | null>(null);
  const resizeRef = useRef<{
    id: string;
    startX: number;
    startY: number;
    origW: number;
    origH: number;
  } | null>(null);

  useEffect(() => {
    setCamera(board.camera);
    setItems(board.items);
    itemsRef.current = board.items;
    cameraRef.current = board.camera;
  }, [board.id]);

  useEffect(() => {
    itemsRef.current = items;
  }, [items]);

  useEffect(() => {
    cameraRef.current = camera;
  }, [camera]);

  const persist = useCallback(
    (nextItems: CanvasItem[], nextCamera: Camera) => {
      itemsRef.current = nextItems;
      cameraRef.current = nextCamera;
      setItems(nextItems);
      setCamera(nextCamera);
      onChange({
        items: nextItems,
        camera: nextCamera,
        updatedAt: new Date().toISOString()
      });
    },
    [onChange]
  );

  const importDataUrls = useCallback(
    async (dataUrls: string[], clientPos?: { x: number; y: number }) => {
      if (!dataUrls.length) return;

      const cam = cameraRef.current;
      const rect = viewportRef.current?.getBoundingClientRect();
      const anchor = clientPos && rect
        ? screenToWorld(clientPos.x, clientPos.y, cam, rect)
        : viewportCenterWorld(cam, rect);

      const current = itemsRef.current;
      const startZ = nextZIndex(current);
      const created = await buildCanvasItemsFromDataUrls(dataUrls, anchor, startZ);

      console.info(
        '[canvas import]',
        created.length,
        'images →',
        created.map(it => ({ id: it.id, x: Math.round(it.x), y: Math.round(it.y), z: it.zIndex }))
      );

      persist([...current, ...created], cam);
      setSelectedId(created[created.length - 1]?.id ?? null);
    },
    [persist]
  );

  const importFiles = useCallback(
    async (files: FileList | File[], clientPos?: { x: number; y: number }) => {
      const accepted: File[] = [];
      const rejected: string[] = [];
      for (const f of [...files]) {
        if (isImageFile(f)) accepted.push(f);
        else rejected.push(f.name);
      }
      if (rejected.length) {
        console.info('[canvas import] rejected files:', rejected);
      }
      if (!accepted.length) return;

      const dataUrls = await Promise.all(accepted.map(readImageFile));
      await importDataUrls(dataUrls, clientPos);
    },
    [importDataUrls]
  );

  const importPaths = useCallback(
    async (paths: string[], clientPos?: { x: number; y: number }) => {
      const dataUrls: string[] = [];
      for (const path of paths) {
        try {
          dataUrls.push(await pathToDataUrl(path));
        } catch {
          console.info('[canvas import] could not read path:', path);
        }
      }
      if (dataUrls.length) await importDataUrls(dataUrls, clientPos);
    },
    [importDataUrls]
  );

  const importHandlerRef = useRef(importPaths);
  importHandlerRef.current = importPaths;

  const tauriDropRef = useRef<(paths: string[], pos: { x: number; y: number }) => void>(() => {});
  tauriDropRef.current = (paths, pos) => {
    void importHandlerRef.current(paths, pos);
  };

  useTauriFileDrop(viewportRef, tauriDropRef);

  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const file = [...(e.clipboardData?.files || [])].find(isImageFile);
      if (file) {
        e.preventDefault();
        void importFiles([file]);
      }
    };
    window.addEventListener('paste', onPaste);
    return () => window.removeEventListener('paste', onPaste);
  }, [importFiles]);

  const handlePointerMove = useCallback(
    (e: PointerEvent) => {
      const cam = cameraRef.current;
      const current = itemsRef.current;

      if (panRef.current?.active) {
        const dx = e.clientX - panRef.current.x;
        const dy = e.clientY - panRef.current.y;
        persist(current, { ...cam, x: panRef.current.cx + dx, y: panRef.current.cy + dy });
        return;
      }

      if (dragRef.current) {
        const d = dragRef.current;
        const dx = (e.clientX - d.startX) / cam.scale;
        const dy = (e.clientY - d.startY) / cam.scale;
        if (Math.abs(dx) > 1 || Math.abs(dy) > 1) d.moved = true;
        persist(
          current.map(it =>
            it.id === d.id ? { ...it, x: d.origX + dx, y: d.origY + dy } : it
          ),
          cam
        );
        return;
      }

      if (resizeRef.current) {
        const r = resizeRef.current;
        const dw = (e.clientX - r.startX) / cam.scale;
        const dh = (e.clientY - r.startY) / cam.scale;
        persist(
          current.map(it =>
            it.id === r.id
              ? { ...it, width: Math.max(60, r.origW + dw), height: Math.max(60, r.origH + dh) }
              : it
          ),
          cam
        );
      }
    },
    [persist]
  );

  const handlePointerUp = useCallback(() => {
    const drag = dragRef.current;
    if (drag) {
      const current = itemsRef.current;
      const top = nextZIndex(current) + 1;
      persist(
        current.map(it => (it.id === drag.id ? { ...it, zIndex: top } : it)),
        cameraRef.current
      );
    }
    panRef.current = null;
    dragRef.current = null;
    resizeRef.current = null;
  }, [persist]);

  useEffect(() => {
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [handlePointerMove, handlePointerUp]);

  const onWheel = (e: React.WheelEvent) => {
    e.preventDefault();
    const rect = viewportRef.current?.getBoundingClientRect();
    if (!rect) return;
    const mx = e.clientX - rect.left;
    const my = e.clientY - rect.top;
    const factor = e.deltaY > 0 ? 0.92 : 1.08;
    const nextScale = Math.min(2.5, Math.max(0.2, camera.scale * factor));
    const wx = (mx - camera.x) / camera.scale;
    const wy = (my - camera.y) / camera.scale;
    const nx = mx - wx * nextScale;
    const ny = my - wy * nextScale;
    persist(itemsRef.current, { x: nx, y: ny, scale: nextScale });
  };

  const onPointerDownViewport = (e: React.PointerEvent) => {
    if ((e.target as HTMLElement).closest('.canvas-item')) return;
    setSelectedId(null);
    if (e.button === 1 || (e.button === 0 && e.altKey)) {
      panRef.current = { active: true, x: e.clientX, y: e.clientY, cx: camera.x, cy: camera.y };
    }
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.dataTransfer) e.dataTransfer.dropEffect = 'copy';
    setDragOver(true);
  };

  const onDragLeave = () => setDragOver(false);

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragOver(false);

    const pos = { x: e.clientX, y: e.clientY };
    if (e.dataTransfer.files?.length) {
      void importFiles(e.dataTransfer.files, pos);
    } else if (!isTauriRuntime()) {
      console.info('[canvas import] drop had no files in dataTransfer');
    }
  };

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Delete' || e.key === 'Backspace') {
        if ((e.target as HTMLElement).tagName === 'INPUT' || (e.target as HTMLElement).tagName === 'TEXTAREA') return;
        if (!selectedId) return;
        persist(
          itemsRef.current.filter(i => i.id !== selectedId),
          cameraRef.current
        );
        setSelectedId(null);
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [selectedId, persist]);

  return (
    <div
      className={`canvas-viewport${dragOver ? ' drag-over' : ''}`}
      ref={viewportRef}
      onWheel={onWheel}
      onPointerDown={onPointerDownViewport}
      onDragOver={onDragOver}
      onDragLeave={onDragLeave}
      onDrop={onDrop}
    >
      <input
        type="file"
        accept="image/png,image/jpeg,image/jpg,image/webp,image/gif"
        multiple
        className="canvas-file-input"
        id="canvas-file-input"
        onChange={e => {
          if (e.target.files) void importFiles(e.target.files);
          e.target.value = '';
        }}
      />

      <div
        className="canvas-world"
        ref={exportRef}
        style={{
          transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.scale})`
        }}
      >
        <div className="canvas-grain" aria-hidden />
        {[...items]
          .sort((a, b) => (a.zIndex ?? 1) - (b.zIndex ?? 1))
          .map(item => (
            <div
              key={item.id}
              className={`canvas-item${selectedId === item.id ? ' selected' : ''}`}
              style={{
                left: item.x,
                top: item.y,
                width: item.width,
                height: item.height,
                zIndex: item.zIndex ?? 1,
                transform: item.rotation ? `rotate(${item.rotation}deg)` : undefined
              }}
              onPointerDown={e => {
                if (e.button !== 0) return;
                e.stopPropagation();
                setSelectedId(item.id);
                dragRef.current = {
                  id: item.id,
                  startX: e.clientX,
                  startY: e.clientY,
                  origX: item.x,
                  origY: item.y,
                  moved: false
                };
              }}
            >
              <img src={item.src} alt="" draggable={false} />
              <span
                className="resize-handle"
                onPointerDown={e => {
                  e.stopPropagation();
                  resizeRef.current = {
                    id: item.id,
                    startX: e.clientX,
                    startY: e.clientY,
                    origW: item.width,
                    origH: item.height
                  };
                }}
              />
            </div>
          ))}
      </div>

      <div className="canvas-hint">
        Drop images · Paste screenshot · Scroll to zoom · Alt+drag to pan
      </div>
    </div>
  );
}
