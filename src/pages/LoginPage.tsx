import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { LinkPulseLogo } from '../components/LinkPulseLogo';
import { useAuth } from '../context/AuthContext';

export const LoginPage: React.FC = () => {
  const navigate = useNavigate();
  const { login } = useAuth();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }

    setSubmitting(true);
    const res = await login({ email, password });
    setSubmitting(false);

    if (!res.ok) {
      setError(res.error ?? 'Invalid credentials.');
      return;
    }

    navigate('/app/shortener', { replace: true });
  };

  return (
    <div className="min-h-screen bg-[#F5F6F0] bg-arch-grid text-[#141513] flex flex-col justify-between px-5 py-8 md:px-10">
      <div className="mx-auto w-full max-w-[1440px] flex items-center justify-between">
        <Link to="/" className="inline-flex items-center">
          <LinkPulseLogo variant="dark" className="text-2xl" />
        </Link>
        <Link
          to="/"
          className="inline-flex items-center gap-1.5 font-mono text-xs uppercase tracking-[0.14em] text-[#141513]/70 hover:text-[#141513]"
        >
          <ArrowLeft className="w-3.5 h-3.5" /> Back to Home
        </Link>
      </div>

      <motion.div
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className="mx-auto w-full max-w-md my-12 bg-[#FFFFFF] border border-[#141513]/20 p-7 md:p-10 shadow-[0_24px_60px_rgba(20,21,19,0.06)]"
      >
        <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#141513]/50 mb-2">
          AUTHENTICATION // SIGN IN
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Welcome back.
        </h1>
        <p className="text-sm text-[#141513]/65 mt-1.5">
          Sign in to access your LinkPulse workspace.
        </p>

        {error && (
          <div className="mt-5 p-3.5 border border-red-500/35 bg-red-50 text-red-700 font-mono text-xs">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div>
            <label
              htmlFor="login-email"
              className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#141513]/65 mb-1.5"
            >
              Email
            </label>
            <input
              id="login-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@company.com"
              className="w-full px-4 py-3 bg-[#F5F6F0]/60 border border-[#141513]/20 focus:border-[#141513] focus:bg-[#FFFFFF] focus:outline-none text-sm"
            />
          </div>

          <div>
            <label
              htmlFor="login-password"
              className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#141513]/65 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="login-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Enter your password"
                className="w-full px-4 py-3 pr-11 bg-[#F5F6F0]/60 border border-[#141513]/20 focus:border-[#141513] focus:bg-[#FFFFFF] focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? 'Hide password' : 'Show password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#141513]/50 hover:text-[#141513]"
              >
                {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#141513] text-[#F5F6F0] hover:bg-[#C8FF2E] hover:text-[#141513] transition-colors font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>{submitting ? 'Signing in...' : 'Sign In'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#141513]/12 flex items-center justify-between text-xs font-mono text-[#141513]/65">
          <span>New to LinkPulse?</span>
          <Link to="/signup" className="underline font-semibold text-[#141513]">
            Create an account
          </Link>
        </div>
      </motion.div>

      <div className="mx-auto w-full max-w-[1440px] font-mono text-[11px] text-[#141513]/45 flex justify-between">
        <span>LINKPULSE // FREE PLATFORM</span>
        <span>SESSION ADAPTER READY</span>
      </div>
    </div>
  );
};
