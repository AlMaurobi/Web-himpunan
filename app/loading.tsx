export default function Loading() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] px-4 sm:px-6 lg:px-8 py-14">
      <div className="max-w-7xl mx-auto space-y-10 animate-pulse">
        <div className="max-w-3xl mx-auto text-center space-y-4">
          <div className="h-7 w-48 bg-amber-100 rounded-full mx-auto" />
          <div className="h-10 sm:h-12 w-3/4 bg-stone-200 rounded-xl mx-auto" />
          <div className="h-4 w-2/3 bg-stone-200/80 rounded-lg mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {[0, 1, 2].map((i) => (
            <div key={i} className="h-64 bg-white border border-stone-200 rounded-2xl p-6 space-y-4">
              <div className="h-28 bg-stone-200/80 rounded-xl" />
              <div className="h-4 w-3/4 bg-stone-200 rounded" />
              <div className="h-3 w-full bg-stone-200/70 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
