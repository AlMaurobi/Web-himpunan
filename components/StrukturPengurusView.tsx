"use client";

import Image from "next/image";
import { useMemo, useState } from "react";
import { LayoutGrid, Network, MoveHorizontal } from "lucide-react";

export interface MemberItem {
  id: string | number;
  nama_lengkap: string;
  jabatan: string;
  divisi: string;
  foto_url: string | null;
  urutan?: number | null;
}

interface StrukturPengurusViewProps {
  members: MemberItem[];
  cabinetName: string;
  periode: string;
}

function classifyTier(member: MemberItem): "pembina" | "bph" | "sekben" | "divisi" {
  const jab = (member.jabatan || "").trim();
  const div = (member.divisi || "").trim();
  const combined = `${jab} ${div}`;

  if (/pembina|penasehat|penasihat|pelindung/i.test(combined)) {
    return "pembina";
  }

  const isDivisionScoped = /divisi|departemen|bidang|dept|biro|komisi/i.test(jab);
  if (!isDivisionScoped && /sekretaris|bendahara|sekum|bendum/i.test(jab)) {
    return "sekben";
  }
  if (!isDivisionScoped && /^(ketua|wakil(\s+ketua)?|kahim|wakahim|ketum|waketum)\b/i.test(jab)) {
    return "bph";
  }
  return "divisi";
}

function getMemberRank(member: MemberItem): number {
  const jab = (member.jabatan || "").trim();
  const isDivisionScoped = /divisi|departemen|bidang|dept|biro|komisi/i.test(jab);
  const isWakil = /\bwakil?\b/i.test(jab);
  const isDivLead = /kepala\s+divisi|ketua\s+divisi|kadiv|kabid|koordinator|\bkoor\b/i.test(jab);

  if (/pembina|penasehat|penasihat|pelindung/i.test(jab)) return 1;

  if (isDivisionScoped && /sekretaris|bendahara|sekum|bendum/i.test(jab)) return 32;
  if (/\bwakadiv\b|\bwakabid\b/i.test(jab) || ((isDivLead || isDivisionScoped) && isWakil)) {
    return 31;
  }
  if (isDivLead) return 30;

  // Cek "wakil" lebih dulu agar tidak tertangkap pola peran tanpa "wakil".
  if (/wakil?.*(sekretaris|sekum)/i.test(jab)) return 21;
  if (/sekretaris|sekum/i.test(jab)) return 20;
  if (/wakil?.*(bendahara|bendum)/i.test(jab)) return 23;
  if (/bendahara|bendum/i.test(jab)) return 22;
  if (!isDivisionScoped && /^(wakil?|wakahim|waketum)\b/i.test(jab)) return 11;
  if (!isDivisionScoped && /^(ketua|kahim|ketum)\b/i.test(jab)) return 10;
  return 40;
}

function sortByRank(items: MemberItem[]): MemberItem[] {
  return [...items].sort((a, b) => {
    const rankDiff = getMemberRank(a) - getMemberRank(b);
    if (rankDiff !== 0) return rankDiff;
    const urutanDiff =
      (a.urutan ?? Number.MAX_SAFE_INTEGER) - (b.urutan ?? Number.MAX_SAFE_INTEGER);
    if (urutanDiff !== 0) return urutanDiff;
    return a.nama_lengkap.localeCompare(b.nama_lengkap, "id");
  });
}

function groupByDivisi(items: MemberItem[]): { divisi: string; members: MemberItem[] }[] {
  const map = new Map<string, MemberItem[]>();
  for (const m of items) {
    const key = (m.divisi || "").trim() || "Pengurus & Anggota";
    const list = map.get(key);
    if (list) {
      list.push(m);
    } else {
      map.set(key, [m]);
    }
  }
  return Array.from(map.entries()).map(([divisi, list]) => ({
    divisi,
    members: sortByRank(list),
  }));
}

