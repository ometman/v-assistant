import React, { useState, useEffect } from 'react';
import { Save, Book, FileText, CheckCircle2, Loader2 } from 'lucide-react';
import { auth, db } from '../firebase';
import { doc, getDoc, setDoc } from 'firebase/firestore';

interface ModuleNotesProps {
  courseId: string;
  moduleIndex: number;
}

export default function ModuleNotes({ courseId, moduleIndex }: ModuleNotesProps) {
  const [notes, setNotes] = useState('');
  const [isSaved, setIsSaved] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadNotes = async () => {
      const user = auth.currentUser;
      if (!user) return;

      setLoading(true);
      try {
        const docRef = doc(db, 'academy_notes', `${user.uid}_${courseId}_${moduleIndex}`);
        const docSnap = await getDoc(docRef);
        if (docSnap.exists()) {
          setNotes(docSnap.data().content || '');
        } else {
          setNotes('');
        }
      } catch (err) {
        console.error("Error loading notes from Firestore:", err);
      } finally {
        setLoading(false);
      }
    };

    loadNotes();
  }, [courseId, moduleIndex]);

  const handleSave = async () => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      const docRef = doc(db, 'academy_notes', `${user.uid}_${courseId}_${moduleIndex}`);
      await setDoc(docRef, {
        userId: user.uid,
        courseId,
        moduleIndex,
        content: notes,
        lastUpdated: new Date().toISOString()
      }, { merge: true });

      setIsSaved(true);
      setTimeout(() => setIsSaved(false), 2000);
    } catch (err) {
      console.error("Error saving notes to Firestore:", err);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/50">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
          <Book className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Personal Notes
        </h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm">
          Jot down key takeaways, personal reflections, or questions. These notes are stored securely in your profile database and are private to you.
        </p>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm overflow-hidden flex flex-col h-[500px]">
        <div className="p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 flex justify-between items-center">
          <div className="flex items-center gap-2 text-sm font-medium text-gray-700 dark:text-gray-300">
            <FileText className="w-4 h-4" />
            Module Notes
          </div>
          <button
            onClick={handleSave}
            disabled={!notes.trim() || loading}
            className="flex items-center gap-2 px-4 py-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg transition-colors text-sm font-medium"
          >
            {isSaved ? (
              <>
                <CheckCircle2 className="w-4 h-4" />
                Saved
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                Save Notes
              </>
            )}
          </button>
        </div>
        
        {loading ? (
          <div className="flex-1 flex items-center justify-center">
            <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
          </div>
        ) : (
          <textarea
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Start typing your notes here..."
            className="flex-1 w-full p-6 resize-none focus:outline-none bg-transparent text-gray-900 dark:text-white placeholder-gray-400 leading-relaxed"
          />
        )}
      </div>
    </div>
  );
}
