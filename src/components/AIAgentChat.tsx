import { useState, useRef, useEffect } from "react";
import { ChatMessage, CaseDoc, CaseData } from "../types";
import { 
  Send, Bot, User, Sparkles, HelpCircle, FileText, X,
  Scale, ShieldAlert, CheckCircle2, Star, ChevronRight,
  RotateCcw, AlertCircle, BookOpen, Check, Layers, Play
} from "lucide-react";

interface AIAgentChatProps {
  selectedCase: CaseData | null;
  onSelectDocument: (filename: string) => void;
  triggerQuery?: { text: string; timestamp: number } | null;
}

export default function AIAgentChat({ selectedCase, onSelectDocument, triggerQuery }: AIAgentChatProps) {
  // Navigation: "chat" or "audit"
  const [activeMode, setActiveMode] = useState<"chat" | "audit">("chat");

  // 1. Standard Chat State
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: "welcome",
      role: "model",
      text: "Hello! I am the **JusticeLens Explainable AI Agent**. I can analyze our fictional criminal justice database of 20 cases and their 80+ official documents (FIRs, Court Orders, judgments).\n\n" +
            (selectedCase 
              ? `I see you are viewing **${selectedCase.id}: ${selectedCase.title}**. Ask me anything about this case—such as summarizing the FIR, explaining why the bail was ${selectedCase.bailStatus.status.toLowerCase()}, or evaluating the key evidence!`
              : "Ask me a cross-case analysis query (e.g., *'Which cases involve environmental pollution?'* or *'How many cases have active appeals?'*) or select a specific case to run localized Document-Level RAG!"),
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    }
  ]);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef<HTMLDivElement>(null);

  // 2. Multi-Agent Auditor State
  const [auditText, setAuditText] = useState("");
  const [auditLoading, setAuditLoading] = useState(false);
  const [auditResult, setAuditResult] = useState<any | null>(null);
  const [auditError, setAuditError] = useState<string | null>(null);
  const [rewriteMode, setRewriteMode] = useState(false); // false: Heatmap, true: Neutral Rewrite
  const [collapsedAgent, setCollapsedAgent] = useState<string | null>("judge");
  const [pipelineStep, setPipelineStep] = useState<number>(0); // 0: Idle, 1-5: Running steps, 6: Done
  const [agentLogs, setAgentLogs] = useState<string[]>([]);

  useEffect(() => {
    scrollRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages, loading]);

  // Handle selectedCase shifts
  useEffect(() => {
    if (selectedCase) {
      setMessages(prev => [
        ...prev,
        {
          id: `case-select-${selectedCase.id}-${Date.now()}`,
          role: "model",
          text: `Context shifted to **${selectedCase.id}: ${selectedCase.title}**.\n\nI have retrieved its **${selectedCase.documents.length} source dockets** (including FIR, Investigation Report, and Bail Order) for active RAG grounding. Ask me details about this specific case or try running a Multi-Agent Auditor report!`,
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    }
  }, [selectedCase]);

  // Handle triggered queries from CaseDetail
  useEffect(() => {
    if (triggerQuery && triggerQuery.text) {
      setActiveMode("chat");
      handleSend(triggerQuery.text);
    }
  }, [triggerQuery]);

  // Suggested questions for Chat
  const suggestions = selectedCase 
    ? [
        `Explain why bail was ${selectedCase.bailStatus.status.toLowerCase()} in this case.`,
        "What are the core sections of law filed in the charge sheet?",
        "Provide a high-level timeline of the investigation findings.",
        "Summarize the main evidence linking the accused to the crime."
      ]
    : [
        "Explain the acquittal in the ransomware case CASE-2026-1003",
        "Which cases are environmental pollution crimes?",
        "List all cases in Karnataka that are currently under trial.",
        "Identify cases where bail was denied on national security grounds."
      ];

  // Send a Chat Message (Conversational RAG)
  const handleSend = async (textToSend: string) => {
    if (!textToSend.trim() || loading) return;

    const userMsg: ChatMessage = {
      id: `msg-${Date.now()}`,
      role: "user",
      text: textToSend,
      timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
    };

    setMessages(prev => [...prev, userMsg]);
    setInput("");
    setLoading(true);

    try {
      const history = messages
        .filter(m => m.id !== "welcome" && !m.id.startsWith("case-select-"))
        .slice(-6)
        .map(m => ({
          role: m.role,
          parts: [{ text: m.text }]
        }));

      const res = await fetch("/api/chat", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          message: textToSend,
          caseId: selectedCase?.id || null,
          history
        })
      });

      if (!res.ok) throw new Error("Failed to get response from server");
      const data = await res.json();

      const botMsg: ChatMessage = {
        id: `msg-${Date.now() + 1}`,
        role: "model",
        text: data.reply,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        sources: data.sources || []
      };

      setMessages(prev => [...prev, botMsg]);

    } catch (err: any) {
      console.error(err);
      setMessages(prev => [
        ...prev,
        {
          id: `msg-err-${Date.now()}`,
          role: "model",
          text: "⚠️ **Error connecting to AI Agent:** Make sure the backend server is running and a valid `GEMINI_API_KEY` is set in Secrets.",
          timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  // Run the Multi-Agent Auditor Pipeline
  const handleRunAgenticAudit = async () => {
    if (!auditText.trim() || auditLoading) return;

    setAuditLoading(true);
    setAuditResult(null);
    setAuditError(null);
    setPipelineStep(1);
    setAgentLogs(["[SYSTEM] Multi-Agent Credibility Auditor Initialized..."]);

    // Start background API request to Gemini
    const apiPromise = fetch("/api/analyze-agents", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ text: auditText })
    });

    const logs = [
      "", // placeholder
      "🔍 [CLAIM_EXTRACTOR] Booting Claim Analyzer Agent...\n- Fact-checking input structure\n- Scanning grammar nodes\n- Extracting legal parties, times, and IPC citations...",
      "🛡️ [BIAS_DETECTOR] Booting Narrative Bias Agent...\n- Inspecting adjectives & vocabulary density\n- Flagging unsupported subjective opinions\n- Scoring emotional loadedness...",
      "📁 [EVIDENCE_AUDITOR] Booting Evidence Auditor Agent...\n- Checking citations against case archives\n- Finding material gaps in timeline events\n- Scanning for factual contradictions...",
      "✅ [FACT_CHECKER] Booting Verification Agent...\n- Benchmarking extracted claims against dataset\n- Measuring verification confidence factors\n- Resolving source matches...",
      "⚖️ [JUDGE_AGENT] Booting Supreme Judge Agent...\n- Aggregating outputs from all upstream agents\n- Synthesizing final verdict and confidence parameters\n- Drafting actionable mitigation advice..."
    ];

    // Animate through pipeline steps sequentially to simulate agent interactions beautifully
    for (let i = 1; i <= 5; i++) {
      setPipelineStep(i);
      setAgentLogs(prev => [...prev, logs[i]]);
      await new Promise(resolve => setTimeout(resolve, 1100));
    }

    try {
      setAgentLogs(prev => [...prev, "✨ [SYSTEM] Synthesizing explainable RAG report..."]);
      const response = await apiPromise;
      if (!response.ok) throw new Error("API call failed");
      const data = await response.json();
      setAuditResult(data);
      setPipelineStep(6); // Success / Complete
    } catch (err: any) {
      console.error(err);
      setAuditError("⚠️ Analysis failed. Please confirm your GEMINI_API_KEY is configured correctly and retry.");
      setPipelineStep(0);
    } finally {
      setAuditLoading(false);
    }
  };

  // Populate Auditor Input with selectedCase elements
  const loadCaseTemplate = (type: "summary" | "charges" | "bail") => {
    if (!selectedCase) return;
    if (type === "summary") {
      setAuditText(selectedCase.investigationSummary);
    } else if (type === "charges") {
      setAuditText(`OFFICIAL CHARGE REPORT:\nThe accused is charged under sections: ${selectedCase.chargeSheetDetails.sections.join(", ")}. Court filed in: ${selectedCase.chargeSheetDetails.courtFiledIn}. Major evidence found includes: ${selectedCase.chargeSheetDetails.keyEvidence.join("; ")}.`);
    } else if (type === "bail") {
      setAuditText(`BAIL ORDER PROCEEDINGS:\nStatus: ${selectedCase.bailStatus.status}. Date of Hearing: ${selectedCase.bailStatus.date}. Reasoning: ${selectedCase.bailStatus.reasoning}`);
    }
  };

  // Helper to get verdict color classes
  const getVerdictStyle = (verdict: string) => {
    const v = verdict?.toLowerCase() || "";
    if (v.includes("credible") || v.includes("factual") || v.includes("authentic")) {
      return {
        text: "text-emerald-400",
        bg: "bg-emerald-500/10 border-emerald-500/20",
        bullet: "text-emerald-500"
      };
    } else if (v.includes("biased") || v.includes("opinion") || v.includes("partial")) {
      return {
        text: "text-amber-400",
        bg: "bg-amber-500/10 border-amber-500/20",
        bullet: "text-amber-500"
      };
    } else {
      return {
        text: "text-rose-400",
        bg: "bg-rose-500/10 border-rose-500/20",
        bullet: "text-rose-500"
      };
    }
  };

  const currentVerdictStyle = getVerdictStyle(auditResult?.verdict);

  return (
    <div className="flex flex-col h-full bg-[#0c0c0c] border border-stone-800 rounded-2xl overflow-hidden shadow-2xl" id="ai-agent-panel">
      
      {/* Header Tabs switcher */}
      <div className="px-4 py-3 bg-black/40 border-b border-stone-800 flex flex-col sm:flex-row sm:items-center justify-between gap-2 shrink-0">
        <div className="flex items-center gap-2">
          <div className="p-1.5 bg-[#c5a059]/10 rounded-lg border border-[#c5a059]/20 text-[#c5a059]">
            <Sparkles className="w-4 h-4 animate-pulse" />
          </div>
          <div>
            <h3 className="font-semibold text-stone-100 text-xs flex items-center gap-1.5 font-mono">
              JusticeLens AI Panel
              <span className="inline-block w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse"></span>
            </h3>
            <p className="text-[9px] text-stone-400 font-mono">
              {selectedCase 
                ? `Active Grounding: ${selectedCase.id}`
                : "Active Grounding: Comprehensive Database"}
            </p>
          </div>
        </div>

        {/* Tab switchers */}
        <div className="flex p-0.5 bg-black/50 border border-stone-800 rounded-lg">
          <button
            onClick={() => setActiveMode("chat")}
            className={`px-3 py-1 rounded text-[9px] font-bold font-mono tracking-wider uppercase transition-all cursor-pointer ${
              activeMode === "chat" 
                ? "bg-[#c5a059] text-black" 
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            💬 RAG Chat
          </button>
          <button
            onClick={() => setActiveMode("audit")}
            className={`px-3 py-1 rounded text-[9px] font-bold font-mono tracking-wider uppercase transition-all cursor-pointer ${
              activeMode === "audit" 
                ? "bg-[#c5a059] text-black" 
                : "text-stone-400 hover:text-stone-200"
            }`}
          >
            🛡️ Agent Auditor
          </button>
        </div>
      </div>

      {/* --- CHAT MODE CONTENT --- */}
      {activeMode === "chat" && (
        <>
          {/* Messages Stream */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 min-h-[250px]" id="chat-messages">
            {messages.map((m) => {
              const isBot = m.role === "model";
              return (
                <div
                  key={m.id}
                  className={`flex gap-3 max-w-[85%] ${isBot ? "self-start" : "self-end ml-auto flex-row-reverse"}`}
                >
                  <div className={`p-2 rounded-xl border shrink-0 h-9 w-9 flex items-center justify-center ${
                    isBot 
                      ? "bg-stone-900 border-stone-800 text-[#c5a059]" 
                      : "bg-[#c5a059] border-[#c5a059] text-black"
                  }`}>
                    {isBot ? <Bot className="w-4 h-4" /> : <User className="w-4 h-4" />}
                  </div>
                  <div className="space-y-2">
                    <div className={`px-4 py-3 rounded-2xl text-xs leading-relaxed border ${
                      isBot 
                        ? "bg-black/45 border-stone-800/80 text-stone-200" 
                        : "bg-[#c5a059]/10 border border-[#c5a059]/20 text-stone-100"
                    }`}>
                      <div className="prose prose-invert prose-xs whitespace-pre-wrap font-sans">
                        {m.text.split("\n").map((line, idx) => {
                          let formatted = line;
                          const boldRegex = /\*\*(.*?)\*\*/g;
                          let match;
                          const elements: any[] = [];
                          let lastIdx = 0;
                          
                          while ((match = boldRegex.exec(line)) !== null) {
                            if (match.index > lastIdx) {
                              elements.push(line.substring(lastIdx, match.index));
                            }
                            elements.push(<strong key={match.index} className="text-white font-semibold">{match[1]}</strong>);
                            lastIdx = boldRegex.lastIndex;
                          }
                          if (lastIdx < line.length) {
                            elements.push(line.substring(lastIdx));
                          }

                          const content = elements.length > 0 ? elements : line;

                          if (line.trim().startsWith("- ")) {
                            return (
                              <ul key={idx} className="list-disc pl-4 my-1">
                                <li>{content}</li>
                              </ul>
                            );
                          }
                          return <p key={idx} className="my-1">{content}</p>;
                        })}
                      </div>
                    </div>

                    {/* Grounding Source Files References */}
                    {isBot && m.sources && m.sources.length > 0 && (
                      <div className="flex flex-wrap gap-1.5 pt-1" id="message-sources">
                        <span className="text-[9px] text-stone-500 flex items-center gap-1 font-medium uppercase tracking-wider w-full mb-1">
                          Retrieved Grounding Sources (RAG):
                        </span>
                        {m.sources.map((src) => (
                          <button
                            key={src.id}
                            onClick={() => onSelectDocument(src.filename)}
                            className="flex items-center gap-1 text-[10px] px-2 py-1 rounded bg-[#c5a059]/5 hover:bg-[#c5a059]/15 border border-[#c5a059]/20 text-[#c5a059] transition-colors cursor-pointer font-medium font-mono"
                          >
                            <FileText className="w-3 h-3" />
                            {src.id} ({src.type})
                          </button>
                        ))}
                      </div>
                    )}
                    <span className="text-[9px] text-stone-500 block text-right px-1">
                      {m.timestamp}
                    </span>
                  </div>
                </div>
              );
            })}

            {loading && (
              <div className="flex gap-3 max-w-[85%] self-start" id="chat-loading">
                <div className="p-2 rounded-xl border shrink-0 h-9 w-9 flex items-center justify-center bg-stone-900 border-stone-800 text-[#c5a059]">
                  <Bot className="w-4 h-4 animate-spin" />
                </div>
                <div className="px-4 py-3 rounded-2xl bg-black/45 border border-stone-800/80 text-xs text-stone-400 flex items-center gap-2">
                  <span className="inline-block w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce"></span>
                  <span className="inline-block w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce delay-100"></span>
                  <span className="inline-block w-1.5 h-1.5 bg-[#c5a059] rounded-full animate-bounce delay-200"></span>
                  AI Agent is retrieving & reading primary documents...
                </div>
              </div>
            )}
            <div ref={scrollRef} />
          </div>

          {/* Suggested Queries */}
          <div className="px-4 py-2 bg-black/50 border-t border-stone-800/60 overflow-x-auto whitespace-nowrap flex gap-2 no-scrollbar" id="suggestions-ribbon">
            {suggestions.map((s, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(s)}
                className="inline-flex items-center gap-1.5 text-[10px] px-2.5 py-1.5 rounded-full bg-stone-900/50 border border-stone-800 text-stone-300 hover:text-white hover:bg-[#c5a059]/10 hover:border-[#c5a059]/30 transition-all cursor-pointer font-normal whitespace-normal max-w-xs text-left"
              >
                <HelpCircle className="w-3 h-3 text-stone-500 shrink-0" />
                {s}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend(input);
            }}
            className="p-3 bg-black/60 border-t border-stone-800 flex gap-2"
            id="chat-input-form"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder={selectedCase 
                ? `Ask about ${selectedCase.id}...`
                : "Ask anything about our criminal databases..."}
              className="flex-1 px-3 py-2 bg-[#0a0a0a] border border-stone-800 rounded-xl text-stone-100 placeholder-stone-600 text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c5a059]"
              disabled={loading}
              id="chat-input"
            />
            <button
              type="submit"
              className="p-2 rounded-xl bg-[#c5a059] hover:bg-[#e5c079] text-black border border-[#c5a059] transition-colors disabled:opacity-50 cursor-pointer"
              disabled={!input.trim() || loading}
              id="chat-send-btn"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </>
      )}

      {/* --- AGENTIC AUDITOR MODE CONTENT --- */}
      {activeMode === "audit" && (
        <div className="flex-1 overflow-y-auto p-4 space-y-5" id="agentic-auditor-container">
          
          {/* A. Idle state / Input Entry Form */}
          {pipelineStep === 0 && !auditResult && (
            <div className="space-y-4 animate-fade-in" id="auditor-idle-panel">
              <div className="p-4 bg-gradient-to-br from-[#c5a059]/15 to-transparent border border-[#c5a059]/20 rounded-xl relative overflow-hidden">
                <h4 className="text-xs font-bold text-[#c5a059] mb-1 flex items-center gap-1.5 font-mono">
                  <Layers className="w-4 h-4 text-[#c5a059]" /> Multi-Agent Credibility Auditor
                </h4>
                <p className="text-[11px] text-stone-300 leading-relaxed font-sans">
                  Paste any legal news clipping, case narrative, or claim. We will dispatch 5 specialized agents sequentially to scan, detect bias, verify evidence, check fact integrity, and produce an **Explainable Verdict**.
                </p>
              </div>

              {/* selectedCase template injection tools */}
              {selectedCase ? (
                <div className="p-3 bg-stone-900/60 border border-stone-850 rounded-xl space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] text-stone-400 font-mono font-bold uppercase tracking-wider">
                      🎯 Local Case Grounding Templates: {selectedCase.id}
                    </span>
                  </div>
                  <div className="grid grid-cols-3 gap-1.5">
                    <button
                      onClick={() => loadCaseTemplate("summary")}
                      className="px-2 py-1.5 bg-black/40 hover:bg-[#c5a059]/10 border border-stone-800 hover:border-[#c5a059]/40 rounded-lg text-[9px] font-mono font-bold text-stone-300 hover:text-[#c5a059] transition-all cursor-pointer"
                    >
                      Dossier Brief
                    </button>
                    <button
                      onClick={() => loadCaseTemplate("charges")}
                      className="px-2 py-1.5 bg-black/40 hover:bg-[#c5a059]/10 border border-stone-800 hover:border-[#c5a059]/40 rounded-lg text-[9px] font-mono font-bold text-stone-300 hover:text-[#c5a059] transition-all cursor-pointer"
                    >
                      Charges Sheet
                    </button>
                    <button
                      onClick={() => loadCaseTemplate("bail")}
                      className="px-2 py-1.5 bg-black/40 hover:bg-[#c5a059]/10 border border-stone-800 hover:border-[#c5a059]/40 rounded-lg text-[9px] font-mono font-bold text-stone-300 hover:text-[#c5a059] transition-all cursor-pointer"
                    >
                      Bail Details
                    </button>
                  </div>
                </div>
              ) : (
                <div className="p-3 bg-stone-900/40 border border-dashed border-stone-800 rounded-xl text-center text-[10px] text-stone-500 font-mono">
                  💡 Tip: Select a case in Database Explorer to load RAG text templates instantly.
                </div>
              )}

              {/* Input Area */}
              <div className="space-y-1.5">
                <label className="text-[10px] text-stone-400 uppercase tracking-widest font-mono font-bold">Text to Audit</label>
                <textarea
                  value={auditText}
                  onChange={(e) => setAuditText(e.target.value)}
                  placeholder="Paste legal content, statement, or article text here to initiate Multi-Agent Audit..."
                  rows={6}
                  className="w-full p-3 bg-[#0a0a0a] border border-stone-800 rounded-xl text-stone-200 placeholder-stone-600 text-xs focus:outline-hidden focus:ring-1 focus:ring-[#c5a059] font-sans leading-relaxed"
                />
              </div>

              {auditError && (
                <div className="p-3 rounded-xl bg-rose-500/10 border border-rose-500/20 text-rose-400 text-xs flex items-center gap-2">
                  <AlertCircle className="w-4 h-4 shrink-0" />
                  <span>{auditError}</span>
                </div>
              )}

              <button
                onClick={handleRunAgenticAudit}
                disabled={!auditText.trim()}
                className="w-full py-3 rounded-xl bg-[#c5a059] hover:bg-[#e5c079] text-black font-extrabold font-mono text-xs uppercase tracking-wider transition-all disabled:opacity-40 disabled:pointer-events-none flex items-center justify-center gap-2 cursor-pointer shadow-lg shadow-[#c5a059]/10"
              >
                <Play className="w-4 h-4 fill-black" /> Run Agentic Audit Pipeline
              </button>
            </div>
          )}

          {/* B. Active Progress Pipeline state */}
          {pipelineStep >= 1 && pipelineStep <= 5 && (
            <div className="space-y-5 animate-fade-in py-4" id="auditor-loading-panel">
              <div className="text-center space-y-1">
                <h4 className="text-xs font-bold text-[#c5a059] uppercase tracking-widest font-mono flex items-center justify-center gap-2">
                  <span className="w-2 h-2 rounded-full bg-[#c5a059] animate-ping"></span>
                  Processing Multi-Agent Pipeline...
                </h4>
                <p className="text-[10px] text-stone-400">Dispatching specialized verification units sequentially</p>
              </div>

              {/* Progress Stepper Visualization */}
              <div className="space-y-3 bg-[#0a0a0a] border border-stone-850 p-4 rounded-xl relative">
                {[
                  { name: "Claim Extraction Agent", id: 1 },
                  { name: "Narrative Bias Agent", id: 2 },
                  { name: "Evidence Auditor Agent", id: 3 },
                  { name: "Fact Verification Agent", id: 4 },
                  { name: "Supreme Judge Agent", id: 5 }
                ].map((st) => {
                  const isCurrent = pipelineStep === st.id;
                  const isCompleted = pipelineStep > st.id;
                  return (
                    <div key={st.id} className="flex items-center gap-3">
                      <div className={`w-5 h-5 rounded-full flex items-center justify-center border font-mono text-[9px] font-bold ${
                        isCompleted 
                          ? "bg-emerald-500/10 border-emerald-500 text-emerald-400" 
                          : isCurrent 
                            ? "bg-[#c5a059]/10 border-[#c5a059] text-[#c5a059] animate-pulse" 
                            : "bg-stone-900 border-stone-800 text-stone-500"
                      }`}>
                        {isCompleted ? <Check className="w-3 h-3" /> : st.id}
                      </div>
                      <div className="flex-1">
                        <span className={`text-[11px] font-bold font-mono ${
                          isCompleted 
                            ? "text-stone-300" 
                            : isCurrent 
                              ? "text-[#c5a059]" 
                              : "text-stone-500"
                        }`}>
                          {st.name}
                        </span>
                        {isCurrent && (
                          <span className="text-[9px] text-[#c5a059]/70 ml-2 animate-pulse font-mono font-medium">(active reasoning...)</span>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Monospace live terminal logs */}
              <div className="space-y-1.5">
                <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono">🤖 Agent Console Output</h5>
                <div className="bg-black/80 font-mono text-emerald-400 text-[10px] p-4 rounded-xl border border-stone-850 h-44 overflow-y-auto space-y-1.5 shadow-inner">
                  {agentLogs.map((log, idx) => (
                    <div key={idx} className="whitespace-pre-wrap leading-relaxed border-b border-stone-900/40 pb-1.5 last:border-b-0 text-stone-300">
                      {log}
                    </div>
                  ))}
                  <div className="w-1.5 h-3 bg-emerald-400 animate-pulse inline-block"></div>
                </div>
              </div>
            </div>
          )}

          {/* C. Complete Results Dashboard */}
          {pipelineStep === 6 && auditResult && (
            <div className="space-y-6 animate-fade-in" id="auditor-results-panel">
              
              {/* Header metrics */}
              <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-center bg-[#0a0a0a] border border-stone-850 p-5 rounded-2xl">
                
                {/* Confidence Circular Meter */}
                <div className="md:col-span-5 flex flex-col items-center justify-center border-b md:border-b-0 md:border-r border-stone-850 pb-4 md:pb-0 md:pr-4">
                  <div className="relative w-24 h-24 flex items-center justify-center">
                    {/* SVG Progress Circle */}
                    <svg className="w-full h-full transform -rotate-90">
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        className="stroke-stone-800"
                        strokeWidth="6"
                        fill="transparent"
                      />
                      <circle
                        cx="48"
                        cy="48"
                        r="40"
                        className={
                          auditResult.confidence >= 75 
                            ? "stroke-emerald-500" 
                            : auditResult.confidence >= 40 
                              ? "stroke-amber-500" 
                              : "stroke-rose-500"
                        }
                        strokeWidth="6"
                        fill="transparent"
                        strokeDasharray={2 * Math.PI * 40}
                        strokeDashoffset={2 * Math.PI * 40 * (1 - auditResult.confidence / 100)}
                      />
                    </svg>
                    <div className="absolute text-center">
                      <span className="text-xl font-extrabold font-mono text-white block leading-none">
                        {auditResult.confidence}%
                      </span>
                      <span className="text-[8px] uppercase tracking-wider font-bold text-stone-400 mt-1 block">
                        CONFIDENCE
                      </span>
                    </div>
                  </div>
                  <span className={`text-[10px] font-bold font-mono px-2.5 py-0.5 rounded-full mt-3 uppercase border ${
                    auditResult.confidenceLevel === "High" 
                      ? "bg-emerald-500/10 border-emerald-500/20 text-emerald-400" 
                      : auditResult.confidenceLevel === "Medium" 
                        ? "bg-amber-500/10 border-amber-500/20 text-amber-400" 
                        : "bg-rose-500/10 border-rose-500/20 text-rose-400"
                  }`}>
                    {auditResult.confidenceLevel} Level
                  </span>
                </div>

                {/* Final Verdict text */}
                <div className="md:col-span-7 space-y-1.5">
                  <span className="text-[9px] font-bold text-[#c5a059] uppercase tracking-widest font-mono">SUPREME JUDGE VERDICT</span>
                  <h3 className={`text-xl font-bold serif italic leading-none ${currentVerdictStyle.text}`}>
                    {auditResult.verdict}
                  </h3>
                  <p className="text-[11px] text-stone-300 leading-normal font-sans">
                    The agentic consensus completed with high analytical convergence. View the explainability cards below.
                  </p>
                </div>
              </div>

              {/* 1. Explainability Card */}
              <div className={`p-5 rounded-2xl border ${currentVerdictStyle.bg} space-y-4 relative overflow-hidden`} id="explainability-card">
                <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-[#c5a059] to-transparent"></div>
                <div className="flex items-center gap-2 pb-2 border-b border-stone-850">
                  <Scale className="w-4 h-4 text-[#c5a059]" />
                  <h4 className="text-xs font-bold text-white uppercase tracking-wider font-mono">Explainability Report Card</h4>
                </div>

                {/* Why verdict reached */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono font-bold">Why reached</h5>
                  <ul className="space-y-1.5">
                    {auditResult.whyVerdict.map((reason: string, idx: number) => (
                      <li key={idx} className="text-xs text-stone-300 flex items-start gap-2 leading-relaxed">
                        <span className={`font-bold ${currentVerdictStyle.bullet} shrink-0`}>•</span>
                        <span>{reason}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Evidence Summary */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono font-bold">Evidence Analyzed</h5>
                  <ul className="space-y-1.5">
                    {auditResult.evidenceSummary.map((ev: string, idx: number) => (
                      <li key={idx} className="text-xs text-stone-300 flex items-start gap-2 leading-relaxed">
                        <span className="font-bold text-[#c5a059] shrink-0">•</span>
                        <span>{ev}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Bias Indicators */}
                <div className="space-y-2">
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono font-bold">Bias Indicators</h5>
                  <ul className="space-y-1.5">
                    {auditResult.biasIndicators.map((bias: string, idx: number) => (
                      <li key={idx} className="text-xs text-stone-300 flex items-start gap-2 leading-relaxed">
                        <span className="font-bold text-rose-400 shrink-0">•</span>
                        <span>{bias}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                {/* Recommendation */}
                <div className="p-3.5 bg-black/45 border border-stone-850 rounded-xl space-y-1">
                  <span className="text-[9px] font-bold text-[#c5a059] uppercase tracking-wider font-mono block">Auditor Recommendation</span>
                  <p className="text-xs text-stone-250 leading-relaxed font-sans">{auditResult.recommendation}</p>
                </div>
              </div>

              {/* 2. Heatmap vs Neutral Rewrite Selector */}
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-stone-800 pb-2">
                  <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono font-bold">Interactive Content Analyzer</h5>
                  <div className="flex p-0.5 bg-black/60 border border-stone-850 rounded-lg">
                    <button
                      onClick={() => setRewriteMode(false)}
                      className={`px-2.5 py-1 rounded text-[9px] font-bold font-mono tracking-wider uppercase transition-all cursor-pointer ${
                        !rewriteMode 
                          ? "bg-stone-800 text-[#c5a059] font-extrabold" 
                          : "text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      🎨 Bias Heatmap
                    </button>
                    <button
                      onClick={() => setRewriteMode(true)}
                      className={`px-2.5 py-1 rounded text-[9px] font-bold font-mono tracking-wider uppercase transition-all cursor-pointer ${
                        rewriteMode 
                          ? "bg-stone-800 text-[#c5a059] font-extrabold" 
                          : "text-stone-400 hover:text-stone-200"
                      }`}
                    >
                      🕊️ Rewrite Neutrally
                    </button>
                  </div>
                </div>

                {/* Heatmap View */}
                {!rewriteMode && (
                  <div className="space-y-3 animate-fade-in" id="heatmap-view">
                    <div className="flex flex-wrap items-center gap-4 text-[9px] font-mono text-stone-400 pb-1">
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-rose-500 shrink-0"></span> Emotionally Loaded
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-amber-500 shrink-0"></span> Subjective Opinion
                      </span>
                      <span className="flex items-center gap-1">
                        <span className="w-2 h-2 rounded-full bg-stone-500 shrink-0"></span> Objective Facts
                      </span>
                    </div>

                    <div className="p-4 bg-black/40 border border-stone-850 rounded-xl leading-relaxed text-xs space-y-1 font-sans">
                      {auditResult.heatmap.map((span: any, idx: number) => {
                        if (span.category === "emotional") {
                          return (
                            <span 
                              key={idx} 
                              className="inline-block text-rose-400 bg-rose-500/10 border-b border-rose-500/30 px-1 py-0.5 rounded mx-0.5"
                              title="Emotionally loaded phrase flagged by Bias Agent"
                            >
                              {span.text}
                            </span>
                          );
                        } else if (span.category === "opinion") {
                          return (
                            <span 
                              key={idx} 
                              className="inline-block text-amber-400 bg-amber-500/10 border-b border-amber-500/30 px-1 py-0.5 rounded mx-0.5"
                              title="Subjective opinion flagged by Bias Agent"
                            >
                              {span.text}
                            </span>
                          );
                        } else {
                          return (
                            <span key={idx} className="text-stone-300">
                              {span.text}
                            </span>
                          );
                        }
                      })}
                    </div>
                  </div>
                )}

                {/* Neutral Rewrite View */}
                {rewriteMode && (
                  <div className="space-y-3 animate-fade-in" id="rewrite-view">
                    <div className="grid grid-cols-1 gap-3">
                      <div className="p-3.5 bg-black/40 border border-stone-850 rounded-xl space-y-1">
                        <span className="text-[9px] font-bold text-stone-500 uppercase tracking-widest font-mono">Original Flagged Language</span>
                        <p className="text-xs text-stone-400 leading-relaxed font-sans">{auditText}</p>
                      </div>
                      <div className="p-4 bg-gradient-to-br from-emerald-500/10 to-transparent border border-emerald-500/20 rounded-xl space-y-2 shadow-inner">
                        <span className="text-[9px] font-extrabold text-emerald-400 uppercase tracking-widest font-mono flex items-center gap-1">
                          <CheckCircle className="w-3.5 h-3.5" /> Factual Neutral Rewrite
                        </span>
                        <p className="text-xs text-stone-200 leading-relaxed font-sans font-medium">{auditResult.neutralRewrite}</p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              {/* 3. Collapsible Reasoning Panel (Accordion) */}
              <div className="space-y-3">
                <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono font-bold">
                  How the AI Reached This Decision
                </h5>
                
                <div className="space-y-2" id="reasoning-accordion">
                  {[
                    {
                      key: "claim",
                      title: "Step 1: Claim Extraction Agent Output",
                      icon: <BookOpen className="w-3.5 h-3.5 text-blue-400" />,
                      details: auditResult.agents.claimExtraction.details,
                      list: auditResult.agents.claimExtraction.claims.map((c: any) => `Claim: "${c.text}" (Entity context: ${c.entity})`)
                    },
                    {
                      key: "bias",
                      title: "Step 2: Bias Detection Agent Output",
                      icon: <ShieldAlert className="w-3.5 h-3.5 text-amber-400" />,
                      details: auditResult.agents.biasDetection.details,
                      list: auditResult.agents.biasDetection.biasPhrases.map((b: any) => `Phrase: "${b.text}" -> classified as ${b.type} (${b.explanation})`)
                    },
                    {
                      key: "evidence",
                      title: "Step 3: Evidence Agent Output",
                      icon: <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />,
                      details: auditResult.agents.evidenceAnalysis.details,
                      list: [
                        ...auditResult.agents.evidenceAnalysis.supporting.map((s: string) => `Supporting Evidence: ${s}`),
                        ...auditResult.agents.evidenceAnalysis.missing.map((m: string) => `Missing Investigation Elements: ${m}`),
                        ...auditResult.agents.evidenceAnalysis.contradictions.map((c: string) => `Contradictions / Gaps: ${c}`)
                      ]
                    },
                    {
                      key: "factcheck",
                      title: "Step 4: Fact Check Agent Output",
                      icon: <Check className="w-3.5 h-3.5 text-emerald-400" />,
                      details: auditResult.agents.factChecking.details,
                      list: auditResult.agents.factChecking.classifiedClaims.map((f: any) => `Verified Claim: "${f.claim}" [Classification: ${f.classification}] - ${f.explanation}`)
                    },
                    {
                      key: "judge",
                      title: "Step 5: Supreme Judge Agent Synthesis",
                      icon: <Scale className="w-3.5 h-3.5 text-[#c5a059]" />,
                      details: auditResult.agents.judge.summary,
                      list: [
                        `Final Decision Consensus: ${auditResult.agents.judge.finalDecision}`,
                        `Decision Confidence Logic: ${auditResult.agents.judge.confidenceExplanation}`
                      ]
                    }
                  ].map((step) => {
                    const isOpen = collapsedAgent === step.key;
                    return (
                      <div key={step.key} className="border border-stone-850 rounded-xl overflow-hidden bg-[#0c0c0c]">
                        <button
                          onClick={() => setCollapsedAgent(isOpen ? null : step.key)}
                          className="w-full px-4 py-3 bg-white/5 hover:bg-white/10 flex items-center justify-between text-left transition-colors cursor-pointer"
                        >
                          <span className="text-[11px] font-bold font-mono text-stone-200 flex items-center gap-2">
                            {step.icon}
                            {step.title}
                          </span>
                          <ChevronRight className={`w-4 h-4 text-stone-400 transition-transform ${isOpen ? "rotate-90" : ""}`} />
                        </button>
                        {isOpen && (
                          <div className="p-4 border-t border-stone-850 bg-black/20 text-[11px] text-stone-300 leading-relaxed space-y-3 font-sans">
                            <p className="font-medium text-stone-200 font-mono text-[10px] uppercase tracking-wider text-[#c5a059]">Narrative Analysis</p>
                            <p className="bg-[#0a0a0a] p-3 rounded-lg border border-stone-900">{step.details}</p>
                            
                            {step.list.length > 0 && (
                              <div className="space-y-1.5 pt-1">
                                <p className="font-medium text-stone-400 font-mono text-[9px] uppercase tracking-wider">Extracted Data Blocks</p>
                                <ul className="space-y-1.5 font-mono text-[10px]">
                                  {step.list.map((item: string, i: number) => (
                                    <li key={i} className="flex items-start gap-2 text-stone-300 bg-black/40 p-2 rounded border border-stone-900 leading-normal">
                                      <span className="text-[#c5a059] font-bold shrink-0">›</span>
                                      <span>{item}</span>
                                    </li>
                                  ))}
                                </ul>
                              </div>
                            )}
                          </div>
                        )}
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* 4. Source Credibility ratings */}
              <div className="space-y-3">
                <h5 className="text-[10px] font-bold text-stone-400 uppercase tracking-widest font-mono font-bold">
                  Grounding Source Credibility Ratings
                </h5>

                <div className="space-y-2.5">
                  {auditResult.sources.map((src: any, idx: number) => (
                    <div key={idx} className="p-3.5 bg-black/40 border border-stone-850 rounded-xl space-y-2">
                      <div className="flex items-center justify-between">
                        <span className="text-xs font-bold text-stone-100 font-mono">{src.name}</span>
                        
                        {/* Rating Stars */}
                        <div className="flex items-center gap-0.5">
                          {[1, 2, 3, 4, 5].map((star) => (
                            <Star 
                              key={star} 
                              className={`w-3.5 h-3.5 ${
                                star <= src.rating 
                                  ? "fill-[#c5a059] text-[#c5a059]" 
                                  : "text-stone-800"
                              }`} 
                            />
                          ))}
                        </div>
                      </div>
                      <p className="text-xs text-stone-400 leading-normal font-sans">{src.details}</p>
                    </div>
                  ))}
                </div>
              </div>

              {/* Reset/Audit Again actions */}
              <button
                onClick={() => {
                  setPipelineStep(0);
                  setAuditResult(null);
                  setAuditError(null);
                }}
                className="w-full py-2.5 rounded-xl bg-stone-900 hover:bg-stone-800 border border-stone-800 text-stone-300 hover:text-white font-mono text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                ← Audit Another Narrative / Article
              </button>

            </div>
          )}

        </div>
      )}

    </div>
  );
}

// Inline fallback for CheckCircle icon
function CheckCircle(props: any) {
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
      <circle cx="12" cy="12" r="10" />
      <path d="m9 12 2 2 4-4" />
    </svg>
  );
}