function MemberCard({ member }: { member: MemberItem }) {
  const initial = (member.nama_lengkap || "?").trim().charAt(0).toUpperCase();

  return (
    <div className="bg-white border border-stone-200 rounded-2xl p-5 text-center space-y-3 shadow-sm hover:shadow-md transition-all flex flex-col items-center">
      {member.foto_url ? (
        <Image
          src={member.foto_url}
          alt={member.nama_lengkap}
          width={96}
          height={96}
          className="w-24 h-24 rounded-full object-cover mx-auto border-2 border-amber-700/30 shadow-sm shrink-0"
        />
      ) : (
        <div className="w-24 h-24 rounded-full bg-amber-100 text-amber-900 flex items-center justify-center mx-auto font-bold text-xl border border-amber-200 shrink-0">
          {initial}
        </div>
      )}
      <div className="space-y-1 w-full">
        <h3 className="font-bold text-stone-900 text-sm leading-snug break-words">
          {member.nama_lengkap}
        </h3>
        <p className="text-xs text-amber-800 font-semibold leading-snug">
          {member.jabatan}
        </p>
        {member.divisi && (
          <p className="text-[11px] text-stone-500 leading-snug">{member.divisi}</p>
        )}
      </div>
    </div>
  );
}

function OrgNode({
  title,
  subtitle,
  tone = "default",
}: {
  title: string;
  subtitle: string;
  tone?: "root" | "bph" | "sekben" | "default";
}) {
  const toneClass =
    tone === "root"
      ? "bg-[#2A1810] text-amber-50 border-amber-900"
      : tone === "bph"
        ? "bg-amber-800 text-amber-50 border-amber-900/60"
        : tone === "sekben"
          ? "bg-amber-100 text-stone-900 border-amber-300"
          : "bg-white text-stone-900 border-stone-300";

  const subClass =
    tone === "root" || tone === "bph" ? "text-amber-200" : "text-amber-800";

  return (
    <div
      className={`min-w-[160px] max-w-[210px] rounded-xl border px-3.5 py-2.5 text-center shadow-xs ${toneClass}`}
    >
      <p className="text-xs font-bold leading-snug break-words">{title}</p>
      <p className={`text-[11px] font-medium mt-0.5 leading-snug ${subClass}`}>
        {subtitle}
      </p>
    </div>
  );
}

