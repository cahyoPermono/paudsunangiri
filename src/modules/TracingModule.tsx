import React, { useEffect, useRef, useState } from 'react';
import { RotateCcw, Star } from 'lucide-react';
import { playClick, playSuccess, playVoice } from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

interface TraceLesson {
  id: string;
  label: string;
  category: string;
  voice: string;
  svgPath?: string;
  bigChar?: string;
  isArabic?: boolean;
}

const TRACE_LESSONS: TraceLesson[] = [
  {
    id: 'line',
    label: 'Garis Lurus',
    category: 'Garis',
    voice: 'Ayo tarik garis lurus dari kiri ke kanan!',
    svgPath: 'M 140 220 L 660 220',
  },
  {
    id: 'wave',
    label: 'Garis Lengkung',
    category: 'Garis',
    voice: 'Ayo ikuti garis gelombang seperti ombak!',
    svgPath: 'M 110 240 Q 220 100 330 240 T 550 240 T 700 240',
  },
  {
    id: 'circle',
    label: 'Lingkaran',
    category: 'Garis',
    voice: 'Ayo buat lingkaran besar seperti bola!',
    svgPath: 'M 400 85 A 135 135 0 1 0 399.9 85 Z',
  },
  {
    id: 'num1',
    label: 'Angka 1',
    category: 'Angka',
    voice: 'Ayo tebalkan angka satu!',
    bigChar: '1',
  },
  {
    id: 'num2',
    label: 'Angka 2',
    category: 'Angka',
    voice: 'Ayo tebalkan angka dua!',
    bigChar: '2',
  },
  {
    id: 'num3',
    label: 'Angka 3',
    category: 'Angka',
    voice: 'Ayo tebalkan angka tiga!',
    bigChar: '3',
  },
  {
    id: 'alif',
    label: 'Alif (ا)',
    category: 'Hijaiyah',
    voice: 'Ayo tebalkan huruf Alif dari atas ke bawah!',
    bigChar: 'ا',
    isArabic: true,
  },
  {
    id: 'ba',
    label: 'Ba (ب)',
    category: 'Hijaiyah',
    voice: 'Ayo tebalkan huruf Ba!',
    bigChar: 'ب',
    isArabic: true,
  },
  {
    id: 'ta',
    label: 'Ta (ت)',
    category: 'Hijaiyah',
    voice: 'Ayo tebalkan huruf Ta!',
    bigChar: 'ت',
    isArabic: true,
  },
];

export const TracingModule: React.FC = () => {
  const [lessonIdx, setLessonIdx] = useState(0);
  const [strokeCount, setStrokeCount] = useState(0);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const drawingRef = useRef<Map<number, { x: number; y: number }>>(new Map());
  const hueRef = useRef(160);

  const lesson = TRACE_LESSONS[lessonIdx];

  const clearCanvas = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (ctx) {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
    }
    setStrokeCount(0);
  };

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const syncSize = () => {
      const rect = canvas.getBoundingClientRect();
      if (rect.width > 0 && rect.height > 0) {
        canvas.width = Math.floor(rect.width);
        canvas.height = Math.floor(rect.height);
      }
    };
    syncSize();
    window.addEventListener('resize', syncSize);
    return () => window.removeEventListener('resize', syncSize);
  }, []);

  const selectLesson = (idx: number) => {
    playClick();
    setLessonIdx(idx);
    clearCanvas();
    playVoice(`trace_${TRACE_LESSONS[idx].id}`, TRACE_LESSONS[idx].voice);
  };

  const getPt = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return { x: e.clientX - rect.left, y: e.clientY - rect.top };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPt(e);
    drawingRef.current.set(e.pointerId, pt);
    setStrokeCount((c) => c + 1);
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const prev = drawingRef.current.get(e.pointerId);
    if (!prev || !canvasRef.current) return;
    const pt = getPt(e);
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    hueRef.current = (hueRef.current + 2) % 360;
    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = `hsl(${hueRef.current}, 85%, 52%)`;
    ctx.lineWidth = 28;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    drawingRef.current.set(e.pointerId, pt);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    drawingRef.current.delete(e.pointerId);
  };

  const handleCelebrate = () => {
    playSuccess();
    burstCelebration(0.5, 0.5);
    playVoice('trace_done');
  };

  return (
    <div className="flex flex-col h-full w-full px-6 pb-5 pt-1 gap-3">
      {/* Upper Header */}
      <div className="flex items-center justify-between flex-shrink-0">
        <div>
          <h1 className="font-display font-bold text-2xl md:text-3xl text-teal-800">
            ✏️ Jejak Jari: {lesson.label}
          </h1>
          <p className="text-slate-600 font-bold text-base">
            Ikuti garis putus-putus menggunakan jarimu di layar!
          </p>
        </div>

        <div className="flex gap-3">
          <button
            onClick={() => {
              playClick();
              clearCanvas();
            }}
            className="btn-chunky flex items-center gap-2 bg-white border-3 border-slate-300 text-slate-700 font-bold px-5 py-2.5 rounded-2xl cursor-pointer"
          >
            <RotateCcw className="w-5 h-5" /> Ulangi
          </button>
          <button
            onClick={handleCelebrate}
            className={`btn-chunky flex items-center gap-2 font-display font-bold text-xl px-6 py-2.5 rounded-2xl border-4 cursor-pointer ${
              strokeCount > 0
                ? 'bg-amber-400 text-white border-amber-600 shadow-[0_5px_0_0_#d97706]'
                : 'bg-emerald-400 text-white border-emerald-600 shadow-[0_5px_0_0_#059669]'
            }`}
          >
            <Star className="w-6 h-6 fill-white" /> Selesai!
          </button>
        </div>
      </div>

      {/* Main Tracing Stage */}
      <div className="relative flex-1 bg-white rounded-[2.2rem] border-4 border-teal-300 shadow-lg overflow-hidden flex items-center justify-center">
        {/* Background dashed guide */}
        {lesson.svgPath && (
          <svg
            viewBox="0 0 800 440"
            className="absolute inset-0 w-full h-full pointer-events-none"
            preserveAspectRatio="xMidYMid meet"
          >
            <path
              d={lesson.svgPath}
              fill="none"
              stroke="#cbd5e1"
              strokeWidth="30"
              strokeLinecap="round"
              strokeDasharray="16 24"
            />
          </svg>
        )}

        {lesson.bigChar && (
          <div
            className={`absolute inset-0 flex items-center justify-center pointer-events-none select-none text-slate-200 ${
              lesson.isArabic
                ? 'font-arabic text-[22rem] leading-none'
                : 'font-display font-bold text-[20rem] leading-none'
            }`}
            style={{ WebkitTextStroke: '5px #94a3b8' }}
          >
            {lesson.bigChar}
          </div>
        )}

        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="relative z-10 w-full h-full touch-none cursor-pointer"
        />
      </div>

      {/* Bottom Child-Reach Lesson Selector */}
      <div className="flex-shrink-0 flex gap-2.5 overflow-x-auto pb-1">
        {TRACE_LESSONS.map((item, idx) => (
          <button
            key={item.id}
            onClick={() => selectLesson(idx)}
            className={`btn-chunky flex-shrink-0 px-5 py-3 rounded-2xl border-3 font-display font-bold text-lg cursor-pointer ${
              idx === lessonIdx
                ? 'bg-teal-500 text-white border-teal-700 shadow-[0_4px_0_0_#0f766e]'
                : 'bg-white text-slate-700 border-slate-200 hover:bg-teal-50'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>
    </div>
  );
};
