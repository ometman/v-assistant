import React, { useState, useEffect } from 'react';
import { ArrowLeft, CheckCircle, ChevronRight, PlayCircle, FileText, CheckCircle2, Download, ExternalLink, Search, Clock } from 'lucide-react';
import { Course } from '../types';
import AITutorChat from './AITutorChat';
import ReactMarkdown from 'react-markdown';
import ModuleForum from './ModuleForum';
import FocusTimer from './FocusTimer';
import ModuleNotes from './ModuleNotes';
import QuickCheckModal from './QuickCheckModal';
import InteractiveChecklist from './InteractiveChecklist';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface LessonViewerProps {
  course: Course;
  initialModule?: number;
  onClose: () => void;
}

export default function LessonViewer({ course, initialModule = 0, onClose }: LessonViewerProps) {
  const [activeModule, setActiveModule] = useState(initialModule);
  const [activeTab, setActiveTab] = useState<'lesson' | 'forum' | 'notes'>('lesson');
  const [searchQuery, setSearchQuery] = useState('');
  const [showQuickCheck, setShowQuickCheck] = useState(false);
  const [quickCheckCompleted, setQuickCheckCompleted] = useState<Record<number, boolean>>({});
  const [adaptiveLearning, setAdaptiveLearning] = useState(true);
  const [averageScore, setAverageScore] = useState(0);

  useEffect(() => {
    setShowQuickCheck(false);
  }, [activeModule]);

  useEffect(() => {
    const updateAdaptiveSettings = () => {
      const savedAdaptive = localStorage.getItem('adaptive_learning');
      if (savedAdaptive) setAdaptiveLearning(savedAdaptive === 'true');
      
      const scores = JSON.parse(localStorage.getItem('quiz_scores') || '[]');
      if (scores.length > 0) {
        setAverageScore(scores.reduce((a: number, b: number) => a + b, 0) / scores.length);
      }
    };
    
    updateAdaptiveSettings();
    window.addEventListener('adaptiveLearningChanged', updateAdaptiveSettings);
    return () => window.removeEventListener('adaptiveLearningChanged', updateAdaptiveSettings);
  }, []);

  const handleScroll = (e: React.UIEvent<HTMLDivElement>) => {
    if (activeTab !== 'lesson') return;
    const target = e.currentTarget;
    if (target.scrollHeight <= target.clientHeight * 1.5) return;
    
    const scrollPercentage = target.scrollTop / (target.scrollHeight - target.clientHeight);
    
    // Adaptive logic:
    // If average score > 80, delay quick check to 80% scroll (less frequent)
    // If average score < 50, show quick check at 30% scroll (more frequent)
    // Default is 50%
    let triggerPoint = 0.5;
    if (adaptiveLearning) {
      if (averageScore > 80) triggerPoint = 0.8;
      else if (averageScore < 50 && averageScore > 0) triggerPoint = 0.3;
    }
    
    if (scrollPercentage > triggerPoint && !quickCheckCompleted[activeModule] && !showQuickCheck) {
      setShowQuickCheck(true);
    }
  };

  const updateProgress = async (completedModuleIdx: number) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const docRef = doc(db, 'academy_userProgress', `${user.uid}_${course.id}`);
      const docSnap = await getDoc(docRef);
      let completedModules: number[] = [];
      let enrolledDate = new Date().toISOString();
      
      if (docSnap.exists()) {
        const data = docSnap.data();
        completedModules = data.completedModules || [];
        enrolledDate = data.enrolledDate || enrolledDate;
      }
      
      if (!completedModules.includes(completedModuleIdx)) {
        completedModules.push(completedModuleIdx);
      }
      
      const newProgress = Math.min(
        100,
        Math.floor((completedModules.length / course.modules.length) * 100)
      );

      await setDoc(docRef, {
        userId: user.uid,
        courseId: course.id,
        progress: newProgress,
        completedModules,
        enrolledDate,
        lastAccessed: new Date().toISOString()
      }, { merge: true });
    } catch (err) {
      console.error("Error updating progress in Firestore:", err);
    }
  };

  const getLessonMarkdown = () => {
    const moduleTitle = course.modules[activeModule];
    const moduleDescription = course.moduleDescriptions?.[activeModule] || 'Welcome to this module. Below is the lesson material.';
    
    return `
# ${moduleTitle}
 
${moduleDescription}

## Introduction

Welcome to this lesson! In this module, we will cover the foundational skills required to excel as an administrative assistant in the modern workplace.

### Key Concepts
* **Efficiency**: Finding the best ways to complete tasks.
* **Accuracy**: Ensuring data is correct.
* **Professionalism**: Maintaining a high standard of communication.

### Video Presentation

*(Video Placeholder)* 
A 10-minute video summarizing the key points of ${moduleTitle}.

## Step-by-Step Guide

1. **Understand the Goal**: Before starting any task, make sure you understand the desired outcome.
2. **Gather Resources**: Collect all the necessary tools and information.
3. **Execute**: Perform the task with attention to detail.
4. **Review**: Always review your work before submitting it.

### Best Practices

> "The key to productivity is not doing more things, but doing the right things."

Make sure to utilize the resources provided in this course to streamline your workflow.

## Summary

You have now learned the basics of ${moduleTitle}. Practice these skills daily to become proficient. Keep up the great work!
    `;
  };

  return (
    <div className="absolute inset-0 z-50 flex bg-white dark:bg-gray-900 overflow-hidden">
      {/* Sidebar */}
      <div className="w-80 border-r border-gray-200 dark:border-gray-800 bg-gray-50 dark:bg-gray-800/50 flex flex-col overflow-hidden">
        <div className="p-4 border-b border-gray-200 dark:border-gray-800 shrink-0">
          <button 
            onClick={onClose}
            className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-900 dark:hover:text-white transition-colors mb-4"
          >
            <ArrowLeft className="w-4 h-4" />
            Exit Course
          </button>
          <h2 className="font-bold text-gray-900 dark:text-white line-clamp-2 mb-4">{course.title}</h2>
          <div className="relative">
            <input
              type="text"
              placeholder="Search modules..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:text-white placeholder-gray-500"
            />
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          </div>
        </div>
        
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {course.modules.map((moduleTitle, idx) => {
            if (searchQuery && !moduleTitle.toLowerCase().includes(searchQuery.toLowerCase())) {
              return null;
            }
            return (
              <div key={idx} className="space-y-2">
                <div 
                  onClick={() => setActiveModule(idx)}
                  className={`flex items-start gap-3 p-3 rounded-xl cursor-pointer transition-colors ${
                    activeModule === idx 
                      ? 'bg-blue-100 dark:bg-blue-900/40 border border-blue-200 dark:border-blue-800/50' 
                      : 'hover:bg-gray-100 dark:hover:bg-gray-800 border border-transparent'
                  }`}
                >
                  <div className="mt-0.5 shrink-0">
                    {idx < activeModule ? (
                      <CheckCircle className="w-5 h-5 text-green-500" />
                    ) : activeModule === idx ? (
                      <PlayCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                    ) : (
                      <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600"></div>
                    )}
                  </div>
                  <div>
                    <h3 className={`font-medium text-sm ${activeModule === idx ? 'text-blue-900 dark:text-blue-300' : 'text-gray-700 dark:text-gray-300'}`}>
                      Module {idx + 1}: {moduleTitle}
                    </h3>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
        
        <FocusTimer />
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden bg-white dark:bg-gray-900 relative">
        <div className="flex-1 overflow-y-auto p-8 lg:p-12 pb-24" onScroll={handleScroll}>
          <div className="max-w-3xl mx-auto space-y-8">
            <div>
              <div className="flex items-center gap-3 text-sm text-gray-500 dark:text-gray-400 mb-3 font-medium">
                <span className="flex items-center gap-1.5">
                  <FileText className="w-4 h-4" />
                  Module {activeModule + 1} of {course.modules.length}
                </span>
                <span>•</span>
                <span className="flex items-center gap-1.5">
                  <Clock className="w-4 h-4" />
                  5 min read
                </span>
              </div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-6">
                {course.modules[activeModule]}
              </h1>
              <div className="flex border-b border-gray-200 dark:border-gray-800">
                <button
                  onClick={() => setActiveTab('lesson')}
                  className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'lesson' 
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  Lesson Content
                </button>
                <button
                  onClick={() => setActiveTab('forum')}
                  className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'forum' 
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  Community Forum
                </button>
                <button
                  onClick={() => setActiveTab('notes')}
                  className={`px-6 py-3 text-sm font-medium border-b-2 transition-colors ${
                    activeTab === 'notes' 
                      ? 'border-blue-600 text-blue-600 dark:text-blue-400' 
                      : 'border-transparent text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300'
                  }`}
                >
                  Personal Notes
                </button>
              </div>
            </div>
            
            {activeTab === 'lesson' ? (
              <>
                <div className="prose prose-lg prose-blue dark:prose-invert max-w-none">
                  <ReactMarkdown>{getLessonMarkdown()}</ReactMarkdown>
                  
                  {course.resources && course.resources.length > 0 && (
                    <div className="mt-8">
                      <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Module Resources</h3>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        {course.resources.map((resource, i) => {
                          if (resource.type === 'pdf' || resource.type === 'docx') {
                            return (
                              <div key={i} className="bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col">
                                <InteractiveChecklist resource={resource} />
                              </div>
                            );
                          }
                          
                          return (
                            <a 
                              key={i} 
                              href={resource.url} 
                              target="_blank" 
                              rel="noopener noreferrer"
                              className="flex items-center gap-3 p-4 rounded-xl border border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-all group h-full"
                            >
                              <div className="w-10 h-10 rounded-lg bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center text-blue-600 dark:text-blue-400 shrink-0">
                                <ExternalLink className="w-5 h-5" />
                              </div>
                              <div className="flex-1 min-w-0">
                                <h4 className="font-medium text-sm text-gray-900 dark:text-white truncate group-hover:text-blue-700 dark:group-hover:text-blue-300">
                                  {resource.title}
                                </h4>
                                <p className="text-xs text-gray-55/50 dark:text-gray-400 truncate">
                                  {resource.description}
                                </p>
                              </div>
                            </a>
                          );
                        })}
                      </div>
                    </div>
                  )}
                </div>

                <div className="pt-8 border-t border-gray-100 dark:border-gray-800 flex items-center justify-between">
                  <button 
                    onClick={() => setActiveModule(Math.max(0, activeModule - 1))}
                    disabled={activeModule === 0}
                    className="px-6 py-2.5 rounded-xl font-medium text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    Previous Module
                  </button>
                  
                  {activeModule < course.modules.length - 1 ? (
                    <button 
                      onClick={async () => {
                        await updateProgress(activeModule);
                        setActiveModule(activeModule + 1);
                      }}
                      className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
                    >
                      Next Module
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  ) : (
                    <button 
                      onClick={async () => {
                        await updateProgress(activeModule);
                        onClose();
                      }}
                      className="flex items-center gap-2 bg-green-600 hover:bg-green-700 text-white px-6 py-2.5 rounded-xl font-medium transition-colors shadow-sm"
                    >
                      <CheckCircle2 className="w-5 h-5" />
                      Complete Course
                    </button>
                  )}
                </div>
              </>
            ) : activeTab === 'forum' ? (
              <ModuleForum courseId={course.id} moduleIndex={activeModule} />
            ) : (
              <ModuleNotes courseId={course.id} moduleIndex={activeModule} />
            )}
          </div>
        </div>
        
        <QuickCheckModal 
          isOpen={showQuickCheck} 
          onClose={() => setShowQuickCheck(false)} 
          onComplete={() => {
            setQuickCheckCompleted(prev => ({ ...prev, [activeModule]: true }));
          }}
          moduleTitle={course.modules[activeModule]}
        />
        
        <AITutorChat context={`Student is studying course: ${course.title}. Current module: ${course.modules[activeModule]}. Description: ${course.moduleDescriptions?.[activeModule]}`} />
      </div>
    </div>
  );
}
