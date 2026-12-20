import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Camera, CameraOff, Shuffle, SkipForward, Volume2 } from 'lucide-react';
import { useWebcamMotion } from '../hooks/useWebcamMotion';
import { playClick, playGentleWrong, playSuccess, playVoice } from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

export type QuizCategoryId = 'islami' | 'animals' | 'general' | 'mixed';

interface QuizQuestion {
  id: string;
  category: Exclude<QuizCategoryId, 'mixed'>;
  question: string;
  clipId: string;
  left: { display: string; label: string; isArabic?: boolean };
  right: { display: string; label: string; isArabic?: boolean };
  answer: 'left' | 'right';
}

const ALL_QUESTIONS: QuizQuestion[] = [
  // ==================== ISLAMI (12 SOAL) ====================
  {
    id: 'i1',
    category: 'islami',
    question: 'Yang mana huruf ALIF?',
    clipId: 'quiz_q_alif',
    left: { display: 'ا', label: 'Alif', isArabic: true },
    right: { display: 'ب', label: 'Ba', isArabic: true },
    answer: 'left',
  },
  {
    id: 'i2',
    category: 'islami',
    question: 'Yang mana huruf BA?',
    clipId: 'quiz_q_ba',
    left: { display: 'ت', label: 'Ta', isArabic: true },
    right: { display: 'ب', label: 'Ba', isArabic: true },
    answer: 'right',
  },
  {
    id: 'i3',
    category: 'islami',
    question: 'Yang mana huruf TA?',
    clipId: 'quiz_q_ta',
    left: { display: 'ت', label: 'Ta', isArabic: true },
    right: { display: 'ج', label: 'Jim', isArabic: true },
    answer: 'left',
  },
  {
    id: 'i4',
    category: 'islami',
    question: 'Yang mana huruf JIM?',
    clipId: 'quiz_q_jim',
    left: { display: 'م', label: 'Mim', isArabic: true },
    right: { display: 'ج', label: 'Jim', isArabic: true },
    answer: 'right',
  },
  {
    id: 'i5',
    category: 'islami',
    question: 'Yang mana huruf MIM?',
    clipId: 'quiz_q_mim',
    left: { display: 'م', label: 'Mim', isArabic: true },
    right: { display: 'ن', label: 'Nun', isArabic: true },
    answer: 'left',
  },
  {
    id: 'i6',
    category: 'islami',
    question: 'Yang mana huruf SIN?',
    clipId: 'quiz_q_sin',
    left: { display: 'ا', label: 'Alif', isArabic: true },
    right: { display: 'س', label: 'Sin', isArabic: true },
    answer: 'right',
  },
  {
    id: 'i7',
    category: 'islami',
    question: 'Mana tempat kita sholat berjamaah?',
    clipId: 'quiz_q_mosque',
    left: { display: '🕌', label: 'Masjid' },
    right: { display: '🚗', label: 'Mobil' },
    answer: 'left',
  },
  {
    id: 'i8',
    category: 'islami',
    question: 'Sebelum makan kita membaca apa?',
    clipId: 'quiz_q_bismillah',
    left: { display: '😴', label: 'Tidur' },
    right: { display: '🤲', label: 'Bismillah' },
    answer: 'right',
  },
  {
    id: 'i9',
    category: 'islami',
    question: 'Sesudah makan kita mengucap apa?',
    clipId: 'quiz_q_alhamdulillah',
    left: { display: '✨', label: 'Alhamdulillah' },
    right: { display: '😢', label: 'Menangis' },
    answer: 'left',
  },
  {
    id: 'i10',
    category: 'islami',
    question: 'Yang mana kitab suci Al-Qur\'an?',
    clipId: 'quiz_q_quran',
    left: { display: '⚽', label: 'Bola' },
    right: { display: '📖', label: 'Al-Qur\'an' },
    answer: 'right',
  },
  {
    id: 'i11',
    category: 'islami',
    question: 'Sholat Subuh waktunya kapan ya?',
    clipId: 'quiz_q_subuh',
    left: { display: '🌅', label: 'Pagi Hari' },
    right: { display: '🌙', label: 'Malam Hari' },
    answer: 'left',
  },
  {
    id: 'i12',
    category: 'islami',
    question: 'Mana perlengkapan untuk sholat?',
    clipId: 'quiz_q_sholat',
    left: { display: '🧸', label: 'Boneka' },
    right: { display: '🕌', label: 'Sajadah & Peci' },
    answer: 'right',
  },

  // ==================== BINATANG (12 SOAL) ====================
  {
    id: 'a1',
    category: 'animals',
    question: 'Mana hewan yang bunyinya MEONG?',
    clipId: 'quiz_q_cat',
    left: { display: '🦆', label: 'Bebek' },
    right: { display: '🐱', label: 'Kucing' },
    answer: 'right',
  },
  {
    id: 'a2',
    category: 'animals',
    question: 'Mana hewan yang bunyinya MOOO?',
    clipId: 'quiz_q_cow',
    left: { display: '🐄', label: 'Sapi' },
    right: { display: '🐔', label: 'Ayam' },
    answer: 'left',
  },
  {
    id: 'a3',
    category: 'animals',
    question: 'Mana hewan yang bunyinya KWEK KWEK?',
    clipId: 'quiz_q_duck',
    left: { display: '🦁', label: 'Singa' },
    right: { display: '🦆', label: 'Bebek' },
    answer: 'right',
  },
  {
    id: 'a4',
    category: 'animals',
    question: 'Mana hewan yang bunyinya KUKURUYUK?',
    clipId: 'quiz_q_chicken',
    left: { display: '🐔', label: 'Ayam' },
    right: { display: '🐑', label: 'Domba' },
    answer: 'left',
  },
  {
    id: 'a5',
    category: 'animals',
    question: 'Mana hewan yang bunyinya MBEEK?',
    clipId: 'quiz_q_sheep',
    left: { display: '🐘', label: 'Gajah' },
    right: { display: '🐑', label: 'Domba' },
    answer: 'right',
  },
  {
    id: 'a6',
    category: 'animals',
    question: 'Mana hewan yang belalainya panjang?',
    clipId: 'quiz_q_elephant',
    left: { display: '🐘', label: 'Gajah' },
    right: { display: '🐰', label: 'Kelinci' },
    answer: 'left',
  },
  {
    id: 'a7',
    category: 'animals',
    question: 'Mana hewan yang suka wortel & melompat?',
    clipId: 'quiz_q_rabbit',
    left: { display: '🐟', label: 'Ikan' },
    right: { display: '🐰', label: 'Kelinci' },
    answer: 'right',
  },
  {
    id: 'a8',
    category: 'animals',
    question: 'Mana hewan yang bisa terbang di langit?',
    clipId: 'quiz_q_bird',
    left: { display: '🐦', label: 'Burung' },
    right: { display: '🐄', label: 'Sapi' },
    answer: 'left',
  },
  {
    id: 'a9',
    category: 'animals',
    question: 'Mana hewan yang berenang di air?',
    clipId: 'quiz_q_fish',
    left: { display: '🦁', label: 'Singa' },
    right: { display: '🐟', label: 'Ikan' },
    answer: 'right',
  },
  {
    id: 'a10',
    category: 'animals',
    question: 'Mana hewan yang sayapnya warna-warni?',
    clipId: 'quiz_q_butterfly',
    left: { display: '🦋', label: 'Kupu-kupu' },
    right: { display: '🐢', label: 'Kura-kura' },
    answer: 'left',
  },
  {
    id: 'a11',
    category: 'animals',
    question: 'Mana hewan yang jalannya pelan & bertempurung?',
    clipId: 'quiz_q_turtle',
    left: { display: '🐱', label: 'Kucing' },
    right: { display: '🐢', label: 'Kura-kura' },
    answer: 'right',
  },
  {
    id: 'a12',
    category: 'animals',
    question: 'Mana hewan yang suka makan pisang?',
    clipId: 'quiz_q_monkey',
    left: { display: '🐵', label: 'Monyet' },
    right: { display: '🦆', label: 'Bebek' },
    answer: 'left',
  },

  // ==================== WARNA, BUAH & ANGKA (10 SOAL) ====================
  {
    id: 'g1',
    category: 'general',
    question: 'Mana buah yang warnanya MERAH?',
    clipId: 'quiz_q_red',
    left: { display: '🍎', label: 'Apel Merah' },
    right: { display: '🍌', label: 'Pisang Kuning' },
    answer: 'left',
  },
  {
    id: 'g2',
    category: 'general',
    question: 'Mana buah yang warnanya KUNING?',
    clipId: 'quiz_q_yellow',
    left: { display: '🍇', label: 'Anggur Ungu' },
    right: { display: '🍌', label: 'Pisang Kuning' },
    answer: 'right',
  },
  {
    id: 'g3',
    category: 'general',
    question: 'Mana yang warnanya HIJAU?',
    clipId: 'quiz_q_green',
    left: { display: '🐸', label: 'Katak Hijau' },
    right: { display: '🍓', label: 'Stroberi Merah' },
    answer: 'left',
  },
  {
    id: 'g4',
    category: 'general',
    question: 'Mana yang warnanya BIRU?',
    clipId: 'quiz_q_blue',
    left: { display: '🌻', label: 'Bunga Kuning' },
    right: { display: '🐳', label: 'Paus Biru' },
    answer: 'right',
  },
  {
    id: 'g5',
    category: 'general',
    question: 'Mana benda yang bentuknya BULAT?',
    clipId: 'quiz_q_round',
    left: { display: '⚽', label: 'Bola Bulat' },
    right: { display: '🎁', label: 'Kado Kotak' },
    answer: 'left',
  },
  {
    id: 'g6',
    category: 'general',
    question: 'Mana yang jumlah bintangnya SATU (1)?',
    clipId: 'quiz_q_one',
    left: { display: '⭐⭐⭐', label: 'Tiga (3)' },
    right: { display: '⭐', label: 'Satu (1)' },
    answer: 'right',
  },
  {
    id: 'g7',
    category: 'general',
    question: 'Mana yang jumlah apelnya DUA (2)?',
    clipId: 'quiz_q_two',
    left: { display: '🍎🍎', label: 'Dua (2)' },
    right: { display: '🍎', label: 'Satu (1)' },
    answer: 'left',
  },
  {
    id: 'g8',
    category: 'general',
    question: 'Mana yang jumlah bunganya TIGA (3)?',
    clipId: 'quiz_q_three',
    left: { display: '🌸', label: 'Satu (1)' },
    right: { display: '🌸🌸🌸', label: 'Tiga (3)' },
    answer: 'right',
  },
  {
    id: 'g9',
    category: 'general',
    question: 'Mana kendaraan di JALAN RAYA?',
    clipId: 'quiz_q_car',
    left: { display: '🚗', label: 'Mobil' },
    right: { display: '✈️', label: 'Pesawat' },
    answer: 'left',
  },
  {
    id: 'g10',
    category: 'general',
    question: 'Mana kendaraan yang TERBANG di langit?',
    clipId: 'quiz_q_plane',
    left: { display: '🚢', label: 'Kapal Laut' },
    right: { display: '✈️', label: 'Pesawat' },
    answer: 'right',
  },
];

