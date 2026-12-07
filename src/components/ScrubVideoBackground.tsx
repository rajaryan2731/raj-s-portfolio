import { useCallback, useEffect, useRef } from 'react';

const FRAME_COUNT = 75;
const HORIZONTAL_EASE_SPEED = 8.5; // smooth cinematic glide
const VERTICAL_EASE_SPEED = 11.5; // responsive vertical eye tracking

interface EyeRecord {
  cx: number;
  cy: number;
  r: number;
  maxShift: number;
}

interface FrameEyeMeta {
  tile: number;
  weight: number;
  eyes: EyeRecord[];
}

interface EyeMetaManifest {
  frameCount: number;
  roi: { x: number; y: number; w: number; h: number };
  sheetCols: number;
  frames: FrameEyeMeta[];
}

type DecodedFrame = ImageBitmap | HTMLImageElement;

function frameUrl(index: number): string {
  const num = String(index + 1).padStart(2, '0');
  return `/assets/frames/f_${num}.webp`;
}

async function decodeImage(url: string): Promise<DecodedFrame> {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${url}`);
  }
  const blob = await response.blob();
  if (typeof createImageBitmap === 'function') {
    return createImageBitmap(blob);
  }
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const img = new Image();
    const objectUrl = URL.createObjectURL(blob);
    img.onload = () => {
      URL.revokeObjectURL(objectUrl);
      resolve(img);
    };
    img.onerror = (err) => {
      URL.revokeObjectURL(objectUrl);
      reject(err);
    };
    img.src = objectUrl;
  });
}

function getSourceDimensions(source: DecodedFrame): { w: number; h: number } {
  if ('naturalWidth' in source) {
    return { w: source.naturalWidth, h: source.naturalHeight };
  }
  return { w: source.width, h: source.height };
}

function paintIris(
  ctx: CanvasRenderingContext2D,
  cx: number,
  cy: number,
  r: number
): void {
  // Warm chestnut iris with subtle bottom bounce light and dark limbal rim
  const irisGrad = ctx.createRadialGradient(
    cx,
    cy + r * 0.14,
    r * 0.45,
    cx,
    cy,
    r + 0.8
  );
  irisGrad.addColorStop(0, '#743614');
  irisGrad.addColorStop(0.76, '#622A0E');
  irisGrad.addColorStop(0.92, '#281106');
  irisGrad.addColorStop(1, 'rgba(32, 14, 6, 0)');

  ctx.fillStyle = irisGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r + 0.8, 0, Math.PI * 2);
  ctx.fill();

  // Deep black pupil with soft transition edge
  const pupilGrad = ctx.createRadialGradient(
    cx,
    cy,
    r * 0.48,
    cx,
    cy,
    r * 0.61
  );
  pupilGrad.addColorStop(0, '#070402');
  pupilGrad.addColorStop(0.82, '#0B0603');
  pupilGrad.addColorStop(1, 'rgba(11, 6, 3, 0)');

  ctx.fillStyle = pupilGrad;
  ctx.beginPath();
  ctx.arc(cx, cy, r * 0.61, 0, Math.PI * 2);
  ctx.fill();

  // Soft warm-white specular catchlight
  const hlX = cx + r * 0.36;
  const hlY = cy - r * 0.36;
  const hlR = r * 0.21;
  const hlGrad = ctx.createRadialGradient(hlX, hlY, hlR * 0.35, hlX, hlY, hlR);
  hlGrad.addColorStop(0, 'rgba(252, 244, 234, 0.96)');
  hlGrad.addColorStop(1, 'rgba(252, 244, 234, 0)');

  ctx.fillStyle = hlGrad;
  ctx.beginPath();
  ctx.arc(hlX, hlY, hlR, 0, Math.PI * 2);
  ctx.fill();
}

export function ScrubVideoBackground() {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const eyeCanvasRef = useRef<HTMLCanvasElement | null>(null);

  const framesRef = useRef<Array<DecodedFrame | null>>(
    new Array(FRAME_COUNT).fill(null)
  );
  const eyeMetaRef = useRef<EyeMetaManifest | null>(null);
  const eyeSheetRef = useRef<DecodedFrame | null>(null);

  const targetProgressRef = useRef<number>(0);
  const currentProgressRef = useRef<number>(0);
  // Normalized vertical gaze in [-1, 1] (-1 = look up, +1 = look down)
  const targetGazeYRef = useRef<number>(0);
  const currentGazeYRef = useRef<number>(0);

  const dirtyRef = useRef<boolean>(true);
  const rafRef = useRef<number | null>(null);

  const findNearestLoadedFrame = useCallback(
    (targetIdx: number): { frame: DecodedFrame; index: number } | null => {
      const frames = framesRef.current;
      const clamped = Math.max(0, Math.min(FRAME_COUNT - 1, targetIdx));
      if (frames[clamped]) {
        return { frame: frames[clamped]!, index: clamped };
      }
      for (let offset = 1; offset < FRAME_COUNT; offset++) {
        const left = clamped - offset;
        if (left >= 0 && frames[left]) {
          return { frame: frames[left]!, index: left };
        }
        const right = clamped + offset;
        if (right < FRAME_COUNT && frames[right]) {
          return { frame: frames[right]!, index: right };
        }
      }
      return null;
    },
    []
  );

  const drawCanvas = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d', { alpha: false });
    if (!ctx) return;

    const exactIdx = currentProgressRef.current * (FRAME_COUNT - 1);
    const nearestIdx = Math.round(exactIdx);
    const resolved = findNearestLoadedFrame(nearestIdx);
    if (!resolved) return;

    const { frame, index } = resolved;
    const { w: vw, h: vh } = getSourceDimensions(frame);
    if (!vw || !vh) return;

    const canvasW = canvas.width;
    const canvasH = canvas.height;
    const isMobile = window.innerWidth < 768;

    // Center the character cleanly in mobile portrait viewports
    const focalX = isMobile ? 0.45 : 0.5;
    const focalY = isMobile ? 0.44 : 0.5;

    const scale = Math.max(canvasW / vw, canvasH / vh);
    const drawW = vw * scale;
    const drawH = vh * scale;
    const offsetX = (canvasW - drawW) * focalX;
    const offsetY = (canvasH - drawH) * focalY;

    ctx.drawImage(frame, offsetX, offsetY, drawW, drawH);

    // Hardware-accelerated vertical eye-gaze pass (<0.2ms, zero leftover iris artifacts)
    const gazeY = currentGazeYRef.current;
    const absGaze = Math.abs(gazeY);
    const meta = eyeMetaRef.current;
    const sheet = eyeSheetRef.current;

    if (absGaze < 0.015 || !meta || !sheet) {
      return;
    }

    const frameMeta = meta.frames[index];
    if (
      !frameMeta ||
      frameMeta.tile < 0 ||
      frameMeta.weight <= 0 ||
      frameMeta.eyes.length === 0
    ) {
      return;
    }

    const { x: roiX, y: roiY, w: roiW, h: roiH } = meta.roi;
    if (
      !eyeCanvasRef.current ||
      eyeCanvasRef.current.width !== roiW ||
      eyeCanvasRef.current.height !== roiH
    ) {
      const offscreen = document.createElement('canvas');
      offscreen.width = roiW;
      offscreen.height = roiH;
      eyeCanvasRef.current = offscreen;
    }

    const eyeCanvas = eyeCanvasRef.current;
    const eyeCtx = eyeCanvas.getContext('2d');
    if (!eyeCtx) return;

    const tileCol = frameMeta.tile % meta.sheetCols;
    const tileRow = Math.floor(frameMeta.tile / meta.sheetCols);

    // 1. Paint 100% opaque pre-baked spotless sclera over the entire eyeball socket
    eyeCtx.globalCompositeOperation = 'source-over';
    eyeCtx.clearRect(0, 0, roiW, roiH);
    eyeCtx.drawImage(
      sheet,
      tileCol * roiW,
      tileRow * roiH,
      roiW,
      roiH,
      0,
      0,
      roiW,
      roiH
    );

    // 2. Paint shifted irises strictly inside the feathered eyeball alpha mask on the GPU
    eyeCtx.globalCompositeOperation = 'source-atop';
    for (let i = 0; i < frameMeta.eyes.length; i++) {
      const eye = frameMeta.eyes[i];
      const effectiveShift = gazeY * eye.maxShift * frameMeta.weight;
      paintIris(eyeCtx, eye.cx, eye.cy + effectiveShift, eye.r);
    }

    // 3. Draw at full opacity (1.0) whenever gaze has moved off center so zero original iris shows through;
    //    only blend right at dead-center (|gazeY| < 0.04) where old and new iris overlap at the same center
    const blendAlpha = absGaze < 0.04 ? absGaze / 0.04 : 1.0;
    ctx.save();
    ctx.globalAlpha = blendAlpha;
    ctx.drawImage(
      eyeCanvas,
      0,
      0,
      roiW,
      roiH,
      offsetX + roiX * scale,
      offsetY + roiY * scale,
      roiW * scale,
      roiH * scale
    );
    ctx.restore();
  }, [findNearestLoadedFrame]);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const width = Math.max(1, Math.floor(window.innerWidth * dpr));
    const height = Math.max(1, Math.floor(window.innerHeight * dpr));
    if (canvas.width !== width || canvas.height !== height) {
      canvas.width = width;
      canvas.height = height;
      dirtyRef.current = true;
    }
  }, []);

  // Pre-decode WebP frame sequence and pre-baked eye sprite sheet into GPU memory
  useEffect(() => {
    let cancelled = false;

    const loadFrame = async (idx: number) => {
      try {
        const bitmap = await decodeImage(frameUrl(idx));
        if (cancelled) {
          if ('close' in bitmap) bitmap.close();
          return;
        }
        framesRef.current[idx] = bitmap;
        dirtyRef.current = true;
      } catch {
        // Ignore transient individual frame load errors
      }
    };

    const loadAssets = async () => {
      await Promise.allSettled([
        loadFrame(0),
        fetch('/assets/frames/eye_meta.json')
          .then((res) => (res.ok ? res.json() : null))
          .then((data: EyeMetaManifest | null) => {
            if (!cancelled && data) {
              eyeMetaRef.current = data;
              dirtyRef.current = true;
            }
          }),
        decodeImage('/assets/frames/eye_sockets_sheet.webp').then((sheet) => {
          if (cancelled) {
            if ('close' in sheet) sheet.close();
            return;
          }
          eyeSheetRef.current = sheet;
          dirtyRef.current = true;
        }),
      ]);

      if (cancelled) return;

      const coarseIndices: number[] = [];
      const fineIndices: number[] = [];
      for (let i = 1; i < FRAME_COUNT; i++) {
        if (i % 4 === 0 || i === FRAME_COUNT - 1) {
          coarseIndices.push(i);
        } else {
          fineIndices.push(i);
        }
      }

      const loadInBatches = async (indices: number[], batchSize: number) => {
        for (let i = 0; i < indices.length; i += batchSize) {
          if (cancelled) return;
          const batch = indices.slice(i, i + batchSize);
          await Promise.allSettled(batch.map((idx) => loadFrame(idx)));
        }
      };

      await loadInBatches(coarseIndices, 10);
      await loadInBatches(fineIndices, 12);
    };

    loadAssets();

    return () => {
      cancelled = true;
      const frames = framesRef.current;
      for (let i = 0; i < frames.length; i++) {
        const f = frames[i];
        if (f && 'close' in f) f.close();
        frames[i] = null;
      }
      if (eyeSheetRef.current && 'close' in eyeSheetRef.current) {
        eyeSheetRef.current.close();
      }
      eyeSheetRef.current = null;
    };
  }, []);

  // Pointer tracking + frame-rate-independent smooth easing loop
  useEffect(() => {
    syncCanvasSize();

    const updatePointer = (clientX: number, clientY: number) => {
      const vw = window.innerWidth || 1;
      const vh = window.innerHeight || 1;

      const normX = Math.max(0, Math.min(1, clientX / vw));
      const normY = Math.max(-1, Math.min(1, (clientY / vh) * 2 - 1));

      targetProgressRef.current = normX;
      targetGazeYRef.current = normY;
      dirtyRef.current = true;
    };

    const handleMouseMove = (event: MouseEvent) => {
      updatePointer(event.clientX, event.clientY);
    };

    const handleTouchStart = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      updatePointer(touch.clientX, touch.clientY);
    };

    const handleTouchMove = (event: TouchEvent) => {
      const touch = event.touches[0];
      if (!touch) return;
      updatePointer(touch.clientX, touch.clientY);
    };

    const handlePointerLeave = () => {
      targetGazeYRef.current = 0;
      dirtyRef.current = true;
    };

    let lastTime = performance.now();

    const tick = (now: number) => {
      const dt = Math.min(0.05, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;

      const pDiff = targetProgressRef.current - currentProgressRef.current;
      if (Math.abs(pDiff) > 0.0004) {
        const hAlpha = 1 - Math.exp(-HORIZONTAL_EASE_SPEED * dt);
        currentProgressRef.current += pDiff * hAlpha;
        dirtyRef.current = true;
      } else if (currentProgressRef.current !== targetProgressRef.current) {
        currentProgressRef.current = targetProgressRef.current;
        dirtyRef.current = true;
      }

      const yDiff = targetGazeYRef.current - currentGazeYRef.current;
      if (Math.abs(yDiff) > 0.001) {
        const vAlpha = 1 - Math.exp(-VERTICAL_EASE_SPEED * dt);
        currentGazeYRef.current += yDiff * vAlpha;
        dirtyRef.current = true;
      } else if (currentGazeYRef.current !== targetGazeYRef.current) {
        currentGazeYRef.current = targetGazeYRef.current;
        dirtyRef.current = true;
      }

      if (dirtyRef.current) {
        drawCanvas();
        dirtyRef.current = false;
      }

      rafRef.current = window.requestAnimationFrame(tick);
    };

    rafRef.current = window.requestAnimationFrame(tick);

    window.addEventListener('mousemove', handleMouseMove, { passive: true });
    window.addEventListener('touchstart', handleTouchStart, { passive: true });
    window.addEventListener('touchmove', handleTouchMove, { passive: true });
    window.addEventListener('resize', syncCanvasSize, { passive: true });
    window.addEventListener('blur', handlePointerLeave);
    document.addEventListener('mouseleave', handlePointerLeave);

    return () => {
      if (rafRef.current !== null) {
        window.cancelAnimationFrame(rafRef.current);
      }
      window.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('touchstart', handleTouchStart);
      window.removeEventListener('touchmove', handleTouchMove);
      window.removeEventListener('resize', syncCanvasSize);
      window.removeEventListener('blur', handlePointerLeave);
      document.removeEventListener('mouseleave', handlePointerLeave);
    };
  }, [drawCanvas, syncCanvasSize]);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className="fixed inset-0 z-0 h-full w-full pointer-events-none"
    />
  );
}
