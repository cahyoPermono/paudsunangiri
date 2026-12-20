import { useEffect, useState } from 'react';
import { Home, Maximize2, Minimize2, Volume2, VolumeX, Wrench } from 'lucide-react';
import { DailyAttendance, ModuleId, MoodId, Student } from './types';
import {
  loadStudents,
  loadTodayAttendance,
  saveStudents,
  saveTodayAttendance,
} from './utils/storage';
import { getMuted, playBell, playClick, playVoice, setMuted } from './utils/audio';
import { HomeScreen } from './components/HomeScreen';
import { TeacherToolkit } from './components/TeacherToolkit';
import { AttendanceModule } from './modules/AttendanceModule';
import { FlashcardsModule } from './modules/FlashcardsModule';
import { MotionWebcamModule } from './modules/MotionWebcamModule';
import { WebcamFreezeModule } from './modules/WebcamFreezeModule';
import { WebcamQuizModule } from './modules/WebcamQuizModule';
import { WebcamEnergyModule } from './modules/WebcamEnergyModule';
import { WebcamCatchModule } from './modules/WebcamCatchModule';
import { WebcamMusicModule } from './modules/WebcamMusicModule';
import { WebcamAnimalsModule } from './modules/WebcamAnimalsModule';
import { WebcamNatureModule } from './modules/WebcamNatureModule';

