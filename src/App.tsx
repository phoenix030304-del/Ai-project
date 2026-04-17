import { useState, useEffect } from 'react';
import { supabase } from './lib/supabase';
import type { User } from '@supabase/supabase-js';
import { KanbanBoard } from './components/KanbanBoard';
import { Auth } from './components/Auth';
import { Layout, Kanban, Settings, HelpCircle, Bell } from 'lucide-react';

export default function App() {
  const [user, setUser] = useState<User | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
      setLoading(false);
    });

    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });

    return () => subscription.unsubscribe();
  }, []);

  if (loading) {
    return (
      <div className="min-h-screen bg-bg-page flex items-center justify-center">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 rounded-lg bg-primary-brand flex items-center justify-center shadow-sm animate-pulse">
            <Kanban className="w-6 h-6 text-white" />
          </div>
          <span className="text-sm font-semibold text-text-sub uppercase tracking-wider animate-pulse">
            TaskFlow
          </span>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-bg-page flex font-sans text-text-main">
      {/* Sidebar - Desktop */}
      <aside className="hidden lg:flex flex-col w-20 xl:w-64 bg-white border-r border-border-main">
        <div className="h-16 px-6 flex items-center gap-3 border-b border-border-main">
          <div className="w-8 h-8 shrink-0 rounded bg-primary-brand flex items-center justify-center">
            <Kanban className="w-4 h-4 text-white" />
          </div>
          <span className="hidden xl:block text-xl font-extrabold tracking-tight text-primary-brand">
            TaskFlow
          </span>
        </div>

        <nav className="flex-1 px-3 py-4 space-y-1">
          {[
            { icon: <Layout className="w-5 h-5" />, label: 'Board', active: true },
            { icon: <Bell className="w-5 h-5" />, label: 'Activity' },
            { icon: <Settings className="w-5 h-5" />, label: 'Project Settings' },
            { icon: <HelpCircle className="w-5 h-5" />, label: 'Help' },
          ].map((item, idx) => (
            <button
              key={idx}
              className={`w-full flex items-center gap-3 px-3 py-2 rounded-sm transition-all group ${
                item.active 
                  ? 'bg-[#DEEBFF] text-primary-brand' 
                  : 'text-text-sub hover:bg-[#091e420a] hover:text-text-main'
              }`}
            >
              <div className={item.active ? 'text-primary-brand' : 'text-text-sub'}>
                {item.icon}
              </div>
              <span className={`hidden xl:block font-medium text-sm ${item.active ? 'text-primary-brand' : ''}`}>
                {item.label}
              </span>
            </button>
          ))}
        </nav>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col min-w-0">
        <header className="h-16 bg-white border-b border-border-main px-6 flex items-center justify-between sticky top-0 z-30">
          <div className="flex items-center gap-3">
            <h1 className="text-lg font-semibold text-text-main leading-none">Engineering Workspace</h1>
          </div>
          
          <Auth />
        </header>

        {user ? (
          <KanbanBoard />
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center p-8 bg-bg-page">
            <div className="max-w-md w-full text-center space-y-6 p-10 bg-white rounded-lg shadow-sm border border-border-main">
              <div className="w-16 h-16 bg-[#DEEBFF] rounded-lg mx-auto flex items-center justify-center">
                <Kanban className="w-8 h-8 text-primary-brand" />
              </div>
              <div className="space-y-2">
                <h2 className="text-2xl font-bold tracking-tight text-text-main">
                  Welcome back to TaskFlow
                </h2>
                <p className="text-text-sub font-medium text-sm leading-relaxed">
                  Collaborate and manage projects effectively with our minimalist workflow tool.
                </p>
              </div>
              <div className="pt-4 flex justify-center">
                <Auth />
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

