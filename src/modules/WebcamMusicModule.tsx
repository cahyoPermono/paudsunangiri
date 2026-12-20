import React, { useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Music, Volume2 } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import { playClick, playMarimbaNote, playVoice } from '../utils/audio';
import { smallSparkle } from '../utils/celebrate';

type MusicMode = 'xylophone' | 'tepuk';

interface Pad {
  id: string;
  label: string;
  emoji: string;
  freq: number;
  x: number; // normalized center x
  color: string;
  bgClass: string;
}

// Pentatonic C-major scale (every combination sounds harmonious & joyful for toddlers!)
const PADS: Pad[] = [
  { id: 'do', label: 'DO', emoji: '🔴', freq: 523.25, x: 0.14, color: '#ef4444', bgClass: 'from-rose-400 to-red-500' },
  { id: 're', label: 'RE', emoji: '🟠', freq: 587.33, x: 0.32, color: '#f97316', bgClass: 'from-amber-400 to-orange-500' },
  { id: 'mi', label: 'MI', emoji: '🟡', freq: 659.25, x: 0.50, color: '#eab308', bgClass: 'from-yellow-300 to-amber-400' },
  { id: 'sol', label: 'SOL', emoji: '🟢', freq: 783.99, x: 0.68, color: '#10b981', bgClass: 'from-emerald-400 to-teal-500' },
  { id: 'la', label: 'LA', emoji: '🔵', freq: 880.0, x: 0.86, color: '#38bdf8', bgClass: 'from-sky-400 to-blue-500' },
];

const TEPUK_LIST = [
  {
    id: 'tepuk_sholeh',
    title: '👏 Tepuk Anak Sholeh',
    lines: [
      'Aku... Anak Sholeh! 🕌',
      'Rajin Sholat, Rajin Ngaji! 📖',
      'Orang Tua... Dihormati! ❤️',
      'Cinta Islam... Sampai Mati! 🌙',
      'Lailahaillallah Muhammadarrasulullah! YES! ⭐',
    ],
  },
  {
    id: 'tepuk_semangat',
    title: '🔥 Tepuk Semangat',
    lines: ['SE! 👏👏👏', 'MA! 👏👏👏', 'NGAT! 👏👏👏', 'SE-MA-NGAT!! 🎉🌟'],
  },
  {
    id: 'tepuk_wudhu',
    title: '💧 Tepuk Wudhu',
    lines: [
      'Baca Bismillah lalu cuci tangan 🤲',
      'Kumur-kumur, basuh hidung, basuh muka 💧',
      'Tangan sampai siku, kepala & telinga ✨',
      'Terakhir cuci kaki lalu doa... AMIN! 🌙',
    ],
  },
];

