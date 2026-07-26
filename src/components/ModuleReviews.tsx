import React, { useState } from 'react';
import { Review } from '../types';
import { mockReviews } from '../data';
import { Star, MessageSquare, Send, User } from 'lucide-react';

interface ModuleReviewsProps {
  courseId: string;
  moduleId: number;
  isCompleted?: boolean;
}

export default function ModuleReviews({ courseId, moduleId, isCompleted = false }: ModuleReviewsProps) {
  const [reviews, setReviews] = useState<Review[]>(
    mockReviews.filter(r => r.courseId === courseId && r.moduleId === moduleId)
  );
  
  const [newRating, setNewRating] = useState(5);
  const [newComment, setNewComment] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const averageRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : '0.0';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim()) return;
    
    setIsSubmitting(true);
    
    // Mock submit delay
    setTimeout(() => {
      const review: Review = {
        id: `r-${Date.now()}`,
        courseId,
        moduleId,
        userId: 'currentUser',
        userName: 'You',
        rating: newRating,
        comment: newComment,
        date: new Date().toISOString().split('T')[0]
      };
      
      setReviews([review, ...reviews]);
      setNewComment('');
      setNewRating(5);
      setIsSubmitting(false);
    }, 500);
  };

  return (
    <div className="mt-6 border-t border-gray-100 dark:border-gray-700 pt-6">
      <div className="flex items-center gap-4 mb-6">
        <div className="flex items-center gap-1">
          <Star className="w-5 h-5 text-yellow-400 fill-yellow-400" />
          <span className="font-bold text-gray-900 dark:text-white text-lg">{averageRating}</span>
        </div>
        <span className="text-sm text-gray-500 dark:text-gray-400">
          ({reviews.length} {reviews.length === 1 ? 'review' : 'reviews'})
        </span>
      </div>

      {/* Write a review */}
      {isCompleted ? (
        <form onSubmit={handleSubmit} className="mb-8 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700">
          <h4 className="font-medium text-gray-900 dark:text-white mb-3 text-sm">Write a Review</h4>
          <div className="flex items-center gap-2 mb-3">
            {[1, 2, 3, 4, 5].map((star) => (
              <button
                key={star}
                type="button"
                onClick={() => setNewRating(star)}
                className="focus:outline-none"
              >
                <Star 
                  className={`w-5 h-5 ${
                    star <= newRating 
                      ? 'text-yellow-400 fill-yellow-400' 
                      : 'text-gray-300 dark:text-gray-600'
                  } transition-colors`} 
                />
              </button>
            ))}
          </div>
          <textarea
            value={newComment}
            onChange={(e) => setNewComment(e.target.value)}
            placeholder="Share your thoughts about this module..."
            className="w-full bg-white dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg p-3 text-sm text-gray-900 dark:text-white placeholder-gray-500 focus:ring-2 focus:ring-blue-500 focus:border-transparent outline-none resize-none h-24 mb-3"
          />
          <div className="flex justify-end">
            <button 
              type="submit" 
              disabled={isSubmitting || !newComment.trim()}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:opacity-50 text-white px-4 py-2 rounded-lg text-sm font-medium transition-colors"
            >
              {isSubmitting ? 'Submitting...' : 'Submit Review'}
              {!isSubmitting && <Send className="w-4 h-4" />}
            </button>
          </div>
        </form>
      ) : (
        <div className="mb-8 bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-200 dark:border-gray-700 text-center text-sm text-gray-500 dark:text-gray-400">
          Complete this module to write a review.
        </div>
      )}

      {/* Review List */}
      <div className="space-y-4">
        {reviews.map((review) => (
          <div key={review.id} className="pb-4 border-b border-gray-100 dark:border-gray-700 last:border-0 last:pb-0">
            <div className="flex items-start justify-between mb-2">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center shrink-0">
                  <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                </div>
                <div>
                  <div className="font-medium text-gray-900 dark:text-white text-sm">{review.userName}</div>
                  <div className="text-xs text-gray-500 dark:text-gray-400">{review.date}</div>
                </div>
              </div>
              <div className="flex items-center">
                {[...Array(5)].map((_, i) => (
                  <Star 
                    key={i} 
                    className={`w-3.5 h-3.5 ${
                      i < review.rating 
                        ? 'text-yellow-400 fill-yellow-400' 
                        : 'text-gray-300 dark:text-gray-700'
                    }`} 
                  />
                ))}
              </div>
            </div>
            <p className="text-sm text-gray-600 dark:text-gray-300 ml-10">
              {review.comment}
            </p>
          </div>
        ))}
        {reviews.length === 0 && (
          <div className="text-center py-6 text-gray-500 dark:text-gray-400 text-sm flex flex-col items-center">
            <MessageSquare className="w-8 h-8 mb-2 opacity-50" />
            No reviews yet. Be the first to share your feedback!
          </div>
        )}
      </div>
    </div>
  );
}
