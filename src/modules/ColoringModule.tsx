import React, { useEffect, useRef, useState } from 'react';
import { Eraser, Trash2 } from 'lucide-react';
import { playClick, playPop, playSuccess } from '../utils/audio';

type TemplateId = 'blank' | 'mosque' | 'moon' | 'butterfly' | 'flower';

const COLORS = [
  '#ef4444', // red
  '#f97316', // orange
  '#facc15', // yellow
  '#22c55e', // green
  '#10b981', // emerald
  '#38bdf8', // sky
  '#6366f1', // indigo
  '#a855f7', // purple
  '#ec4899', // pink
  '#78350f', // brown
  '#1e293b', // dark slate
];

const STAMPS = ['⭐', '🌙', '🌸', '🦋', '❤️'];

const TEMPLATES: { id: TemplateId; label: string; emoji: string }[] = [
  { id: 'mosque', label: 'Masjid', emoji: '🕌' },
  { id: 'moon', label: 'Bulan Bintang', emoji: '🌙' },
  { id: 'butterfly', label: 'Kupu-kupu', emoji: '🦋' },
  { id: 'flower', label: 'Bunga', emoji: '🌸' },
  { id: 'blank', label: 'Bebas', emoji: '📄' },
];

export const ColoringModule: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointersRef = useRef<Map<number, { x: number; y: number }>>(new Map());

  const [activeColor, setActiveColor] = useState(COLORS[0]);
  const [brushSize, setBrushSize] = useState(22);
  const [isEraser, setIsEraser] = useState(false);
  const [activeStamp, setActiveStamp] = useState<string | null>(null);
  const [template, setTemplate] = useState<TemplateId>('mosque');

  // Initialize and resize canvas while preserving drawing
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const w = Math.floor(rect.width);
      const h = Math.floor(rect.height);
      if (w === 0 || h === 0) return;
      if (canvas.width === w && canvas.height === h) return;

      const temp = document.createElement('canvas');
      temp.width = canvas.width || w;
      temp.height = canvas.height || h;
      const tCtx = temp.getContext('2d');
      if (tCtx && canvas.width > 0) {
        tCtx.drawImage(canvas, 0, 0);
      }

      canvas.width = w;
      canvas.height = h;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#ffffff';
        ctx.fillRect(0, 0, w, h);
        if (temp.width > 0) {
          ctx.drawImage(temp, 0, 0, w, h);
        }
      }
    };

    resize();
    window.addEventListener('resize', resize);
    return () => window.removeEventListener('resize', resize);
  }, []);

  const getPoint = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: e.clientX - rect.left,
      y: e.clientY - rect.top,
    };
  };

  const handlePointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    canvas.setPointerCapture(e.pointerId);
    const pt = getPoint(e);
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    if (activeStamp) {
      playPop();
      ctx.save();
      ctx.font = `${brushSize * 2.6}px sans-serif`;
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText(activeStamp, pt.x, pt.y);
      ctx.restore();
      return;
    }

    pointersRef.current.set(e.pointerId, pt);
    ctx.beginPath();
    ctx.arc(pt.x, pt.y, (isEraser ? brushSize * 1.4 : brushSize) / 2, 0, Math.PI * 2);
    ctx.fillStyle = isEraser ? '#ffffff' : activeColor;
    ctx.fill();
  };

  const handlePointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (activeStamp) return;
    const prev = pointersRef.current.get(e.pointerId);
    if (!prev || !canvasRef.current) return;
    const pt = getPoint(e);
    const ctx = canvasRef.current.getContext('2d');
    if (!ctx) return;

    ctx.beginPath();
    ctx.moveTo(prev.x, prev.y);
    ctx.lineTo(pt.x, pt.y);
    ctx.strokeStyle = isEraser ? '#ffffff' : activeColor;
    ctx.lineWidth = isEraser ? brushSize * 1.4 : brushSize;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.stroke();

    pointersRef.current.set(e.pointerId, pt);
  };

  const handlePointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointersRef.current.delete(e.pointerId);
  };

  const handleClear = () => {
    playClick();
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#ffffff';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  };

  return (
    <div className="flex flex-col h-full w-full px-5 pb-4 pt-1 gap-3">
      {/* Top Template Selector (Teacher/Quick switch) */}
      <div className="flex items-center justify-between gap-2 flex-shrink-0">
        <div className="flex items-center gap-2 flex-wrap">
          <span className="font-display font-bold text-rose-700 text-lg mr-1">
            🎨 Multi-Touch (2–4 Anak):
          </span>
          {TEMPLATES.map((t) => (
            <button
              key={t.id}
              onClick={() => {
                playClick();
                setTemplate(t.id);
              }}
              className={`px-3.5 py-1.5 rounded-full font-bold text-sm border-2 cursor-pointer transition ${
                template === t.id
                  ? 'bg-rose-500 text-white border-rose-600'
                  : 'bg-white text-slate-700 border-slate-200 hover:bg-rose-50'
              }`}
            >
              {t.emoji} {t.label}
            </button>
          ))}
        </div>

        <button
          onClick={handleClear}
          className="flex items-center gap-1.5 bg-rose-100 hover:bg-rose-200 text-rose-700 border-2 border-rose-300 px-4 py-1.5 rounded-full font-bold text-sm cursor-pointer"
        >
          <Trash2 className="w-4 h-4" /> Bersihkan
        </button>
      </div>

      {/* Main Multi-Touch Canvas Area */}
      <div className="relative flex-1 bg-white rounded-[2rem] border-4 border-rose-300 shadow-lg overflow-hidden">
        <canvas
          ref={canvasRef}
          onPointerDown={handlePointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          onPointerCancel={handlePointerUp}
          className="w-full h-full touch-none cursor-crosshair block"
        />

        {/* Non-blocking SVG coloring template line art overlay */}
        {template !== 'blank' && (
          <svg
            viewBox="0 0 800 450"
            className="absolute inset-0 w-full h-full pointer-events-none select-none"
            preserveAspectRatio="xMidYMid meet"
          >
            {template === 'mosque' && (
              <g fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                {/* Base building */}
                <rect x="200" y="220" width="400" height="190" rx="8" />
                {/* Main dome */}
                <path d="M270 220 C270 100, 530 100, 530 220" />
                {/* Crescent on top */}
                <line x1="400" y1="128" x2="400" y2="85" />
                <path d="M408 55 A22 22 0 1 0 408 90 A16 16 0 1 1 408 55 Z" />
                {/* Left & right minarets */}
                <rect x="130" y="150" width="55" height="260" rx="6" />
                <path d="M130 150 Q157 95 185 150" />
                <rect x="615" y="150" width="55" height="260" rx="6" />
                <path d="M615 150 Q642 95 670 150" />
                {/* Arched door */}
                <path d="M350 410 L350 310 Q400 250 450 310 L450 410" />
                {/* Side windows */}
                <path d="M245 340 L245 290 Q275 260 305 290 L305 340 Z" />
                <path d="M495 340 L495 290 Q525 260 555 290 L555 340 Z" />
              </g>
            )}

            {template === 'moon' && (
              <g fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                {/* Big crescent moon */}
                <path d="M350 75 A160 160 0 1 0 350 385 A118 118 0 1 1 350 75 Z" />
                {/* Big star */}
                <polygon points="520,120 545,185 615,190 560,235 578,305 520,265 462,305 480,235 425,190 495,185" />
                {/* Small stars */}
                <polygon points="660,90 672,120 705,123 680,145 688,176 660,158 632,176 640,145 615,123 648,120" />
                <circle cx="150" cy="110" r="24" />
                <circle cx="670" cy="340" r="30" />
              </g>
            )}

            {template === 'butterfly' && (
              <g fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                {/* Body */}
                <ellipse cx="400" cy="240" rx="26" ry="110" />
                <circle cx="400" cy="110" r="30" />
                <path d="M385 85 Q355 40 330 55" />
                <path d="M415 85 Q445 40 470 55" />
                {/* Upper wings */}
                <path d="M374 185 C230 60, 110 150, 170 250 C210 310, 320 270, 374 245" />
                <path d="M426 185 C570 60, 690 150, 630 250 C590 310, 480 270, 426 245" />
                {/* Lower wings */}
                <path d="M374 250 C250 280, 210 390, 300 400 C350 405, 374 350, 378 320" />
                <path d="M426 250 C550 280, 590 390, 500 400 C450 405, 426 350, 422 320" />
                {/* Wing circles */}
                <circle cx="255" cy="195" r="38" />
                <circle cx="545" cy="195" r="38" />
                <circle cx="305" cy="340" r="25" />
                <circle cx="495" cy="340" r="25" />
              </g>
            )}

            {template === 'flower' && (
              <g fill="none" stroke="#334155" strokeWidth="6" strokeLinecap="round" strokeLinejoin="round">
                <circle cx="400" cy="190" r="55" />
                <ellipse cx="400" cy="90" rx="42" ry="52" />
                <ellipse cx="400" cy="290" rx="42" ry="52" />
                <ellipse cx="300" cy="190" rx="52" ry="42" />
                <ellipse cx="500" cy="190" rx="52" ry="42" />
                <ellipse cx="328" cy="118" rx="42" ry="42" />
                <ellipse cx="472" cy="118" rx="42" ry="42" />
                <ellipse cx="328" cy="262" rx="42" ry="42" />
                <ellipse cx="472" cy="262" rx="42" ry="42" />
                <line x1="400" y1="342" x2="400" y2="435" />
                <path d="M400 395 Q320 360 300 405 Q350 425 400 395 Z" />
                <path d="M400 395 Q480 360 500 405 Q450 425 400 395 Z" />
              </g>
            )}
          </svg>
        )}
      </div>

      {/* Bottom Child-Reach Palette */}
      <div className="flex-shrink-0 bg-white border-4 border-rose-200 rounded-3xl px-4 py-3 shadow flex flex-wrap items-center justify-between gap-3">
        {/* Chunky Color Dots */}
        <div className="flex items-center gap-2.5 flex-wrap">
          {COLORS.map((hex) => {
            const selected = !isEraser && !activeStamp && activeColor === hex;
            return (
              <button
                key={hex}
                onClick={() => {
                  playClick();
                  setActiveColor(hex);
                  setIsEraser(false);
                  setActiveStamp(null);
                }}
                style={{ backgroundColor: hex }}
                className={`btn-chunky w-12 h-12 rounded-full border-4 cursor-pointer transition-transform ${
                  selected ? 'border-slate-800 scale-115 shadow-lg' : 'border-white shadow'
                }`}
                aria-label={`Warna ${hex}`}
              />
            );
          })}
        </div>

        {/* Stamps + Brush Size + Eraser */}
        <div className="flex items-center gap-2">
          <div className="flex items-center gap-1 bg-amber-50 p-1.5 rounded-2xl border-2 border-amber-200">
            {STAMPS.map((st) => (
              <button
                key={st}
                onClick={() => {
                  playPop();
                  setActiveStamp(activeStamp === st ? null : st);
                  setIsEraser(false);
                }}
                className={`w-11 h-11 rounded-xl text-2xl flex items-center justify-center cursor-pointer ${
                  activeStamp === st ? 'bg-amber-300 shadow' : 'hover:bg-amber-100'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <button
            onClick={() => {
              playClick();
              setBrushSize(brushSize === 22 ? 40 : 22);
              setActiveStamp(null);
            }}
            className="px-4 py-2.5 rounded-2xl bg-slate-100 border-2 border-slate-300 font-bold text-slate-700 cursor-pointer"
          >
            {brushSize === 22 ? '🖌️ Sedang' : '🖌️ Besar'}
          </button>

          <button
            onClick={() => {
              playSuccess();
              setIsEraser(!isEraser);
              setActiveStamp(null);
            }}
            className={`px-4 py-2.5 rounded-2xl border-2 font-bold flex items-center gap-1.5 cursor-pointer ${
              isEraser
                ? 'bg-rose-500 text-white border-rose-700'
                : 'bg-slate-100 text-slate-700 border-slate-300'
            }`}
          >
            <Eraser className="w-5 h-5" /> Hapus
          </button>
        </div>
      </div>
    </div>
  );
};
