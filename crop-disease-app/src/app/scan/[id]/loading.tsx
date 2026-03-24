export default function ScanResultLoading() {
  return (
    <div className="min-h-screen bg-[#0a0f0d] pt-20 pb-16 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        {/* Back link skeleton */}
        <div className="h-5 w-32 skeleton rounded mb-6" />

        {/* Top card skeleton */}
        <div className="glass rounded-2xl border border-green-500/15 overflow-hidden mb-6">
          <div className="flex flex-col md:flex-row">
            <div className="md:w-80 aspect-video md:aspect-square skeleton" />
            <div className="flex-1 p-8 space-y-4">
              <div className="flex gap-2">
                <div className="h-6 w-20 skeleton rounded-full" />
                <div className="h-6 w-24 skeleton rounded-full" />
              </div>
              <div className="h-8 w-64 skeleton rounded" />
              <div className="space-y-2">
                <div className="h-4 w-full skeleton rounded" />
                <div className="h-4 w-full skeleton rounded" />
                <div className="h-4 w-3/4 skeleton rounded" />
              </div>
              <div className="flex items-center gap-6 pt-2">
                <div className="w-28 h-28 skeleton rounded-full" />
                <div className="space-y-2">
                  <div className="h-3 w-20 skeleton rounded" />
                  <div className="flex gap-2">
                    {[1, 2, 3, 4].map((i) => (
                      <div key={i} className="w-2 h-6 skeleton rounded-full" />
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Tabs skeleton */}
        <div className="glass rounded-2xl border border-green-500/15 overflow-hidden">
          <div className="flex border-b border-green-500/10">
            <div className="flex-1 py-4 px-6">
              <div className="h-5 w-28 skeleton rounded mx-auto" />
            </div>
            <div className="flex-1 py-4 px-6">
              <div className="h-5 w-32 skeleton rounded mx-auto" />
            </div>
          </div>
          <div className="p-6 space-y-4">
            {[1, 2, 3, 4].map((i) => (
              <div
                key={i}
                className="glass rounded-xl border border-green-500/10 p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-10 h-10 skeleton rounded-lg flex-shrink-0" />
                  <div className="flex-1 space-y-2">
                    <div className="flex gap-2">
                      <div className="h-4 w-32 skeleton rounded" />
                      <div className="h-4 w-16 skeleton rounded-full" />
                    </div>
                    <div className="h-3 w-full skeleton rounded" />
                    <div className="h-3 w-4/5 skeleton rounded" />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* CTA skeleton */}
        <div className="mt-8 flex justify-center">
          <div className="h-14 w-52 skeleton rounded-xl" />
        </div>
      </div>
    </div>
  );
}
