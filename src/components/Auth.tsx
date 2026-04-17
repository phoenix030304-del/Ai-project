import { useState, useEffect } from 'react';
import { supabase } from '../lib/supabase';
import { LogIn, LogOut, User as UserIcon, Loader2 } from 'lucide-react';
import type { User } from '@supabase/supabase-js';

export function Auth() {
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

  const handleLogin = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: window.location.origin,
          queryParams: {
            prompt: 'select_account'
          }
        }
      });
      if (error) throw error;
    } catch (error) {
      console.error('Login error:', error);
      alert('Failed to sign in. Please check if Google login is enabled in your Supabase dashboard.');
    }
  };

  const handleLogout = async () => {
    await supabase.auth.signOut();
  };

  if (loading) {
    return <Loader2 className="w-6 h-6 animate-spin text-slate-400" />;
  }

  if (!user) {
    return (
      <button
        onClick={handleLogin}
        className="flex items-center gap-2 px-4 py-2 bg-primary-brand hover:opacity-90 text-white rounded-[3px] transition-all font-medium text-sm active:scale-95"
      >
        <LogIn className="w-4 h-4" />
        Sign in with Google
      </button>
    );
  }

  return (
    <div className="flex items-center gap-4">
      <div className="flex items-center gap-3 pr-4 border-r border-border-main">
        <div className="w-8 h-8 rounded-full overflow-hidden bg-[#DEEBFF] flex items-center justify-center border border-border-main">
          {user.user_metadata?.avatar_url ? (
            <img 
               src={user.user_metadata.avatar_url} 
               alt={user.user_metadata?.full_name} 
               className="w-full h-full object-cover"
               referrerPolicy="no-referrer"
            />
          ) : (
            <span className="text-xs font-bold text-primary-brand">
              {(user.user_metadata?.full_name || user.email || 'U').charAt(0).toUpperCase()}
            </span>
          )}
        </div>
        <div className="flex flex-col">
          <span className="text-sm font-semibold text-text-main leading-none">
            {user.user_metadata?.full_name || user.email?.split('@')[0]}
          </span>
          <span className="text-[10px] text-text-sub font-bold uppercase tracking-wider mt-0.5">
            Member
          </span>
        </div>
      </div>
      
      <button
        onClick={handleLogout}
        className="p-2 text-text-sub hover:text-priority-high hover:bg-[#FFEBE6] rounded transition-all"
        title="Sign Out"
      >
        <LogOut className="w-4 h-4" />
      </button>
    </div>
  );
}
