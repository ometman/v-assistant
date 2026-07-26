export interface CourseResource {
  title: string;
  type: 'pdf' | 'docx' | 'link';
  url: string;
  description: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  modules: string[];
  moduleDescriptions?: string[];
  learningOutcomes?: string[];
  resources?: CourseResource[];
  duration: string;
  level: 'Beginner' | 'Intermediate' | 'Advanced';
  icon: string;
  color: string;
  comingSoon?: boolean;
}

export interface UserProgress {
  courseId: string;
  progress: number; // 0 to 100
  enrolledDate: string;
}

export interface QuizQuestion {
  id: string;
  text: string;
  options: string[];
  correctAnswerIndex: number;
}

export interface Review {
  id: string;
  courseId: string;
  moduleId: number;
  userId: string;
  userName: string;
  rating: number; // 1 to 5
  comment: string;
  date: string;
}

export interface Badge {
  id: string;
  title: string;
  description: string;
  icon: string;
  earnedDate?: string;
}

export interface Quiz {
  id: string;
  courseId: string;
  moduleId: number;
  title: string;
  questions: QuizQuestion[];
}
