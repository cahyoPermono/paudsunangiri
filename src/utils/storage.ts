import { DailyAttendance, Student } from '../types';

const STUDENTS_KEY = 'paud_sunangiri_students_v1';
const ATTENDANCE_KEY = 'paud_sunangiri_attendance_v1';

export const DEFAULT_STUDENTS: Student[] = [
  { id: 's1', name: 'Aisyah', avatar: '🌸', color: 'bg-pink-100 border-pink-300 text-pink-900' },
  { id: 's2', name: 'Alif', avatar: '🦁', color: 'bg-amber-100 border-amber-300 text-amber-900' },
  { id: 's3', name: 'Zahra', avatar: '🦋', color: 'bg-purple-100 border-purple-300 text-purple-900' },
  { id: 's4', name: 'Rayyan', avatar: '🚀', color: 'bg-sky-100 border-sky-300 text-sky-900' },
  { id: 's5', name: 'Hana', avatar: '🍓', color: 'bg-rose-100 border-rose-300 text-rose-900' },
  { id: 's6', name: 'Umar', avatar: '🦕', color: 'bg-emerald-100 border-emerald-300 text-emerald-900' },
  { id: 's7', name: 'Nayla', avatar: '🐰', color: 'bg-orange-100 border-orange-300 text-orange-900' },
  { id: 's8', name: 'Zaid', avatar: '🚗', color: 'bg-teal-100 border-teal-300 text-teal-900' },
];

export const AVATAR_CHOICES = ['🌸', '🦁', '🦋', '🚀', '🍓', '🦕', '🐰', '🚗', '🐼', '⭐', '🌻', '🐱', '🐣', '🎈'];

export const CARD_COLORS = [
  'bg-pink-100 border-pink-300 text-pink-900',
  'bg-amber-100 border-amber-300 text-amber-900',
  'bg-purple-100 border-purple-300 text-purple-900',
  'bg-sky-100 border-sky-300 text-sky-900',
  'bg-rose-100 border-rose-300 text-rose-900',
  'bg-emerald-100 border-emerald-300 text-emerald-900',
  'bg-orange-100 border-orange-300 text-orange-900',
  'bg-teal-100 border-teal-300 text-teal-900',
];

export function getTodayKey(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

export function loadStudents(): Student[] {
  try {
    const raw = localStorage.getItem(STUDENTS_KEY);
    if (!raw) return DEFAULT_STUDENTS;
    const parsed = JSON.parse(raw) as Student[];
    return Array.isArray(parsed) && parsed.length > 0 ? parsed : DEFAULT_STUDENTS;
  } catch {
    return DEFAULT_STUDENTS;
  }
}

export function saveStudents(students: Student[]) {
  try {
    localStorage.setItem(STUDENTS_KEY, JSON.stringify(students));
  } catch {
    // ignore storage quota errors
  }
}

export function loadTodayAttendance(): DailyAttendance {
  const today = getTodayKey();
  try {
    const raw = localStorage.getItem(ATTENDANCE_KEY);
    if (!raw) return { dateKey: today, records: {} };
    const parsed = JSON.parse(raw) as DailyAttendance;
    if (parsed.dateKey !== today) {
      return { dateKey: today, records: {} };
    }
    return parsed;
  } catch {
    return { dateKey: today, records: {} };
  }
}

export function saveTodayAttendance(attendance: DailyAttendance) {
  try {
    localStorage.setItem(ATTENDANCE_KEY, JSON.stringify(attendance));
  } catch {
    // ignore
  }
}
