import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Send, AlertCircle, CheckCircle, FilePlus2 } from "lucide-react";
import { apiFetch } from "../api";

const INK = "#0b1b3a";

function SubmitGrievance() {
  const navigate = useNavigate();

  const [complaint, setComplaint] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!complaint.trim()) {
      setError("Please enter your grievance.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      // apiFetch adds the login token; the server saves the grievance
      // under the logged-in employee's account.
      const data = await apiFetch("/api/grievances/analyze", {
        method: "POST",
        body: JSON.stringify({ complaint }),
      });

      // The grievance is saved. Show the thank-you page right away;
      // the analysis keeps running on the server.
      navigate("/thank-you", {
        replace: true,
        state: { grievanceId: data.grievance._id },
      });
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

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
      <div className="relative z-10 min-h-[calc(100vh-1.5rem)] md:min-h-[calc(100vh-4rem)] rounded-[28px] border border-white/80 bg-white/75 backdrop-blur-xl shadow-[0_30px_80px_rgba(37,99,235,0.18)] p-6 md:p-10">
        <div className="mx-auto max-w-3xl">
          {/* Employees have no dashboard, so this goes to their own list */}
          <button
            onClick={() => navigate("/grievances")}
            className="mb-8 text-[13px] font-medium text-blue-600 hover:text-blue-800 transition"
          >
            ← My Grievances
          </button>

          {/* Hero */}
          <div className="mb-10 text-center">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-100 shadow-sm text-[11px] font-medium text-slate-600">
              <FilePlus2 size={12} className="text-blue-600" />
              Submit Grievance
            </span>

            <h1 className="serif mt-5 text-4xl leading-[1.02] md:text-6xl">
              Submit a Grievance
            </h1>
            <p className="mx-auto mt-4 max-w-md text-[13px] leading-relaxed text-slate-500">
              Describe your workplace concern. Our system will analyze it
              and assign a category and priority.
            </p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="rounded-2xl border border-slate-100 bg-gradient-to-b from-sky-50/80 via-white to-white p-6 shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_30px_rgba(59,130,246,0.07)] md:p-8"
          >
            <label
              htmlFor="complaint"
              className="mb-3 block text-[13px] font-medium"
            >
              Describe your grievance
            </label>

            <textarea
              id="complaint"
              value={complaint}
              onChange={(e) => setComplaint(e.target.value)}
              placeholder="Example: My salary has not been credited for the last two months..."
              rows={8}
              className="w-full resize-y rounded-xl border border-slate-200 bg-white p-4 text-[13px] leading-relaxed outline-none placeholder:text-slate-400 transition focus:border-blue-400 focus:ring-4 focus:ring-blue-100"
            />

            <p className="mt-2 text-[11px] text-slate-400">
              Provide clear details so the system can analyze your concern.
            </p>

            {error && (
              <div
                role="alert"
                className="mt-4 flex items-center gap-2 rounded-xl border border-rose-100 bg-rose-50 p-3 text-[13px] text-rose-600"
              >
                <AlertCircle size={18} />
                {error}
              </div>
            )}

            <button
              type="submit"
              disabled={loading}
              className="mt-6 flex w-full items-center justify-center gap-2 rounded-xl bg-blue-600 px-5 py-3 text-[13px] font-semibold text-white shadow-[0_0_0_4px_rgba(37,99,235,0.14),0_10px_24px_rgba(37,99,235,0.35)] transition hover:bg-blue-700 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600 disabled:cursor-not-allowed disabled:opacity-50 disabled:shadow-none"
            >
              {loading ? (
                "Submitting grievance..."
              ) : (
                <>
                  <Send size={16} />
                  Submit Grievance
                </>
              )}
            </button>
          </form>

          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-sky-100 bg-sky-50/70 p-4 text-[12px] leading-relaxed text-slate-500">
            <CheckCircle size={18} className="mt-0.5 shrink-0 text-blue-600" />
            Your grievance is saved as soon as you submit it. Our system then
            analyzes it in the background and the HR team will review it.
          </div>
        </div>
      </div>
    </div>
  );
}

export default SubmitGrievance;