export default function StrukturPengurusView({
  members,
  cabinetName,
  periode,
}: StrukturPengurusViewProps) {
  const [activeTab, setActiveTab] = useState<"kartu" | "bagan">("kartu");
  const [selectedDivisi, setSelectedDivisi] = useState<string>("Semua");

  const { pembina, bph, sekben, divisiGroups, divisiOptions } = useMemo(() => {
    const tierPembina: MemberItem[] = [];
    const tierBph: MemberItem[] = [];
    const tierSekben: MemberItem[] = [];
    const tierDivisi: MemberItem[] = [];

    const uniqueDivisi: string[] = [];
    const seen = new Set<string>();

    for (const m of members) {
      const divName = (m.divisi || "").trim();
      if (divName && !seen.has(divName)) {
        seen.add(divName);
        uniqueDivisi.push(divName);
      }

      const tier = classifyTier(m);
      if (tier === "pembina") tierPembina.push(m);
      else if (tier === "bph") tierBph.push(m);
      else if (tier === "sekben") tierSekben.push(m);
      else tierDivisi.push(m);
    }

    return {
      pembina: sortByRank(tierPembina),
      bph: sortByRank(tierBph),
      sekben: sortByRank(tierSekben),
      divisiGroups: groupByDivisi(tierDivisi),
      divisiOptions: ["Semua", ...uniqueDivisi],
    };
  }, [members]);

  const filteredMembers = useMemo(() => {
    if (selectedDivisi === "Semua") return members;
    return sortByRank(members.filter((m) => (m.divisi || "").trim() === selectedDivisi));
  }, [members, selectedDivisi]);

  if (members.length === 0) {
    return (
      <div className="bg-white border border-stone-200 rounded-2xl p-12 text-center text-stone-400 shadow-sm">
        Data susunan pengurus belum diunggah dari admin.
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Switcher 2 Tab */}
      <div
        role="tablist"
        aria-label="Tampilan struktur pengurus"
        className="flex flex-wrap items-center justify-center gap-2"
      >
        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "kartu"}
          onClick={() => setActiveTab("kartu")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
            activeTab === "kartu"
              ? "bg-[#2A1810] text-amber-50 border-[#2A1810] shadow-sm"
              : "bg-white text-stone-700 border-stone-200 hover:bg-amber-50 hover:text-amber-900"
          }`}
        >
          <LayoutGrid className="w-4 h-4" />
          <span>Kartu & Foto Pengurus</span>
        </button>

        <button
          type="button"
          role="tab"
          aria-selected={activeTab === "bagan"}
          onClick={() => setActiveTab("bagan")}
          className={`inline-flex items-center gap-2 px-5 py-2.5 rounded-xl text-xs font-bold transition-all cursor-pointer border ${
            activeTab === "bagan"
              ? "bg-[#2A1810] text-amber-50 border-[#2A1810] shadow-sm"
              : "bg-white text-stone-700 border-stone-200 hover:bg-amber-50 hover:text-amber-900"
          }`}
        >
          <Network className="w-4 h-4" />
          <span>Bagan Struktur Resmi</span>
        </button>
      </div>

      {activeTab === "kartu" ? (
        <div className="space-y-8">
          {/* Filter Pill per Divisi */}
          {divisiOptions.length > 2 && (
            <div className="flex flex-wrap items-center justify-center gap-2">
              {divisiOptions.map((div) => {
                const isActive = selectedDivisi === div;
                return (
                  <button
                    key={div}
                    type="button"
                    onClick={() => setSelectedDivisi(div)}
                    className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer border ${
                      isActive
                        ? "bg-amber-800 text-amber-50 border-amber-800 shadow-xs"
                        : "bg-white text-stone-700 border-stone-300 hover:border-amber-700 hover:text-amber-900"
                    }`}
                  >
                    {div}
                  </button>
                );
              })}
            </div>
          )}

          {selectedDivisi === "Semua" ? (
            <div className="space-y-12">
              {/* Pembina */}
              {pembina.length > 0 && (
                <section className="space-y-4">
                  <h3 className="text-center text-sm font-bold uppercase tracking-wider text-amber-900">
                    Pembina
                  </h3>
                  <div className="flex flex-wrap justify-center gap-6">
                    {pembina.map((m) => (
                      <div key={m.id} className="w-full sm:w-64">
                        <MemberCard member={m} />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* BPH Inti */}
              {bph.length > 0 && (
                <section className="space-y-4">
                  <h3 className="text-center text-sm font-bold uppercase tracking-wider text-amber-900">
                    Pimpinan Inti (BPH)
                  </h3>
                  <div className="flex flex-wrap justify-center gap-6">
                    {bph.map((m) => (
                      <div key={m.id} className="w-full sm:w-64">
                        <MemberCard member={m} />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Sekretaris & Bendahara */}
              {sekben.length > 0 && (
                <section className="space-y-4">
                  <h3 className="text-center text-sm font-bold uppercase tracking-wider text-amber-900">
                    Sekretaris & Bendahara
                  </h3>
                  <div className="flex flex-wrap justify-center gap-6">
                    {sekben.map((m) => (
                      <div key={m.id} className="w-full sm:w-64">
                        <MemberCard member={m} />
                      </div>
                    ))}
                  </div>
                </section>
              )}

              {/* Divisi / Departemen */}
              {divisiGroups.map((group) => (
                <section key={group.divisi} className="space-y-4">
                  <div className="flex items-center gap-3 border-b border-stone-200 pb-2">
                    <h3 className="text-base font-bold text-stone-900">{group.divisi}</h3>
                    <span className="text-[11px] font-semibold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                      {group.members.length} orang
                    </span>
                  </div>
                  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                    {group.members.map((m) => (
                      <MemberCard key={m.id} member={m} />
                    ))}
                  </div>
                </section>
              ))}
            </div>
          ) : (
            <section className="space-y-4">
              <div className="flex items-center gap-3 border-b border-stone-200 pb-2">
                <h3 className="text-base font-bold text-stone-900">{selectedDivisi}</h3>
                <span className="text-[11px] font-semibold bg-amber-100 text-amber-900 px-2.5 py-0.5 rounded-full">
                  {filteredMembers.length} orang
                </span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
                {filteredMembers.map((m) => (
                  <MemberCard key={m.id} member={m} />
                ))}
              </div>
            </section>
          )}
        </div>
      ) : (
        <div className="space-y-3">
          <p className="md:hidden flex items-center justify-center gap-1.5 text-[11px] text-stone-500">
            <MoveHorizontal className="w-3.5 h-3.5 text-amber-700" />
            <span>Geser layar ke samping untuk melihat bagan lengkap</span>
          </p>

          <div className="overflow-x-auto bg-white border border-stone-200 rounded-3xl p-6 sm:p-10 shadow-sm">
            <div className="min-w-max mx-auto flex flex-col items-center">
              {/* Root: Pembina atau Nama Kabinet */}
              {pembina.length > 0 ? (
                <div className="flex justify-center gap-4">
                  {pembina.map((m) => (
                    <OrgNode
                      key={m.id}
                      title={m.nama_lengkap}
                      subtitle={m.jabatan}
                      tone="root"
                    />
                  ))}
                </div>
              ) : (
                <OrgNode
                  title={cabinetName}
                  subtitle={`Periode ${periode}`}
                  tone="root"
                />
              )}

              {/* Garis ke BPH Inti */}
              {bph.length > 0 && (
                <>
                  <div className="w-0.5 h-8 bg-amber-800/60" />
                  <div className="relative flex justify-center gap-6 pt-0">
                    {bph.length > 1 && (
                      <div className="absolute top-0 left-20 right-20 h-0.5 bg-amber-800/60" />
                    )}
                    {bph.map((m) => (
                      <div key={m.id} className="flex flex-col items-center">
                        {bph.length > 1 && <div className="w-0.5 h-4 bg-amber-800/60" />}
                        <OrgNode
                          title={m.nama_lengkap}
                          subtitle={m.jabatan}
                          tone="bph"
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Garis ke Sekretaris & Bendahara */}
              {sekben.length > 0 && (
                <>
                  <div className="w-0.5 h-8 bg-amber-800/60" />
                  <div className="relative flex justify-center gap-6">
                    {sekben.length > 1 && (
                      <div className="absolute top-0 left-20 right-20 h-0.5 bg-amber-800/60" />
                    )}
                    {sekben.map((m) => (
                      <div key={m.id} className="flex flex-col items-center">
                        {sekben.length > 1 && <div className="w-0.5 h-4 bg-amber-800/60" />}
                        <OrgNode
                          title={m.nama_lengkap}
                          subtitle={m.jabatan}
                          tone="sekben"
                        />
                      </div>
                    ))}
                  </div>
                </>
              )}

              {/* Garis ke Divisi / Departemen */}
              {divisiGroups.length > 0 && (
                <>
                  <div className="w-0.5 h-8 bg-amber-800/60" />
                  <div className="relative flex items-start justify-center gap-6">
                    {divisiGroups.length > 1 && (
                      <div className="absolute top-0 left-[104px] right-[104px] h-0.5 bg-amber-800/60" />
                    )}
                    {divisiGroups.map((group) => (
                      <div key={group.divisi} className="flex flex-col items-center w-52">
                        <div className="w-0.5 h-5 bg-amber-800/60" />
                        <div className="w-full bg-stone-900 text-amber-100 rounded-xl px-3 py-2 text-center text-xs font-bold shadow-xs">
                          {group.divisi}
                        </div>
                        <div className="w-0.5 h-4 bg-stone-400" />
                        <div className="w-full space-y-2">
                          {group.members.map((m) => (
                            <div
                              key={m.id}
                              className="bg-stone-50 border border-stone-200 rounded-xl px-3 py-2 text-center"
                            >
                              <p className="text-xs font-bold text-stone-900 leading-snug break-words">
                                {m.nama_lengkap}
                              </p>
                              <p className="text-[11px] text-amber-800 font-medium leading-snug mt-0.5">
                                {m.jabatan}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
