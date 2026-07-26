import React, { useState, useEffect } from 'react';
import { Target, Calendar, Clock, AlertCircle, CheckCircle2, ChevronRight, Edit2, BrainCircuit } from 'lucide-react';

export default function PersonalGoals() {
  const [isEditing, setIsEditing] = useState(false);
  const [pace, setPace] = useState('steady');
  const [targetDate, setTargetDate] = useState('2026-12-31');
  const [adaptiveLearning, setAdaptiveLearning] = useState(true);

  // Load from localStorage if available
  useEffect(() => {
    const savedPace = localStorage.getItem('study_pace');
    const savedDate = localStorage.getItem('study_target_date');
    const savedAdaptive = localStorage.getItem('adaptive_learning');
    
    if (savedPace) setPace(savedPace);
    if (savedDate) setTargetDate(savedDate);
    if (savedAdaptive) setAdaptiveLearning(savedAdaptive === 'true');
  }, []);

  const handleSave = () => {
    localStorage.setItem('study_pace', pace);
    localStorage.setItem('study_target_date', targetDate);
    localStorage.setItem('adaptive_learning', String(adaptiveLearning));
    
    window.dispatchEvent(new Event('adaptiveLearningChanged'));
    
    setIsEditing(false);
  };

  const getPaceDescription = () => {
    switch (pace) {
      case 'casual': return '2 hours/week';
      case 'steady': return '5 hours/week';
      case 'accelerated': return '10+ hours/week';
      default: return '5 hours/week';
    }
  };

  const getNudgeMessage = () => {
    const today = new Date('2026-07-16');
    const target = new Date(targetDate);
    const monthsLeft = (target.getTime() - today.getTime()) / (1000 * 60 * 60 * 24 * 30);
    
    if (monthsLeft < 1) {
      return {
        type: 'warning',
        text: "You're in the final stretch! Keep up the momentum.",
        icon: <AlertCircle className="w-5 h-5 text-yellow-600" />
      };
    } else if (pace === 'casual' && monthsLeft < 3) {
      return {
        type: 'warning',
        text: "With a casual pace, your deadline is approaching fast. Consider stepping up to Steady.",
        icon: <AlertCircle className="w-5 h-5 text-yellow-600" />
      };
    } else {
      return {
        type: 'success',
        text: "You're right on track to hit your graduation goal!",
        icon: <CheckCircle2 className="w-5 h-5 text-green-600" />
      };
    }
  };

  const nudge = getNudgeMessage();

  return (
    <div className="mb-12 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 p-6 shadow-sm">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/50 rounded-xl flex items-center justify-center text-blue-600 dark:text-blue-400">
            <Target className="w-5 h-5" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-gray-900 dark:text-white">Learning Preferences</h2>
            <p className="text-sm text-gray-500 dark:text-gray-400">Set your pace, goals, and learning style</p>
          </div>
        </div>
        {!isEditing && (
          <button 
            onClick={() => setIsEditing(true)}
            className="flex items-center gap-2 text-sm font-medium text-gray-500 hover:text-blue-600 transition-colors"
          >
            <Edit2 className="w-4 h-4" />
            Edit Preferences
          </button>
        )}
      </div>

      {isEditing ? (
        <div className="space-y-6 animate-in fade-in slide-in-from-top-2 duration-300">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-3">
              <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                Study Pace
              </label>
              <div className="grid grid-cols-1 gap-3">
                {[
                  { id: 'casual', title: 'Casual', desc: '2 hrs/week' },
                  { id: 'steady', title: 'Steady', desc: '5 hrs/week' },
                  { id: 'accelerated', title: 'Accelerated', desc: '10+ hrs/week' }
                ].map((option) => (
                  <button
                    key={option.id}
                    onClick={() => setPace(option.id)}
                    className={`flex items-center justify-between p-4 rounded-xl border-2 transition-all ${
                      pace === option.id 
                        ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300' 
                        : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
                    }`}
                  >
                    <span className="font-medium">{option.title}</span>
                    <span className="text-sm opacity-80 flex items-center gap-1">
                      <Clock className="w-4 h-4" />
                      {option.desc}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-6">
              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Target Graduation Date
                </label>
                <div className="relative">
                  <input
                    type="date"
                    value={targetDate}
                    min="2026-07-16"
                    onChange={(e) => setTargetDate(e.target.value)}
                    className="w-full bg-white dark:bg-gray-900 border-2 border-gray-200 dark:border-gray-700 rounded-xl px-4 py-4 text-gray-900 dark:text-white focus:outline-none focus:border-blue-600 focus:ring-1 focus:ring-blue-600 transition-all"
                  />
                </div>
              </div>

              <div className="space-y-3">
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300">
                  Adaptive Learning
                </label>
                <button
                  onClick={() => setAdaptiveLearning(!adaptiveLearning)}
                  className={`w-full flex items-start gap-4 p-4 rounded-xl border-2 transition-all text-left ${
                    adaptiveLearning 
                      ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 text-blue-900 dark:text-blue-100' 
                      : 'border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-gray-600 text-gray-700 dark:text-gray-300'
                  }`}
                >
                  <div className={`mt-0.5 shrink-0 ${adaptiveLearning ? 'text-blue-600 dark:text-blue-400' : 'text-gray-400'}`}>
                    <BrainCircuit className="w-5 h-5" />
                  </div>
                  <div>
                    <span className="font-medium block mb-1">Adaptive Learning Mode</span>
                    <span className="text-xs opacity-80 block">
                      Automatically adjusts Quick Check frequency and Quiz complexity based on your recent test performance.
                    </span>
                  </div>
                  <div className={`shrink-0 ml-auto w-10 h-6 rounded-full transition-colors relative ${adaptiveLearning ? 'bg-blue-600' : 'bg-gray-300 dark:bg-gray-600'}`}>
                    <div className={`absolute top-1 left-1 bg-white w-4 h-4 rounded-full transition-transform ${adaptiveLearning ? 'translate-x-4' : 'translate-x-0'}`} />
                  </div>
                </button>
              </div>
            </div>
          </div>
          
          <div className="flex justify-end pt-4 border-t border-gray-100 dark:border-gray-700">
            <button 
              onClick={handleSave}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-medium transition-colors"
            >
              Save Preferences
            </button>
          </div>
        </div>
      ) : (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow-sm text-blue-600 dark:text-blue-400 shrink-0">
                <Clock className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Current Pace</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white capitalize truncate">
                  {pace} <span className="text-sm font-normal text-gray-500 hidden xl:inline">({getPaceDescription()})</span>
                </p>
              </div>
            </div>

            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow-sm text-purple-600 dark:text-purple-400 shrink-0">
                <Calendar className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Graduation Date</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white truncate">
                  {new Date(targetDate).toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' })}
                </p>
              </div>
            </div>
            
            <div className="bg-gray-50 dark:bg-gray-800/50 rounded-xl p-5 flex items-center gap-4">
              <div className="w-12 h-12 bg-white dark:bg-gray-700 rounded-full flex items-center justify-center shadow-sm text-green-600 dark:text-green-400 shrink-0">
                <BrainCircuit className="w-6 h-6" />
              </div>
              <div>
                <p className="text-sm text-gray-500 dark:text-gray-400 font-medium">Adaptive Mode</p>
                <p className="text-lg font-bold text-gray-900 dark:text-white truncate">
                  {adaptiveLearning ? 'Enabled' : 'Disabled'}
                </p>
              </div>
            </div>
          </div>

          <div className={`rounded-xl p-4 flex items-start gap-3 border ${
            nudge.type === 'success' 
              ? 'bg-green-50 dark:bg-green-900/20 border-green-200 dark:border-green-800/50' 
              : 'bg-yellow-50 dark:bg-yellow-900/20 border-yellow-200 dark:border-yellow-800/50'
          }`}>
            <div className="shrink-0 mt-0.5">
              {nudge.icon}
            </div>
            <div>
              <h4 className={`font-semibold text-sm ${
                nudge.type === 'success' ? 'text-green-800 dark:text-green-300' : 'text-yellow-800 dark:text-yellow-300'
              }`}>
                Progress Nudge
              </h4>
              <p className={`text-sm mt-1 ${
                nudge.type === 'success' ? 'text-green-700 dark:text-green-400' : 'text-yellow-700 dark:text-yellow-400'
              }`}>
                {nudge.text}
              </p>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
