import React, { useState } from 'react';
import { RotateCcw } from 'lucide-react';
import { playClick, playGentleWrong, playSuccess, playVoice } from '../utils/audio';
import { burstCelebration, smallSparkle } from '../utils/celebrate';

type GameMode = 'colors' | 'shapes' | 'animals';

interface MatchItem {
  id: string;
  emoji: string;
  label: string;
  targetId: string;
}

interface MatchTarget {
  id: string;
  emoji: string;
  label: string;
  bg: string;
}

const GAMES: Record<
  GameMode,
  {
    title: string;
    instruction: string;
    targets: MatchTarget[];
    items: MatchItem[];
  }
> = {
  colors: {
    title: '🌈 Kelompokkan Warna',
    instruction: 'Sentuh gambar di bawah, lalu masukkan ke keranjang warna yang sama!',
    targets: [
      { id: 'red', emoji: '🔴', label: 'Merah', bg: 'bg-red-100 border-red-400 text-red-900' },
      { id: 'yellow', emoji: '🟡', label: 'Kuning', bg: 'bg-amber-100 border-amber-400 text-amber-900' },
      { id: 'blue', emoji: '🔵', label: 'Biru', bg: 'bg-sky-100 border-sky-400 text-sky-900' },
      { id: 'green', emoji: '🟢', label: 'Hijau', bg: 'bg-emerald-100 border-emerald-400 text-emerald-900' },
    ],
    items: [
      { id: 'i1', emoji: '🍎', label: 'Apel', targetId: 'red' },
      { id: 'i2', emoji: '🍌', label: 'Pisang', targetId: 'yellow' },
      { id: 'i3', emoji: '🐳', label: 'Paus', targetId: 'blue' },
      { id: 'i4', emoji: '🐸', label: 'Katak', targetId: 'green' },
      { id: 'i5', emoji: '🍓', label: 'Stroberi', targetId: 'red' },
      { id: 'i6', emoji: '🌻', label: 'Bunga', targetId: 'yellow' },
    ],
  },
  animals: {
    title: '🐾 Hewan & Makanannya',
    instruction: 'Sentuh makanannya, lalu berikan kepada hewan yang tepat!',
    targets: [
      { id: 'rabbit', emoji: '🐰', label: 'Kelinci', bg: 'bg-pink-100 border-pink-400 text-pink-900' },
      { id: 'cat', emoji: '🐱', label: 'Kucing', bg: 'bg-orange-100 border-orange-400 text-orange-900' },
      { id: 'monkey', emoji: '🐵', label: 'Monyet', bg: 'bg-amber-100 border-amber-400 text-amber-900' },
      { id: 'cow', emoji: '🐄', label: 'Sapi', bg: 'bg-emerald-100 border-emerald-400 text-emerald-900' },
    ],
    items: [
      { id: 'a1', emoji: '🥕', label: 'Wortel', targetId: 'rabbit' },
      { id: 'a2', emoji: '🐟', label: 'Ikan', targetId: 'cat' },
      { id: 'a3', emoji: '🍌', label: 'Pisang', targetId: 'monkey' },
      { id: 'a4', emoji: '🌿', label: 'Rumput', targetId: 'cow' },
    ],
  },
  shapes: {
    title: '⭐ Cocokkan Bentuk',
    instruction: 'Sentuh benda di bawah, lalu cocokkan dengan bentuk yang sama!',
    targets: [
      { id: 'circle', emoji: '⚪', label: 'Bulat', bg: 'bg-sky-100 border-sky-400 text-sky-900' },
      { id: 'triangle', emoji: '🔺', label: 'Segitiga', bg: 'bg-rose-100 border-rose-400 text-rose-900' },
      { id: 'square', emoji: '🟦', label: 'Kotak', bg: 'bg-purple-100 border-purple-400 text-purple-900' },
      { id: 'star', emoji: '⭐', label: 'Bintang', bg: 'bg-amber-100 border-amber-400 text-amber-900' },
    ],
    items: [
      { id: 's1', emoji: '⚽', label: 'Bola', targetId: 'circle' },
      { id: 's2', emoji: '🍕', label: 'Pizza', targetId: 'triangle' },
      { id: 's3', emoji: '🎁', label: 'Kado', targetId: 'square' },
      { id: 's4', emoji: '🌟', label: 'Bintang', targetId: 'star' },
    ],
  },
};

