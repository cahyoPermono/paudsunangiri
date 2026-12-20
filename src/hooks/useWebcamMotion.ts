import { useEffect, useRef, useState } from 'react';

export interface MotionSnapshot {
  global: number; // 0..1 overall classroom movement
  left: number; // 0..1 left side movement
  right: number; // 0..1 right side movement
  getBoxMotion: (nx: number, ny: number, nr: number) => number;
  hotspots: { x: number; y: number }[];
}

const MOTION_W = 240;
const MOTION_H = 135;

/**
 * Lightweight, 100% local in-browser optical motion detector.
 * Tuned for 75" Android TV browsers with playgroup toddlers at ~2m distance.
 * Zero external ML downloads, zero video recording/uploading.
 */
export function useWebcamMotion(
  onFrame: (snapshot: MotionSnapshot) => void,
  pixelThreshold = 42
) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const [cameraStatus, setCameraStatus] = useState<'loading' | 'active' | 'fallback'>('loading');
  const onFrameRef = useRef(onFrame);
  onFrameRef.current = onFrame;

  const thresholdRef = useRef(pixelThreshold);
  thresholdRef.current = pixelThreshold;

  useEffect(() => {
    let stream: MediaStream | null = null;
    let cancelled = false;

    async function init() {
      if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
        setCameraStatus('fallback');
        return;
      }
      try {
        stream = await navigator.mediaDevices.getUserMedia({
          video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } },
          audio: false,
        });
        if (cancelled) {
          stream.getTracks().forEach((t) => t.stop());
          return;
        }
        streamRef.current = stream;
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          await videoRef.current.play().catch(() => {});
        }
        setCameraStatus('active');
      } catch {
        if (!cancelled) setCameraStatus('fallback');
      }
    }

    init();

    return () => {
      cancelled = true;
      streamRef.current = null;
      if (stream) {
        stream.getTracks().forEach((t) => t.stop());
      }
    };
  }, []);

  useEffect(() => {
    const offscreen = document.createElement('canvas');
    offscreen.width = MOTION_W;
    offscreen.height = MOTION_H;
    const mCtx = offscreen.getContext('2d', { willReadFrequently: true });

    let prevData: Uint8ClampedArray | null = null;
    let animId = 0;

    const loop = () => {
      const video = videoRef.current;
      // If <video> mounted after the stream was already opened (e.g., after picking a quiz category), attach it now!
      if (video && streamRef.current && video.srcObject !== streamRef.current) {
        video.srcObject = streamRef.current;
        video.play().catch(() => {});
      }
      if (cameraStatus === 'active' && video && video.readyState >= 2 && mCtx) {
        // Mirror horizontally to match on-screen display
        mCtx.save();
        mCtx.scale(-1, 1);
        mCtx.drawImage(video, -MOTION_W, 0, MOTION_W, MOTION_H);
        mCtx.restore();

        const curr = mCtx.getImageData(0, 0, MOTION_W, MOTION_H).data;
        const thresh = thresholdRef.current;

        if (prevData && prevData.length === curr.length) {
          const prev = prevData;
          let totalChanged = 0;
          let totalSampled = 0;
          let leftChanged = 0;
          let leftSampled = 0;
          let rightChanged = 0;
          let rightSampled = 0;
          const hotspots: { x: number; y: number }[] = [];

          // Step by 2 pixels for ultra-fast 60fps on Android TV
          for (let y = 0; y < MOTION_H; y += 2) {
            for (let x = 0; x < MOTION_W; x += 2) {
              const idx = (y * MOTION_W + x) * 4;
              const diff =
                Math.abs(curr[idx] - prev[idx]) +
                Math.abs(curr[idx + 1] - prev[idx + 1]) +
                Math.abs(curr[idx + 2] - prev[idx + 2]);

              totalSampled++;
              const isLeft = x < MOTION_W * 0.44;
              const isRight = x > MOTION_W * 0.56;
              if (isLeft) leftSampled++;
              if (isRight) rightSampled++;

              if (diff > thresh) {
                totalChanged++;
                if (isLeft) leftChanged++;
                if (isRight) rightChanged++;
                if (hotspots.length < 10 && Math.random() < 0.08) {
                  hotspots.push({ x: x / MOTION_W, y: y / MOTION_H });
                }
              }
            }
          }

          const getBoxMotion = (nx: number, ny: number, nr: number) => {
            const cx = Math.floor(nx * MOTION_W);
            const cy = Math.floor(ny * MOTION_H);
            const rx = Math.max(6, Math.floor(nr * MOTION_W));
            const ry = Math.max(6, Math.floor(nr * MOTION_W));
            let changed = 0;
            let sampled = 0;
            // Sample every pixel inside the target box so small hands at ~2m aren't skipped
            for (let py = Math.max(0, cy - ry); py < Math.min(MOTION_H, cy + ry); py += 1) {
              for (let px = Math.max(0, cx - rx); px < Math.min(MOTION_W, cx + rx); px += 1) {
                const idx = (py * MOTION_W + px) * 4;
                const diff =
                  Math.abs(curr[idx] - prev[idx]) +
                  Math.abs(curr[idx + 1] - prev[idx + 1]) +
                  Math.abs(curr[idx + 2] - prev[idx + 2]);
                sampled++;
                if (diff > thresh) changed++;
              }
            }
            return sampled > 0 ? changed / sampled : 0;
          };

          onFrameRef.current({
            global: totalSampled > 0 ? totalChanged / totalSampled : 0,
            left: leftSampled > 0 ? leftChanged / leftSampled : 0,
            right: rightSampled > 0 ? rightChanged / rightSampled : 0,
            getBoxMotion,
            hotspots,
          });
        }

        prevData = new Uint8ClampedArray(curr);
      } else {
        onFrameRef.current({
          global: 0,
          left: 0,
          right: 0,
          getBoxMotion: () => 0,
          hotspots: [],
        });
      }

      animId = requestAnimationFrame(loop);
    };

    animId = requestAnimationFrame(loop);
    return () => cancelAnimationFrame(animId);
  }, [cameraStatus]);

  return { videoRef, cameraStatus };
}
