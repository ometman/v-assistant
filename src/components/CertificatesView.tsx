import React, { useRef, useState } from 'react';
import { Course } from '../types';
import { courses, mockUserProgress, mockBadges } from '../data';
import { Download, Award, X, Cloud, Mail, Terminal, Trophy, Share2, Linkedin, Twitter, Check, Link as LinkIcon } from 'lucide-react';

const iconMap: Record<string, React.ReactNode> = {
  Cloud: <Cloud className="w-8 h-8" />,
  Mail: <Mail className="w-8 h-8" />,
  Terminal: <Terminal className="w-8 h-8" />
};
import html2canvas from 'html2canvas';
import jsPDF from 'jspdf';

export default function CertificatesView() {
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const certificateRef = useRef<HTMLDivElement>(null);
  const [isDownloading, setIsDownloading] = useState(false);
  const [showShareMenu, setShowShareMenu] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);

  const completedCourses = mockUserProgress
    .filter(p => p.progress === 100)
    .map(p => {
      const course = courses.find(c => c.id === p.courseId);
      return { course, completedDate: new Date(p.enrolledDate) }; // using enrolled as complete for mock
    })
    .filter(item => item.course !== undefined) as { course: Course; completedDate: Date }[];

  const handleShare = (platform: string) => {
    const url = encodeURIComponent(window.location.origin);
    const text = encodeURIComponent(`I just earned my certificate in ${selectedCourse?.title} at Admin Academy!`);
    
    if (platform === 'linkedin') {
      window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${url}`, '_blank');
    } else if (platform === 'twitter') {
      window.open(`https://twitter.com/intent/tweet?url=${url}&text=${text}`, '_blank');
    }
    setShowShareMenu(false);
  };
  
  const handleCopyLink = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleDownloadPDF = async () => {
    if (!certificateRef.current || !selectedCourse) return;
    
    try {
      setIsDownloading(true);
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2, // Higher resolution
        useCORS: true,
        logging: false
      });
      
      const imgData = canvas.toDataURL('image/jpeg', 1.0);
      
      // A4 landscape dimensions in mm
      const pdf = new jsPDF('l', 'mm', 'a4');
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = pdf.internal.pageSize.getHeight();
      
      // Calculate aspect ratio to fit the page
      const imgWidth = canvas.width;
      const imgHeight = canvas.height;
      const ratio = Math.min(pdfWidth / imgWidth, pdfHeight / imgHeight);
      
      const finalWidth = imgWidth * ratio;
      const finalHeight = imgHeight * ratio;
      const x = (pdfWidth - finalWidth) / 2;
      const y = (pdfHeight - finalHeight) / 2;
      
      pdf.addImage(imgData, 'JPEG', x, y, finalWidth, finalHeight);
      pdf.save(`Certificate-${selectedCourse.title.replace(/\s+/g, '-')}.pdf`);
    } catch (err) {
      console.error('Failed to generate PDF', err);
    } finally {
      setIsDownloading(false);
    }
  };

  return (
    <div className="flex-1 overflow-y-auto p-6 lg:p-8 bg-gray-50 dark:bg-gray-900">
      <div className="mx-auto max-w-5xl">
        <div className="mb-8">
          <h1 className="text-3xl font-bold tracking-tight text-gray-900 dark:text-white mb-2">My Profile</h1>
          <p className="text-gray-500 dark:text-gray-400">View your achievements, skill badges, and certificates.</p>
        </div>

        {/* Skill Badges Section */}
        <div className="mb-12">
          <div className="flex items-center gap-3 mb-6">
            <Trophy className="w-6 h-6 text-yellow-500" />
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Skill Badges</h2>
          </div>
          
          {mockBadges.length === 0 ? (
            <div className="text-center py-10 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <Trophy className="w-12 h-12 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
              <p className="text-gray-500 dark:text-gray-400">Complete modules and milestones to earn badges.</p>
            </div>
          ) : (
            <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-4">
              {mockBadges.map((badge) => {
                const isEarned = !!badge.earnedDate;
                return (
                  <div 
                    key={badge.id}
                    className={`flex flex-col items-center text-center p-6 rounded-2xl border ${
                      isEarned 
                        ? 'bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700 shadow-sm' 
                        : 'bg-gray-50 dark:bg-gray-800/50 border-gray-100 dark:border-gray-800 opacity-60 grayscale'
                    }`}
                  >
                    <div className={`w-16 h-16 rounded-full flex items-center justify-center mb-4 shadow-inner ${
                      isEarned ? 'bg-gradient-to-br from-yellow-100 to-yellow-200 text-yellow-700 dark:from-yellow-900/40 dark:to-yellow-800/40 dark:text-yellow-500' : 'bg-gray-200 text-gray-400 dark:bg-gray-700'
                    }`}>
                      {iconMap[badge.icon] || <Trophy className="w-8 h-8" />}
                    </div>
                    <h3 className="font-bold text-gray-900 dark:text-white text-sm mb-1">{badge.title}</h3>
                    <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{badge.description}</p>
                    {isEarned && (
                      <span className="text-[10px] font-medium text-yellow-600 dark:text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20 px-2 py-0.5 rounded-full mt-auto">
                        Earned {new Date(badge.earnedDate!).toLocaleDateString()}
                      </span>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Certificates Section */}
        <div className="mb-6 flex items-center gap-3">
          <Award className="w-6 h-6 text-blue-500" />
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white">Certificates</h2>
        </div>

        {completedCourses.length === 0 ? (
          <div className="text-center py-20 bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
            <Award className="w-16 h-16 text-gray-300 dark:text-gray-600 mx-auto mb-4" />
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">No certificates yet</h3>
            <p className="text-gray-500 dark:text-gray-400">Complete courses to earn certificates.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {completedCourses.map(({ course, completedDate }) => (
              <div 
                key={course.id}
                className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-200 dark:border-gray-700 shadow-sm overflow-hidden hover:shadow-md transition-shadow group cursor-pointer"
                onClick={() => setSelectedCourse(course)}
              >
                <div className="bg-gradient-to-br from-blue-600 to-indigo-700 h-32 p-6 flex flex-col justify-end relative overflow-hidden">
                  <div className="absolute top-0 right-0 -mr-8 -mt-8 w-32 h-32 bg-white/10 rounded-full blur-2xl"></div>
                  <Award className="w-8 h-8 text-white/80 mb-2" />
                  <h3 className="text-white font-bold truncate">{course.title}</h3>
                </div>
                <div className="p-4 flex justify-between items-center">
                  <div className="text-sm text-gray-500 dark:text-gray-400">
                    Issued: {completedDate.toLocaleDateString()}
                  </div>
                  <button className="text-blue-600 dark:text-blue-400 font-medium text-sm hover:text-blue-700 dark:hover:text-blue-300 flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                    View
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Certificate Modal */}
      {selectedCourse && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-gray-900/60 backdrop-blur-sm">
          <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-4xl overflow-hidden flex flex-col max-h-[90vh]">
            <div className="p-4 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center bg-gray-50 dark:bg-gray-900">
              <h3 className="font-bold text-gray-900 dark:text-white">Certificate of Completion</h3>
              <div className="flex gap-2">
                                <div className="relative">
                  <button 
                    onClick={() => setShowShareMenu(!showShareMenu)}
                    className="flex items-center gap-2 bg-gray-100 hover:bg-gray-200 dark:bg-gray-700 dark:hover:bg-gray-600 text-gray-700 dark:text-gray-200 px-4 py-2 rounded-lg font-medium transition-colors"
                  >
                    <Share2 className="w-4 h-4" />
                    Share
                  </button>
                  
                  {showShareMenu && (
                    <div className="absolute right-0 top-full mt-2 w-48 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-100 dark:border-gray-700 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-200">
                      <button 
                        onClick={() => handleShare('linkedin')}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <Linkedin className="w-4 h-4 text-[#0A66C2]" />
                        Share to LinkedIn
                      </button>
                      <button 
                        onClick={() => handleShare('twitter')}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        <Twitter className="w-4 h-4 text-[#1DA1F2]" />
                        Share to Twitter
                      </button>
                      <div className="h-px bg-gray-100 dark:bg-gray-700 my-1"></div>
                      <button 
                        onClick={handleCopyLink}
                        className="w-full flex items-center gap-3 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                      >
                        {copiedLink ? <Check className="w-4 h-4 text-green-500" /> : <LinkIcon className="w-4 h-4 text-gray-500" />}
                        {copiedLink ? 'Copied!' : 'Copy Link'}
                      </button>
                    </div>
                  )}
                </div>\n                <button 
                  onClick={handleDownloadPDF}
                  disabled={isDownloading}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg font-medium transition-colors disabled:opacity-50"
                >
                  <Download className="w-4 h-4" />
                  {isDownloading ? 'Generating...' : 'Download PDF'}
                </button>
                <button 
                  onClick={() => setSelectedCourse(null)}
                  className="p-2 text-gray-500 hover:bg-gray-200 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>
            
            <div className="p-8 overflow-y-auto bg-gray-200 dark:bg-gray-950 flex justify-center items-start">
              {/* The Certificate Element */}
              <div 
                ref={certificateRef}
                className="bg-white w-[800px] h-[565px] p-12 relative shadow-sm border border-gray-100 flex flex-col items-center justify-center text-center overflow-hidden shrink-0"
                style={{ 
                  backgroundImage: `url("data:image/svg+xml,%3Csvg width='100%25' height='100%25' xmlns='http://www.w3.org/2000/svg'%3E%3Cdefs%3E%3Cpattern id='p' width='100' height='100' patternUnits='userSpaceOnUse'%3E%3Cpath d='M0 100l100-100M-25 25l50-50M75 125l50-50' stroke='%23f1f5f9' stroke-width='1' fill='none'/%3E%3C/pattern%3E%3C/defs%3E%3Crect width='100%25' height='100%25' fill='url(%23p)'/%3E%3C/svg%3E")` 
                }}
              >
                {/* Decorative borders */}
                <div className="absolute inset-4 border-2 border-blue-900/10 rounded-sm pointer-events-none"></div>
                <div className="absolute inset-5 border border-blue-900/5 rounded-sm pointer-events-none"></div>
                
                {/* Corner Accents */}
                <div className="absolute top-8 left-8 w-16 h-16 border-t-4 border-l-4 border-blue-800"></div>
                <div className="absolute top-8 right-8 w-16 h-16 border-t-4 border-r-4 border-blue-800"></div>
                <div className="absolute bottom-8 left-8 w-16 h-16 border-b-4 border-l-4 border-blue-800"></div>
                <div className="absolute bottom-8 right-8 w-16 h-16 border-b-4 border-r-4 border-blue-800"></div>

                <div className="z-10 relative">
                  <div className="w-16 h-16 mx-auto bg-blue-600 rounded-full flex items-center justify-center mb-6 shadow-md">
                    <Award className="w-8 h-8 text-white" />
                  </div>
                  
                  <h1 className="text-4xl font-serif text-gray-900 uppercase tracking-widest mb-2">Certificate</h1>
                  <h2 className="text-xl text-blue-700 tracking-widest uppercase mb-12">of Completion</h2>
                  
                  <p className="text-gray-500 italic mb-4">This is to certify that</p>
                  <h3 className="text-5xl font-serif text-gray-900 border-b border-gray-300 pb-2 mb-8 px-12 inline-block">
                    Learner Name
                  </h3>
                  
                  <p className="text-gray-500 mb-2">has successfully completed the course</p>
                  <h4 className="text-2xl font-bold text-gray-900 mb-12 max-w-lg mx-auto">
                    {selectedCourse.title}
                  </h4>
                  
                  <div className="flex justify-between w-full max-w-lg mx-auto mt-4 pt-8 border-t border-gray-200">
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-800 border-b border-gray-300 px-4 pb-1">
                        {new Date().toLocaleDateString()}
                      </p>
                      <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Date</p>
                    </div>
                    <div className="text-center">
                      <p className="text-lg font-bold text-gray-800 border-b border-gray-300 px-4 pb-1 italic font-serif">
                        Admin Academy
                      </p>
                      <p className="text-xs text-gray-500 mt-1 uppercase tracking-wider">Instructor</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
