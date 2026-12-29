import React, { useState } from 'react';
import { motion } from 'framer-motion';
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Mail,
  ShieldCheck,
} from 'lucide-react';
import type { AdminProfile, GymSettings } from '../../types';
import { authService } from '../../services/authService';
import { MuscleSlayerLogo } from '../icons/EquipmentSvgs';

interface AdminLoginViewProps {
  settings: GymSettings;
  isConfigured: boolean;
  onAuthenticated: (admin: AdminProfile) => void;
  onContinuePreview: () => void;
}

export const AdminLoginView: React.FC<AdminLoginViewProps> = ({
  settings,
  isConfigured,
  onAuthenticated,
  onContinuePreview,
}) => {
  const [mode, setMode] = useState<'login' | 'reset'>('login');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [successMsg, setSuccessMsg] = useState<string | null>(null);

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim() || !password) {
      setErrorMsg('Please enter both your admin email and password.');
      return;
    }

    setLoading(true);
    const { admin, error } = await authService.signIn(email, password);
    setLoading(false);

    if (error || !admin) {
      setErrorMsg(error ?? 'Unable to sign in. Please check your credentials.');
      return;
    }

    onAuthenticated(admin);
  };

  const handleReset = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg(null);
    setSuccessMsg(null);

    if (!email.trim()) {
      setErrorMsg('Enter your registered admin email to receive a reset link.');
      return;
    }

    setLoading(true);
    const { ok, error } = await authService.sendPasswordReset(email);
    setLoading(false);

    if (!ok) {
      setErrorMsg(error ?? 'Could not send password reset email.');
      return;
    }

    setSuccessMsg('Password reset link sent! Check your inbox and spam folder.');
  };

  return (
    <div className="gym-canvas min-h-screen flex items-center justify-center px-4 py-10">
      <div className="w-full max-w-md space-y-5">
        {/* Brand Header */}
        <motion.div
          initial={{ opacity: 0, y: -12 }}
          animate={{ opacity: 1, y: 0 }}
          className="flex flex-col items-center text-center"
        >
          <div className="relative">
            <div className="absolute inset-0 rounded-full bg-[#C6FF00]/20 blur-2xl" />
            <MuscleSlayerLogo size={68} customLogoUrl={settings.logoDataUrl} className="relative z-10" />
          </div>
          <h1 className="mt-4 font-display-athletic text-4xl font-extrabold leading-none text-[#F5F7FA] tracking-wider">
            {settings.gymName}
          </h1>
          <p className="mt-1 font-mono text-[11px] font-bold uppercase tracking-[0.2em] text-[#C6FF00]">
            {settings.tagline}
          </p>
        </motion.div>

        {/* Login Card */}
        <motion.div
          initial={{ opacity: 0, y: 16, scale: 0.98 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
          className="card-elevated rounded-3xl p-6 sm:p-7 space-y-5 border-white/12"
        >
          <div className="flex items-center justify-between gap-2">
            <div>
              <h2 className="font-display-athletic text-2xl font-bold text-[#F5F7FA] flex items-center gap-2">
                {mode === 'login' ? (
                  <>
                    <ShieldCheck className="h-5 w-5 text-[#C6FF00]" /> Admin Station Login
                  </>
                ) : (
                  <>
                    <KeyRound className="h-5 w-5 text-[#F59E0B]" /> Reset Password
                  </>
                )}
              </h2>
              <p className="mt-0.5 text-xs text-[#94A3B8]">
                {mode === 'login'
                  ? 'Authenticated securely via Supabase Auth.'
                  : 'We will email a secure password recovery link.'}
              </p>
            </div>
            <span
              className={`shrink-0 rounded-full border px-2.5 py-0.5 font-mono text-[10px] font-bold ${
                isConfigured
                  ? 'border-[#C6FF00]/40 bg-[#C6FF00]/12 text-[#C6FF00]'
                  : 'border-[#F59E0B]/45 bg-[#F59E0B]/12 text-[#F59E0B]'
              }`}
            >
              {isConfigured ? 'SUPABASE LIVE' : 'SETUP NEEDED'}
            </span>
          </div>

          {/* Setup banner when .env keys are missing */}
          {!isConfigured && (
            <div className="rounded-2xl border border-[#F59E0B]/40 bg-[#F59E0B]/10 p-3.5 text-xs text-[#FDE68A] space-y-1.5">
              <p className="font-bold flex items-center gap-1.5 text-[#F59E0B]">
                <AlertTriangle className="h-4 w-4 shrink-0" />
                Connect Your Supabase Project
              </p>
              <p className="text-[11px] leading-relaxed text-[#FDE68A]/85">
                Copy <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[#C6FF00]">.env.example</code> to{' '}
                <code className="rounded bg-black/40 px-1 py-0.5 font-mono text-[#C6FF00]">.env</code> and add{' '}
                <code className="rounded bg-black/40 px-1 py-0.5 font-mono">VITE_SUPABASE_URL</code> +{' '}
                <code className="rounded bg-black/40 px-1 py-0.5 font-mono">VITE_SUPABASE_ANON_KEY</code>, then run{' '}
                <code className="rounded bg-black/40 px-1 py-0.5 font-mono">supabase/schema.sql</code>.
              </p>
            </div>
          )}

          {errorMsg && (
            <div className="rounded-xl border border-[#EF4444]/40 bg-[#EF4444]/12 px-3.5 py-2.5 text-xs text-[#FCA5A5] flex items-start gap-2">
              <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5 text-[#EF4444]" />
              <span>{errorMsg}</span>
            </div>
          )}

          {successMsg && (
            <div className="rounded-xl border border-[#C6FF00]/40 bg-[#C6FF00]/12 px-3.5 py-2.5 text-xs text-[#C6FF00] flex items-start gap-2">
              <CheckCircle2 className="h-4 w-4 shrink-0 mt-0.5" />
              <span>{successMsg}</span>
            </div>
          )}

          <form onSubmit={mode === 'login' ? handleLogin : handleReset} className="space-y-4">
            <div>
              <label className="mb-1.5 block text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                Admin Email
              </label>
              <div className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#0D1016] px-3.5 py-2.5 focus-within:border-[#C6FF00] transition-colors">
                <Mail className="h-4 w-4 text-[#94A3B8] shrink-0" />
                <input
                  type="email"
                  autoComplete="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="admin@muscleslayer.in"
                  className="w-full bg-transparent text-sm text-[#F5F7FA] placeholder-[#64748B] focus:outline-none"
                />
              </div>
            </div>

            {mode === 'login' && (
              <div>
                <div className="mb-1.5 flex items-center justify-between">
                  <label className="text-xs font-semibold uppercase tracking-wider text-[#94A3B8]">
                    Password
                  </label>
                  <button
                    type="button"
                    onClick={() => {
                      setMode('reset');
                      setErrorMsg(null);
                      setSuccessMsg(null);
                    }}
                    className="text-[11px] font-semibold text-[#C6FF00] hover:underline"
                  >
                    Forgot password?
                  </button>
                </div>
                <div className="flex items-center gap-2.5 rounded-xl border border-white/12 bg-[#0D1016] px-3.5 py-2.5 focus-within:border-[#C6FF00] transition-colors">
                  <Lock className="h-4 w-4 text-[#94A3B8] shrink-0" />
                  <input
                    type={showPassword ? 'text' : 'password'}
                    autoComplete="current-password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter your password"
                    className="w-full bg-transparent text-sm text-[#F5F7FA] placeholder-[#64748B] focus:outline-none"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((s) => !s)}
                    className="text-[#94A3B8] hover:text-white transition-colors"
                    aria-label={showPassword ? 'Hide password' : 'Show password'}
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>
            )}

            <button
              type="submit"
              disabled={loading || !isConfigured}
              className="w-full flex items-center justify-center gap-2 rounded-xl bg-[#C6FF00] hover:bg-[#b5eb00] disabled:opacity-50 disabled:cursor-not-allowed py-3 text-sm font-extrabold text-[#090B0E] transition-all active:scale-95 volt-button-glow"
            >
              {loading ? (
                <span className="h-4 w-4 rounded-full border-2 border-[#090B0E]/30 border-t-[#090B0E] animate-spin" />
              ) : mode === 'login' ? (
                <>
                  Sign In to Command Deck <ArrowRight className="h-4 w-4" />
                </>
              ) : (
                'Send Recovery Link'
              )}
            </button>

            {mode === 'reset' && (
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg(null);
                  setSuccessMsg(null);
                }}
                className="w-full text-center text-xs font-semibold text-[#94A3B8] hover:text-white"
              >
                ← Back to Sign In
              </button>
            )}
          </form>

          {/* Local preview button ONLY shown when Supabase keys are not yet configured */}
          {!isConfigured && (
            <div className="border-t border-white/8 pt-4">
              <button
                type="button"
                onClick={onContinuePreview}
                className="w-full rounded-xl border border-white/12 bg-[#191E26] hover:bg-[#222933] py-2.5 text-xs font-bold text-[#F5F7FA] transition-colors"
              >
                Preview Dashboard Locally (Until Supabase Is Connected)
              </button>
              <p className="mt-2 text-center text-[10px] text-[#64748B]">
                This button disappears automatically once your Supabase keys are configured.
              </p>
            </div>
          )}
        </motion.div>

        <p className="text-center font-mono text-[10px] text-[#64748B]">
          Protected by Supabase Auth • Passwords are encrypted &amp; never stored in frontend code.
        </p>
      </div>
    </div>
  );
};
