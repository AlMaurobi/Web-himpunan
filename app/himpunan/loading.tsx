export default function HimpunanLoading() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-6xl mx-auto space-y-10 animate-pulse">
        <div className="max-w-2xl mx-auto text-center space-y-3">
          <div className="h-7 w-36 bg-emerald-100 rounded-full mx-auto" />
          <div className="h-10 w-3/4 bg-stone-200 rounded-xl mx-auto" />
          <div className="h-4 w-2/3 bg-stone-200/80 rounded-lg mx-auto" />
        </div>
        <div className="flex justify-center gap-3">
          <div className="h-10 w-44 bg-amber-100 rounded-xl" />
          <div className="h-10 w-44 bg-stone-200 rounded-xl" />
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[0, 1, 2, 3].map((i) => (
            <div key={i} className="bg-white border border-stone-200 rounded-2xl p-5 flex flex-col items-center space-y-3">
              <div className="w-24 h-24 rounded-full bg-stone-200" />
              <div className="h-4 w-3/4 bg-stone-200 rounded" />
              <div className="h-3 w-1/2 bg-amber-100 rounded" />
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
