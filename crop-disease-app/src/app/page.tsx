import Link from "next/link";
import {
  Upload,
  Cpu,
  FileText,
  ArrowRight,
  Leaf,
  ShieldCheck,
  Zap,
  ChevronRight,
} from "lucide-react";

const steps = [
  {
    icon: Upload,
    step: "01",
    title: "Upload Your Photo",
    description:
      "Snap a clear photo of your crop and upload it. We support JPG, PNG, and WEBP formats up to 10MB.",
    color: "text-green-400",
    bg: "bg-green-500/10",
    border: "border-green-500/20",
  },
  {
    icon: Cpu,
    step: "02",
    title: "AI Analysis",
    description:
      "Our deep learning model analyzes visual patterns in milliseconds to identify diseases with high accuracy.",
    color: "text-emerald-400",
    bg: "bg-emerald-500/10",
    border: "border-emerald-500/20",
  },
  {
    icon: FileText,
    step: "03",
    title: "Get Results",
    description:
      "Receive a detailed diagnosis with disease info, severity level, prevention tips, and step-by-step treatment.",
    color: "text-teal-400",
    bg: "bg-teal-500/10",
    border: "border-teal-500/20",
  },
];

const features = [
  {
    icon: Zap,
    title: "Instant Diagnosis",
    desc: "Results in under 3 seconds using state-of-the-art vision models",
  },
  {
    icon: ShieldCheck,
    title: "99+ Diseases",
    desc: "Accurately identifies over 99 crop diseases across 32 plant species",
  },
  {
    icon: Leaf,
    title: "Treatment Plans",
    desc: "Personalized prevention and treatment steps tailored to each disease",
  },
];

const stats = [
  { value: "10K+", label: "Scans Completed" },
  { value: "97%", label: "Accuracy Rate" },
  { value: "99+", label: "Diseases Detected" },
  { value: "32", label: "Crop Species" },
];

