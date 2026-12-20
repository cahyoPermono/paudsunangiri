import React, { useState } from 'react';
import { X, Timer, Shuffle, Volume2, Users, Plus, Trash2, RotateCcw } from 'lucide-react';
import { Student } from '../types';
import { AVATAR_CHOICES, CARD_COLORS } from '../utils/storage';
import { playApplause, playBell, playClick, playSuccess, playVoice } from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

interface TeacherToolkitProps {
  isOpen: boolean;
  onClose: () => void;
  students: Student[];
  presentStudentIds: string[];
  onAddStudent: (name: string, avatar: string, color: string) => void;
  onRemoveStudent: (id: string) => void;
  onResetAttendance: () => void;
  onStartTimer: (seconds: number, label: string) => void;
  onStopTimer: () => void;
  activeTimerSeconds: number | null;
}

type TabId = 'timer' | 'picker' | 'sounds' | 'students';

const TIMER_PRESETS = [
  { label: 'Beres-beres Mainan 🧸', seconds: 120, color: 'bg-amber-100 border-amber-300 text-amber-900' },
  { label: 'Cuci Tangan 🧼', seconds: 60, color: 'bg-sky-100 border-sky-300 text-sky-900' },
  { label: 'Minum & Istirahat 🥤', seconds: 300, color: 'bg-emerald-100 border-emerald-300 text-emerald-900' },
  { label: 'Duduk Melingkar ⭕', seconds: 30, color: 'bg-purple-100 border-purple-300 text-purple-900' },
];

