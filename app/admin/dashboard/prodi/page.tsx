"use client";
import Image from "next/image";

import { useEffect, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";
import { compressImage } from "@/lib/utils/image-compressor";
import { ArrowLeft, Save, GraduationCap, Loader2 } from "lucide-react";

function formatMisiToText(misi: unknown): string {
  if (Array.isArray(misi)) {
    return misi.map((item) => String(item).trim()).filter(Boolean).join("\n");
  }
  if (typeof misi === "string") {
    return misi;
  }
  return "";
}

function parseMisiToArray(misiText: string): string[] {
  return misiText
    .split(/\r?\n/)
    .map((item) => item.trim())
    .filter(Boolean);
}

function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

export default function AdminProdiPage() {
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [fotoFile, setFotoFile] = useState<File | null>(null);
  const [formData, setFormData] = useState({
    id: 1,
    sejarah: "",
    visi: "",
    misi: "",
    akreditasi: "A",
    nama_kaprodi: "",
    foto_kaprodi_url: "",
  });

  const supabase = createClient();

  useEffect(() => {
    async function fetchProdi() {
      try {
        const { data, error } = await supabase
          .from("prodi_profile")
          .select("*")
          .single();

        if (data && !error) {
          setFormData({
            id: data.id || 1,
            sejarah: data.sejarah || "",
            visi: data.visi || "",
            misi: formatMisiToText(data.misi),
            akreditasi: data.akreditasi || "A",
            nama_kaprodi: data.nama_kaprodi || "",
            foto_kaprodi_url: data.foto_kaprodi_url || "",
          });
        }
      } catch (err) {
        console.error("Gagal mengambil data prodi:", err);
      } finally {
        setLoading(false);
      }
    }
    fetchProdi();
  }, [supabase]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (formData.foto_kaprodi_url && !fotoFile && !isValidHttpUrl(formData.foto_kaprodi_url)) {
      alert("URL Foto Kaprodi harus diawali https:// atau http://");
      return;
    }

    setSaving(true);
    try {
      let finalFotoUrl = formData.foto_kaprodi_url;

      if (fotoFile) {
        setUploading(true);
        const compressedBlob = await compressImage(fotoFile, "image/webp");
        const fileName = `kaprodi-${Date.now()}.webp`;

        const { error: uploadError } = await supabase.storage
          .from("members")
          .upload(fileName, compressedBlob, {
            contentType: "image/webp",
            upsert: true,
          });

        if (uploadError) throw uploadError;

        const { data: publicUrlData } = supabase.storage
          .from("members")
          .getPublicUrl(fileName);

        finalFotoUrl = publicUrlData.publicUrl;
      }

      const payload = {
        ...formData,
        foto_kaprodi_url: finalFotoUrl,
        misi: parseMisiToArray(formData.misi),
      };

      const { error } = await supabase
        .from("prodi_profile")
        .upsert(payload);

      if (error) throw error;

      setFormData((prev) => ({ ...prev, foto_kaprodi_url: finalFotoUrl }));
      setFotoFile(null);
      alert("Profil Prodi berhasil diperbarui!");
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Terjadi kesalahan tidak diketahui";
      alert("Gagal menyimpan: " + message);
    } finally {
      setSaving(false);
      setUploading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-8 flex items-center justify-center min-h-[400px]">
        <Loader2 className="w-6 h-6 animate-spin text-amber-800" />
      </div>
    );
  }

  return (
    <main className="p-4 md:p-8 max-w-4xl mx-auto space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/admin/dashboard"
          className="inline-flex items-center gap-1.5 text-xs font-semibold text-stone-600 hover:text-amber-800 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" /> Kembali ke Dashboard
        </Link>
        <span className="text-xs font-bold bg-amber-100 text-amber-900 px-3 py-1 rounded-full border border-amber-200">
          Tabel: prodi_profile
        </span>
      </div>

      <div className="bg-white p-6 md:p-8 rounded-2xl border border-stone-200 shadow-2xs space-y-6">
        <div className="border-b pb-4">
          <h1 className="text-lg font-bold text-stone-900 flex items-center gap-2">
            <GraduationCap className="w-5 h-5 text-amber-800" /> Kelola Profil Prodi PBSI
          </h1>
          <p className="text-xs text-stone-500">Perbarui informasi sejarah, visi misi, dan profil Kaprodi.</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-5">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Nama Kaprodi / Korprodi</label>
              <input
                type="text"
                value={formData.nama_kaprodi}
                onChange={(e) => setFormData({ ...formData, nama_kaprodi: e.target.value })}
                className="w-full px-3.5 py-2 text-xs text-stone-900 bg-white placeholder:text-stone-400 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-800 focus:outline-none"
                placeholder="Contoh: Dr. Nama Kaprodi, M.Pd."
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">Akreditasi Prodi</label>
              <input
                type="text"
                value={formData.akreditasi}
                onChange={(e) => setFormData({ ...formData, akreditasi: e.target.value })}
                className="w-full px-3.5 py-2 text-xs text-stone-900 bg-white placeholder:text-stone-400 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-800 focus:outline-none"
                placeholder="Unggul / A / Baik Sekali"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 items-end">
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Unggah Foto Kaprodi (Kompresi WebP)
              </label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => e.target.files && setFotoFile(e.target.files[0])}
                className="w-full text-xs text-stone-900 bg-white placeholder:text-stone-400 file:mr-3 file:py-1.5 file:px-3 file:rounded-xl file:border-0 file:text-xs file:font-semibold file:bg-amber-100 file:text-amber-900 hover:file:bg-amber-200"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-stone-700 mb-1">
                Atau URL Foto Kaprodi
              </label>
              <input
                type="text"
                value={formData.foto_kaprodi_url}
                onChange={(e) => setFormData({ ...formData, foto_kaprodi_url: e.target.value })}
                className="w-full px-3.5 py-2 text-xs text-stone-900 bg-white placeholder:text-stone-400 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-800 focus:outline-none"
                placeholder="https://..."
              />
            </div>
          </div>

          {formData.foto_kaprodi_url && (
            <div className="flex items-center gap-3 p-3 bg-stone-50 rounded-xl border border-stone-200">
              <Image
                src={formData.foto_kaprodi_url}
                width={56}
                height={56}
                alt={formData.nama_kaprodi || "Foto Kaprodi"}
                className="w-14 h-14 rounded-full object-cover border border-amber-800/30 shrink-0"
              />
              <div className="min-w-0">
                <p className="text-xs font-bold text-stone-800">Foto Kaprodi Saat Ini</p>
                <p className="text-[11px] text-stone-500 truncate">{formData.foto_kaprodi_url}</p>
              </div>
            </div>
          )}

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Sejarah Singkat Prodi</label>
            <textarea
              rows={4}
              value={formData.sejarah}
              onChange={(e) => setFormData({ ...formData, sejarah: e.target.value })}
              className="w-full px-3.5 py-2 text-xs text-stone-900 bg-white placeholder:text-stone-400 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-800 focus:outline-none"
              placeholder="Tuliskan sejarah prodi..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">Visi Prodi</label>
            <textarea
              rows={3}
              value={formData.visi}
              onChange={(e) => setFormData({ ...formData, visi: e.target.value })}
              className="w-full px-3.5 py-2 text-xs text-stone-900 bg-white placeholder:text-stone-400 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-800 focus:outline-none"
              placeholder="Tuliskan visi..."
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-stone-700 mb-1">
              Misi Prodi <span className="font-normal text-stone-500">(satu poin per baris)</span>
            </label>
            <textarea
              rows={5}
              value={formData.misi}
              onChange={(e) => setFormData({ ...formData, misi: e.target.value })}
              className="w-full px-3.5 py-2 text-xs text-stone-900 bg-white placeholder:text-stone-400 border border-stone-300 rounded-xl focus:ring-2 focus:ring-amber-800 focus:outline-none"
              placeholder={"Menyelenggarakan pendidikan berkualitas...\nMelaksanakan penelitian inovatif...\nMengabdi kepada masyarakat..."}
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="w-full py-2.5 bg-amber-900 hover:bg-amber-800 text-amber-100 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-sm transition-all disabled:opacity-50"
          >
            {saving ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin" />
                <span>{uploading ? "Mengompresi & Mengunggah Foto..." : "Menyimpan..."}</span>
              </>
            ) : (
              <>
                <Save className="w-4 h-4" />
                <span>Simpan Perubahan Profil Prodi</span>
              </>
            )}
          </button>
        </form>
      </div>
    </main>
  );
}