import React, { useState } from 'react';
import { Course } from '../types';
import { courses } from '../data';
import { Cloud, Calendar, Users, PenTool, Search, MessageSquare, Target, Keyboard, ChevronRight, Clock, Star } from 'lucide-react';
import CourseDetails from './CourseDetails';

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

export default function CourseCatalog({ onStartLesson }: { onStartLesson?: (course: Course, initialModule?: number) => void }) {
  const [filter, setFilter] = useState<string>('All');
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);

  const filteredCourses = filter === 'All' 
    ? courses 
    : courses.filter(c => c.level === filter);

  if (selectedCourse) {
    return <CourseDetails course={selectedCourse} onBack={() => setSelectedCourse(null)} onStartLesson={onStartLesson} />;
  }

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-7xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">Explore Courses</h1>
          <p className="text-gray-500 dark:text-gray-400">Master the essential skills required for modern Administrative Assistance.</p>
        </div>

        {/* Filters */}
        <div className="flex gap-3 mb-8 overflow-x-auto pb-2">
          {['All', 'Beginner', 'Intermediate', 'Advanced'].map(level => (
            <button
              key={level}
              onClick={() => setFilter(level)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-colors ${
                filter === level 
                  ? 'bg-gray-900 dark:bg-white text-white dark:text-gray-900' 
                  : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 border border-gray-200 dark:border-gray-700 hover:bg-gray-50 dark:hover:bg-gray-700'
              }`}
            >
              {level}
            </button>
          ))}
        </div>

        {/* Grid */}
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {filteredCourses.map(course => (
            <div 
              key={course.id} 
              className={`group flex flex-col bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-all overflow-hidden ${course.comingSoon ? 'opacity-80' : ''}`}
            >
              <div className="p-6 flex-1 flex flex-col">
                <div className="flex justify-between items-start mb-4">
                  <div className={`p-3 rounded-xl ring-1 ${course.color}`}>
                    {iconMap[course.icon]}
                  </div>
                  <div className="flex gap-1.5 flex-wrap justify-end">
                    <span className="inline-flex items-center rounded-full bg-gray-50 dark:bg-gray-700 px-2 py-1 text-xs font-medium text-gray-600 dark:text-gray-300 ring-1 ring-inset ring-gray-500/10 dark:ring-gray-400/20">
                      {course.level}
                    </span>
                    {course.comingSoon && (
                      <span className="inline-flex items-center rounded-full bg-amber-50 dark:bg-amber-950/40 px-2.5 py-1 text-xs font-semibold text-amber-700 dark:text-amber-400 ring-1 ring-inset ring-amber-700/15 dark:ring-amber-400/20">
                        Coming Soon
                      </span>
                    )}
                  </div>
                </div>
                
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 leading-tight">
                  {course.title}
                </h3>
                <p className="text-sm text-gray-500 dark:text-gray-400 line-clamp-3 mb-4 flex-1">
                  {course.description}
                </p>

                <div className="flex items-center gap-4 mt-auto pt-4 border-t border-gray-50 dark:border-gray-700">
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                    <Clock className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                    {course.duration}
                  </div>
                  <div className="flex items-center gap-1.5 text-xs text-gray-500 dark:text-gray-400 font-medium">
                    <BookIcon className="h-4 w-4 text-gray-400 dark:text-gray-500" />
                    {course.modules.length} Modules
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 dark:bg-gray-800/50 px-6 py-4">
                {course.comingSoon ? (
                  <button 
                    disabled
                    className="w-full flex justify-center items-center text-sm font-bold text-gray-400 dark:text-gray-500 cursor-not-allowed py-0.5"
                  >
                    <span>Coming Soon</span>
                  </button>
                ) : (
                  <button 
                    onClick={() => setSelectedCourse(course)}
                    className="w-full flex justify-between items-center text-sm font-semibold text-blue-600 dark:text-blue-400 group-hover:text-blue-700 dark:group-hover:text-blue-300"
                  >
                    <span>View Details</span>
                    <ChevronRight className="h-4 w-4 transform group-hover:translate-x-1 transition-transform" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function BookIcon(props: React.ComponentProps<'svg'>) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
    </svg>
  );
}
