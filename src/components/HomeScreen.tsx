import React from 'react';
import { Camera } from 'lucide-react';
import { ModuleId } from '../types';
import { playClick, playVoice } from '../utils/audio';

interface HomeScreenProps {
  onSelectModule: (mod: ModuleId) => void;
  presentCount: number;
  totalStudents: number;
}

const WEBCAM_MODULES: {
  id: ModuleId;
  clipId: string;
  title: string;
  subtitle: string;
  emoji: string;
  bg: string;
  border: string;
  shadow: string;
}[] = [
  {
    id: 'webcam-balloons',
    clipId: 'nav_motion',
    title: 'Pecahkan Balon',
    subtitle: 'Lambaikan tangan & lompat bersama',
    emoji: '🎈',
    bg: 'bg-sky-400 hover:bg-sky-300',
    border: 'border-sky-600',
    shadow: 'shadow-[0_8px_0_0_#0284c7]',
  },
  {
    id: 'webcam-freeze',
    clipId: 'nav_freeze',
    title: 'Lampu Hijau, Patung!',
    subtitle: 'Menari saat hijau, diam saat merah',
    emoji: '🚦',
    bg: 'bg-emerald-400 hover:bg-emerald-300',
    border: 'border-emerald-600',
    shadow: 'shadow-[0_8px_0_0_#059669]',
  },
  {
    id: 'webcam-quiz',
    clipId: 'nav_quiz',
    title: 'Kuis Gerak Kiri/Kanan',
    subtitle: 'Hijaiyah, Hewan, Warna & Doa',
    emoji: '🕌',
    bg: 'bg-purple-400 hover:bg-purple-300',
    border: 'border-purple-600',
    shadow: 'shadow-[0_8px_0_0_#7c3aed]',
  },
  {
    id: 'webcam-energy',
    clipId: 'nav_energy',
    title: 'Roket Semangat',
    subtitle: 'Tepuk & gerak bareng terbangkan roket',
    emoji: '🚀',
    bg: 'bg-amber-400 hover:bg-amber-300',
    border: 'border-amber-600',
    shadow: 'shadow-[0_8px_0_0_#d97706]',
  },
  {
    id: 'webcam-catch',
    clipId: 'nav_catch',
    title: 'Tangkap Hijaiyah',
    subtitle: 'Tangkap huruf & buah jatuh di udara',
    emoji: '🍎',
    bg: 'bg-rose-400 hover:bg-rose-300',
    border: 'border-rose-600',
    shadow: 'shadow-[0_8px_0_0_#e11d48]',
  },
  {
    id: 'webcam-mirror',
    clipId: 'nav_mirror',
    title: 'Cermin Ajaib',
    subtitle: 'Bercermin & percikan bintang gerak',
    emoji: '🪞',
    bg: 'bg-teal-400 hover:bg-teal-300',
    border: 'border-teal-600',
    shadow: 'shadow-[0_6px_0_0_#0d9488]',
  },
  {
    id: 'webcam-music',
    clipId: 'nav_music',
    title: 'Musik & Tepuk Islami',
    subtitle: 'Main nada udara & Tepuk Anak Sholeh',
    emoji: '🎹',
    bg: 'bg-indigo-400 hover:bg-indigo-300',
    border: 'border-indigo-600',
    shadow: 'shadow-[0_6px_0_0_#4338ca]',
  },
  {
    id: 'webcam-animals',
    clipId: 'nav_animals',
    title: 'Gerak Hewan',
    subtitle: 'Tirukan burung, kelinci, gajah & ikan',
    emoji: '🐾',
    bg: 'bg-orange-400 hover:bg-orange-300',
    border: 'border-orange-600',
    shadow: 'shadow-[0_6px_0_0_#c2410c]',
  },
  {
    id: 'webcam-nature',
    clipId: 'nav_nature',
    title: 'Taman Alam Ajaib',
    subtitle: 'Hujan, kupu-kupu, bintang & gelembung',
    emoji: '🌧️',
    bg: 'bg-pink-400 hover:bg-pink-300',
    border: 'border-pink-600',
    shadow: 'shadow-[0_6px_0_0_#be185d]',
  },
];

