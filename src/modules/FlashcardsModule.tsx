import React, { useState } from 'react';
import { Volume2 } from 'lucide-react';
import { playClick, playPop, playSuccess, playVoice } from '../utils/audio';
import { smallSparkle } from '../utils/celebrate';

type CategoryId = 'hijaiyah' | 'doa' | 'animals' | 'colors_numbers';

interface HijaiyahItem {
  letter: string;
  name: string;
  color: string;
}

const HIJAIYAH: HijaiyahItem[] = [
  { letter: 'ا', name: 'Alif', color: 'bg-emerald-100 border-emerald-400 text-emerald-900' },
  { letter: 'ب', name: 'Ba', color: 'bg-amber-100 border-amber-400 text-amber-900' },
  { letter: 'ت', name: 'Ta', color: 'bg-sky-100 border-sky-400 text-sky-900' },
  { letter: 'ث', name: 'Tsa', color: 'bg-rose-100 border-rose-400 text-rose-900' },
  { letter: 'ج', name: 'Jim', color: 'bg-purple-100 border-purple-400 text-purple-900' },
  { letter: 'ح', name: 'Ha', color: 'bg-teal-100 border-teal-400 text-teal-900' },
  { letter: 'خ', name: 'Kho', color: 'bg-orange-100 border-orange-400 text-orange-900' },
  { letter: 'د', name: 'Dal', color: 'bg-emerald-100 border-emerald-400 text-emerald-900' },
  { letter: 'ذ', name: 'Dzal', color: 'bg-amber-100 border-amber-400 text-amber-900' },
  { letter: 'ر', name: 'Ro', color: 'bg-sky-100 border-sky-400 text-sky-900' },
  { letter: 'ز', name: 'Zay', color: 'bg-rose-100 border-rose-400 text-rose-900' },
  { letter: 'س', name: 'Sin', color: 'bg-purple-100 border-purple-400 text-purple-900' },
  { letter: 'ش', name: 'Syin', color: 'bg-teal-100 border-teal-400 text-teal-900' },
  { letter: 'ص', name: 'Shod', color: 'bg-orange-100 border-orange-400 text-orange-900' },
  { letter: 'ض', name: 'Dhod', color: 'bg-emerald-100 border-emerald-400 text-emerald-900' },
  { letter: 'ط', name: 'Tho', color: 'bg-amber-100 border-amber-400 text-amber-900' },
  { letter: 'ظ', name: 'Zho', color: 'bg-sky-100 border-sky-400 text-sky-900' },
  { letter: 'ع', name: 'Ain', color: 'bg-rose-100 border-rose-400 text-rose-900' },
  { letter: 'غ', name: 'Ghoin', color: 'bg-purple-100 border-purple-400 text-purple-900' },
  { letter: 'ف', name: 'Fa', color: 'bg-teal-100 border-teal-400 text-teal-900' },
  { letter: 'ق', name: 'Qof', color: 'bg-orange-100 border-orange-400 text-orange-900' },
  { letter: 'ك', name: 'Kaf', color: 'bg-emerald-100 border-emerald-400 text-emerald-900' },
  { letter: 'ل', name: 'Lam', color: 'bg-amber-100 border-amber-400 text-amber-900' },
  { letter: 'م', name: 'Mim', color: 'bg-sky-100 border-sky-400 text-sky-900' },
  { letter: 'ن', name: 'Nun', color: 'bg-rose-100 border-rose-400 text-rose-900' },
  { letter: 'و', name: 'Waw', color: 'bg-purple-100 border-purple-400 text-purple-900' },
  { letter: 'ه', name: 'Ha', color: 'bg-teal-100 border-teal-400 text-teal-900' },
  { letter: 'ي', name: 'Ya', color: 'bg-orange-100 border-orange-400 text-orange-900' },
];