export default function HomePage() {
  return (
    <div className="hero-bg min-h-screen">
      {/* Hero */}
      <section className="relative pt-32 pb-20 px-4 sm:px-6 lg:px-8 overflow-hidden">
        {/* Decorative orbs */}
        <div
          className="absolute top-20 left-1/4 w-96 h-96 rounded-full blur-3xl pointer-events-none"
          style={{ background: "rgba(34,197,94,0.06)" }}
        />
        <div
          className="absolute top-40 right-1/4 w-64 h-64 rounded-full blur-3xl pointer-events-none"
          style={{ background: "rgba(74,222,128,0.04)" }}
        />

        <div className="max-w-5xl mx-auto text-center relative z-10">
          {/* Badge */}
          <div className="fade-up inline-flex items-center gap-2 px-4 py-1.5 rounded-full glass border border-green-500/20 text-sm text-green-400 font-medium mb-8">
            <span className="w-2 h-2 rounded-full bg-green-400 pulse-dot" />
            AI-Powered Crop Disease Detection
          </div>

          {/* Headline */}
          <h1 className="fade-up-delay-1 text-5xl sm:text-6xl lg:text-7xl font-black leading-[1.05] tracking-tight mb-6">
            <span className="gradient-text">Detect.</span>{" "}
            <span className="text-white/90">Diagnose.</span>
            <br />
            <span className="text-white/90">Recover.</span>
          </h1>

          <p className="fade-up-delay-2 text-lg sm:text-xl text-green-100/60 max-w-2xl mx-auto mb-10 leading-relaxed">
            Upload a photo of your crop and our AI instantly identifies diseases,
            assesses severity, and provides expert treatment recommendations — all
            in under 3 seconds.
          </p>

          {/* CTAs */}
          <div className="fade-up-delay-3 flex flex-col sm:flex-row items-center justify-center gap-4 mb-16">
            <Link
              href="/scan/new"
              id="hero-upload-cta"
              className="group animated-border relative flex items-center gap-3 px-8 py-4 rounded-xl bg-green-500 text-white font-semibold text-lg hover:bg-green-400 transition-all duration-200 glow-green-sm"
            >
              <Upload className="w-5 h-5" />
              Upload a Crop Photo
              <ArrowRight className="w-4 h-4 group-hover:translate-x-1 transition-transform" />
            </Link>
            <Link
              href="/dashboard"
              className="flex items-center gap-2 px-8 py-4 rounded-xl glass border border-green-500/20 text-green-300 font-medium text-lg hover:bg-green-500/10 transition-all duration-200"
            >
              <FileText className="w-5 h-5" />
              View My Scans
            </Link>
          </div>

          {/* Stats bar */}
          <div className="fade-up-delay-4 grid grid-cols-2 sm:grid-cols-4 gap-4 max-w-3xl mx-auto">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="glass rounded-xl p-4 border border-green-500/10 text-center"
              >
                <div className="text-2xl font-black gradient-text mb-1">
                  {stat.value}
                </div>
                <div className="text-xs text-green-100/50">{stat.label}</div>
              </div>
            ))}
          </div>
        </div>

        {/* Hero image / illustration */}
        <div className="fade-up-delay-5 mt-16 max-w-4xl mx-auto px-4">
          <div className="relative glass rounded-2xl border border-green-500/15 p-1 glow-green-sm">
            <div className="rounded-xl overflow-hidden bg-gradient-to-br from-green-950/60 to-emerald-950/40 aspect-video flex items-center justify-center">
              {/* Mock app preview */}
              <div className="w-full h-full p-6 flex flex-col gap-4">
                {/* Mock result card */}
                <div className="flex items-start gap-4">
                  <div className="w-32 h-24 rounded-lg bg-green-800/30 border border-green-500/20 flex items-center justify-center flex-shrink-0">
                    <Leaf className="w-8 h-8 text-green-400/40" />
                  </div>
                  <div className="flex-1 space-y-2">
                    <div className="flex items-center gap-2">
                      <div className="h-5 w-40 skeleton rounded" />
                      <div className="px-2 py-0.5 rounded text-xs bg-orange-500/20 text-orange-400 border border-orange-500/30">
                        HIGH
                      </div>
                    </div>
                    <div className="h-3 w-full skeleton rounded" />
                    <div className="h-3 w-3/4 skeleton rounded" />
                    <div className="flex gap-2 mt-3">
                      <div className="px-3 py-1 rounded-md bg-green-500/15 text-green-400 text-xs border border-green-500/20">
                        Prevention Tips
                      </div>
                      <div className="px-3 py-1 rounded-md bg-white/5 text-green-100/40 text-xs">
                        Treatment Steps
                      </div>
                    </div>
                  </div>
                  <div className="flex flex-col items-center">
                    <svg className="w-16 h-16" viewBox="0 0 60 60">
                      <circle
                        cx="30"
                        cy="30"
                        r="24"
                        fill="none"
                        stroke="rgba(34,197,94,0.15)"
                        strokeWidth="5"
                      />
                      <circle
                        cx="30"
                        cy="30"
                        r="24"
                        fill="none"
                        stroke="#22c55e"
                        strokeWidth="5"
                        strokeDasharray="120 151"
                        strokeLinecap="round"
                        transform="rotate(-90 30 30)"
                      />
                      <text
                        x="30"
                        y="34"
                        textAnchor="middle"
                        fontSize="11"
                        fontWeight="bold"
                        fill="#22c55e"
                      >
                        79%
                      </text>
                    </svg>
                    <div className="text-xs text-green-400/60">Confidence</div>
                  </div>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {[
                    "Fungal spray recommended",
                    "Improve drainage",
                    "Remove affected leaves",
                  ].map((t, i) => (
                    <div
                      key={i}
                      className="glass rounded-lg p-3 border border-green-500/10"
                    >
                      <div className="h-2 w-16 skeleton rounded mb-2" />
                      <p className="text-xs text-green-100/50">{t}</p>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="text-center mb-16">
            <p className="text-sm font-semibold text-green-400 uppercase tracking-widest mb-3">
              Simple Process
            </p>
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              How It Works
            </h2>
            <p className="text-green-100/50 max-w-xl mx-auto">
              Three simple steps to identify and treat crop diseases before they
              spread
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 relative">
            {/* Connector line */}
            <div className="hidden md:block absolute top-10 left-1/4 right-1/4 h-px bg-gradient-to-r from-green-500/30 via-emerald-500/30 to-teal-500/30" />

            {steps.map((step, i) => (
              <div
                key={step.step}
                className="relative glass rounded-2xl p-8 border border-green-500/10 hover:border-green-500/25 transition-all duration-300 scan-card group"
              >
                <div className="flex items-start justify-between mb-6">
                  <div
                    className={`w-12 h-12 rounded-xl ${step.bg} border ${step.border} flex items-center justify-center group-hover:scale-110 transition-transform`}
                  >
                    <step.icon className={`w-6 h-6 ${step.color}`} />
                  </div>
                  <span className="text-4xl font-black text-green-500/10 select-none">
                    {step.step}
                  </span>
                </div>
                <h3 className="text-lg font-bold text-white mb-3">
                  {step.title}
                </h3>
                <p className="text-sm text-green-100/50 leading-relaxed">
                  {step.description}
                </p>
                {i < steps.length - 1 && (
                  <ChevronRight className="hidden md:block absolute -right-3 top-10 w-6 h-6 text-green-500/30" />
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Features */}
      <section className="py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-6xl mx-auto">
          <div className="glass rounded-2xl border border-green-500/15 p-8 sm:p-12">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {features.map((f) => (
                <div key={f.title} className="flex items-start gap-4">
                  <div className="w-10 h-10 rounded-lg bg-green-500/15 border border-green-500/20 flex items-center justify-center flex-shrink-0">
                    <f.icon className="w-5 h-5 text-green-400" />
                  </div>
                  <div>
                    <h3 className="font-bold text-white mb-1">{f.title}</h3>
                    <p className="text-sm text-green-100/50">{f.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="py-24 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto text-center">
          <div className="glass rounded-3xl border border-green-500/20 p-12 glow-green">
            <Leaf className="w-12 h-12 text-green-400 mx-auto mb-6 float-slow" />
            <h2 className="text-3xl sm:text-4xl font-black text-white mb-4">
              Ready to protect your crops?
            </h2>
            <p className="text-green-100/50 mb-8">
              Join thousands of farmers using AI to detect diseases early and
              save their harvests.
            </p>
            <Link
              href="/auth/signup"
              className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-green-500 text-white font-semibold text-lg hover:bg-green-400 transition-all glow-green-sm"
            >
              Start for Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="border-t border-green-500/10 py-8 px-4">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="flex items-center gap-2">
            <Leaf className="w-4 h-4 text-green-400" />
            <span className="text-sm gradient-text font-semibold">
              CropGuard AI
            </span>
          </div>
          <p className="text-sm text-green-100/30">
            © 2026 CropGuard AI. All rights reserved.
          </p>
        </div>
      </footer>
    </div>
  );
}
