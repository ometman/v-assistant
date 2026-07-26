import { Course, UserProgress, Quiz, Review, Badge } from './types';

export const mockUserProgress: UserProgress[] = [
  { courseId: '1', progress: 100, enrolledDate: '2026-06-15' },
  { courseId: '2', progress: 50, enrolledDate: '2026-07-01' },
  { courseId: '4', progress: 25, enrolledDate: '2026-07-10' }
];

export const mockReviews: Review[] = [
  {
    id: 'r1',
    courseId: '1',
    moduleId: 0,
    userId: 'u1',
    userName: 'Alice Smith',
    rating: 5,
    comment: 'Great introduction to Google Workspace! Very clear instructions.',
    date: '2026-07-10'
  },
  {
    id: 'r2',
    courseId: '1',
    moduleId: 0,
    userId: 'u2',
    userName: 'Bob Jones',
    rating: 4,
    comment: 'Good content, but I wish there were more hands-on exercises.',
    date: '2026-07-12'
  },
  {
    id: 'r3',
    courseId: '2',
    moduleId: 1,
    userId: 'u3',
    userName: 'Charlie Brown',
    rating: 5,
    comment: 'The Inbox Zero method completely changed my workflow. Highly recommended!',
    date: '2026-07-14'
  }
];

export const mockBadges: Badge[] = [
  {
    id: 'b1',
    title: 'Cloud Explorer',
    description: 'Completed your first module in Digital Productivity.',
    icon: 'Cloud',
    earnedDate: '2026-06-16'
  },
  {
    id: 'b2',
    title: 'Inbox Zero Pro',
    description: 'Mastered the Achieving Inbox Zero module.',
    icon: 'Mail',
    earnedDate: '2026-07-05'
  },
  {
    id: 'b3',
    title: 'AI Prompting Master',
    description: 'Completed the AI Productivity & Automation course.',
    icon: 'Terminal',
  }
];

export const mockQuizzes: Quiz[] = [
  {
    id: 'q1',
    courseId: '2',
    moduleId: 1,
    title: 'Achieving Inbox Zero - Module Quiz',
    questions: [
      {
        id: 'qq1',
        text: 'What is the primary goal of the Inbox Zero method?',
        options: [
          'To reply to every email immediately',
          'To keep the inbox empty or almost empty at all times',
          'To never receive any emails',
          'To organize emails into 100 different folders'
        ],
        correctAnswerIndex: 1
      },
      {
        id: 'qq2',
        text: 'Which of the following is a recommended action for an email that takes less than 2 minutes to process?',
        options: [
          'Delegate it',
          'Defer it',
          'Do it immediately',
          'Delete it'
        ],
        correctAnswerIndex: 2
      }
    ]
  },
  {
    id: 'q2',
    courseId: '4',
    moduleId: 0,
    title: 'Expense Tracking & Reporting - Module Quiz',
    questions: [
      {
        id: 'qq3',
        text: 'What is the most important practice when tracking business expenses?',
        options: [
          'Waiting until the end of the year to log them',
          'Keeping a personal and business expenses mixed',
          'Organizing and categorizing receipts systematically',
          'Deleting digital copies to save space'
        ],
        correctAnswerIndex: 2
      }
    ]
  }
];