const DOA_LIST = [
  {
    title: 'Membaca Bismillah',
    emoji: '🤲',
    arabic: 'بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ',
    latin: 'Bismillahirrahmanirrahim',
    meaning: 'Dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang',
    speech: 'Bismillahirrahmanirrahim. Artinya, dengan menyebut nama Allah Yang Maha Pengasih lagi Maha Penyayang.',
  },
  {
    title: 'Mengucap Alhamdulillah',
    emoji: '✨',
    arabic: 'الْحَمْدُ لِلَّهِ رَبِّ الْعَالَمِينَ',
    latin: 'Alhamdulillahi Rabbil Alamin',
    meaning: 'Segala puji bagi Allah Tuhan seluruh alam',
    speech: 'Alhamdulillahi Rabbil Alamin. Artinya, segala puji bagi Allah Tuhan seluruh alam.',
  },
  {
    title: 'Doa Sebelum Makan',
    emoji: '🍽️',
    arabic: 'اللَّهُمَّ بَارِكْ لَنَا فِيمَا رَزَقْتَنَا وَقِنَا عَذَابَ النَّارِ',
    latin: 'Allahumma barik lana fima razaqtana waqina adzabannar',
    meaning: 'Ya Allah berkahilah rezeki kami dan lindungilah kami dari api neraka',
    speech: 'Doa sebelum makan. Allahumma barik lana fima razaqtana waqina adzabannar.',
  },
  {
    title: 'Doa Sebelum Tidur',
    emoji: '🌙',
    arabic: 'بِاسْمِكَ اللَّهُمَّ أَحْيَا وَبِاسْمِكَ أَمُوتُ',
    latin: 'Bismika Allahumma ahyaa wa bismika amuut',
    meaning: 'Dengan nama-Mu ya Allah aku hidup dan aku mati',
    speech: 'Doa sebelum tidur. Bismika Allahumma ahyaa wa bismika amuut.',
  },
  {
    title: 'Doa untuk Ibu & Ayah',
    emoji: '❤️',
    arabic: 'رَبِّ اغْفِرْ لِي وَلِوَالِدَيَّ وَارْحَمْهُمَا كَمَا رَبَّيَانِي صَغِيرًا',
    latin: 'Rabbighfirli waliwalidayya warhamhuma kama rabbayani shaghira',
    meaning: 'Ya Allah ampunilah aku dan kedua orang tuaku, sayangilah mereka seperti mereka menyayangiku sejak kecil',
    speech: 'Doa untuk Ibu dan Ayah. Rabbighfirli waliwalidayya warhamhuma kama rabbayani shaghira.',
  },
  {
    title: 'Kalimat Subhanallah',
    emoji: '🌻',
    arabic: 'سُبْحَانَ اللَّهِ',
    latin: 'Subhanallah',
    meaning: 'Maha Suci Allah',
    speech: 'Subhanallah. Artinya, Maha Suci Allah.',
  },
];

const ANIMALS = [
  { emoji: '🐱', id: 'Kucing', en: 'Cat', sound: 'Meong meong!', bg: 'bg-orange-100 border-orange-300' },
  { emoji: '🐄', id: 'Sapi', en: 'Cow', sound: 'Mooo mooo!', bg: 'bg-emerald-100 border-emerald-300' },
  { emoji: '🐔', id: 'Ayam', en: 'Chicken', sound: 'Kukuruyuk!', bg: 'bg-amber-100 border-amber-300' },
  { emoji: '🦆', id: 'Bebek', en: 'Duck', sound: 'Kwek kwek kwek!', bg: 'bg-sky-100 border-sky-300' },
  { emoji: '🐑', id: 'Domba', en: 'Sheep', sound: 'Mbeek mbeek!', bg: 'bg-purple-100 border-purple-300' },
  { emoji: '🐘', id: 'Gajah', en: 'Elephant', sound: 'Preeet! Gajah besar sekali!', bg: 'bg-teal-100 border-teal-300' },
  { emoji: '🦁', id: 'Singa', en: 'Lion', sound: 'Auuummm!', bg: 'bg-yellow-100 border-yellow-300' },
  { emoji: '🐦', id: 'Burung', en: 'Bird', sound: 'Cuit cuit cuit!', bg: 'bg-rose-100 border-rose-300' },
];

const COLORS_AND_NUMBERS = [
  { label: 'Merah', sub: 'Red', emoji: '🍎', hex: '#ef4444', speech: 'Ini warna Merah! Seperti buah apel.' },
  { label: 'Kuning', sub: 'Yellow', emoji: '🍌', hex: '#facc15', speech: 'Ini warna Kuning! Seperti buah pisang.' },
  { label: 'Biru', sub: 'Blue', emoji: '🐳', hex: '#38bdf8', speech: 'Ini warna Biru! Seperti langit dan laut.' },
  { label: 'Hijau', sub: 'Green', emoji: '🐸', hex: '#22c55e', speech: 'Ini warna Hijau! Seperti daun di pohon.' },
  { label: '1 — Satu', sub: '⭐', emoji: '1️⃣', hex: '#f97316', speech: 'Angka satu! Ada satu bintang.' },
  { label: '2 — Dua', sub: '⭐⭐', emoji: '2️⃣', hex: '#a855f7', speech: 'Angka dua! Satu, dua!' },
  { label: '3 — Tiga', sub: '⭐⭐⭐', emoji: '3️⃣', hex: '#ec4899', speech: 'Angka tiga! Satu, dua, tiga!' },
  { label: '4 — Empat', sub: '⭐⭐⭐⭐', emoji: '4️⃣', hex: '#14b8a6', speech: 'Angka empat! Satu, dua, tiga, empat!' },
  { label: '5 — Lima', sub: '⭐⭐⭐⭐⭐', emoji: '5️⃣', hex: '#6366f1', speech: 'Angka lima! MasyaAllah pintar berhitung!' },
];