export const TeacherToolkit: React.FC<TeacherToolkitProps> = ({
  isOpen,
  onClose,
  students,
  presentStudentIds,
  onAddStudent,
  onRemoveStudent,
  onResetAttendance,
  onStartTimer,
  onStopTimer,
  activeTimerSeconds,
}) => {
  const [tab, setTab] = useState<TabId>('timer');
  const [pickedStudent, setPickedStudent] = useState<Student | null>(null);
  const [isSpinning, setIsSpinning] = useState(false);
  const [newName, setNewName] = useState('');
  const [newAvatar, setNewAvatar] = useState(AVATAR_CHOICES[0]);

  if (!isOpen) return null;

  const pool =
    presentStudentIds.length > 0
      ? students.filter((s) => presentStudentIds.includes(s.id))
      : students;

  const handleSpinPicker = () => {
    if (pool.length === 0 || isSpinning) return;
    setIsSpinning(true);
    playClick();
    let ticks = 0;
    const interval = setInterval(() => {
      const random = pool[Math.floor(Math.random() * pool.length)];
      setPickedStudent(random);
      playClick();
      ticks++;
      if (ticks >= 14) {
        clearInterval(interval);
        const winner = pool[Math.floor(Math.random() * pool.length)];
        setPickedStudent(winner);
        setIsSpinning(false);
        playSuccess();
        burstCelebration(0.5, 0.5);
        playVoice('teacher_turn', `Giliran ${winner.name}! Ayo maju ke depan!`);
      }
    }, 90);
  };

  const handleCreateStudent = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = newName.trim();
    if (!trimmed) return;
    const color = CARD_COLORS[students.length % CARD_COLORS.length];
    onAddStudent(trimmed, newAvatar, color);
    setNewName('');
    playSuccess();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-6">
      <div className="bg-[#FFFBF2] border-4 border-emerald-400 rounded-[2rem] w-full max-w-3xl max-h-[88vh] flex flex-col shadow-2xl overflow-hidden animate-pop">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 bg-emerald-500 text-white">
          <div className="flex items-center gap-3">
            <span className="text-3xl">👩‍🏫</span>
            <div>
              <h2 className="font-display font-bold text-2xl">Alat Bantu Guru</h2>
              <p className="text-emerald-100 text-sm font-semibold">
                PAUD Playgroup Sunan Giri
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full bg-white/20 hover:bg-white/30 cursor-pointer"
            aria-label="Tutup"
          >
            <X className="w-7 h-7" />
          </button>
        </div>

        {/* Tabs */}
        <div className="grid grid-cols-4 gap-2 p-3 bg-emerald-50 border-b-2 border-emerald-100">
          {[
            { id: 'timer' as TabId, label: 'Timer Visual', icon: Timer },
            { id: 'picker' as TabId, label: 'Undian Giliran', icon: Shuffle },
            { id: 'sounds' as TabId, label: 'Suara Kelas', icon: Volume2 },
            { id: 'students' as TabId, label: 'Daftar Murid', icon: Users },
          ].map((t) => {
            const Icon = t.icon;
            const active = tab === t.id;
            return (
              <button
                key={t.id}
                onClick={() => {
                  playClick();
                  setTab(t.id);
                }}
                className={`flex items-center justify-center gap-2 py-3 px-3 rounded-2xl font-bold text-base transition cursor-pointer ${
                  active
                    ? 'bg-emerald-500 text-white shadow-md'
                    : 'bg-white text-slate-600 hover:bg-emerald-100'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{t.label}</span>
              </button>
            );
          })}
        </div>

        {/* Content */}
        <div className="p-6 overflow-y-auto flex-1">
          {tab === 'timer' && (
            <div className="space-y-4">
              <p className="text-slate-600 font-semibold">
                Pilih waktu kegiatan. Timer akan tampil di bagian atas layar agar anak-anak tahu sisa waktu:
              </p>
              <div className="grid grid-cols-2 gap-4">
                {TIMER_PRESETS.map((preset) => (
                  <button
                    key={preset.label}
                    onClick={() => {
                      playBell();
                      playVoice('teacher_attention');
                      onStartTimer(preset.seconds, preset.label);
                      onClose();
                    }}
                    className={`btn-chunky p-5 rounded-2xl border-3 text-left cursor-pointer ${preset.color}`}
                  >
                    <div className="font-display font-bold text-xl">{preset.label}</div>
                    <div className="text-sm font-bold opacity-80 mt-1">
                      {preset.seconds >= 60
                        ? `${Math.floor(preset.seconds / 60)} Menit`
                        : `${preset.seconds} Detik`}
                    </div>
                  </button>
                ))}
              </div>
              {activeTimerSeconds !== null && (
                <button
                  onClick={() => {
                    onStopTimer();
                    playClick();
                  }}
                  className="w-full py-3 rounded-2xl bg-rose-100 text-rose-700 border-2 border-rose-300 font-bold text-lg cursor-pointer"
                >
                  Hentikan Timer Aktif
                </button>
              )}
            </div>
          )}

          {tab === 'picker' && (
            <div className="flex flex-col items-center text-center py-4 space-y-6">
              <p className="text-slate-600 font-semibold">
                {presentStudentIds.length > 0
                  ? `Mengundi dari ${presentStudentIds.length} anak yang hadir hari ini`
                  : `Mengundi dari semua ${students.length} murid`}
              </p>

              <div className="w-64 h-44 rounded-3xl bg-white border-4 border-amber-300 shadow-inner flex flex-col items-center justify-center p-4">
                {pickedStudent ? (
                  <>
                    <div className="text-6xl mb-2">{pickedStudent.avatar}</div>
                    <div className="font-display font-bold text-3xl text-slate-800">
                      {pickedStudent.name}
                    </div>
                  </>
                ) : (
                  <div className="text-slate-400 font-bold text-xl">Tekan tombol di bawah!</div>
                )}
              </div>

              <button
                onClick={handleSpinPicker}
                disabled={isSpinning}
                className="btn-chunky bg-amber-400 hover:bg-amber-300 text-white font-display font-bold text-2xl px-10 py-4 rounded-2xl border-4 border-amber-600 shadow-[0_6px_0_0_#d97706] cursor-pointer disabled:opacity-60"
              >
                {isSpinning ? 'Mengacak...' : '🎲 Pilih Giliran Anak!'}
              </button>
            </div>
          )}

          {tab === 'sounds' && (
            <div className="grid grid-cols-2 gap-4">
              {[
                {
                  label: '👏 Tepuk Tangan & Hore!',
                  action: () => {
                    playApplause();
                    burstCelebration(0.5, 0.4);
                  },
                  style: 'bg-amber-100 border-amber-300 text-amber-900',
                },
                {
                  label: '🌟 MasyaAllah, Pintar!',
                  action: () => {
                    playSuccess();
                    playVoice('teacher_praise');
                  },
                  style: 'bg-emerald-100 border-emerald-300 text-emerald-900',
                },
                {
                  label: '🌙 Assalamu\'alaikum',
                  action: () => {
                    playBell();
                    playVoice('teacher_salam');
                  },
                  style: 'bg-sky-100 border-sky-300 text-sky-900',
                },
                {
                  label: '🔔 Bel Perhatian Tenang',
                  action: () => {
                    playBell();
                    playVoice('teacher_attention');
                  },
                  style: 'bg-purple-100 border-purple-300 text-purple-900',
                },
                {
                  label: '🧸 Ayo Beres-beres!',
                  action: () => {
                    playBell();
                    playVoice('teacher_cleanup');
                  },
                  style: 'bg-rose-100 border-rose-300 text-rose-900',
                },
                {
                  label: '🤲 Baca Bismillah',
                  action: () => {
                    playBell();
                    playVoice('teacher_bismillah');
                  },
                  style: 'bg-teal-100 border-teal-300 text-teal-900',
                },
              ].map((s) => (
                <button
                  key={s.label}
                  onClick={s.action}
                  className={`btn-chunky p-5 rounded-2xl border-3 font-display font-bold text-xl text-left cursor-pointer ${s.style}`}
                >
                  {s.label}
                </button>
              ))}
            </div>
          )}

          {tab === 'students' && (
            <div className="space-y-5">
              <form onSubmit={handleCreateStudent} className="flex flex-wrap gap-3 items-center bg-white p-4 rounded-2xl border-2 border-slate-200">
                <input
                  type="text"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="Nama panggilan anak..."
                  className="flex-1 min-w-[180px] px-4 py-3 rounded-xl border-2 border-slate-300 text-lg font-bold focus:outline-none focus:border-emerald-500"
                />
                <div className="flex gap-1.5 flex-wrap">
                  {AVATAR_CHOICES.slice(0, 8).map((av) => (
                    <button
                      type="button"
                      key={av}
                      onClick={() => setNewAvatar(av)}
                      className={`text-2xl p-1.5 rounded-xl border-2 cursor-pointer ${
                        newAvatar === av ? 'bg-emerald-100 border-emerald-500' : 'border-transparent hover:bg-slate-100'
                      }`}
                    >
                      {av}
                    </button>
                  ))}
                </div>
                <button
                  type="submit"
                  className="flex items-center gap-2 bg-emerald-500 hover:bg-emerald-600 text-white font-bold px-5 py-3 rounded-xl cursor-pointer"
                >
                  <Plus className="w-5 h-5" /> Tambah
                </button>
              </form>

              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {students.map((s) => (
                  <div
                    key={s.id}
                    className={`flex items-center justify-between px-4 py-3 rounded-2xl border-2 ${s.color}`}
                  >
                    <div className="flex items-center gap-2.5 font-bold text-lg">
                      <span className="text-2xl">{s.avatar}</span>
                      <span>{s.name}</span>
                    </div>
                    <button
                      onClick={() => onRemoveStudent(s.id)}
                      className="p-1.5 rounded-lg hover:bg-black/10 text-rose-600 cursor-pointer"
                      aria-label={`Hapus ${s.name}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>

              <div className="pt-2 border-t border-slate-200 flex justify-end">
                <button
                  onClick={() => {
                    onResetAttendance();
                    playClick();
                  }}
                  className="flex items-center gap-2 text-rose-600 hover:bg-rose-50 px-4 py-2 rounded-xl font-bold text-sm cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4" /> Reset Absensi Hari Ini
                </button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