export const MatchingModule: React.FC = () => {
  const [mode, setMode] = useState<GameMode>('colors');
  const [selectedItemId, setSelectedItemId] = useState<string | null>(null);
  const [matchedIds, setMatchedIds] = useState<Record<string, string[]>>({});
  const [wobbleTarget, setWobbleTarget] = useState<string | null>(null);

  const game = GAMES[mode];
  const allMatchedIds = Object.values(matchedIds).flat();
  const remainingItems = game.items.filter((it) => !allMatchedIds.includes(it.id));
  const isComplete = remainingItems.length === 0;

  const resetGame = (nextMode: GameMode) => {
    playClick();
    setMode(nextMode);
    setSelectedItemId(null);
    setMatchedIds({});
  };

  const handleSelectItem = (item: MatchItem) => {
    playClick();
    setSelectedItemId(item.id);
  };

  const handleTargetTap = (target: MatchTarget) => {
    if (!selectedItemId) {
      playClick();
      playVoice('match_pick_first');
      return;
    }

    const item = game.items.find((i) => i.id === selectedItemId);
    if (!item) return;

    if (item.targetId === target.id) {
      const next = {
        ...matchedIds,
        [target.id]: [...(matchedIds[target.id] || []), item.id],
      };
      setMatchedIds(next);
      setSelectedItemId(null);

      const newRemainingCount = game.items.length - Object.values(next).flat().length;
      if (newRemainingCount === 0) {
        playSuccess();
        burstCelebration(0.5, 0.5);
        playVoice('match_complete');
      } else {
        playSuccess();
        smallSparkle(0.5, 0.4);
        playVoice('match_correct');
      }
    } else {
      playGentleWrong();
      setWobbleTarget(target.id);
      playVoice('match_wrong');
      setTimeout(() => setWobbleTarget(null), 400);
    }
  };

  return (
    <div className="flex flex-col h-full w-full px-6 pb-6 pt-1 justify-between gap-4">
      {/* Top Mode Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
        <div className="flex gap-2.5">
          {(['colors', 'animals', 'shapes'] as GameMode[]).map((m) => (
            <button
              key={m}
              onClick={() => resetGame(m)}
              className={`btn-chunky px-5 py-2.5 rounded-2xl font-display font-bold text-lg border-3 cursor-pointer ${
                mode === m
                  ? 'bg-purple-500 text-white border-purple-700 shadow-[0_4px_0_0_#6d28d9]'
                  : 'bg-white text-slate-700 border-slate-200'
              }`}
            >
              {GAMES[m].title}
            </button>
          ))}
        </div>

        <button
          onClick={() => resetGame(mode)}
          className="flex items-center gap-2 bg-white border-2 border-purple-200 text-purple-700 px-4 py-2 rounded-full font-bold cursor-pointer"
        >
          <RotateCcw className="w-5 h-5" /> Ulangi
        </button>
      </div>

      {/* Instruction */}
      <div className="text-center font-display font-bold text-xl md:text-2xl text-slate-700">
        {isComplete ? '🎉 Alhamdulillah, Semua Cocok! Pintar Sekali! 🎉' : game.instruction}
      </div>

      {/* Target Buckets (Middle) */}
      <div className="grid grid-cols-4 gap-5 max-w-6xl w-full mx-auto">
        {game.targets.map((t) => {
          const placed = (matchedIds[t.id] || [])
            .map((id) => game.items.find((i) => i.id === id))
            .filter(Boolean) as MatchItem[];
          return (
            <button
              key={t.id}
              onClick={() => handleTargetTap(t)}
              className={`btn-chunky ${t.bg} border-4 rounded-[2rem] p-5 min-h-[190px] flex flex-col items-center justify-between cursor-pointer shadow-md transition ${
                selectedItemId ? 'ring-4 ring-purple-300/70' : ''
              } ${wobbleTarget === t.id ? 'animate-wobble' : ''}`}
            >
              <div className="text-6xl">{t.emoji}</div>
              <div className="font-display font-bold text-2xl mt-1">{t.label}</div>
              <div className="flex gap-2 mt-2 min-h-[42px] items-center justify-center flex-wrap">
                {placed.map((p) => (
                  <span key={p.id} className="text-4xl animate-pop">
                    {p.emoji}
                  </span>
                ))}
              </div>
            </button>
          );
        })}
      </div>

      {/* Bottom Child-Reach Draggable/Tappable Items */}
      <div className="flex-1 flex items-center justify-center max-w-6xl w-full mx-auto">
        {isComplete ? (
          <button
            onClick={() => resetGame(mode)}
            className="btn-chunky bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-3xl px-12 py-5 rounded-3xl border-4 border-emerald-700 shadow-[0_8px_0_0_#047857] cursor-pointer animate-pop"
          >
            🔄 Main Lagi Yuk!
          </button>
        ) : (
          <div className="flex flex-wrap items-center justify-center gap-5 bg-white/90 border-4 border-purple-200 rounded-[2rem] p-5 w-full shadow-inner">
            {remainingItems.map((item) => {
              const selected = selectedItemId === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => handleSelectItem(item)}
                  className={`btn-chunky px-7 py-4 rounded-3xl border-4 flex flex-col items-center justify-center cursor-pointer transition ${
                    selected
                      ? 'bg-purple-500 text-white border-purple-700 scale-110 shadow-xl'
                      : 'bg-amber-50 text-slate-800 border-amber-300 hover:bg-amber-100 shadow-md'
                  }`}
                >
                  <span className="text-6xl">{item.emoji}</span>
                  <span className="font-display font-bold text-xl mt-1">{item.label}</span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
