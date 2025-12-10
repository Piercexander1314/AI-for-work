import Link from "next/link";
import { ThemeToggle } from "../components/ThemeToggle";

export default function HomePage() {
  return (
    <main className="relative overflow-hidden">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(45,212,191,0.16),transparent_25%),radial-gradient(circle_at_80%_0%,rgba(56,189,248,0.16),transparent_25%),radial-gradient(circle_at_30%_90%,rgba(139,92,246,0.12),transparent_20%)] pointer-events-none" />
      <div className="max-w-6xl mx-auto px-6 py-6 space-y-16 relative">
        <nav className="flex items-center justify-between py-3">
          <Link href="/" className="flex items-center gap-2 font-semibold text-lg text-slate-900 dark:text-white">
            <span className="h-10 w-10 rounded-full bg-cyan-400 text-slate-900 grid place-items-center font-bold">CA</span>
            Chat Agents
          </Link>
          <div className="flex items-center gap-6">
            <div className="flex items-center gap-4 text-sm">
              <a className="hover:text-cyan-400 transition" href="#features">Features</a>
              <a className="hover:text-cyan-400 transition" href="#how">How it works</a>
              <Link href="/login" className="hover:text-cyan-400 transition">Log in</Link>
              <Link href="/signup" className="px-3 py-1.5 rounded-full bg-cyan-400 text-slate-900 font-semibold hover:bg-cyan-300 transition">Get started</Link>
            </div>
            <ThemeToggle />
          </div>
        </nav>

        <header className="flex flex-col gap-8">
          <div className="flex items-center justify-between">
            <div className="space-y-3">
              <p className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-white/60 dark:bg-white/10 border border-white/30 dark:border-white/15 text-xs uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-200">
                Chat Agents • AI Agent Platform
              </p>
              <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold leading-tight max-w-4xl text-slate-900 dark:text-transparent dark:bg-clip-text dark:bg-gradient-to-r dark:from-cyan-300 dark:via-white dark:to-violet-300">
                Chat with custom AI agents built for every team.
              </h1>
              <p className="text-lg sm:text-xl text-slate-700 dark:text-slate-200/90 max-w-3xl">
                Give your users a set of focused agents—research, code, SEO, or your own—while admins tune prompts, control access,
                and watch engagement from a single dashboard.
              </p>
              <div className="flex flex-wrap gap-3">
                <Link
                  href="/signup"
                  className="px-5 py-3 rounded-full bg-cyan-400 text-slate-900 font-semibold hover:bg-cyan-300 transition shadow-lg shadow-cyan-400/40"
                >
                  Get started free
                </Link>
                <Link
                  href="/login"
                  className="px-5 py-3 rounded-full border border-white/20 hover:border-cyan-200/60 transition"
                >
                  Log in
                </Link>
              </div>
              <div className="flex flex-wrap gap-4 text-sm text-slate-700 dark:text-slate-300">
              </div>
            </div>
          </div>
          <div className="grid sm:grid-cols-3 gap-4">
            {[
              { label: "User value", value: "Agent chat with saved history" },
              { label: "Focus", value: "Purpose-built agents (Research, Code, SEO)" },
              { label: "Peace of mind", value: "Private chats and quick onboarding" }
            ].map(stat => (
              <div key={stat.label} className="card p-4">
                <p className="text-xs uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-200">{stat.label}</p>
                <p className="text-xl sm:text-2xl font-semibold mt-1 text-slate-900 dark:text-white">{stat.value}</p>
              </div>
            ))}
          </div>
        </header>

        <section id="features" className="grid lg:grid-cols-2 gap-8">
          <div className="card p-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-200">Why teams use it</p>
            <h2 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">All the pieces you need, pre-wired.</h2>
            <ul className="space-y-3 text-slate-700 dark:text-slate-200/90">
              <li>✅ Three agents (Research, Code, SEO) with per-user chat history and markdown/code blocks.</li>
              <li>✅ Private chat history per user and per agent—no cross-contamination.</li>
              <li>✅ Built-in analytics, dark/light theme, and responsive UI.</li>
              <li>✅ Mock replies ready to swap for your own model or API.</li>
            </ul>
          </div>
          <div className="card p-6 space-y-4">
            <p className="text-xs uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-200">How it works</p>
            <ol className="space-y-3 text-slate-700 dark:text-slate-200/90 list-decimal list-inside">
              <li>Sign up or log in, then land in the agent selector.</li>
              <li>Pick an agent (Research/Code/SEO or your own) and start chatting; history stays per user per agent.</li>
              <li>Switch agents any time; each agent keeps its own thread and context.</li>
              <li>Stay focused with clean UI, saved history, and device-friendly layouts.</li>
            </ol>
            <div className="flex gap-3">
              <Link href="/dashboard" className="px-4 py-2 rounded-full bg-cyan-400 text-slate-900 font-semibold hover:bg-cyan-300 transition">
                Go to user dashboard
              </Link>
            </div>
          </div>
        </section>

        <section className="card p-6 space-y-6" id="how">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-200">Capabilities</p>
              <h3 className="text-xl sm:text-2xl font-semibold text-slate-900 dark:text-white">User & admin journeys</h3>
            </div>
          </div>
          <div className="grid md:grid-cols-3 gap-4">
            {[
              {
                title: "Research Agent",
                desc: "Summaries, briefs, source hints. Per-user history.",
                cta: "/chat/research"
              },
              {
                title: "Code Agent",
                desc: "Explain, draft, or review code with markdown blocks.",
                cta: "/chat/code"
              },
              {
                title: "SEO Agent",
                desc: "Optimize snippets, keywords, and outlines.",
                cta: "/chat/seo"
              }
            ].map(item => (
              <div key={item.title} className="border border-white/10 rounded-2xl p-4 bg-white/60 dark:bg-white/5 backdrop-blur">
                <p className="text-lg font-semibold text-slate-900 dark:text-white">{item.title}</p>
                <p className="text-slate-700 dark:text-slate-200/90 mt-2">{item.desc}</p>
                <Link href={item.cta} className="text-cyan-200 text-sm mt-3 inline-flex items-center gap-1 hover:text-cyan-100">
                  Open chat →
                </Link>
              </div>
            ))}
          </div>
        </section>

        <section className="card p-6 space-y-3 text-center">
          <p className="text-xs uppercase tracking-[0.2em] text-cyan-700 dark:text-cyan-200">Ready to ship</p>
          <h3 className="text-2xl sm:text-3xl font-semibold text-slate-900 dark:text-white">Spin it up, customize, and launch.</h3>
          <p className="text-slate-700 dark:text-slate-200/90 max-w-2xl mx-auto">
            Sign up, choose your agent, and start chatting. Swap mock replies with your own model when you’re ready.
          </p>
          <div className="flex justify-center gap-3">
            <Link href="/signup" className="px-5 py-3 rounded-full bg-cyan-400 text-slate-900 font-semibold hover:bg-cyan-300 transition">
              Create account
            </Link>
            <Link href="/login" className="px-5 py-3 rounded-full border border-white/20 hover:border-cyan-200/60 transition">
              Log in
            </Link>
          </div>
        </section>
      </div>
    </main>
  );
}
