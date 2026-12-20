import { useEffect, useState } from 'react';
import { LockKeyhole, LogIn, LogOut, ShieldCheck } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { StaffWorkspace, type StaffRole } from './StaffWorkspace';

const STAFF_ROLES = ['admin', 'sales', 'operations', 'technician'] as const;

export function StaffAccess({ onBackToSite }: { onBackToSite: () => void }) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState<StaffRole | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    if (!supabase) return;
    const applyUser = async (user: { app_metadata?: Record<string, unknown> } | null) => {
      const assignedRole = user?.app_metadata?.role;
      if (typeof assignedRole === 'string' && STAFF_ROLES.includes(assignedRole as StaffRole)) {
        setRole(assignedRole as StaffRole);
        setMessage('');
      } else if (user) {
        setRole(null);
        setMessage('This account is signed in but has not been assigned an authorised staff role. Contact the company administrator.');
      } else {
        setRole(null);
      }
    };
    void supabase.auth.getUser().then(({ data, error }) => {
      if (error) setMessage('We could not verify your session. Please sign in again.');
      void applyUser(data.user);
    });
    const { data } = supabase.auth.onAuthStateChange((_event, session) => {
      void applyUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    if (!supabase) {
      setMessage('Staff sign-in is not configured yet. The site administrator must add the Supabase URL and publishable key to the preview deployment settings.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      const assignedRole = data.user?.app_metadata?.role;
      if (typeof assignedRole !== 'string' || !STAFF_ROLES.includes(assignedRole as StaffRole)) {
        await supabase.auth.signOut();
        setRole(null);
        setMessage('Your account is not authorised for staff access. Please contact the company administrator.');
        return;
      }
      setRole(assignedRole as StaffRole);
      setPassword('');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'Sign-in failed. Check your details and try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setRole(null);
    setMessage('');
  };

  if (role) {
    return <StaffWorkspace role={role} onSignOut={() => { void handleSignOut(); }} onBackToSite={onBackToSite} />;
  }

  return (
    <main id="main-content" className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#F6F7F9] px-5 py-16">
      <section className="w-full max-w-xl rounded-xl border border-[#E2E6EC] bg-white p-8 shadow-sm sm:p-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-sky-50 text-[#0369A1]">
          {role ? <ShieldCheck className="h-6 w-6" /> : <LockKeyhole className="h-6 w-6" />}
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#0369A1]">Hadash Vision · Secure Access</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#0B1018] sm:text-3xl">
          {role ? 'Staff identity verified' : 'Operations staff sign in'}
        </h1>
        {role ? (
          <>
            <p className="mt-3 text-sm leading-6 text-slate-600">
              You are authenticated with the <strong>{role}</strong> role. The live operations workspace is being connected to the new database and will become available after that integration is complete.
            </p>
            <button type="button" onClick={() => void handleSignOut()} className="mt-7 inline-flex h-11 items-center gap-2 rounded-md border border-[#E2E6EC] px-5 text-sm font-semibold text-[#0B1018] hover:bg-slate-50">
              <LogOut className="h-4 w-4" /> Sign out
            </button>
          </>
        ) : (
          <form onSubmit={handleSignIn} className="mt-6 space-y-4">
            <p className="text-sm leading-6 text-slate-600">This area is restricted to company-approved staff accounts. Customer accounts cannot access the operations console.</p>
            <div>
              <label htmlFor="staff-email" className="block text-xs font-semibold text-slate-700">Work email</label>
              <input id="staff-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" />
            </div>
            <div>
              <label htmlFor="staff-password" className="block text-xs font-semibold text-slate-700">Password</label>
              <input id="staff-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" />
            </div>
            {message && <p role="alert" className="rounded-md bg-slate-50 px-3 py-2 text-sm text-slate-700">{message}</p>}
            <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#0B1018] px-5 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-60">
              <LogIn className="h-4 w-4" /> {busy ? 'Verifying…' : 'Sign in securely'}
            </button>
          </form>
        )}
        <button type="button" onClick={onBackToSite} className="mt-6 text-sm font-medium text-[#0369A1] hover:underline">Return to website</button>
      </section>
    </main>
  );
}
