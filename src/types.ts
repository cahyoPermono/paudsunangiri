export type ModuleId =
  | 'home'
  | 'webcam-balloons'
  | 'webcam-freeze'
  | 'webcam-quiz'
  | 'webcam-energy'
  | 'webcam-catch'
  | 'webcam-mirror'
  | 'webcam-music'
  | 'webcam-animals'
  | 'webcam-nature'
  | 'attendance'
  | 'flashcards';

export type MoodId = 'happy' | 'excited' | 'sleepy' | 'sad';

export interface Student {
  id: string;
  name: string;
  avatar: string;
  color: string;
}

export interface AttendanceRecord {
  studentId: string;
  mood: MoodId;
  timestamp: number;
}

export interface DailyAttendance {
  dateKey: string; // YYYY-MM-DD
  records: Record<string, AttendanceRecord>;
}