export const courses: Course[] = [
  {
    id: '1',
    title: 'Digital Productivity & Cloud Tools',
    description: 'Master data management and real-time collaboration using modern cloud platforms.',
    modules: ['Google Workspace Mastery', 'Microsoft Office 365 Fundamentals', 'Secure Cloud Storage Organization'],
    moduleDescriptions: [
      'Deep dive into Google Forms, Docs, Slides, and Sheets for business collaboration.',
      'Learn to professionally use Word, Excel, and PowerPoint in a corporate setting.',
      'Best practices for organizing and securing shared files on Google Drive and Dropbox.'
    ],
    learningOutcomes: [
      'Navigate and utilize Google Workspace apps effectively',
      'Create, format, and share professional documents using Microsoft Office 365',
      'Organize and secure shared team files on cloud storage platforms',
      'Collaborate in real-time with remote teams'
    ],
    resources: [
      { title: 'Google Workspace Shortcuts', type: 'pdf', url: '#', description: 'Essential keyboard shortcuts' },
      { title: 'Excel Formulas Cheat Sheet', type: 'pdf', url: '#', description: 'Most used formulas for assistants' },
      { title: 'Cloud Security Guide', type: 'link', url: '#', description: 'Best practices for file sharing' }
    ],
    duration: '1 week FT / 2 weeks PT',
    level: 'Beginner',
    icon: 'Cloud',
    color: 'bg-blue-50 text-blue-700 ring-blue-200'
  },
  {
    id: '2',
    title: 'Executive Calendar & Inbox Management',
    description: 'Handle the core daily workload of remote assistants, from complex scheduling to inbox organization.',
    modules: ['Advanced Scheduling & Time Zones', 'Achieving Inbox Zero', 'Travel Coordination & Itineraries'],
    moduleDescriptions: [
      'Master Google Calendar and Calendly to coordinate meetings across time zones effortlessly.',
      'Learn to filter spam, archive effectively, and set up labels and rules for Inbox Zero.',
      'Research flights, book accommodations, and create detailed travel itineraries for executives.'
    ],
    learningOutcomes: [
      'Coordinate complex meetings across multiple time zones',
      'Implement the Inbox Zero methodology to manage high-volume emails',
      'Set up automated email rules, labels, and templates',
      'Create comprehensive travel itineraries and coordinate bookings'
    ],
    resources: [
      { title: 'Inbox Zero Cheat Sheet', type: 'pdf', url: '#', description: 'Quick reference guide PDF' },
      { title: 'Email Templates', type: 'docx', url: '#', description: 'Common response templates DOCX' },
      { title: 'Official Gmail Shortcuts', type: 'link', url: '#', description: 'External link to Google documentation' },
      { title: 'Outlook Organization Tips', type: 'link', url: '#', description: 'External guide for Microsoft users' }
    ],
    duration: '1 week FT / 2 weeks PT',
    level: 'Intermediate',
    icon: 'Calendar',
    color: 'bg-green-50 text-green-700 ring-green-200',
    comingSoon: true
  },
  {
    id: '3',
    title: 'Business Communication & Professional Etiquette',
    description: 'Develop clear, precise, and professional communication skills for a remote environment.',
    modules: ['Professional Writing Fundamentals', 'Meeting Administration & Minutes', 'Client Onboarding Processes'],
    moduleDescriptions: [
      'Learn to draft professional emails, formal letters, and clear business memos.',
      'Set up Zoom/Teams links, create agendas, and take accurate meeting minutes.',
      'Create intake forms and professionally welcome new stakeholders to the business.'
    ],
    learningOutcomes: [
      'Draft clear, concise, and professional business correspondence',
      'Set up virtual meetings and prepare effective agendas',
      'Take accurate meeting minutes and distribute actionable summaries',
      'Streamline client onboarding with forms and welcome packages'
    ],
    resources: [
      { title: 'Meeting Minutes Template', type: 'docx', url: '#', description: 'Standardized meeting minutes format' },
      { title: 'Business Email Etiquette', type: 'pdf', url: '#', description: 'Do\'s and don\'ts of professional writing' },
      { title: 'Zoom Hosting Guide', type: 'link', url: '#', description: 'Advanced features for meeting hosts' }
    ],
    duration: '1 week FT / 2 weeks PT',
    level: 'Intermediate',
    icon: 'MessageSquare',
    color: 'bg-purple-50 text-purple-700 ring-purple-200',
    comingSoon: true
  },
  {
    id: '4',
    title: 'Basic Financial Administration',
    description: 'Manage light, day-to-day business finances with confidence.',
    modules: ['Expense Tracking & Reporting', 'Invoicing and Billing Systems'],
    moduleDescriptions: [
      'Learn to organize receipts and create basic Excel expense reports for day-to-day finances.',
      'Master the creation and sending of invoices using tools like QuickBooks or Wave.'
    ],
    learningOutcomes: [
      'Organize business receipts and categorize day-to-day expenses',
      'Create professional expense reports using spreadsheets',
      'Generate and send invoices using popular billing tools',
      'Manage light accounts receivable and follow-ups'
    ],
    resources: [
      { title: 'Expense Report Template', type: 'docx', url: '#', description: 'Excel-ready expense tracker' },
      { title: 'Invoice Template', type: 'docx', url: '#', description: 'Professional blank invoice' },
      { title: 'Bookkeeping Basics', type: 'link', url: '#', description: 'QuickBooks intro guide' }
    ],
    duration: '1 week FT / 2 weeks PT',
    level: 'Beginner',
    icon: 'Target',
    color: 'bg-teal-50 text-teal-700 ring-teal-200',
    comingSoon: true
  },
  {
    id: '5',
    title: 'AI Productivity & Automation',
    description: 'Leverage Artificial Intelligence to speed up workflows and stay competitive as a remote assistant.',
    modules: ['AI Prompting and Content Drafting', 'AI Note-taking and Meeting Automation'],
    moduleDescriptions: [
      'Master ChatGPT and Claude for drafting copy, researching, and brainstorming.',
      'Set up automated meeting tools like Fathom or Fireflies to streamline note-taking.'
    ],
    learningOutcomes: [
      'Write highly effective AI prompts to get precise and useful outputs',
      'Draft copy, brainstorm, and conduct research using AI tools',
      'Set up and configure automated meeting assistants',
      'Drastically reduce time spent on repetitive tasks via automation'
    ],
    resources: [
      { title: 'ChatGPT Prompt Library', type: 'pdf', url: '#', description: '50+ prompts for assistants' },
      { title: 'AI Tools Directory', type: 'link', url: '#', description: 'Updated list of useful AI apps' }
    ],
    duration: '1 week FT / 2 weeks PT',
    level: 'Advanced',
    icon: 'Search',
    color: 'bg-indigo-50 text-indigo-700 ring-indigo-200'
  },
  {
    id: '6',
    title: 'Freelancing & Career Readiness',
    description: 'Bridge the gap between learning and getting paid with effective career strategies.',
    modules: ['Building a Compelling Profile', 'Job Hunting and Proposal Writing'],
    moduleDescriptions: [
      'Create an optimized LinkedIn profile and standout Upwork/Fiverr portfolios.',
      'Learn to write winning proposals, price your services, and succeed in interviews.'
    ],
    learningOutcomes: [
      'Create an optimized LinkedIn profile that attracts remote clients',
      'Build a standout portfolio on freelance platforms',
      'Write winning proposals that highlight your unique value',
      'Price your services competitively and ace client interviews'
    ],
    resources: [
      { title: 'Winning Proposal Template', type: 'docx', url: '#', description: 'Upwork proposal template' },
      { title: 'Interview Prep Guide', type: 'pdf', url: '#', description: 'Common client questions' },
      { title: 'Pricing Calculator', type: 'link', url: '#', description: 'Determine your hourly rate' }
    ],
    duration: '1 week FT / 2 weeks PT',
    level: 'Beginner',
    icon: 'Users',
    color: 'bg-pink-50 text-pink-700 ring-pink-200',
    comingSoon: true
  }
];
