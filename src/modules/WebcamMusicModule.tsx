import React, { useCallback, useEffect, useRef, useState } from 'react';
import { Camera, CameraOff, Music, Play, RotateCcw, Sparkles, Volume2 } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import {
  InstrumentType,
  playApplause,
  playClick,
  playInstrumentNote,
  playVoice,
} from '../utils/audio';
import { burstCelebration, smallSparkle } from '../utils/celebrate';

type MusicMode = 'xylophone' | 'tepuk';

interface Pad {
  id: string;
  label: string;
  angka: string;
  emoji: string;
  freq: number;
  x: number; // normalized center x for webcam motion box
  bgClass: string;
}

// Complete C-major diatonic octave (DO - RE - MI - FA - SOL - LA - SI - DO')
const PADS: Pad[] = [
  { id: 'do', label: 'DO', angka: '1', emoji: '🔴', freq: 523.25, x: 0.08, bgClass: 'from-rose-400 to-red-500' },
  { id: 're', label: 'RE', angka: '2', emoji: '🟠', freq: 587.33, x: 0.20, bgClass: 'from-orange-400 to-amber-500' },
  { id: 'mi', label: 'MI', angka: '3', emoji: '🟡', freq: 659.25, x: 0.32, bgClass: 'from-yellow-400 to-amber-400' },
  { id: 'fa', label: 'FA', angka: '4', emoji: '🟢', freq: 698.46, x: 0.44, bgClass: 'from-lime-400 to-green-500' },
  { id: 'sol', label: 'SOL', angka: '5', emoji: '🩵', freq: 783.99, x: 0.56, bgClass: 'from-emerald-400 to-teal-500' },
  { id: 'la', label: 'LA', angka: '6', emoji: '🔵', freq: 880.0, x: 0.68, bgClass: 'from-sky-400 to-blue-500' },
  { id: 'si', label: 'SI', angka: '7', emoji: '🟣', freq: 987.77, x: 0.80, bgClass: 'from-indigo-400 to-violet-500' },
  { id: 'do2', label: "DO'", angka: '1̇', emoji: '🩷', freq: 1046.5, x: 0.92, bgClass: 'from-fuchsia-400 to-pink-500' },
];

const PAD_BY_ID: Record<string, Pad> = Object.fromEntries(PADS.map((p) => [p.id, p]));

const INSTRUMENTS: { id: InstrumentType; label: string }[] = [
  { id: 'marimba', label: '🪵 Marimba' },
  { id: 'piano', label: '🎹 Piano' },
  { id: 'bell', label: '🔔 Lonceng' },
  { id: 'flute', label: '🪈 Seruling' },
];

interface SongGuide {
  id: string;
  title: string;
  notes: string[];
}