export const WebcamMusicModule: React.FC = () => {
  const [mode, setMode] = useState<MusicMode>('xylophone');
  const [activePads, setActivePads] = useState<Record<string, boolean>>({});
  const [noteCount, setNoteCount] = useState(0);
  const [selectedTepuk, setSelectedTepuk] = useState(TEPUK_LIST[0]);
  const [clapEnergy, setClapEnergy] = useState(0);

  const lastHitRef = useRef<Record<string, number>>({});
  const modeRef = useRef<MusicMode>('xylophone');
  modeRef.current = mode;

  useEffect(() => {
    if (mode === 'xylophone') {
      playVoice('music_free');
    } else {
      playVoice(selectedTepuk.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const { videoRef, cameraStatus } = useWebcamMotion((snap) => {
    const now = Date.now();
    if (modeRef.current === 'xylophone') {
      const nextActive: Record<string, boolean> = {};
      let changed = false;

      for (const pad of PADS) {
        const motion = snap.getBoxMotion(pad.x, 0.3, 0.085);
        const last = lastHitRef.current[pad.id] || 0;
        if (motion > 0.18 && now - last > 320) {
          lastHitRef.current[pad.id] = now;
          playMarimbaNote(pad.freq, 0.45, 0.28);
          setNoteCount((c) => c + 1);
          nextActive[pad.id] = true;
          changed = true;
        } else if (now - last < 220) {
          nextActive[pad.id] = true;
        }
      }

      if (changed) {
        setActivePads(nextActive);
        setTimeout(() => {
          setActivePads({});
        }, 240);
      }
    } else {
      const pct = Math.min(100, Math.round(snap.global * 420));
      setClapEnergy(pct);
      if (pct > 65 && now - (lastHitRef.current['clap'] || 0) > 1200) {
        lastHitRef.current['clap'] = now;
        smallSparkle(0.5, 0.4);
      }
    }
  });

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      {/* Main Webcam Music Stage */}
      <div className="relative flex-1 rounded-[2.2rem] overflow-hidden border-6 border-indigo-400 shadow-xl bg-slate-900">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] ${
            cameraStatus === 'active' ? 'opacity-100' : 'opacity-20'
          }`}
        />

        {/* Status badge */}
        <div className="absolute top-4 left-4 z-20 bg-white/90 px-4 py-1.5 rounded-full font-bold text-sm text-slate-700 flex items-center gap-2 shadow">
          {cameraStatus === 'active' ? (
            <>
              <Camera className="w-4 h-4 text-emerald-600" />
              <span>Kamera Aktif — Angkat Tangan untuk Bermain Musik!</span>
            </>
          ) : (
            <>
              <CameraOff className="w-4 h-4 text-amber-600" />
              <span>Kamera Belum Aktif</span>
            </>
          )}
        </div>

        {/* Mode 1: 5 Floating Rainbow Air-Xylophone Pads */}
        {mode === 'xylophone' && (
          <>
            <div className="absolute top-4 right-4 z-20 bg-indigo-500 border-4 border-white text-white font-display font-bold text-2xl px-5 py-1.5 rounded-full shadow-lg flex items-center gap-2">
              <Music className="w-6 h-6" />
              <span>{noteCount}</span>
            </div>

            <div className="absolute inset-x-6 top-16 z-10 grid grid-cols-5 gap-5">
              {PADS.map((pad) => {
                const isLit = Boolean(activePads[pad.id]);
                return (
                  <div
                    key={pad.id}
                    className={`rounded-[2rem] border-6 border-white bg-gradient-to-b ${pad.bgClass} py-7 px-3 flex flex-col items-center justify-center text-white shadow-2xl transition-transform duration-150 ${
                      isLit ? 'scale-115 ring-8 ring-yellow-200 brightness-110' : 'opacity-85'
                    }`}
                  >
                    <span className="text-5xl mb-1">{isLit ? '🎵' : pad.emoji}</span>
                    <span className="font-display font-bold text-3xl drop-shadow">
                      {pad.label}
                    </span>
                  </div>
                );
              })}
            </div>

            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 bg-white/95 border-3 border-indigo-300 text-indigo-900 font-display font-bold text-2xl px-7 py-2 rounded-full shadow-lg pointer-events-none">
              🎶 Lambaikan tangan di bawah warna untuk membunyikan musik!
            </div>
          </>
        )}

        {/* Mode 2: Tepuk Islami Bersama */}
        {mode === 'tepuk' && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-between p-6 pt-16 pointer-events-none">
            <div className="bg-white/95 border-4 border-emerald-400 rounded-[2.2rem] px-10 py-6 shadow-2xl max-w-3xl w-full text-center animate-pop pointer-events-auto">
              <div className="flex items-center justify-center gap-3 mb-3">
                <h2 className="font-display font-bold text-3xl md:text-4xl text-emerald-800">
                  {selectedTepuk.title}
                </h2>
                <button
                  onClick={() => playVoice(selectedTepuk.id)}
                  className="p-2.5 bg-emerald-100 hover:bg-emerald-200 text-emerald-700 rounded-2xl cursor-pointer"
                  aria-label="Putar Panduan Suara"
                >
                  <Volume2 className="w-6 h-6" />
                </button>
              </div>
              <div className="space-y-1.5">
                {selectedTepuk.lines.map((line) => (
                  <p key={line} className="font-display font-bold text-xl md:text-2xl text-slate-700">
                    {line}
                  </p>
                ))}
              </div>
            </div>

            {/* Live Class Clap Energy Meter */}
            <div className="w-[75%] max-w-2xl bg-white/95 border-3 border-amber-400 rounded-full px-5 py-2 shadow-lg flex items-center gap-3">
              <span className="text-2xl">👏</span>
              <span className="font-display font-bold text-amber-800 text-lg whitespace-nowrap">
                Semangat Tepuk:
              </span>
              <div className="flex-1 h-5 bg-slate-200 rounded-full overflow-hidden">
                <div
                  className="h-full bg-gradient-to-r from-emerald-400 to-amber-400 transition-all duration-100"
                  style={{ width: `${Math.max(8, clapEnergy)}%` }}
                />
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Discreet Teacher Controls */}
      <div className="flex-shrink-0 flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-2xl px-4 py-2">
        <div className="flex gap-2">
          <button
            onClick={() => {
              playClick();
              setMode('xylophone');
            }}
            className={`px-5 py-2 rounded-xl font-display font-bold text-base cursor-pointer border-2 ${
              mode === 'xylophone'
                ? 'bg-indigo-500 text-white border-indigo-700'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            🎹 Musik Udara
          </button>
          <button
            onClick={() => {
              playClick();
              setMode('tepuk');
            }}
            className={`px-5 py-2 rounded-xl font-display font-bold text-base cursor-pointer border-2 ${
              mode === 'tepuk'
                ? 'bg-emerald-500 text-white border-emerald-700'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            👏 Tepuk Islami
          </button>
        </div>

        {mode === 'tepuk' && (
          <div className="flex gap-2 flex-wrap">
            {TEPUK_LIST.map((t) => (
              <button
                key={t.id}
                onClick={() => {
                  playClick();
                  setSelectedTepuk(t);
                  playVoice(t.id);
                }}
                className={`px-4 py-1.5 rounded-xl font-bold text-sm cursor-pointer border ${
                  selectedTepuk.id === t.id
                    ? 'bg-amber-400 text-white border-amber-600'
                    : 'bg-slate-50 text-slate-700 border-slate-200'
                }`}
              >
                {t.title}
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
