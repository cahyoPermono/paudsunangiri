import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Sparkles } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import { playPop, playSuccess, playVoice } from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

type MotionMode = 'balloons' | 'mirror';

interface MotionWebcamModuleProps {
  initialMode?: MotionMode;
}

interface Balloon {
  id: number;
  x: number;
  y: number;
  vy: number;
  radius: number;
  color: string;
  emoji: string;
}

interface PopParticle {
  x: number;
  y: number;
  vx: number;
  vy: number;
  color: string;
  life: number;
  emoji?: string;
}

const BALLOON_STYLES = [
  { color: '#fb7185', emoji: '🎈' },
  { color: '#fbbf24', emoji: '⭐' },
  { color: '#38bdf8', emoji: '🫧' },
  { color: '#34d399', emoji: '🍏' },
  { color: '#a78bfa', emoji: '🦋' },
  { color: '#f97316', emoji: '🌙' },
];

const MIRROR_THEMES = [
  {
    id: 'happy',
    label: 'Senyum Ceria',
    emoji: '😊',
    topArt: '✨ ☀️ ✨',
    sparkle: '⭐',
    prompt: 'Ayo tersenyum lebar dan lambaikan tangan ke kamera!',
    border: 'border-amber-400',
  },
  {
    id: 'surprised',
    label: 'Wajah Kaget',
    emoji: '😮',
    topArt: '⭐ 😮 ⭐',
    sparkle: '✨',
    prompt: 'Wah! Ayo buat wajah kaget dengan mulut bulat!',
    border: 'border-sky-400',
  },
  {
    id: 'bunny',
    label: 'Kelinci Lucu',
    emoji: '🐰',
    topArt: '🐰 🥕 🐰',
    sparkle: '🥕',
    prompt: 'Ayo lompat kecil seperti kelinci yang lucu!',
    border: 'border-pink-400',
  },
  {
    id: 'islamic',
    label: 'Anak Sholeh',
    emoji: '🕌',
    topArt: '🌙 🕌 ⭐',
    sparkle: '🌙',
    prompt: 'MasyaAllah, anak sholeh dan sholehah Sunan Giri!',
    border: 'border-emerald-400',
  },
  {
    id: 'lion',
    label: 'Singa Hebat',
    emoji: '🦁',
    topArt: '👑 🦁 👑',
    sparkle: '💛',
    prompt: 'Ayo mengaum pelan seperti singa! Auuumm!',
    border: 'border-orange-400',
  },
];