export const FlashcardsModule: React.FC = () => {
  const [category, setCategory] = useState<CategoryId>('hijaiyah');
  const [spotlight, setSpotlight] = useState<{
    main: string;
    title: string;
    subtitle: string;
    isArabic?: boolean;
    clipId: string;
    speech: string;
  } | null>({
    main: 'ا',
    title: 'Alif',
    subtitle: 'Sentuh huruf di bawah untuk mendengarkan suaranya!',
    isArabic: true,
    clipId: 'hijaiyah_0',
    speech: 'Huruf Alif',
  });

  const handleCategoryChange = (cat: CategoryId) => {
    playClick();
    setCategory(cat);
    if (cat === 'hijaiyah') {
      setSpotlight({
        main: 'ا',
        title: 'Alif',
        subtitle: 'Sentuh huruf Hijaiyah di bawah!',
        isArabic: true,
        clipId: 'hijaiyah_0',
        speech: 'Huruf Alif',
      });
    } else if (cat === 'doa') {
      const d = DOA_LIST[0];
      setSpotlight({
        main: d.arabic,
        title: `${d.emoji} ${d.title}`,
        subtitle: `${d.latin} — "${d.meaning}"`,
        isArabic: true,
        clipId: 'doa_0',
        speech: d.speech,
      });
    } else if (cat === 'animals') {
      const a = ANIMALS[0];
      setSpotlight({
        main: a.emoji,
        title: `${a.id} (${a.en})`,
        subtitle: a.sound,
        clipId: 'animal_0',
        speech: `${a.id}. ${a.sound}`,
      });
    } else {
      const c = COLORS_AND_NUMBERS[0];
      setSpotlight({
        main: c.emoji,
        title: c.label,
        subtitle: c.sub,
        clipId: 'cn_0',
        speech: c.speech,
      });
    }
  };

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 justify-between gap-3">
      {/* Upper Display Stage (Spotlight) */}
      <div className="flex-shrink-0 flex flex-col items-center">
        {spotlight && (
          <button
            onClick={() => {
              playPop();
              playVoice(spotlight.clipId, spotlight.speech);
            }}
            className="w-full max-w-5xl bg-white border-4 border-amber-300 rounded-[2rem] px-8 py-4 shadow-md flex items-center justify-between gap-6 cursor-pointer hover:bg-amber-50/50 transition"
          >
            <div
              className={`flex-shrink-0 text-center min-w-[120px] ${
                spotlight.isArabic
                  ? 'font-arabic text-5xl md:text-6xl text-emerald-700'
                  : 'text-6xl md:text-7xl'
              }`}
            >
              {spotlight.main}
            </div>
            <div className="flex-1 text-left">
              <div className="font-display font-bold text-2xl md:text-3xl text-slate-800">
                {spotlight.title}
              </div>
              <div className="text-slate-600 font-bold text-base md:text-lg mt-1 leading-snug">
                {spotlight.subtitle}
              </div>
            </div>
            <div className="flex-shrink-0 bg-amber-400 text-white p-4 rounded-2xl shadow">
              <Volume2 className="w-8 h-8" />
            </div>
          </button>
        )}
      </div>

      {/* Category Switcher (Middle-Lower) */}
      <div className="grid grid-cols-4 gap-3 max-w-5xl w-full mx-auto flex-shrink-0">
        {[
          { id: 'hijaiyah' as CategoryId, label: '🕌 Hijaiyah' },
          { id: 'doa' as CategoryId, label: '🤲 Doa Harian' },
          { id: 'animals' as CategoryId, label: '🐾 Hewan' },
          { id: 'colors_numbers' as CategoryId, label: '🌈 Warna & Angka' },
        ].map((tab) => (
          <button
            key={tab.id}
            onClick={() => handleCategoryChange(tab.id)}
            className={`btn-chunky py-3 px-4 rounded-2xl font-display font-bold text-lg md:text-xl border-3 cursor-pointer ${
              category === tab.id
                ? 'bg-emerald-500 text-white border-emerald-700 shadow-[0_5px_0_0_#047857]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-emerald-50'
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {/* Bottom Child-Reach Interactive Grid */}
      <div className="flex-1 max-w-6xl w-full mx-auto overflow-y-auto px-1 pb-1">
        {category === 'hijaiyah' && (
          <div className="grid grid-cols-7 gap-3 h-full" dir="rtl">
            {HIJAIYAH.map((item, idx) => (
              <button
                key={item.letter}
                onClick={() => {
                  playPop();
                  smallSparkle(0.5, 0.35);
                  playVoice(`hijaiyah_${idx}`, `Huruf ${item.name}`);
                  setSpotlight({
                    main: item.letter,
                    title: `Huruf ${item.name}`,
                    subtitle: 'Ayo tirukan bersama-sama!',
                    isArabic: true,
                    clipId: `hijaiyah_${idx}`,
                    speech: `Huruf ${item.name}`,
                  });
                }}
                className={`btn-chunky ${item.color} border-3 rounded-2xl p-2 flex flex-col items-center justify-center shadow-sm cursor-pointer`}
              >
                <span className="font-arabic text-4xl md:text-5xl leading-none">{item.letter}</span>
                <span className="font-display font-bold text-sm md:text-base mt-1" dir="ltr">
                  {item.name}
                </span>
              </button>
            ))}
          </div>
        )}

        {category === 'doa' && (
          <div className="grid grid-cols-2 md:grid-cols-3 gap-4 h-full">
            {DOA_LIST.map((doa, idx) => (
              <button
                key={doa.title}
                onClick={() => {
                  playSuccess();
                  playVoice(`doa_${idx}`, doa.speech);
                  setSpotlight({
                    main: doa.arabic,
                    title: `${doa.emoji} ${doa.title}`,
                    subtitle: `${doa.latin} — "${doa.meaning}"`,
                    isArabic: true,
                    clipId: `doa_${idx}`,
                    speech: doa.speech,
                  });
                }}
                className="btn-chunky bg-emerald-50 hover:bg-emerald-100 border-4 border-emerald-300 rounded-3xl p-4 flex flex-col items-center justify-center text-center cursor-pointer shadow-sm"
              >
                <span className="text-5xl mb-1">{doa.emoji}</span>
                <span className="font-display font-bold text-xl md:text-2xl text-emerald-900">
                  {doa.title}
                </span>
                <span className="text-sm font-bold text-emerald-700 mt-1 line-clamp-1">
                  {doa.latin}
                </span>
              </button>
            ))}
          </div>
        )}

        {category === 'animals' && (
          <div className="grid grid-cols-4 gap-4 h-full">
            {ANIMALS.map((a, idx) => (
              <button
                key={a.id}
                onClick={() => {
                  playPop();
                  smallSparkle(0.5, 0.35);
                  playVoice(`animal_${idx}`, `${a.id}! ${a.sound}`);
                  setSpotlight({
                    main: a.emoji,
                    title: `${a.id} (${a.en})`,
                    subtitle: a.sound,
                    clipId: `animal_${idx}`,
                    speech: `${a.id}! ${a.sound}`,
                  });
                }}
                className={`btn-chunky ${a.bg} border-4 rounded-3xl p-4 flex flex-col items-center justify-center cursor-pointer shadow-sm`}
              >
                <span className="text-6xl md:text-7xl mb-1">{a.emoji}</span>
                <span className="font-display font-bold text-2xl text-slate-800">{a.id}</span>
                <span className="text-sm font-bold text-slate-600">{a.en}</span>
              </button>
            ))}
          </div>
        )}

        {category === 'colors_numbers' && (
          <div className="grid grid-cols-3 md:grid-cols-5 gap-4 h-full">
            {COLORS_AND_NUMBERS.map((item, idx) => (
              <button
                key={item.label}
                onClick={() => {
                  playPop();
                  smallSparkle(0.5, 0.35);
                  playVoice(`cn_${idx}`, item.speech);
                  setSpotlight({
                    main: item.emoji,
                    title: item.label,
                    subtitle: item.sub,
                    clipId: `cn_${idx}`,
                    speech: item.speech,
                  });
                }}
                style={{ backgroundColor: item.hex }}
                className="btn-chunky border-4 border-white/60 rounded-3xl p-4 text-white flex flex-col items-center justify-center shadow-md cursor-pointer"
              >
                <span className="text-5xl mb-1 drop-shadow">{item.emoji}</span>
                <span className="font-display font-bold text-xl md:text-2xl drop-shadow-sm">
                  {item.label}
                </span>
                <span className="text-base font-bold opacity-95 mt-0.5">{item.sub}</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
