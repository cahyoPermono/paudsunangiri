import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Play, Pause } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import {
  playBell,
  playClick,
  playGentleWrong,
  playMarimbaNote,
  playSuccess,
  playVoice,
} from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

type Phase = 'ready' | 'green' | 'red' | 'won';

const DANCE_NOTES = [523.25, 587.33, 659.25, 783.99, 659.25, 880, 783.99, 659.25];

export const WebcamFreezeModule: React.FC = () => {
  const [phase, setPhase] = useState<Phase>('ready');
  const [stars, setStars] = useState(0);
  const [motionPct, setMotionPct] = useState(0);
  const [freezeProgress, setFreezeProgress] = useState(0); // 0..100 stillness meter
  const [wiggleNotice, setWiggleNotice] = useState(false);

  const phaseRef = useRef<Phase>('ready');
  phaseRef.current = phase;
  const freezeProgRef = useRef(0);
  const lastWiggleRef = useRef(0);

  const { videoRef, cameraStatus } = useWebcamMotion((snap) => {
    const scaled = Math.min(100, Math.round(snap.global * 380));
    setMotionPct(scaled);

    if (phaseRef.current === 'red') {
      const now = Date.now();
      // Grace period of 900ms after switching to red so kids have time to stop
      if (now - lastWiggleRef.current < 900) return;

      if (snap.global < 0.065) {
        // Class is holding still like statues!
        freezeProgRef.current = Math.min(100, freezeProgRef.current + 0.75);
        setFreezeProgress(Math.round(freezeProgRef.current));
        if (freezeProgRef.current >= 100) {
          phaseRef.current = 'won';
          setPhase('won');
          setStars((s) => s + 1);
          playSuccess();
          burstCelebration(0.5, 0.45);
          playVoice('freeze_win');
        }
      } else if (snap.global > 0.11) {
        // Playful gentle nudge if lots of movement
        freezeProgRef.current = Math.max(0, freezeProgRef.current - 12);
        setFreezeProgress(Math.round(freezeProgRef.current));
        if (now - lastWiggleRef.current > 2400) {
          lastWiggleRef.current = now;
          setWiggleNotice(true);
          playGentleWrong();
          playVoice('freeze_wiggle');
          setTimeout(() => setWiggleNotice(false), 1600);
        }
      }
    }
  });

  // Playful marimba beat during GREEN light + auto-switch to RED light
  useEffect(() => {
    if (phase === 'green') {
      let noteIdx = 0;
      const beatId = setInterval(() => {
        playMarimbaNote(DANCE_NOTES[noteIdx % DANCE_NOTES.length], 0.2, 0.18);
        noteIdx++;
      }, 360);

      const switchDelay = 5500 + Math.random() * 2500;
      const timerId = setTimeout(() => {
        freezeProgRef.current = 0;
        setFreezeProgress(0);
        lastWiggleRef.current = Date.now(); // 900ms grace period
        setPhase('red');
        playBell();
        playVoice('freeze_stop');
      }, switchDelay);

      return () => {
        clearInterval(beatId);
        clearTimeout(timerId);
      };
    }

    if (phase === 'won') {
      const nextRound = setTimeout(() => {
        setPhase('green');
        playVoice('freeze_go');
      }, 3600);
      return () => clearTimeout(nextRound);
    }
  }, [phase]);

  const handleStart = () => {
    playClick();
    freezeProgRef.current = 0;
    setFreezeProgress(0);
    setPhase('green');
    playVoice('freeze_go');
  };

  const handlePause = () => {
    playClick();
    setPhase('ready');
  };

  const borderColor =
    phase === 'green'
      ? 'border-emerald-400'
      : phase === 'red'
        ? 'border-rose-500'
        : phase === 'won'
          ? 'border-amber-400'
          : 'border-sky-300';

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      {/* Main Full-Classroom Webcam Stage */}
      <div
        className={`relative flex-1 rounded-[2.2rem] overflow-hidden border-8 shadow-xl bg-slate-900 transition-colors duration-300 ${borderColor}`}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] ${
            cameraStatus === 'active' ? 'opacity-100' : 'opacity-20'
          }`}
        />

        {/* Color tint overlay for clear visual cue across the classroom */}
        {phase === 'green' && (
          <div className="absolute inset-0 bg-emerald-500/15 pointer-events-none" />
        )}
        {phase === 'red' && (
          <div className="absolute inset-0 bg-rose-600/25 pointer-events-none" />
        )}

        {/* Top badges */}
        <div className="absolute top-4 left-4 z-20 flex items-center gap-2">
          <div className="bg-white/90 px-4 py-1.5 rounded-full font-bold text-sm text-slate-700 flex items-center gap-2 shadow">
            {cameraStatus === 'active' ? (
              <>
                <Camera className="w-4 h-4 text-emerald-600" />
                <span>Kamera Aktif (Semua Anak Bisa Ikut!)</span>
              </>
            ) : (
              <>
                <CameraOff className="w-4 h-4 text-amber-600" />
                <span>Kamera Belum Aktif</span>
              </>
            )}
          </div>
        </div>

        <div className="absolute top-4 right-4 z-20 bg-amber-400 border-4 border-white text-white font-display font-bold text-3xl px-6 py-1.5 rounded-full shadow-lg">
          ⭐ {stars}
        </div>

        {/* Center Traffic Light & Big Visual Prompt */}
        <div className="absolute inset-0 z-10 flex flex-col items-center justify-center p-6 pointer-events-none">
          {phase === 'ready' && (
            <div className="bg-white/95 border-4 border-emerald-400 rounded-[2.5rem] px-10 py-8 text-center shadow-2xl max-w-2xl pointer-events-auto animate-pop">
              <div className="text-7xl mb-3">🚦</div>
              <h1 className="font-display font-bold text-4xl text-slate-800">
                Lampu Hijau, Jadi Patung!
              </h1>
              <p className="text-slate-600 font-bold text-xl mt-2">
                Lampu Hijau: semua anak menari &amp; melompat. Lampu Merah: diam seperti patung!
              </p>
              <button
                onClick={handleStart}
                className="btn-chunky mt-6 bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-3xl px-12 py-4 rounded-3xl border-4 border-emerald-700 shadow-[0_7px_0_0_#047857] cursor-pointer inline-flex items-center gap-3"
              >
                <Play className="w-8 h-8 fill-white" /> Mulai Main!
              </button>
            </div>
          )}

          {phase === 'green' && (
            <div className="bg-emerald-500/95 border-6 border-white rounded-[2.5rem] px-12 py-6 text-center text-white shadow-2xl animate-pop">
              <div className="text-7xl mb-1 animate-float">🟢 🕺 💃</div>
              <div className="font-display font-bold text-5xl md:text-6xl drop-shadow">
                AYO GERAK!
              </div>
              <div className="mt-4 w-72 h-5 bg-emerald-900/40 rounded-full overflow-hidden mx-auto border-2 border-white/60">
                <div
                  className="h-full bg-amber-300 transition-all duration-100"
                  style={{ width: `${Math.max(12, motionPct)}%` }}
                />
              </div>
            </div>
          )}

          {phase === 'red' && (
            <div
              className={`bg-rose-500/95 border-6 border-white rounded-[2.5rem] px-12 py-6 text-center text-white shadow-2xl ${
                wiggleNotice ? 'animate-wobble' : 'animate-pop'
              }`}
            >
              <div className="text-7xl mb-1">🔴 🗿</div>
              <div className="font-display font-bold text-5xl md:text-6xl drop-shadow">
                JADI PATUNG!
              </div>
              <div className="text-xl font-bold text-rose-100 mt-1">
                {wiggleNotice ? 'Hihi, ada yang bergerak! Ayo diam ya!' : 'Jangan bergerak... tahan!'}
              </div>
              <div className="mt-4 w-80 h-6 bg-rose-950/40 rounded-full overflow-hidden mx-auto border-2 border-white">
                <div
                  className="h-full bg-emerald-300 transition-all duration-150"
                  style={{ width: `${freezeProgress}%` }}
                />
              </div>
            </div>
          )}

          {phase === 'won' && (
            <div className="bg-amber-400/95 border-6 border-white rounded-[2.5rem] px-12 py-7 text-center text-white shadow-2xl animate-pop">
              <div className="text-8xl mb-2">🎉 ⭐ 🎉</div>
              <div className="font-display font-bold text-5xl drop-shadow">
                MASYAALLAH, HEBAT!
              </div>
              <div className="text-2xl font-bold mt-1">Semua bisa jadi patung!</div>
            </div>
          )}
        </div>
      </div>

      {/* Discreet Teacher Control Bar */}
      <div className="flex-shrink-0 flex items-center justify-between bg-white border-2 border-slate-200 rounded-2xl px-5 py-2.5">
        <div className="font-bold text-slate-600 text-base">
          👩‍🏫 Kontrol Ibu Guru — Anak-anak cukup berdiri di depan TV (tanpa sentuh layar)
        </div>
        <div className="flex gap-2.5">
          {phase !== 'ready' ? (
            <>
              <button
                onClick={() => {
                  playClick();
                  if (phase === 'green') {
                    freezeProgRef.current = 0;
                    setFreezeProgress(0);
                    lastWiggleRef.current = Date.now();
                    setPhase('red');
                    playBell();
                    playVoice('freeze_stop');
                  } else {
                    setPhase('green');
                    playVoice('freeze_go');
                  }
                }}
                className="px-5 py-2 rounded-xl bg-amber-400 hover:bg-amber-300 text-white font-display font-bold text-lg cursor-pointer"
              >
                🔄 Ganti Lampu Sekarang
              </button>
              <button
                onClick={handlePause}
                className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <Pause className="w-5 h-5" /> Berhenti
              </button>
            </>
          ) : (
            <button
              onClick={handleStart}
              className="px-6 py-2 rounded-xl bg-emerald-500 text-white font-display font-bold text-lg cursor-pointer"
            >
              ▶ Mulai
            </button>
          )}
        </div>
      </div>
    </div>
  );
};
