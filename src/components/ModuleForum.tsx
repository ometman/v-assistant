import React, { useState, useEffect } from 'react';
import { MessageSquare, ThumbsUp, Send, User, Reply, Clock, Loader2 } from 'lucide-react';
import { auth, db } from '../firebase';
import { collection, doc, query, where, orderBy, onSnapshot, addDoc, updateDoc, arrayUnion } from 'firebase/firestore';

interface Comment {
  id: string;
  userId: string;
  author: string;
  avatar?: string;
  content: string;
  timestamp: string;
  likes: number;
  replies?: Comment[];
}

interface ModuleForumProps {
  courseId: string;
  moduleIndex: number;
}

export default function ModuleForum({ courseId, moduleIndex }: ModuleForumProps) {
  const [posts, setPosts] = useState<Comment[]>([]);
  const [loading, setLoading] = useState(true);
  const [newPost, setNewPost] = useState('');
  const [replyingTo, setReplyingTo] = useState<string | null>(null);
  const [replyText, setReplyText] = useState('');

  useEffect(() => {
    setLoading(true);
    const q = query(
      collection(db, 'academy_forumPosts'),
      where('courseId', '==', courseId),
      where('moduleIndex', '==', moduleIndex),
      orderBy('createdAt', 'desc')
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const postsData: Comment[] = [];
      snapshot.forEach((doc) => {
        const data = doc.data();
        postsData.push({
          id: doc.id,
          userId: data.userId,
          author: data.author,
          content: data.content,
          timestamp: data.timestamp || 'Just now',
          likes: data.likes || 0,
          replies: data.replies || []
        });
      });
      setPosts(postsData);
      setLoading(false);
    }, (error) => {
      console.error("Error reading forum posts:", error);
      setLoading(false);
    });

    return () => unsubscribe();
  }, [courseId, moduleIndex]);

  const handlePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPost.trim()) return;

    const user = auth.currentUser;
    if (!user) return;

    const authorName = user.isAnonymous ? 'Guest Student' : (user.displayName || 'Student');

    try {
      await addDoc(collection(db, 'academy_forumPosts'), {
        courseId,
        moduleIndex,
        userId: user.uid,
        author: authorName,
        content: newPost,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' today',
        likes: 0,
        replies: [],
        createdAt: new Date().toISOString()
      });
      setNewPost('');
    } catch (err) {
      console.error("Error creating forum post:", err);
    }
  };

  const handleReply = async (e: React.FormEvent, postId: string) => {
    e.preventDefault();
    if (!replyText.trim()) return;

    const user = auth.currentUser;
    if (!user) return;

    const authorName = user.isAnonymous ? 'Guest Student' : (user.displayName || 'Student');
    
    try {
      const postRef = doc(db, 'academy_forumPosts', postId);
      const newReply = {
        id: Date.now().toString(),
        userId: user.uid,
        author: authorName,
        content: replyText,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) + ' today',
        likes: 0
      };
      
      await updateDoc(postRef, {
        replies: arrayUnion(newReply)
      });

      setReplyingTo(null);
      setReplyText('');
    } catch (err) {
      console.error("Error replying to forum post:", err);
    }
  };

  const handleLike = async (postId: string, isReply = false, parentId?: string) => {
    const user = auth.currentUser;
    if (!user) return;

    try {
      if (isReply && parentId) {
        const postRef = doc(db, 'academy_forumPosts', parentId);
        const postObj = posts.find(p => p.id === parentId);
        if (postObj && postObj.replies) {
          const updatedReplies = postObj.replies.map(reply => {
            if (reply.id === postId) {
              return { ...reply, likes: (reply.likes || 0) + 1 };
            }
            return reply;
          });
          await updateDoc(postRef, { replies: updatedReplies });
        }
      } else {
        const postRef = doc(db, 'academy_forumPosts', postId);
        const postObj = posts.find(p => p.id === postId);
        if (postObj) {
          await updateDoc(postRef, { likes: (postObj.likes || 0) + 1 });
        }
      }
    } catch (err) {
      console.error("Error liking post:", err);
    }
  };

  return (
    <div className="space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-500">
      <div className="bg-blue-50 dark:bg-blue-900/20 p-6 rounded-2xl border border-blue-100 dark:border-blue-800/50">
        <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 flex items-center gap-2">
          <MessageSquare className="w-5 h-5 text-blue-600 dark:text-blue-400" />
          Join the Discussion
        </h3>
        <p className="text-gray-600 dark:text-gray-300 text-sm mb-4">
          Ask questions, share your insights, and learn from other students taking this module.
        </p>
        
        <form onSubmit={handlePost} className="relative">
          <textarea
            value={newPost}
            onChange={(e) => setNewPost(e.target.value)}
            placeholder="Share your thoughts or ask a question..."
            className="w-full bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl p-4 pr-12 focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none text-sm text-gray-900 dark:text-white placeholder-gray-500"
            rows={3}
          />
          <button
            type="submit"
            disabled={!newPost.trim()}
            className="absolute bottom-3 right-3 p-2 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-300 dark:disabled:bg-gray-700 disabled:text-gray-500 text-white rounded-lg transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>

      {loading ? (
        <div className="flex justify-center py-10">
          <Loader2 className="w-8 h-8 animate-spin text-blue-500" />
        </div>
      ) : (
        <div className="space-y-6">
          {posts.map(post => (
            <div key={post.id} className="bg-white dark:bg-gray-800 p-6 rounded-2xl border border-gray-100 dark:border-gray-700 shadow-sm">
              <div className="flex gap-4">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-100 to-blue-200 dark:from-blue-900/50 dark:to-blue-800/50 flex items-center justify-center shrink-0">
                  <User className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-1">
                    <h4 className="font-bold text-sm text-gray-900 dark:text-white">{post.author}</h4>
                    <div className="flex items-center gap-1 text-xs text-gray-500">
                      <Clock className="w-3 h-3" />
                      {post.timestamp}
                    </div>
                  </div>
                  <p className="text-gray-700 dark:text-gray-300 text-sm mb-4 whitespace-pre-wrap">
                    {post.content}
                  </p>
                  
                  <div className="flex items-center gap-4">
                    <button 
                      onClick={() => handleLike(post.id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <ThumbsUp className="w-3.5 h-3.5" />
                      {post.likes > 0 && <span>{post.likes}</span>}
                    </button>
                    <button 
                      onClick={() => setReplyingTo(replyingTo === post.id ? null : post.id)}
                      className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                    >
                      <Reply className="w-3.5 h-3.5" />
                      Reply
                    </button>
                  </div>

                  {/* Reply Form */}
                  {replyingTo === post.id && (
                    <form onSubmit={(e) => handleReply(e, post.id)} className="mt-4 relative flex gap-3 animate-in fade-in zoom-in-95 duration-200">
                      <div className="w-8 h-8 rounded-full bg-blue-100 dark:bg-blue-900/50 flex items-center justify-center shrink-0">
                        <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
                      </div>
                      <div className="flex-1 relative">
                        <input
                          type="text"
                          value={replyText}
                          onChange={(e) => setReplyText(e.target.value)}
                          placeholder="Write a reply..."
                          className="w-full bg-gray-55/50 dark:bg-gray-900 border border-gray-200 dark:border-gray-700 rounded-lg py-2 pl-3 pr-10 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent text-gray-900 dark:text-white placeholder-gray-500"
                          autoFocus
                        />
                        <button
                          type="submit"
                          disabled={!replyText.trim()}
                          className="absolute right-2 top-1/2 -translate-y-1/2 p-1 text-blue-600 hover:text-blue-700 disabled:text-gray-400 transition-colors"
                        >
                          <Send className="w-4 h-4" />
                        </button>
                      </div>
                    </form>
                  )}

                  {/* Replies */}
                  {post.replies && post.replies.length > 0 && (
                    <div className="mt-4 space-y-4">
                      {post.replies.map(reply => (
                        <div key={reply.id} className="flex gap-3 relative before:absolute before:left-[-1.5rem] before:top-4 before:w-4 before:h-[1px] before:bg-gray-200 dark:before:bg-gray-700 pl-2">
                          <div className="w-8 h-8 rounded-full bg-gray-100 dark:bg-gray-700 flex items-center justify-center shrink-0">
                            <User className="w-4 h-4 text-gray-500 dark:text-gray-400" />
                          </div>
                          <div className="flex-1 min-w-0 bg-gray-55/50 dark:bg-gray-800/50 rounded-xl p-3 border border-gray-100 dark:border-gray-700/50">
                            <div className="flex items-center justify-between mb-1">
                              <h4 className="font-bold text-sm text-gray-900 dark:text-white">{reply.author}</h4>
                              <div className="flex items-center gap-1 text-xs text-gray-500">
                                <Clock className="w-3 h-3" />
                                {reply.timestamp}
                              </div>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 text-sm mb-2">
                              {reply.content}
                            </p>
                            <button 
                              onClick={() => handleLike(reply.id, true, post.id)}
                              className="flex items-center gap-1.5 text-xs font-medium text-gray-500 hover:text-blue-600 dark:hover:text-blue-400 transition-colors"
                            >
                              <ThumbsUp className="w-3.5 h-3.5" />
                              {reply.likes > 0 && <span>{reply.likes}</span>}
                            </button>
                          </div>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>
          ))}
          {!posts.length && (
            <div className="text-center py-10 bg-white dark:bg-gray-800 border border-gray-100 dark:border-gray-700 rounded-2xl shadow-sm text-gray-500 dark:text-gray-400">
              No discussions yet. Start the conversation!
            </div>
          )}
        </div>
      )}
    </div>
  );
}