const SONGS: SongGuide[] = [
  {
    id: 'twinkle',
    title: '⭐ Bintang Kecil',
    notes: ['do', 'do', 'sol', 'sol', 'la', 'la', 'sol', 'fa', 'fa', 'mi', 'mi', 're', 're', 'do'],
  },
  {
    id: 'balonku',
    title: '🎈 Balonku',
    notes: ['mi', 'fa', 'sol', 'do2', 'sol', 'mi', 'sol', 're', 'mi', 'fa', 're', 'sol', 'fa', 'mi'],
  },
  {
    id: 'pelangi',
    title: '🌈 Pelangi',
    notes: ['mi', 'mi', 'mi', 'do', 'sol', 'mi', 'fa', 'fa', 'fa', 're', 'la', 'fa', 'sol', 'sol', 'fa', 'mi', 're', 'do'],
  },
  {
    id: 'tangga',
    title: '🎵 Tangga Nada',
    notes: ['do', 're', 'mi', 'fa', 'sol', 'la', 'si', 'do2', 'si', 'la', 'sol', 'fa', 'mi', 're', 'do'],
  },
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
  const [instrument, setInstrument] = useState<InstrumentType>('marimba');
  const [activePads, setActivePads] = useState<Record<string, boolean>>({});
  const [noteCount, setNoteCount] = useState(0);
  const [selectedSong, setSelectedSong] = useState<SongGuide | null>(null);
  const [songStep, setSongStep] = useState(0);
  const [songFinished, setSongFinished] = useState(false);
  const [isDemoPlaying, setIsDemoPlaying] = useState(false);

  const [selectedTepuk, setSelectedTepuk] = useState(TEPUK_LIST[0]);
  const [clapEnergy, setClapEnergy] = useState(0);

  const lastHitRef = useRef<Record<string, number>>({});
  const padTimersRef = useRef<Record<string, number>>({});
  const demoTimersRef = useRef<number[]>([]);

  const modeRef = useRef<MusicMode>(mode);
  modeRef.current = mode;
  const instrumentRef = useRef<InstrumentType>(instrument);
  instrumentRef.current = instrument;
  const selectedSongRef = useRef<SongGuide | null>(selectedSong);
  selectedSongRef.current = selectedSong;
  const songStepRef = useRef<number>(songStep);
  songStepRef.current = songStep;
  const isDemoRef = useRef<boolean>(isDemoPlaying);
  isDemoRef.current = isDemoPlaying;

  const stopDemo = useCallback(() => {
    for (const t of demoTimersRef.current) {
      window.clearTimeout(t);
    }
    demoTimersRef.current = [];
    setIsDemoPlaying(false);
  }, []);

  useEffect(() => {
    return () => {
      stopDemo();
      for (const t of Object.values(padTimersRef.current)) {
        window.clearTimeout(t);
      }
    };
  }, [stopDemo]);

  useEffect(() => {
    stopDemo();
    if (mode === 'xylophone') {
      playVoice('music_free');
    } else {
      playVoice(selectedTepuk.id);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [mode]);

  const lightPad = useCallback((padId: string, durationMs = 260) => {
    setActivePads((prev) => ({ ...prev, [padId]: true }));
    if (padTimersRef.current[padId]) {
      window.clearTimeout(padTimersRef.current[padId]);
    }
    padTimersRef.current[padId] = window.setTimeout(() => {
      setActivePads((prev) => {
        if (!prev[padId]) return prev;
        const copy = { ...prev };
        delete copy[padId];
        return copy;
      });
    }, durationMs);
  }, []);

  const triggerPad = useCallback(
    (pad: Pad, fromUser = true) => {
      playInstrumentNote(pad.freq, instrumentRef.current, 0.5, 0.28);
      lightPad(pad.id);

      if (!fromUser) return;

      setNoteCount((c) => c + 1);

      const song = selectedSongRef.current;
      if (song && !isDemoRef.current) {
        const expectedId = song.notes[songStepRef.current];
        if (pad.id === expectedId) {
          smallSparkle(pad.x, 0.35);
          const nextStep = songStepRef.current + 1;
          if (nextStep >= song.notes.length) {
            setSongStep(song.notes.length);
            setSongFinished(true);
            burstCelebration(0.5, 0.45);
            playApplause();
            window.setTimeout(() => {
              setSongFinished(false);
              setSongStep(0);
            }, 2600);
          } else {
            setSongStep(nextStep);
          }
        }
      }
    },
    [lightPad],
  );

  // Keyboard shortcuts 1-8 for quick play on laptop/keyboard
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (modeRef.current !== 'xylophone' || e.repeat) return;
      const idx = Number(e.key) - 1;
      if (idx >= 0 && idx < PADS.length) {
        triggerPad(PADS[idx], true);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [triggerPad]);

  const playSongDemo = (song: SongGuide) => {
    stopDemo();
    setIsDemoPlaying(true);
    setSongFinished(false);
    setSongStep(0);

    song.notes.forEach((padId, idx) => {
      const timer = window.setTimeout(() => {
        const pad = PAD_BY_ID[padId];
        if (pad) {
          triggerPad(pad, false);
        }
        if (idx === song.notes.length - 1) {
          const endTimer = window.setTimeout(() => {
            setIsDemoPlaying(false);
          }, 420);
          demoTimersRef.current.push(endTimer);
        }
      }, idx * 380);
      demoTimersRef.current.push(timer);
    });
  };

  const { videoRef, cameraStatus } = useWebcamMotion((snap) => {
    const now = Date.now();
    if (modeRef.current === 'xylophone') {
      for (const pad of PADS) {
        // Larger vertical/horizontal capture zone & lower threshold for small hands at ~2m
        const motion = snap.getBoxMotion(pad.x, 0.34, 0.068);
        const last = lastHitRef.current[pad.id] || 0;
        if (motion > 0.075 && now - last > 280) {
          lastHitRef.current[pad.id] = now;
          triggerPad(pad, true);
        }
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

  const targetPadId =
    selectedSong && !isDemoPlaying && !songFinished ? selectedSong.notes[songStep] : null;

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
              <span>Kamera Aktif — Lambaikan Tangan atau Sentuh Nada!</span>
            </>
          ) : (
            <>
              <CameraOff className="w-4 h-4 text-amber-600" />
              <span>Sentuh Warna Nada untuk Bermain Musik!</span>
            </>
          )}
        </div>

        {/* Mode 1: Full 8-Note Rainbow Air-Xylophone */}
        {mode === 'xylophone' && (
          <>
            <div className="absolute top-4 right-4 z-20 bg-indigo-500 border-4 border-white text-white font-display font-bold text-2xl px-5 py-1.5 rounded-full shadow-lg flex items-center gap-2">
              <Music className="w-6 h-6" />
              <span>{noteCount}</span>
            </div>

            {/* Guided Song Progress Bar */}
            {selectedSong && (
              <div className="absolute top-16 left-1/2 -translate-x-1/2 z-20 bg-white/95 border-3 border-amber-400 rounded-2xl px-5 py-2 shadow-xl flex items-center gap-3 max-w-[92%]">
                <span className="font-display font-bold text-lg text-amber-800 whitespace-nowrap">
                  {selectedSong.title}
                </span>
                <div className="flex items-center gap-1 flex-wrap">
                  {selectedSong.notes.map((nId, idx) => {
                    const p = PAD_BY_ID[nId];
                    const done = idx < songStep;
                    const current = idx === songStep && !songFinished;
                    return (
                      <span
                        key={`${nId}-${idx}`}
                        className={`px-2 py-0.5 rounded-lg font-display font-bold text-sm transition-all ${
                          done
                            ? 'bg-emerald-500 text-white'
                            : current
                              ? 'bg-amber-400 text-white scale-115 ring-2 ring-amber-600'
                              : 'bg-slate-100 text-slate-500'
                        }`}
                      >
                        {p?.label}
                      </span>
                    );
                  })}
                </div>
                <button
                  onClick={() => playSongDemo(selectedSong)}
                  disabled={isDemoPlaying}
                  className="px-3 py-1 bg-indigo-500 hover:bg-indigo-600 disabled:opacity-50 text-white rounded-xl font-bold text-sm flex items-center gap-1 cursor-pointer whitespace-nowrap"
                >
                  <Play className="w-4 h-4" />
                  <span>Dengar</span>
                </button>
                <button
                  onClick={() => {
                    stopDemo();
                    setSongStep(0);
                    setSongFinished(false);
                  }}
                  className="p-1.5 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl cursor-pointer"
                  aria-label="Ulangi Lagu"
                >
                  <RotateCcw className="w-4 h-4" />
                </button>
              </div>
            )}

            {/* 8 Rainbow Note Pads (DO - RE - MI - FA - SOL - LA - SI - DO') */}
            <div
              className={`absolute inset-x-4 z-10 grid grid-cols-8 gap-2.5 md:gap-3.5 transition-all ${
                selectedSong ? 'top-34' : 'top-18'
              }`}
            >
              {PADS.map((pad) => {
                const isLit = Boolean(activePads[pad.id]);
                const isTarget = targetPadId === pad.id;
                return (
                  <button
                    key={pad.id}
                    type="button"
                    onPointerDown={() => triggerPad(pad, true)}
                    className={`relative rounded-[1.7rem] border-5 border-white bg-gradient-to-b ${pad.bgClass} py-6 px-2 flex flex-col items-center justify-center text-white shadow-2xl transition-transform duration-150 select-none cursor-pointer active:scale-110 ${
                      isLit
                        ? 'scale-112 ring-8 ring-yellow-200 brightness-115'
                        : isTarget
                          ? 'scale-106 ring-6 ring-amber-300 opacity-100 animate-bounce'
                          : 'opacity-88 hover:opacity-100'
                    }`}
                  >
                    {isTarget && (
                      <span className="absolute -top-9 text-3xl drop-shadow-lg pointer-events-none">
                        👇
                      </span>
                    )}
                    <span className="text-3xl md:text-4xl mb-1">{isLit ? '🎵' : pad.emoji}</span>
                    <span className="font-display font-bold text-2xl md:text-3xl drop-shadow leading-none">
                      {pad.label}
                    </span>
                    <span className="mt-1 px-2 py-0.5 rounded-full bg-black/20 font-bold text-xs md:text-sm">
                      {pad.angka}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Song Finished Celebration Banner */}
            {songFinished && (
              <div className="absolute inset-x-0 bottom-20 z-30 flex justify-center pointer-events-none">
                <div className="bg-emerald-500 border-4 border-white text-white font-display font-bold text-3xl px-8 py-3 rounded-full shadow-2xl flex items-center gap-3 animate-pop">
                  <Sparkles className="w-8 h-8 text-yellow-200" />
                  <span>Hore! Lagunya Selesai! Hebat Sekali! 🎉</span>
                </div>
              </div>
            )}

            <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 bg-white/95 border-3 border-indigo-300 text-indigo-900 font-display font-bold text-xl md:text-2xl px-7 py-2 rounded-full shadow-lg pointer-events-none text-center">
              {selectedSong
                ? `⭐ Ikuti tanda 👇 untuk memainkan ${selectedSong.title}!`
                : '🎶 Lambaikan tangan atau sentuh warna DO – DO\' untuk bermain musik!'}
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
            className={`px-4 py-2 rounded-xl font-display font-bold text-sm md:text-base cursor-pointer border-2 ${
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
            className={`px-4 py-2 rounded-xl font-display font-bold text-sm md:text-base cursor-pointer border-2 ${
              mode === 'tepuk'
                ? 'bg-emerald-500 text-white border-emerald-700'
                : 'bg-slate-50 text-slate-700 border-slate-200'
            }`}
          >
            👏 Tepuk Islami
          </button>
        </div>

        {mode === 'xylophone' && (
          <div className="flex flex-wrap items-center gap-2">
            {/* Instrument Switcher */}
            <div className="flex items-center gap-1 bg-slate-100 p-1 rounded-xl">
              {INSTRUMENTS.map((inst) => (
                <button
                  key={inst.id}
                  onClick={() => {
                    setInstrument(inst.id);
                    playInstrumentNote(523.25, inst.id, 0.35, 0.24);
                  }}
                  className={`px-3 py-1 rounded-lg font-bold text-xs md:text-sm cursor-pointer transition ${
                    instrument === inst.id
                      ? 'bg-indigo-500 text-white shadow'
                      : 'text-slate-700 hover:bg-white'
                  }`}
                >
                  {inst.label}
                </button>
              ))}
            </div>

            {/* Song Play-Along Selector */}
            <div className="flex items-center gap-1 bg-amber-50 border border-amber-200 p-1 rounded-xl">
              <button
                onClick={() => {
                  playClick();
                  stopDemo();
                  setSelectedSong(null);
                  setSongStep(0);
                  setSongFinished(false);
                }}
                className={`px-3 py-1 rounded-lg font-bold text-xs md:text-sm cursor-pointer transition ${
                  selectedSong === null
                    ? 'bg-amber-400 text-white shadow'
                    : 'text-amber-900 hover:bg-white'
                }`}
              >
                🎵 Bebas
              </button>
              {SONGS.map((song) => (
                <button
                  key={song.id}
                  onClick={() => {
                    playClick();
                    stopDemo();
                    setSelectedSong(song);
                    setSongStep(0);
                    setSongFinished(false);
                  }}
                  className={`px-3 py-1 rounded-lg font-bold text-xs md:text-sm cursor-pointer transition ${
                    selectedSong?.id === song.id
                      ? 'bg-amber-400 text-white shadow'
                      : 'text-amber-900 hover:bg-white'
                  }`}
                >
                  {song.title}
                </button>
              ))}
            </div>
          </div>
        )}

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
