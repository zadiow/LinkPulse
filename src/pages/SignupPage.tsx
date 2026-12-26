import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, Eye, EyeOff } from 'lucide-react';
import { LinkPulseLogo } from '../components/LinkPulseLogo';
import { useAuth } from '../context/AuthContext';

interface FieldErrors {
  firstName?: string;
  lastName?: string;
  email?: string;
  password?: string;
  confirmPassword?: string;
  form?: string;
}

export const SignupPage: React.FC = () => {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [firstName, setFirstName] = useState('');
  const [lastName, setLastName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});
  const [submitting, setSubmitting] = useState(false);

  const validate = (): FieldErrors => {
    const next: FieldErrors = {};
    if (!firstName.trim()) next.firstName = 'First name is required.';
    if (!lastName.trim()) next.lastName = 'Last name is required.';

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!email.trim()) {
      next.email = 'Email is required.';
    } else if (!emailRegex.test(email.trim())) {
      next.email = 'Enter a valid email address.';
    }

    if (!password) {
      next.password = 'Password is required.';
    } else if (password.length < 8) {
      next.password = 'Password must be at least 8 characters.';
    }

    if (!confirmPassword) {
      next.confirmPassword = 'Please confirm your password.';
    } else if (confirmPassword !== password) {
      next.confirmPassword = 'Passwords do not match.';
    }

    return next;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validate();
    setErrors(validationErrors);
    if (Object.keys(validationErrors).length > 0) return;

    setSubmitting(true);
    const res = await signup({ firstName, lastName, email, password });
    setSubmitting(false);

    if (!res.ok) {
      setErrors({ form: res.error ?? 'Unable to create account.' });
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
        className="mx-auto w-full max-w-lg my-10 bg-[#FFFFFF] border border-[#141513]/20 p-7 md:p-10 shadow-[0_24px_60px_rgba(20,21,19,0.06)]"
      >
        <div className="font-mono text-[10px] tracking-[0.18em] uppercase text-[#141513]/50 mb-2">
          REGISTRATION // FREE ACCOUNT
        </div>
        <h1 className="font-display text-3xl font-bold tracking-tight">
          Create your account.
        </h1>
        <p className="text-sm text-[#141513]/65 mt-1.5">
          Full access to shortening, QR codes, and analytics—completely free.
        </p>

        {errors.form && (
          <div className="mt-5 p-3.5 border border-red-500/35 bg-red-50 text-red-700 font-mono text-xs">
            {errors.form}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4" noValidate>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label
                htmlFor="signup-first-name"
                className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#141513]/65 mb-1.5"
              >
                First Name
              </label>
              <input
                id="signup-first-name"
                type="text"
                value={firstName}
                onChange={(e) => setFirstName(e.target.value)}
                placeholder="Alex"
                className="w-full px-4 py-3 bg-[#F5F6F0]/60 border border-[#141513]/20 focus:border-[#141513] focus:bg-[#FFFFFF] focus:outline-none text-sm"
              />
              {errors.firstName && (
                <p className="mt-1 font-mono text-[11px] text-red-600">{errors.firstName}</p>
              )}
            </div>

            <div>
              <label
                htmlFor="signup-last-name"
                className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#141513]/65 mb-1.5"
              >
                Last Name
              </label>
              <input
                id="signup-last-name"
                type="text"
                value={lastName}
                onChange={(e) => setLastName(e.target.value)}
                placeholder="Morgan"
                className="w-full px-4 py-3 bg-[#F5F6F0]/60 border border-[#141513]/20 focus:border-[#141513] focus:bg-[#FFFFFF] focus:outline-none text-sm"
              />
              {errors.lastName && (
                <p className="mt-1 font-mono text-[11px] text-red-600">{errors.lastName}</p>
              )}
            </div>
          </div>

          <div>
            <label
              htmlFor="signup-email"
              className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#141513]/65 mb-1.5"
            >
              Email
            </label>
            <input
              id="signup-email"
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="alex@company.com"
              className="w-full px-4 py-3 bg-[#F5F6F0]/60 border border-[#141513]/20 focus:border-[#141513] focus:bg-[#FFFFFF] focus:outline-none text-sm"
            />
            {errors.email && (
              <p className="mt-1 font-mono text-[11px] text-red-600">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-password"
              className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#141513]/65 mb-1.5"
            >
              Password
            </label>
            <div className="relative">
              <input
                id="signup-password"
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Minimum 8 characters"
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
            {errors.password && (
              <p className="mt-1 font-mono text-[11px] text-red-600">{errors.password}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="signup-confirm-password"
              className="block font-mono text-[10px] tracking-[0.16em] uppercase text-[#141513]/65 mb-1.5"
            >
              Confirm Password
            </label>
            <div className="relative">
              <input
                id="signup-confirm-password"
                type={showConfirm ? 'text' : 'password'}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="Re-enter your password"
                className="w-full px-4 py-3 pr-11 bg-[#F5F6F0]/60 border border-[#141513]/20 focus:border-[#141513] focus:bg-[#FFFFFF] focus:outline-none text-sm"
              />
              <button
                type="button"
                onClick={() => setShowConfirm((prev) => !prev)}
                aria-label={showConfirm ? 'Hide confirm password' : 'Show confirm password'}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-[#141513]/50 hover:text-[#141513]"
              >
                {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
              </button>
            </div>
            {errors.confirmPassword && (
              <p className="mt-1 font-mono text-[11px] text-red-600">{errors.confirmPassword}</p>
            )}
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-3.5 bg-[#141513] text-[#F5F6F0] hover:bg-[#C8FF2E] hover:text-[#141513] transition-colors font-semibold text-sm flex items-center justify-center gap-2 cursor-pointer disabled:opacity-60"
          >
            <span>{submitting ? 'Creating account...' : 'Get Started Free'}</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </form>

        <div className="mt-6 pt-5 border-t border-[#141513]/12 flex items-center justify-between text-xs font-mono text-[#141513]/65">
          <span>Already have an account?</span>
          <Link to="/login" className="underline font-semibold text-[#141513]">
            Sign In
          </Link>
        </div>
      </motion.div>

      <div className="mx-auto w-full max-w-[1440px] font-mono text-[11px] text-[#141513]/45 flex justify-between">
        <span>LINKPULSE // FREE PLATFORM</span>
        <span>NO CREDIT CARD REQUIRED</span>
      </div>
    </div>
  );
};
