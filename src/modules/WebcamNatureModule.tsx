import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import { playClick, playMarimbaNote, playPop, playVoice } from '../utils/audio';

type NatureScene = 'rain' | 'butterfly' | 'stars' | 'bubbles';

interface Entity {
  x: number;
  y: number;
  vx: number;
  vy: number;
  size: number;
  color: string;
  emoji: string;
  alpha: number;
}

const SCENES: {
  id: NatureScene;
  label: string;
  emoji: string;
  clipId: string;
  caption: string;
  border: string;
}[] = [
  {
    id: 'rain',
    label: 'Hujan Rintik',
    emoji: '🌧️',
    clipId: 'nature_rain',
    caption: 'Subhanallah! Tetesan hujan memantul saat tanganmu bergerak!',
    border: 'border-sky-400',
  },
  {
    id: 'butterfly',
    label: 'Taman Kupu-kupu',
    emoji: '🦋',
    clipId: 'nature_butterfly',
    caption: 'MasyaAllah! Lambaikan tangan agar kupu-kupu menari!',
    border: 'border-pink-400',
  },
  {
    id: 'stars',
    label: 'Malam Bintang',
    emoji: '🌙',
    clipId: 'nature_stars',
    caption: 'Subhanallah! Lambaikan tangan untuk menyalakan bintang di langit!',
    border: 'border-indigo-400',
  },
  {
    id: 'bubbles',
    label: 'Gelembung Sabun',
    emoji: '🫧',
    clipId: 'nature_bubbles',
    caption: 'Hore! Pecahkan gelembung sabun di udara bersama-sama!',
    border: 'border-teal-400',
  },
];

