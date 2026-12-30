import { Link, useLocation } from "react-router-dom";
import { CheckCircle2, Files, FilePlus2 } from "lucide-react";

const INK = "#0b1b3a";

function ThankYou() {
  const { state } = useLocation();
  const grievanceId = state?.grievanceId;

  return (
    <div
      className="min-h-screen relative overflow-hidden p-3 md:p-8"
      style={{
        fontFamily: "'Inter', system-ui, sans-serif",
        color: INK,
        background:
          "linear-gradient(180deg,#a9d3fb 0%,#cfe5fd 35%,#eaf3ff 70%,#f3f8ff 100%)",
      }}
    >
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Newsreader:opsz,wght@6..72,500;6..72,600&display=swap');
        .serif { font-family: 'Newsreader', Georgia, serif; font-weight: 600; letter-spacing: -0.03em; color: ${INK}; }
      `}</style>

      {/* Soft clouds */}
      <div className="fixed inset-0 pointer-events-none">
        <div className="absolute -top-24 -left-20 w-[34rem] h-72 bg-white/80 rounded-full blur-[90px]" />
        <div className="absolute top-1/3 -right-24 w-[30rem] h-64 bg-white/70 rounded-full blur-[100px]" />
        <div className="absolute -bottom-24 left-1/4 w-[36rem] h-72 bg-white/80 rounded-full blur-[100px]" />
      </div>

      {/* Window */}
      <div className="relative z-10 flex min-h-[calc(100vh-1.5rem)] md:min-h-[calc(100vh-4rem)] items-center justify-center rounded-[28px] border border-white/80 bg-white/75 backdrop-blur-xl shadow-[0_30px_80px_rgba(37,99,235,0.18)] p-6 md:p-10">
        <div className="mx-auto max-w-xl text-center">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-emerald-50 border border-emerald-100 shadow-[0_0_0_8px_rgba(16,185,129,0.08)]">
            <CheckCircle2 size={40} className="text-emerald-500" />
          </div>

          <h1 className="serif mt-7 text-4xl leading-[1.05] md:text-5xl">
            Thank you!
          </h1>

          <p className="mt-4 text-[15px] font-medium text-slate-700">
            Your grievance has been successfully registered.
          </p>

          <p className="mx-auto mt-3 max-w-md text-[13px] leading-relaxed text-slate-500">
            Our system is analyzing it in the background, and the HR team will
            review it shortly. You can track its status anytime from My
            Grievances.
          </p>

          {grievanceId && (
            <div className="mx-auto mt-6 inline-block rounded-xl border border-slate-100 bg-white px-5 py-3 shadow-sm">
              <p className="text-[11px] text-slate-400">Reference ID</p>
              <p className="mt-0.5 font-mono text-sm font-semibold tracking-wide text-slate-700">
                {grievanceId.slice(-6).toUpperCase()}
              </p>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <Link
              to="/grievances"
              className="flex items-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-[13px] font-semibold text-white shadow-[0_0_0_4px_rgba(37,99,235,0.14),0_10px_24px_rgba(37,99,235,0.35)] transition hover:bg-blue-700"
            >
              <Files size={16} />
              View My Grievances
            </Link>

            <Link
              to="/submit"
              className="flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-5 py-3 text-[13px] font-semibold text-slate-700 transition hover:bg-sky-50"
            >
              <FilePlus2 size={16} />
              Submit Another
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

export default ThankYou;