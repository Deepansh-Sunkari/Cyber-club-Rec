/**
 * LoginPage — Authentication entry point.
 *
 * Premium glassmorphism design with gradient background,
 * animated form, and responsive layout. Connects to Cognito in Sprint 2.
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { signIn } from 'aws-amplify/auth';
import { ScanFace, Mail, Lock, Eye, EyeOff, ArrowRight } from 'lucide-react';
import { cn } from '@/shared/lib/utils';
import { APP_NAME, ROUTES } from '@/shared/lib/constants';

interface LoginPageProps {
  onLogin: (email: string, role: string) => void;
}

export function LoginPage({ onLogin }: LoginPageProps) {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError('');

    try {
      // Connects to AWS Cognito
      await signIn({ username: email, password });
      
      // The Hub listener in App.tsx will detect the login and update the global state.
      // We still pass a basic fallback role for local testing if needed, but App.tsx 
      // will fetch the real user attributes.
      onLogin(email, 'STUDENT');
    } catch (err: any) {
      setError(err.message || 'Incorrect email or password.');
    } finally {
      setIsLoading(false);
    }
  };

  const demoAccounts = [
    { label: 'Super Admin', email: 'admin@smartattend.edu' },
    { label: 'Principal', email: 'principal@college.edu' },
    { label: 'HOD', email: 'hod.cs@college.edu' },
    { label: 'Faculty', email: 'faculty@college.edu' },
    { label: 'Student', email: 'student@college.edu' },
  ];

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden">
      {/* Animated background gradients */}
      <div className="absolute inset-0 bg-[var(--color-surface-base)]">
        <div className="absolute top-0 left-1/4 w-96 h-96 rounded-full bg-brand-500/8 blur-3xl animate-pulse" />
        <div className="absolute bottom-0 right-1/4 w-96 h-96 rounded-full bg-purple-500/6 blur-3xl animate-pulse" style={{ animationDelay: '1s' }} />
        <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] rounded-full bg-cyan-500/4 blur-3xl" />
      </div>

      <motion.div
        initial={{ opacity: 0, y: 24 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6 }}
        className="relative w-full max-w-md"
      >
        {/* Logo + Title */}
        <div className="text-center mb-8">
          <motion.div
            initial={{ scale: 0.8, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            transition={{ duration: 0.4 }}
            className="inline-flex items-center justify-center w-16 h-16 rounded-2xl gradient-brand shadow-xl shadow-brand-500/20 mb-4"
          >
            <ScanFace className="w-8 h-8 text-white" />
          </motion.div>
          <h1 className="text-2xl font-bold tracking-tight">{APP_NAME}</h1>
          <p className="text-sm text-[var(--color-text-secondary)] mt-1">
            Intelligent Attendance System
          </p>
        </div>

        {/* Login Card */}
        <div className="glass-card p-8">
          <form onSubmit={handleSubmit} className="space-y-5">
            {error && (
              <div className="p-3 bg-red-500/10 border border-red-500/20 text-red-500 text-sm rounded-xl text-center">
                {error}
              </div>
            )}
            <div>
              <label htmlFor="email" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                Email Address
              </label>
              <div className="relative">
                <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[var(--color-text-muted)]" />
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@college.edu"
                  required
                  className="w-full pl-11 pr-4 py-3 rounded-xl bg-white/[0.04] border border-[var(--color-border-default)] text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-brand-500/50 focus:bg-white/[0.06] transition-all duration-200"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="block text-sm font-medium text-[var(--color-text-secondary)] mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4.5 h-4.5 text-[var(--color-text-muted)]" />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter your password"
                  required
                  className="w-full pl-11 pr-12 py-3 rounded-xl bg-white/[0.04] border border-[var(--color-border-default)] text-sm placeholder:text-[var(--color-text-muted)] focus:outline-none focus:border-brand-500/50 focus:bg-white/[0.06] transition-all duration-200"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-1/2 -translate-y-1/2 text-[var(--color-text-muted)] hover:text-[var(--color-text-primary)] transition-colors"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff className="w-4.5 h-4.5" /> : <Eye className="w-4.5 h-4.5" />}
                </button>
              </div>
            </div>

            <div className="flex items-center justify-between text-sm">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  className="w-4 h-4 rounded border-[var(--color-border-default)] bg-white/[0.04] text-brand-500 focus:ring-brand-500/30 focus:ring-2"
                />
                <span className="text-[var(--color-text-secondary)]">Remember me</span>
              </label>
              <Link
                to={ROUTES.FORGOT_PASSWORD}
                className="text-brand-400 hover:text-brand-300 font-medium transition-colors"
              >
                Forgot password?
              </Link>
            </div>

            <button
              type="submit"
              disabled={isLoading}
              className={cn(
                'w-full flex items-center justify-center gap-2 py-3 rounded-xl text-sm font-semibold text-white gradient-brand shadow-lg shadow-brand-500/20 hover:shadow-brand-500/30 transition-all duration-200',
                isLoading ? 'opacity-70 cursor-not-allowed' : 'hover:opacity-95',
              )}
            >
              {isLoading ? (
                <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
              ) : (
                <>
                  Sign In
                  <ArrowRight className="w-4 h-4" />
                </>
              )}
            </button>
          </form>

          <div className="mt-6 text-center text-sm text-[var(--color-text-muted)]">
            Don&apos;t have an account?{' '}
            <Link to={ROUTES.REGISTER} className="text-brand-400 hover:text-brand-300 font-medium transition-colors">
              Register here
            </Link>
          </div>
        </div>

        {/* Demo Accounts (for development) */}
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 0.6 }}
          className="mt-6 glass-card p-4"
        >
          <p className="text-xs font-medium text-[var(--color-text-muted)] mb-3 text-center">
            Demo Accounts (click to autofill)
          </p>
          <div className="flex flex-wrap gap-2 justify-center">
            {demoAccounts.map((account) => (
              <button
                key={account.email}
                onClick={() => {
                  setEmail(account.email);
                  setPassword('Demo@12345');
                }}
                className="px-3 py-1.5 rounded-lg text-xs font-medium bg-white/[0.04] border border-[var(--color-border-default)] hover:border-brand-500/30 hover:bg-brand-500/5 text-[var(--color-text-secondary)] hover:text-brand-400 transition-all duration-200"
              >
                {account.label}
              </button>
            ))}
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
