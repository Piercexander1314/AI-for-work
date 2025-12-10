import Link from "next/link";
import { AgentKind } from "../lib/types";
import { ArrowRight } from "lucide-react";

type Props = {
  kind: AgentKind;
  name?: string;
  description?: string;
  disabled?: boolean;
};

export const AgentCard = ({ kind, name, description, disabled }: Props) => {
  const label = name || {
    research: "📚 Research Agent",
    code: "💻 Code Agent",
    seo: "🚀 SEO Agent"
  }[kind];
  const desc = description || {
    research: "Summarize sources, find insights, and outline briefs.",
    code: "Explain code, draft snippets, and review logic.",
    seo: "Optimize pages, keywords, and snippets for rankings."
  }[kind];

  const content = (
    <div className={`card p-6 block ${disabled ? "opacity-50 cursor-not-allowed" : "hover:border-cyan-300/60"} transition group`}>
      <div className="flex items-center justify-between">
        <h3 className="text-xl font-semibold text-slate-900 dark:text-white">{label}</h3>
        <ArrowRight className="transition group-hover:translate-x-1" size={18} />
      </div>
      <p className="text-slate-700 dark:text-slate-200/80 mt-2">{desc}</p>
      <p className="text-xs text-cyan-700 dark:text-cyan-200/80 mt-3">{disabled ? "Disabled" : "Click to start chatting"}</p>
    </div>
  );

  if (disabled) {
    return <div>{content}</div>;
  }

  return (
    <Link href={`/chat/${kind}`}>
      {content}
    </Link>
  );
};
