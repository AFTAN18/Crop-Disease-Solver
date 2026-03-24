export default function DashboardLoading() {
  return (
    <div className="min-h-screen bg-[#0a0f0d] pt-24 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto">
        <div className="flex items-center justify-between mb-8">
          <div className="space-y-2">
            <div className="h-8 w-44 skeleton rounded" />
            <div className="h-4 w-32 skeleton rounded" />
          </div>
          <div className="h-10 w-28 skeleton rounded-xl" />
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="glass rounded-xl border border-green-500/10 p-5 flex items-center gap-4">
              <div className="w-11 h-11 skeleton rounded-xl" />
              <div className="space-y-1.5">
                <div className="h-6 w-12 skeleton rounded" />
                <div className="h-3 w-20 skeleton rounded" />
              </div>
            </div>
          ))}
        </div>
        <div className="h-5 w-28 skeleton rounded mb-4" />
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {[1, 2, 3, 4, 5, 6].map((i) => (
            <div key={i} className="glass rounded-2xl border border-green-500/10 overflow-hidden">
              <div className="aspect-video skeleton" />
              <div className="p-4 space-y-2">
                <div className="h-4 w-40 skeleton rounded" />
                <div className="h-3 w-20 skeleton rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
