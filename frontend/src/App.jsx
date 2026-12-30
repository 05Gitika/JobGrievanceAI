import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  PieChart,
  Pie,
  Cell,
  Legend,
} from "recharts";
import {
  LayoutDashboard,
  Files,
  Settings,
  Bell,
  Search,
  Clock3,
  CheckCircle2,
  AlertTriangle,
  ChevronRight,
  Activity,
  Menu,
  LogOut,
} from "lucide-react";
import {
  Routes,
  Route,
  Link,
  Navigate,
  useNavigate,
  useLocation,
} from "react-router-dom";
import SubmitGrievance from "./pages/SubmitGrievance";
import ThankYou from "./pages/ThankYou";
import AllGrievances from "./pages/AllGrievances";
import GrievanceDetails from "./pages/GrievanceDetails";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ProtectedRoute from "./components/ProtectedRoute";
import { useAuth } from "./context/AuthContext";
import { apiFetch } from "./api";
import { useEffect, useState } from "react";

/* ---------- Design tokens (soft sky + serif headlines + white panels) ---------- */
const INK = "#0b1b3a";
const card =
  "rounded-2xl bg-white border border-slate-100 " +
  "shadow-[0_1px_2px_rgba(15,23,42,0.04),0_10px_30px_rgba(59,130,246,0.07)]";
const cloudCard = `${card} bg-gradient-to-b from-sky-50/80 via-white to-white`;
const navBase =
  "w-full flex items-center gap-2.5 px-2.5 py-2 rounded-lg text-[13px] transition";
const navIdle = `${navBase} text-slate-500 hover:bg-sky-50 hover:text-slate-900`;
const iconChip =
  "w-9 h-9 rounded-full bg-sky-50 border border-sky-100 text-blue-600 flex items-center justify-center";

const tooltipStyle = {
  backgroundColor: "#ffffff",
  border: "1px solid #e2e8f0",
  borderRadius: "12px",
  color: INK,
  boxShadow: "0 8px 24px rgba(59,130,246,0.12)",
  fontSize: 12,
};

const PRIORITY_COLORS = {
  Critical: "#ef4444",
  High: "#f97316",
  Medium: "#facc15",
  Low: "#22c55e",
  Unspecified: "#94a3b8", // not analyzed yet
};

const badge = (tone) =>
({
  red: "bg-rose-50 text-rose-600",
  yellow: "bg-amber-50 text-amber-600",
  green: "bg-emerald-50 text-emerald-600",
  blue: "bg-blue-50 text-blue-600",
}[tone]);

