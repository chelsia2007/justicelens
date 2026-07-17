import { useState, useEffect } from "react";
import { CaseData } from "../types";
import { X, Calendar, MapPin, ShieldAlert, Landmark, Scale, FileText, CheckCircle2, ChevronRight, Download, Clipboard, Sparkles, Bell } from "lucide-react";

interface CaseDetailProps {
  selectedCase: CaseData;
  activeDocFilename: string | null;
  onClose: () => void;
  onSelectDocument: (filename: string | null) => void;
  onTriggerAIChat?: (queryText: string) => void;
  followedCaseIds?: string[];
  onToggleFollow?: (caseId: string) => void;
  notifLoadingCaseId?: string | null;
}

export default function CaseDetail({ 
  selectedCase, 
  activeDocFilename, 
  onClose, 
  onSelectDocument, 
  onTriggerAIChat,
  followedCaseIds = [],
  onToggleFollow,
  notifLoadingCaseId = null
}: CaseDetailProps) {
  const [activeTab, setActiveTab] = useState<"overview" | "timeline" | "documents" | "ai_explainer">("overview");
  const [docContent, setDocContent] = useState<string | null>(null);
  const [docLoading, setDocLoading] = useState(false);
  const [copied, setCopied] = useState(false);

  // Fetch document contents when activeDocFilename changes
  useEffect(() => {
    if (activeDocFilename) {
      setDocLoading(true);
      fetch(`/api/cases/${selectedCase.id}/documents/${activeDocFilename}`)
        .then(res => {
          if (!res.ok) throw new Error("Failed to load document text");
          return res.json();
        })
        .then(data => {
          setDocContent(data.text);
        })
        .catch(err => {
          console.error(err);
          setDocContent("⚠️ Failed to load the authentic RAG document file. Check server configuration.");
        })
        .finally(() => {
          setDocLoading(false);
        });
    } else {
      setDocContent(null);
    }
  }, [activeDocFilename, selectedCase.id]);

  const handleCopy = () => {
    if (docContent) {
      navigator.clipboard.writeText(docContent);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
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
    <div className="flex flex-col h-full glass-panel rounded-2xl overflow-hidden shadow-2xl mt-8" id="case-detail-panel">
      {/* Header */}
      <div className="px-6 py-4 bg-white/5 border-b border-stone-800 flex items-start justify-between">
        <div>
          <div className="flex flex-wrap items-center gap-2 mb-1">
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-stone-800 border border-stone-700 text-stone-300 uppercase tracking-wider">
              {selectedCase.id}
            </span>
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border uppercase tracking-wider ${getStatusColor(selectedCase.currentStatus)}`}>
              {selectedCase.currentStatus}
            </span>
            {onToggleFollow && (
              <button
                onClick={() => onToggleFollow(selectedCase.id)}
                disabled={notifLoadingCaseId === selectedCase.id}
                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer disabled:opacity-50 ${
                  followedCaseIds.includes(selectedCase.id)
                    ? "bg-rose-500/10 border-rose-500/20 text-rose-400 hover:bg-rose-500/20 shadow-[0_0_8px_rgba(239,68,68,0.15)]"
                    : "bg-stone-800 border-stone-700 text-stone-400 hover:text-[#c5a059] hover:bg-stone-750"
                }`}
                title={followedCaseIds.includes(selectedCase.id) ? "Unfollow live docket updates" : "Follow this case to get live RAG updates"}
              >
                {notifLoadingCaseId === selectedCase.id ? (
                  <div className="w-2.5 h-2.5 border border-[#c5a059] border-t-transparent rounded-full animate-spin"></div>
                ) : (
                  <Bell className={`w-3 h-3 ${followedCaseIds.includes(selectedCase.id) ? "fill-rose-500 text-rose-500" : ""}`} />
                )}
                {followedCaseIds.includes(selectedCase.id) ? "Following Updates" : "Follow Case"}
              </button>
            )}
          </div>
          <h2 className="text-lg font-bold text-stone-100 tracking-tight leading-snug serif italic">{selectedCase.title}</h2>
          <p className="text-[11px] text-stone-400 mt-1.5 flex items-center gap-1.5">
            <MapPin className="w-3.5 h-3.5 text-[#c5a059]" />
            {selectedCase.district}, {selectedCase.state}
          </p>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 hover:bg-white/5 rounded-full text-stone-400 hover:text-stone-250 transition-colors cursor-pointer"
          id="close-detail-btn"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      {/* RAG Document Reader Overlay */}
      {activeDocFilename ? (
        <div className="flex-1 flex flex-col bg-black/80 text-stone-200 overflow-hidden" id="rag-document-reader">
          {/* Document Reader Header */}
          <div className="px-5 py-3 bg-[#0f0f0f] border-b border-stone-800 flex items-center justify-between shrink-0">
            <div className="flex items-center gap-2">
              <FileText className="w-4 h-4 text-[#c5a059]" />
              <span className="text-xs font-semibold text-stone-200 truncate max-w-md">
                Evidence Document: {activeDocFilename}
              </span>
            </div>
            <div className="flex items-center gap-2">
              <button
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1 rounded bg-stone-800 hover:bg-stone-750 border border-stone-700 text-[#c5a059] transition-colors cursor-pointer font-medium"
                title="Copy contents"
              >
                <Clipboard className="w-3 h-3" />
                {copied ? "Copied" : "Copy"}
              </button>
              <button
                onClick={() => onSelectDocument(null)}
                className="inline-flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-rose-950/20 hover:bg-rose-950/40 border border-rose-900/30 text-rose-400 transition-colors cursor-pointer font-medium"
              >
                Close File
              </button>
            </div>
          </div>

          {/* Document Reader Area */}
          <div className="flex-1 overflow-y-auto p-6 font-mono text-xs leading-relaxed bg-black/40 relative">
            {docLoading ? (
              <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 bg-[#0a0a0a]/90">
                <div className="w-8 h-8 border-4 border-stone-800 border-t-[#c5a059] rounded-full animate-spin"></div>
                <p className="text-[11px] text-stone-400">Retrieving case files from RAG storage...</p>
              </div>
            ) : (
              <pre className="whitespace-pre-wrap font-sans text-stone-300 border-l-2 border-[#c5a059]/40 pl-4 py-1">
                {docContent}
              </pre>
            )}
          </div>
        </div>
      ) : (
        /* Normal Tabs Content */
        <>
          {/* Tab Bar */}
          <div className="flex border-b border-stone-800 bg-black/20 shrink-0" id="detail-tabs">
            {(["overview", "timeline", "documents", "ai_explainer"] as const).map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveTab(tab)}
                className={`flex-1 py-3 text-[10px] md:text-xs font-semibold uppercase tracking-widest text-center transition-all border-b-2 cursor-pointer ${
                  activeTab === tab
                    ? "border-[#c5a059] text-[#c5a059] bg-[#0c0c0c]/85 font-bold"
                    : "border-transparent text-stone-400 hover:text-stone-200 hover:bg-white/5"
                }`}
              >
                {tab === "ai_explainer" ? "🤖 AI Explainer" : tab}
              </button>
            ))}
          </div>

          {/* Tab content area */}
          <div className="flex-1 overflow-y-auto p-6" id="detail-tab-content">
            {activeTab === "overview" && (
              <div className="space-y-6" id="overview-tab-content">
                {/* Investigation Summary Card */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-[#c5a059] mb-2 font-mono">Investigation Narrative</h4>
                  <div className="p-4 bg-white/5 border border-stone-800 rounded-xl text-stone-300 text-xs leading-relaxed shadow-xs">
                    {selectedCase.investigationSummary}
                  </div>
                </div>

                {/* Accused & Criminal Law Sections */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Accused List */}
                  <div className="p-4 border border-stone-800 rounded-xl bg-[#0c0c0c]/40 shadow-xs">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3 flex items-center gap-1.5">
                      <UsersIcon className="w-4 h-4 text-[#c5a059]" /> Accused Persons
                    </h5>
                    <div className="space-y-2">
                      {selectedCase.accused.map((person, idx) => (
                        <div key={idx} className="flex items-center justify-between p-2 rounded-lg bg-black/30 border border-stone-900/60">
                          <span className="text-xs font-semibold text-stone-200">{person.name}</span>
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider bg-white/5 border border-stone-800 text-stone-400">
                            {person.roleStatus}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Charge Sheet Details */}
                  <div className="p-4 border border-stone-800 rounded-xl bg-[#0c0c0c]/40 shadow-xs">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-3 flex items-center gap-1.5">
                      <ShieldAlert className="w-4 h-4 text-[#c5a059]" /> Penal Provisions
                    </h5>
                    <div className="space-y-1.5">
                      {selectedCase.chargeSheetDetails.sections.map((sec, idx) => (
                        <div key={idx} className="text-[11px] text-stone-300 flex items-start gap-1.5 leading-relaxed bg-rose-500/5 px-2.5 py-1.5 rounded-lg border border-rose-500/10">
                          <span className="font-bold text-rose-400 shrink-0">•</span>
                          <span>{sec}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Evidentiary Audit */}
                <div>
                  <h4 className="text-xs font-bold uppercase tracking-widest text-[#c5a059] mb-2 font-mono">Key Evidentiary Items</h4>
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {selectedCase.chargeSheetDetails.keyEvidence.map((ev, idx) => (
                      <div key={idx} className="p-3 bg-stone-900/60 border border-stone-800 rounded-xl flex items-center gap-2.5 text-xs text-stone-300 font-medium">
                        <CheckCircle2 className="w-4 h-4 text-[#c5a059] shrink-0" />
                        <span className="truncate">{ev}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Status-specific panels */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 border-t border-stone-800 pt-5">
                  {/* Bail Status */}
                  <div className="p-4 bg-[#0f0f0f]/40 border border-stone-800 rounded-xl">
                    <h5 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2 flex items-center gap-1.5">
                      <Landmark className="w-4 h-4 text-[#c5a059]" /> Bail Information
                    </h5>
                    <p className="text-xs text-stone-300 font-semibold mb-1">
                      Status: <span className={selectedCase.bailStatus.status === "Granted" ? "text-emerald-400 font-bold" : "text-rose-400 font-bold"}>{selectedCase.bailStatus.status}</span>
                    </p>
                    <p className="text-[11px] text-stone-400 leading-normal">{selectedCase.bailStatus.reasoning}</p>
                  </div>

                  {/* Judgment / Appeal Status */}
                  {selectedCase.finalJudgment.date ? (
                    <div className="p-4 bg-[#0f0f0f]/40 border border-stone-800 rounded-xl">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2 flex items-center gap-1.5">
                        <Scale className="w-4 h-4 text-rose-400" /> Judicial Decision
                      </h5>
                      <p className="text-xs text-stone-300 font-semibold mb-1">
                        Decision: {selectedCase.finalJudgment.decision}
                      </p>
                      <p className="text-[11px] text-stone-400 leading-normal">
                        Sentence: {selectedCase.finalJudgment.sentence}
                        <br />
                        Reasoning: {selectedCase.finalJudgment.reasoning}
                      </p>
                    </div>
                  ) : (
                    <div className="p-4 bg-[#0f0f0f]/40 border border-stone-800 rounded-xl">
                      <h5 className="text-xs font-bold uppercase tracking-wider text-stone-400 mb-2 flex items-center gap-1.5">
                        <Calendar className="w-4 h-4 text-amber-400" /> Future Trial Dates
                      </h5>
                      <p className="text-xs text-stone-300 font-semibold mb-1">
                        Next Hearing: <span className="text-amber-400 font-bold">{selectedCase.nextHearingDate || "Next Registry Cycle"}</span>
                      </p>
                      <p className="text-[11px] text-stone-400 leading-normal">
                        Purpose: Final examination of prosecution experts and framing additional evidence lines.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            )}

            {activeTab === "timeline" && (
              <div className="relative pl-6 border-l border-stone-800 ml-4 space-y-6" id="timeline-tab-content">
                {!selectedCase.timeline || selectedCase.timeline.length === 0 ? (
                  <div className="text-center py-6 text-stone-500 text-xs">
                    No granular chronological timeline registered for this case yet. You can query our AI Agent to generate one!
                  </div>
                ) : (
                  selectedCase.timeline.map((evt, idx) => (
                    <div key={idx} className="relative">
                      {/* Bullet marker */}
                      <span className="absolute -left-[31px] top-1 bg-black border-2 border-[#c5a059] rounded-full w-4 h-4 flex items-center justify-center shadow-xs">
                        <span className="w-1.5 h-1.5 bg-[#c5a059] rounded-full"></span>
                      </span>
                      <div>
                        <span className="text-[10px] font-bold text-[#c5a059] bg-[#c5a059]/10 border border-[#c5a059]/20 px-2.5 py-0.5 rounded-full font-mono">
                          {evt.date}
                        </span>
                        <h4 className="text-xs font-bold text-stone-100 mt-2 font-mono">{evt.event}</h4>
                        <p className="text-[11px] text-stone-400 mt-1 leading-relaxed">{evt.description}</p>
                      </div>
                    </div>
                  ))
                )}
              </div>
            )}

            {activeTab === "documents" && (
              <div className="space-y-4" id="documents-tab-content">
                <div className="p-4 bg-[#c5a059]/5 border border-[#c5a059]/10 rounded-xl mb-2">
                  <h4 className="text-xs font-bold text-stone-200 mb-1 flex items-center gap-1.5 font-mono">
                    <CheckCircle2 className="w-4 h-4 text-[#c5a059]" /> Ground Truth RAG Documents Hub
                  </h4>
                  <p className="text-[11px] text-stone-400 leading-normal">
                    This case has **{selectedCase.documents.length} authentic source text files** saved under the local directory `/src/data/documents/`. Click any document below to inspect the raw evidence text utilized in Retrieval-Augmented Generation (RAG).
                  </p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  {selectedCase.documents.map((doc) => (
                    <div
                      key={doc.id}
                      onClick={() => onSelectDocument(doc.filename)}
                      className="p-4 border border-stone-800 hover:border-[#c5a059]/60 bg-stone-900/10 rounded-xl transition-all cursor-pointer flex justify-between items-center group shadow-xs hover:shadow-lg"
                    >
                      <div className="flex gap-3 items-center min-w-0">
                        <div className="p-2 rounded-lg bg-stone-800 border border-stone-700 text-[#c5a059] group-hover:bg-[#c5a059] group-hover:text-black transition-colors shrink-0">
                          <FileText className="w-5 h-5" />
                        </div>
                        <div className="min-w-0">
                          <h4 className="text-xs font-bold text-stone-200 truncate group-hover:text-[#c5a059] transition-colors font-mono">
                            {doc.title}
                          </h4>
                          <span className="text-[10px] font-medium text-stone-400 flex items-center gap-1 uppercase mt-0.5 font-sans">
                            Type: {doc.type} • {doc.id}
                          </span>
                        </div>
                      </div>
                      <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-[#c5a059] group-hover:translate-x-1 transition-all shrink-0" />
                    </div>
                  ))}
                </div>
              </div>
            )}

            {activeTab === "ai_explainer" && (
              <div className="space-y-5 animate-fade-in" id="ai-explainer-tab-content">
                <div className="p-4 bg-gradient-to-br from-[#c5a059]/10 to-transparent border border-[#c5a059]/20 rounded-xl">
                  <h4 className="text-xs font-bold text-[#c5a059] mb-1 flex items-center gap-1.5 font-mono">
                    <Sparkles className="w-4 h-4 text-[#c5a059] animate-pulse" /> Explainable Agentic RAG Framework
                  </h4>
                  <p className="text-[11px] text-stone-300 leading-relaxed font-sans">
                    Our **Explainable Legal AI** is grounded directly in this case's official dataset. Select one of the primary legal questions below to command the agent to analyze the files and draft an explainable report instantly in the chat panel.
                  </p>
                </div>

                <div className="space-y-2.5">
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">Specialized Legal Auditing Actions</h5>
                  
                  <div className="grid grid-cols-1 gap-2.5">
                    <button
                      onClick={() => onTriggerAIChat?.(`Explain the detailed penal code applications in case ${selectedCase.id}. Standardize what the specific IPC/BNS sections mean for a normal citizen and check for inconsistencies.`)}
                      className="p-3.5 rounded-xl border border-stone-800 hover:border-[#c5a059]/40 bg-black/40 hover:bg-stone-900/10 text-left transition-all group cursor-pointer"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h6 className="text-xs font-bold text-stone-200 group-hover:text-[#c5a059] transition-colors font-mono">
                            ⚖️ Audit Section Charges & Citations
                          </h6>
                          <p className="text-[11px] text-stone-400 mt-1 leading-normal font-sans">
                            Translates complex IPC & BNS penal provisions cited in the chargesheet into plain civic explanations.
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-[#c5a059] shrink-0" />
                      </div>
                    </button>

                    <button
                      onClick={() => onTriggerAIChat?.(`Analyze the bail decision for case ${selectedCase.id}. Identify the primary factors that guided the judge's ruling based on the bail order records.`)}
                      className="p-3.5 rounded-xl border border-stone-800 hover:border-[#c5a059]/40 bg-black/40 hover:bg-stone-900/10 text-left transition-all group cursor-pointer"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h6 className="text-xs font-bold text-stone-200 group-hover:text-[#c5a059] transition-colors font-mono">
                            📂 Deconstruct Bail Orders & Arguments
                          </h6>
                          <p className="text-[11px] text-stone-400 mt-1 leading-normal font-sans">
                            Inspects the reasoning behind the bail status to explain why liberty was granted or denied.
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-[#c5a059] shrink-0" />
                      </div>
                    </button>

                    <button
                      onClick={() => onTriggerAIChat?.(`Review the official complaint or FIR for case ${selectedCase.id}. Evaluate the promptness of registration and summarize the core initial allegations.`)}
                      className="p-3.5 rounded-xl border border-stone-800 hover:border-[#c5a059]/40 bg-black/40 hover:bg-stone-900/10 text-left transition-all group cursor-pointer"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h6 className="text-xs font-bold text-stone-200 group-hover:text-[#c5a059] transition-colors font-mono">
                            ✍️ Evaluate Complaint & FIR Integrity
                          </h6>
                          <p className="text-[11px] text-stone-400 mt-1 leading-normal font-sans">
                            Pinpoints allegations, dates, and potential lag times between the crime and official recording.
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-[#c5a059] shrink-0" />
                      </div>
                    </button>

                    <button
                      onClick={() => onTriggerAIChat?.(`Examine the final judgment or current hearing details for case ${selectedCase.id}. Map out the legal arguments and core judicial logic step-by-step.`)}
                      className="p-3.5 rounded-xl border border-stone-800 hover:border-[#c5a059]/40 bg-black/40 hover:bg-stone-900/10 text-left transition-all group cursor-pointer"
                    >
                      <div className="flex justify-between items-start gap-2">
                        <div>
                          <h6 className="text-xs font-bold text-stone-200 group-hover:text-[#c5a059] transition-colors font-mono">
                            🏛️ Interpret Final Court Judgment & Decisions
                          </h6>
                          <p className="text-[11px] text-stone-400 mt-1 leading-normal font-sans">
                            Traces judicial reasoning, evidence weight, and key legal criteria leading to the ultimate court resolution.
                          </p>
                        </div>
                        <ChevronRight className="w-4 h-4 text-stone-500 group-hover:text-[#c5a059] shrink-0" />
                      </div>
                    </button>
                  </div>
                </div>

                {/* Cognitive State Visualizer */}
                <div className="p-4 bg-black/60 border border-stone-850 rounded-xl space-y-3">
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono flex items-center gap-1.5">
                    <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span> Active RAG Telemetry State
                  </h5>
                  <div className="grid grid-cols-2 gap-3 text-[10px] font-mono">
                    <div className="p-2.5 rounded bg-[#0a0a0a] border border-stone-900">
                      <span className="text-stone-500 block mb-0.5">Database Context</span>
                      <span className="text-emerald-400 font-bold">20/20 Cases Cataloged</span>
                    </div>
                    <div className="p-2.5 rounded bg-[#0a0a0a] border border-stone-900">
                      <span className="text-stone-500 block mb-0.5">Local Source Index</span>
                      <span className="text-[#c5a059] font-bold">{selectedCase.documents.length} Files Pre-Loaded</span>
                    </div>
                  </div>
                  <div className="p-2.5 rounded bg-[#0a0a0a] border border-stone-900 text-[10px] font-mono text-stone-400 leading-normal">
                    <span className="text-stone-500 block mb-1 font-bold text-[#c5a059]">CIVIC EXPLAINER MODEL</span>
                    Translating and parsing penal code mappings onto a conversational grounding matrix with complete document index referencing.
                  </div>
                </div>
              </div>
            )}
          </div>
        </>
      )}
    </div>
  );
}

// Inline fallback for missing icon
function UsersIcon(props: any) {
  return (
    <svg
      {...props}
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <path d="M16 21v-2a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4v2" />
      <circle cx="9" cy="7" r="4" />
      <path d="M22 21v-2a4 4 0 0 0-3-3.87" />
      <path d="M16 3.13a4 4 0 0 1 0 7.75" />
    </svg>
  );
}
