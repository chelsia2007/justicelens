import React, { useState } from "react";
import { CaseData } from "../types";
import { 
  Lock, 
  Unlock, 
  User, 
  Mail, 
  Bookmark, 
  ShieldCheck, 
  LogOut, 
  History, 
  Save, 
  CheckCircle2, 
  Eye, 
  X,
  Database,
  Briefcase,
  Layers,
  Signature,
  Sparkles,
  Bell
} from "lucide-react";

export interface CitizenProfile {
  name: string;
  age: number;
  email: string;
  phone: string;
  designation: string;
  citizenId: string;
  authorizedAt: string;
}

interface UserProfileProps {
  cases: CaseData[];
  savedCaseIds: string[];
  onToggleBookmark: (caseId: string) => void;
  onSelectCase: (c: CaseData) => void;
  onNavigate: (tab: "home" | "explorer" | "profile") => void;
  activityLogs: string[];
  onClearLogs: () => void;
  user: CitizenProfile | null;
  onLogin: (u: CitizenProfile) => void;
  onLogout: () => void;
  followedCaseIds?: string[];
  onToggleFollow?: (caseId: string) => void;
  notifications?: any[];
}

export default function UserProfile({
  cases,
  savedCaseIds,
  onToggleBookmark,
  onSelectCase,
  onNavigate,
  activityLogs,
  onClearLogs,
  user,
  onLogin,
  onLogout,
  followedCaseIds = [],
  onToggleFollow,
  notifications = []
}: UserProfileProps) {
  // Login form states for Citizens
  const [loginEmail, setLoginEmail] = useState("");
  const [loginName, setLoginName] = useState("");
  const [loginAge, setLoginAge] = useState<number | "">("");
  const [loginPhone, setLoginPhone] = useState("");
  const [loginDesignation, setLoginDesignation] = useState("Concerned Citizen");
  
  // Profile edit states (when logged in)
  const [isEditing, setIsEditing] = useState(false);
  const [editName, setEditName] = useState("");
  const [editAge, setEditAge] = useState<number | "">("");
  const [editEmail, setEditEmail] = useState("");
  const [editPhone, setEditPhone] = useState("");
  const [editDesignation, setEditDesignation] = useState("");
  const [saveSuccess, setSaveSuccess] = useState(false);

  // Load user bookmark cases
  const bookmarkedCases = cases.filter(c => savedCaseIds.includes(c.id));

  // Quick select citizen login templates
  const applyTemplate = (name: string, age: number, email: string, phone: string, designation: string) => {
    setLoginName(name);
    setLoginAge(age);
    setLoginEmail(email);
    setLoginPhone(phone);
    setLoginDesignation(designation);
  };

  const handleLoginSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const finalName = loginName.trim() || "Aarav Patel";
    const finalAge = Number(loginAge) || 29;
    const finalEmail = loginEmail.trim() || "aarav.patel@civicrights.org";
    const finalPhone = loginPhone.trim() || "+91 98210 12345";
    const finalDesignation = loginDesignation.trim() || "Legal Aid Volunteer";
    
    const randomPass = "CITIZEN-PASS-" + Math.floor(100000 + Math.random() * 900000);

    const newProfile: CitizenProfile = {
      name: finalName,
      age: finalAge,
      email: finalEmail,
      phone: finalPhone,
      designation: finalDesignation,
      citizenId: randomPass,
      authorizedAt: new Date().toISOString().replace("T", " ").substring(0, 19) + " UTC"
    };
    onLogin(newProfile);
  };

  const startEditProfile = () => {
    if (!user) return;
    setEditName(user.name);
    setEditAge(user.age);
    setEditEmail(user.email);
    setEditPhone(user.phone);
    setEditDesignation(user.designation);
    setIsEditing(true);
    setSaveSuccess(false);
  };

  const handleSaveProfile = (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) return;
    
    const updatedProfile: CitizenProfile = {
      ...user,
      name: editName.trim() || user.name,
      age: Number(editAge) || user.age,
      email: editEmail.trim() || user.email,
      phone: editPhone.trim() || user.phone,
      designation: editDesignation.trim() || user.designation
    };
    onLogin(updatedProfile);
    setIsEditing(false);
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "convicted": return "bg-rose-500/10 border-rose-500/20 text-rose-400";
      case "acquitted": return "bg-emerald-500/10 border-emerald-500/20 text-emerald-400";
      case "under trial": return "bg-amber-500/10 border-amber-500/20 text-amber-400";
      case "appealing": return "bg-blue-500/10 border-blue-500/20 text-blue-400";
      default: return "bg-stone-500/10 border-stone-500/20 text-stone-400";
    }
  };

  return (
    <div className="space-y-8 animate-fade-in" id="profile-root">
      {/* 1. Logged In Dashboard */}
      {user ? (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Left Column: Identity Card & Update Details */}
          <div className="lg:col-span-5 space-y-6">
            <div className="border border-[#c5a059]/30 rounded-2xl bg-gradient-to-b from-[#121212] to-[#0c0c0c] p-6 shadow-2xl relative overflow-hidden" id="citizen-pass-card">
              {/* Gold Citizen Overlay Ribbon */}
              <div className="absolute top-0 right-0 bg-[#c5a059] text-black text-[8px] font-bold uppercase px-3 py-1 font-mono tracking-widest origin-bottom-left rotate-45 translate-x-3 -translate-y-1">
                CITIZEN ACCESS
              </div>

              {/* Security Emblem Icon */}
              <div className="flex items-center gap-3 border-b border-stone-800 pb-5">
                <div className="p-3 bg-[#c5a059]/10 rounded-xl border border-[#c5a059]/20 text-[#c5a059]">
                  <ShieldCheck className="w-6 h-6 animate-pulse" />
                </div>
                <div>
                  <h3 className="font-bold text-stone-200 uppercase tracking-widest text-xs font-mono">
                    JusticeLens Public Docket
                  </h3>
                  <p className="text-[10px] text-[#c5a059] font-semibold tracking-wider font-mono">
                    AUTHORIZED CITIZEN SESSION
                  </p>
                </div>
              </div>

              {isEditing ? (
                <form onSubmit={handleSaveProfile} className="space-y-4 pt-4" id="edit-profile-form">
                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider text-stone-500 font-bold font-mono">Citizen Name</label>
                    <input
                      type="text"
                      required
                      value={editName}
                      onChange={(e) => setEditName(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-wider text-stone-500 font-bold font-mono">Age</label>
                      <input
                        type="number"
                        required
                        value={editAge}
                        onChange={(e) => setEditAge(e.target.value === "" ? "" : Number(e.target.value))}
                        className="w-full px-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                      />
                    </div>

                    <div className="space-y-1">
                      <label className="text-[9px] uppercase tracking-wider text-stone-500 font-bold font-mono">Designation</label>
                      <input
                        type="text"
                        required
                        value={editDesignation}
                        onChange={(e) => setEditDesignation(e.target.value)}
                        className="w-full px-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                      />
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider text-stone-500 font-bold font-mono">Email Address</label>
                    <input
                      type="email"
                      required
                      value={editEmail}
                      onChange={(e) => setEditEmail(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] uppercase tracking-wider text-stone-500 font-bold font-mono">Phone Number</label>
                    <input
                      type="text"
                      required
                      value={editPhone}
                      onChange={(e) => setEditPhone(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>

                  <div className="flex gap-2 pt-2">
                    <button
                      type="submit"
                      className="flex-1 py-1.5 rounded-xl bg-[#c5a059] hover:bg-[#e5c079] text-black font-bold text-[10px] tracking-wider uppercase transition-colors flex items-center justify-center gap-1 cursor-pointer"
                    >
                      <Save className="w-3.5 h-3.5" /> Save Changes
                    </button>
                    <button
                      type="button"
                      onClick={() => setIsEditing(false)}
                      className="px-3 py-1.5 rounded-xl bg-stone-900 hover:bg-stone-850 border border-stone-800 text-stone-400 font-bold text-[10px] tracking-wider uppercase transition-colors cursor-pointer"
                    >
                      Cancel
                    </button>
                  </div>
                </form>
              ) : (
                <div className="space-y-5 pt-5" id="profile-display">
                  <div className="space-y-1.5">
                    <span className="text-[9px] font-mono text-stone-500 uppercase font-semibold">Authorized Citizen</span>
                    <h2 className="text-xl font-bold text-stone-100 serif italic leading-none">{user.name}</h2>
                    <p className="text-[10px] text-stone-400 flex items-center gap-1.5">
                      <Briefcase className="w-3.5 h-3.5 text-[#c5a059]" /> {user.designation} (Age: {user.age})
                    </p>
                  </div>

                  <div className="grid grid-cols-2 gap-4 border-t border-b border-stone-900 py-4 font-mono text-[10px] text-stone-400">
                    <div>
                      <span className="text-stone-600 block mb-0.5">CITIZEN PASS ID</span>
                      <span className="text-emerald-400 font-bold flex items-center gap-1">
                        <span className="w-1.5 h-1.5 bg-emerald-400 rounded-full animate-pulse"></span>
                        {user.citizenId}
                      </span>
                    </div>
                    <div>
                      <span className="text-stone-600 block mb-0.5">CONTACT PHONE</span>
                      <span className="text-stone-200 font-bold">{user.phone}</span>
                    </div>
                    <div className="col-span-2 pt-1">
                      <span className="text-stone-600 block mb-0.5">EMAIL REGISTER</span>
                      <span className="text-stone-200 font-bold truncate block">{user.email}</span>
                    </div>
                    <div className="col-span-2">
                      <span className="text-stone-600 block mb-0.5">SESSION AUTHORIZATION DATE</span>
                      <span className="text-[#c5a059] font-bold">{user.authorizedAt}</span>
                    </div>
                  </div>

                  {saveSuccess && (
                    <div className="p-2.5 bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 rounded-xl text-[10px] flex items-center gap-1.5">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Citizen credentials updated in sandbox state.
                    </div>
                  )}

                  <div className="flex gap-2">
                    <button
                      onClick={startEditProfile}
                      className="flex-1 py-2 rounded-xl bg-stone-900 hover:bg-[#c5a059]/10 border border-stone-800 hover:border-[#c5a059]/40 text-stone-200 hover:text-[#c5a059] font-bold text-[10px] tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                    >
                      <Signature className="w-3.5 h-3.5" /> Update Pass Info
                    </button>
                    <button
                      onClick={onLogout}
                      className="px-3.5 py-2 rounded-xl bg-rose-955/20 hover:bg-rose-950/40 border border-rose-900/30 text-rose-400 font-bold text-[10px] tracking-wider uppercase transition-colors flex items-center justify-center gap-1.5 cursor-pointer"
                      title="Deauthorize citizen session"
                    >
                      <LogOut className="w-3.5 h-3.5" /> Revoke Pass
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Quick Informational Notice */}
            <div className="p-4 rounded-xl border border-stone-800 bg-black/40 text-stone-500 text-[10px] leading-relaxed animate-pulse" id="security-clause">
              <span className="font-bold text-stone-400 block mb-1 uppercase font-mono tracking-wider text-[#c5a059]">Civic Education Shield</span>
              JusticeLens is a simulated civic dockets system. Citizen profiles let you interact with the educational dockets. All data is mock and synthesized strictly for agentic learning evaluation.
            </div>
          </div>

          {/* Right Column: Bookmarked Cases & Activity Logs */}
          <div className="lg:col-span-7 space-y-6">
            
            {/* Bookmarked / Saved Cases */}
            <div className="border border-stone-800 rounded-2xl bg-[#0f0f0f] p-6 shadow-xl space-y-4" id="saved-cases-card">
              <h3 className="text-sm font-bold text-stone-200 uppercase tracking-wider font-mono flex items-center gap-2">
                <Bookmark className="w-4 h-4 text-[#c5a059] fill-[#c5a059]/20" /> Citizen Case Watch-list ({bookmarkedCases.length})
              </h3>

              {bookmarkedCases.length === 0 ? (
                <div className="p-8 border border-dashed border-stone-800 rounded-xl text-center text-stone-500" id="no-saved-cases-placeholder">
                  <Bookmark className="w-8 h-8 mx-auto mb-2 text-stone-700 animate-pulse" />
                  <p className="text-xs font-semibold text-stone-400">Your watch-list is currently empty</p>
                  <p className="text-[10px] text-stone-500 mt-1 max-w-sm mx-auto leading-normal">
                    Browse cases in the Database Explorer and pin key dockets to follow. They will show up here under your citizen watch-list.
                  </p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4" id="bookmarked-cases-grid">
                  {bookmarkedCases.map(c => (
                    <div 
                      key={c.id}
                      className="p-4 border border-stone-800/80 hover:border-[#c5a059]/30 rounded-xl bg-black/40 flex flex-col justify-between group transition-colors relative"
                    >
                      {/* Unpin button */}
                      <button
                        onClick={() => onToggleBookmark(c.id)}
                        className="absolute top-3 right-3 text-stone-500 hover:text-rose-400 transition-colors cursor-pointer"
                        title="Unpin Case"
                      >
                        <X className="w-3.5 h-3.5" />
                      </button>

                      <div className="space-y-2">
                        <div className="flex items-center gap-1.5">
                          <span className="text-[8px] font-mono font-bold tracking-wider px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-[#c5a059]">
                            {c.id}
                          </span>
                          <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wider ${getStatusColor(c.currentStatus)}`}>
                            {c.currentStatus}
                          </span>
                        </div>
                        <h4 className="text-xs font-bold text-stone-200 line-clamp-1 serif italic">{c.title}</h4>
                        <p className="text-[9px] font-mono text-stone-500">{c.crimeType}</p>
                      </div>

                      <div className="pt-4 mt-2 border-t border-stone-900/60 flex items-center justify-between">
                        <span className="text-[9px] text-stone-500 font-mono">FIR: {c.firDate}</span>
                        <button
                          onClick={() => {
                            onSelectCase(c);
                            onNavigate("explorer");
                          }}
                          className="inline-flex items-center gap-1 text-[10px] font-bold text-[#c5a059] hover:text-[#e5c079] font-mono transition-all cursor-pointer"
                        >
                          Explore <Eye className="w-3 h-3 group-hover:scale-110" />
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>

            {/* Followed Cases & RAG Alerts Hub */}
            <div className="border border-stone-800 rounded-2xl bg-[#0f0f0f] p-6 shadow-xl space-y-4 animate-fade-in" id="followed-cases-card">
              <h3 className="text-sm font-bold text-stone-200 uppercase tracking-wider font-mono flex items-center gap-2">
                <Bell className="w-4 h-4 text-rose-400 fill-rose-500/10" /> Citizen Live Subscriptions ({followedCaseIds.length})
              </h3>

              {followedCaseIds.length === 0 ? (
                <div className="p-8 border border-dashed border-stone-800 rounded-xl text-center text-stone-500" id="no-followed-cases-placeholder">
                  <Bell className="w-8 h-8 mx-auto mb-2 text-stone-700 animate-pulse" />
                  <p className="text-xs font-semibold text-stone-400">Your live alerts list is currently empty</p>
                  <p className="text-[10px] text-stone-500 mt-1 max-w-sm mx-auto leading-normal">
                    Follow cases in the Database Explorer to establish secure RAG communication links. You will be notified of docket updates immediately!
                  </p>
                </div>
              ) : (
                <div className="space-y-4 animate-fade-in" id="followed-cases-list">
                  {cases.filter(c => followedCaseIds.includes(c.id)).map(c => {
                    const caseNotifications = notifications.filter(n => n.caseId === c.id);
                    return (
                      <div 
                        key={c.id}
                        className="p-4 border border-stone-800/80 rounded-xl bg-black/40 flex flex-col gap-3 group hover:border-[#c5a059]/20 transition-all"
                      >
                        <div className="flex justify-between items-start gap-2 border-b border-stone-900/60 pb-2.5">
                          <div className="space-y-1">
                            <div className="flex items-center gap-2">
                              <span className="text-[8px] font-mono font-bold px-1.5 py-0.5 rounded bg-stone-900 border border-stone-800 text-[#c5a059]">
                                {c.id}
                              </span>
                              <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded-full border uppercase tracking-wider ${getStatusColor(c.currentStatus)}`}>
                                {c.currentStatus}
                              </span>
                            </div>
                            <h4 className="text-xs font-bold text-stone-100 serif italic">{c.title}</h4>
                          </div>

                          <button
                            onClick={() => onToggleFollow && onToggleFollow(c.id)}
                            className="p-1 rounded bg-stone-900/50 hover:bg-rose-950/20 text-rose-400 hover:text-rose-300 border border-stone-800/80 hover:border-rose-900/30 transition-colors cursor-pointer text-[10px] font-mono font-bold tracking-tight px-2 flex items-center gap-1"
                            title="Unsubscribe alerts"
                          >
                            <X className="w-3 h-3" /> Unfollow
                          </button>
                        </div>

                        {/* Recent Alerts Feed for this case */}
                        <div className="space-y-2">
                          <span className="text-[8px] font-mono font-bold text-stone-500 uppercase tracking-widest block">Docket Update Feed ({caseNotifications.length})</span>
                          {caseNotifications.length === 0 ? (
                            <div className="text-[10px] text-stone-600 font-mono italic p-2.5 bg-stone-950/30 rounded border border-stone-900/40">
                              Awaiting RAG updates. Use "Force RAG Audit" in the bell to generate news.
                            </div>
                          ) : (
                            <div className="space-y-1.5">
                              {caseNotifications.map((notif) => (
                                <div 
                                  key={notif.id}
                                  className="p-2.5 rounded-lg bg-stone-950/50 border border-stone-900/60 text-stone-300 hover:text-[#c5a059] transition-all flex justify-between items-center gap-2"
                                >
                                  <div>
                                    <div className="flex items-center gap-1.5">
                                      <span className="text-[8px] font-mono text-stone-500">{notif.date}</span>
                                      {!notif.isRead && (
                                        <span className="h-1.5 w-1.5 rounded-full bg-rose-500"></span>
                                      )}
                                    </div>
                                    <p className="text-[11px] font-bold font-mono text-stone-250 leading-relaxed mt-0.5">{notif.event}</p>
                                    <p className="text-[9px] text-stone-400 leading-normal line-clamp-1">{notif.description}</p>
                                  </div>
                                  
                                  <button
                                    onClick={() => {
                                      onSelectCase(c);
                                      onNavigate("explorer");
                                    }}
                                    className="px-2 py-1 rounded bg-[#c5a059]/10 hover:bg-[#c5a059]/20 border border-[#c5a059]/20 text-[#c5a059] font-bold font-mono text-[9px] tracking-wider uppercase transition-all shrink-0 cursor-pointer flex items-center gap-0.5"
                                  >
                                    Report <Sparkles className="w-2.5 h-2.5" />
                                  </button>
                                </div>
                              ))}
                            </div>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            {/* Audit Trail / Recent Activity Ledger */}
            <div className="border border-stone-800 rounded-2xl bg-[#0f0f0f] p-6 shadow-xl space-y-4" id="activity-ledger-card">
              <div className="flex items-center justify-between border-b border-stone-900 pb-3">
                <h3 className="text-sm font-bold text-stone-200 uppercase tracking-wider font-mono flex items-center gap-2">
                  <History className="w-4 h-4 text-[#c5a059]" /> Citizen Sandbox Audit Log
                </h3>
                {activityLogs.length > 0 && (
                  <button
                    onClick={onClearLogs}
                    className="text-[9px] font-mono font-bold text-stone-500 hover:text-stone-300 uppercase cursor-pointer"
                  >
                    Purge Logs
                  </button>
                )}
              </div>

              <div className="font-mono text-[10px] text-stone-400 bg-black/60 border border-stone-900 rounded-xl p-4 max-h-56 overflow-y-auto space-y-2.5 scrollbar-hide" id="audit-trail-scroller">
                {activityLogs.length === 0 ? (
                  <div className="text-center py-4 text-stone-600">
                    No active sandbox events logged in this session.
                  </div>
                ) : (
                  activityLogs.map((log, index) => (
                    <div key={index} className="flex gap-2 items-start leading-relaxed border-b border-stone-900/40 pb-1.5">
                      <span className="text-emerald-500 font-bold select-none">&gt;&gt;</span>
                      <p className="flex-1">{log}</p>
                    </div>
                  ))
                )}
              </div>
            </div>

          </div>
        </div>
      ) : (
        /* 2. Logged Out Login Screen */
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch max-w-5xl mx-auto" id="citizen-login-view">
          {/* Left Column: Form & Preset Template Selection */}
          <div className="lg:col-span-6 border border-stone-800 rounded-2xl bg-[#0d0d0d] p-8 shadow-2xl space-y-6 relative flex flex-col justify-between" id="login-container">
            <div className="absolute top-0 left-1/2 -translate-x-1/2 w-48 h-48 bg-[#c5a059]/5 blur-2xl rounded-full pointer-events-none" />
            
            <div className="space-y-6 relative z-10">
              <div className="text-center space-y-2">
                <div className="p-3 bg-[#c5a059]/10 rounded-full border border-[#c5a059]/20 text-[#c5a059] w-fit mx-auto mb-2 animate-bounce">
                  <Unlock className="w-5 h-5" />
                </div>
                <h2 className="text-2xl font-bold text-stone-100 serif italic">Authorize Citizen Docket Pass</h2>
                <p className="text-[11px] text-stone-400 max-w-xs mx-auto">
                  Provide your citizen information to establish an educational sandbox session and interact with the 20 case dockets.
                </p>
              </div>

              {/* Template presets buttons */}
              <div className="space-y-2" id="login-presets">
                <span className="text-[9px] font-mono text-stone-500 uppercase font-bold tracking-wider block">PRE-AUTHORIZED MOCK PROFILES:</span>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => applyTemplate(
                      "Aarav Patel", 
                      29, 
                      "aarav.patel@civicrights.org", 
                      "+91 98210 12345", 
                      "Legal Aid Volunteer"
                    )}
                    className="p-2 text-left border border-stone-900 hover:border-[#c5a059]/30 rounded-xl bg-black/30 hover:bg-[#c5a059]/5 transition-all flex flex-col justify-between cursor-pointer group h-full"
                  >
                    <div>
                      <h4 className="text-[10px] font-bold text-stone-200 group-hover:text-[#c5a059] transition-colors font-mono">Aarav Patel</h4>
                      <span className="text-[8px] text-stone-500 block leading-tight mt-0.5">Legal Aid Volunteer</span>
                    </div>
                    <span className="text-[7px] font-mono px-1.5 py-0.5 mt-2 rounded bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 font-bold self-start uppercase">AID VOLUNTEER</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTemplate(
                      "Meera Nair", 
                      35, 
                      "meera.nair@pressindia.in", 
                      "+91 91234 88888", 
                      "Independent Legal Journalist"
                    )}
                    className="p-2 text-left border border-stone-900 hover:border-[#c5a059]/30 rounded-xl bg-black/30 hover:bg-[#c5a059]/5 transition-all flex flex-col justify-between cursor-pointer group h-full"
                  >
                    <div>
                      <h4 className="text-[10px] font-bold text-stone-200 group-hover:text-[#c5a059] transition-colors font-mono">Meera Nair</h4>
                      <span className="text-[8px] text-stone-500 block leading-tight mt-0.5">Legal Journalist</span>
                    </div>
                    <span className="text-[7px] font-mono px-1.5 py-0.5 mt-2 rounded bg-blue-500/10 text-blue-400 border border-blue-500/20 font-bold self-start uppercase">JOURNALIST</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => applyTemplate(
                      "Kabir Sen", 
                      22, 
                      "kabir.sen@nalsar.ac.in", 
                      "+91 80123 45678", 
                      "Law Student / RTI Scholar"
                    )}
                    className="p-2 text-left border border-stone-900 hover:border-[#c5a059]/30 rounded-xl bg-black/30 hover:bg-[#c5a059]/5 transition-all flex flex-col justify-between cursor-pointer group h-full"
                  >
                    <div>
                      <h4 className="text-[10px] font-bold text-stone-200 group-hover:text-[#c5a059] transition-colors font-mono">Kabir Sen</h4>
                      <span className="text-[8px] text-stone-500 block leading-tight mt-0.5">RTI Scholar</span>
                    </div>
                    <span className="text-[7px] font-mono px-1.5 py-0.5 mt-2 rounded bg-purple-500/10 text-purple-400 border border-purple-500/20 font-bold self-start uppercase">SCHOLAR</span>
                  </button>
                </div>
              </div>

              {/* Citizen Information Registration Form */}
              <form onSubmit={handleLoginSubmit} className="space-y-4" id="login-form">
                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-stone-500 font-bold block">Citizen Full Name</label>
                  <div className="relative">
                    <User className="absolute left-3 top-2.5 h-4 w-4 text-stone-600" />
                    <input
                      type="text"
                      required
                      placeholder="e.g. Rajesh Kumar"
                      value={loginName}
                      onChange={(e) => setLoginName(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 placeholder-stone-700 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-stone-500 font-bold block">Age</label>
                    <input
                      type="number"
                      required
                      placeholder="e.g. 28"
                      value={loginAge}
                      min="1"
                      max="120"
                      onChange={(e) => setLoginAge(e.target.value === "" ? "" : Number(e.target.value))}
                      className="w-full px-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 placeholder-stone-700 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>

                  <div className="space-y-1">
                    <label className="text-[9px] font-mono uppercase tracking-wider text-stone-500 font-bold block">Designation / Profession</label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. College Student"
                      value={loginDesignation}
                      onChange={(e) => setLoginDesignation(e.target.value)}
                      className="w-full px-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 placeholder-stone-700 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-stone-500 font-bold block">Email Address</label>
                  <div className="relative">
                    <Mail className="absolute left-3 top-2.5 h-4 w-4 text-stone-600" />
                    <input
                      type="email"
                      required
                      placeholder="e.g. citizen@civilsociety.in"
                      value={loginEmail}
                      onChange={(e) => setLoginEmail(e.target.value)}
                      className="w-full pl-9 pr-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 placeholder-stone-700 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[9px] font-mono uppercase tracking-wider text-stone-500 font-bold block">Phone Number</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. +91 99999 88888"
                    value={loginPhone}
                    onChange={(e) => setLoginPhone(e.target.value)}
                    className="w-full px-3 py-1.5 bg-[#050505] border border-stone-800 rounded-lg text-xs text-stone-100 placeholder-stone-700 focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-2.5 mt-2 rounded-xl bg-[#c5a059] hover:bg-[#e5c079] text-black font-bold text-xs tracking-wider uppercase transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-[0_0_12px_rgba(197,160,89,0.15)]"
                >
                  <Unlock className="w-4 h-4" /> Issue Citizen Docket Pass
                </button>
              </form>
            </div>
          </div>

          {/* Right Column: Beautiful Glowing Explanation of our Agentic AI Legal Process */}
          <div className="lg:col-span-6 border border-stone-800 rounded-2xl bg-stone-900/10 p-8 flex flex-col justify-between space-y-6 relative overflow-hidden" id="agentic-explanation-panel">
            <div className="absolute top-0 right-0 w-64 h-64 bg-[#c5a059]/5 blur-3xl rounded-full pointer-events-none" />
            
            <div className="space-y-5">
              <div className="flex items-center gap-2.5 text-[#c5a059]">
                <Sparkles className="w-5 h-5 animate-pulse" />
                <span className="font-mono text-xs font-bold uppercase tracking-widest">Explainable Agentic AI Paradigm</span>
              </div>
              
              <h3 className="text-xl font-bold text-stone-100 serif italic">How JusticeLens Demystifies the Law</h3>
              
              <p className="text-xs text-stone-400 leading-relaxed">
                Traditional legal lookup tools return a mountain of dry PDF files that are hard to interpret. JusticeLens employs **Agentic RAG (Retrieval-Augmented Generation)** to act as an active cognitive companion for citizens.
              </p>

              <div className="space-y-4 pt-2">
                {/* Stage 1 */}
                <div className="flex gap-3 items-start">
                  <div className="w-6 h-6 rounded-full bg-[#c5a059]/10 text-[#c5a059] border border-[#c5a059]/20 flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                    1
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-stone-200 font-mono">Multi-File Document Retrieval</h4>
                    <p className="text-[11px] text-stone-400 leading-relaxed">
                      When you query a case, our agent dynamically retrieves matching paragraphs across original files (FIR filings, police reports, and official orders) to ground its responses with verifiable facts.
                    </p>
                  </div>
                </div>

                {/* Stage 2 */}
                <div className="flex gap-3 items-start">
                  <div className="w-6 h-6 rounded-full bg-blue-500/10 text-blue-400 border border-blue-500/20 flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                    2
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-stone-200 font-mono">Legally Grounded Inferences</h4>
                    <p className="text-[11px] text-stone-400 leading-relaxed">
                      Instead of relying on general knowledge, Gemini-3.5-Flash analyzes the **specific sections of penal code** cited in the chargesheet, breaking down their definitions into clear, plain language.
                    </p>
                  </div>
                </div>

                {/* Stage 3 */}
                <div className="flex gap-3 items-start">
                  <div className="w-6 h-6 rounded-full bg-purple-500/10 text-purple-400 border border-purple-500/20 flex items-center justify-center font-mono text-[10px] font-bold shrink-0">
                    3
                  </div>
                  <div className="space-y-0.5">
                    <h4 className="text-xs font-semibold text-stone-200 font-mono">Inconsistency & Procedural Auditing</h4>
                    <p className="text-[11px] text-stone-400 leading-relaxed">
                      The AI inspects the sequence of events (timeline gaps, delayed FIRs, or bail reasoning) to point out key procedural aspects that citizens need to understand, ensuring high-fidelity explanations.
                    </p>
                  </div>
                </div>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-black/40 border border-stone-850 text-[10px] text-stone-500 leading-relaxed font-mono">
              <span className="text-[#c5a059] font-bold">🎯 CHOOSE A PRESET PROFILE ABOVE OR TYPE YOURS</span> to instantly generate your session key and begin auditing fictional criminal justice records with your dedicated Agentic Legal Companion!
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
