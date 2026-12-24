import { cacheLife } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { Users, Award } from "lucide-react";
import StrukturPengurusView, { type MemberItem } from "@/components/StrukturPengurusView";

export const instant = false;

async function getHimpunanData() {
  "use cache";
  cacheLife({ revalidate: 60 });

  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const [{ data: cabinet }, { data: allMembers }] = await Promise.all([
    supabase.from("cabinets").select("*").eq("is_active", true).limit(1).single(),
    supabase
      .from("members")
      .select("id, cabinet_id, nama_lengkap, jabatan, divisi, foto_url, urutan")
      .order("urutan", { ascending: true }),
  ]);

  const members: MemberItem[] = cabinet?.id
    ? (allMembers ?? [])
        .filter((m) => String(m.cabinet_id) === String(cabinet.id))
        .map((m) => ({
          id: m.id,
          nama_lengkap: m.nama_lengkap,
          jabatan: m.jabatan,
          divisi: m.divisi,
          foto_url: m.foto_url,
          urutan: m.urutan,
        }))
    : [];

  return { cabinet, members };
}

export default async function HimpunanPublicPage() {
  const { cabinet, members } = await getHimpunanData();
  const cabinetName = cabinet?.nama_kabinet || "Himpunan Mahasiswa PBSI";
  const periode = cabinet?.periode || "2025/2026";

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-stone-800">
      <main className="flex-1 max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-12 w-full">
        {/* Header Kabinet */}
        <div className="text-center space-y-4 max-w-3xl mx-auto">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-100 border border-emerald-300 text-emerald-800 text-xs font-semibold shadow-sm">
            <Award className="w-4 h-4 text-emerald-700" />
            <span>Periode {periode}</span>
          </div>
          <h1 className="text-3xl sm:text-5xl font-extrabold text-stone-900">
            {cabinetName}
          </h1>
          <p className="text-stone-600 text-base leading-relaxed">
            {cabinet?.visi || "Wadah aspirasi dan kreasi pengurus himpunan."}
          </p>
        </div>

        {/* List Pengurus & Bagan Struktur */}
        <div className="space-y-6">
          <h2 className="text-xl font-bold text-stone-900 flex items-center gap-2 border-b border-stone-200 pb-3">
            <Users className="w-5 h-5 text-amber-800" />
            <span>Struktur Kepengurusan</span>
          </h2>

          <StrukturPengurusView
            members={members}
            cabinetName={cabinetName}
            periode={periode}
          />
        </div>
      </main>
    </div>
  );
}
