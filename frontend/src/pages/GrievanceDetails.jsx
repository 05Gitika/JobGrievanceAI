import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import {
  ArrowLeft,
  Brain,
  Clock,
} from "lucide-react";
import { apiFetch } from "../api";
import { useAuth } from "../context/AuthContext";

function GrievanceDetails() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();

  // Only HR can change status and see the internal HR guidance
  const isHR = user?.role === "hr";

  const [grievance, setGrievance] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updating, setUpdating] = useState(false);

  const fetchGrievance = async () => {
    try {
      setLoading(true);
      setError("");

      // apiFetch adds the login token. If this grievance belongs to another
      // employee, the server answers "Grievance not found".
      const data = await apiFetch(`/api/grievances/${id}`);

      setGrievance(data.grievance || data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrievance();
  }, [id]);

  const isProcessing = grievance?.analysisStatus === "processing";

  // While the analysis runs in the background, quietly re-check every 4 seconds
  useEffect(() => {
    if (!isProcessing) return;

    const timer = setInterval(async () => {
      try {
        const data = await apiFetch(`/api/grievances/${id}`);
        setGrievance(data.grievance || data);
      } catch {
        // ignore and try again on the next tick
      }
    }, 4000);

    return () => clearInterval(timer);
  }, [isProcessing, id]);

  const updateStatus = async (newStatus) => {
    try {
      setUpdating(true);
      setError("");

      // The server only accepts this from HR accounts
      await apiFetch(`/api/grievances/${id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: newStatus }),
      });

      await fetchGrievance();
    } catch (err) {
      setError(err.message);
    } finally {
      setUpdating(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-[#080d1b] p-10 text-center text-gray-400">
        Loading grievance details...
      </div>
    );
  }

  if (error && !grievance) {
    return (
      <div className="min-h-screen bg-[#080d1b] p-10 text-center text-red-400">
        {error}
        <button onClick={() => navigate("/grievances")} className="mt-5 block mx-auto text-blue-400">
          {isHR ? "Back to grievances" : "Back to my grievances"}
        </button>
      </div>
    );
  }

  if (!grievance) return null;

  const analysis = grievance.geminiAnalysis;
  const placeholder = isProcessing ? "Analyzing..." : "N/A";

  return (
    <div className="min-h-screen bg-[#080d1b] p-6 text-white md:p-10">
      <div className="mx-auto max-w-5xl">

        <button
          onClick={() => navigate("/grievances")}
          className="mb-7 flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
        >
          <ArrowLeft size={17} />
          {isHR ? "Back to All Grievances" : "Back to My Grievances"}
        </button>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-2 text-sm text-gray-400">
              Grievance ID: {grievance._id}
            </p>
            <h1 className="text-3xl font-bold">Grievance Details</h1>
          </div>

          <span className="rounded-full bg-blue-500/10 px-4 py-2 text-sm text-blue-300">
            {grievance.status}
          </span>
        </div>

        {error && (
          <div className="mb-5 rounded-xl border border-red-500/20 bg-red-500/10 p-4 text-sm text-red-300">
            {error}
          </div>
        )}

        {/* Original complaint */}
        <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.05] p-6">
          <h2 className="mb-4 text-lg font-semibold">
            {isHR ? "Employee Complaint" : "Your Complaint"}
          </h2>
          <p className="leading-7 text-gray-300">
            {grievance.complaint}
          </p>
        </section>

        {/* ML analysis */}
        <section className="mb-6 rounded-2xl border border-white/10 bg-white/[0.05] p-6">
          <div className="mb-5 flex items-center gap-3">
            <Brain className="text-blue-400" size={22} />
            <h2 className="text-lg font-semibold">ML Analysis</h2>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            <div className="rounded-xl bg-white/[0.04] p-4">
              <p className="text-sm text-gray-400">Category</p>
              <p className="mt-2 font-semibold">{grievance.category || placeholder}</p>
            </div>

            <div className="rounded-xl bg-white/[0.04] p-4">
              <p className="text-sm text-gray-400">Confidence</p>
              <p className="mt-2 font-semibold">
                {grievance.confidence ?? placeholder}
                {grievance.confidence != null ? "%" : ""}
              </p>
            </div>

            <div className="rounded-xl bg-white/[0.04] p-4">
              <p className="text-sm text-gray-400">Priority</p>
              <p className="mt-2 font-semibold">{grievance.priority || placeholder}</p>
            </div>

            <div className="rounded-xl bg-white/[0.04] p-4">
              <p className="text-sm text-gray-400">Sentiment</p>
              <p className="mt-2 font-semibold">{grievance.sentiment || placeholder}</p>
            </div>
          </div>
        </section>

        {/* Gemini analysis */}
        <section className="mb-6 rounded-2xl border border-violet-400/20 bg-violet-500/[0.05] p-6">
          <div className="mb-5 flex items-center gap-3">
            <Brain className="text-violet-400" size={22} />
            <h2 className="text-lg font-semibold">Gemini AI Insights</h2>
          </div>

          {isProcessing ? (
            <div className="rounded-xl bg-white/[0.04] p-5">
              <p className="font-medium text-blue-300">
                Analysis in progress...
              </p>
              <p className="mt-2 text-sm text-gray-400">
                Your grievance has been registered. The AI analysis is still
                running and this page will update automatically when it is ready.
              </p>
            </div>
          ) : !analysis ? (
            <div className="rounded-xl bg-white/[0.04] p-5">
              <p className="font-medium text-yellow-300">
                AI analysis currently unavailable
              </p>
              <p className="mt-2 text-sm text-gray-400">
                {grievance.analysisStatus === "failed"
                  ? "The automatic analysis could not be completed, but the grievance is registered and the HR team will still review it."
                  : "The ML analysis was saved successfully, but Gemini did not return additional insights. This can happen when the AI service is temporarily unavailable."}
              </p>
            </div>
          ) : (
            <div className="space-y-5">
              <div>
                <h3 className="mb-2 font-medium text-violet-300">Summary</h3>
                <p className="text-sm leading-7 text-gray-300">
                  {analysis.summary || "No summary available."}
                </p>
              </div>

              <div>
                <h3 className="mb-2 font-medium text-violet-300">Key Issues</h3>
                {analysis.keyIssues?.length ? (
                  <ul className="list-inside list-disc space-y-2 text-sm text-gray-300">
                    {analysis.keyIssues.map((issue, index) => (
                      <li key={index}>{issue}</li>
                    ))}
                  </ul>
                ) : (
                  <p className="text-sm text-gray-400">No key issues available.</p>
                )}
              </div>

              {/* Internal guidance for the HR team: not shown to employees */}
              {isHR && (
                <>
                  <div>
                    <h3 className="mb-2 font-medium text-violet-300">
                      Urgency Explanation
                    </h3>
                    <p className="text-sm leading-7 text-gray-300">
                      {analysis.urgencyExplanation || "Not available."}
                    </p>
                  </div>

                  <div>
                    <h3 className="mb-2 font-medium text-violet-300">
                      Suggested HR Action
                    </h3>
                    <p className="text-sm leading-7 text-gray-300">
                      {analysis.suggestedHrAction || "Not available."}
                    </p>
                  </div>

                  <div>
                    <h3 className="mb-2 font-medium text-violet-300">
                      Resolution Steps
                    </h3>
                    {analysis.resolutionSteps?.length ? (
                      <ol className="list-inside list-decimal space-y-2 text-sm text-gray-300">
                        {analysis.resolutionSteps.map((step, index) => (
                          <li key={index}>{step}</li>
                        ))}
                      </ol>
                    ) : (
                      <p className="text-sm text-gray-400">
                        No resolution steps available.
                      </p>
                    )}
                  </div>
                </>
              )}
            </div>
          )}
        </section>

        {/* Update status: HR only */}
        {isHR ? (
          <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6">
            <div className="mb-5 flex items-center gap-3">
              <Clock className="text-blue-400" size={21} />
              <h2 className="text-lg font-semibold">Manage Grievance Status</h2>
            </div>

            <div className="flex flex-wrap gap-3">
              {["Pending", "In Progress", "Resolved"].map((status) => (
                <button
                  key={status}
                  disabled={updating || grievance.status === status}
                  onClick={() => updateStatus(status)}
                  className="rounded-xl border border-white/10 bg-white/[0.05] px-5 py-3 text-sm transition hover:bg-blue-500/20 disabled:cursor-not-allowed disabled:opacity-40"
                >
                  {status}
                </button>
              ))}
            </div>

            {updating && (
              <p className="mt-4 text-sm text-gray-400">
                Updating status...
              </p>
            )}
          </section>
        ) : (
          <section className="rounded-2xl border border-white/10 bg-white/[0.05] p-6">
            <div className="mb-3 flex items-center gap-3">
              <Clock className="text-blue-400" size={21} />
              <h2 className="text-lg font-semibold">Status</h2>
            </div>
            <p className="text-sm leading-7 text-gray-300">
              Your grievance is currently{" "}
              <span className="font-semibold text-blue-300">{grievance.status}</span>.
              The HR team will update this as they review it.
            </p>
          </section>
        )}

      </div>
    </div>
  );
}

export default GrievanceDetails;