const CATEGORIES: {
  id: QuizCategoryId;
  label: string;
  emoji: string;
  desc: string;
  count: number;
  cardStyle: string;
  pillStyle: string;
}[] = [
  {
    id: 'islami',
    label: 'Kuis Islami',
    emoji: '🕌',
    desc: 'Hijaiyah, Masjid, Doa & Sholat',
    count: ALL_QUESTIONS.filter((q) => q.category === 'islami').length,
    cardStyle: 'bg-emerald-400 hover:bg-emerald-300 border-emerald-600 shadow-[0_8px_0_0_#059669]',
    pillStyle: 'bg-emerald-500 text-white border-emerald-700',
  },
  {
    id: 'animals',
    label: 'Kuis Binatang',
    emoji: '🐾',
    desc: 'Suara, Ciri & Kebiasaan Hewan',
    count: ALL_QUESTIONS.filter((q) => q.category === 'animals').length,
    cardStyle: 'bg-amber-400 hover:bg-amber-300 border-amber-600 shadow-[0_8px_0_0_#d97706]',
    pillStyle: 'bg-amber-500 text-white border-amber-700',
  },
  {
    id: 'general',
    label: 'Warna, Buah & Angka',
    emoji: '🌈',
    desc: 'Warna, Bentuk, Berhitung 1–3',
    count: ALL_QUESTIONS.filter((q) => q.category === 'general').length,
    cardStyle: 'bg-sky-400 hover:bg-sky-300 border-sky-600 shadow-[0_8px_0_0_#0284c7]',
    pillStyle: 'bg-sky-500 text-white border-sky-700',
  },
  {
    id: 'mixed',
    label: 'Campur Semua',
    emoji: '🎲',
    desc: 'Semua soal digabung & acak',
    count: ALL_QUESTIONS.length,
    cardStyle: 'bg-purple-400 hover:bg-purple-300 border-purple-600 shadow-[0_8px_0_0_#7c3aed]',
    pillStyle: 'bg-purple-500 text-white border-purple-700',
  },
];

