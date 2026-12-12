
import {
  ArrowLeft,
  Ticket,
  CalendarDays,
  Search,
  CircleHelp,
} from "lucide-react";
import Navbar from "../components/common/Navbar";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0B1020] text-white relative overflow-hidden flex flex-col">

      {/* Background glows */}
      <div className="absolute -top-48 -left-40 w-[500px] h-[500px] bg-purple-700/20 blur-[150px] rounded-full pointer-events-none" />
      <div className="absolute -bottom-40 -right-40 w-[500px] h-[500px] bg-blue-600/20 blur-[150px] rounded-full pointer-events-none" />

      {/* Navbar */}
      <Navbar />

      {/* Main */}
      <main className="relative z-10 flex-1 flex items-center">

        <div className="max-w-7xl mx-auto w-full px-6 lg:px-10 py-20">

          <div className="grid lg:grid-cols-2 gap-16 items-center">

            {/* Left content */}
            <div>

              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-purple-500/10 border border-purple-400/20 text-purple-300 text-sm mb-8">
                <span className="w-2 h-2 rounded-full bg-purple-400 animate-pulse" />
                Page not found
              </div>

              <h1 className="text-[120px] sm:text-[160px] leading-none font-extrabold tracking-tighter">
                <span className="bg-gradient-to-r from-white via-purple-200 to-blue-400 bg-clip-text text-transparent">
                  404
                </span>
              </h1>

              <h2 className="text-3xl sm:text-4xl font-bold mt-5 tracking-tight">
                Oops! This page is missing.
              </h2>

              <p className="text-slate-400 text-base sm:text-lg leading-8 mt-5 max-w-lg">
                Looks like this event has left the stage.
                The page you're looking for might have been
                moved, deleted, or never existed.
              </p>

              {/* Actions */}
              <div className="flex flex-wrap items-center gap-6 mt-10">

                <a
                  href="/events"
                  className="inline-flex items-center gap-3 px-7 py-4 rounded-full bg-gradient-to-r from-purple-600 to-blue-600 hover:from-purple-500 hover:to-blue-500 font-semibold text-sm shadow-lg shadow-purple-900/30 transition-all group"
                >
                  <ArrowLeft size={18} className="group-hover:-translate-x-1 transition-transform" />
                  Back to Events
                </a>

                <a
                  href="/"
                  className="text-sm font-medium text-slate-300 hover:text-white transition"
                >
                  Go to Homepage →
                </a>

              </div>
            </div>

            {/* Right illustration */}
            <div className="relative flex items-center justify-center min-h-[350px]">

              {/* Orbit */}
              <div className="absolute w-[320px] h-[320px] sm:w-[420px] sm:h-[420px] border border-purple-500/20 rounded-full" />

              <div className="absolute w-[260px] h-[260px] sm:w-[350px] sm:h-[350px] border border-blue-500/20 rounded-full" />

              {/* Glow */}
              <div className="absolute w-64 h-64 bg-purple-600/20 blur-[100px] rounded-full" />

              {/* Floating ticket */}
              <div className="relative z-10 -rotate-12 animate-[float_5s_ease-in-out_infinite]">
                <div className="w-64 h-40 sm:w-80 sm:h-48 rounded-3xl bg-gradient-to-br from-purple-600 via-indigo-600 to-blue-600 p-6 shadow-[0_25px_80px_rgba(79,70,229,0.4)] relative overflow-hidden">

                  <div className="absolute inset-0 bg-gradient-to-tr from-white/10 to-transparent" />

                  <div className="relative h-full flex flex-col items-center justify-center">
                    <Ticket size={55} strokeWidth={1.5} />
                    <span className="text-3xl font-bold mt-3 tracking-widest">
                      404
                    </span>
                    <span className="text-xs text-white/60 tracking-[0.3em] mt-1">
                      LOST TICKET
                    </span>
                  </div>

                  {/* Decorative circles */}
                  <div className="absolute -left-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0B1020]" />
                  <div className="absolute -right-4 top-1/2 -translate-y-1/2 w-8 h-8 rounded-full bg-[#0B1020]" />
                </div>
              </div>

              {/* Floating sparkles */}
              <div className="absolute top-12 right-16 text-blue-400 text-3xl animate-pulse">
                ✦
              </div>
              <div className="absolute bottom-16 left-12 text-purple-400 text-2xl animate-pulse">
                ✧
              </div>
              <div className="absolute top-28 left-16 w-2 h-2 rounded-full bg-blue-400 shadow-[0_0_15px_5px_rgba(59,130,246,0.4)]" />

              <div className="absolute bottom-5 w-64 h-4 bg-blue-600/30 blur-2xl rounded-full" />

            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 border-t border-white/[0.06]">
        <div className="max-w-7xl mx-auto px-6 lg:px-10 py-8">

          <div className="grid sm:grid-cols-3 gap-8">

            <a href="/events" className="flex items-center gap-4 group">
              <CalendarDays size={30} className="text-slate-400 group-hover:text-purple-400 transition" />
              <div>
                <p className="text-sm font-semibold">Explore Events</p>
                <p className="text-xs text-slate-500 mt-1">
                  Discover amazing events
                </p>
              </div>
            </a>

            <a href="/events" className="flex items-center gap-4 group">
              <Search size={30} className="text-slate-400 group-hover:text-purple-400 transition" />
              <div>
                <p className="text-sm font-semibold">Search Again</p>
                <p className="text-xs text-slate-500 mt-1">
                  Find what you're looking for
                </p>
              </div>
            </a>

            <a href="/help" className="flex items-center gap-4 group">
              <CircleHelp size={30} className="text-slate-400 group-hover:text-purple-400 transition" />
              <div>
                <p className="text-sm font-semibold">Get Help</p>
                <p className="text-xs text-slate-500 mt-1">
                  Visit our help center
                </p>
              </div>
            </a>

          </div>
        </div>
      </footer>

      {/* Floating animation */}
      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0) rotate(-12deg); }
          50% { transform: translateY(-18px) rotate(-8deg); }
        }
      `}</style>

    </div>
  );
}
