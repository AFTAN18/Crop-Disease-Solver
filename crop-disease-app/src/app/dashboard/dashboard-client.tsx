"use client";

import Link from "next/link";
import Image from "next/image";
import { ScanSummary } from "@/types/scan";
import { getSeverityColor, formatDate, cn } from "@/lib/utils";
import { ScanLine, Leaf, Plus, Clock, TrendingUp, AlertTriangle } from "lucide-react";
import type { User } from "@supabase/supabase-js";

interface DashboardClientProps {
  scans: ScanSummary[];
  user: User;
}

function SeverityBadge({ severity }: { severity: string }) {
  const colors = getSeverityColor(severity);
  return (
    <span
      className={cn(
        "inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-bold uppercase tracking-wide",
        colors.bg,
        colors.text,
        "border",
        colors.border
      )}
    >
      {severity}
    </span>
  );
}

function StatCard({
  icon: Icon,
  label,
  value,
  color,
}: {
  icon: React.ElementType;
  label: string;
  value: string | number;
  color: string;
}) {
  return (
    <div className="glass rounded-xl border border-green-500/10 p-5 flex items-center gap-4">
      <div
        className={cn(
          "w-11 h-11 rounded-xl flex items-center justify-center flex-shrink-0",
          color
        )}
      >
        <Icon className="w-5 h-5" />
      </div>
      <div>
        <div className="text-xl font-black text-white">{value}</div>
        <div className="text-xs text-green-100/50">{label}</div>
      </div>
    </div>
  );
}

export function DashboardClient({ scans, user }: DashboardClientProps) {
  const critical = scans.filter((s) => s.severity === "critical").length;
  const avgConfidence =
    scans.length > 0
      ? Math.round(scans.reduce((a, s) => a + s.confidence, 0) / scans.length)
      : 0;

  return (
    <div className="min-h-screen bg-[#0a0f0d] pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8">
          <div>
            <h1 className="text-3xl font-black text-white mb-1">
              My Dashboard
            </h1>
            <p className="text-green-100/50 text-sm">
              Welcome back,{" "}
              <span className="text-green-400">
                {user.user_metadata?.full_name || user.email?.split("@")[0]}
              </span>
            </p>
          </div>
          <Link
            id="new-scan-btn"
            href="/scan/new"
            className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-400 transition-all text-sm glow-green-sm"
          >
            <Plus className="w-4 h-4" />
            New Scan
          </Link>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          <StatCard
            icon={ScanLine}
            label="Total Scans"
            value={scans.length}
            color="bg-green-500/15 text-green-400"
          />
          <StatCard
            icon={AlertTriangle}
            label="Critical Issues"
            value={critical}
            color="bg-red-500/15 text-red-400"
          />
          <StatCard
            icon={TrendingUp}
            label="Avg Confidence"
            value={`${avgConfidence}%`}
            color="bg-blue-500/15 text-blue-400"
          />
          <StatCard
            icon={Clock}
            label="Last Scan"
            value={scans.length > 0 ? formatDate(scans[0].created_at) : "—"}
            color="bg-purple-500/15 text-purple-400"
          />
        </div>

        {/* Scan Grid */}
        {scans.length === 0 ? (
          <div className="glass rounded-2xl border border-green-500/10 p-16 text-center">
            <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-4">
              <Leaf className="w-8 h-8 text-green-400/50" />
            </div>
            <h3 className="text-xl font-bold text-white mb-2">No scans yet</h3>
            <p className="text-green-100/40 mb-6">
              Upload your first crop photo to get a disease diagnosis
            </p>
            <Link
              href="/scan/new"
              className="inline-flex items-center gap-2 px-6 py-3 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-400 transition-all"
            >
              <ScanLine className="w-4 h-4" />
              Start Your First Scan
            </Link>
          </div>
        ) : (
          <>
            <h2 className="text-lg font-bold text-white mb-4">Scan History</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
              {scans.map((scan) => {
                const colors = getSeverityColor(scan.severity);
                return (
                  <Link
                    key={scan.id}
                    href={`/scan/${scan.id}`}
                    className="group scan-card glass rounded-2xl border border-green-500/10 hover:border-green-500/25 overflow-hidden block"
                  >
                    {/* Thumbnail */}
                    <div className="aspect-video bg-gradient-to-br from-green-950/60 to-emerald-900/30 relative overflow-hidden">
                      {scan.image_url ? (
                        <Image
                          src={scan.image_url}
                          alt={scan.disease_name}
                          fill
                          className="object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <Leaf className="w-12 h-12 text-green-500/20" />
                        </div>
                      )}
                      {/* Severity badge overlay */}
                      <div className="absolute top-3 right-3">
                        <SeverityBadge severity={scan.severity} />
                      </div>
                      {/* Confidence overlay */}
                      <div className="absolute bottom-3 left-3">
                        <div className="flex items-center gap-1.5 bg-black/50 backdrop-blur-sm rounded-full px-2.5 py-1">
                          <div
                            className="w-1.5 h-1.5 rounded-full"
                            style={{ backgroundColor: colors.ring }}
                          />
                          <span className="text-xs font-bold text-white">
                            {scan.confidence}% confidence
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* Info */}
                    <div className="p-4">
                      <div className="flex items-start justify-between gap-2">
                        <div>
                          <h3 className="font-bold text-white text-sm leading-tight group-hover:text-green-300 transition-colors">
                            {scan.disease_name}
                          </h3>
                          <p className="text-xs text-green-100/40 mt-0.5">
                            {scan.crop_type}
                          </p>
                        </div>
                        <time className="text-xs text-green-100/30 flex-shrink-0">
                          {formatDate(scan.created_at)}
                        </time>
                      </div>
                    </div>
                  </Link>
                );
              })}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