export default function App() {
  const [activeModule, setActiveModule] = useState<ModuleId>('home');
  const [students, setStudents] = useState<Student[]>(() => loadStudents());
  const [attendance, setAttendance] = useState<DailyAttendance>(() => loadTodayAttendance());
  const [muted, setMutedState] = useState(() => getMuted());
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [toolkitOpen, setToolkitOpen] = useState(false);

  // Floating Classroom Visual Timer
  const [timerLabel, setTimerLabel] = useState('');
  const [timerTotal, setTimerTotal] = useState(0);
  const [timerRemaining, setTimerRemaining] = useState<number | null>(null);

  useEffect(() => {
    const onFsChange = () => setIsFullscreen(Boolean(document.fullscreenElement));
    document.addEventListener('fullscreenchange', onFsChange);
    return () => document.removeEventListener('fullscreenchange', onFsChange);
  }, []);

  useEffect(() => {
    if (timerRemaining === null) return;
    if (timerRemaining <= 0) {
      playBell();
      playVoice('teacher_timer_done');
      const clearId = setTimeout(() => setTimerRemaining(null), 2500);
      return () => clearTimeout(clearId);
    }
    const id = setTimeout(() => setTimerRemaining((s) => (s !== null ? s - 1 : null)), 1000);
    return () => clearTimeout(id);
  }, [timerRemaining, timerLabel]);

  const toggleMute = () => {
    const next = !muted;
    setMuted(next);
    setMutedState(next);
    if (!next) playClick();
  };

  const toggleFullscreen = () => {
    playClick();
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen?.().catch(() => {});
    } else {
      document.exitFullscreen?.().catch(() => {});
    }
  };

  const handleCheckIn = (studentId: string, mood: MoodId) => {
    const updated: DailyAttendance = {
      ...attendance,
      records: {
        ...attendance.records,
        [studentId]: { studentId, mood, timestamp: Date.now() },
      },
    };
    setAttendance(updated);
    saveTodayAttendance(updated);
  };

  const handleAddStudent = (name: string, avatar: string, color: string) => {
    const next = [...students, { id: `s_${Date.now()}`, name, avatar, color }];
    setStudents(next);
    saveStudents(next);
  };

  const handleRemoveStudent = (id: string) => {
    const next = students.filter((s) => s.id !== id);
    setStudents(next);
    saveStudents(next);
  };

  const handleResetAttendance = () => {
    const cleared: DailyAttendance = { ...attendance, records: {} };
    setAttendance(cleared);
    saveTodayAttendance(cleared);
  };

  const presentIds = Object.keys(attendance.records);

  const formatTime = (sec: number) => {
    const m = Math.floor(sec / 60);
    const s = sec % 60;
    return `${m}:${String(s).padStart(2, '0')}`;
  };

  return (
    <div className="w-screen h-screen bg-islamic-pattern flex flex-col overflow-hidden">
      {/* Top Bar (Teacher Controls) */}
      <header className="flex items-center justify-between px-5 py-2.5 flex-shrink-0 z-30">
        <div className="flex items-center gap-3">
          {activeModule !== 'home' ? (
            <button
              onClick={() => {
                playClick();
                setActiveModule('home');
              }}
              className="btn-chunky flex items-center gap-2 bg-emerald-500 hover:bg-emerald-400 text-white font-display font-bold text-lg px-5 py-2.5 rounded-2xl border-3 border-emerald-700 shadow-[0_4px_0_0_#047857] cursor-pointer"
            >
              <Home className="w-5 h-5" />
              <span>Beranda</span>
            </button>
          ) : (
            <div className="flex items-center gap-2 text-emerald-800 font-display font-bold text-lg">
              <span className="text-2xl">🌟</span>
              <span>Papan Gerak PAUD</span>
            </div>
          )}
        </div>

        {/* Active Visual Timer Pill */}
        {timerRemaining !== null && (
          <div className="flex items-center gap-3 bg-amber-100 border-3 border-amber-400 px-5 py-1.5 rounded-full shadow-md animate-pop">
            <span className="font-display font-bold text-amber-900 text-lg">{timerLabel}</span>
            <div className="w-36 h-4 bg-white rounded-full overflow-hidden border border-amber-300">
              <div
                className="h-full bg-amber-400 transition-all duration-1000"
                style={{ width: `${timerTotal > 0 ? (timerRemaining / timerTotal) * 100 : 0}%` }}
              />
            </div>
            <span className="font-display font-bold text-xl text-amber-900 tabular-nums">
              {timerRemaining > 0 ? formatTime(timerRemaining) : 'Selesai! 🎉'}
            </span>
          </div>
        )}

        {/* Teacher Controls */}
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => {
              playClick();
              setToolkitOpen(true);
            }}
            className="flex items-center gap-2 bg-white hover:bg-emerald-50 border-2 border-emerald-300 text-emerald-800 font-bold px-4 py-2 rounded-2xl shadow-sm cursor-pointer"
          >
            <Wrench className="w-5 h-5" />
            <span className="hidden sm:inline">Alat Guru</span>
          </button>

          <button
            onClick={toggleMute}
            className="p-2.5 bg-white hover:bg-slate-50 border-2 border-slate-200 rounded-2xl text-slate-700 shadow-sm cursor-pointer"
            aria-label={muted ? 'Aktifkan Suara' : 'Matikan Suara'}
          >
            {muted ? (
              <VolumeX className="w-5 h-5 text-rose-500" />
            ) : (
              <Volume2 className="w-5 h-5 text-emerald-600" />
            )}
          </button>

          <button
            onClick={toggleFullscreen}
            className="p-2.5 bg-white hover:bg-slate-50 border-2 border-slate-200 rounded-2xl text-slate-700 shadow-sm cursor-pointer"
            aria-label="Layar Penuh"
          >
            {isFullscreen ? <Minimize2 className="w-5 h-5" /> : <Maximize2 className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Main Module Viewport */}
      <main className="flex-1 min-h-0 overflow-hidden">
        {activeModule === 'home' && (
          <HomeScreen
            onSelectModule={setActiveModule}
            presentCount={presentIds.length}
            totalStudents={students.length}
          />
        )}
        {activeModule === 'webcam-balloons' && <MotionWebcamModule initialMode="balloons" />}
        {activeModule === 'webcam-freeze' && <WebcamFreezeModule />}
        {activeModule === 'webcam-quiz' && <WebcamQuizModule />}
        {activeModule === 'webcam-energy' && <WebcamEnergyModule />}
        {activeModule === 'webcam-catch' && <WebcamCatchModule />}
        {activeModule === 'webcam-mirror' && <MotionWebcamModule initialMode="mirror" />}
        {activeModule === 'webcam-music' && <WebcamMusicModule />}
        {activeModule === 'webcam-animals' && <WebcamAnimalsModule />}
        {activeModule === 'webcam-nature' && <WebcamNatureModule />}
        {activeModule === 'attendance' && (
          <AttendanceModule
            students={students}
            records={attendance.records}
            onCheckIn={handleCheckIn}
          />
        )}
        {activeModule === 'flashcards' && <FlashcardsModule />}
      </main>

      {/* Teacher Toolkit Modal */}
      <TeacherToolkit
        isOpen={toolkitOpen}
        onClose={() => setToolkitOpen(false)}
        students={students}
        presentStudentIds={presentIds}
        onAddStudent={handleAddStudent}
        onRemoveStudent={handleRemoveStudent}
        onResetAttendance={handleResetAttendance}
        onStartTimer={(seconds, label) => {
          setTimerLabel(label);
          setTimerTotal(seconds);
          setTimerRemaining(seconds);
        }}
        onStopTimer={() => setTimerRemaining(null)}
        activeTimerSeconds={timerRemaining}
      />
    </div>
  );
}
