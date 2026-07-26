import React, { useState, useEffect } from 'react';
import { BookOpen, Search, Bell, Moon, Sun, LogIn, LogOut } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';
import { auth, signInWithGoogle, logOut } from '../firebase';
import { onAuthStateChanged, User } from 'firebase/auth';

export default function Header() {
  const { theme, toggleTheme } = useTheme();
  const [user, setUser] = useState<User | null>(null);

  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
      setUser(currentUser);
    });
    return () => unsubscribe();
  }, []);

  const handleSignIn = async () => {
    await signInWithGoogle();
  };

  const handleSignOut = async () => {
    if (confirm("Are you sure you want to sign out? Your session progress will remain in the cloud, but you will need to sign in again to sync progress on other devices.")) {
      await logOut();
    }
  };

  // Get display details
  const isAnonymous = !user || user.isAnonymous;
  const displayName = isAnonymous ? 'Guest' : (user.displayName || 'Learner');
  const userEmail = isAnonymous ? 'Guest Account' : (user.email || '');
  const avatarText = displayName.substring(0, 2).toUpperCase();
  const photoURL = user?.photoURL;

  return (
    <header className="sticky top-0 z-40 flex h-16 w-full items-center justify-between border-b border-gray-200 dark:border-gray-800 bg-white dark:bg-gray-900 px-4 shadow-sm md:px-6">
      <div className="flex items-center gap-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-blue-600 text-white shadow-sm">
          <BookOpen className="h-6 w-6" id="header_logo" />
        </div>
        <div>
          <h1 className="font-sans text-lg font-bold tracking-tight text-gray-900 dark:text-white md:text-xl">
            Admin Academy
          </h1>
        </div>
      </div>

      <div className="flex items-center gap-4">
        {/* Search */}
        <div className="hidden md:flex items-center relative">
          <Search className="absolute left-3 h-4 w-4 text-gray-400 dark:text-gray-500" />
          <input
            type="text"
            placeholder="Search courses..."
            className="rounded-full bg-gray-100 dark:bg-gray-800 pl-9 pr-4 py-2 text-sm text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-blue-500 w-64"
          />
        </div>

        {/* Theme Toggle Button */}
        <button 
          onClick={toggleTheme}
          className="rounded-full p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
          aria-label="Toggle theme"
        >
          {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
        </button>

        {/* Notification Button */}
        <button className="relative rounded-full p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors">
          <Bell className="h-5 w-5" />
          <span className="absolute top-1 right-1 h-2 w-2 rounded-full bg-blue-600"></span>
        </button>

        {/* User Profile Info and Auth Buttons */}
        <div className="flex items-center gap-3 border-l border-gray-200 dark:border-gray-700 pl-4">
          <div className="flex items-center gap-2">
            {photoURL ? (
              <img 
                src={photoURL} 
                alt={displayName} 
                className="h-8 w-8 rounded-full border border-gray-200 dark:border-gray-700 object-cover"
              />
            ) : (
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-blue-100 dark:bg-blue-900/30 text-blue-700 dark:text-blue-400 font-bold text-xs">
                {avatarText}
              </div>
            )}
            <div className="hidden text-left md:block">
              <div className="text-xs font-semibold text-gray-800 dark:text-gray-200">{displayName}</div>
              <div className="text-[10px] text-gray-500 dark:text-gray-400 truncate max-w-[120px]">{userEmail}</div>
            </div>
          </div>

          {isAnonymous ? (
            <button 
              onClick={handleSignIn}
              title="Sign in with Google to sync your progress"
              className="flex items-center gap-1.5 rounded-lg bg-blue-50 dark:bg-blue-950/40 border border-blue-100 dark:border-blue-900/50 hover:bg-blue-100 dark:hover:bg-blue-900/50 text-blue-700 dark:text-blue-400 px-3 py-1.5 text-xs font-semibold transition-colors"
            >
              <LogIn className="h-3.5 w-3.5" />
              <span>Link Google</span>
            </button>
          ) : (
            <button 
              onClick={handleSignOut}
              title="Sign out of your account"
              className="flex items-center justify-center rounded-lg hover:bg-red-50 dark:hover:bg-red-950/20 text-red-500 px-2 py-1.5 transition-colors"
            >
              <LogOut className="h-4 w-4" />
            </button>
          )}
        </div>
      </div>
    </header>
  );
}
