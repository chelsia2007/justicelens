import { CaseData } from "../types";
import { Scale, Users, ShieldAlert, CheckCircle, FileText, Landmark } from "lucide-react";

interface CaseStatsProps {
  cases: CaseData[];
}

export default function CaseStats({ cases }: CaseStatsProps) {
  const total = cases.length;
  
  const underTrial = cases.filter(c => c.currentStatus === "under trial").length;
  const convicted = cases.filter(c => c.currentStatus === "convicted").length;
  const acquitted = cases.filter(c => c.currentStatus === "acquitted").length;
  const appealing = cases.filter(c => c.currentStatus === "appealing").length;

  const totalBailApplied = cases.filter(c => c.bailStatus.applied).length;
  const totalBailGranted = cases.filter(c => c.bailStatus.status === "Granted").length;
  const bailGrantRate = totalBailApplied > 0 ? Math.round((totalBailGranted / totalBailApplied) * 100) : 0;

  const resolved = convicted + acquitted;
  const convictionRate = resolved > 0 ? Math.round((convicted / resolved) * 100) : 0;

  const stats = [
    {
      id: "stat-total",
      label: "Total Criminal Cases",
      value: total,
      sub: "Active database",
      icon: FileText,
      color: "text-stone-300 bg-[#0f0f0f] border-stone-800",
    },
    {
      id: "stat-trial",
      label: "Currently Under Trial",
      value: underTrial,
      sub: `${Math.round((underTrial / (total || 1)) * 100)}% of portfolio`,
      icon: Users,
      color: "text-amber-400 bg-amber-500/5 border-amber-500/20",
    },
    {
      id: "stat-conviction",
      label: "Conviction Rate",
      value: `${convictionRate}%`,
      sub: `${convicted} of ${resolved} resolved`,
      icon: ShieldAlert,
      color: "text-rose-400 bg-rose-500/5 border-rose-500/20",
    },
    {
      id: "stat-acquitted",
      label: "Acquitted Cases",
      value: acquitted,
      sub: "Evidence not proven",
      icon: CheckCircle,
      color: "text-emerald-400 bg-emerald-500/5 border-emerald-500/20",
    },
    {
      id: "stat-appeal",
      label: "In Appeal Court",
      value: appealing,
      sub: "Challenged verdicts",
      icon: Scale,
      color: "text-blue-400 bg-blue-500/5 border-blue-500/20",
    },
    {
      id: "stat-bail",
      label: "Bail Grant Rate",
      value: `${bailGrantRate}%`,
      sub: `${totalBailGranted} granted of ${totalBailApplied} applied`,
      icon: Landmark,
      color: "text-[#c5a059] bg-[#c5a059]/5 border-[#c5a059]/20",
    },
  ];

  return (
    <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4" id="stats-ribbon">
      {stats.map((item) => {
        const Icon = item.icon;
        return (
          <div
            key={item.id}
            id={item.id}
            className={`p-4 rounded-xl border ${item.color} flex flex-col justify-between shadow-xs transition-all hover:border-[#c5a059]/30 duration-300`}
          >
            <div className="flex items-center justify-between mb-2">
              <span className="text-[10px] font-bold text-stone-400 uppercase tracking-wider">{item.label}</span>
              <Icon className="w-4 h-4 opacity-80" />
            </div>
            <div>
              <div className="text-2xl font-bold tracking-tight text-stone-100 serif">{item.value}</div>
              <p className="text-[10px] mt-0.5 text-stone-400 font-normal leading-normal">{item.sub}</p>
            </div>
          </div>
        );
      })}
    </div>
  );
}
