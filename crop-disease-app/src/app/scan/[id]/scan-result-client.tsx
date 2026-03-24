"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ScanResult, Prevention } from "@/types/scan";
import { getSeverityColor, formatDate, cn } from "@/lib/utils";
import {
  ArrowLeft,
  ScanLine,
  Leaf,
  CheckCircle2,
  Shield,
  Beaker,
  Sprout,
  Wrench,
} from "lucide-react";

function ConfidenceRing({ confidence }: { confidence: number }) {
  const size = 110;
  const strokeWidth = 8;
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (confidence / 100) * circumference;

  return (
    <div className="flex flex-col items-center gap-2">
      <div className="relative">
        <svg
          width={size}
          height={size}
          className="-rotate-90"
          style={{ overflow: "visible" }}
        >
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="rgba(34,197,94,0.12)"
            strokeWidth={strokeWidth}
          />
          <circle
            cx={size / 2}
            cy={size / 2}
            r={radius}
            fill="none"
            stroke="url(#ring-gradient)"
            strokeWidth={strokeWidth}
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="progress-ring-circle"
          />
          <defs>
            <linearGradient id="ring-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
              <stop offset="0%" stopColor="#22c55e" />
              <stop offset="100%" stopColor="#86efac" />
            </linearGradient>
          </defs>
        </svg>
        <div className="absolute inset-0 flex flex-col items-center justify-center">
          <span className="text-2xl font-black gradient-text">{confidence}%</span>
        </div>
      </div>
      <span className="text-xs text-green-100/50 font-medium">Confidence</span>
    </div>
  );
}

const PREVENTION_ICONS: Record<string, React.ElementType> = {
  cultural: Leaf,
  chemical: Beaker,
  biological: Sprout,
  mechanical: Wrench,
};

const PREVENTION_COLORS: Record<
  string,
  { bg: string; text: string; border: string; badge: string }
> = {
  cultural: {
    bg: "bg-green-500/10",
    text: "text-green-400",
    border: "border-green-500/20",
    badge: "bg-green-500/20 text-green-300",
  },
  chemical: {
    bg: "bg-blue-500/10",
    text: "text-blue-400",
    border: "border-blue-500/20",
    badge: "bg-blue-500/20 text-blue-300",
  },
  biological: {
    bg: "bg-emerald-500/10",
    text: "text-emerald-400",
    border: "border-emerald-500/20",
    badge: "bg-emerald-500/20 text-emerald-300",
  },
  mechanical: {
    bg: "bg-orange-500/10",
    text: "text-orange-400",
    border: "border-orange-500/20",
    badge: "bg-orange-500/20 text-orange-300",
  },
};

function PreventionCard({ prevention }: { prevention: Prevention }) {
  const Icon = PREVENTION_ICONS[prevention.type] || Shield;
  const colors = PREVENTION_COLORS[prevention.type] || PREVENTION_COLORS.cultural;

  return (
    <div
      className={cn(
        "glass rounded-xl border p-5 transition-all hover:scale-[1.01]",
        colors.border
      )}
    >
      <div className="flex items-start gap-4">
        <div
          className={cn(
            "w-10 h-10 rounded-lg flex items-center justify-center flex-shrink-0",
            colors.bg,
            "border",
            colors.border
          )}
        >
          <Icon className={cn("w-5 h-5", colors.text)} />
        </div>
        <div className="flex-1 min-w-0">
          <div className="flex items-center gap-2 flex-wrap mb-1">
            <h4 className="font-semibold text-white text-sm">{prevention.title}</h4>
            <span
              className={cn(
                "text-xs px-2 py-0.5 rounded-full font-medium capitalize",
                colors.badge
              )}
            >
              {prevention.type}
            </span>
          </div>
          <p className="text-sm text-green-100/50 leading-relaxed">
            {prevention.description}
          </p>
        </div>
      </div>
    </div>
  );
}

interface ScanResultClientProps {
  scan: ScanResult;
}