export const HomeScreen: React.FC<HomeScreenProps> = ({
  onSelectModule,
  presentCount,
  totalStudents,
}) => {
  const handleSelect = (id: ModuleId, clipId: string) => {
    playClick();
    playVoice(clipId);
    onSelectModule(id);
  };

  return (
    <div className="flex flex-col h-full w-full px-6 pb-6 pt-1 justify-between">
      {/* Upper Banner */}
      <div className="flex flex-col items-center justify-center text-center py-1 flex-shrink-0">
        <div className="inline-flex flex-wrap items-center justify-center gap-3 bg-white/95 border-2 border-emerald-200 rounded-full px-5 py-1.5 shadow-sm mb-1.5">
          <span className="text-xl">🌙</span>
          <span className="font-display font-bold text-emerald-700 text-lg tracking-wide">
            PAUD PLAYGROUP SUNAN GIRI
          </span>
          <span className="inline-flex items-center gap-1.5 text-sm font-bold bg-sky-100 text-sky-800 px-3 py-0.5 rounded-full">
            <Camera className="w-4 h-4" /> Mode Kamera — Tanpa Sentuh Layar
          </span>
        </div>

        <h1 className="font-display font-bold text-4xl md:text-5xl text-slate-800 drop-shadow-sm">
          Assalamu&apos;alaikum, Anak Hebat! ✨
        </h1>

        {/* Compact Teacher-Led Quick Buttons (Absen & Kartu Doa/Hijaiyah) */}
        <div className="flex items-center justify-center gap-3 mt-2.5">
          <button
            onClick={() => handleSelect('attendance', 'nav_attendance')}
            className="px-4 py-1.5 rounded-full bg-white hover:bg-emerald-50 border-2 border-emerald-300 text-emerald-800 font-bold text-sm shadow-sm cursor-pointer"
          >
            👋 Absen Pagi ({presentCount}/{totalStudents})
          </button>
          <button
            onClick={() => handleSelect('flashcards', 'nav_flashcards')}
            className="px-4 py-1.5 rounded-full bg-white hover:bg-amber-50 border-2 border-amber-300 text-amber-800 font-bold text-sm shadow-sm cursor-pointer"
          >
            📖 Papan Doa &amp; Hijaiyah (Ibu Guru)
          </button>
        </div>
      </div>

      {/* Main 9 Webcam-Reactive Group Games (3x3 grid for 75" TV) */}
      <div className="grid grid-cols-3 grid-rows-3 gap-4 flex-1 max-w-7xl w-full mx-auto pt-2">
        {WEBCAM_MODULES.map((mod) => (
          <button
            key={mod.id}
            onClick={() => handleSelect(mod.id, mod.clipId)}
            className={`btn-chunky ${mod.bg} ${mod.border} ${mod.shadow} border-4 rounded-[1.8rem] px-4 py-3 flex flex-col items-center justify-center text-center text-white cursor-pointer relative overflow-hidden`}
          >
            <div className="absolute top-2.5 right-2.5 bg-white/25 backdrop-blur-sm text-white text-[11px] font-bold px-2 py-0.5 rounded-full flex items-center gap-1">
              <Camera className="w-3 h-3" /> KAMERA
            </div>
            <div className="absolute -bottom-8 -left-8 w-24 h-24 bg-white/15 rounded-full pointer-events-none" />
            <div className="text-5xl md:text-6xl mb-1 drop-shadow-md">
              {mod.emoji}
            </div>
            <h2 className="font-display font-bold text-xl md:text-2xl tracking-wide drop-shadow-sm leading-tight">
              {mod.title}
            </h2>
            <p className="text-white/95 font-bold text-sm md:text-base mt-0.5 leading-tight">
              {mod.subtitle}
            </p>
          </button>
        ))}
      </div>
    </div>
  );
};
