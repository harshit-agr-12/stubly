
import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  Eye,
  EyeOff,
  Mail,
  Lock,
  Ticket,
  Sparkles,
  CalendarDays,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";
import { getErrorMessage } from "../../../services/api";

export default function Login() {
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      await login(formData.email.trim(), formData.password);
      const from = (location.state as { from?: { pathname?: string } } | null)
        ?.from?.pathname;
      navigate(from ?? "/events", { replace: true });
    } catch (loginError) {
      setError(getErrorMessage(loginError));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-[#11182B] border border-white/[0.08] rounded-xl pl-11 pr-12 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition-all focus:border-purple-500/70 focus:ring-2 focus:ring-purple-500/10";

  return (
    <div className="min-h-screen bg-[#0B1020] text-white flex">

      {/* Left Panel */}
      <div className="hidden lg:flex w-1/2 relative overflow-hidden p-12 flex-col justify-between border-r border-white/[0.06]">

        {/* Background effects */}
        <div className="absolute -top-32 -left-20 w-96 h-96 bg-purple-600/20 blur-[120px] rounded-full" />
        <div className="absolute bottom-0 right-0 w-96 h-96 bg-blue-600/20 blur-[120px] rounded-full" />

        {/* Logo */}
        <div className="relative flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
            <Ticket size={21} />
          </div>
          <span className="text-xl font-bold tracking-tight">
            Stubly<span className="text-purple-400">.</span>
          </span>
        </div>

        {/* Hero */}
        <div className="relative max-w-lg">

          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300 text-xs mb-7">
            <Sparkles size={14} />
            Every event has a story
          </div>

          <h1 className="text-5xl xl:text-6xl font-bold leading-[1.15] tracking-tight">
            Good times
            <span className="block bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              are waiting.
            </span>
          </h1>

          <p className="mt-6 text-slate-400 leading-7 max-w-md">
            Your favorite artists, unforgettable experiences,
            and exciting events are just one click away.
          </p>

          {/* Event card */}
          <div className="mt-12 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl max-w-md">

            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-slate-400 uppercase tracking-widest">
                Discover more
              </span>
              <span className="text-xs text-purple-300">
                Explore events →
              </span>
            </div>

            <div className="flex gap-4 items-center">
              <div className="w-16 h-16 shrink-0 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                <CalendarDays size={28} />
              </div>

              <div>
                <h3 className="font-semibold">
                  Your next adventure
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Concerts · Workshops · Experiences
                </p>
                <p className="text-xs text-purple-300 mt-2">
                  Find your next favorite event
                </p>
              </div>
            </div>
          </div>
        </div>

        <p className="relative text-xs text-slate-500">
          © 2026 Stubly. All rights reserved.
        </p>
      </div>

      {/* Right Panel */}
      <div className="flex-1 flex items-center justify-center px-6 py-12 sm:px-12">

        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex lg:hidden items-center gap-2 mb-12">
            <div className="w-9 h-9 rounded-lg bg-gradient-to-br from-purple-500 to-blue-500 flex items-center justify-center">
              <Ticket size={19} />
            </div>
            <span className="text-lg font-bold">
              Stubly<span className="text-purple-400">.</span>
            </span>
          </div>

          {/* Heading */}
          <div className="mb-8">
            <p className="text-purple-400 text-sm font-medium mb-3">
              WELCOME BACK
            </p>

            <h2 className="text-3xl font-bold tracking-tight">
              Sign in to your account
            </h2>

            <p className="text-slate-400 text-sm mt-3">
              Pick up where the excitement begins.
            </p>
          </div>

          {/* Google login placeholder */}
          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] transition text-sm font-medium"
          >
            <span className="font-bold text-lg">G</span>
            Continue with Google
          </button>

          {/* Divider */}
          <div className="flex items-center gap-4 my-7">
            <div className="h-px flex-1 bg-white/10" />
            <span className="text-xs text-slate-500">
              OR CONTINUE WITH EMAIL
            </span>
            <div className="h-px flex-1 bg-white/10" />
          </div>

          {error && (
            <div className="mb-5 flex items-start gap-2 rounded-xl border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-300">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {/* Login form */}
          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Email address
              </label>

              <div className="relative">
                <Mail
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  required
                  type="email"
                  name="email"
                  value={formData.email}
                  onChange={handleChange}
                  placeholder="you@example.com"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Password */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <label className="text-sm font-medium">
                  Password
                </label>

                <a
                  href="/forgot-password"
                  className="text-xs text-purple-400 hover:text-purple-300 transition"
                >
                  Forgot password?
                </a>
              </div>

              <div className="relative">
                <Lock
                  size={18}
                  className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500"
                />

                <input
                  required
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Enter your password"
                  className={inputClass}
                />

                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white transition"
                >
                  {showPassword ? (
                    <EyeOff size={18} />
                  ) : (
                    <Eye size={18} />
                  )}
                </button>
              </div>
            </div>

            {/* Remember me */}
            <div className="flex items-center gap-2">
              <input
                id="remember"
                type="checkbox"
                className="w-4 h-4 accent-purple-500 rounded"
              />
              <label
                htmlFor="remember"
                className="text-sm text-slate-400 cursor-pointer"
              >
                Remember me
              </label>
            </div>

            {/* Submit */}
            <button
              type="submit"
              disabled={submitting}
              className="w-full flex items-center justify-center gap-2 py-3.5 rounded-xl font-semibold text-sm bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 transition-all shadow-lg shadow-purple-900/20 group disabled:cursor-not-allowed disabled:opacity-60"
            >
              {submitting ? (
                <Loader2 size={18} className="animate-spin" />
              ) : (
                <ArrowRight
                  size={18}
                  className="group-hover:translate-x-1 transition-transform"
                />
              )}
              {submitting ? "Signing in…" : "Sign in"}
            </button>

          </form>

          {/* Register link */}
          <p className="text-center text-sm text-slate-400 mt-8">
            Don't have an account?{" "}
            <Link
              to="/register"
              className="text-purple-400 hover:text-purple-300 font-semibold"
            >
              Create account
            </Link>
          </p>

          <p className="text-center text-xs text-slate-600 mt-10">
            Secure sign-in · Your account, your experiences.
          </p>

        </div>
      </div>
    </div>
  );
}
