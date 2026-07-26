import React, { useState } from 'react';
import { Quiz as QuizType } from '../types';
import { CheckCircle2, XCircle, ArrowRight, RotateCcw, BrainCircuit, Zap } from 'lucide-react';

interface QuizProps {
  quiz: QuizType;
  onComplete: (score: number) => void;
  onClose: () => void;
}

export default function Quiz({ quiz, onComplete, onClose }: QuizProps) {
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswers, setSelectedAnswers] = useState<Record<string, number>>({});
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [score, setScore] = useState(0);

  const currentQuestion = quiz.questions[currentQuestionIndex];
  const [adaptiveLearning, setAdaptiveLearning] = React.useState(true);
  const [averageScore, setAverageScore] = React.useState(0);
  
  React.useEffect(() => {
    const savedAdaptive = localStorage.getItem('adaptive_learning');
    if (savedAdaptive) setAdaptiveLearning(savedAdaptive === 'true');
    const scores = JSON.parse(localStorage.getItem('quiz_scores') || '[]');
    if (scores.length > 0) {
      setAverageScore(scores.reduce((a: number, b: number) => a + b, 0) / scores.length);
    }
  }, []);
  
  let complexity = 'Standard';
  let complexityColor = 'text-blue-600 bg-blue-100';
  
  if (adaptiveLearning) {
    if (averageScore > 80) {
      complexity = 'Advanced';
      complexityColor = 'text-purple-600 bg-purple-100';
    } else if (averageScore < 50 && averageScore > 0) {
      complexity = 'Foundational';
      complexityColor = 'text-green-600 bg-green-100';
    }
  }

  const handleSelectOption = (optionIndex: number) => {
    if (isSubmitted) return;
    setSelectedAnswers(prev => ({
      ...prev,
      [currentQuestion.id]: optionIndex
    }));
  };

  const handleNext = () => {
    if (currentQuestionIndex < quiz.questions.length - 1) {
      setCurrentQuestionIndex(prev => prev + 1);
    } else {
      let correct = 0;
      quiz.questions.forEach(q => {
        if (selectedAnswers[q.id] === q.correctAnswerIndex) {
          correct++;
        }
      });
      setScore(correct);
      setIsSubmitted(true);
      const finalScore = (correct / quiz.questions.length) * 100;
      const scores = JSON.parse(localStorage.getItem('quiz_scores') || '[]');
      scores.push(finalScore);
      localStorage.setItem('quiz_scores', JSON.stringify(scores));
      onComplete(finalScore);
    }
  };

  const handleRetry = () => {
    setCurrentQuestionIndex(0);
    setSelectedAnswers({});
    setIsSubmitted(false);
    setScore(0);
  };

  if (isSubmitted) {
    return (
      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-8 max-w-2xl mx-auto text-center mt-12">
        <div className="mx-auto w-16 h-16 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full flex items-center justify-center mb-6">
          <CheckCircle2 className="w-8 h-8" />
        </div>
        <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">Quiz Completed!</h2>
        <p className="text-gray-500 dark:text-gray-400 mb-8">You scored {score} out of {quiz.questions.length}</p>
        
        <div className="flex justify-center gap-4">
          <button 
            onClick={handleRetry}
            className="px-6 py-2.5 rounded-xl border border-gray-200 dark:border-gray-700 text-gray-700 dark:text-gray-300 font-medium hover:bg-gray-50 dark:hover:bg-gray-700 flex items-center gap-2 transition-colors"
          >
            <RotateCcw className="w-4 h-4" />
            Retry
          </button>
          <button 
            onClick={onClose}
            className="px-6 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white font-medium transition-colors"
          >
            Back to Learning
          </button>
        </div>
      </div>
    );
  }

  const isAnswered = selectedAnswers[currentQuestion.id] !== undefined;

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm p-8 max-w-2xl mx-auto mt-12">
      <div className="flex justify-between items-center mb-8">
        <div>
          <div className="flex items-center gap-3">
    <h2 className="text-xl font-bold text-gray-900 dark:text-white">{quiz.title}</h2>
    {adaptiveLearning && (
      <span className={`flex items-center gap-1 text-xs font-medium px-2 py-1 rounded-full ${complexityColor}`}>
        <BrainCircuit className="w-3 h-3" />
        {complexity}
      </span>
    )}
  </div>
          <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">Question {currentQuestionIndex + 1} of {quiz.questions.length}</p>
        </div>
        <button onClick={onClose} className="text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-400 transition-colors">
          <XCircle className="w-6 h-6" />
        </button>
      </div>

      <div className="mb-8">
        <h3 className="text-lg font-medium text-gray-900 dark:text-white mb-6">{currentQuestion.text}</h3>
        <div className="space-y-3">
          {currentQuestion.options.map((option, index) => {
            const isSelected = selectedAnswers[currentQuestion.id] === index;
            return (
              <button
                key={index}
                onClick={() => handleSelectOption(index)}
                className={`w-full text-left p-4 rounded-xl border transition-all ${
                  isSelected 
                    ? 'border-blue-600 bg-blue-50 dark:bg-blue-900/20 ring-1 ring-blue-600 text-blue-900 dark:text-blue-100' 
                    : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600 hover:bg-gray-50 dark:hover:bg-gray-700/50 text-gray-700 dark:text-gray-300'
                }`}
              >
                {option}
              </button>
            )
          })}
        </div>
      </div>

      <div className="flex justify-end">
        <button
          onClick={handleNext}
          disabled={!isAnswered}
          className="px-6 py-2.5 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2 transition-colors"
        >
          {currentQuestionIndex < quiz.questions.length - 1 ? 'Next Question' : 'Submit Quiz'}
          <ArrowRight className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
}
