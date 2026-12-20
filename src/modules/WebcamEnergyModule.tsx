import React, { useRef, useState } from 'react';
import { Camera, CameraOff, RotateCcw } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import {
  playApplause,
  playClick,
  playMarimbaNote,
  playVoice,
} from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

type EnergyTheme = 'rocket' | 'flower' | 'rainbow';

const THEMES: Record<
  EnergyTheme,
  { label: string; emoji: string; launchEmoji: string; title: string; bg: string }
> = {
  rocket: {
    label: '🚀 Roket Terbang',
    emoji: '🚀',
    launchEmoji: '🚀✨🌌',
    title: 'Ayo Tepuk & Gerak Biar Roket Terbang!',
    bg: 'from-indigo-500/25 via-sky-400/15 to-amber-300/20',
  },
  flower: {
    label: '🌸 Bunga Mekar',
    emoji: '🌱',
    launchEmoji: '🌸🦋🌻',
    title: 'Ayo Gerak Bersama Biar Bunga Mekar!',
    bg: 'from-emerald-400/20 via-pink-300/15 to-amber-200/20',
  },
  rainbow: {
    label: '🌈 Pelangi Ceria',
    emoji: '☁️',
    launchEmoji: '🌈☀️✨',
    title: 'Ayo Lambaikan Tangan Memunculkan Pelangi!',
    bg: 'from-sky-400/20 via-purple-300/15 to-rose-300/20',
  },
};

