import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, SkipForward } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import { playClick, playPop, playSuccess, playVoice } from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

interface CatchRound {
  id: string;
  label: string;
  target: string;
  isArabic?: boolean;
  clipId: string;
  color: string;
}

const ROUNDS: CatchRound[] = [
  { id: 'alif', label: 'Huruf Alif', target: 'ا', isArabic: true, clipId: 'catch_alif', color: '#10b981' },
  { id: 'ba', label: 'Huruf Ba', target: 'ب', isArabic: true, clipId: 'catch_ba', color: '#f59e0b' },
  { id: 'ta', label: 'Huruf Ta', target: 'ت', isArabic: true, clipId: 'catch_ta', color: '#0ea5e9' },
  { id: 'apple', label: 'Apel Merah', target: '🍎', clipId: 'catch_apple', color: '#ef4444' },
  { id: 'star', label: 'Bintang Emas', target: '⭐', clipId: 'catch_star', color: '#eab308' },
];

interface FallingBubble {
  id: number;
  x: number;
  y: number;
  vy: number;
  radius: number;
}

interface Spark {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  color: string;
}

const TARGET_GOAL = 5;

export const WebcamCatchModule: React.FC = () => {
  const [roundIdx, setRoundIdx] = useState(0);
  const [caught, setCaught] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const bubblesRef = useRef<FallingBubble[]>([]);
  const sparksRef = useRef<Spark[]>([]);
  const caughtRef = useRef(0);
  const roundIdxRef = useRef(0);
  roundIdxRef.current = roundIdx;
  const nextIdRef = useRef(1);
  const transitioningRef = useRef(false);

  const round = ROUNDS[roundIdx];

  useEffect(() => {
    caughtRef.current = 0;
    setCaught(0);
    bubblesRef.current = [];
    transitioningRef.current = false;
    playVoice(ROUNDS[roundIdx].clipId);
  }, [roundIdx]);

  const { videoRef, cameraStatus } = useWebcamMotion((snap) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
      canvas.width = Math.floor(rect.width);
      canvas.height = Math.floor(rect.height);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const currRound = ROUNDS[roundIdxRef.current];

    // Maintain 4 big gentle falling target bubbles
    while (bubblesRef.current.length < 4 && !transitioningRef.current) {
      bubblesRef.current.push({
        id: nextIdRef.current++,
        x: 0.14 + Math.random() * 0.72,
        y: -0.08 - Math.random() * 0.35,
        vy: 0.002 + Math.random() * 0.0014,
        radius: 0.068,
      });
    }

    const alive: FallingBubble[] = [];
    for (const b of bubblesRef.current) {
      b.y += b.vy;
      let hit = false;

      if (!transitioningRef.current && b.y > 0.15 && b.y < 0.92) {
        const boxMotion = snap.getBoxMotion(b.x, b.y, b.radius);
        if (boxMotion > 0.2) {
          hit = true;
          playPop();
          caughtRef.current += 1;
          setCaught(caughtRef.current);

          for (let i = 0; i < 16; i++) {
            const a = (Math.PI * 2 * i) / 16;
            sparksRef.current.push({
              x: b.x * canvas.width,
              y: b.y * canvas.height,
              vx: Math.cos(a) * (3 + Math.random() * 4),
              vy: Math.sin(a) * (3 + Math.random() * 4),
              life: 1,
              color: currRound.color,
            });
          }

          if (caughtRef.current >= TARGET_GOAL) {
            transitioningRef.current = true;
            playSuccess();
            burstCelebration(0.5, 0.45);
            playVoice('catch_round_win');
            setTimeout(() => {
              setRoundIdx((i) => (i + 1) % ROUNDS.length);
            }, 3000);
          } else {
            playVoice('catch_good');
          }
        }
      }

      if (!hit && b.y < 1.12) {
        alive.push(b);
        const bx = b.x * canvas.width;
        const by = b.y * canvas.height;
        const br = b.radius * canvas.width;

        ctx.save();
        ctx.beginPath();
        ctx.arc(bx, by, br, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255, 255, 255, 0.92)';
        ctx.fill();
        ctx.lineWidth = 7;
        ctx.strokeStyle = currRound.color;
        ctx.stroke();

        ctx.fillStyle = '#0f172a';
        ctx.font = currRound.isArabic
          ? `bold ${Math.floor(br * 1.25)}px Amiri, serif`
          : `${Math.floor(br * 1.15)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(currRound.target, bx, by + (currRound.isArabic ? 4 : 2));
        ctx.restore();
      }
    }
    bubblesRef.current = alive;

    // Draw sparks
    const nextSparks: Spark[] = [];
    for (const s of sparksRef.current) {
      s.x += s.vx;
      s.y += s.vy;
      s.life -= 0.04;
      if (s.life > 0) {
        nextSparks.push(s);
        ctx.save();
        ctx.globalAlpha = s.life;
        ctx.fillStyle = s.color;
        ctx.beginPath();
        ctx.arc(s.x, s.y, 10 * s.life, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
    }
    sparksRef.current = nextSparks;
  });

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      <div className="relative flex-1 rounded-[2.2rem] overflow-hidden border-6 border-emerald-400 shadow-xl bg-slate-900">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] ${
            cameraStatus === 'active' ? 'opacity-100' : 'opacity-20'
          }`}
        />
        <canvas
          ref={canvasRef}
          className="absolute inset-0 w-full h-full z-10 pointer-events-none"
        />

        {/* Top Prompt */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-white/95 border-4 border-emerald-300 rounded-full px-8 py-2.5 shadow-xl flex items-center gap-4">
          <span className="font-display font-bold text-2xl md:text-3xl text-slate-800">
            👋 Tangkap {round.label}:
          </span>
          <span
            className={
              round.isArabic
                ? 'font-arabic text-5xl text-emerald-700 leading-none'
                : 'text-4xl leading-none'
            }
          >
            {round.target}
          </span>
          <span className="bg-amber-400 text-white font-display font-bold text-2xl px-4 py-1 rounded-full">
            {caught} / {TARGET_GOAL}
          </span>
        </div>

        {caught >= TARGET_GOAL && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="bg-emerald-500 border-6 border-white text-white font-display font-bold text-5xl px-12 py-6 rounded-[2.5rem] shadow-2xl animate-pop">
              🌟 ALHAMDULILLAH, KOMPAK! 🌟
            </div>
          </div>
        )}
      </div>

      {/* Discreet Teacher Controls */}
      <div className="flex-shrink-0 flex items-center justify-between bg-white border-2 border-slate-200 rounded-2xl px-5 py-2">
        <div className="flex items-center gap-2 font-bold text-slate-600 text-sm">
          {cameraStatus === 'active' ? (
            <>
              <Camera className="w-4 h-4 text-emerald-600" />
              <span>Lambaikan tangan di udara untuk menangkap gelembung!</span>
            </>
          ) : (
            <>
              <CameraOff className="w-4 h-4 text-amber-600" />
              <span>Kamera belum aktif</span>
            </>
          )}
        </div>
        <div className="flex gap-2">
          {ROUNDS.map((r, idx) => (
            <button
              key={r.id}
              onClick={() => {
                playClick();
                setRoundIdx(idx);
              }}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-sm cursor-pointer border ${
                idx === roundIdx
                  ? 'bg-emerald-500 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {r.label}
            </button>
          ))}
          <button
            onClick={() => {
              playClick();
              setRoundIdx((i) => (i + 1) % ROUNDS.length);
            }}
            className="flex items-center gap-1 px-3.5 py-1.5 rounded-xl bg-amber-100 text-amber-800 font-bold text-sm cursor-pointer"
          >
            <SkipForward className="w-4 h-4" /> Lanjut
          </button>
        </div>
      </div>
    </div>
  );
};
