import React, { useState, useEffect } from 'react';
import { Course, UserProgress } from '../types';
import { courses, mockQuizzes } from '../data';
import { Cloud, Calendar, Users, PenTool, Search, MessageSquare, Target, Keyboard, PlayCircle, CheckCircle2, HelpCircle, Flame, FileText, Loader2 } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import Quiz from './Quiz';
import Toast from './Toast';
import FAQAccordion from './FAQAccordion';
import AITutorChat from './AITutorChat';
import InteractiveChecklist from './InteractiveChecklist';
import { auth, db } from '../firebase';
import { collection, doc, query, where, orderBy, onSnapshot, setDoc } from 'firebase/firestore';

const initialStudyData = [
  { name: 'Mon', minutes: 0, progress: 0 },
  { name: 'Tue', minutes: 0, progress: 0 },
  { name: 'Wed', minutes: 0, progress: 0 },
  { name: 'Thu', minutes: 0, progress: 0 },
  { name: 'Fri', minutes: 0, progress: 0 },
  { name: 'Sat', minutes: 0, progress: 0 },
  { name: 'Sun', minutes: 0, progress: 0 },
];

const iconMap: Record<string, React.ReactNode> = {
  Cloud: <Cloud className="h-6 w-6" />,
  Calendar: <Calendar className="h-6 w-6" />,
  Users: <Users className="h-6 w-6" />,
  PenTool: <PenTool className="h-6 w-6" />,
  Search: <Search className="h-6 w-6" />,
  MessageSquare: <MessageSquare className="h-6 w-6" />,
  Target: <Target className="h-6 w-6" />,
  Keyboard: <Keyboard className="h-6 w-6" />
};

interface MyLearningProps {
  onResumeCourse?: (course: Course, moduleIndex?: number) => void;
}

