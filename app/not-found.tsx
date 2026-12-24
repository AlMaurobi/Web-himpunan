import Link from "next/link";
import { ArrowLeft, Home, SearchX } from "lucide-react";

export default function NotFound() {
  return (
    <div className="min-h-[70vh] bg-[#FAF7F2] flex items-center justify-center px-4 py-16">
      <div className="max-w-md w-full bg-white border border-stone-200 rounded-3xl p-8 text-center shadow-sm space-y-5">
        <div className="w-16 h-16 mx-auto rounded-2xl bg-amber-100 border border-amber-200 flex items-center justify-center text-amber-800">
          <SearchX className="w-8 h-8" />
        </div>

        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-amber-800">
            Error 404
          </p>
          <h1 className="text-2xl font-extrabold text-stone-900">
            Halaman Tidak Ditemukan
          </h1>
          <p className="text-xs text-stone-600 leading-relaxed">
            Halaman yang Anda cari mungkin telah dipindahkan, dihapus, atau alamat URL yang dimasukkan kurang tepat.
          </p>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            href="/"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-amber-900 hover:bg-amber-800 text-amber-50 rounded-xl text-xs font-bold transition-all shadow-sm"
          >
            <Home className="w-4 h-4" />
            <span>Kembali ke Beranda</span>
          </Link>
          <Link
            href="/berita"
            className="inline-flex items-center gap-1.5 px-5 py-2.5 bg-stone-100 hover:bg-stone-200 text-stone-800 rounded-xl text-xs font-semibold transition-all"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>Lihat Berita</span>
          </Link>
        </div>
      </div>
    </div>
  );
}