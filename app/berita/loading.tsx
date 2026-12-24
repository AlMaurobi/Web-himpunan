export default function BeritaLoading() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-7xl mx-auto space-y-8 animate-pulse">
        <div className="space-y-2">
          <div className="h-9 w-80 max-w-full bg-stone-200 rounded-xl" />
          <div className="h-4 w-96 max-w-full bg-stone-200/80 rounded-lg" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {[0, 1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="bg-white border border-stone-200 rounded-2xl overflow-hidden">
              <div className="h-48 bg-stone-200" />
              <div className="p-6 space-y-3">
                <div className="h-4 w-24 bg-amber-100 rounded-full" />
                <div className="h-5 w-full bg-stone-200 rounded" />
                <div className="h-3 w-5/6 bg-stone-200/70 rounded" />
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
