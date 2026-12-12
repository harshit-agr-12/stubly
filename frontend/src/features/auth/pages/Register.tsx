
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  ArrowRight,
  CalendarDays,
  Eye,
  EyeOff,
  Ticket,
  Sparkles,
  Mail,
  Lock,
  User,
  Loader2,
} from "lucide-react";
import { useAuth } from "../../../hooks/useAuth";
import { getErrorMessage } from "../../../services/api";

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const { register } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (formData.password !== formData.confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setSubmitting(true);

    try {
      await register({
        name: formData.name.trim(),
        email: formData.email.trim(),
        password: formData.password,
      });
      navigate("/events", { replace: true });
    } catch (registerError) {
      setError(getErrorMessage(registerError));
    } finally {
      setSubmitting(false);
    }
  };

  const inputClass =
    "w-full bg-[#11182B] border border-white/[0.08] rounded-xl pl-11 pr-4 py-3.5 text-sm text-white placeholder:text-slate-500 outline-none transition-all focus:border-purple-500/70 focus:ring-2 focus:ring-purple-500/10";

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

        {/* Hero content */}
        <div className="relative max-w-lg">
          <div className="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300 text-xs mb-7">
            <Sparkles size={14} />
            Discover experiences worth remembering
          </div>

          <h1 className="text-5xl xl:text-6xl font-bold leading-[1.15] tracking-tight">
            Your next
            <span className="block bg-gradient-to-r from-purple-400 to-blue-400 bg-clip-text text-transparent">
              unforgettable
            </span>
            experience starts here.
          </h1>

          <p className="mt-6 text-slate-400 leading-7 max-w-md">
            Discover amazing events, book your tickets, and
            create memories that last a lifetime.
          </p>

          {/* Featured event card */}
          <div className="mt-12 p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08] backdrop-blur-xl max-w-md">
            <div className="flex items-center justify-between mb-4">
              <span className="text-xs text-slate-400 uppercase tracking-widest">
                Featured event
              </span>
              <span className="text-xs text-green-400 bg-green-400/10 px-2.5 py-1 rounded-full">
                Trending
              </span>
            </div>

            <div className="flex gap-4 items-center">
              <div className="w-16 h-16 shrink-0 rounded-xl bg-gradient-to-br from-purple-600 to-blue-600 flex items-center justify-center">
                <CalendarDays size={28} />
              </div>

              <div>
                <h3 className="font-semibold text-white">
                  Beyond The Music
                </h3>
                <p className="text-sm text-slate-400 mt-1">
                  Live Music · Mumbai
                </p>
                <p className="text-xs text-purple-300 mt-2">
                  Explore experiences →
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

          <div className="mb-8">
            <p className="text-purple-400 text-sm font-medium mb-3">
              GET STARTED
            </p>

            <h2 className="text-3xl font-bold tracking-tight">
              Create your account
            </h2>

            <p className="text-slate-400 text-sm mt-3">
              Join us and discover experiences you'll love.
            </p>
          </div>

          {/* Google signup placeholder */}
          <button
            type="button"
            className="w-full flex items-center justify-center gap-3 py-3.5 rounded-xl border border-white/10 bg-white/[0.03] hover:bg-white/[0.07] transition text-sm font-medium"
          >
            <span className="font-bold text-lg">G</span>
            Continue with Google
          </button>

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

          <form onSubmit={handleSubmit} className="space-y-5">

            {/* Name */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Full name
              </label>
              <div className="relative">
                <User className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  required
                  name="name"
                  value={formData.name}
                  onChange={handleChange}
                  placeholder="Enter your full name"
                  className={inputClass}
                />
              </div>
            </div>

            {/* Email */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Email address
              </label>
              <div className="relative">
                <Mail className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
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
              <label className="block text-sm font-medium mb-2">
                Password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  required
                  minLength={8}
                  type={showPassword ? "text" : "password"}
                  name="password"
                  value={formData.password}
                  onChange={handleChange}
                  placeholder="Create a password"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  {showPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
              <p className="text-xs text-slate-500 mt-2">
                Must be at least 8 characters.
              </p>
            </div>

            {/* Confirm password */}
            <div>
              <label className="block text-sm font-medium mb-2">
                Confirm password
              </label>
              <div className="relative">
                <Lock className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-500" size={18} />
                <input
                  required
                  type={showConfirmPassword ? "text" : "password"}
                  name="confirmPassword"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  placeholder="Confirm your password"
                  className={inputClass}
                />
                <button
                  type="button"
                  onClick={() => setShowConfirmPassword(!showConfirmPassword)}
                  className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                >
                  {showConfirmPassword ? <EyeOff size={18} /> : <Eye size={18} />}
                </button>
              </div>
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
                <ArrowRight size={18} className="group-hover:translate-x-1 transition-transform" />
              )}
              {submitting ? "Creating account…" : "Create account"}
            </button>

          </form>

          <p className="text-center text-sm text-slate-400 mt-8">
            Already have an account?{" "}
            <Link to="/login" className="text-purple-400 hover:text-purple-300 font-semibold">
              Sign in
            </Link>
          </p>

          <p className="text-center text-xs text-slate-600 mt-10">
            By creating an account, you agree to our{" "}
            <a href="/terms" className="text-slate-400 hover:text-white">Terms</a>
            {" "}and{" "}
            <a href="/privacy" className="text-slate-400 hover:text-white">Privacy Policy</a>.
          </p>

        </div>
      </div>
    </div>
  );
}