export const WebcamEnergyModule: React.FC = () => {
  const [theme, setTheme] = useState<EnergyTheme>('rocket');
  const [energy, setEnergy] = useState(0); // 0..100
  const [launched, setLaunched] = useState(false);
  const [sensitivity, setSensitivity] = useState<'high' | 'normal' | 'crowd'>('normal');

  const energyRef = useRef(0);
  const launchedRef = useRef(false);
  const halfSpokenRef = useRef(false);
  const lastNoteRef = useRef(0);
  const sensRef = useRef(sensitivity);
  sensRef.current = sensitivity;

  const { videoRef, cameraStatus } = useWebcamMotion((snap) => {
    if (launchedRef.current) return;

    const gainFactor =
      sensRef.current === 'high' ? 28 : sensRef.current === 'crowd' ? 10 : 17;

    if (snap.global > 0.03) {
      const next = Math.min(100, energyRef.current + snap.global * gainFactor);
      energyRef.current = next;
      setEnergy(Math.round(next));

      const now = Date.now();
      if (now - lastNoteRef.current > 240) {
        lastNoteRef.current = now;
        const freq = 350 + (next / 100) * 550;
        playMarimbaNote(freq, 0.14, 0.14);
      }

      if (next >= 52 && !halfSpokenRef.current) {
        halfSpokenRef.current = true;
        playVoice('energy_half');
      }

      if (next >= 100) {
        launchedRef.current = true;
        setLaunched(true);
        playApplause();
        burstCelebration(0.3, 0.5);
        burstCelebration(0.7, 0.5);
        playVoice('energy_launch');
      }
    } else if (energyRef.current > 0) {
      // Very gentle decay so kids keep moving together
      energyRef.current = Math.max(0, energyRef.current - 0.12);
      setEnergy(Math.round(energyRef.current));
    }
  });

  const handleReset = (nextTheme?: EnergyTheme) => {
    playClick();
    if (nextTheme) setTheme(nextTheme);
    energyRef.current = 0;
    launchedRef.current = false;
    halfSpokenRef.current = false;
    setEnergy(0);
    setLaunched(false);
    playVoice('energy_start');
  };

  const current = THEMES[theme];
  const visualScale = 1 + (energy / 100) * 0.85;
  const rocketLift = launched ? -260 : -(energy / 100) * 65;

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      {/* Main Live Webcam Stage */}
      <div className="relative flex-1 rounded-[2.2rem] overflow-hidden border-6 border-amber-400 shadow-xl bg-slate-900">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] ${
            cameraStatus === 'active' ? 'opacity-100' : 'opacity-20'
          }`}
        />
        <div className={`absolute inset-0 bg-gradient-to-t ${current.bg} pointer-events-none`} />

        {/* Status badge */}
        <div className="absolute top-4 left-4 z-20 bg-white/90 px-4 py-1.5 rounded-full font-bold text-sm text-slate-700 flex items-center gap-2 shadow">
          {cameraStatus === 'active' ? (
            <>
              <Camera className="w-4 h-4 text-emerald-600" />
              <span>Kamera Aktif — Gerakkan Tubuh &amp; Tepuk Tangan!</span>
            </>
          ) : (
            <>
              <CameraOff className="w-4 h-4 text-amber-600" />
              <span>Kamera Belum Aktif</span>
            </>
          )}
        </div>

        {/* Giant Title */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-white/95 border-3 border-amber-300 px-7 py-2 rounded-full shadow-lg">
          <span className="font-display font-bold text-2xl text-slate-800">{current.title}</span>
        </div>

        {/* Center Animated Object (Rocket / Flower / Rainbow) */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none">
          <div
            className="transition-transform duration-300 ease-out drop-shadow-2xl"
            style={{
              transform: `translateY(${rocketLift}px) scale(${visualScale})`,
            }}
          >
            <span className="text-[8rem] md:text-[10rem] block leading-none">
              {launched
                ? current.launchEmoji
                : theme === 'flower' && energy > 50
                  ? '🌷'
                  : current.emoji}
            </span>
          </div>

          {launched && (
            <div className="mt-4 bg-amber-400/95 border-4 border-white text-white font-display font-bold text-4xl md:text-5xl px-10 py-4 rounded-[2rem] shadow-2xl animate-pop pointer-events-auto text-center">
              🎉 HORE! MASYAALLAH SEMANGAT! 🎉
              <div className="mt-3">
                <button
                  onClick={() => handleReset()}
                  className="btn-chunky bg-emerald-500 hover:bg-emerald-400 text-white text-2xl px-8 py-2.5 rounded-2xl border-3 border-emerald-700 cursor-pointer"
                >
                  🔄 Main Lagi!
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Giant Classroom Energy Bar at Bottom */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-[84%] max-w-4xl bg-white/95 border-4 border-amber-300 rounded-full p-2.5 shadow-xl flex items-center gap-4">
          <span className="text-3xl pl-2">⚡</span>
          <div className="flex-1 h-8 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 via-amber-400 to-rose-500 transition-all duration-150 rounded-full"
              style={{ width: `${energy}%` }}
            />
          </div>
          <span className="font-display font-bold text-3xl text-amber-700 pr-3 min-w-[78px] text-right tabular-nums">
            {energy}%
          </span>
        </div>
      </div>

      {/* Discreet Teacher Controls */}
      <div className="flex-shrink-0 flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-2xl px-4 py-2">
        <div className="flex gap-2">
          {(['rocket', 'flower', 'rainbow'] as EnergyTheme[]).map((t) => (
            <button
              key={t}
              onClick={() => handleReset(t)}
              className={`px-4 py-2 rounded-xl font-display font-bold text-base cursor-pointer border-2 ${
                theme === t
                  ? 'bg-amber-400 text-white border-amber-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {THEMES[t].label}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <span className="text-sm font-bold text-slate-500">Sensitivitas:</span>
          {([
            { id: 'high', label: 'Anak Sedikit' },
            { id: 'normal', label: 'Normal' },
            { id: 'crowd', label: 'Kelas Ramai' },
          ] as const).map((s) => (
            <button
              key={s.id}
              onClick={() => {
                playClick();
                setSensitivity(s.id);
              }}
              className={`px-3 py-1.5 rounded-xl text-sm font-bold cursor-pointer border ${
                sensitivity === s.id
                  ? 'bg-emerald-500 text-white border-emerald-600'
                  : 'bg-slate-100 text-slate-600 border-slate-200'
              }`}
            >
              {s.label}
            </button>
          ))}

          <button
            onClick={() => handleReset()}
            className="ml-2 flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-rose-100 text-rose-700 font-bold text-sm cursor-pointer"
          >
            <RotateCcw className="w-4 h-4" /> Ulangi
          </button>
        </div>
      </div>
    </div>
  );
};
