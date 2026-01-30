
import { Holiday, LeaveBalance, User, AttendanceRecord } from './types';

export const CURRENT_USER: User = {
  name: "Alex Johnson",
  role: "Senior Product Designer",
  avatar: "https://picsum.photos/id/64/200/200",
  baseSalary: 5500,
};

export const HOLIDAYS: Holiday[] = [
  { date: '2024-01-01', name: 'New Year\'s Day' },
  { date: '2024-05-01', name: 'Labor Day' },
  { date: '2024-07-04', name: 'Independence Day' },
  { date: '2024-12-25', name: 'Christmas Day' },
];

export const INITIAL_LEAVES: LeaveBalance[] = [
  { type: 'Annual', total: 20, used: 8, color: 'bg-blue-500' },
  { type: 'Sick', total: 10, used: 2, color: 'bg-red-500' },
  { type: 'Casual', total: 5, used: 1, color: 'bg-amber-500' },
];

export const MOCK_ATTENDANCE: AttendanceRecord[] = [
  { id: '1', date: '2024-05-01', checkIn: '08:55 AM', checkOut: '05:30 PM', location: 'Office - Downtown', status: 'Present' },
  { id: '2', date: '2024-05-02', checkIn: '09:15 AM', checkOut: '06:00 PM', location: 'Office - Downtown', status: 'Late' },
  { id: '3', date: '2024-05-03', checkIn: '08:45 AM', checkOut: '05:45 PM', location: 'Remote', status: 'Present' },
  { id: '4', date: '2024-05-06', checkIn: '09:00 AM', checkOut: '05:30 PM', location: 'Office - Downtown', status: 'Present' },
];
