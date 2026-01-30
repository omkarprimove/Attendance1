
import React, { useState, useEffect, useCallback } from 'react';
import { 
  Calendar, 
  Clock, 
  MapPin, 
  CreditCard, 
  User as UserIcon, 
  Menu, 
  X, 
  ChevronRight,
  TrendingDown,
  TrendingUp,
  Briefcase,
  LogOut,
  Sparkles,
  Map as MapIcon
} from 'lucide-react';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip, Legend } from 'recharts';

import { AppTab, AttendanceRecord, LeaveBalance } from './types';
import { CURRENT_USER, HOLIDAYS, INITIAL_LEAVES, MOCK_ATTENDANCE } from './constants';
import { getSmartSalaryInsight } from './services/geminiService';
import StatCard from './components/StatCard';

const App: React.FC = () => {
  const [activeTab, setActiveTab] = useState<AppTab>('dashboard');
  const [attendance, setAttendance] = useState<AttendanceRecord[]>(MOCK_ATTENDANCE);
  const [leaves, setLeaves] = useState<LeaveBalance[]>(INITIAL_LEAVES);
  const [checkInStatus, setCheckInStatus] = useState<boolean>(false);
  const [currentSession, setCurrentSession] = useState<Partial<AttendanceRecord> | null>(null);
  const [aiInsight, setAiInsight] = useState<string>('');
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
  const [location, setLocation] = useState<string>('Detecting...');
  const [currentTime, setCurrentTime] = useState(new Date());

  // Update clock
  useEffect(() => {
    const timer = setInterval(() => setCurrentTime(new Date()), 1000);
    return () => clearInterval(timer);
  }, []);

  // Fetch AI insights
  const fetchAiInsights = useCallback(async () => {
    const insight = await getSmartSalaryInsight(CURRENT_USER, attendance, leaves);
    setAiInsight(insight);
  }, [attendance, leaves]);

  useEffect(() => {
    fetchAiInsights();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Handle Location
  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => setLocation(`${pos.coords.latitude.toFixed(2)}, ${pos.coords.longitude.toFixed(2)}`),
        () => setLocation('Location denied')
      );
    }
  }, []);

  const handleCheckIn = () => {
    const now = new Date();
    const newSession: Partial<AttendanceRecord> = {
      date: now.toISOString().split('T')[0],
      checkIn: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      location: location,
    };
    setCurrentSession(newSession);
    setCheckInStatus(true);
  };

  const handleCheckOut = () => {
    const now = new Date();
    const newRecord: AttendanceRecord = {
      id: Math.random().toString(36).substr(2, 9),
      date: currentSession?.date || now.toISOString().split('T')[0],
      checkIn: currentSession?.checkIn || '--:--',
      checkOut: now.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      location: currentSession?.location || 'Unknown',
      status: 'Present' // Simplification
    };
    setAttendance([newRecord, ...attendance]);
    setCheckInStatus(false);
    setCurrentSession(null);
  };

  const salaryCalculation = () => {
    const dailyRate = CURRENT_USER.baseSalary / 22;
    const lateDays = attendance.filter(a => a.status === 'Late').length;
    const deductions = lateDays * 20; // Example deduction rule
    return {
      base: CURRENT_USER.baseSalary,
      deductions,
      net: CURRENT_USER.baseSalary - deductions
    };
  };

  const salaryInfo = salaryCalculation();

  const renderDashboard = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard 
          label="Days Present" 
          value={attendance.length} 
          icon={<Calendar className="w-6 h-6" />} 
          colorClass="text-blue-600 bg-blue-50" 
        />
        <StatCard 
          label="Leave Used" 
          value={`${leaves.reduce((acc, curr) => acc + curr.used, 0)} days`} 
          icon={<Briefcase className="w-6 h-6" />} 
          colorClass="text-purple-600 bg-purple-50" 
        />
        <StatCard 
          label="Working Hours" 
          value="168h" 
          icon={<Clock className="w-6 h-6" />} 
          colorClass="text-green-600 bg-green-50" 
        />
        <StatCard 
          label="Net Salary" 
          value={`$${salaryInfo.net}`} 
          icon={<CreditCard className="w-6 h-6" />} 
          colorClass="text-amber-600 bg-amber-50" 
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Check-In Card */}
        <div className="lg:col-span-2 bg-white rounded-3xl p-8 shadow-sm border border-slate-100 flex flex-col justify-between relative overflow-hidden">
          <div className="absolute top-0 right-0 p-8 opacity-5">
            <Clock className="w-48 h-48" />
          </div>
          <div>
            <h2 className="text-3xl font-bold text-slate-900 mb-2">Good morning, {CURRENT_USER.name.split(' ')[0]}!</h2>
            <p className="text-slate-500 mb-8">Ready to tackle your tasks today?</p>
            
            <div className="flex flex-col sm:flex-row items-center space-y-4 sm:space-y-0 sm:space-x-8">
              <div className="text-center sm:text-left">
                <p className="text-xs font-semibold text-slate-400 uppercase tracking-widest mb-1">Current Time</p>
                <p className="text-4xl font-mono font-bold text-slate-800">{currentTime.toLocaleTimeString()}</p>
                <div className="flex items-center mt-2 text-slate-400 text-sm">
                  <MapPin className="w-3 h-3 mr-1" /> {location}
                </div>
              </div>
              
              <button 
                onClick={checkInStatus ? handleCheckOut : handleCheckIn}
                className={`w-full sm:w-48 py-5 px-8 rounded-2xl font-bold text-lg shadow-lg transition-all active:scale-95 ${
                  checkInStatus 
                    ? 'bg-red-500 hover:bg-red-600 text-white' 
                    : 'bg-indigo-600 hover:bg-indigo-700 text-white'
                }`}
              >
                {checkInStatus ? 'Check Out' : 'Check In'}
              </button>
            </div>
          </div>

          <div className="mt-12 flex space-x-4">
             {checkInStatus && (
                <div className="bg-indigo-50 border border-indigo-100 rounded-xl px-4 py-3 flex items-center space-x-3">
                  <div className="w-3 h-3 bg-indigo-500 rounded-full animate-pulse" />
                  <p className="text-sm font-medium text-indigo-700">Currently Logged In since {currentSession?.checkIn}</p>
                </div>
             )}
          </div>
        </div>

        {/* AI Insight Card */}
        <div className="bg-indigo-900 text-white rounded-3xl p-8 shadow-xl relative overflow-hidden group">
          <div className="absolute -right-4 -top-4 bg-indigo-800 w-24 h-24 rounded-full blur-2xl group-hover:scale-150 transition-transform" />
          <div className="flex items-center space-x-2 mb-6 text-indigo-200">
            <Sparkles className="w-5 h-5" />
            <span className="text-sm font-bold uppercase tracking-wider">Smart Insights</span>
          </div>
          <p className="text-lg leading-relaxed text-indigo-50 italic">
            "{aiInsight || "Analyzing your patterns for better insights..."}"
          </p>
          <div className="mt-8 pt-8 border-t border-indigo-800">
            <div className="flex items-center justify-between text-indigo-300 text-xs">
              <span>Updated Just Now</span>
              <span className="flex items-center"><TrendingUp className="w-3 h-3 mr-1" /> Growth Positive</span>
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-6 shadow-sm border border-slate-100">
        <h3 className="text-lg font-bold text-slate-900 mb-4">Recent Attendance</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead>
              <tr className="border-b border-slate-50">
                <th className="pb-3 font-semibold text-slate-500 text-sm">Date</th>
                <th className="pb-3 font-semibold text-slate-500 text-sm">Check In</th>
                <th className="pb-3 font-semibold text-slate-500 text-sm">Check Out</th>
                <th className="pb-3 font-semibold text-slate-500 text-sm">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-50">
              {attendance.slice(0, 3).map((record) => (
                <tr key={record.id} className="group hover:bg-slate-50 transition-colors">
                  <td className="py-4 text-sm font-medium text-slate-800">{record.date}</td>
                  <td className="py-4 text-sm text-slate-600">{record.checkIn}</td>
                  <td className="py-4 text-sm text-slate-600">{record.checkOut || '--:--'}</td>
                  <td className="py-4">
                    <span className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                      record.status === 'Present' ? 'bg-green-100 text-green-700' : 
                      record.status === 'Late' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const renderLeaves = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {leaves.map((leave) => (
          <div key={leave.type} className="bg-white p-6 rounded-3xl shadow-sm border border-slate-100">
            <div className="flex justify-between items-center mb-4">
              <h3 className="font-bold text-slate-800 text-lg">{leave.type} Leave</h3>
              <span className="text-slate-400 text-sm">{leave.total - leave.used} days left</span>
            </div>
            <div className="w-full bg-slate-100 rounded-full h-3 mb-4 overflow-hidden">
              <div 
                className={`${leave.color} h-full transition-all duration-1000`} 
                style={{ width: `${(leave.used / leave.total) * 100}%` }}
              />
            </div>
            <div className="flex justify-between text-xs font-bold uppercase tracking-widest text-slate-400">
              <span>Used: {leave.used}</span>
              <span>Total: {leave.total}</span>
            </div>
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-8">Leave Distribution</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={leaves}
                  cx="50%"
                  cy="50%"
                  innerRadius={60}
                  outerRadius={80}
                  paddingAngle={5}
                  dataKey="used"
                  nameKey="type"
                >
                  {leaves.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color.replace('bg-', '#').replace('500', '6366f1')} />
                  ))}
                </Pie>
                <Tooltip />
                <Legend verticalAlign="bottom" height={36}/>
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
          <h3 className="text-xl font-bold text-slate-900 mb-6">Upcoming Holidays</h3>
          <div className="space-y-4">
            {HOLIDAYS.map((holiday) => (
              <div key={holiday.name} className="flex items-center p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-default">
                <div className="bg-indigo-100 p-3 rounded-xl mr-4 text-indigo-600">
                  <Calendar className="w-5 h-5" />
                </div>
                <div>
                  <p className="font-bold text-slate-800">{holiday.name}</p>
                  <p className="text-sm text-slate-500">{new Date(holiday.date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );

  const renderSalary = () => (
    <div className="space-y-6 animate-fadeIn">
      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <h3 className="text-2xl font-bold text-slate-900 mb-1">May 2024 Earnings</h3>
            <p className="text-slate-500">Based on your attendance and deductions</p>
          </div>
          <div className="text-right">
            <p className="text-sm font-bold text-slate-400 uppercase">Estimated Payout</p>
            <p className="text-5xl font-black text-indigo-600">${salaryInfo.net.toLocaleString()}</p>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
          <div className="space-y-6">
            <h4 className="font-bold text-slate-800 uppercase text-xs tracking-widest border-b pb-2">Breakdown</h4>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Base Salary</span>
              <span className="font-bold text-slate-800">${salaryInfo.base}</span>
            </div>
            <div className="flex justify-between items-center">
              <div className="flex items-center text-red-600">
                <TrendingDown className="w-4 h-4 mr-2" />
                <span>Attendance Deductions</span>
              </div>
              <span className="font-bold text-red-600">-${salaryInfo.deductions}</span>
            </div>
            <div className="flex justify-between items-center">
              <span className="text-slate-600">Bonuses</span>
              <span className="font-bold text-green-600">$0.00</span>
            </div>
            <div className="pt-4 border-t border-slate-100 flex justify-between items-center text-lg">
              <span className="font-bold text-slate-900">Net Amount</span>
              <span className="font-black text-slate-900">${salaryInfo.net}</span>
            </div>
          </div>

          <div className="bg-slate-50 rounded-2xl p-6">
             <h4 className="font-bold text-slate-800 mb-4 flex items-center">
               <MapIcon className="w-4 h-4 mr-2" /> 
               Salary Cut Rules
             </h4>
             <ul className="space-y-3 text-sm text-slate-600">
               <li className="flex items-start">
                 <ChevronRight className="w-4 h-4 mr-2 text-indigo-500 mt-0.5" />
                 Lateness: $20 deduction per incident after 15 mins grace period.
               </li>
               <li className="flex items-start">
                 <ChevronRight className="w-4 h-4 mr-2 text-indigo-500 mt-0.5" />
                 Unapproved Absence: Full day's rate ($250) deducted.
               </li>
               <li className="flex items-start">
                 <ChevronRight className="w-4 h-4 mr-2 text-indigo-500 mt-0.5" />
                 Partial Day: Prorated based on hours worked.
               </li>
             </ul>
          </div>
        </div>
      </div>

      <div className="bg-white rounded-3xl p-8 shadow-sm border border-slate-100">
        <h3 className="text-xl font-bold text-slate-900 mb-8">Salary Trend (Last 6 Months)</h3>
        <div className="h-64">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[
              { month: 'Jan', salary: 5500 },
              { month: 'Feb', salary: 5480 },
              { month: 'Mar', salary: 5500 },
              { month: 'Apr', salary: 5400 },
              { month: 'May', salary: 5480 },
              { month: 'Jun', salary: 5500 },
            ]}>
              <XAxis dataKey="month" stroke="#94a3b8" />
              <YAxis stroke="#94a3b8" />
              <Tooltip />
              <Bar dataKey="salary" fill="#6366f1" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );

  const renderAttendance = () => (
    <div className="animate-fadeIn">
      <div className="bg-white rounded-3xl shadow-sm border border-slate-100 overflow-hidden">
        <div className="p-8 border-b border-slate-50 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <h3 className="text-2xl font-bold text-slate-900">Attendance History</h3>
          <div className="flex space-x-2">
            <button className="px-4 py-2 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">Export PDF</button>
            <button className="px-4 py-2 bg-indigo-600 text-white rounded-xl text-sm font-bold hover:bg-indigo-700 transition-colors">Apply Correction</button>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left">
            <thead className="bg-slate-50">
              <tr>
                <th className="px-8 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Date</th>
                <th className="px-8 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Check In</th>
                <th className="px-8 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Check Out</th>
                <th className="px-8 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Location</th>
                <th className="px-8 py-4 font-bold text-slate-500 text-xs uppercase tracking-wider">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {attendance.map((record) => (
                <tr key={record.id} className="hover:bg-slate-50 transition-colors">
                  <td className="px-8 py-5 text-sm font-medium text-slate-800">{record.date}</td>
                  <td className="px-8 py-5 text-sm text-slate-600">{record.checkIn}</td>
                  <td className="px-8 py-5 text-sm text-slate-600">{record.checkOut || '--:--'}</td>
                  <td className="px-8 py-5 text-sm text-slate-500 flex items-center">
                    <MapPin className="w-3 h-3 mr-1" /> {record.location}
                  </td>
                  <td className="px-8 py-5">
                    <span className={`px-3 py-1 rounded-full text-xs font-bold ${
                      record.status === 'Present' ? 'bg-green-100 text-green-700' : 
                      record.status === 'Late' ? 'bg-amber-100 text-amber-700' : 'bg-red-100 text-red-700'
                    }`}>
                      {record.status}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );

  const NavItem = ({ id, icon, label }: { id: AppTab; icon: React.ReactNode; label: string }) => (
    <button
      onClick={() => {
        setActiveTab(id);
        setIsSidebarOpen(false);
      }}
      className={`w-full flex items-center space-x-3 px-6 py-4 transition-all ${
        activeTab === id 
          ? 'bg-indigo-600 text-white shadow-lg shadow-indigo-200 rounded-2xl' 
          : 'text-slate-400 hover:text-slate-900 hover:bg-slate-50 rounded-2xl'
      }`}
    >
      {icon}
      <span className="font-bold">{label}</span>
    </button>
  );

  return (
    <div className="min-h-screen flex flex-col md:flex-row">
      {/* Mobile Top Bar */}
      <div className="md:hidden bg-white border-b border-slate-100 p-4 flex justify-between items-center sticky top-0 z-50">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-indigo-600 rounded-lg flex items-center justify-center text-white">
            <Sparkles className="w-5 h-5" />
          </div>
          <span className="font-black text-xl text-slate-900 tracking-tight">Attendify</span>
        </div>
        <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600">
          {isSidebarOpen ? <X /> : <Menu />}
        </button>
      </div>

      {/* Sidebar Sidebar */}
      <aside className={`fixed inset-y-0 left-0 z-40 w-72 bg-white border-r border-slate-100 transform transition-transform duration-300 ease-in-out md:translate-x-0 md:relative ${
        isSidebarOpen ? 'translate-x-0 shadow-2xl' : '-translate-x-full'
      }`}>
        <div className="h-full flex flex-col p-6">
          <div className="hidden md:flex items-center space-x-3 mb-12 px-4">
             <div className="w-10 h-10 bg-indigo-600 rounded-xl flex items-center justify-center text-white">
                <Sparkles className="w-6 h-6" />
             </div>
             <span className="font-black text-2xl text-slate-900 tracking-tight">Attendify</span>
          </div>

          <nav className="flex-1 space-y-2">
            <NavItem id="dashboard" icon={<Calendar className="w-5 h-5" />} label="Dashboard" />
            <NavItem id="attendance" icon={<Clock className="w-5 h-5" />} label="My Attendance" />
            <NavItem id="leaves" icon={<Briefcase className="w-5 h-5" />} label="Leaves & Holidays" />
            <NavItem id="salary" icon={<CreditCard className="w-5 h-5" />} label="Salary & Pay" />
          </nav>

          <div className="mt-auto pt-8 border-t border-slate-50">
            <div className="flex items-center space-x-4 p-4 mb-4">
              <img src={CURRENT_USER.avatar} alt="User" className="w-12 h-12 rounded-2xl object-cover ring-2 ring-indigo-50" />
              <div className="overflow-hidden">
                <p className="font-bold text-slate-900 truncate">{CURRENT_USER.name}</p>
                <p className="text-xs text-slate-400 font-medium truncate">{CURRENT_USER.role}</p>
              </div>
            </div>
            <button className="w-full flex items-center space-x-3 px-6 py-4 text-slate-400 hover:text-red-600 transition-colors rounded-2xl hover:bg-red-50">
              <LogOut className="w-5 h-5" />
              <span className="font-bold">Logout</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 p-4 md:p-8 lg:p-12 overflow-y-auto max-w-7xl mx-auto w-full">
        <header className="mb-10 flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-4xl font-black text-slate-900 capitalize tracking-tight">{activeTab}</h1>
            <p className="text-slate-400 font-medium mt-1">Manage your professional presence effortlessly.</p>
          </div>
          <div className="bg-white px-4 py-2 rounded-2xl shadow-sm border border-slate-100 flex items-center text-sm font-bold text-slate-600">
            <Calendar className="w-4 h-4 mr-2 text-indigo-500" />
            {new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </div>
        </header>

        {activeTab === 'dashboard' && renderDashboard()}
        {activeTab === 'attendance' && renderAttendance()}
        {activeTab === 'leaves' && renderLeaves()}
        {activeTab === 'salary' && renderSalary()}
      </main>

      {/* Overlay for mobile sidebar */}
      {isSidebarOpen && (
        <div 
          className="fixed inset-0 bg-slate-900/40 z-30 md:hidden backdrop-blur-sm"
          onClick={() => setIsSidebarOpen(false)}
        />
      )}
    </div>
  );
};

export default App;
