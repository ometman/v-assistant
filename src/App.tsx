import React, { useState, useEffect } from 'react';
import Header from './components/Header';
import Sidebar from './components/Sidebar';
import CourseCatalog from './components/CourseCatalog';
import MyLearning from './components/MyLearning';
import CertificatesView from './components/CertificatesView';
import LessonViewer from './components/LessonViewer';
import DashboardView from './components/DashboardView';
import { Course } from './types';
import { auth, signInWithGoogle } from './firebase';
import { signInAnonymously, onAuthStateChanged, User } from 'firebase/auth';
import { Loader2, AlertCircle, LogIn } from 'lucide-react';

export default function App() {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [activeLessonCourse, setActiveLessonCourse] = useState<{course: Course, initialModule: number} | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);
  const [authError, setAuthError] = useState<string | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (currentUser) => {
      if (!currentUser) {
        setLoading(true);
        try {
          await signInAnonymously(auth);
        } catch (error: any) {
          console.error("Error signing in anonymously:", error);
          setAuthError(error.message || "Anonymous auth is disabled.");
          setLoading(false);
        }
      } else {
        setUser(currentUser);
        setAuthError(null);
        setLoading(false);
      }
    });
    return () => unsubscribe();
  }, []);

  const renderView = () => {
    switch (activeTab) {
      case 'catalog':
        return <CourseCatalog onStartLesson={(course, initialModule) => setActiveLessonCourse({course, initialModule: initialModule || 0})} />;
      case 'learning':
        return <MyLearning onResumeCourse={(course, initialModule) => setActiveLessonCourse({course, initialModule: initialModule || 0})} />;
      case 'certificates':
        return <CertificatesView />;
      case 'dashboard':
        return <DashboardView 
                 onNavigateToLearning={() => setActiveTab('learning')}
                 onResumeCourse={(course, initialModule) => setActiveLessonCourse({course, initialModule})}
               />;
      default:
        return <CourseCatalog onStartLesson={(course, initialModule) => setActiveLessonCourse({course, initialModule: initialModule || 0})} />;
    }
  };

  if (loading) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white gap-4">
        <Loader2 className="w-10 h-10 animate-spin text-blue-600 dark:text-blue-400" />
        <p className="text-sm font-medium text-gray-500 dark:text-gray-400 animate-pulse">Initializing Academy Platform...</p>
      </div>
    );
  }

  if (authError && !user) {
    return (
      <div className="flex h-screen w-full flex-col items-center justify-center bg-gray-50 dark:bg-gray-900 text-gray-900 dark:text-white p-6">
        <div className="max-w-md w-full bg-white dark:bg-gray-800 p-8 rounded-2xl border border-gray-150 dark:border-gray-700 shadow-xl flex flex-col items-center text-center">
          <div className="w-16 h-16 rounded-full bg-amber-50 dark:bg-amber-950/30 text-amber-500 flex items-center justify-center mb-6">
            <AlertCircle className="w-10 h-10" />
          </div>
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Configuration Required</h2>
          <p className="text-sm text-gray-55/50 dark:text-gray-400 mb-6 leading-relaxed">
            Anonymous sign-in failed. Please verify that the <strong>Anonymous Authentication provider</strong> is enabled in your Firebase console under Authentication &gt; Sign-in method.
          </p>
          
          <div className="w-full space-y-4">
            <button 
              onClick={() => signInWithGoogle()}
              className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white font-bold py-3 px-6 rounded-xl transition-all shadow-sm"
            >
              <LogIn className="w-5 h-5" />
              Sign In with Google
            </button>
            
            <button 
              onClick={() => window.location.reload()}
              className="w-full text-xs text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 font-medium transition-colors"
            >
              Retry Connection
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen w-full flex-col overflow-hidden bg-white dark:bg-gray-900 text-gray-900 dark:text-white relative">
      <Header />
      <div className="flex flex-1 overflow-hidden">
        <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />
        <main className="flex-1 flex flex-col overflow-hidden relative">
          {renderView()}
        </main>
      </div>
      {activeLessonCourse && (
        <LessonViewer 
          course={activeLessonCourse.course} 
          initialModule={activeLessonCourse.initialModule}
          onClose={() => setActiveLessonCourse(null)} 
        />
      )}
    </div>
  );
}