export function ScanResultClient({ scan }: ScanResultClientProps) {
  const [activeTab, setActiveTab] = useState<"prevention" | "treatment">(
    "prevention"
  );
  const colors = getSeverityColor(scan.severity);

  return (
    <div className="min-h-screen bg-[#0a0f0d] pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Back link */}
        <Link
          href="/dashboard"
          className="inline-flex items-center gap-2 text-sm text-green-100/50 hover:text-green-300 transition-colors mb-6 group"
        >
          <ArrowLeft className="w-4 h-4 group-hover:-translate-x-1 transition-transform" />
          Back to Dashboard
        </Link>

        {/* Top card — image + summary */}
        <div className="glass rounded-2xl border border-green-500/15 overflow-hidden mb-6 fade-up">
          <div className="flex flex-col md:flex-row">
            {/* Crop image */}
            <div className="md:w-80 flex-shrink-0">
              <div className="aspect-video md:aspect-square md:h-full relative bg-gradient-to-br from-green-950/60 to-emerald-900/30">
                {scan.image_url ? (
                  <Image
                    src={scan.image_url}
                    alt={`${scan.crop_type} scan`}
                    fill
                    className="object-cover"
                    priority
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center">
                    <Leaf className="w-16 h-16 text-green-500/20" />
                  </div>
                )}
              </div>
            </div>

            {/* Details */}
            <div className="flex-1 p-6 sm:p-8">
              {/* Crop type */}
              <div className="flex items-center gap-2 mb-3">
                <span className="text-xs font-medium text-green-100/40 bg-green-500/10 px-2.5 py-1 rounded-full border border-green-500/15">
                  {scan.crop_type}
                </span>
                <span className="text-xs text-green-100/30">
                  {formatDate(scan.created_at)}
                </span>
              </div>

              {/* Disease name + severity */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <h1 className="text-2xl sm:text-3xl font-black text-white">
                  {scan.disease_name}
                </h1>
                <span
                  className={cn(
                    "inline-flex items-center px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wide border",
                    colors.bg,
                    colors.text,
                    colors.border
                  )}
                >
                  <span
                    className="w-1.5 h-1.5 rounded-full mr-1.5"
                    style={{ backgroundColor: colors.ring }}
                  />
                  {scan.severity} severity
                </span>
              </div>

              {/* Description */}
              <p className="text-sm text-green-100/55 leading-relaxed mb-6">
                {scan.description}
              </p>

              {/* Confidence ring */}
              <div className="flex items-center gap-6">
                <ConfidenceRing confidence={scan.confidence} />
                <div className="space-y-2">
                  <div className="text-xs text-green-100/40">
                    Disease Severity
                  </div>
                  <div className="flex gap-2 flex-wrap">
                    {["low", "medium", "high", "critical"].map((s) => {
                      const c = getSeverityColor(s);
                      return (
                        <div
                          key={s}
                          className={cn(
                            "w-2 h-6 rounded-full transition-all",
                            scan.severity === s
                              ? "opacity-100 scale-110"
                              : "opacity-20"
                          )}
                          style={{ backgroundColor: c.ring }}
                          title={s}
                        />
                      );
                    })}
                  </div>
                  <div className="text-xs text-green-100/30">
                    Detected on{" "}
                    <span className="text-green-400">{scan.crop_type}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="glass rounded-2xl border border-green-500/15 overflow-hidden fade-up-delay-1">
          <div className="flex border-b border-green-500/10">
            <button
              id="tab-prevention"
              onClick={() => setActiveTab("prevention")}
              className={cn(
                "flex-1 py-4 text-sm font-semibold transition-all relative",
                activeTab === "prevention"
                  ? "text-green-300 tab-active"
                  : "text-green-100/40 hover:text-green-100/70"
              )}
            >
              🛡️ Preventions ({scan.preventions.length})
            </button>
            <button
              id="tab-treatment"
              onClick={() => setActiveTab("treatment")}
              className={cn(
                "flex-1 py-4 text-sm font-semibold transition-all relative",
                activeTab === "treatment"
                  ? "text-green-300 tab-active"
                  : "text-green-100/40 hover:text-green-100/70"
              )}
            >
              💊 Treatment Steps ({scan.treatment_steps.length})
            </button>
          </div>

          <div className="p-6">
            {/* Prevention tab */}
            {activeTab === "prevention" && (
              <div className="space-y-4">
                <p className="text-sm text-green-100/40 mb-5">
                  Apply these preventive measures to stop the disease from
                  spreading and protect healthy plants.
                </p>
                {scan.preventions.map((p) => (
                  <PreventionCard key={p.id} prevention={p} />
                ))}
              </div>
            )}

            {/* Treatment tab */}
            {activeTab === "treatment" && (
              <div className="space-y-4">
                <p className="text-sm text-green-100/40 mb-5">
                  Follow these treatment steps in order to combat the disease
                  effectively.
                </p>
                {scan.treatment_steps.map((step, idx) => (
                  <div
                    key={step.step}
                    className="flex gap-4 p-5 glass rounded-xl border border-green-500/10 hover:border-green-500/20 transition-all"
                  >
                    {/* Step number */}
                    <div className="flex-shrink-0">
                      <div className="w-9 h-9 rounded-full bg-green-500/15 border border-green-500/30 flex items-center justify-center">
                        <span className="text-sm font-black text-green-400">
                          {step.step}
                        </span>
                      </div>
                      {idx < scan.treatment_steps.length - 1 && (
                        <div className="w-px h-full mx-auto mt-2 bg-gradient-to-b from-green-500/20 to-transparent" />
                      )}
                    </div>

                    <div className="flex-1 min-w-0 pb-2">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h4 className="font-bold text-white text-sm">
                          {step.title}
                        </h4>
                        {step.duration && (
                          <span className="text-xs text-green-100/30 bg-green-500/5 px-2 py-0.5 rounded border border-green-500/10 flex-shrink-0">
                            {step.duration}
                          </span>
                        )}
                      </div>
                      <p className="text-sm text-green-100/50 leading-relaxed">
                        {step.description}
                      </p>
                    </div>

                    <CheckCircle2 className="w-5 h-5 text-green-500/20 flex-shrink-0 mt-1" />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* CTA */}
        <div className="mt-8 text-center fade-up-delay-2">
          <p className="text-green-100/40 text-sm mb-4">
            Finished reviewing? Scan another crop!
          </p>
          <Link
            href="/scan/new"
            id="scan-another-btn"
            className="inline-flex items-center gap-2 px-8 py-4 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-400 transition-all glow-green-sm"
          >
            <ScanLine className="w-5 h-5" />
            Scan Another Crop
          </Link>
        </div>
      </div>
    </div>
  );
}