function shuffleArray<T>(arr: T[]): T[] {
  const copy = [...arr];
  for (let i = copy.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [copy[i], copy[j]] = [copy[j], copy[i]];
  }
  return copy;
}

export const WebcamQuizModule: React.FC = () => {
  const [selectedCategory, setSelectedCategory] = useState<QuizCategoryId | null>(null);
  const [shuffleSeed, setShuffleSeed] = useState(0);
  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [leftCharge, setLeftCharge] = useState(0);
  const [rightCharge, setRightCharge] = useState(0);
  const [feedback, setFeedback] = useState<'none' | 'correct' | 'wrong-left' | 'wrong-right'>('none');

  const questions = useMemo(() => {
    if (!selectedCategory) return [];
    const filtered =
      selectedCategory === 'mixed'
        ? ALL_QUESTIONS
        : ALL_QUESTIONS.filter((q) => q.category === selectedCategory);
    return shuffleSeed > 0 || selectedCategory === 'mixed' ? shuffleArray(filtered) : filtered;
  }, [selectedCategory, shuffleSeed]);

  const questionsRef = useRef<QuizQuestion[]>([]);
  questionsRef.current = questions;
  const qIdxRef = useRef(0);
  qIdxRef.current = qIdx;
  const feedbackRef = useRef(feedback);
  feedbackRef.current = feedback;
  const leftRef = useRef(0);
  const rightRef = useRef(0);
  const readyAtRef = useRef(Date.now() + 1400);

  const q = questions[qIdx];

  useEffect(() => {
    if (!q) return;
    readyAtRef.current = Date.now() + 1400;
    leftRef.current = 0;
    rightRef.current = 0;
    setLeftCharge(0);
    setRightCharge(0);
    setFeedback('none');
    playVoice(q.clipId);
  }, [q]);

  const handleChooseCategory = (cat: QuizCategoryId) => {
    playClick();
    setSelectedCategory(cat);
    setQIdx(0);
    setScore(0);
    setShuffleSeed(0);
  };

  const triggerChoice = (side: 'left' | 'right') => {
    const list = questionsRef.current;
    const currentQ = list[qIdxRef.current];
    if (!currentQ) return;

    if (side === currentQ.answer) {
      feedbackRef.current = 'correct';
      setFeedback('correct');
      setScore((s) => s + 1);
      playSuccess();
      burstCelebration(side === 'left' ? 0.25 : 0.75, 0.5);
      playVoice('quiz_correct');
      setTimeout(() => {
        setQIdx((i) => (i + 1) % list.length);
      }, 2700);
    } else {
      const wrongState = side === 'left' ? 'wrong-left' : 'wrong-right';
      feedbackRef.current = wrongState;
      setFeedback(wrongState);
      playGentleWrong();
      playVoice('quiz_wrong');
      leftRef.current = 0;
      rightRef.current = 0;
      setLeftCharge(0);
      setRightCharge(0);
      readyAtRef.current = Date.now() + 1400;
      setTimeout(() => {
        setFeedback('none');
      }, 1400);
    }
  };

  const { videoRef, cameraStatus } = useWebcamMotion((snap) => {
    if (!questionsRef.current.length) return;
    if (feedbackRef.current === 'correct') return;
    if (Date.now() < readyAtRef.current) return;

    const leftActive = snap.left > 0.065 && snap.left > snap.right * 1.15;
    const rightActive = snap.right > 0.065 && snap.right > snap.left * 1.15;

    if (leftActive) {
      leftRef.current = Math.min(100, leftRef.current + 3.2);
      rightRef.current = Math.max(0, rightRef.current - 2.5);
    } else if (rightActive) {
      rightRef.current = Math.min(100, rightRef.current + 3.2);
      leftRef.current = Math.max(0, leftRef.current - 2.5);
    } else {
      leftRef.current = Math.max(0, leftRef.current - 1.4);
      rightRef.current = Math.max(0, rightRef.current - 1.4);
    }

    setLeftCharge(Math.round(leftRef.current));
    setRightCharge(Math.round(rightRef.current));

    if (leftRef.current >= 100) {
      triggerChoice('left');
    } else if (rightRef.current >= 100) {
      triggerChoice('right');
    }
  });

  // Category Selection Screen (Teacher picks Islami / Binatang / Warna & Angka / Campur)
  if (!selectedCategory || !q) {
    return (
      <div className="flex flex-col h-full w-full px-6 pb-6 pt-2 justify-between max-w-6xl mx-auto">
        <div className="text-center py-2">
          <h1 className="font-display font-bold text-4xl md:text-5xl text-purple-900">
            🕌 Pilih Kategori Kuis Gerak Kiri / Kanan
          </h1>
          <p className="text-slate-600 font-bold text-xl mt-2">
            Total {ALL_QUESTIONS.length} soal seru! Anak-anak menjawab dengan melambaikan tangan di sisi KIRI atau KANAN.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-6 flex-1 py-4">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleChooseCategory(cat.id)}
              className={`btn-chunky ${cat.cardStyle} border-4 rounded-[2.2rem] p-6 text-white flex flex-col items-center justify-center text-center cursor-pointer relative overflow-hidden`}
            >
              <span className="absolute top-4 right-4 bg-white/25 px-3.5 py-1 rounded-full font-bold text-sm">
                {cat.count} Soal
              </span>
              <span className="text-7xl mb-2 drop-shadow-md animate-float">{cat.emoji}</span>
              <h2 className="font-display font-bold text-3xl md:text-4xl drop-shadow-sm">
                {cat.label}
              </h2>
              <p className="text-white/95 font-bold text-lg mt-1">{cat.desc}</p>
            </button>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      {/* Main Webcam Split-Zone Stage */}
      <div className="relative flex-1 rounded-[2.2rem] overflow-hidden border-6 border-purple-400 shadow-xl bg-slate-900">
        <video
          ref={videoRef}
          playsInline
          muted
          className={`absolute inset-0 w-full h-full object-cover scale-x-[-1] ${
            cameraStatus === 'active' ? 'opacity-100' : 'opacity-20'
          }`}
        />

        {/* Top Question Banner */}
        <div className="absolute top-4 left-1/2 -translate-x-1/2 z-20 w-[90%] max-w-5xl bg-white/95 border-4 border-purple-300 rounded-3xl px-7 py-3 shadow-xl flex items-center justify-between gap-4">
          <div className="flex items-center gap-3 flex-wrap">
            <span className="bg-amber-400 text-white font-display font-bold text-xl px-4 py-1 rounded-full shadow-sm">
              ⭐ {score}
            </span>
            <span className="bg-purple-100 text-purple-800 font-bold text-base px-3.5 py-1 rounded-full">
              Soal {qIdx + 1} / {questions.length}
            </span>
            <h1 className="font-display font-bold text-2xl md:text-4xl text-slate-800">
              {q.question}
            </h1>
          </div>
          <button
            onClick={() => playVoice(q.clipId)}
            className="flex-shrink-0 p-3 bg-purple-100 hover:bg-purple-200 text-purple-700 rounded-2xl cursor-pointer"
            aria-label="Ulangi Pertanyaan"
          >
            <Volume2 className="w-7 h-7" />
          </button>
        </div>

        {/* Left & Right Interactive Motion Zones */}
        <div className="absolute inset-x-6 top-28 bottom-6 z-10 grid grid-cols-2 gap-8">
          {/* LEFT ZONE */}
          <div
            className={`rounded-[2.2rem] border-6 p-6 flex flex-col items-center justify-between backdrop-blur-[2px] transition-all ${
              feedback === 'correct' && q.answer === 'left'
                ? 'bg-emerald-500/80 border-white scale-105'
                : feedback === 'wrong-left'
                  ? 'bg-rose-500/50 border-rose-300 animate-wobble'
                  : 'bg-sky-500/35 border-sky-200'
            }`}
          >
            <div className="bg-white/95 text-sky-900 font-display font-bold text-2xl px-6 py-1.5 rounded-full shadow">
              ⬅️ GERAK DI KIRI
            </div>

            <div className="bg-white/95 rounded-[2rem] px-10 py-6 shadow-xl text-center min-w-[220px]">
              <div
                className={
                  q.left.isArabic
                    ? 'font-arabic text-8xl md:text-9xl text-emerald-700 leading-none'
                    : q.left.display.length > 2
                      ? 'text-6xl md:text-7xl leading-none tracking-wide'
                      : 'text-8xl md:text-9xl leading-none'
                }
              >
                {q.left.display}
              </div>
              <div className="font-display font-bold text-3xl text-slate-800 mt-3">
                {q.left.label}
              </div>
            </div>

            <div className="w-full h-7 bg-white/80 rounded-full overflow-hidden border-3 border-white shadow">
              <div
                className="h-full bg-emerald-400 transition-all duration-100"
                style={{ width: `${leftCharge}%` }}
              />
            </div>
          </div>

          {/* RIGHT ZONE */}
          <div
            className={`rounded-[2.2rem] border-6 p-6 flex flex-col items-center justify-between backdrop-blur-[2px] transition-all ${
              feedback === 'correct' && q.answer === 'right'
                ? 'bg-emerald-500/80 border-white scale-105'
                : feedback === 'wrong-right'
                  ? 'bg-rose-500/50 border-rose-300 animate-wobble'
                  : 'bg-amber-500/35 border-amber-200'
            }`}
          >
            <div className="bg-white/95 text-amber-900 font-display font-bold text-2xl px-6 py-1.5 rounded-full shadow">
              GERAK DI KANAN ➡️
            </div>

            <div className="bg-white/95 rounded-[2rem] px-10 py-6 shadow-xl text-center min-w-[220px]">
              <div
                className={
                  q.right.isArabic
                    ? 'font-arabic text-8xl md:text-9xl text-emerald-700 leading-none'
                    : q.right.display.length > 2
                      ? 'text-6xl md:text-7xl leading-none tracking-wide'
                      : 'text-8xl md:text-9xl leading-none'
                }
              >
                {q.right.display}
              </div>
              <div className="font-display font-bold text-3xl text-slate-800 mt-3">
                {q.right.label}
              </div>
            </div>

            <div className="w-full h-7 bg-white/80 rounded-full overflow-hidden border-3 border-white shadow">
              <div
                className="h-full bg-emerald-400 transition-all duration-100"
                style={{ width: `${rightCharge}%` }}
              />
            </div>
          </div>
        </div>

        {/* Celebration banner */}
        {feedback === 'correct' && (
          <div className="absolute inset-0 z-30 flex items-center justify-center pointer-events-none">
            <div className="bg-emerald-500 border-6 border-white text-white font-display font-bold text-5xl px-12 py-6 rounded-[2.5rem] shadow-2xl animate-pop">
              🎉 MASYAALLAH, BENAR! 🎉
            </div>
          </div>
        )}
      </div>

      {/* Teacher Category Switcher & Controls */}
      <div className="flex-shrink-0 flex flex-wrap items-center justify-between gap-2 bg-white border-2 border-slate-200 rounded-2xl px-4 py-2">
        <div className="flex items-center gap-2 flex-wrap">
          {cameraStatus === 'active' ? (
            <Camera className="w-4 h-4 text-emerald-600" />
          ) : (
            <CameraOff className="w-4 h-4 text-amber-600" />
          )}
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => handleChooseCategory(cat.id)}
              className={`px-3.5 py-1.5 rounded-xl font-bold text-sm cursor-pointer border-2 ${
                selectedCategory === cat.id
                  ? cat.pillStyle
                  : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
              }`}
            >
              {cat.emoji} {cat.label} ({cat.count})
            </button>
          ))}
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => {
              playClick();
              setShuffleSeed((s) => s + 1);
              setQIdx(0);
            }}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-100 hover:bg-amber-200 text-amber-800 font-bold text-sm cursor-pointer"
          >
            <Shuffle className="w-4 h-4" /> Acak
          </button>
          <button
            onClick={() => {
              playClick();
              setQIdx((i) => (i + 1) % questions.length);
            }}
            className="flex items-center gap-1.5 px-4 py-1.5 rounded-xl bg-purple-100 hover:bg-purple-200 text-purple-800 font-bold text-sm cursor-pointer"
          >
            <SkipForward className="w-4 h-4" /> Soal Berikutnya
          </button>
        </div>
      </div>
    </div>
  );
};
