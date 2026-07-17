import { useState, useEffect } from "react";
import { CaseData } from "./types";
import CaseStats from "./components/CaseStats";
import CaseDetail from "./components/CaseDetail";
import AIAgentChat from "./components/AIAgentChat";
import Homepage from "./components/Homepage";
import UserProfile from "./components/UserProfile";
import { Search, Scale, FileText, Calendar, Filter, Compass, AlertCircle, RotateCcw, Bookmark, Bell, Check, Sparkles, ExternalLink, Clock, X } from "lucide-react";

export default function App() {
  const [cases, setCases] = useState<CaseData[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  // Tab state
  const [currentTab, setCurrentTab] = useState<"home" | "explorer" | "profile">("home");

  // Bookmarking / Saved case state
  const [savedCaseIds, setSavedCaseIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("justicelens_saved_cases");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // Followed cases state
  const [followedCaseIds, setFollowedCaseIds] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("justicelens_followed_cases");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  // RAG Notifications state
  const [notifications, setNotifications] = useState<any[]>(() => {
    try {
      const saved = localStorage.getItem("justicelens_notifications");
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });

  const [showNotifDropdown, setShowNotifDropdown] = useState(false);
  const [activeNotifDetails, setActiveNotifDetails] = useState<any | null>(null);
  const [notifLoadingCaseId, setNotifLoadingCaseId] = useState<string | null>(null);

  // User Profile login state
  const [user, setUser] = useState<any>(() => {
    try {
      const saved = localStorage.getItem("justicelens_user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  // Security activity log state
  const [activityLogs, setActivityLogs] = useState<string[]>(() => {
    try {
      const saved = localStorage.getItem("justicelens_activity");
      if (saved) return JSON.parse(saved);
    } catch {}
    const nowStr = new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC";
    return [
      `[${nowStr}] System initialized with 20 ground-truth dossiers.`,
      `[${nowStr}] Secure connection established with Gemini-3.5-Flash RAG Explainer agent.`
    ];
  });

  // Filter and Search states
  const [searchTerm, setSearchTerm] = useState("");
  const [statusFilter, setStatusFilter] = useState<string>("all");
  const [crimeFilter, setCrimeFilter] = useState<string>("all");

  // Selection states
  const [selectedCase, setSelectedCase] = useState<CaseData | null>(null);
  const [activeDocFilename, setActiveDocFilename] = useState<string | null>(null);

  // AI Agent trigger state
  const [chatTriggerQuery, setChatTriggerQuery] = useState<{ text: string; timestamp: number } | null>(null);

  // Helper to append logs
  const logActivity = (message: string) => {
    const timestamp = new Date().toISOString().replace("T", " ").substring(11, 19) + " UTC";
    const newLog = `[${timestamp}] ${message}`;
    setActivityLogs((prev) => {
      const updated = [newLog, ...prev].slice(0, 50);
      localStorage.setItem("justicelens_activity", JSON.stringify(updated));
      return updated;
    });
  };

  // Fetch all cases from full-stack backend
  useEffect(() => {
    fetch("/api/cases")
      .then((res) => {
        if (!res.ok) throw new Error("Failed to load criminal cases");
        return res.json();
      })
      .then((data) => {
        setCases(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Fetch cases error:", err);
        setError("Could not retrieve the fictional cases from the backend. Make sure the server is fully booted.");
        setLoading(false);
      });
  }, []);

  const handleSelectCase = (caseObj: CaseData) => {
    setSelectedCase(caseObj);
    setActiveDocFilename(null); // Reset open files when changing cases
    logActivity(`Selected dossier ${caseObj.id} (${caseObj.title}) for deep-dive evidence analysis.`);
  };

  const handleSelectDocument = (filename: string | null) => {
    setActiveDocFilename(filename);
    if (filename) {
      logActivity(`Opened grounding source document: ${filename}`);
    }
  };

  const handleToggleBookmark = (caseId: string) => {
    setSavedCaseIds((prev) => {
      const exists = prev.includes(caseId);
      const updated = exists ? prev.filter(id => id !== caseId) : [...prev, caseId];
      localStorage.setItem("justicelens_saved_cases", JSON.stringify(updated));
      
      const c = cases.find(item => item.id === caseId);
      if (exists) {
        logActivity(`Removed dossier ${caseId} (${c?.title || ""}) from active watch-list.`);
      } else {
        logActivity(`Pinned dossier ${caseId} (${c?.title || ""}) to investigator watch-list.`);
      }
      return updated;
    });
  };

  const triggerSingleCaseUpdate = async (caseId: string, isAutoInitial: boolean = false) => {
    const c = cases.find(item => item.id === caseId);
    if (!c) return;
    
    setNotifLoadingCaseId(caseId);
    logActivity(`Checking secure RAG channel for updates on case ${caseId}...`);
    
    try {
      const response = await fetch(`/api/cases/${caseId}/generate-update`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        }
      });
      
      if (!response.ok) {
        throw new Error("Failed to contact RAG update generator");
      }
      
      const newUpdate = await response.json();
      
      setNotifications((prev) => {
        // Avoid duplicates with exact same headline for the same case
        if (prev.some(n => n.caseId === caseId && n.event === newUpdate.event)) {
          return prev;
        }
        const updated = [newUpdate, ...prev];
        localStorage.setItem("justicelens_notifications", JSON.stringify(updated));
        return updated;
      });
      
      logActivity(`🔔 New RAG Update issued for case ${caseId}: "${newUpdate.event}".`);
      
      if (!isAutoInitial) {
        setActiveNotifDetails(newUpdate);
      }
    } catch (err) {
      console.error("Error generating RAG update:", err);
      logActivity(`[Error] Failed to securely audit and pull updates for case ${caseId}.`);
    } finally {
      setNotifLoadingCaseId(null);
    }
  };

  const handleToggleFollow = async (caseId: string) => {
    let isNowFollowing = false;
    setFollowedCaseIds((prev) => {
      const exists = prev.includes(caseId);
      const updated = exists ? prev.filter(id => id !== caseId) : [...prev, caseId];
      localStorage.setItem("justicelens_followed_cases", JSON.stringify(updated));
      isNowFollowing = !exists;
      
      const c = cases.find(item => item.id === caseId);
      if (exists) {
        logActivity(`Stopped following docket ${caseId} (${c?.title || ""}). Live alerts disabled.`);
      } else {
        logActivity(`Subscribed to live RAG docket updates for case ${caseId} (${c?.title || ""}).`);
      }
      return updated;
    });

    if (isNowFollowing) {
      // Auto-trigger initial update on following
      const hasExistingNotif = notifications.some(n => n.caseId === caseId);
      if (!hasExistingNotif) {
        triggerSingleCaseUpdate(caseId, true);
      }
    }
  };

  const handleCheckAllFollowedUpdates = async () => {
    if (followedCaseIds.length === 0) {
      logActivity("No cases followed. Subscriptions required to trigger global RAG audits.");
      return;
    }
    
    logActivity(`Initiating global batch RAG audit across ${followedCaseIds.length} followed cases...`);
    for (const id of followedCaseIds) {
      await triggerSingleCaseUpdate(id, true);
    }
  };

  const handleMarkNotifAsRead = (notifId: string) => {
    setNotifications((prev) => {
      const updated = prev.map(n => n.id === notifId ? { ...n, isRead: true } : n);
      localStorage.setItem("justicelens_notifications", JSON.stringify(updated));
      return updated;
    });
  };

  const handleClearNotifications = () => {
    setNotifications([]);
    localStorage.removeItem("justicelens_notifications");
    logActivity("Cleared all notifications.");
  };

  const handleLogin = (profile: any) => {
    setUser(profile);
    localStorage.setItem("justicelens_user", JSON.stringify(profile));
    logActivity(`Citizen session authorized. Public Docket Access issued to ${profile.name} (Designation: ${profile.designation}).`);
  };

  const handleLogout = () => {
    if (user) {
      logActivity(`Citizen session expired for ${user.name}.`);
    }
    setUser(null);
    localStorage.removeItem("justicelens_user");
  };

  const handleClearLogs = () => {
    setActivityLogs([]);
    localStorage.removeItem("justicelens_activity");
  };

  const resetFilters = () => {
    setSearchTerm("");
    setStatusFilter("all");
    setCrimeFilter("all");
    logActivity(`Database search filters reset.`);
  };

  // Filtering Logic
  const filteredCases = cases.filter((c) => {
    const matchesSearch =
      c.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.id.toLowerCase().includes(searchTerm.toLowerCase()) ||
      c.accused.some((a) => a.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
      c.investigationSummary.toLowerCase().includes(searchTerm.toLowerCase());

    const matchesStatus = statusFilter === "all" ? true : c.currentStatus === statusFilter;

    const matchesCrime =
      crimeFilter === "all"
        ? true
        : c.crimeType.toLowerCase().includes(crimeFilter.toLowerCase()) ||
          c.crimeType.toLowerCase().includes(crimeFilter.toLowerCase());

    return matchesSearch && matchesStatus && matchesCrime;
  });

  const getStatusBadgeClass = (status: string) => {
    switch (status) {
      case "convicted":
        return "bg-rose-500/10 border-rose-500/20 text-rose-400";
      case "acquitted":
        return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
      case "under trial":
        return "bg-amber-500/10 border-amber-500/20 text-amber-400";
      case "appealing":
        return "bg-blue-500/10 border-blue-500/20 text-blue-400";
      default:
        return "bg-stone-500/10 border-stone-500/20 text-stone-400";
    }
  };

  // Dynamic extract unique high-level categories for dropdown
  const categories = [
    { value: "all", label: "All Crimes" },
    { value: "embezzlement", label: "Corporate & Financial Fraud" },
    { value: "robbery", label: "Armed Robbery & Assault" },
    { value: "cyber", label: "Cyber Ransomware & Espionage" },
    { value: "negligence", label: "Medical Negligence" },
    { value: "counterfeit", label: "FICN Smuggling" },
    { value: "grabbing", label: "Land Encroachment" },
    { value: "pollution", label: "Environmental Discharge" },
    { value: "narcotics", label: "Narcotics Trafficking (NDPS)" },
    { value: "mining", label: "Illegal Resource Extraction" },
    { value: "antiquities", label: "Cultural Antiquity Smuggling" },
    { value: "scam", label: "Ponzi Cryptocurrency Scam" },
    { value: "arms", label: "Arms Trafficking" },
    { value: "kidnapping", label: "Organised Kidnapping" },
    { value: "poaching", label: "Wildlife Poaching" },
  ];

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-[#e0e0e0] font-sans antialiased" id="justicelens-root">
      {/* Navbar Banner */}
      <nav className="bg-[#0f0f0f] border-b border-stone-800 px-6 py-4 sticky top-0 z-50 shadow-sm" id="main-nav">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-[#1a1a1a] rounded-xl text-[#c5a059] shadow-md border border-stone-800 shadow-[#c5a059]/5">
              <Scale className="w-6 h-6" />
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2 serif italic">
                JusticeLens AI
                <span className="text-[10px] uppercase font-bold tracking-widest px-2.5 py-0.5 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 font-sans not-italic">
                  Explainable RAG
                </span>
              </h1>
              <p className="text-[11px] text-stone-400 mt-0.5">Fictional Criminal Justice Sandbox & Legal Agentic AI Explorer</p>
            </div>
          </div>

          {/* Navigation Tabs */}
          <div className="flex items-center gap-1 bg-black/40 p-1 rounded-xl border border-stone-900" id="navbar-tabs">
            <button
              onClick={() => setCurrentTab("home")}
              className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase transition-all font-mono cursor-pointer ${
                currentTab === "home"
                  ? "bg-[#c5a059] text-black shadow-[0_0_8px_rgba(197,160,89,0.2)] font-extrabold"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              Home
            </button>
            <button
              onClick={() => setCurrentTab("explorer")}
              className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase transition-all font-mono cursor-pointer ${
                currentTab === "explorer"
                  ? "bg-[#c5a059] text-black shadow-[0_0_8px_rgba(197,160,89,0.2)] font-extrabold"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              Database Explorer
            </button>
            <button
              onClick={() => setCurrentTab("profile")}
              className={`px-3.5 py-1.5 rounded-lg text-[10px] font-bold tracking-wider uppercase transition-all font-mono cursor-pointer ${
                currentTab === "profile"
                  ? "bg-[#c5a059] text-black shadow-[0_0_8px_rgba(197,160,89,0.2)] font-extrabold"
                  : "text-stone-400 hover:text-stone-200"
              }`}
            >
              {user ? `Citizen: ${user.name.split(" ")[0] || user.name}` : "Citizen Access"}
            </button>
          </div>

          {/* Notifications & Clock Indicators */}
          <div className="flex items-center gap-3" id="navbar-right-widgets">
            {/* Notification Bell with Dropdown */}
            <div className="relative" id="navbar-notifications">
              <button
                onClick={() => setShowNotifDropdown(!showNotifDropdown)}
                className="p-2.5 bg-stone-900 border border-stone-800 text-stone-300 hover:text-[#c5a059] rounded-xl relative transition-all cursor-pointer flex items-center gap-1 shadow-md hover:bg-stone-850"
                title="View RAG Docket Notifications"
              >
                <Bell className={`w-4 h-4 ${notifications.some(n => !n.isRead) ? "animate-swing" : ""}`} />
                {notifications.some(n => !n.isRead) && (
                  <span className="absolute -top-1 -right-1 flex h-4 w-4 items-center justify-center rounded-full bg-rose-600 text-[9px] font-bold text-white shadow-lg animate-pulse">
                    {notifications.filter(n => !n.isRead).length}
                  </span>
                )}
              </button>

              {showNotifDropdown && (
                <div className="absolute right-0 mt-3 w-80 sm:w-96 rounded-2xl border border-stone-800 bg-[#0d0d0d] shadow-[0_10px_40px_rgba(0,0,0,0.8)] p-4 z-50 space-y-3" id="notif-dropdown">
                  <div className="flex items-center justify-between border-b border-stone-850 pb-2.5">
                    <h4 className="text-xs font-bold text-[#c5a059] font-mono flex items-center gap-1.5 uppercase tracking-wider">
                      <Bell className="w-3.5 h-3.5" /> Fictional RAG Updates ({notifications.length})
                    </h4>
                    {notifications.length > 0 && (
                      <button
                        onClick={handleClearNotifications}
                        className="text-[10px] text-stone-500 hover:text-stone-300 font-mono transition-colors cursor-pointer"
                      >
                        Clear All
                      </button>
                    )}
                  </div>

                  {/* Audit trigger bar */}
                  <div className="p-2 rounded-lg bg-black/50 border border-stone-900/60 flex justify-between items-center text-[10px]">
                    <span className="text-stone-400 font-mono">Followed Cases: <strong className="text-white">{followedCaseIds.length}</strong></span>
                    <button
                      onClick={handleCheckAllFollowedUpdates}
                      disabled={followedCaseIds.length === 0}
                      className="px-2.5 py-1 rounded bg-[#c5a059]/10 border border-[#c5a059]/20 hover:bg-[#c5a059]/20 text-[#c5a059] font-bold font-mono text-[9px] tracking-wider uppercase transition-all disabled:opacity-50 disabled:pointer-events-none flex items-center gap-1 cursor-pointer"
                    >
                      <Sparkles className="w-3 h-3 animate-pulse" /> Force RAG Audit
                    </button>
                  </div>

                  <div className="max-h-72 overflow-y-auto space-y-2.5 pr-1 scrollbar-thin">
                    {notifications.length === 0 ? (
                      <div className="py-8 text-center text-stone-500 text-xs flex flex-col items-center gap-1.5">
                        <Bell className="w-6 h-6 text-stone-800 animate-pulse" />
                        <p className="font-semibold text-stone-400">No active updates found</p>
                        <p className="text-[9px] text-stone-600 max-w-[240px] leading-relaxed">
                          Follow cases in the Database Explorer. Click the follow button next to case entries to receive real-time updates!
                        </p>
                      </div>
                    ) : (
                      notifications.map((n) => (
                        <div
                          key={n.id}
                          className={`p-3 rounded-xl border transition-all relative group ${
                            n.isRead 
                              ? "bg-black/20 border-stone-900 text-stone-400" 
                              : "bg-[#c5a059]/5 border-[#c5a059]/20 text-stone-100 font-medium"
                          }`}
                        >
                          <div className="flex justify-between items-start gap-2">
                            <div className="space-y-1">
                              <div className="flex items-center gap-1.5">
                                <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-stone-900 border border-stone-850 text-[#c5a059]">
                                  {n.caseId}
                                </span>
                                <span className="text-[9px] text-stone-500 font-mono">{n.date}</span>
                              </div>
                              <h5 className="text-xs font-bold font-mono group-hover:text-[#c5a059] transition-colors">{n.event}</h5>
                              <p className="text-[10px] text-stone-400 font-sans line-clamp-2 leading-relaxed">{n.description}</p>
                            </div>
                            
                            {/* Quick actions */}
                            <div className="flex flex-col gap-1.5">
                              {!n.isRead && (
                                <button
                                  onClick={(e) => {
                                    e.stopPropagation();
                                    handleMarkNotifAsRead(n.id);
                                  }}
                                  className="p-1 rounded bg-stone-950 border border-stone-900 hover:border-emerald-500/30 text-stone-500 hover:text-emerald-400 transition-all cursor-pointer"
                                  title="Mark as Read"
                                >
                                  <Check className="w-3 h-3" />
                                </button>
                              )}
                            </div>
                          </div>

                          {/* Expand AI Grounded Explanation Button */}
                          <div className="mt-2.5 pt-2 border-t border-stone-900/40 flex justify-between items-center">
                            <span className="text-[8px] text-stone-500 font-mono uppercase tracking-widest">Grounded AI Report</span>
                            <button
                              onClick={() => {
                                handleMarkNotifAsRead(n.id);
                                setActiveNotifDetails(n);
                                setShowNotifDropdown(false);
                              }}
                              className="inline-flex items-center gap-1 text-[10px] text-[#c5a059] hover:text-[#e5c079] font-bold tracking-wider font-mono cursor-pointer"
                            >
                              <Sparkles className="w-3 h-3 text-[#c5a059]" /> Read AI Explanation
                            </button>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </div>
              )}
            </div>

            {/* Static current local time and UTC indicators */}
            <div className="flex items-center gap-3 bg-[#0a0a0a] px-4 py-2 rounded-xl border border-stone-800 shadow-inner" id="navbar-clock">
              <span className="inline-block w-2.5 h-2.5 rounded-full bg-[#c5a059] animate-pulse shrink-0 shadow-[0_0_8px_#c5a059]"></span>
              <div className="text-right">
                {user ? (
                  <>
                    <p className="text-[9px] font-mono text-emerald-400 font-bold tracking-wider uppercase">{user.citizenId} PASS ACTIVE</p>
                    <p className="text-[10px] font-mono text-stone-300">Designation: {user.designation}</p>
                  </>
                ) : (
                  <>
                    <p className="text-[9px] font-mono text-stone-500 font-semibold tracking-wider">SECURE ANONYMOUS SESSION</p>
                    <p className="text-xs font-mono text-stone-400">Guest Access</p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>

      {/* Main Workspace Frame */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 py-8" id="main-workspace">
        
        {/* Conditional Tab Rendering */}
        {currentTab === "home" && (
          <Homepage 
            cases={cases}
            onSelectCase={(c) => {
              handleSelectCase(c);
              setCurrentTab("explorer");
            }}
            onNavigate={(tab) => setCurrentTab(tab)}
            onSetSearch={(term) => setSearchTerm(term)}
            savedCaseIds={savedCaseIds}
            onToggleBookmark={handleToggleBookmark}
          />
        )}

        {currentTab === "profile" && (
          <UserProfile 
            cases={cases}
            savedCaseIds={savedCaseIds}
            onToggleBookmark={handleToggleBookmark}
            onSelectCase={(c) => {
              handleSelectCase(c);
              setCurrentTab("explorer");
            }}
            onNavigate={(tab) => setCurrentTab(tab)}
            activityLogs={activityLogs}
            onClearLogs={handleClearLogs}
            user={user}
            onLogin={handleLogin}
            onLogout={handleLogout}
            followedCaseIds={followedCaseIds}
            onToggleFollow={handleToggleFollow}
            notifications={notifications}
          />
        )}

        {currentTab === "explorer" && (
          <div className="space-y-8 animate-fade-in" id="explorer-view">
            {/* Metric Ribbon */}
            {loading ? (
              <div className="h-32 bg-[#0f0f0f] rounded-xl border border-stone-800 flex items-center justify-center">
                <div className="flex items-center gap-2 text-stone-400">
                  <div className="w-4 h-4 border-2 border-[#c5a059] border-t-transparent rounded-full animate-spin"></div>
                  <span className="text-xs">Preparing criminal justice stats...</span>
                </div>
              </div>
            ) : (
              <CaseStats cases={cases} />
            )}

            {/* Central Grid Split */}
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start" id="split-workspace">
              
              {/* Left Column (Cases & Detail) - 7 spans */}
              <div className="lg:col-span-7 space-y-8" id="workspace-left">
                
                {/* Database Explorer filters & listings */}
                <div className="glass-panel rounded-2xl overflow-hidden" id="explorer-panel">
                  <div className="px-6 py-4 bg-white/5 border-b border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div>
                      <h3 className="font-bold text-stone-200 text-sm flex items-center gap-2 serif italic text-base">
                        <Compass className="w-4 h-4 text-[#c5a059]" /> Database Explorer
                      </h3>
                      <p className="text-[11px] text-stone-400 mt-0.5">Browse 20 fictional cases and cross-reference records</p>
                    </div>
                    {(searchTerm || statusFilter !== "all" || crimeFilter !== "all") && (
                      <button
                        onClick={resetFilters}
                        className="self-start sm:self-auto inline-flex items-center gap-1.5 text-xs text-[#c5a059] hover:text-[#e5c079] font-semibold cursor-pointer"
                      >
                        <RotateCcw className="w-3.5 h-3.5" /> Reset Filters
                      </button>
                    )}
                  </div>

                  {/* Filters Area */}
                  <div className="p-4 border-b border-stone-800 bg-black/40 grid grid-cols-1 sm:grid-cols-3 gap-3" id="explorer-filters">
                    {/* Search */}
                    <div className="relative">
                      <Search className="absolute left-3 top-2.5 h-4 w-4 text-stone-500" />
                      <input
                        type="text"
                        value={searchTerm}
                        onChange={(e) => {
                          setSearchTerm(e.target.value);
                          logActivity(`Searched case list for keywords: "${e.target.value}"`);
                        }}
                        placeholder="Search ID, accused, keyword..."
                        className="w-full pl-9 pr-3 py-1.5 bg-white/5 border border-stone-800 rounded-xl text-stone-200 placeholder-stone-500 text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c5a059] focus:bg-[#0a0a0a]"
                      />
                    </div>

                    {/* Status Filter */}
                    <div className="relative">
                      <select
                        value={statusFilter}
                        onChange={(e) => {
                          setStatusFilter(e.target.value);
                          logActivity(`Filtered cases by legal status: "${e.target.value}"`);
                        }}
                        className="w-full px-3 py-1.5 bg-white/5 border border-stone-800 rounded-xl text-stone-200 text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c5a059] focus:bg-[#0a0a0a] cursor-pointer"
                      >
                        <option value="all" className="bg-[#0f0f0f] text-stone-200">All Legal Statuses</option>
                        <option value="under trial" className="bg-[#0f0f0f] text-stone-200">Under Trial</option>
                        <option value="convicted" className="bg-[#0f0f0f] text-stone-200">Convicted</option>
                        <option value="acquitted" className="bg-[#0f0f0f] text-stone-200">Acquitted</option>
                        <option value="appealing" className="bg-[#0f0f0f] text-stone-200">Appealing</option>
                      </select>
                    </div>

                    {/* Crime Category Filter */}
                    <div className="relative">
                      <select
                        value={crimeFilter}
                        onChange={(e) => {
                          setCrimeFilter(e.target.value);
                          logActivity(`Filtered cases by crime category: "${e.target.value}"`);
                        }}
                        className="w-full px-3 py-1.5 bg-white/5 border border-stone-800 rounded-xl text-stone-200 text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c5a059] focus:bg-[#0a0a0a] cursor-pointer"
                      >
                        {categories.map((cat) => (
                          <option key={cat.value} value={cat.value} className="bg-[#0f0f0f] text-stone-200 font-sans">
                            {cat.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Cases Table list */}
                  <div className="overflow-x-auto" id="explorer-table-container">
                    {loading ? (
                      <div className="p-12 text-center text-stone-400 text-xs">
                        <div className="w-6 h-6 border-2 border-[#c5a059] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
                        Retrieving criminal docket registers...
                      </div>
                    ) : error ? (
                      <div className="p-12 text-center text-rose-400 text-xs flex flex-col items-center gap-2">
                        <AlertCircle className="w-8 h-8" />
                        <span>{error}</span>
                      </div>
                    ) : filteredCases.length === 0 ? (
                      <div className="p-12 text-center text-stone-500 text-xs flex flex-col items-center gap-1">
                        <AlertCircle className="w-6 h-6 text-stone-600" />
                        <p className="font-semibold text-stone-300 mt-2">No matching records found</p>
                        <p className="text-[10px] text-stone-500">Try adjusting your keyword searches or filter selections.</p>
                      </div>
                    ) : (
                      <table className="w-full text-left border-collapse" id="explorer-table">
                        <thead>
                          <tr className="border-b border-stone-800 bg-white/5 text-[10px] font-bold uppercase tracking-widest text-stone-400">
                            <th className="py-3 px-6">Case ID</th>
                            <th className="py-3 px-4">Title / Accused</th>
                            <th className="py-3 px-4">Offense Category</th>
                            <th className="py-3 px-4">FIR Date</th>
                            <th className="py-3 px-6 text-right">Status</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-stone-900/40">
                          {filteredCases.map((c) => {
                            const isSelected = selectedCase?.id === c.id;
                            const isBookmarked = savedCaseIds.includes(c.id);
                            return (
                              <tr
                                key={c.id}
                                id={`case-row-${c.id}`}
                                onClick={() => handleSelectCase(c)}
                                className={`group cursor-pointer text-xs transition-colors hover:bg-white/5 ${
                                  isSelected ? "bg-white/10 hover:bg-white/15 border-l-4 border-[#c5a059]" : ""
                                }`}
                              >
                                <td className="py-3.5 px-6 font-mono font-bold text-stone-300 group-hover:text-[#c5a059] transition-colors">
                                  <div className="flex items-center gap-2">
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleBookmark(c.id);
                                      }}
                                      className="p-1 rounded bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-500 hover:text-[#c5a059] transition-colors cursor-pointer"
                                      title={isBookmarked ? "Remove Pin" : "Pin Dossier"}
                                    >
                                      <Bookmark className={`w-3 h-3 ${isBookmarked ? "fill-[#c5a059] text-[#c5a059]" : ""}`} />
                                    </button>
                                    
                                    <button
                                      onClick={(e) => {
                                        e.stopPropagation();
                                        handleToggleFollow(c.id);
                                      }}
                                      disabled={notifLoadingCaseId === c.id}
                                      className={`p-1 rounded bg-stone-900 hover:bg-stone-800 border border-stone-800 transition-colors flex items-center justify-center cursor-pointer ${
                                        followedCaseIds.includes(c.id) 
                                          ? "text-rose-400 hover:text-rose-300" 
                                          : "text-stone-500 hover:text-[#c5a059]"
                                      }`}
                                      title={followedCaseIds.includes(c.id) ? "Unfollow case updates" : "Follow case for live AI-RAG updates"}
                                    >
                                      {notifLoadingCaseId === c.id ? (
                                        <div className="w-3 h-3 border border-[#c5a059] border-t-transparent rounded-full animate-spin"></div>
                                      ) : (
                                        <Bell className={`w-3 h-3 ${followedCaseIds.includes(c.id) ? "fill-rose-500 text-rose-500" : ""}`} />
                                      )}
                                    </button>

                                    <span>{c.id}</span>
                                  </div>
                                </td>
                                <td className="py-3.5 px-4">
                                  <p className="font-semibold text-stone-100 group-hover:text-[#c5a059] transition-colors">
                                    {c.title}
                                  </p>
                                  <p className="text-[10px] text-stone-400 font-normal mt-0.5">
                                    Accused: {c.accused.map((a) => a.name).join(", ")}
                                  </p>
                                </td>
                                <td className="py-3.5 px-4 text-stone-300 font-medium truncate max-w-[150px]">
                                  {c.crimeType}
                                </td>
                                <td className="py-3.5 px-4 font-mono text-stone-400">
                                  {c.firDate}
                                </td>
                                <td className="py-3.5 px-6 text-right">
                                  <span className={`inline-block text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider ${getStatusBadgeClass(c.currentStatus)}`}>
                                    {c.currentStatus}
                                  </span>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    )}
                  </div>
                  <div className="px-6 py-3 bg-[#0f0f0f] border-t border-stone-800 text-[10px] text-stone-400 font-medium flex justify-between items-center" id="explorer-footer">
                    <span>Showing {filteredCases.length} of {cases.length} Fictional Criminal Records</span>
                    <span>Ground Truth Verified</span>
                  </div>
                </div>

                {/* Deep-dive details panel */}
                {selectedCase ? (
                  <CaseDetail
                    selectedCase={selectedCase}
                    activeDocFilename={activeDocFilename}
                    onClose={() => setSelectedCase(null)}
                    onSelectDocument={handleSelectDocument}
                    followedCaseIds={followedCaseIds}
                    onToggleFollow={handleToggleFollow}
                    notifLoadingCaseId={notifLoadingCaseId}
                    onTriggerAIChat={(queryText) => {
                      setChatTriggerQuery({ text: queryText, timestamp: Date.now() });
                      logActivity(`Triggered Agentic AI Explainer request: "${queryText}"`);
                    }}
                  />
                ) : (
                  <div className="p-8 bg-black/30 border border-dashed border-stone-800 rounded-2xl text-center text-stone-400" id="no-case-placeholder">
                    <FileText className="w-10 h-10 text-stone-600 mx-auto mb-3 animate-pulse" />
                    <h4 className="text-xs font-bold text-stone-300 uppercase tracking-widest">No Case Selected For Analysis</h4>
                    <p className="text-[11px] text-stone-400 max-w-md mx-auto mt-1 leading-normal">
                      Select a criminal docket in the explorer above to load the interactive event timeline, inspect its 3–5 primary RAG files (FIR, Investigation notes, judgments), or trigger localized AI grounding.
                    </p>
                  </div>
                )}
              </div>

              {/* Right Column (AI Grounding Chat) - 5 spans */}
              <div className="lg:col-span-5 h-[calc(100vh-140px)] sticky top-[95px]" id="workspace-right">
                <AIAgentChat
                  selectedCase={selectedCase}
                  onSelectDocument={handleSelectDocument}
                  triggerQuery={chatTriggerQuery}
                />
              </div>

            </div>
          </div>
        )}
      </main>

      {/* Dynamic AI-RAG Update Explanation Modal */}
      {activeNotifDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-md animate-fade-in" id="notif-explanation-modal">
          <div className="w-full max-w-2xl rounded-3xl border border-[#c5a059]/40 bg-[#0c0c0c] shadow-[0_0_50px_rgba(197,160,89,0.15)] p-6 md:p-8 space-y-6 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-1.5 bg-gradient-to-r from-[#c5a059] to-transparent"></div>
            
            {/* Close Button */}
            <button
              onClick={() => setActiveNotifDetails(null)}
              className="absolute top-4 right-4 p-2 rounded-xl bg-white/5 hover:bg-white/10 border border-stone-850 text-stone-400 hover:text-white transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Header */}
            <div className="space-y-2">
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-[10px] font-mono font-bold tracking-widest px-2.5 py-0.5 rounded-md bg-[#c5a059]/10 border border-[#c5a059]/20 text-[#c5a059]">
                  {activeNotifDetails.caseId}
                </span>
                <span className="text-xs font-mono text-stone-500 font-semibold uppercase tracking-wider flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-[#c5a059]" /> Docket Recorded: {activeNotifDetails.date}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white serif italic">{activeNotifDetails.caseTitle}</h3>
              <div className="p-3.5 rounded-xl bg-black/40 border border-stone-900 text-stone-300 text-xs font-mono font-bold">
                📢 Update Event: <span className="text-[#c5a059]">{activeNotifDetails.event}</span>
              </div>
            </div>

            {/* Factual Summary */}
            <div className="space-y-2">
              <h4 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Factual Record Summary</h4>
              <p className="text-xs text-stone-300 leading-relaxed font-sans">{activeNotifDetails.description}</p>
            </div>

            {/* AI Grounded Explanation using RAG */}
            <div className="space-y-3 bg-[#111111]/80 border border-stone-850 rounded-2xl p-5 relative">
              <div className="flex items-center gap-2 pb-2 border-b border-stone-900">
                <Sparkles className="w-4 h-4 text-[#c5a059] animate-pulse" />
                <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">🤖 RAG-Grounded AI Explanation</h4>
              </div>
              <div className="text-xs text-stone-300 font-sans leading-relaxed space-y-3 whitespace-pre-line">
                {activeNotifDetails.aiExplanation}
              </div>
              <div className="mt-4 p-3 bg-black/40 rounded-xl border border-stone-900 text-[10px] font-mono text-stone-400">
                <span className="text-[#c5a059] font-bold uppercase block mb-1">RAG Context Mapping:</span>
                This explanation was dynamically drafted by parsing primary source files including FIR charges, police files, and previous hearing logs. High court citation weights applied.
              </div>
            </div>

            {/* Modal Actions */}
            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => {
                  const targetCase = cases.find(c => c.id === activeNotifDetails.caseId);
                  if (targetCase) {
                    handleSelectCase(targetCase);
                    setCurrentTab("explorer");
                    setActiveNotifDetails(null);
                  }
                }}
                className="flex-1 py-2.5 rounded-xl bg-[#c5a059] hover:bg-[#e5c079] text-black font-bold text-xs tracking-wider uppercase font-mono transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <ExternalLink className="w-4 h-4" /> Go to Dossier Explorer
              </button>
              <button
                onClick={() => setActiveNotifDetails(null)}
                className="px-6 py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 font-bold text-xs tracking-wider uppercase font-mono transition-colors cursor-pointer"
              >
                Dismiss
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Footer credits and information */}
      <footer className="bg-[#0f0f0f] border-t border-stone-800 text-stone-500 py-8 px-6 mt-16" id="main-footer">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row justify-between items-center gap-4 text-xs font-medium">
          <p>© 2026 JusticeLens AI Research Project. Fictional dataset built for Explainable Agentic RAG evaluation.</p>
          <div className="flex gap-4">
            <span className="hover:text-[#c5a059] transition-colors">Dataset: 20 Cases (80 documents)</span>
            <span className="text-stone-800">|</span>
            <span className="hover:text-[#c5a059] transition-colors">Gemini-3.5-Flash</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