export default function MyLearning({ onResumeCourse }: MyLearningProps) {
  const [activeQuizId, setActiveQuizId] = useState<string | null>(null);
  const [toastMessage, setToastMessage] = useState<string>('');
  const [showToast, setShowToast] = useState(false);
  const [studyData, setStudyData] = useState(initialStudyData);
  const [enrolledCourses, setEnrolledCourses] = useState<{ course: Course, progress: UserProgress }[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Load enrolled courses from Firestore
    setLoading(true);
    const q = query(
      collection(db, 'academy_userProgress'),
      where('userId', '==', user.uid)
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const list: { course: Course, progress: UserProgress }[] = [];
      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        const course = courses.find(c => c.id === data.courseId);
        if (course) {
          list.push({
            course,
            progress: {
              courseId: data.courseId,
              progress: data.progress || 0,
              enrolledDate: data.enrolledDate || new Date().toISOString()
            }
          });
        }
      });
      setEnrolledCourses(list);
      setLoading(false);
    }, (error) => {
      console.error("Error loading enrolled courses:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    // Load study trend from Firestore
    const q = query(
      collection(db, 'academy_studySessions'),
      where('userId', '==', user.uid),
      orderBy('timestamp', 'asc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const weekdays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
      const weekMap: Record<string, number> = {
        'Mon': 0, 'Tue': 0, 'Wed': 0, 'Thu': 0, 'Fri': 0, 'Sat': 0, 'Sun': 0
      };

      snapshot.forEach(docSnap => {
        const data = docSnap.data();
        if (data.dayName && weekMap[data.dayName] !== undefined) {
          weekMap[data.dayName] += data.minutes || 0;
        }
      });

      const updatedStudyData = weekdays.map(day => ({
        name: day,
        minutes: weekMap[day],
        progress: 0
      }));

      setStudyData(updatedStudyData);
    });

    return () => unsubscribe();
  }, []);

  const handleQuizComplete = async (score: number) => {
    setToastMessage(`Quiz completed! You scored ${score}%`);
    setShowToast(true);

    const user = auth.currentUser;
    if (!user) return;

    try {
      const activeQuiz = mockQuizzes.find(q => q.id === activeQuizId);
      if (activeQuiz) {
        const scoreId = `${user.uid}_${activeQuiz.courseId}_${activeQuiz.moduleId}`;
        await setDoc(doc(db, 'academy_quizScores', scoreId), {
          userId: user.uid,
          courseId: activeQuiz.courseId,
          moduleId: activeQuiz.moduleId,
          score: score,
          timestamp: new Date().toISOString()
        });

        // Award badge for 80% passing score
        if (score >= 80) {
          const badgeId = `badge_${activeQuiz.courseId}`;
          const badgeRef = doc(db, 'academy_badges', `${user.uid}_${badgeId}`);
          await setDoc(badgeRef, {
            userId: user.uid,
            badgeId: badgeId,
            title: `Master of ${activeQuiz.title.split(' - ')[0]}`,
            description: `Passed the quiz with ${score}%`,
            icon: 'Award',
            earnedDate: new Date().toLocaleDateString()
          });
        }
      }
    } catch (e) {
      console.error("Error saving quiz score:", e);
    }
  };

  const inProgressCourses = enrolledCourses.filter(item => item.progress.progress < 100);
  const completedCourses = enrolledCourses.filter(item => item.progress.progress === 100);

  if (activeQuizId) {
    const quiz = mockQuizzes.find(q => q.id === activeQuizId);
    if (quiz) {
      return (
        <div className="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-50 dark:bg-gray-900">
          <Quiz 
            quiz={quiz} 
            onComplete={handleQuizComplete} 
            onClose={() => setActiveQuizId(null)} 
          />
          <Toast 
            message={toastMessage} 
            isVisible={showToast} 
            onClose={() => setShowToast(false)} 
          />
        </div>
      );
    }
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-50 dark:bg-gray-900">
      {loading ? (
        <div className="flex h-[300px] items-center justify-center">
          <Loader2 className="w-10 h-10 animate-spin text-blue-600 dark:text-blue-400" />
        </div>
      ) : (
        <div className="mx-auto max-w-7xl flex flex-col lg:flex-row gap-8">
          <div className="flex-1 max-w-5xl">
            <div className="mb-8">
              <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">My Learning</h1>
              <p className="text-gray-500 dark:text-gray-400">Track your progress and continue your administrative assistance mastery.</p>
            </div>

            {/* Continue Learning */}
            {inProgressCourses.length > 0 && (
              <div className="mb-8">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Continue Learning</h2>
                <div className="bg-gray-900 dark:bg-gray-800 text-white rounded-2xl p-6 md:p-8 relative overflow-hidden shadow-lg border border-gray-800 dark:border-gray-700">
                  <div className="relative z-10 flex flex-col md:flex-row md:items-center justify-between gap-6">
                    <div>
                      <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/10 text-white text-xs font-medium mb-4 backdrop-blur-sm border border-white/10">
                        <PlayCircle className="w-4 h-4" />
                        Up Next: {inProgressCourses[0].course.modules[Math.floor(inProgressCourses[0].course.modules.length * (inProgressCourses[0].progress.progress / 100))]}
                      </div>
                      <h3 className="text-2xl font-bold mb-2">{inProgressCourses[0].course.title}</h3>
                      <p className="text-gray-400 mb-6 max-w-xl text-sm md:text-base">{inProgressCourses[0].course.description}</p>
                      <div className="flex items-center gap-4 max-w-md">
                        <div className="flex-1 h-2 bg-gray-800 dark:bg-gray-700 rounded-full overflow-hidden">
                          <div 
                            className="h-full bg-blue-500 rounded-full transition-all duration-1000 ease-out" 
                            style={{ width: `${inProgressCourses[0].progress.progress}%` }}
                          ></div>
                        </div>
                        <span className="text-sm font-medium text-gray-300 w-12 text-right">
                          {inProgressCourses[0].progress.progress}%
                        </span>
                      </div>
                    </div>
                    <button 
                      onClick={() => onResumeCourse?.(inProgressCourses[0].course, Math.floor(inProgressCourses[0].course.modules.length * (inProgressCourses[0].progress.progress / 100)))}
                      className="w-full md:w-auto shrink-0 bg-blue-600 hover:bg-blue-500 text-white px-8 py-3.5 rounded-xl font-bold transition-colors shadow-sm flex items-center justify-center gap-2">
                      <PlayCircle className="w-5 h-5" />
                      Resume Course
                    </button>
                  </div>
                  
                  <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-gradient-to-l from-blue-600/20 to-transparent pointer-events-none"></div>
                  <div className="absolute -right-20 -top-20 w-64 h-64 bg-blue-600/10 rounded-full blur-3xl pointer-events-none"></div>
                </div>
              </div>
            )}

            {/* Daily Streak */}
            <div className="mb-12 bg-gradient-to-r from-orange-50 to-red-50 dark:from-orange-950/30 dark:to-red-950/30 rounded-2xl border border-orange-100 dark:border-orange-900/50 p-6 flex flex-col md:flex-row items-start md:items-center justify-between shadow-sm gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-orange-100 dark:bg-orange-900/50 rounded-full flex items-center justify-center text-orange-600 dark:text-orange-400 shrink-0">
                  <Flame className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 dark:text-white text-lg">5 Day Streak!</h3>
                  <p className="text-sm text-gray-600 dark:text-gray-400">You're on fire! Complete a module today to keep it going.</p>
                </div>
              </div>
              <div className="flex gap-2">
                {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, index) => {
                  const isCompleted = index < 5;
                  const isToday = index === 5;
                  return (
                    <div key={index} className="flex flex-col items-center gap-1">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                        isCompleted ? 'bg-orange-500 text-white shadow-sm' : 
                        isToday ? 'bg-white dark:bg-gray-800 border-2 border-orange-500 text-orange-600 dark:text-orange-400 shadow-sm' :
                        'bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 text-gray-400 dark:text-gray-500'
                      }`}>
                        {isCompleted ? <Flame className="w-4 h-4" /> : day}
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Study Trend Chart */}
            <div className="mb-12">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Weekly Study Trend</h2>
              <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <div className="h-72 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <LineChart data={studyData} margin={{ top: 5, right: 30, left: 20, bottom: 5 }}>
                      <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f3f4f6" />
                      <XAxis 
                        dataKey="name" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#6b7280', fontSize: 12 }} 
                        dy={10} 
                      />
                      <YAxis 
                        yAxisId="left" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#6b7280', fontSize: 12 }}
                      />
                      <YAxis 
                        yAxisId="right" 
                        orientation="right" 
                        axisLine={false} 
                        tickLine={false} 
                        tick={{ fill: '#6b7280', fontSize: 12 }} 
                      />
                      <Tooltip 
                        contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)' }}
                      />
                      <Legend iconType="circle" wrapperStyle={{ paddingTop: '20px' }} />
                      <Line 
                        yAxisId="left" 
                        type="monotone" 
                        dataKey="minutes" 
                        name="Study Time (mins)" 
                        stroke="#2563eb" 
                        strokeWidth={3} 
                        dot={{ r: 4, strokeWidth: 2 }} 
                        activeDot={{ r: 6 }} 
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {inProgressCourses.length > 1 && (
              <div className="mb-12">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">In Progress</h2>
                <div className="grid grid-cols-1 gap-6">
                  {inProgressCourses.slice(1).map(({ course, progress }) => (
                    <div 
                      key={course.id}
                      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 flex flex-col md:flex-row gap-6 items-start md:items-center"
                    >
                      <div className={`p-4 rounded-xl ring-1 ${course.color} shrink-0`}>
                        {iconMap[course.icon]}
                      </div>
                      
                      <div className="flex-1">
                        <div className="flex items-center gap-3 mb-1">
                          <h3 className="text-lg font-bold text-gray-900 dark:text-white">{course.title}</h3>
                          <span className="inline-flex items-center rounded-full bg-blue-50 dark:bg-blue-900/30 px-2 py-1 text-xs font-medium text-blue-700 dark:text-blue-400 ring-1 ring-inset ring-blue-700/10 dark:ring-blue-400/20">
                            Enrolled {new Date(progress.enrolledDate).toLocaleDateString()}
                          </span>
                        </div>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mb-4">{course.description}</p>
                        
                        <div className="flex items-center gap-4">
                          <div className="flex-1 h-2.5 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                            <div 
                              className="h-full bg-blue-600 rounded-full transition-all duration-1000 ease-out" 
                              style={{ width: `${progress.progress}%` }}
                            ></div>
                          </div>
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300 w-12 text-right">
                            {progress.progress}%
                          </span>
                        </div>
                      </div>

                      <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto mt-4 md:mt-0 shrink-0">
                        <button 
                          onClick={() => onResumeCourse?.(course, Math.floor(course.modules.length * (progress.progress / 100)))}
                          className="flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors">
                          <PlayCircle className="h-5 w-5" />
                          Resume
                        </button>
                        {mockQuizzes.some(q => q.courseId === course.id) && (
                          <button 
                            onClick={() => {
                              const quiz = mockQuizzes.find(q => q.courseId === course.id);
                              if (quiz) setActiveQuizId(quiz.id);
                            }}
                            className="flex items-center justify-center gap-2 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 hover:bg-gray-55/50 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 px-6 py-2.5 rounded-xl font-medium transition-colors"
                          >
                            <HelpCircle className="h-5 w-5" />
                            Take Quiz
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {completedCourses.length > 0 && (
              <div>
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Completed Courses</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {completedCourses.map(({ course, progress }) => (
                    <div 
                      key={course.id}
                      className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-6 flex items-start gap-4"
                    >
                      <div className={`p-3 rounded-xl ring-1 ${course.color} shrink-0`}>
                        {iconMap[course.icon]}
                      </div>
                      <div>
                        <h3 className="font-bold text-gray-900 dark:text-white mb-1">{course.title}</h3>
                        <div className="flex items-center gap-2 text-sm text-green-600 dark:text-green-500 font-medium">
                          <CheckCircle2 className="h-4 w-4" />
                          Completed
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {enrolledCourses.length === 0 && (
              <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No courses yet</h3>
                <p className="text-gray-500 dark:text-gray-400 mb-6">Explore the catalog to find your first course.</p>
              </div>
            )}
          </div>

          {/* Resources Sidebar */}
          <div className="w-full lg:w-80 shrink-0">
            <div className="sticky top-0 space-y-6">
              <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-6">Module Resources</h2>
              
              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-55/50 dark:bg-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Downloadables</h3>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(inProgressCourses[0]?.course.resources || []).filter(r => r.type === 'pdf' || r.type === 'docx').map((resource, i) => (
                    <InteractiveChecklist key={i} resource={resource} />
                  ))}
                  {(inProgressCourses[0]?.course.resources || []).filter(r => r.type === 'pdf' || r.type === 'docx').length === 0 && (
                    <div className="p-4 text-sm text-gray-500 dark:text-gray-400">No downloadables available for this module.</div>
                  )}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden">
                <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-55/50 dark:bg-gray-800/50">
                  <h3 className="font-semibold text-gray-900 dark:text-white text-sm">External Links</h3>
                </div>
                <div className="divide-y divide-gray-100 dark:divide-gray-700">
                  {(inProgressCourses[0]?.course.resources || []).filter(r => r.type === 'link').map((resource, i) => (
                    <a key={i} href={resource.url} className="flex items-center gap-3 p-4 hover:bg-gray-55/50 dark:hover:bg-gray-700/50 transition-colors group">
                      <div className="flex-1">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300 group-hover:text-gray-900 dark:group-hover:text-white transition-colors block">{resource.title}</span>
                        <span className="text-xs text-gray-55/50 dark:text-gray-400 block mt-0.5">{resource.description}</span>
                      </div>
                    </a>
                  ))}
                  {(inProgressCourses[0]?.course.resources || []).filter(r => r.type === 'link').length === 0 && (
                    <div className="p-4 text-sm text-gray-500 dark:text-gray-400">No external links available for this module.</div>
                  )}
                </div>
              </div>
              
              <FAQAccordion />
            </div>
          </div>
        </div>
      )}
      <Toast 
        message={toastMessage} 
        isVisible={showToast} 
        onClose={() => setShowToast(false)} 
      />
      <AITutorChat 
        context={
          inProgressCourses[0] 
            ? `Student is studying course: ${inProgressCourses[0].course.title}. Up next module: ${inProgressCourses[0].course.modules[Math.floor(inProgressCourses[0].course.modules.length * (inProgressCourses[0].progress.progress / 100))]}. Description: ${inProgressCourses[0].course.description}`
            : "Student is currently viewing their My Learning dashboard."
        } 
      />
    </div>
  );
}
