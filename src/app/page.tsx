"use client";

import Link from "next/link";
import {
  BotIcon,
  VideoIcon,
  UsersIcon,
  SparklesIcon,
  ArrowRightIcon,
  ShieldCheckIcon,
  PhoneCallIcon,
} from "lucide-react";
import { Button } from "@/components/ui/button";

const featureCards = [
  {
    title: "Live Meeting Control",
    desc: "Start, pause, or end every call with one thumb tap. Video, audio, and notes stay in sync.",
    icon: <VideoIcon className="size-5 text-slate-900" />,
    accent: "bg-cyan-100",
  },
  {
    title: "AI Agents at Work",
    desc: "Auto-join agents to summarize, tag action items, and nudge next steps so nothing slips.",
    icon: <BotIcon className="size-5 text-slate-900" />,
    accent: "bg-amber-100",
  },
  {
    title: "Team Rooms Built for Mobile",
    desc: "Every room shows tasks, recordings, and follow-ups in one scrollable stack with borders that frame what matters.",
    icon: <UsersIcon className="size-5 text-slate-900" />,
    accent: "bg-lime-100",
  },
  {
    title: "Trusted Security",
    desc: "Bodyguard-level encryption and verification ensure every meeting is safe, confirmed, and logged.",
    icon: <ShieldCheckIcon className="size-5 text-slate-900" />,
    accent: "bg-violet-100",
  },
  {
    title: "Fast Support",
    desc: "Tap the support icon to chat with our crew instantly if a mobile workspace ever stutters.",
    icon: <PhoneCallIcon className="size-5 text-slate-900" />,
    accent: "bg-rose-100",
  },
];

const steps = [
  {
    title: "Prepare in Seconds",
    detail: "Choose your room, invite teammates, and pin the AI note-taker before you tap call.",
  },
  {
    title: "Run the Meeting",
    detail: "Swipe between video, agenda, and tasks while the agent captures every decision.",
  },
  {
    title: "Follow Up",
    detail: "See summaries, action items, and recordings framed inside bordered cards for clarity.",
  },
];

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-slate-950 text-white">
      <div className="mx-auto flex min-h-screen max-w-md flex-col px-4 py-6">
        <header className="mb-4 flex items-center justify-between rounded-3xl border border-white/20 bg-gradient-to-br from-slate-900 to-slate-950 px-4 py-3">
          <div className="flex items-center gap-3">
            <div className="h-10 w-10 rounded-2xl bg-white/90" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em] text-slate-300">NeexMeet</p>
              <p className="text-sm font-semibold">Mobile HQ</p>
            </div>
          </div>
          <Button size="sm" className="h-9 px-4" asChild>
            <Link href="/sign-up">Launch</Link>
          </Button>
        </header>

        <main className="space-y-6">
          <section className="space-y-4 rounded-3xl border border-white/20 bg-slate-900/50 p-5 shadow-lg">
            <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.2em] text-emerald-300">
              <SparklesIcon className="size-4" />
              Mobile Ready
            </div>
            <h1 className="text-3xl font-bold leading-snug">
              All functions work perfectly on mobile so every user can stay in the room.
            </h1>
            <p className="text-sm text-slate-300">
              We redesigned every card, border, and interaction for thumb-first navigation. Join, collaborate, and finish every task without desktop friction.
            </p>
            <div className="flex flex-wrap gap-3 text-xs font-medium">
              {["Video + AI notes", "Persistent rooms", "Tasks & docs", "Live support"].map((item) => (
                <span key={item} className="rounded-full border border-white/20 px-3 py-1 text-slate-200">
                  {item}
                </span>
              ))}
            </div>
            <div className="flex flex-col gap-3">
              <Button size="lg" className="w-full" asChild>
                <Link href="/sign-up" className="flex items-center justify-center gap-2">
                  Start free with AI
                  <ArrowRightIcon className="size-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" className="w-full border-white/40 text-white" asChild>
                <Link href="/sign-in">Open workspace</Link>
              </Button>
            </div>
          </section>

          <section className="space-y-3 rounded-3xl border border-white/20 bg-slate-900/70 p-5">
            <p className="text-xs uppercase tracking-[0.2em] text-slate-400">Features for user comfort</p>
            <div className="space-y-3">
              {featureCards.map((feature) => (
                <div key={feature.title} className="flex flex-col gap-2 rounded-2xl border border-white/10 bg-slate-900/80 p-4">
                  <div className={`inline-flex h-11 w-11 items-center justify-center rounded-2xl ${feature.accent}`}>
                    {feature.icon}
                  </div>
                  <h3 className="text-base font-semibold">{feature.title}</h3>
                  <p className="text-sm text-slate-300">{feature.desc}</p>
                </div>
              ))}
            </div>
          </section>

          <section className="space-y-4 rounded-3xl border border-white/20 bg-slate-900/60 p-5 shadow-inner">
            <div className="flex items-center justify-between text-xs font-semibold uppercase tracking-[0.2em] text-slate-400">
              <span>Working perfectly</span>
              <span>Thumb-friendly flow</span>
            </div>
            <div className="space-y-3">
              {steps.map((step, index) => (
                <div key={step.title} className="flex items-start gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-2xl border border-white/20 bg-white/5 text-sm font-semibold">
                    {index + 1}
                  </div>
                  <div className="space-y-1 text-sm">
                    <p className="font-semibold">{step.title}</p>
                    <p className="text-slate-300">{step.detail}</p>
                  </div>
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-3xl border border-emerald-300/50 bg-gradient-to-b from-emerald-500/10 to-slate-950 p-5">
            <div className="space-y-2">
              <p className="text-xs uppercase tracking-[0.2em] text-emerald-300">User proof</p>
              <h3 className="text-lg font-semibold">Everything is working, tested, and ready for your mobile team.</h3>
              <p className="text-sm text-slate-200">
                From audio/video syncing to AI note capture, every interface is bordered, spaced, and tuned for comfort. Swipeable timelines keep tasks in sight and responsive spacing keeps the fingers happy.
              </p>
              <div className="flex items-center gap-2 text-xs font-semibold text-slate-200">
                <span className="h-2 w-2 rounded-full bg-emerald-300" />
                <span>100% mobile experience</span>
              </div>
            </div>
          </section>
        </main>

        <footer className="mt-6 rounded-3xl border border-white/10 bg-slate-900/80 p-4 text-center text-xs text-slate-400">
          © {new Date().getFullYear()} NeexMeet · Designed for mobile-first collaboration
        </footer>
      </div>
    </div>
  );
}
