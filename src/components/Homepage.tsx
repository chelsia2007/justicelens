import React, { useState } from "react";
import { CaseData } from "../types";
import { 
  Scale, 
  ArrowRight, 
  FileText, 
  Search, 
  ShieldCheck, 
  Database, 
  Compass, 
  CheckCircle2, 
  AlertCircle,
  Bookmark,
  Zap,
  Globe,
  Lock
} from "lucide-react";

interface HomepageProps {
  cases: CaseData[];
  onSelectCase: (c: CaseData) => void;
  onNavigate: (tab: "home" | "explorer" | "profile") => void;
  onSetSearch: (term: string) => void;
  savedCaseIds: string[];
  onToggleBookmark: (caseId: string) => void;
}

export default function Homepage({ 
  cases, 
  onSelectCase, 
  onNavigate, 
  onSetSearch,
  savedCaseIds,
  onToggleBookmark
}: HomepageProps) {
  const [localSearch, setLocalSearch] = useState("");

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (localSearch.trim()) {
      onSetSearch(localSearch);
      onNavigate("explorer");
    }
  };

  // Dynamically select 3 distinct "Interesting Cases" from the dataset
  const getInterestingCases = (): CaseData[] => {
    if (cases.length === 0) return [];
    
    // Find interesting categories
    const cyberCase = cases.find(c => c.crimeType.toLowerCase().includes("cyber"));
    const environmentalCase = cases.find(c => c.crimeType.toLowerCase().includes("pollution") || c.crimeType.toLowerCase().includes("environmental"));
    const fraudCase = cases.find(c => c.crimeType.toLowerCase().includes("embezzlement") || c.crimeType.toLowerCase().includes("scam") || c.id === "CASE-2026-1001");
    
    const selected: CaseData[] = [];
    if (cyberCase) selected.push(cyberCase);
    if (environmentalCase) selected.push(environmentalCase);
    if (fraudCase && !selected.some(s => s.id === fraudCase.id)) selected.push(fraudCase);
    
    // Fill up to 3 if we are short
    for (const c of cases) {
      if (selected.length >= 3) break;
      if (!selected.some(s => s.id === c.id)) {
        selected.push(c);
      }
    }
    
    return selected;
  };

  const featured = getInterestingCases();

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
    <div className="space-y-12 animate-fade-in" id="homepage-root">
      {/* Premium Hero Banner */}
      <section 
        className="relative py-16 px-8 rounded-3xl border border-stone-800 bg-[#0d0d0d] overflow-hidden flex flex-col items-center text-center shadow-2xl"
        id="hero-banner"
      >
        {/* Subtle background glow */}
        <div className="absolute top-0 left-1/2 -translate-x-1/2 w-96 h-96 bg-[#c5a059]/5 blur-3xl rounded-full pointer-events-none" />
        <div className="absolute -bottom-10 left-10 w-48 h-48 bg-stone-900/40 blur-2xl rounded-full pointer-events-none" />
        
        <div className="relative z-10 max-w-3xl space-y-6">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#c5a059]/10 border border-[#c5a059]/20 text-[#c5a059] text-[10px] font-bold uppercase tracking-widest font-mono">
            <ShieldCheck className="w-3.5 h-3.5" /> SECURE VIRTUALLY GROUNDED DOSSIER REPOSITORY
          </div>
          
          <h1 className="text-4xl sm:text-5xl font-bold tracking-tight text-white serif italic">
            Delve into the Shadows of <span className="text-[#c5a059]">Justice</span>
          </h1>
          
          <p className="text-stone-300 text-sm sm:text-base leading-relaxed font-sans max-w-2xl mx-auto">
            Welcome to the JusticeLens Legal Sandbox. We feature 20 high-fidelity fictional case files—comprising First Information Reports, Forensic Audits, Bail Orders, and Judgments. Every investigative answer is strictly grounded in actual primary source files via agentic RAG.
          </p>

          {/* Quick Search on Homepage */}
          <form onSubmit={handleSearchSubmit} className="max-w-md mx-auto relative pt-4" id="home-search-form">
            <Search className="absolute left-4.5 top-7.5 h-4 w-4 text-stone-500" />
            <input
              type="text"
              placeholder="Query any case ID, accused name, or legal act..."
              value={localSearch}
              onChange={(e) => setLocalSearch(e.target.value)}
              className="w-full pl-11 pr-24 py-3 bg-[#050505] border border-stone-800 rounded-2xl text-stone-200 placeholder-stone-600 text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c5a059] focus:border-[#c5a059] shadow-inner"
              id="home-search-input"
            />
            <button
              type="submit"
              className="absolute right-2 top-5.5 px-3 py-1.5 rounded-xl bg-[#c5a059] hover:bg-[#e5c079] text-black text-[10px] font-bold tracking-wider uppercase transition-colors cursor-pointer"
            >
              Analyze
            </button>
          </form>
          
          <div className="flex items-center justify-center gap-6 text-[11px] text-stone-500 pt-2 font-mono">
            <span className="flex items-center gap-1.5"><Database className="w-3.5 h-3.5 text-[#c5a059]" /> 20 Full Profiles</span>
            <span>•</span>
            <span className="flex items-center gap-1.5"><FileText className="w-3.5 h-3.5 text-[#c5a059]" /> 80 Ground Truth Files</span>
            <span>•</span>
            <span className="flex items-center gap-1.5"><Globe className="w-3.5 h-3.5 text-[#c5a059]" /> Sandbox Environment</span>
          </div>
        </div>
      </section>

      {/* Featured / Interesting Cases Section */}
      <section className="space-y-6" id="interesting-cases-section">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-stone-900 pb-4">
          <div>
            <h2 className="text-2xl font-bold tracking-tight text-white serif italic flex items-center gap-2">
              <Compass className="w-5 h-5 text-[#c5a059]" /> Curated Dossiers of Interest
            </h2>
            <p className="text-xs text-stone-400 mt-1">
              Fictional criminal cases showcasing extreme complexity, sophisticated forensic evidence trails, or appeal challenges.
            </p>
          </div>
          <button
            onClick={() => {
              onSetSearch("");
              onNavigate("explorer");
            }}
            className="inline-flex items-center gap-1.5 text-xs text-[#c5a059] hover:text-[#e5c079] font-bold tracking-wider uppercase font-mono transition-colors"
          >
            Browse All 20 Cases <ArrowRight className="w-4 h-4" />
          </button>
        </div>

        {cases.length === 0 ? (
          <div className="p-12 text-center text-stone-500 text-xs border border-stone-800 rounded-2xl bg-[#0f0f0f]/50">
            <div className="w-6 h-6 border-2 border-[#c5a059] border-t-transparent rounded-full animate-spin mx-auto mb-2"></div>
            Decrypting case registers...
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6" id="featured-cases-grid">
            {featured.map((c) => {
              const isBookmarked = savedCaseIds.includes(c.id);
              return (
                <div 
                  key={c.id}
                  id={`featured-card-${c.id}`}
                  className="group flex flex-col justify-between p-6 rounded-2xl border border-stone-800 bg-gradient-to-b from-[#0f0f0f]/90 to-[#0c0c0c]/90 hover:border-[#c5a059]/50 transition-all duration-300 relative shadow-lg"
                >
                  {/* Bookmark Button */}
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      onToggleBookmark(c.id);
                    }}
                    className="absolute top-4 right-4 p-2 rounded-xl bg-black/40 border border-stone-900 text-stone-400 hover:text-[#c5a059] transition-all z-10"
                    title={isBookmarked ? "Remove Bookmark" : "Bookmark Case"}
                  >
                    <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-[#c5a059] text-[#c5a059]" : ""}`} />
                  </button>

                  <div className="space-y-4">
                    <div className="flex items-center gap-2">
                      <span className="text-[9px] font-mono font-bold tracking-widest px-2 py-0.5 rounded-md bg-stone-900 border border-stone-800 text-[#c5a059]">
                        {c.id}
                      </span>
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getStatusColor(c.currentStatus)}`}>
                        {c.currentStatus}
                      </span>
                    </div>

                    <div className="space-y-1">
                      <h3 className="text-base font-bold text-stone-100 group-hover:text-[#c5a059] transition-colors serif italic line-clamp-2 leading-snug">
                        {c.title}
                      </h3>
                      <p className="text-[10px] font-mono text-stone-500 font-semibold uppercase tracking-wider">
                        {c.crimeType}
                      </p>
                    </div>

                    <p className="text-[11px] text-stone-400 leading-relaxed font-sans line-clamp-4">
                      {c.investigationSummary}
                    </p>
                  </div>

                  <div className="pt-6 mt-6 border-t border-stone-900 flex items-center justify-between">
                    <span className="text-[10px] font-mono text-stone-500">
                      FIR: {c.firDate}
                    </span>
                    <button
                      onClick={() => {
                        onSelectCase(c);
                        onNavigate("explorer");
                      }}
                      className="inline-flex items-center gap-1.5 text-[11px] font-bold text-[#c5a059] group-hover:text-[#e5c079] transition-colors font-mono"
                    >
                      Audit Files <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Core AI Grounding Capabilities */}
      <section className="p-8 rounded-3xl border border-stone-800 bg-black/40 relative overflow-hidden" id="methodology-section">
        <div className="relative z-10 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-3">
            <div className="p-2.5 bg-[#c5a059]/5 border border-[#c5a059]/20 text-[#c5a059] rounded-xl w-fit">
              <Database className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-stone-200 uppercase tracking-wider font-mono">Explainable RAG</h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Every system response includes dynamic pointers referencing actual FIR text registries, investigation notes, and judicial precedents.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-2.5 bg-[#c5a059]/5 border border-[#c5a059]/20 text-[#c5a059] rounded-xl w-fit">
              <Zap className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-stone-200 uppercase tracking-wider font-mono">Dossier Chronology</h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Auto-generate granular chronology tables highlighting witness exams, police custody records, and judicial appeals instantly.
            </p>
          </div>

          <div className="space-y-3">
            <div className="p-2.5 bg-[#c5a059]/5 border border-[#c5a059]/20 text-[#c5a059] rounded-xl w-fit">
              <Lock className="w-5 h-5" />
            </div>
            <h4 className="text-sm font-bold text-stone-200 uppercase tracking-wider font-mono">Sandboxed Security</h4>
            <p className="text-xs text-stone-400 leading-relaxed">
              Access credentials are stored locally. Log in using our pre-authorized credentials to test Investigator Tier-3 clearance profiles.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
