import React, { useState } from 'react';
import { CheckCircle, XCircle, AlertCircle } from 'lucide-react';

interface QuickCheckModalProps {
  isOpen: boolean;
  onClose: () => void;
  onComplete: () => void;
  moduleTitle: string;
}

export default function QuickCheckModal({ isOpen, onClose, onComplete, moduleTitle }: QuickCheckModalProps) {
  const [selectedAnswer, setSelectedAnswer] = useState<number | null>(null);
  const [isSubmitted, setIsSubmitted] = useState(false);

  // Mock question based on module title (or generic)
  const question = {
    text: `Based on what you've read so far in "${moduleTitle}", which of the following is most accurate?`,
    options: [
      "Efficiency and accuracy must be balanced for optimal results.",
      "Speed is always more important than accuracy.",
      "Professionalism only matters during formal meetings.",
      "Resources should only be gathered after starting a task."
    ],
    correctAnswerIndex: 0,
    explanation: "Balancing efficiency (speed) and accuracy is key to performing tasks effectively without making errors."
  };

  if (!isOpen) return null;

  const handleSubmit = () => {
    if (selectedAnswer === null) return;
    setIsSubmitted(true);
  };

  const handleContinue = () => {
    onComplete();
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[100] flex items-center justify-center p-4 bg-gray-900/50 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-xl w-full max-w-lg overflow-hidden animate-in zoom-in-95 duration-200">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 bg-blue-50 dark:bg-blue-900/20">
          <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
            <AlertCircle className="w-5 h-5" />
            <h3 className="font-bold">Quick Knowledge Check</h3>
          </div>
          <p className="text-gray-700 dark:text-gray-300 text-sm">
            Let's see how well you're absorbing the material.
          </p>
        </div>

        <div className="p-6">
          <p className="font-medium text-gray-900 dark:text-white mb-6 text-lg">
            {question.text}
          </p>

          <div className="space-y-3">
            {question.options.map((option, idx) => {
              const isSelected = selectedAnswer === idx;
              const isCorrect = idx === question.correctAnswerIndex;
              
              let buttonStyle = "border-gray-200 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-700 text-gray-700 dark:text-gray-300";
              
              if (isSubmitted) {
                if (isCorrect) {
                  buttonStyle = "border-green-500 bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300";
                } else if (isSelected) {
                  buttonStyle = "border-red-500 bg-red-50 dark:bg-red-900/20 text-red-700 dark:text-red-300";
                } else {
                  buttonStyle = "border-gray-200 dark:border-gray-700 text-gray-500 dark:text-gray-500 opacity-50";
                }
              } else if (isSelected) {
                buttonStyle = "border-blue-500 ring-1 ring-blue-500 bg-blue-50 dark:bg-blue-900/20 text-blue-700 dark:text-blue-300";
              }

              return (
                <button
                  key={idx}
                  onClick={() => !isSubmitted && setSelectedAnswer(idx)}
                  disabled={isSubmitted}
                  className={`w-full text-left p-4 rounded-xl border-2 transition-all flex items-start gap-3 ${buttonStyle}`}
                >
                  <div className="mt-0.5 shrink-0">
                    {isSubmitted ? (
                      isCorrect ? (
                        <CheckCircle className="w-5 h-5 text-green-500" />
                      ) : isSelected ? (
                        <XCircle className="w-5 h-5 text-red-500" />
                      ) : (
                        <div className="w-5 h-5 rounded-full border-2 border-gray-300 dark:border-gray-600" />
                      )
                    ) : (
                      <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center ${isSelected ? 'border-blue-500' : 'border-gray-300 dark:border-gray-600'}`}>
                        {isSelected && <div className="w-2.5 h-2.5 rounded-full bg-blue-500" />}
                      </div>
                    )}
                  </div>
                  <span className="font-medium text-sm leading-tight">{option}</span>
                </button>
              );
            })}
          </div>

          {isSubmitted && (
            <div className={`mt-6 p-4 rounded-xl text-sm ${
              selectedAnswer === question.correctAnswerIndex 
                ? 'bg-green-50 dark:bg-green-900/20 text-green-800 dark:text-green-200' 
                : 'bg-orange-50 dark:bg-orange-900/20 text-orange-800 dark:text-orange-200'
            }`}>
              <p className="font-bold mb-1">
                {selectedAnswer === question.correctAnswerIndex ? 'Correct!' : 'Not quite.'}
              </p>
              <p>{question.explanation}</p>
            </div>
          )}
        </div>

        <div className="p-6 border-t border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-end">
          {!isSubmitted ? (
            <button
              onClick={handleSubmit}
              disabled={selectedAnswer === null}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 dark:disabled:bg-blue-800 disabled:cursor-not-allowed text-white rounded-xl font-medium transition-colors"
            >
              Check Answer
            </button>
          ) : (
            <button
              onClick={handleContinue}
              className="px-6 py-2.5 bg-blue-600 hover:bg-blue-700 text-white rounded-xl font-medium transition-colors"
            >
              Continue Reading
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
