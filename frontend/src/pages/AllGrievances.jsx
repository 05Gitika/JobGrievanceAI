import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Search, RefreshCw, FilePlus2 } from "lucide-react";
import { apiFetch } from "../api";
import { useAuth } from "../context/AuthContext";

function AllGrievances() {
  const navigate = useNavigate();
  const { user } = useAuth();

  // HR sees every grievance; employees only see the ones they submitted
  // (the server enforces this, the UI just labels it correctly)
  const isHR = user?.role === "hr";

  // Shown while a new grievance is still being analyzed in the background
  const pendingLabel = (item) =>
    item.analysisStatus === "failed" ? "Not analyzed" : "Analyzing...";

  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [priority, setPriority] = useState("All");
  const [status, setStatus] = useState("All");

  const fetchGrievances = async () => {
    try {
      setLoading(true);
      setError("");

      // apiFetch adds the login token and throws a readable error on failure
      const data = await apiFetch("/api/grievances?limit=100");

      setGrievances(data.grievances || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchGrievances();
  }, []);

  const filteredGrievances = grievances.filter((item) => {
    const matchesSearch =
      item.complaint?.toLowerCase().includes(search.toLowerCase()) ||
      item.category?.toLowerCase().includes(search.toLowerCase());

    const matchesPriority =
      priority === "All" || item.priority === priority;

    const matchesStatus =
      status === "All" || item.status === status;

    return matchesSearch && matchesPriority && matchesStatus;
  });

  return (
    <div className="min-h-screen bg-[#080d1b] p-6 text-white md:p-10">
      <div className="mx-auto max-w-7xl">

        {/* HR goes back to the dashboard, employees back to the submit form */}
        <button
          onClick={() => navigate(isHR ? "/" : "/submit")}
          className="mb-7 flex items-center gap-2 text-sm text-blue-400 hover:text-blue-300"
        >
          <ArrowLeft size={17} />
          {isHR ? "Back to Dashboard" : "Back to Submit Grievance"}
        </button>

        <div className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold">
              {isHR ? "All Grievances" : "My Grievances"}
            </h1>
            <p className="mt-2 text-sm text-gray-400">
              {isHR
                ? "View and manage employee complaints."
                : "Track the complaints you have submitted."}
            </p>
          </div>

          <div className="flex items-center gap-3">
            {!isHR && (
              <button
                onClick={() => navigate("/submit")}
                className="flex items-center gap-2 rounded-xl bg-blue-600 px-4 py-3 text-sm font-medium hover:bg-blue-700"
              >
                <FilePlus2 size={16} />
                New Grievance
              </button>
            )}

            <button
              onClick={fetchGrievances}
              className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm hover:bg-white/10"
            >
              <RefreshCw size={16} />
              Refresh
            </button>
          </div>
        </div>

        <div className="mb-6 grid grid-cols-1 gap-4 md:grid-cols-3">
          <div className="relative">
            <Search
              size={18}
              className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400"
            />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search complaint or category..."
              className="w-full rounded-xl border border-white/10 bg-white/5 py-3 pl-11 pr-4 text-sm outline-none focus:border-blue-500"
            />
          </div>

          <select
            value={priority}
            onChange={(e) => setPriority(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm outline-none"
          >
            <option value="All">All Priorities</option>
            <option value="Critical">Critical</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            value={status}
            onChange={(e) => setStatus(e.target.value)}
            className="rounded-xl border border-white/10 bg-[#111827] px-4 py-3 text-sm outline-none"
          >
            <option value="All">All Statuses</option>
            <option value="Pending">Pending</option>
            <option value="In Progress">In Progress</option>
            <option value="Resolved">Resolved</option>
          </select>
        </div>

        <div className="mb-4 text-sm text-gray-400">
          Showing {filteredGrievances.length} of {grievances.length} grievances
        </div>

        <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/[0.05]">
          <table className="w-full min-w-[750px] text-left">
            <thead className="bg-white/[0.04] text-xs text-gray-400">
              <tr>
                <th className="px-6 py-4">ID</th>
                <th className="px-6 py-4">Complaint</th>
                <th className="px-6 py-4">Category</th>
                <th className="px-6 py-4">Priority</th>
                <th className="px-6 py-4">Status</th>
                <th className="px-6 py-4">Action</th>
              </tr>
            </thead>

            <tbody>
              {loading && (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-400">
                    Loading grievances...
                  </td>
                </tr>
              )}

              {!loading && error && (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-red-400">
                    {error}
                  </td>
                </tr>
              )}

              {/* Nothing at all yet (different message for employees) */}
              {!loading && !error && grievances.length === 0 && (
                <tr>
                  <td colSpan="6" className="py-10 text-center text-gray-400">
                    {isHR
                      ? "No grievances have been submitted yet."
                      : "You haven't submitted any grievances yet."}
                  </td>
                </tr>
              )}

              {/* Grievances exist, but filters/search hide them all */}
              {!loading &&
                !error &&
                grievances.length > 0 &&
                filteredGrievances.length === 0 && (
                  <tr>
                    <td colSpan="6" className="py-10 text-center text-gray-400">
                      No matching grievances found.
                    </td>
                  </tr>
                )}

              {!loading && !error && filteredGrievances.map((item) => (
                <tr
                  key={item._id}
                  className="border-t border-white/5 hover:bg-white/[0.03]"
                >
                  <td className="px-6 py-5 text-sm text-gray-400">
                    {item._id?.slice(-6)}
                  </td>

                  <td className="max-w-xs px-6 py-5 text-sm">
                    {item.complaint}
                  </td>

                  <td className="px-6 py-5 text-sm text-gray-400">
                    {item.category || pendingLabel(item)}
                  </td>

                  <td className="px-6 py-5 text-sm">
                    {item.priority || pendingLabel(item)}
                  </td>

                  <td className="px-6 py-5 text-sm">
                    {item.status}
                  </td>

                  <td className="px-6 py-5">
                    <button
                      onClick={() => navigate(`/grievances/${item._id}`)}
                      className="text-sm text-blue-400 hover:text-blue-300"
                    >
                      View details
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

      </div>
    </div>
  );
}

export default AllGrievances;