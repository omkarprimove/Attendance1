
export interface AttendanceRecord {
  id: string;
  date: string;
  checkIn: string;
  checkOut: string | null;
  location: string;
  status: 'Present' | 'Late' | 'Absent';
}

export interface LeaveBalance {
  type: string;
  total: number;
  used: number;
  color: string;
}

export interface Holiday {
  date: string;
  name: string;
}

export interface User {
  name: string;
  role: string;
  avatar: string;
  baseSalary: number;
}

export type AppTab = 'dashboard' | 'attendance' | 'leaves' | 'salary' | 'holidays';
