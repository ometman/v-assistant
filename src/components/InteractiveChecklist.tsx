import React, { useState, useEffect } from 'react';
import { FileText, Download, CheckCircle, Circle, ChevronDown, ChevronUp } from 'lucide-react';
import { CourseResource } from '../types';

interface ChecklistItem {
  id: string;
  text: string;
  completed: boolean;
}

const checklistsData: Record<string, string[]> = {
  'Google Workspace Shortcuts': [
    'Use Ctrl+C / Ctrl+V for copy-paste',
    'Learn formatting shortcuts (Ctrl+B, Ctrl+I)',
    'Use Ctrl+Z to undo mistakes',
    'Master browser tab switching (Ctrl+Tab)'
  ],
  'Excel Formulas Cheat Sheet': [
    'Apply SUM() to a column of expenses',
    'Use VLOOKUP() to find client data',
    'Implement IF() statement for conditional formatting',
    'Create a Pivot Table for summary reporting'
  ],
  'Inbox Zero Cheat Sheet': [
    'Archive old emails',
    'Set up priority inbox',
    'Create labels for clients',
    'Unsubscribe from newsletters'
  ],
  'Email Templates': [
    'Customize the introduction template',
    'Fill in the follow-up template',
    'Review the scheduling template',
    'Save templates in email client'
  ],
  'Meeting Minutes Template': [
    'Record attendees',
    'Note action items',
    'Summarize key decisions',
    'Distribute within 24 hours'
  ],
  'Business Email Etiquette': [
    'Use professional salutation',
    'Keep it concise',
    'Proofread before sending',
    'Include clear subject line'
  ],
  'Expense Report Template': [
    'Categorize expenses',
    'Attach receipts',
    'Calculate totals',
    'Submit for approval'
  ],
  'Invoice Template': [
    'Add client details',
    'Itemize services',
    'Include payment terms',
    'Send as PDF'
  ],
  'ChatGPT Prompt Library': [
    'Test scheduling prompt',
    'Use drafting prompt',
    'Try summarizing prompt',
    'Refine outputs with follow-up prompts'
  ],
  'Winning Proposal Template': [
    'Highlight relevant experience',
    'Address client needs',
    'Include portfolio link',
    'Proofread proposal'
  ],
  'Interview Prep Guide': [
    'Research the company',
    'Prepare questions to ask',
    'Review job description',
    'Practice common questions'
  ]
};

export default function InteractiveChecklist({ resource }: { resource: CourseResource }) {
  const [isExpanded, setIsExpanded] = useState(false);
  const [items, setItems] = useState<ChecklistItem[]>([]);

  useEffect(() => {
    const defaultItems = checklistsData[resource.title] || [
      'Download template',
      'Review contents',
      'Apply to workflow'
    ];
    
    const storageKey = `checklist_${resource.title}`;
    const saved = localStorage.getItem(storageKey);
    
    if (saved) {
      try {
        setItems(JSON.parse(saved));
      } catch (e) {
        setItems(defaultItems.map((text, i) => ({ id: `${i}`, text, completed: false })));
      }
    } else {
      setItems(defaultItems.map((text, i) => ({ id: `${i}`, text, completed: false })));
    }
  }, [resource.title]);

  const toggleItem = (id: string, e: React.MouseEvent) => {
    e.stopPropagation();
    const newItems = items.map(item => 
      item.id === id ? { ...item, completed: !item.completed } : item
    );
    setItems(newItems);
    localStorage.setItem(`checklist_${resource.title}`, JSON.stringify(newItems));
  };

  const completedCount = items.filter(i => i.completed).length;
  const progress = items.length > 0 ? (completedCount / items.length) * 100 : 0;

  return (
    <div className="flex flex-col border-b border-gray-100 dark:border-gray-700 last:border-0 group">
      <div 
        onClick={() => setIsExpanded(!isExpanded)}
        className="flex items-start gap-3 p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors cursor-pointer"
      >
        <div className={`p-2 rounded-lg shrink-0 transition-colors ${resource.type === 'pdf' ? 'bg-red-50 dark:bg-red-900/30 text-red-600 dark:text-red-400 group-hover:bg-red-100 dark:group-hover:bg-red-900/50' : 'bg-blue-50 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 group-hover:bg-blue-100 dark:group-hover:bg-blue-900/50'}`}>
          <FileText className="w-5 h-5" />
        </div>
        <div className="flex-1">
          <h4 className="text-sm font-medium text-gray-900 dark:text-white mb-1 flex items-center justify-between">
            {resource.title}
            <div className="flex items-center gap-2">
              <span className="text-xs font-normal text-gray-500">{completedCount}/{items.length} applied</span>
              {isExpanded ? <ChevronUp className="w-4 h-4 text-gray-400" /> : <ChevronDown className="w-4 h-4 text-gray-400" />}
            </div>
          </h4>
          <p className="text-xs text-gray-500 dark:text-gray-400 mb-2">{resource.description}</p>
          
          <div className="w-full h-1 bg-gray-200 dark:bg-gray-700 rounded-full overflow-hidden mb-1">
            <div 
              className="h-full bg-green-500 transition-all duration-500" 
              style={{ width: `${progress}%` }}
            />
          </div>
        </div>
      </div>

      {isExpanded && (
        <div className="bg-gray-50/50 dark:bg-gray-800/30 px-4 pb-4 pt-1 animate-in slide-in-from-top-2 duration-200">
          <div className="flex justify-end mb-3">
            <a 
              href={resource.url}
              onClick={(e) => e.stopPropagation()}
              className="flex items-center gap-1.5 text-xs font-medium text-blue-600 dark:text-blue-400 hover:text-blue-700 dark:hover:text-blue-300 transition-colors"
            >
              <Download className="w-3.5 h-3.5" />
              Download Source File
            </a>
          </div>
          <div className="space-y-2">
            {items.map(item => (
              <button
                key={item.id}
                onClick={(e) => toggleItem(item.id, e)}
                className="w-full flex items-start gap-3 p-2.5 rounded-lg hover:bg-white dark:hover:bg-gray-800 border border-transparent hover:border-gray-200 dark:hover:border-gray-700 transition-all group/item text-left"
              >
                <div className="mt-0.5 shrink-0 text-gray-400 dark:text-gray-500 group-hover/item:text-blue-500 transition-colors">
                  {item.completed ? (
                    <CheckCircle className="w-4 h-4 text-green-500" />
                  ) : (
                    <Circle className="w-4 h-4" />
                  )}
                </div>
                <span className={`text-sm transition-all ${item.completed ? 'text-gray-500 dark:text-gray-500 line-through' : 'text-gray-700 dark:text-gray-300'}`}>
                  {item.text}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
