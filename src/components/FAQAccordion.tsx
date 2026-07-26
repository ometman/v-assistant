import React, { useState } from 'react';
import { ChevronDown, HelpCircle } from 'lucide-react';

const faqs = [
  {
    question: "How long do I have access to a course after completion?",
    answer: "You have lifetime access to all courses you've completed, including any future updates to the curriculum or resources."
  },
  {
    question: "Can I switch from part-time to full-time pace?",
    answer: "Yes! Our platform is entirely self-paced. You can speed up or slow down your learning schedule at any time without needing to notify us."
  },
  {
    question: "Where can I find my certificates?",
    answer: "Once you complete a course and pass all module quizzes, your verifiable digital certificate will automatically appear in your Profile under the 'Certificates' section."
  },
  {
    question: "Do I need to pay for the software tools taught in the courses?",
    answer: "No. All of our courses are designed using the free tiers or trial versions of the tools discussed. We will provide links and instructions on how to set these up in the relevant modules."
  }
];

export default function FAQAccordion() {
  const [openIndex, setOpenIndex] = useState<number | null>(null);

  const toggleAccordion = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden mt-6">
      <div className="p-5 border-b border-gray-100 dark:border-gray-700 bg-gray-50/50 dark:bg-gray-800/50 flex items-center gap-2">
        <HelpCircle className="w-5 h-5 text-blue-600 dark:text-blue-400" />
        <h3 className="font-semibold text-gray-900 dark:text-white text-sm">Frequently Asked Questions</h3>
      </div>
      <div className="divide-y divide-gray-100 dark:divide-gray-700">
        {faqs.map((faq, index) => (
          <div key={index} className="flex flex-col">
            <button
              onClick={() => toggleAccordion(index)}
              className="flex items-center justify-between p-4 text-left hover:bg-gray-50 dark:hover:bg-gray-750 transition-colors"
            >
              <span className="text-sm font-medium text-gray-900 dark:text-white pr-4">
                {faq.question}
              </span>
              <ChevronDown 
                className={`w-4 h-4 text-gray-500 dark:text-gray-400 transition-transform duration-200 shrink-0 ${
                  openIndex === index ? 'rotate-180' : ''
                }`} 
              />
            </button>
            <div 
              className={`overflow-hidden transition-all duration-200 ease-in-out ${
                openIndex === index ? 'max-h-40 opacity-100' : 'max-h-0 opacity-0'
              }`}
            >
              <div className="p-4 pt-0 text-sm text-gray-600 dark:text-gray-400 bg-gray-50/30 dark:bg-gray-800/30">
                {faq.answer}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
