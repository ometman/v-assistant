import React, { useState, useEffect } from 'react';
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { Flame, Clock, BookOpen, Award, PlayCircle, Loader2 } from 'lucide-react';
import { courses } from '../data';
import PersonalGoals from './PersonalGoals';
import CareerCoachChat from './CareerCoachChat';
import { auth, db } from '../firebase';
import { collection, query, where, onSnapshot } from 'firebase/firestore';

const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white dark:bg-gray-800 p-3 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700">
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">{label}</p>
        <p className="text-sm font-bold text-gray-900 dark:text-white">
          {payload[0].value} mins
        </p>
      </div>
    );
  }
  return null;
};

interface DashboardViewProps {
  onNavigateToLearning: () => void;
  onResumeCourse: (course: any, moduleIndex: number) => void;
}

export default function DashboardView({ onNavigateToLearning, onResumeCourse }: DashboardViewProps) {
  const [enrolledProgress, setEnrolledProgress] = useState<any[]>([]);
  const [studySessions, setStudySessions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    setLoading(true);
    // Listen to user progress
    const qProgress = query(collection(db, 'academy_userProgress'), where('userId', '==', user.uid));
    const unsubscribeProgress = onSnapshot(qProgress, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data());
      });
      setEnrolledProgress(list);
      setLoading(false);
    }, (error) => {
      console.error("Error reading dashboard progress:", error);
      setLoading(false);
    });

    // Listen to study sessions
    const qSessions = query(collection(db, 'academy_studySessions'), where('userId', '==', user.uid));
    const unsubscribeSessions = onSnapshot(qSessions, (snapshot) => {
      const list: any[] = [];
      snapshot.forEach(docSnap => {
        list.push(docSnap.data());
      });
      setStudySessions(list);
    }, (error) => {
      console.error("Error reading study sessions:", error);
    });

    return () => {
      unsubscribeProgress();
      unsubscribeSessions();
    };
  }, []);

  // Compute study data for line chart
  const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const weekMap: Record<string, number> = {
    Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0
  };
  studySessions.forEach(session => {
    if (session.dayName && weekMap[session.dayName] !== undefined) {
      weekMap[session.dayName] += session.minutes || 0;
    }
  });

  const studyData = weekdays.map(day => ({
    name: day,
    minutes: weekMap[day] || 0
  }));

  const totalMinutes = studyData.reduce((acc, curr) => acc + curr.minutes, 0);
  const hours = Math.floor(totalMinutes / 60);
  const mins = totalMinutes % 60;
  
  const completedCoursesCount = enrolledProgress.filter(p => p.progress === 100).length;
  const inProgressCoursesCount = enrolledProgress.filter(p => p.progress > 0 && p.progress < 100).length;

  // Find next module to resume
  const inProgress = enrolledProgress.filter(p => p.progress > 0 && p.progress < 100);
  const resumeItem = inProgress.length > 0 ? inProgress[0] : null;
  const resumeCourse = resumeItem ? courses.find(c => c.id === resumeItem.courseId) : null;
  const nextModuleIndex = resumeCourse ? Math.floor((resumeItem!.progress / 100) * resumeCourse.modules.length) : 0;

  // Derive active streak count (simple mockup derived from non-zero days this week, capped at 7 or default)
  const activeDaysThisWeek = Object.values(weekMap).filter(m => m > 0).length;
  const streakDays = activeDaysThisWeek > 0 ? `${activeDaysThisWeek} Days` : '0 Days';

  return (
    <div className="flex-1 flex flex-col overflow-hidden bg-gray-50 dark:bg-gray-900 relative">
      {loading ? (
        <div className="flex-1 flex items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600 dark:text-blue-400" />
        </div>
      ) : (
        <div className="flex-1 overflow-y-auto p-8 lg:p-12">
          <div className="max-w-6xl mx-auto space-y-8">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-2">Welcome back 👋</h1>
              <p className="text-gray-500 dark:text-gray-400">Here's an overview of your learning progress.</p>
            </div>

            <PersonalGoals />

            {resumeCourse && (
              <div className="bg-gradient-to-r from-blue-600 to-indigo-600 rounded-2xl p-6 md:p-8 text-white shadow-md flex flex-col md:flex-row items-center justify-between gap-6">
                <div>
                  <p className="text-blue-100 font-medium mb-2">Recommended Next Module</p>
                  <h3 className="text-2xl font-bold mb-2">{resumeCourse.modules[nextModuleIndex]}</h3>
                  <p className="text-blue-100 opacity-90 text-sm">From course: {resumeCourse.title}</p>
                </div>
                <button 
                  onClick={() => onResumeCourse(resumeCourse, nextModuleIndex)}
                  className="shrink-0 bg-white text-blue-600 hover:bg-blue-50 px-6 py-3 rounded-xl font-bold transition-colors flex items-center gap-2"
                >
                  <PlayCircle className="w-5 h-5" />
                  Resume Learning
                </button>
              </div>
            )}

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-start gap-4">
                <div className="p-3 bg-orange-50 dark:bg-orange-900/30 text-orange-600 dark:text-orange-400 rounded-xl shrink-0">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Active Streak</p>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{streakDays}</h3>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-start gap-4">
                <div className="p-3 bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-xl shrink-0">
                  <Clock className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Study Time (Week)</p>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{hours}h {mins}m</h3>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-start gap-4">
                <div className="p-3 bg-purple-50 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-xl shrink-0">
                  <BookOpen className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">In Progress</p>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{inProgressCoursesCount} Courses</h3>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm flex items-start gap-4">
                <div className="p-3 bg-green-50 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-xl shrink-0">
                  <Award className="w-6 h-6" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-500 dark:text-gray-400 mb-1">Completed</p>
                  <div className="flex items-baseline gap-2">
                    <h3 className="text-2xl font-bold text-gray-900 dark:text-white">{completedCoursesCount} Courses</h3>
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Weekly Study Hours</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Time spent learning this week</p>
                  </div>
                </div>
                <div className="h-72">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={studyData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorMinutes" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3}/>
                          <stop offset="95%" stopColor="#3b82f6" stopOpacity={0}/>
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e5e7eb" className="dark:stroke-gray-700" />
                      <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} dy={10} />
                      <YAxis axisLine={false} tickLine={false} tick={{ fill: '#6b7280', fontSize: 12 }} />
                      <Tooltip content={<CustomTooltip />} />
                      <Area type="monotone" dataKey="minutes" stroke="#3b82f6" strokeWidth={3} fillOpacity={1} fill="url(#colorMinutes)" />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-1">Course Progress</h3>
                    <p className="text-sm text-gray-500 dark:text-gray-400">Completion rate across enrolled courses</p>
                  </div>
                </div>
                
                <div className="space-y-5">
                  {enrolledProgress.map(progress => {
                    const course = courses.find(c => c.id === progress.courseId);
                    if (!course) return null;
                    
                    return (
                      <div key={progress.courseId} className="group">
                        <div className="flex justify-between items-center mb-2">
                          <span className="text-sm font-medium text-gray-900 dark:text-white truncate pr-4">
                            {course.title}
                          </span>
                          <span className="text-sm font-medium text-gray-500 dark:text-gray-400 shrink-0">
                            {progress.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-100 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                          <div 
                            className="bg-blue-600 dark:bg-blue-500 h-2 rounded-full transition-all duration-1000 ease-out" 
                            style={{ width: `${progress.progress}%` }}
                          ></div>
                        </div>
                      </div>
                    );
                  })}
                  {!enrolledProgress.length && (
                    <div className="text-center py-10 text-gray-55/50">
                      No active courses. Explore the catalog to begin learning!
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      <CareerCoachChat />
    </div>
  );
}