function Dashboard() {
  // 0. Logged-in user (this dashboard is only shown to HR)
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const firstName = (user?.name || "HR Team").split(" ")[0];
  const initials =
    (user?.name || "HR")
      .split(" ")
      .map((word) => word[0])
      .join("")
      .slice(0, 2)
      .toUpperCase();

  // 1. React state
  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [searchQuery, setSearchQuery] = useState(""); // what the HR user types
  const [notificationsOpen, setNotificationsOpen] = useState(false);

  // 2. Fetch grievances from Express backend (token is added by apiFetch)
  useEffect(() => {
    const fetchGrievances = async () => {
      try {
        setLoading(true);
        setError("");

        const data = await apiFetch("/api/grievances?limit=100");
        setGrievances(data.grievances || []);
      } catch (err) {
        setError(err.message);
      } finally {
        setLoading(false);
      }
    };

    fetchGrievances();
  }, []);

  // Filter grievances by complaint text or category
  const normalizedQuery = searchQuery.trim().toLowerCase();

  const notifications = grievances
    .filter(
      (g) =>
        g.priority === "Critical" ||
        g.priority === "High"
    )
    .sort(
      (a, b) =>
        new Date(b.createdAt) - new Date(a.createdAt)
    );

  const notificationCount = notifications.length;

  const filteredGrievances =
    normalizedQuery === ""
      ? grievances
      : grievances.filter(
        (g) =>
          (g.complaint || "").toLowerCase().includes(normalizedQuery) ||
          (g.category || "").toLowerCase().includes(normalizedQuery)
      );

  // 3. Calculate dashboard statistics
  const stats = [
    { title: "Total Grievances", value: grievances.length, icon: Files },
    {
      title: "Pending",
      value: grievances.filter((g) => g.status === "Pending").length,
      icon: Clock3,
    },
    {
      title: "High Priority",
      value: grievances.filter(
        (g) => g.priority === "High" || g.priority === "Critical"
      ).length,
      icon: AlertTriangle,
    },
    {
      title: "Resolved",
      value: grievances.filter((g) => g.status === "Resolved").length,
      icon: CheckCircle2,
    },
  ];

  // 4. Calculate resolution statistics
  const resolvedCount = grievances.filter((g) => g.status === "Resolved").length;
  const resolutionRate =
    grievances.length > 0
      ? Math.round((resolvedCount / grievances.length) * 100)
      : 0;
  const remainingCount = grievances.length - resolvedCount;

  // 5. Chart data
  const countBy = (key, seed = {}) => {
    const counts = { ...seed };
    grievances.forEach((g) => {
      const k = g[key] || "Unspecified";
      counts[k] = (counts[k] || 0) + 1;
    });
    return counts;
  };

  const categoryData = Object.entries(countBy("category")).map(
    ([name, count]) => ({ name, count })
  );
  const priorityData = Object.entries(countBy("priority")).map(
    ([name, value]) => ({ name, value })
  );
  const statusData = Object.entries(
    countBy("status", { Pending: 0, "In Progress": 0, Resolved: 0 })
  ).map(([name, count]) => ({ name, count }));

  // 6. Dashboard UI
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

      {/* App window */}
      <div className="relative z-10 flex min-h-[calc(100vh-1.5rem)] md:min-h-[calc(100vh-4rem)] rounded-[28px] overflow-hidden border border-white/80 bg-white/75 backdrop-blur-xl shadow-[0_30px_80px_rgba(37,99,235,0.18)]">
        {/* SIDEBAR */}
        <aside className="hidden md:flex w-60 flex-col border-r border-slate-200/70 bg-white/60 p-5">
          {/* Logo */}
          <div className="flex items-center gap-2.5 mb-8">
            <div
              className="w-8 h-8 rounded-lg text-white flex items-center justify-center"
              style={{ background: INK }}
            >
              <Activity size={18} />
            </div>
            <div>
              <h1 className="serif text-[17px] leading-none">JobGrievanceAI</h1>
              <p className="text-[10px] text-slate-400 mt-1">Intelligent HR Platform</p>
            </div>
          </div>

          <p className="px-2.5 text-[11px] text-slate-400 mb-2">Workspace</p>

          {/* Navigation (HR only: HR reviews grievances, employees submit them) */}
          <nav className="space-y-0.5">
            <button className={`${navBase} bg-sky-50 text-blue-700 font-medium`}>
              <LayoutDashboard size={16} />
              <span>Dashboard</span>
            </button>

            <Link to="/grievances" className={navIdle}>
              <Files size={16} />
              <span>All Grievances</span>
            </Link>
          </nav>

          {/* Sidebar bottom */}
          <div className="mt-auto pt-5">
            <p className="px-2.5 text-[11px] text-slate-400 mb-2">Support</p>
            <button className={navIdle}>
              <Settings size={16} />
              <span>Settings</span>
            </button>

            <button onClick={handleLogout} className={navIdle}>
              <LogOut size={16} />
              <span>Log out</span>
            </button>

            <div className="mt-4 p-3 rounded-xl bg-white border border-slate-100 shadow-sm">
              <p className="text-[11px] text-slate-400">Platform status</p>
              <div className="flex items-center gap-2 mt-1.5">
                <span className="w-2 h-2 rounded-full bg-emerald-500" />
                <span className="text-xs font-medium text-emerald-700">
                  System operational
                </span>
              </div>
            </div>
          </div>
        </aside>

        {/* MAIN CONTENT */}
        <main className="flex-1 min-w-0 p-5 md:p-10 overflow-y-auto">
          {/* TOP ROW */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2 md:hidden">
              <Menu size={20} />
              <span className="serif text-lg">JobGrievanceAI</span>
            </div>
            <div className="ml-auto flex items-center gap-2.5">
              <button
                onClick={() => setNotificationsOpen(!notificationsOpen)}
                aria-label="Notifications"
                className="relative p-2.5 rounded-full bg-white border border-slate-100 shadow-sm hover:bg-sky-50 transition"
              >
                <Bell size={16} />

                {notificationCount > 0 && (
                  <span className="absolute -top-1 -right-1 min-w-4 h-4 rounded-full bg-red-500 text-white text-[9px] flex items-center justify-center px-1">
                    {notificationCount}
                  </span>
                )}
              </button>

              {/* Logout (also works on mobile, where the sidebar is hidden) */}
              <button
                onClick={handleLogout}
                aria-label="Log out"
                title="Log out"
                className="p-2.5 rounded-full bg-white border border-slate-100 shadow-sm hover:bg-sky-50 transition"
              >
                <LogOut size={16} />
              </button>

              <div
                title={user?.name}
                className="w-9 h-9 rounded-full bg-blue-600 text-white text-xs font-semibold flex items-center justify-center shadow-[0_0_0_4px_rgba(37,99,235,0.12)]"
              >
                {initials}
              </div>
              {notificationsOpen && (
                <div className="absolute right-5 top-20 z-50 w-80 rounded-2xl border border-slate-200 bg-white p-4 shadow-xl">
                  <div className="mb-3 flex items-center justify-between">
                    <h3 className="font-semibold text-slate-800">
                      Priority Alerts
                    </h3>

                    <button
                      onClick={() => setNotificationsOpen(false)}
                      className="text-xs text-blue-600"
                    >
                      Close
                    </button>
                  </div>

                  {notifications.length === 0 ? (
                    <p className="py-5 text-center text-sm text-slate-400">
                      No priority alerts.
                    </p>
                  ) : (
                    <div className="max-h-80 space-y-2 overflow-y-auto">
                      {notifications.map((item) => (
                        <Link
                          key={item._id}
                          to={`/grievances/${item._id}`}
                          onClick={() => setNotificationsOpen(false)}
                          className="block rounded-xl border border-slate-100 p-3 hover:bg-sky-50"
                        >
                          <p className="text-sm font-semibold text-slate-800">
                            {item.priority} Priority Grievance
                          </p>

                          <p className="mt-1 line-clamp-2 text-xs text-slate-500">
                            {item.complaint}
                          </p>

                          <p className="mt-2 text-[10px] text-blue-600">
                            View details →
                          </p>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* HERO */}
          <header className="text-center max-w-xl mx-auto pt-4 pb-12">
            <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-white border border-slate-100 shadow-sm text-[11px] font-medium text-slate-600">
              <LayoutDashboard size={12} className="text-blue-600" />
              Overview / Dashboard
            </span>

            <h2 className="serif text-4xl md:text-6xl leading-[1.02] mt-5">
              Dashboard Overview
            </h2>

            <p className="text-slate-500 text-[13px] leading-relaxed mt-4">
              Monitor and manage employee grievances.
            </p>

            <div className="flex items-center gap-2 mt-7 mx-auto max-w-md px-4 py-3 rounded-xl bg-white border border-slate-100 shadow-[0_8px_24px_rgba(59,130,246,0.10)] focus-within:ring-4 focus-within:ring-blue-100 transition">
              <Search size={16} className="text-slate-400" />
              <input
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search grievances..."
                className="bg-transparent outline-none text-[13px] w-full placeholder:text-slate-400"
              />
            </div>
          </header>

          {/* WELCOME SECTION */}
          <section className="flex flex-wrap justify-between items-end gap-4 mb-5">
            <div>
              <h3 className="serif text-2xl">Welcome back, {firstName}</h3>
              <p className="text-[13px] text-slate-500 mt-1">
                Here's what's happening with your grievances.
              </p>
            </div>

            <Link
              to="/grievances"
              className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-700 text-white text-[13px] font-medium shadow-[0_0_0_4px_rgba(37,99,235,0.14),0_10px_24px_rgba(37,99,235,0.35)] transition focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-blue-600"
            >
              <Files size={15} />
              Review Grievances
            </Link>
          </section>

          {/* STATISTICS CARDS */}
          <section className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4 mb-10">
            {stats.map((stat) => {
              const Icon = stat.icon;
              return (
                <div key={stat.title} className={`${cloudCard} p-5`}>
                  <div className={iconChip}>
                    <Icon size={16} />
                  </div>

                  <p className="text-[12px] text-slate-500 mt-6">{stat.title}</p>

                  <div className="flex items-end justify-between mt-1">
                    <h3 className="serif text-4xl">{stat.value}</h3>
                    <span className="text-[11px] text-slate-400">Live data</span>
                  </div>
                </div>
              );
            })}
          </section>

          {/* ANALYTICS SECTION */}
          <h3 className="serif text-2xl mb-4">Analytics</h3>
          <section className="grid grid-cols-1 xl:grid-cols-3 gap-4 mb-10">
            {/* Category chart */}
            <div className={`xl:col-span-2 ${card} p-6`}>
              <div className="mb-6">
                <h3 className="serif text-lg">Grievances by Category</h3>
                <p className="text-[12px] text-slate-500 mt-1">
                  Distribution of employee complaints
                </p>
              </div>

              {categoryData.length === 0 ? (
                <p className="text-center text-[13px] text-slate-500 py-16">
                  No category data available yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <BarChart data={categoryData}>
                    <defs>
                      <linearGradient id="catGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#3b82f6" />
                        <stop offset="100%" stopColor="#bfdbfe" />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e8eef7" vertical={false} />
                    <XAxis
                      dataKey="name"
                      stroke="#cbd5e1"
                      tick={{ fontSize: 11, fill: "#64748b" }}
                      interval={0}
                      angle={-15}
                      textAnchor="end"
                      height={65}
                      tickLine={false}
                    />
                    <YAxis stroke="#cbd5e1" tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} tickLine={false} axisLine={false} />
                    <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#eff6ff" }} />
                    <Bar dataKey="count" fill="url(#catGrad)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Priority chart */}
            <div className={`${card} p-6`}>
              <h3 className="serif text-lg">Priority Distribution</h3>
              <p className="text-[12px] text-slate-500 mt-1 mb-5">
                Grievances by urgency level
              </p>

              {priorityData.length === 0 ? (
                <p className="text-center text-[13px] text-slate-500 py-16">
                  No priority data available yet.
                </p>
              ) : (
                <ResponsiveContainer width="100%" height={260}>
                  <PieChart>
                    <Pie
                      data={priorityData}
                      dataKey="value"
                      nameKey="name"
                      cx="50%"
                      cy="45%"
                      outerRadius={85}
                      innerRadius={52}
                      paddingAngle={2}
                      stroke="#ffffff"
                      label
                    >
                      {priorityData.map((entry) => (
                        <Cell
                          key={entry.name}
                          fill={PRIORITY_COLORS[entry.name] || "#22c55e"}
                        />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={tooltipStyle} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              )}
            </div>

            {/* Status chart */}
            <div className={`xl:col-span-2 ${card} p-6`}>
              <h3 className="serif text-lg">Grievance Status Overview</h3>
              <p className="text-[12px] text-slate-500 mt-1 mb-5">
                Compare pending, in-progress and resolved cases
              </p>

              <ResponsiveContainer width="100%" height={230}>
                <BarChart data={statusData}>
                  <defs>
                    <linearGradient id="statusGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#60a5fa" />
                      <stop offset="100%" stopColor="#dbeafe" />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e8eef7" vertical={false} />
                  <XAxis dataKey="name" stroke="#cbd5e1" tick={{ fontSize: 11, fill: "#64748b" }} tickLine={false} />
                  <YAxis stroke="#cbd5e1" tick={{ fontSize: 11, fill: "#64748b" }} allowDecimals={false} tickLine={false} axisLine={false} />
                  <Tooltip contentStyle={tooltipStyle} cursor={{ fill: "#eff6ff" }} />
                  <Bar dataKey="count" fill="url(#statusGrad)" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            {/* Resolution overview */}
            <div className={`${cloudCard} p-6`}>
              <h3 className="serif text-lg mb-1">Resolution Overview</h3>
              <p className="text-[12px] text-slate-500 mb-5">Current resolution progress</p>

              <div className="flex justify-center py-4">
                <div
                  className="w-36 h-36 rounded-full flex items-center justify-center shadow-[0_10px_30px_rgba(59,130,246,0.25)]"
                  style={{
                    background: `conic-gradient(#2563eb ${resolutionRate}%, #dbeafe ${resolutionRate}%)`,
                  }}
                >
                  <div className="w-28 h-28 rounded-full bg-white flex flex-col items-center justify-center">
                    <p className="serif text-4xl">{resolutionRate}%</p>
                    <p className="text-[11px] text-slate-500">Resolved</p>
                  </div>
                </div>
              </div>

              <div className="flex justify-between text-[13px] mt-5 pt-4 border-t border-slate-100">
                <span className="text-slate-500">Resolved cases</span>
                <span className="text-blue-600 font-semibold">{resolvedCount}</span>
              </div>

              <div className="flex justify-between text-[13px] mt-3">
                <span className="text-slate-500">Remaining cases</span>
                <span className="font-semibold">{remainingCount}</span>
              </div>
            </div>
          </section>

          {/* RECENT GRIEVANCES TABLE */}
          <section className={`${card} overflow-hidden`}>

            <div className="mb-3 text-sm text-slate-500">
              Showing {filteredGrievances.length} of {grievances.length} grievances
              {searchQuery && ` matching "${searchQuery}"`}
            </div>
            {/* Table heading */}
            <div className="flex items-center justify-between px-6 py-5 border-b border-slate-100">
              <div>
                <h3 className="serif text-xl">Recent Grievances</h3>
                <p className="text-[12px] text-slate-500 mt-1">Latest employee complaints</p>
              </div>

              <Link
                to="/grievances"
                className="flex items-center gap-1 text-[13px] font-medium text-blue-600 hover:text-blue-800 transition"
              >
                View all
                <ChevronRight size={16} />
              </Link>
            </div>

            {/* Table */}
            <div className="overflow-x-auto">
              <table className="w-full text-left min-w-[650px]">
                <thead className="bg-sky-50/60 text-[11px] text-slate-500">
                  <tr>
                    <th className="px-6 py-3 font-medium">ID</th>
                    <th className="px-6 py-3 font-medium">Complaint</th>
                    <th className="px-6 py-3 font-medium">Category</th>
                    <th className="px-6 py-3 font-medium">Priority</th>
                    <th className="px-6 py-3 font-medium">Status</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {/* Loading state */}
                  {loading && (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-[13px] text-slate-500">
                        Loading grievances...
                      </td>
                    </tr>
                  )}

                  {/* Error state */}
                  {!loading && error && (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-[13px] text-rose-600">
                        {error}
                      </td>
                    </tr>
                  )}

                  {/* Empty state: no data at all */}
                  {!loading && !error && grievances.length === 0 && (
                    <tr>
                      <td colSpan="5" className="text-center py-10 text-[13px] text-slate-500">
                        No grievances found.
                      </td>
                    </tr>
                  )}

                  {/* Empty state: data exists, but nothing matches the search */}
                  {!loading &&
                    !error &&
                    grievances.length > 0 &&
                    filteredGrievances.length === 0 && (
                      <tr>
                        <td colSpan="5" className="text-center py-10 text-[13px] text-slate-500">
                          No grievances match "{searchQuery}".
                        </td>
                      </tr>
                    )}

                  {/* Actual MongoDB records (filtered by search) */}
                  {!loading &&
                    !error &&
                    filteredGrievances.map((item) => (
                      <tr key={item._id} className="hover:bg-sky-50/50 transition">
                        {/* MongoDB ID */}
                        <td className="px-6 py-4 text-[12px] text-slate-400 font-mono">
                          {item._id?.slice(-6)}
                        </td>

                        {/* Complaint */}
                        <td className="px-6 py-4 text-[13px] font-medium">
                          {item.complaint}
                        </td>

                        {/* Category */}
                        <td className="px-6 py-4 text-[13px] text-slate-500">
                          {item.category || "Analyzing..."}
                        </td>

                        {/* Priority */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex text-[11px] font-medium px-2.5 py-1 rounded-full ${badge(
                              !item.priority
                                ? "blue"
                                : item.priority === "Critical" || item.priority === "High"
                                  ? "red"
                                  : item.priority === "Medium"
                                    ? "yellow"
                                    : "green"
                            )}`}
                          >
                            {item.priority || "Analyzing..."}
                          </span>
                        </td>

                        {/* Status */}
                        <td className="px-6 py-4">
                          <span
                            className={`inline-flex text-[11px] font-medium px-2.5 py-1 rounded-full ${badge(
                              item.status === "Resolved"
                                ? "green"
                                : item.status === "Pending"
                                  ? "yellow"
                                  : "blue"
                            )}`}
                          >
                            {item.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                </tbody>
              </table>
            </div>
          </section>

          {/* FOOTER */}
          <footer className="text-center text-[11px] text-slate-400 mt-8">
            JobGrievanceAI · Intelligent Employee Grievance Management
          </footer>
        </main>
      </div>
    </div>
  );
}

/* ---------- "/" decides what each person sees ---------- */
function HomeRoute() {
  const { user, loading } = useAuth();

  if (loading) {
    return <p className="center-text">Loading...</p>;
  }
  if (!user) {
    return <Navigate to="/login" replace />;
  }
  // Employees have no dashboard; they go straight to the submit form
  if (user.role !== "hr") {
    return <Navigate to="/submit" replace />;
  }
  return <Dashboard />;
}

/* ---------- Small floating bar on the pages that have no logout of their own ---------- */
function SessionChip() {
  const { user, logout } = useAuth();
  const { pathname } = useLocation();
  const navigate = useNavigate();

  // The dashboard has its own logout buttons
  if (!user || pathname === "/") return null;

  const linkClass = "text-slate-600 hover:text-blue-700 transition";

  return (
    <div className="fixed top-3 right-3 z-50 flex items-center gap-3 rounded-full border border-slate-200 bg-white/90 py-1.5 pl-4 pr-1.5 text-xs shadow-md backdrop-blur">
      {user.role === "hr" ? (
        <Link to="/" className={linkClass}>Dashboard</Link>
      ) : (
        <>
          <Link to="/submit" className={linkClass}>Submit</Link>
          <Link to="/grievances" className={linkClass}>My grievances</Link>
        </>
      )}

      <span className="font-medium text-slate-700">{user.name}</span>

      <span
        className={`rounded-full px-2 py-0.5 text-[10px] font-semibold uppercase ${
          user.role === "hr" ? "bg-rose-50 text-rose-600" : "bg-sky-50 text-blue-600"
        }`}
      >
        {user.role === "hr" ? "HR" : "Employee"}
      </span>

      <button
        onClick={() => {
          logout();
          navigate("/login");
        }}
        className="flex items-center gap-1 rounded-full bg-slate-900 px-2.5 py-1 text-white transition hover:bg-slate-700"
      >
        <LogOut size={12} />
        Logout
      </button>
    </div>
  );
}

function App() {
  return (
    <>
      <SessionChip />

      <Routes>
        <Route path="/" element={<HomeRoute />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* Employees only: file a new grievance */}
        <Route
          path="/submit"
          element={
            <ProtectedRoute roles={["employee"]}>
              <SubmitGrievance />
            </ProtectedRoute>
          }
        />

        {/* Shown right after an employee submits a grievance */}
        <Route
          path="/thank-you"
          element={
            <ProtectedRoute roles={["employee"]}>
              <ThankYou />
            </ProtectedRoute>
          }
        />

        {/* Any logged-in user (the server returns only what they may see) */}
        <Route
          path="/grievances"
          element={
            <ProtectedRoute>
              <AllGrievances />
            </ProtectedRoute>
          }
        />
        <Route
          path="/grievances/:id"
          element={
            <ProtectedRoute>
              <GrievanceDetails />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </>
  );
}

export default App;