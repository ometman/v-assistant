import React, { useState, useEffect } from 'react';
import { Play, Pause, RotateCcw, Clock } from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, setDoc, increment } from 'firebase/firestore';

export default function FocusTimer() {
  const [timeLeft, setTimeLeft] = useState(25 * 60);
  const [isActive, setIsActive] = useState(false);
  const [sessionCount, setSessionCount] = useState(0);

  useEffect(() => {
    let interval: NodeJS.Timeout | null = null;
    if (isActive && timeLeft > 0) {
      interval = setInterval(() => {
        setTimeLeft(time => time - 1);
      }, 1000);
    } else if (timeLeft === 0) {
      // Completed a session
      setIsActive(false);
      setSessionCount(c => c + 1);
      
      // Save study session to Firestore
      const saveStudySession = async () => {
        const user = auth.currentUser;
        if (!user) return;

        try {
          const todayDate = new Date().toISOString().split('T')[0]; // YYYY-MM-DD
          const dayName = new Date().toLocaleDateString('en-US', { weekday: 'short' }); // Mon, Tue...
          const docRef = doc(db, 'academy_studySessions', `${user.uid}_${todayDate}`);
          
          await setDoc(docRef, {
            userId: user.uid,
            date: todayDate,
            dayName: dayName,
            minutes: increment(25),
            timestamp: new Date().toISOString()
          }, { merge: true });
          
          // Also dispatch local event for compatibility
          window.dispatchEvent(new Event('studyDataUpdated'));
        } catch (e) {
          console.error("Error updating study session in Firestore:", e);
        }
      };

      saveStudySession();
      alert('Focus session completed! 25 minutes added to your progress.');
      setTimeLeft(25 * 60);
    }
    
    return () => {
      if (interval) clearInterval(interval);
    };
  }, [isActive, timeLeft]);

  const toggleTimer = () => setIsActive(!isActive);
  const resetTimer = () => {
    setIsActive(false);
    setTimeLeft(25 * 60);
  };

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;

  return (
    <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-800 p-4 shrink-0 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.05)]">
      <div className="flex items-center justify-between mb-3">
        <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 font-medium text-sm">
          <Clock className="w-4 h-4" />
          Focus Timer
        </div>
        {sessionCount > 0 && (
          <span className="text-xs font-bold text-green-600 bg-green-100 dark:bg-green-900/30 dark:text-green-400 px-2 py-0.5 rounded-full">
            {sessionCount} completed
          </span>
        )}
      </div>
      
      <div className="flex items-center justify-between">
        <div className="text-3xl font-mono font-bold text-gray-900 dark:text-white tracking-wider">
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
        
        <div className="flex items-center gap-2">
          <button
            onClick={toggleTimer}
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors shadow-sm ${
              isActive 
                ? 'bg-amber-100 text-amber-700 hover:bg-amber-200 dark:bg-amber-900/30 dark:text-amber-400' 
                : 'bg-indigo-600 text-white hover:bg-indigo-700'
            }`}
          >
            {isActive ? <Pause className="w-5 h-5 fill-current" /> : <Play className="w-5 h-5 fill-current ml-0.5" />}
          </button>
          
          <button
            onClick={resetTimer}
            className="w-10 h-10 rounded-full text-gray-500 hover:text-gray-700 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 dark:text-gray-400 transition-colors flex items-center justify-center"
            title="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
}