export const WebcamNatureModule: React.FC = () => {
  const [scene, setScene] = useState<NatureScene>('bubbles');
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const entitiesRef = useRef<Entity[]>([]);
  const sceneRef = useRef<NatureScene>('bubbles');
  sceneRef.current = scene;
  const lastChimeRef = useRef(0);

  const currentScene = SCENES.find((s) => s.id === scene)!;

  useEffect(() => {
    entitiesRef.current = [];
    playVoice(currentScene.clipId);
  }, [scene, currentScene.clipId]);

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

    const sc = sceneRef.current;
    const now = Date.now();

    // Subtle night tint for Stars scene
    if (sc === 'stars') {
      ctx.fillStyle = 'rgba(15, 23, 42, 0.42)';
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Spawn entities based on scene
    if (sc === 'rain') {
      while (entitiesRef.current.length < 36) {
        entitiesRef.current.push({
          x: Math.random(),
          y: -Math.random() * 0.6,
          vx: 0,
          vy: 0.008 + Math.random() * 0.007,
          size: 10 + Math.random() * 6,
          color: '#38bdf8',
          emoji: '💧',
          alpha: 0.9,
        });
      }
    } else if (sc === 'butterfly') {
      const bfEmojis = ['🦋', '🌸', '🌼', '🦋'];
      while (entitiesRef.current.length < 14) {
        entitiesRef.current.push({
          x: Math.random(),
          y: 0.15 + Math.random() * 0.7,
          vx: (Math.random() - 0.5) * 0.004,
          vy: (Math.random() - 0.5) * 0.003,
          size: 42 + Math.random() * 18,
          color: '#f472b6',
          emoji: bfEmojis[Math.floor(Math.random() * bfEmojis.length)],
          alpha: 1,
        });
      }
    } else if (sc === 'stars') {
      // Spawn glowing golden stars directly where kids wave their hands!
      for (const pt of snap.hotspots) {
        if (entitiesRef.current.length < 55) {
          entitiesRef.current.push({
            x: pt.x,
            y: pt.y,
            vx: (Math.random() - 0.5) * 0.002,
            vy: -0.002 - Math.random() * 0.003,
            size: 28 + Math.random() * 22,
            color: '#fbbf24',
            emoji: Math.random() > 0.2 ? '⭐' : '🌙',
            alpha: 1,
          });
          if (now - lastChimeRef.current > 240) {
            lastChimeRef.current = now;
            playMarimbaNote(784 + Math.random() * 400, 0.25, 0.14);
          }
        }
      }
    } else if (sc === 'bubbles') {
      while (entitiesRef.current.length < 16) {
        entitiesRef.current.push({
          x: 0.08 + Math.random() * 0.84,
          y: 1.05 + Math.random() * 0.3,
          vx: (Math.random() - 0.5) * 0.0015,
          vy: -(0.002 + Math.random() * 0.0025),
          size: 36 + Math.random() * 28,
          color: '#38bdf8',
          emoji: '🫧',
          alpha: 0.95,
        });
      }
    }

    // Update & render entities
    const nextList: Entity[] = [];
    for (const e of entitiesRef.current) {
      e.x += e.vx;
      e.y += e.vy;

      let remove = false;

      if (sc === 'rain') {
        if (e.y > 0.15 && e.y < 0.95 && snap.getBoxMotion(e.x, e.y, 0.055) > 0.08) {
          // Bounce raindrop playfully off moving hand/head!
          e.vy = -0.008;
          e.vx = (Math.random() - 0.5) * 0.012;
          if (now - lastChimeRef.current > 180) {
            lastChimeRef.current = now;
            playMarimbaNote(660 + Math.random() * 350, 0.12, 0.1);
          }
        } else {
          e.vy = Math.min(0.014, e.vy + 0.0005);
        }
        if (e.y > 1.08) remove = true;
      } else if (sc === 'butterfly') {
        if (snap.getBoxMotion(e.x, e.y, 0.085) > 0.08) {
          // Flutter upward joyfully when kids wave near it
          e.vx = (Math.random() - 0.5) * 0.016;
          e.vy = -0.008 - Math.random() * 0.006;
          if (now - lastChimeRef.current > 260) {
            lastChimeRef.current = now;
            playMarimbaNote(587 + Math.random() * 320, 0.18, 0.12);
          }
        } else {
          e.vx *= 0.98;
          e.vy = e.vy * 0.96 + Math.sin(now / 400 + e.x * 10) * 0.0002;
        }
        if (e.x < 0.05) e.vx = Math.abs(e.vx) + 0.002;
        if (e.x > 0.95) e.vx = -Math.abs(e.vx) - 0.002;
        if (e.y < 0.1) e.vy = Math.abs(e.vy) + 0.002;
        if (e.y > 0.9) e.vy = -Math.abs(e.vy) - 0.002;
      } else if (sc === 'stars') {
        e.alpha -= 0.014;
        if (e.alpha <= 0) remove = true;
      } else if (sc === 'bubbles') {
        if (e.y > 0.1 && e.y < 0.95 && snap.getBoxMotion(e.x, e.y, 0.07) > 0.08) {
          playPop();
          remove = true;
        }
        if (e.y < -0.1) remove = true;
      }

      if (!remove) {
        nextList.push(e);
        const px = e.x * canvas.width;
        const py = e.y * canvas.height;
        ctx.save();
        ctx.globalAlpha = e.alpha;
        ctx.font = `${Math.floor(e.size)}px sans-serif`;
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(e.emoji, px, py);
        ctx.restore();
      }
    }
    entitiesRef.current = nextList;
  });

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      {/* Main Sensory Webcam Stage */}
      <div
        className={`relative flex-1 rounded-[2.2rem] overflow-hidden border-6 shadow-xl bg-slate-900 ${currentScene.border}`}
      >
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

        <div className="absolute top-4 left-4 z-20 bg-white/90 px-4 py-1.5 rounded-full font-bold text-sm text-slate-700 flex items-center gap-2 shadow">
          {cameraStatus === 'active' ? (
            <>
              <Camera className="w-4 h-4 text-emerald-600" />
              <span>Taman Alam Ajaib — Bergerak Bersama di Depan Kamera</span>
            </>
          ) : (
            <>
              <CameraOff className="w-4 h-4 text-amber-600" />
              <span>Kamera Belum Aktif</span>
            </>
          )}
        </div>

        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 bg-white/95 border-3 border-emerald-300 text-slate-800 font-display font-bold text-xl md:text-2xl px-7 py-2.5 rounded-full shadow-lg pointer-events-none">
          {currentScene.emoji} {currentScene.caption}
        </div>
      </div>

      {/* Teacher Scene Picker */}
      <div className="flex-shrink-0 flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-2xl px-4 py-2">
        <span className="font-bold text-slate-600 text-sm">
          👩‍🏫 Pilih Suasana Alam Ciptaan Allah:
        </span>
        <div className="flex gap-2 flex-wrap">
          {SCENES.map((s) => (
            <button
              key={s.id}
              onClick={() => {
                playClick();
                setScene(s.id);
              }}
              className={`px-4 py-2 rounded-xl font-display font-bold text-base cursor-pointer border-2 ${
                scene === s.id
                  ? 'bg-emerald-500 text-white border-emerald-700'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {s.emoji} {s.label}
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};
