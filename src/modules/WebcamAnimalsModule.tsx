import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, SkipForward, Volume2 } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import { playApplause, playClick, playMarimbaNote, playVoice } from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

interface AnimalAction {
  id: string;
  name: string;
  emoji: string;
  prompt: string;
  clipId: string;
  bg: string;
}

const ANIMAL_ACTIONS: AnimalAction[] = [
  {
    id: 'bird',
    name: 'Burung Terbang',
    emoji: '🐦',
    prompt: 'Kepakkan kedua tanganmu seperti burung terbang!',
    clipId: 'act_bird',
    bg: 'border-sky-400',
  },
  {
    id: 'bunny',
    name: 'Kelinci Lompat',
    emoji: '🐰',
    prompt: 'Lompat-lompat kecil seperti kelinci lucu!',
    clipId: 'act_bunny',
    bg: 'border-pink-400',
  },
  {
    id: 'elephant',
    name: 'Belalai Gajah',
    emoji: '🐘',
    prompt: 'Ayunkan tangan di depan hidung seperti belalai gajah!',
    clipId: 'act_elephant',
    bg: 'border-teal-400',
  },
  {
    id: 'fish',
    name: 'Ikan Berenang',
    emoji: '🐟',
    prompt: 'Gerakkan tanganmu seperti ikan berenang di air!',
    clipId: 'act_fish',
    bg: 'border-blue-400',
  },
  {
    id: 'butterfly',
    name: 'Kupu-kupu Indah',
    emoji: '🦋',
    prompt: 'Kepakkan sayap pelan seperti kupu-kupu di taman!',
    clipId: 'act_butterfly',
    bg: 'border-purple-400',
  },
  {
    id: 'cat',
    name: 'Kucing Lucu',
    emoji: '🐱',
    prompt: 'Melambai lembut seperti kucing! Meong, meong!',
    clipId: 'act_cat',
    bg: 'border-amber-400',
  },
];

export const WebcamAnimalsModule: React.FC = () => {
  const [idx, setIdx] = useState(0);
  const [progress, setProgress] = useState(0);
  const [won, setWon] = useState(false);

  const progRef = useRef(0);
  const wonRef = useRef(false);
  const lastSoundRef = useRef(0);

  const animal = ANIMAL_ACTIONS[idx];

  useEffect(() => {
    progRef.current = 0;
    wonRef.current = false;
    setProgress(0);
    setWon(false);
    playVoice(ANIMAL_ACTIONS[idx].clipId);
  }, [idx]);

  const { videoRef, cameraStatus } = useWebcamMotion((snap) => {
    if (wonRef.current) return;
    if (snap.global > 0.035) {
      progRef.current = Math.min(100, progRef.current + snap.global * 15);
      setProgress(Math.round(progRef.current));

      const now = Date.now();
      if (now - lastSoundRef.current > 300) {
        lastSoundRef.current = now;
        playMarimbaNote(440 + (progRef.current / 100) * 440, 0.14, 0.14);
      }

      if (progRef.current >= 100) {
        wonRef.current = true;
        setWon(true);
        playApplause();
        burstCelebration(0.5, 0.45);
        playVoice('act_win');
        setTimeout(() => {
          setIdx((i) => (i + 1) % ANIMAL_ACTIONS.length);
        }, 3200);
      }
    }
  });

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      {/* Live Webcam Stage */}
      <div
        className={`relative flex-1 rounded-[2.2rem] overflow-hidden border-6 shadow-xl bg-slate-900 ${animal.bg}`}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] ${
            cameraStatus === 'active' ? 'opacity-100' : 'opacity-20'
          }`}
        />

        {/* Top Animal Action Prompt */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 bg-white/95 border-4 border-amber-300 rounded-[2rem] px-8 py-3.5 shadow-xl flex items-center gap-5 max-w-4xl w-[86%]">
          <span className="text-7xl animate-float leading-none">{animal.emoji}</span>
          <div className="flex-1">
            <div className="font-display font-bold text-3xl text-slate-800">{animal.name}</div>
            <div className="text-slate-600 font-bold text-xl mt-0.5">{animal.prompt}</div>
          </div>
          <button
            onClick={() => playVoice(animal.clipId)}
            className="p-3 bg-amber-100 hover:bg-amber-200 text-amber-800 rounded-2xl cursor-pointer"
            aria-label="Ulangi Instruksi"
          >
            <Volume2 className="w-7 h-7" />
          </button>
        </div>

        {/* Celebration */}
        {won && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="bg-emerald-500 border-6 border-white text-white font-display font-bold text-5xl px-12 py-6 rounded-[2.5rem] shadow-2xl animate-pop text-center">
              🎉 MASYAALLAH, LUCU SEKALI! 🎉
            </div>
          </div>
        )}

        {/* Bottom Progress Bar */}
        <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 w-[80%] max-w-3xl bg-white/95 border-4 border-emerald-300 rounded-full p-2.5 shadow-xl flex items-center gap-4">
          <span className="text-3xl pl-2">{animal.emoji}</span>
          <div className="flex-1 h-7 bg-slate-200 rounded-full overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-150 rounded-full"
              style={{ width: `${progress}%` }}
            />
          </div>
          <span className="font-display font-bold text-2xl text-emerald-700 pr-3 min-w-[68px] text-right tabular-nums">
            {progress}%
          </span>
        </div>
      </div>

      {/* Teacher Controls */}
      <div className="flex-shrink-0 flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-2xl px-4 py-2">
        <div className="flex items-center gap-2 text-sm font-bold text-slate-600">
          {cameraStatus === 'active' ? (
            <>
              <Camera className="w-4 h-4 text-emerald-600" />
              <span>Kamera Aktif</span>
            </>
          ) : (
            <>
              <CameraOff className="w-4 h-4 text-amber-600" />
              <span>Kamera Belum Aktif</span>
            </>
          )}
        </div>

        <div className="flex gap-1.5 flex-wrap">
          {ANIMAL_ACTIONS.map((a, i) => (
            <button
              key={a.id}
              onClick={() => {
                playClick();
                setIdx(i);
              }}
              className={`px-3 py-1.5 rounded-xl font-bold text-sm cursor-pointer border ${
                i === idx
                  ? 'bg-emerald-500 text-white border-emerald-600'
                  : 'bg-slate-50 text-slate-700 border-slate-200'
              }`}
            >
              {a.emoji} {a.name}
            </button>
          ))}
          <button
            onClick={() => {
              playClick();
              setIdx((i) => (i + 1) % ANIMAL_ACTIONS.length);
            }}
            className="flex items-center gap-1 px-3 py-1.5 rounded-xl bg-amber-100 text-amber-800 font-bold text-sm cursor-pointer"
          >
            <SkipForward className="w-4 h-4" /> Lanjut
          </button>
        </div>
      </div>
    </div>
  );
};
