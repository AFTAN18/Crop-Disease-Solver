import Link from "next/link";
import { Leaf } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-[#0a0f0d] flex items-center justify-center px-4">
      <div className="text-center">
        <div className="w-16 h-16 rounded-2xl bg-green-500/10 border border-green-500/20 flex items-center justify-center mx-auto mb-6">
          <Leaf className="w-8 h-8 text-green-400/40" />
        </div>
        <h1 className="text-5xl font-black gradient-text mb-3">404</h1>
        <h2 className="text-xl font-bold text-white mb-2">Scan Not Found</h2>
        <p className="text-green-100/40 mb-8">
          This scan doesn&apos;t exist or may have been deleted.
        </p>
        <div className="flex flex-col sm:flex-row gap-3 justify-center">
          <Link
            href="/dashboard"
            className="px-6 py-3 rounded-xl bg-green-500 text-white font-semibold hover:bg-green-400 transition-all"
          >
            Go to Dashboard
          </Link>
          <Link
            href="/scan/new"
            className="px-6 py-3 rounded-xl glass border border-green-500/20 text-green-300 hover:bg-green-500/10 transition-all"
          >
            New Scan
          </Link>
        </div>
      </div>
    </div>
  );
}