export const MotionWebcamModule: React.FC<MotionWebcamModuleProps> = ({
  initialMode = 'balloons',
}) => {
  const [mode] = useState<MotionMode>(initialMode);
  const [score, setScore] = useState(0);
  const [mirrorTheme, setMirrorTheme] = useState(MIRROR_THEMES[0]);

  const gameCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const balloonsRef = useRef<Balloon[]>([]);
  const particlesRef = useRef<PopParticle[]>([]);
  const scoreRef = useRef(0);
  const nextIdRef = useRef(1);
  const mirrorThemeRef = useRef(mirrorTheme);
  mirrorThemeRef.current = mirrorTheme;

  useEffect(() => {
    if (mode === 'balloons') {
      playVoice('motion_balloons');
    } else {
      playVoice(`mirror_${mirrorTheme.id}`, mirrorTheme.prompt);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const spawnBalloon = (): Balloon => {
    const style = BALLOON_STYLES[Math.floor(Math.random() * BALLOON_STYLES.length)];
    return {
      id: nextIdRef.current++,
      x: 0.1 + Math.random() * 0.8,
      y: 1.08 + Math.random() * 0.2,
      vy: 0.0022 + Math.random() * 0.002,
      radius: 0.062,
      color: style.color,
      emoji: style.emoji,
    };
  };

  const { videoRef, cameraStatus } = useWebcamMotion((snap) => {
    const canvas = gameCanvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    if (canvas.width !== Math.floor(rect.width) || canvas.height !== Math.floor(rect.height)) {
      canvas.width = Math.floor(rect.width);
      canvas.height = Math.floor(rect.height);
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.clearRect(0, 0, canvas.width, canvas.height);

    if (mode === 'balloons') {
      if (balloonsRef.current.length === 0) {
        for (let i = 0; i < 7; i++) {
          const b = spawnBalloon();
          b.y = 0.22 + Math.random() * 0.72;
          balloonsRef.current.push(b);
        }
      }

      const nextBalloons: Balloon[] = [];
      for (const b of balloonsRef.current) {
        b.y -= b.vy;
        let popped = false;

        if (snap.getBoxMotion(b.x, b.y, b.radius * 1.2) > 0.08) {
          popped = true;
          playPop();
          scoreRef.current += 1;
          setScore(scoreRef.current);

          for (let i = 0; i < 14; i++) {
            const angle = (Math.PI * 2 * i) / 14;
            const speed = 2.5 + Math.random() * 4;
            particlesRef.current.push({
              x: b.x * canvas.width,
              y: b.y * canvas.height,
              vx: Math.cos(angle) * speed,
              vy: Math.sin(angle) * speed,
              color: b.color,
              life: 1,
            });
          }

          if (scoreRef.current % 10 === 0) {
            playSuccess();
            burstCelebration(0.5, 0.45);
            playVoice('motion_milestone');
          }
        }

        if (!popped && b.y > -0.12) {
          nextBalloons.push(b);
          const bx = b.x * canvas.width;
          const by = b.y * canvas.height;
          const br = b.radius * canvas.width;

          ctx.save();
          ctx.beginPath();
          ctx.arc(bx, by, br, 0, Math.PI * 2);
          ctx.fillStyle = `${b.color}CC`;
          ctx.fill();
          ctx.lineWidth = 5;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();

          ctx.beginPath();
          ctx.arc(bx - br * 0.3, by - br * 0.3, br * 0.22, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(255,255,255,0.45)';
          ctx.fill();

          ctx.font = `${Math.floor(br * 1.1)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(b.emoji, bx, by + 2);
          ctx.restore();
        }
      }

      while (nextBalloons.length < 7) {
        nextBalloons.push(spawnBalloon());
      }
      balloonsRef.current = nextBalloons;
    } else {
      // Magic Mirror: spawn floating sparkles wherever kids wave or jump!
      for (const pt of snap.hotspots) {
        if (particlesRef.current.length < 40) {
          particlesRef.current.push({
            x: pt.x * canvas.width,
            y: pt.y * canvas.height,
            vx: (Math.random() - 0.5) * 3,
            vy: -1.5 - Math.random() * 2.5,
            color: '#fbbf24',
            life: 1,
            emoji: mirrorThemeRef.current.sparkle,
          });
        }
      }
    }

    // Draw particles
    const aliveParticles: PopParticle[] = [];
    for (const p of particlesRef.current) {
      p.x += p.vx;
      p.y += p.vy;
      p.life -= 0.04;
      if (p.life > 0) {
        aliveParticles.push(p);
        ctx.save();
        ctx.globalAlpha = p.life;
        if (p.emoji) {
          ctx.font = `${Math.floor(28 + p.life * 16)}px sans-serif`;
          ctx.textAlign = 'center';
          ctx.textBaseline = 'middle';
          ctx.fillText(p.emoji, p.x, p.y);
        } else {
          ctx.fillStyle = p.color;
          ctx.beginPath();
          ctx.arc(p.x, p.y, 9 * p.life, 0, Math.PI * 2);
          ctx.fill();
        }
        ctx.restore();
      }
    }
    particlesRef.current = aliveParticles;
  });

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      {/* Main Live Webcam Stage */}
      <div
        className={`relative flex-1 rounded-[2.2rem] overflow-hidden border-6 shadow-xl bg-slate-900 ${
          mode === 'mirror' ? mirrorTheme.border : 'border-sky-400'
        }`}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] transition-opacity duration-500 ${
            cameraStatus === 'active' ? 'opacity-100' : 'opacity-20'
          }`}
        />

        <canvas
          ref={gameCanvasRef}
          className="absolute inset-0 w-full h-full z-10 pointer-events-none"
        />

        {cameraStatus === 'fallback' ? (
          <div className="absolute top-4 left-4 z-20 bg-white/90 border-2 border-amber-300 text-amber-900 px-4 py-2 rounded-2xl flex items-center gap-2 font-bold text-sm shadow">
            <CameraOff className="w-5 h-5 text-amber-600" />
            <span>Kamera belum aktif — sambungkan webcam TV (buka lewat HTTPS)</span>
          </div>
        ) : (
          <div className="absolute top-4 left-4 z-20 bg-emerald-500/90 text-white px-4 py-1.5 rounded-full flex items-center gap-2 font-bold text-sm shadow">
            <Camera className="w-4 h-4" />
            <span>Kamera Lokal Aktif (Privat, Tidak Direkam)</span>
          </div>
        )}

        {mode === 'balloons' && (
          <>
            <div className="absolute top-4 right-4 z-20 bg-amber-400 border-4 border-white text-white font-display font-bold text-3xl px-6 py-2 rounded-full shadow-lg flex items-center gap-2">
              <Sparkles className="w-7 h-7" />
              <span>{score}</span>
            </div>
            <div className="absolute bottom-4 left-1/2 -translate-x-1/2 z-20 bg-white/95 border-3 border-sky-300 text-sky-900 font-display font-bold text-2xl px-7 py-2 rounded-full shadow pointer-events-none">
              👋 Lambaikan tangan &amp; lompat bersama di depan TV!
            </div>
          </>
        )}

        {mode === 'mirror' && (
          <div className="absolute inset-0 z-20 flex flex-col items-center justify-between p-6 pointer-events-none">
            <div className="text-7xl md:text-8xl drop-shadow-lg animate-float mt-2">
              {mirrorTheme.topArt}
            </div>
            <div className="bg-white/95 border-4 border-amber-300 rounded-3xl px-8 py-4 shadow-xl text-center max-w-3xl">
              <div className="font-display font-bold text-2xl md:text-3xl text-slate-800">
                {mirrorTheme.emoji} {mirrorTheme.prompt}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Discreet Teacher Control Bar */}
      {mode === 'mirror' && (
        <div className="flex-shrink-0 flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-2xl px-4 py-2">
          <span className="font-bold text-slate-600 text-sm">
            👩‍🏫 Pilih Tema Cermin (Gerakan anak memunculkan bintang ajaib!):
          </span>
          <div className="flex gap-2 flex-wrap">
            {MIRROR_THEMES.map((theme) => (
              <button
                key={theme.id}
                onClick={() => {
                  playPop();
                  setMirrorTheme(theme);
                  playVoice(`mirror_${theme.id}`, theme.prompt);
                }}
                className={`px-4 py-2 rounded-xl border-2 font-display font-bold text-base flex items-center gap-1.5 cursor-pointer ${
                  mirrorTheme.id === theme.id
                    ? 'bg-emerald-500 text-white border-emerald-700'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                <span className="text-xl">{theme.emoji}</span>
                <span>{theme.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
