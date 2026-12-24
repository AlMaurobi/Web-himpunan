export default function ProdiLoading() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] px-4 sm:px-6 lg:px-8 py-12">
      <div className="max-w-5xl mx-auto space-y-10 animate-pulse">
        <div className="text-center space-y-3">
          <div className="h-7 w-40 bg-amber-100 rounded-full mx-auto" />
          <div className="h-10 w-3/4 bg-stone-200 rounded-xl mx-auto" />
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="bg-white border border-stone-200 rounded-2xl p-6 flex flex-col items-center space-y-4">
            <div className="w-32 h-32 rounded-2xl bg-stone-200" />
            <div className="h-4 w-2/3 bg-stone-200 rounded" />
          </div>
          <div className="md:col-span-2 bg-white border border-stone-200 rounded-2xl p-6 space-y-3">
            <div className="h-6 w-48 bg-stone-200 rounded" />
            <div className="h-3 w-full bg-stone-200/80 rounded" />
            <div className="h-3 w-5/6 bg-stone-200/80 rounded" />
            <div className="h-3 w-4/6 bg-stone-200/80 rounded" />
          </div>
        </div>
      </div>
    </div>
  );
}
