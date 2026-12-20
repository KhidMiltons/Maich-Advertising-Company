import { useEffect, useState } from 'react';
import { ArrowLeft, CheckCircle2, Chrome, KeyRound, LockKeyhole, LogIn, UserPlus } from 'lucide-react';
import { supabase } from '../lib/supabase';
import { StaffWorkspace, type StaffRole } from './StaffWorkspace';

const STAFF_ROLES = ['admin', 'sales', 'operations', 'technician'] as const;
type AuthMode = 'signin' | 'signup' | 'forgot' | 'reset';

const staffRedirectUrl = () => `${window.location.origin}${window.location.pathname}?view=staff`;

export function StaffAccess({ onBackToSite }: { onBackToSite: () => void }) {
  const [mode, setMode] = useState<AuthMode>('signin');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [role, setRole] = useState<StaffRole | null>(null);
  const [hasSession, setHasSession] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (!supabase) return;
    const applyUser = async (user: { app_metadata?: Record<string, unknown> } | null) => {
      setHasSession(Boolean(user));
      const assignedRole = user?.app_metadata?.role;
      if (typeof assignedRole === 'string' && STAFF_ROLES.includes(assignedRole as StaffRole)) {
        setRole(assignedRole as StaffRole);
        setMessage('');
      } else if (user) {
        setRole(null);
        setMessage('Your account is signed in, but it has not been approved for staff access. Contact the company administrator.');
      } else {
        setRole(null);
      }
    };
    void supabase.auth.getUser().then(({ data, error }) => {
      if (error) setMessage('We could not verify your session. Please sign in again.');
      void applyUser(data.user);
    });
    const { data } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === 'PASSWORD_RECOVERY') {
        setMode('reset');
        setMessage('Choose a new password for your account.');
        setSuccess(false);
      }
      void applyUser(session?.user ?? null);
    });
    return () => data.subscription.unsubscribe();
  }, []);

  const handleSignIn = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setSuccess(false);
    if (!supabase) {
      setMessage('Staff sign-in is not configured. Please contact the site administrator.');
      return;
    }
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email: email.trim(), password });
      if (error) throw error;
      const assignedRole = data.user?.app_metadata?.role;
      if (typeof assignedRole !== 'string' || !STAFF_ROLES.includes(assignedRole as StaffRole)) {
        setRole(null);
        setHasSession(true);
        setMessage('Your account is valid, but it has not been authorised for staff access. Contact the company administrator.');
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

  const handleSignUp = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setSuccess(false);
    if (!supabase) return setMessage('Account registration is not available right now.');
    if (password.length < 8) return setMessage('Use a password with at least 8 characters.');
    if (password !== confirmPassword) return setMessage('The passwords do not match.');
    setBusy(true);
    try {
      const { data, error } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          data: { full_name: fullName.trim() },
          emailRedirectTo: staffRedirectUrl(),
        },
      });
      if (error) throw error;
      setPassword('');
      setConfirmPassword('');
      setSuccess(true);
      setMessage(data.session
        ? 'Your account has been created. Staff access still requires administrator approval.'
        : 'Check your email for the confirmation link. After confirming, an administrator must approve your staff access.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not create your account. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleForgotPassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setSuccess(false);
    if (!supabase) return setMessage('Password recovery is not available right now.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: staffRedirectUrl(),
      });
      if (error) throw error;
      setSuccess(true);
      setMessage('If an account exists for that email, a password reset link will be sent. Please check your inbox and spam folder.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not send the reset link. Please try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleUpdatePassword = async (event: React.FormEvent) => {
    event.preventDefault();
    setMessage('');
    setSuccess(false);
    if (!supabase) return setMessage('Password updates are not available right now.');
    if (password.length < 8) return setMessage('Use a password with at least 8 characters.');
    if (password !== confirmPassword) return setMessage('The passwords do not match.');
    setBusy(true);
    try {
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      await supabase.auth.signOut();
      setPassword('');
      setConfirmPassword('');
      setMode('signin');
      setSuccess(true);
      setMessage('Your password has been updated. Sign in with your new password.');
    } catch (error) {
      setMessage(error instanceof Error ? error.message : 'We could not update your password. Request a new reset link and try again.');
    } finally {
      setBusy(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setMessage('');
    setSuccess(false);
    if (!supabase) return setMessage('Google sign-in is not available right now.');
    setBusy(true);
    const { error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
      options: { redirectTo: staffRedirectUrl() },
    });
    if (error) {
      setMessage(error.message.includes('provider is not enabled')
        ? 'Google sign-in is not enabled in the company authentication settings yet. Please use email and password for now.'
        : error.message);
      setBusy(false);
    }
  };

  const handleSignOut = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
    setRole(null);
    setHasSession(false);
    setMessage('');
  };

  if (role) {
    return <StaffWorkspace role={role} onSignOut={() => { void handleSignOut(); }} onBackToSite={onBackToSite} />;
  }

  const title = mode === 'signup' ? 'Create your account'
    : mode === 'forgot' ? 'Reset your password'
    : mode === 'reset' ? 'Choose a new password'
    : 'Staff sign in';

  return (
    <main id="main-content" className="flex min-h-[70vh] flex-1 items-center justify-center bg-[#F6F7F9] px-5 py-16">
      <section className="w-full max-w-xl rounded-xl border border-[#E2E6EC] bg-white p-8 shadow-sm sm:p-10">
        <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-sky-50 text-[#0369A1]">
          {mode === 'signup' ? <UserPlus className="h-6 w-6" /> : mode === 'forgot' || mode === 'reset' ? <KeyRound className="h-6 w-6" /> : <LockKeyhole className="h-6 w-6" />}
        </div>
        <p className="mt-5 text-xs font-bold uppercase tracking-[0.18em] text-[#0369A1]">Hadash Vision · Secure Access</p>
        <h1 className="mt-3 font-display text-2xl font-bold text-[#0B1018] sm:text-3xl">{title}</h1>
        <p className="mt-3 text-sm leading-6 text-slate-600">
          {mode === 'signup'
            ? 'Create an account to request access. A company administrator must approve staff permissions separately.'
            : mode === 'forgot'
              ? 'Enter your account email and we will send a password reset link if an account exists.'
              : mode === 'reset'
                ? 'Enter and confirm your new password below.'
                : 'This area is restricted to company-approved staff. Customer accounts cannot access the operations console.'}
        </p>

        {hasSession && !role && mode !== 'reset' && (
          <div className="mt-5 rounded-md bg-amber-50 px-3 py-3 text-sm text-amber-900">
            This account is not authorised for staff access yet.
            <button type="button" onClick={() => void handleSignOut()} className="ml-2 font-semibold underline">Sign out</button>
          </div>
        )}

        {mode === 'signin' && (
          <button type="button" onClick={() => void handleGoogleSignIn()} disabled={busy} className="mt-6 inline-flex h-11 w-full items-center justify-center gap-2 rounded-md border border-[#D5DCE5] bg-white px-5 text-sm font-semibold text-[#0B1018] hover:bg-slate-50 disabled:opacity-60">
            <Chrome className="h-4 w-4" /> Continue with Google
          </button>
        )}

        {mode === 'signin' && <div className="my-5 flex items-center gap-3 text-xs text-slate-400"><span className="h-px flex-1 bg-slate-200" /> OR CONTINUE WITH EMAIL <span className="h-px flex-1 bg-slate-200" /></div>}

        {mode === 'signin' && (
          <form onSubmit={handleSignIn} className="space-y-4">
            <div>
              <label htmlFor="staff-email" className="block text-xs font-semibold text-slate-700">Work email</label>
              <input id="staff-email" type="email" autoComplete="username" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" />
            </div>
            <div>
              <label htmlFor="staff-password" className="block text-xs font-semibold text-slate-700">Password</label>
              <input id="staff-password" type="password" autoComplete="current-password" required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" />
            </div>
            <div className="flex justify-end">
              <button type="button" onClick={() => { setMode('forgot'); setMessage(''); setSuccess(false); }} className="text-sm font-medium text-[#0369A1] hover:underline">Forgot password?</button>
            </div>
            <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#0B1018] px-5 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-60">
              <LogIn className="h-4 w-4" /> {busy ? 'Signing in…' : 'Sign in securely'}
            </button>
          </form>
        )}

        {mode === 'signup' && (
          <form onSubmit={handleSignUp} className="mt-6 space-y-4">
            <div><label htmlFor="staff-name" className="block text-xs font-semibold text-slate-700">Full name</label><input id="staff-name" autoComplete="name" required value={fullName} onChange={(event) => setFullName(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" /></div>
            <div><label htmlFor="signup-email" className="block text-xs font-semibold text-slate-700">Email address</label><input id="signup-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" /></div>
            <div><label htmlFor="signup-password" className="block text-xs font-semibold text-slate-700">Password</label><input id="signup-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" /></div>
            <div><label htmlFor="signup-confirm-password" className="block text-xs font-semibold text-slate-700">Confirm password</label><input id="signup-confirm-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" /></div>
            <button type="submit" disabled={busy} className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-md bg-[#0B1018] px-5 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60"><UserPlus className="h-4 w-4" /> {busy ? 'Creating account…' : 'Create account'}</button>
          </form>
        )}

        {mode === 'forgot' && (
          <form onSubmit={handleForgotPassword} className="mt-6 space-y-4">
            <div><label htmlFor="recovery-email" className="block text-xs font-semibold text-slate-700">Account email</label><input id="recovery-email" type="email" autoComplete="email" required value={email} onChange={(event) => setEmail(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" /></div>
            <button type="submit" disabled={busy} className="h-11 w-full rounded-md bg-[#0B1018] px-5 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60">{busy ? 'Sending link…' : 'Send reset link'}</button>
          </form>
        )}

        {mode === 'reset' && (
          <form onSubmit={handleUpdatePassword} className="mt-6 space-y-4">
            <div><label htmlFor="new-password" className="block text-xs font-semibold text-slate-700">New password</label><input id="new-password" type="password" autoComplete="new-password" minLength={8} required value={password} onChange={(event) => setPassword(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" /></div>
            <div><label htmlFor="confirm-new-password" className="block text-xs font-semibold text-slate-700">Confirm new password</label><input id="confirm-new-password" type="password" autoComplete="new-password" minLength={8} required value={confirmPassword} onChange={(event) => setConfirmPassword(event.target.value)} className="mt-1.5 h-11 w-full rounded-md border border-[#E2E6EC] px-3 text-sm outline-none focus:border-[#0284C7] focus:ring-2 focus:ring-[#0284C7]/20" /></div>
            <button type="submit" disabled={busy} className="h-11 w-full rounded-md bg-[#0B1018] px-5 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60">{busy ? 'Updating password…' : 'Update password'}</button>
          </form>
        )}

        {message && <p role={success ? 'status' : 'alert'} aria-live="polite" className={`mt-5 rounded-md px-3 py-3 text-sm leading-6 ${success ? 'bg-emerald-50 text-emerald-900' : 'bg-slate-50 text-slate-700'}`}>{success && <CheckCircle2 className="mr-2 inline h-4 w-4" />}{message}</p>}

        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 border-t border-[#E8ECF1] pt-5 text-sm">
          {mode === 'signin' ? <span className="text-slate-600">New to staff access? <button type="button" onClick={() => { setMode('signup'); setMessage(''); setSuccess(false); }} className="font-semibold text-[#0369A1] hover:underline">Create account</button></span> : <button type="button" onClick={() => { setMode('signin'); setMessage(''); setSuccess(false); }} className="inline-flex items-center gap-1 font-semibold text-[#0369A1] hover:underline"><ArrowLeft className="h-4 w-4" /> Back to sign in</button>}
          <button type="button" onClick={onBackToSite} className="font-medium text-[#0369A1] hover:underline">Return to website</button>
        </div>
      </section>
    </main>
  );
}
