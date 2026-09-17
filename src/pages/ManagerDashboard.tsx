import { Link, useNavigate } from "react-router-dom";

export function ManagerDashboard() {
  const navigate = useNavigate();

  return (
    <div id="pf-manager-dashboard" className="dark">
      <div className="flex h-screen overflow-hidden bg-background font-body-md text-on-background selection:bg-secondary-container selection:text-on-secondary-container">
        {/* SideNavBar */}
        <aside className="hidden md:flex flex-col h-full w-80 py-lg px-md border-r border-outline-variant bg-background dark:bg-background z-40 relative">
          <div className="flex items-center gap-3 mb-8 px-2">
            <div className="w-8 h-8 rounded-lg bg-emerald-400 flex items-center justify-center text-slate-950 shadow-sm">
              <span className="material-symbols-outlined text-[22px] font-bold">
                grid_view
              </span>
            </div>
            <div>
              <h1 className="font-headline-md text-[20px] font-bold text-white tracking-tight leading-none">
                ProjectFlow
              </h1>
              <p className="font-label-sm text-[10px] text-slate-400 font-semibold tracking-wider uppercase mt-1">
                MANAGER PORTAL
              </p>
            </div>
          </div>
          <nav className="flex-1 space-y-1.5 px-1">
            <Link
              className="flex items-center gap-3 bg-[#0fa978] text-slate-950 font-semibold rounded-lg px-3.5 py-2.5 text-body-sm shadow-sm transition-all"
              to="/manager-dashboard"
            >
              <span className="material-symbols-outlined text-[20px]">
                dashboard
              </span>
              <span className="">Overview</span>
            </Link>
            <a
              className="flex items-center gap-3 text-slate-300 hover:text-white px-3.5 py-2.5 hover:bg-slate-800/60 rounded-lg text-body-sm font-medium transition-colors"
              href="#"
              onClick={(event) => event.preventDefault()}
            >
              <span className="material-symbols-outlined text-[20px] text-slate-400">
                check_box
              </span>
              <span className="">My Tasks</span>
            </a>
            <a
              className="flex items-center gap-3 text-slate-300 hover:text-white px-3.5 py-2.5 hover:bg-slate-800/60 rounded-lg text-body-sm font-medium transition-colors"
              href="#"
              onClick={(event) => event.preventDefault()}
            >
              <span className="material-symbols-outlined text-[20px] text-slate-400">
                trending_up
              </span>
              <span className="">Project Timeline</span>
            </a>
            <Link
              className="flex items-center gap-3 text-slate-300 hover:text-white px-3.5 py-2.5 hover:bg-slate-800/60 rounded-lg text-body-sm font-medium transition-colors"
              to="/manager/task-allocation"
            >
              <span className="material-symbols-outlined text-[20px] text-slate-400">
                group
              </span>
              <span className="">Team Workload</span>
            </Link>
          </nav>
          <div className="mt-auto space-y-3 pt-4 px-1">
            <button
              type="button"
              className="w-full flex items-center justify-center gap-2 bg-[#2563eb] hover:bg-blue-600 text-white font-medium py-2.5 px-4 rounded-lg text-body-sm transition-all shadow-md"
            >
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span className="">New Project</span>
            </button>
            <button
              type="button"
              className="flex items-center gap-2 text-slate-400 hover:text-white px-2 py-1.5 text-body-sm font-medium transition-colors"
              onClick={() => navigate("/manager/login")}
            >
              <span className="material-symbols-outlined text-[20px]">
                logout
              </span>
              <span className="">Logout</span>
            </button>
          </div>
        </aside>
        {/* Main Content Wrapper */}
        <div className="flex-1 flex flex-col h-screen overflow-hidden relative">
          {/* TopNavBar */}
          <header className="flex justify-between items-center w-full px-margin-desktop h-16 z-50 bg-surface dark:bg-surface shadow-sm border-b border-outline-variant/30 sticky top-0 backdrop-blur-md bg-surface/80">
            <div className="flex items-center gap-8">
              <div className="flex items-center gap-2">
                <span className="font-headline-md text-body-lg font-bold text-white tracking-tight">
                  ProjectFlow
                </span>
              </div>
              <nav className="hidden md:flex items-center gap-6">
                <Link
                  className="text-body-sm font-medium text-white transition-colors"
                  to="/manager-dashboard"
                >
                  Dashboard
                </Link>
                <a
                  className="text-body-sm font-medium text-on-surface-variant hover:text-white transition-colors"
                  href="#"
                  onClick={(event) => event.preventDefault()}
                >
                  Projects
                </a>
                <a
                  className="text-body-sm font-medium text-on-surface-variant hover:text-white transition-colors"
                  href="#"
                  onClick={(event) => event.preventDefault()}
                >
                  Team
                </a>
                <a
                  className="text-body-sm font-medium text-on-surface-variant hover:text-white transition-colors"
                  href="#"
                  onClick={(event) => event.preventDefault()}
                >
                  Reports
                </a>
              </nav>
            </div>
            <div className="flex items-center gap-4">
              <button
                type="button"
                className="relative p-2 text-on-surface-variant hover:text-white transition-colors rounded-full"
              >
                <span className="material-symbols-outlined text-[20px]">
                  notifications
                </span>
                <span className="absolute top-2 right-2 w-1.5 h-1.5 bg-error rounded-full"></span>
              </button>
              <button
                type="button"
                className="p-2 text-on-surface-variant hover:text-white transition-colors rounded-full"
              >
                <span className="material-symbols-outlined text-[20px]">
                  settings
                </span>
              </button>
              <div
                className="w-8 h-8 rounded-full bg-surface-container-high border border-outline-variant/40 flex items-center justify-center text-body-sm font-semibold text-white shadow-inner"
                role="button"
                tabIndex={0}
                aria-label="Open profile"
                onClick={() => navigate("/profile")}
                onKeyDown={(event) => {
                  if (event.key === "Enter" || event.key === " ") {
                    event.preventDefault();
                    navigate("/profile");
                  }
                }}
              >
                S
              </div>
            </div>
          </header>
          {/* Scrollable Main Canvas */}
          <main className="flex-1 overflow-y-auto p-margin-mobile md:p-lg lg:p-margin-desktop scroll-smooth relative">
            {/* Background Ambient Glows */}
            <div className="absolute top-0 right-0 w-[600px] h-[600px] bg-secondary-container/10 rounded-full blur-[120px] pointer-events-none mix-blend-screen -z-10 translate-x-1/3 -translate-y-1/3"></div>
            <div className="absolute bottom-0 left-0 w-[500px] h-[500px] bg-primary-container/10 rounded-full blur-[100px] pointer-events-none mix-blend-screen -z-10 -translate-x-1/4 translate-y-1/4"></div>
            <div className="max-w-7xl mx-auto space-y-lg">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
                <div>
                  <h2 className="text-headline-lg font-bold text-white tracking-tight">
                    Manager Dashboard
                  </h2>
                  <p className="text-body-sm text-slate-400 mt-1">
                    Here's what's happening across your active projects today.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <div className="flex items-center gap-2 bg-[#0d1829] border border-slate-700/60 rounded-lg px-3 py-2 text-body-sm text-slate-300 hover:border-slate-600 cursor-pointer transition-colors shadow-sm">
                    <span className="material-symbols-outlined text-[18px] text-slate-400">
                      calendar_today
                    </span>
                    <span className="">Oct 1 - Oct 31, 2023</span>
                  </div>
                  <button
                    type="button"
                    className="flex items-center gap-2 bg-[#0d1829] hover:bg-slate-800 border border-slate-700/60 rounded-lg px-3.5 py-2 text-body-sm font-medium text-slate-200 transition-colors shadow-sm"
                  >
                    <span className="material-symbols-outlined text-[18px] text-slate-400">
                      download
                    </span>
                    <span className="">Export Report</span>
                  </button>
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-[#0b172a] rounded-xl border border-slate-800/80 p-5 flex flex-col justify-between h-[130px] shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      ACTIVE PROJECTS
                    </p>
                  </div>
                  <div className="flex items-baseline mt-1">
                    <span className="text-[36px] font-bold text-white leading-none">
                      12
                    </span>
                  </div>
                  <div className="w-32 h-[3px] bg-emerald-400 rounded-full mt-auto"></div>
                </div>
                <div className="bg-[#0b172a] rounded-xl border border-slate-800/80 p-5 flex flex-col justify-between h-[130px] shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      ON TRACK
                    </p>
                  </div>
                  <div className="flex items-baseline mt-1">
                    <span className="text-[36px] font-bold text-white leading-none">
                      85%
                    </span>
                  </div>
                  <div className="w-32 h-[3px] bg-emerald-400 rounded-full mt-auto"></div>
                </div>
                <div className="bg-[#0b172a] rounded-xl border border-slate-800/80 p-5 flex flex-col justify-between h-[130px] shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      OVERDUE TASKS
                    </p>
                  </div>
                  <div className="flex items-baseline mt-1">
                    <span className="text-[36px] font-bold text-white leading-none">
                      4
                    </span>
                  </div>
                  <div className="w-14 h-[3px] bg-rose-400/80 rounded-full mt-auto"></div>
                </div>
                <div className="bg-[#0b172a] rounded-xl border border-slate-800/80 p-5 flex flex-col justify-between h-[130px] shadow-sm relative overflow-hidden">
                  <div className="flex items-center justify-between">
                    <p className="text-[11px] font-semibold tracking-wider text-slate-400 uppercase">
                      TEAM CAPACITY
                    </p>
                  </div>
                  <div className="flex items-baseline mt-1">
                    <span className="text-[36px] font-bold text-white leading-none">
                      92%
                    </span>
                  </div>
                  <div className="w-36 h-[3px] bg-[#2563eb] rounded-full mt-auto"></div>
                </div>
              </div>
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
                <div className="lg:col-span-8 space-y-6">
                  <div className="bg-[#0b172a] rounded-xl border border-slate-800/80 p-6 flex flex-col relative overflow-hidden min-h-[360px] shadow-sm">
                    <div className="flex justify-between items-center mb-6">
                      <h3 className="text-body-md font-semibold text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-slate-400 text-[18px]">
                          timeline
                        </span>
                        <span className="">Project Progress</span>
                      </h3>
                      <div className="flex items-center gap-1.5">
                        <button
                          type="button"
                          className="px-2.5 py-1 text-label-sm rounded bg-slate-800 text-slate-300 hover:text-white transition-colors"
                        >
                          Week
                        </button>
                        <button
                          type="button"
                          className="px-2.5 py-1 text-label-sm rounded bg-[#0fa978] text-slate-950 font-semibold shadow-sm"
                        >
                          Month
                        </button>
                      </div>
                    </div>
                    <div className="relative flex-1 flex flex-col justify-center py-6">
                      <div className="absolute inset-0 flex flex-col justify-between pointer-events-none opacity-10">
                        <div className="border-b border-slate-500 w-full"></div>
                        <div className="border-b border-slate-500 w-full"></div>
                        <div className="border-b border-slate-500 w-full"></div>
                        <div className="border-b border-slate-500 w-full"></div>
                      </div>
                      <svg
                        className="w-full h-48 overflow-visible"
                        fill="none"
                        viewBox="0 0 700 160"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <line
                          stroke="#2563eb"
                          strokeLinecap="round"
                          strokeWidth="2.5"
                          x1="80"
                          x2="620"
                          y1="100"
                          y2="35"
                        ></line>
                        <line
                          stroke="#38bdf8"
                          strokeLinecap="round"
                          strokeWidth="2.5"
                          x1="30"
                          x2="580"
                          y1="120"
                          y2="75"
                        ></line>
                        <line
                          stroke="#34d399"
                          strokeLinecap="round"
                          strokeWidth="2.5"
                          x1="30"
                          x2="560"
                          y1="145"
                          y2="90"
                        ></line>
                      </svg>
                    </div>
                  </div>
                  <div className="bg-[#0b172a] rounded-xl border border-slate-800/80 p-6 shadow-sm">
                    <div className="flex justify-between items-center mb-5 pb-3 border-b border-slate-800/80">
                      <h3 className="text-body-md font-semibold text-white flex items-center gap-2">
                        <span className="material-symbols-outlined text-slate-400 text-[18px]">
                          assignment_ind
                        </span>
                        <span className="">Task Allocation</span>
                      </h3>
                      <div className="flex gap-2">
                        <button
                          type="button"
                          className="px-3 py-1.5 text-label-sm bg-[#2563eb] text-white font-medium rounded-lg hover:bg-blue-600 transition-colors shadow-sm"
                          onClick={() =>
                            navigate("/manager/task-allocation/assign")
                          }
                        >
                          Assign Task
                        </button>
                        <button
                          type="button"
                          className="px-3 py-1.5 text-label-sm border border-slate-700 text-slate-300 rounded-lg hover:bg-slate-800 transition-colors"
                          onClick={() => navigate("/manager/task-allocation")}
                        >
                          Rebalance Load
                        </button>
                      </div>
                    </div>
                    <div className="flex justify-between items-center text-label-sm text-slate-400 mb-5">
                      <div className="">
                        Unassigned Tasks:{" "}
                        <span className="text-white font-bold text-body-md ml-1">
                          5
                        </span>
                      </div>
                      <div className="flex gap-4">
                        <span className="">
                          Overburdened:{" "}
                          <span className="text-rose-400 font-bold ml-1">
                            1
                          </span>
                        </span>
                        <span className="">
                          Underutilized:{" "}
                          <span className="text-emerald-400 font-bold ml-1">
                            2
                          </span>
                        </span>
                      </div>
                    </div>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-body-sm mb-1.5">
                          <span className="text-slate-200 font-medium">
                            Alex R. (UI/UX)
                          </span>
                          <span className="text-rose-400 font-bold text-[12px]">
                            12 Tasks
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-rose-500 w-[95%]"></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-body-sm mb-1.5">
                          <span className="text-slate-200 font-medium">
                            Jamie L. (Frontend)
                          </span>
                          <span className="text-emerald-400 font-bold text-[12px]">
                            6 Tasks
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-emerald-400 w-[60%]"></div>
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-body-sm mb-1.5">
                          <span className="text-slate-200 font-medium">
                            Sam T. (Backend)
                          </span>
                          <span className="text-amber-400 font-bold text-[12px]">
                            2 Tasks
                          </span>
                        </div>
                        <div className="w-full h-1.5 bg-slate-800 rounded-full overflow-hidden">
                          <div className="h-full bg-amber-400 w-[20%]"></div>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="lg:col-span-4 space-y-6">
                  <div className="bg-[#0b172a] rounded-xl border border-slate-800/80 p-6 shadow-sm">
                    <h3 className="text-body-md font-semibold text-white mb-4">
                      Team Health &amp; Burnout
                    </h3>
                    <div className="space-y-3">
                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0e1c31] border border-slate-800/90">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 font-medium text-body-sm">
                            A
                          </div>
                          <div>
                            <p className="font-medium text-body-sm text-white">
                              Alex R.
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              12h+ overtime this week
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-rose-950/60 border border-rose-800/40 text-rose-400 text-[10px] font-bold uppercase tracking-wider">
                          HIGH RISK
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0e1c31] border border-slate-800/90">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 font-medium text-body-sm">
                            J
                          </div>
                          <div>
                            <p className="font-medium text-body-sm text-white">
                              Jamie L.
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Back-to-back deadlines
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-amber-950/50 border border-amber-800/40 text-amber-400 text-[10px] font-bold uppercase tracking-wider">
                          MED RISK
                        </span>
                      </div>
                      <div className="flex items-center justify-between p-3.5 rounded-xl bg-[#0e1c31] border border-slate-800/90">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded-full bg-slate-800 flex items-center justify-center text-slate-200 font-medium text-body-sm">
                            S
                          </div>
                          <div>
                            <p className="font-medium text-body-sm text-white">
                              Sam T.
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Balanced workload
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded bg-emerald-950/50 border border-emerald-800/40 text-emerald-400 text-[10px] font-bold uppercase tracking-wider">
                          HEALTHY
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="bg-[#0b172a] rounded-xl border border-slate-800/80 p-6 shadow-sm">
                    <h3 className="text-body-md font-semibold text-white mb-4 flex items-center gap-2">
                      <span className="material-symbols-outlined text-slate-400 text-[18px]">
                        schedule
                      </span>
                      <span className="">Upcoming Deadlines</span>
                    </h3>
                    <div className="space-y-3">
                      <div className="p-3 rounded-lg bg-[#0e1c31] border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded bg-rose-500/10 border border-rose-500/20 flex items-center justify-center text-rose-400 text-[11px] font-bold">
                            Today
                          </div>
                          <div>
                            <p className="text-body-sm font-medium text-white">
                              Q3 Financial Audit
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Finance Team
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-rose-500/20 text-rose-400">
                          HIGH
                        </span>
                      </div>
                      <div className="p-3 rounded-lg bg-[#0e1c31] border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded bg-slate-800 border border-slate-700/60 flex items-center justify-center text-slate-300 text-[11px] font-bold">
                            Oct 12
                          </div>
                          <div>
                            <p className="text-body-sm font-medium text-white">
                              Client Presentation
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Project Beta
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-blue-500/20 text-blue-400">
                          MEDIUM
                        </span>
                      </div>
                      <div className="p-3 rounded-lg bg-[#0e1c31] border border-slate-800 flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-9 h-9 rounded bg-slate-800 border border-slate-700/60 flex items-center justify-center text-slate-300 text-[11px] font-bold">
                            Oct 15
                          </div>
                          <div>
                            <p className="text-body-sm font-medium text-white">
                              Update Dependencies
                            </p>
                            <p className="text-[11px] text-slate-400 mt-0.5">
                              Engineering
                            </p>
                          </div>
                        </div>
                        <span className="px-2 py-0.5 rounded text-[10px] font-bold uppercase tracking-wider bg-slate-800 text-slate-400">
                          LOW
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}
