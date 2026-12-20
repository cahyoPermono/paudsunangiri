import React, { useState } from 'react';
import { AttendanceRecord, MoodId, Student } from '../types';
import { playClick, playSuccess, playVoice } from '../utils/audio';
import { burstCelebration } from '../utils/celebrate';

interface AttendanceModuleProps {
  students: Student[];
  records: Record<string, AttendanceRecord>;
  onCheckIn: (studentId: string, mood: MoodId) => void;
}

const MOODS: {
  id: MoodId;
  emoji: string;
  label: string;
  bg: string;
  voiceReply: (name: string) => string;
}[] = [
  {
    id: 'happy',
    emoji: '😊',
    label: 'Senang',
    bg: 'bg-emerald-400 border-emerald-600 shadow-[0_8px_0_0_#059669]',
    voiceReply: (name) => `Assalamu alaikum ${name}! Alhamdulillah hari ini senang sekali!`,
  },
  {
    id: 'excited',
    emoji: '🤩',
    label: 'Semangat',
    bg: 'bg-amber-400 border-amber-600 shadow-[0_8px_0_0_#d97706]',
    voiceReply: (name) => `MasyaAllah ${name}! Semangat sekali hari ini!`,
  },
  {
    id: 'sleepy',
    emoji: '😴',
    label: 'Mengantuk',
    bg: 'bg-sky-400 border-sky-600 shadow-[0_8px_0_0_#0284c7]',
    voiceReply: (name) => `Halo ${name}, masih mengantuk ya? Yuk kita senam bareng biar segar!`,
  },
  {
    id: 'sad',
    emoji: '😢',
    label: 'Sedih',
    bg: 'bg-rose-400 border-rose-600 shadow-[0_8px_0_0_#e11d48]',
    voiceReply: (name) => `Tidak apa-apa ${name}, nanti main bersama teman-teman biar senang lagi ya!`,
  },
];

export const AttendanceModule: React.FC<AttendanceModuleProps> = ({
  students,
  records,
  onCheckIn,
}) => {
  const [selectedStudent, setSelectedStudent] = useState<Student | null>(null);
  const [recentBanner, setRecentBanner] = useState<string | null>(null);

  const presentCount = Object.keys(records).length;
  const moodCounts = MOODS.map((m) => ({
    ...m,
    count: Object.values(records).filter((r) => r.mood === m.id).length,
  }));

  const handleSelectStudent = (student: Student) => {
    playClick();
    setSelectedStudent(student);
    playVoice('att_ask_mood', `Halo ${student.name}, bagaimana perasaanmu hari ini?`);
  };

  const handlePickMood = (mood: (typeof MOODS)[number]) => {
    if (!selectedStudent) return;
    onCheckIn(selectedStudent.id, mood.id);
    playSuccess();
    burstCelebration(0.5, 0.65);
    playVoice(`mood_${mood.id}`, mood.voiceReply(selectedStudent.name));
    setRecentBanner(`${selectedStudent.avatar} ${selectedStudent.name} hadir — ${mood.emoji} ${mood.label}!`);
    setSelectedStudent(null);
    setTimeout(() => setRecentBanner(null), 3500);
  };

  return (
    <div className="flex flex-col h-full w-full px-6 pb-6 pt-2 justify-between">
      {/* Top Info Zone (Teacher & Status Summary) */}
      <div className="flex flex-col items-center justify-center text-center py-2">
        <h1 className="font-display font-bold text-3xl md:text-4xl text-emerald-800">
          👋 Absen Pagi &amp; Cek Perasaan
        </h1>
        <div className="flex flex-wrap items-center justify-center gap-3 mt-2">
          <span className="bg-emerald-100 border-2 border-emerald-300 text-emerald-900 font-bold px-4 py-1.5 rounded-full text-lg">
            Hadir: {presentCount} / {students.length} anak
          </span>
          {moodCounts.map((m) => (
            <span
              key={m.id}
              className="bg-white border-2 border-slate-200 px-3.5 py-1 rounded-full font-bold text-slate-700 text-base shadow-sm"
            >
              {m.emoji} {m.count}
            </span>
          ))}
        </div>

        {recentBanner && (
          <div className="mt-3 bg-amber-100 border-3 border-amber-400 text-amber-900 font-display font-bold text-2xl px-6 py-2 rounded-full shadow-md animate-pop">
            ⭐ {recentBanner}
          </div>
        )}
      </div>

      {/* Bottom Child-Reach Zone */}
      <div className="flex-1 flex flex-col justify-end max-w-7xl w-full mx-auto pb-2">
        {selectedStudent ? (
          <div className="bg-white/95 border-4 border-emerald-300 rounded-[2.5rem] p-6 shadow-xl animate-pop">
            <div className="text-center mb-5">
              <div className="text-6xl mb-1">{selectedStudent.avatar}</div>
              <h2 className="font-display font-bold text-3xl md:text-4xl text-slate-800">
                Halo {selectedStudent.name}! Bagaimana perasaanmu hari ini?
              </h2>
            </div>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-5">
              {MOODS.map((mood) => (
                <button
                  key={mood.id}
                  onClick={() => handlePickMood(mood)}
                  className={`btn-chunky ${mood.bg} border-4 rounded-3xl py-6 px-4 text-white flex flex-col items-center justify-center cursor-pointer`}
                >
                  <span className="text-6xl md:text-7xl mb-2">{mood.emoji}</span>
                  <span className="font-display font-bold text-2xl md:text-3xl">{mood.label}</span>
                </button>
              ))}
            </div>
            <div className="mt-5 text-center">
              <button
                onClick={() => {
                  playClick();
                  setSelectedStudent(null);
                }}
                className="text-slate-500 hover:text-slate-700 font-bold text-lg px-6 py-2 rounded-full bg-slate-100 cursor-pointer"
              >
                ← Pilih Nama Lain
              </button>
            </div>
          </div>
        ) : (
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 overflow-y-auto max-h-[62vh] p-2">
            {students.map((student) => {
              const rec = records[student.id];
              const moodEmoji = rec ? MOODS.find((m) => m.id === rec.mood)?.emoji : null;
              return (
                <button
                  key={student.id}
                  onClick={() => handleSelectStudent(student)}
                  className={`btn-chunky relative rounded-3xl border-4 p-5 flex flex-col items-center justify-center cursor-pointer shadow-md ${
                    rec
                      ? 'bg-emerald-50 border-emerald-400 text-emerald-900'
                      : `${student.color}`
                  }`}
                >
                  {rec && (
                    <span className="absolute top-3 right-3 bg-emerald-500 text-white text-sm font-bold px-2.5 py-1 rounded-full flex items-center gap-1 shadow">
                      ✓ {moodEmoji}
                    </span>
                  )}
                  <span className="text-6xl mb-2">{student.avatar}</span>
                  <span className="font-display font-bold text-2xl md:text-3xl">
                    {student.name}
                  </span>
                  <span className="text-sm font-bold opacity-75 mt-1">
                    {rec ? 'Sudah Hadir!' : 'Sentuh namamu'}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};
