import React, { useState, useEffect } from 'react';
import { Course } from '../types';
import { ArrowLeft, Clock, BookOpen, CheckCircle2, PlayCircle, Cloud, Calendar, Users, PenTool, Search, MessageSquare, Target, Keyboard, ChevronDown, ChevronUp, Star, Loader2 } from 'lucide-react';
import ModuleReviews from './ModuleReviews';
import { mockReviews } from '../data';
import { auth, db } from '../firebase';
import { doc, onSnapshot, setDoc } from 'firebase/firestore';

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

interface CourseDetailsProps {
  course: Course;
  onBack: () => void;
  onStartLesson?: (course: Course, initialModule?: number) => void;
}

export default function CourseDetails({ course, onBack, onStartLesson }: CourseDetailsProps) {
  const [expandedModule, setExpandedModule] = useState<number | null>(null);
  const [courseProgress, setCourseProgress] = useState(0);
  const [isEnrolled, setIsEnrolled] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(true);

  useEffect(() => {
    const user = auth.currentUser;
    if (!user) return;

    const docRef = doc(db, 'academy_userProgress', `${user.uid}_${course.id}`);
    const unsubscribe = onSnapshot(docRef, (docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data();
        setCourseProgress(data.progress || 0);
        setIsEnrolled(true);
      } else {
        setCourseProgress(0);
        setIsEnrolled(false);
      }
      setLoadingProgress(false);
    }, (error) => {
      console.error("Error fetching course progress:", error);
      setLoadingProgress(false);
    });

    return () => unsubscribe();
  }, [course.id]);

  const toggleModule = (index: number) => {
    setExpandedModule(expandedModule === index ? null : index);
  };
  
  const isModuleCompleted = (index: number) => {
    const moduleProgressThreshold = ((index + 1) / course.modules.length) * 100;
    return courseProgress >= moduleProgressThreshold || courseProgress === 100;
  };

  const handleStartCourse = async () => {
    const user = auth.currentUser;
    if (!user) return;

    if (!isEnrolled) {
      try {
        const docRef = doc(db, 'academy_userProgress', `${user.uid}_${course.id}`);
        await setDoc(docRef, {
          userId: user.uid,
          courseId: course.id,
          progress: 0,
          enrolledDate: new Date().toISOString(),
          completedModules: [],
          lastAccessed: new Date().toISOString()
        });
      } catch (err) {
        console.error("Failed to enroll user:", err);
      }
    }

    if (onStartLesson) {
      onStartLesson(course, 0);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-5xl">
        <button 
          onClick={onBack}
          className="flex items-center gap-2 text-sm font-medium text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors mb-6"
        >
          <ArrowLeft className="w-4 h-4" />
          Back to Catalog
        </button>

        {/* Hero Section */}
        <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mb-8">
          <div className="p-8 lg:p-10 flex flex-col md:flex-row gap-8 items-start md:items-center">
            <div className={`p-6 rounded-2xl ring-1 shrink-0 ${course.color}`}>
              {React.cloneElement(iconMap[course.icon] as React.ReactElement, { className: 'w-16 h-16' })}
            </div>
            
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                <span className="inline-flex items-center rounded-full bg-gray-100 dark:bg-gray-700 px-2.5 py-1 text-xs font-medium text-gray-800 dark:text-gray-200">
                  {course.level}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 font-medium">
                  <Clock className="w-4 h-4" />
                  {course.duration}
                </span>
                <span className="flex items-center gap-1.5 text-sm text-gray-500 dark:text-gray-400 font-medium">
                  <BookOpen className="w-4 h-4" />
                  {course.modules.length} Modules
                </span>
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-4">{course.title}</h1>
              <p className="text-lg text-gray-600 dark:text-gray-300 max-w-3xl">
                {course.description}
              </p>
            </div>
            
            <div className="w-full md:w-auto flex flex-col gap-3 shrink-0">
              {loadingProgress ? (
                <div className="w-full md:w-auto flex justify-center py-3">
                  <Loader2 className="w-6 h-6 animate-spin text-blue-600" />
                </div>
              ) : (
                <button 
                  onClick={handleStartCourse}
                  className="w-full md:w-auto bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-xl font-bold transition-colors shadow-sm">
                  {isEnrolled ? (courseProgress === 100 ? 'Review Course' : 'Resume Course') : 'Start Course'}
                </button>
              )}
              <p className="text-xs text-center text-gray-500 dark:text-gray-400">Included in your Free Tier</p>
            </div>
          </div>
        </div>

        {/* Course Modules */}
        <div className="mb-8">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6">Course Modules</h2>
          <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden divide-y divide-gray-100 dark:divide-gray-700">
            {course.modules.map((moduleTitle, index) => {
              const moduleReviews = mockReviews.filter(r => r.courseId === course.id && r.moduleId === index);
              const avgRating = moduleReviews.length > 0 
                ? (moduleReviews.reduce((acc, r) => acc + r.rating, 0) / moduleReviews.length).toFixed(1)
                : null;
                
              return (
                <div key={index} className="flex flex-col">
                  <div 
                    onClick={() => toggleModule(index)}
                    className="p-6 hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors flex items-start gap-4 group cursor-pointer"
                  >
                    <div className="w-10 h-10 rounded-full bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 flex items-center justify-center font-bold text-sm shrink-0 border border-blue-100 dark:border-blue-800/50">
                      {index + 1}
                    </div>
                    <div className="flex-1 pt-1">
                      <div className="flex items-center gap-3 mb-1">
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                          {moduleTitle}
                        </h3>
                        {avgRating && (
                          <div className="flex items-center gap-1 text-sm font-medium text-yellow-600 dark:text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-0.5 rounded-full">
                            <Star className="w-3.5 h-3.5 fill-yellow-500 text-yellow-500" />
                            {avgRating}
                          </div>
                        )}
                      </div>
                      <p className="text-sm text-gray-500 dark:text-gray-400">
                        {course.moduleDescriptions?.[index] || 'Learn the essential concepts and best practices to master this topic. Includes video lessons, reading materials, and interactive quizzes.'}
                      </p>
                    </div>
                    <div className="pt-1 flex items-center gap-3">
                      <button 
                        onClick={(e) => { 
                          e.stopPropagation(); 
                          if (onStartLesson) onStartLesson(course, index);
                        }}
                        className="flex items-center gap-1.5 text-sm font-medium text-blue-600 dark:text-blue-400 opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <PlayCircle className="w-4 h-4" />
                        Start Lesson
                      </button>
                      {expandedModule === index ? (
                        <ChevronUp className="w-5 h-5 text-gray-400" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400" />
                      )}
                    </div>
                  </div>
                  {expandedModule === index && (
                    <div className="px-6 pb-6 pt-0 bg-gray-50/50 dark:bg-gray-800/50">
                      <ModuleReviews courseId={course.id} moduleId={index} isCompleted={isModuleCompleted(index)} />
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* What you will learn */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
          <div className="bg-white dark:bg-gray-800 p-6 md:p-8 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">What you'll learn</h3>
            <ul className="space-y-4">
              {(course.learningOutcomes || [
                'Master the core fundamentals of ' + course.title.split(' ')[0],
                'Apply industry best practices in real-world scenarios',
                'Improve efficiency and productivity in your daily tasks',
                'Gain a verifiable certificate upon completion'
              ]).map((item, i) => (
                <li key={i} className="flex items-start gap-3">
                  <CheckCircle2 className="w-5 h-5 text-green-500 shrink-0 mt-0.5" />
                  <span className="text-gray-600 dark:text-gray-300">{item}</span>
                </li>
              ))}
            </ul>
          </div>
          
          <div className="bg-gradient-to-br from-blue-900 to-indigo-900 p-6 md:p-8 rounded-2xl shadow-sm text-white flex flex-col justify-center relative overflow-hidden">
            <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl pointer-events-none"></div>
            <div className="absolute bottom-0 left-0 -ml-8 -mb-8 w-32 h-32 bg-blue-500/20 rounded-full blur-2xl pointer-events-none"></div>
            <h3 className="text-xl font-bold mb-4 relative z-10">Earn Your Certificate</h3>
            <p className="text-blue-100 mb-6 relative z-10">
              Complete all modules and pass the final assessment to earn a verifiable digital certificate for your portfolio.
            </p>
            <div className="flex items-center gap-4 relative z-10">
              <div className="w-12 h-12 bg-white/10 rounded-full flex items-center justify-center border border-white/20">
                <Target className="w-6 h-6 text-blue-200" />
              </div>
              <div>
                <div className="font-bold">Official Credential</div>
                <div className="text-sm text-blue-200">Share on LinkedIn</div>
              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}
