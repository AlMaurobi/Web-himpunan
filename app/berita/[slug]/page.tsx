import Image from "next/image";
import type { Metadata } from "next";
import { Suspense } from "react";
import { cacheLife } from "next/cache";
import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { notFound } from "next/navigation";
import Link from "next/link";
import { ArrowLeft, Calendar, Tag } from "lucide-react";
import ShareButton from "@/components/ShareButton";

export const instant = false;

async function getPublishedArticleBySlug(slug: string) {
  "use cache";
  cacheLife({ revalidate: 60 });

  const supabase = createSupabaseClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!
  );

  const { data: article } = await supabase
    .from("articles")
    .select("title, slug, excerpt, content, cover_image_url, published_at, created_at, categories(nama)")
    .eq("slug", slug)
    .eq("status", "published")
    .single();

  return article;
}

function detectImageMimeType(url: string): string | undefined {
  const cleanPath = url.split(/[?#]/)[0].toLowerCase();
  if (cleanPath.endsWith(".webp")) return "image/webp";
  if (cleanPath.endsWith(".png")) return "image/png";
  if (cleanPath.endsWith(".jpg") || cleanPath.endsWith(".jpeg")) return "image/jpeg";
  return undefined;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const article = await getPublishedArticleBySlug(slug);

  if (!article) {
    return {
      title: "Artikel Tidak Ditemukan | HIMAPEBSI UTM",
    };
  }

  const baseUrl = "https://web-himapebsi.vercel.app";
  const articleUrl = `${baseUrl}/berita/${slug}`;
  const description = (article.excerpt ?? "").trim();
  const coverUrl = (article.cover_image_url ?? "").trim();
  const ogImageUrl = coverUrl || `${baseUrl}/logo.png`;
  const ogImageType = detectImageMimeType(ogImageUrl);

  return {
    metadataBase: new URL(baseUrl),
    title: `${article.title} | HIMAPEBSI UTM`,
    description,
    openGraph: {
      title: article.title,
      description,
      url: articleUrl,
      siteName: "HIMAPEBSI & Prodi PBSI UTM",
      locale: "id_ID",
      type: "article",
      images: [
        {
          url: ogImageUrl,
          secureUrl: ogImageUrl,
          ...(ogImageType ? { type: ogImageType } : {}),
          alt: article.title,
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
      title: article.title,
      description,
      images: [ogImageUrl],
    },
  };
}

async function ArticleContent({ slug }: { slug: string }) {
  const article = await getPublishedArticleBySlug(slug);

  if (!article) {
    notFound();
  }

  const displayDate = article.published_at || article.created_at;
  const formattedDate = new Date(displayDate).toLocaleDateString("id-ID", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
  });

  const categoryData = article.categories as { nama?: string } | { nama?: string }[] | null;
  const categoryName = Array.isArray(categoryData)
    ? categoryData[0]?.nama
    : categoryData?.nama;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <Link
          href="/berita"
          className="inline-flex items-center gap-2 text-xs font-semibold text-stone-600 hover:text-amber-900 transition-colors"
        >
          <ArrowLeft className="w-4 h-4" />
          <span>Kembali ke Daftar Berita</span>
        </Link>
      </div>

      <div className="space-y-3">
        <div className="flex flex-wrap items-center gap-3 text-xs text-stone-500">
          <span className="inline-flex items-center gap-1 px-3 py-1 bg-amber-100 text-amber-900 rounded-full font-bold">
            <Tag className="w-3 h-3" />
            <span>{categoryName || "Umum"}</span>
          </span>
          <span className="inline-flex items-center gap-1.5 font-medium">
            <Calendar className="w-3.5 h-3.5 text-stone-400" />
            <span>{formattedDate}</span>
          </span>
        </div>

        <h1 className="text-2xl sm:text-3xl font-extrabold text-stone-900 leading-tight">
          {article.title}
        </h1>
      </div>

      {article.cover_image_url && (
        <div className="rounded-3xl overflow-hidden border border-stone-200 shadow-md bg-stone-100">
          <Image
            src={article.cover_image_url}
            width={1200}
            height={630}
            alt={article.title}
            className="w-full max-h-[500px] object-cover mx-auto block"
          />
        </div>
      )}

      <div className="bg-white rounded-3xl p-6 sm:p-8 border border-stone-200/80 shadow-xs space-y-6">
        <div className="prose prose-stone max-w-none text-stone-700 text-sm sm:text-base leading-relaxed whitespace-pre-line">
          {article.content}
        </div>

        <div className="pt-6 border-t border-stone-100 flex items-center justify-between flex-wrap gap-3">
          <span className="text-xs font-medium text-stone-500">
            Sukai atau bagikan berita ini kepada rekan civitas akademika:
          </span>
          <ShareButton title={article.title} slug={article.slug} />
        </div>
      </div>
    </div>
  );
}

export default async function DetailBeritaPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;

  return (
    <div className="min-h-screen bg-[#FAF8F5] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto">
        <Suspense
          fallback={
            <div className="animate-pulse space-y-4">
              <div className="h-6 w-32 bg-stone-200 rounded-lg"></div>
              <div className="h-10 w-3/4 bg-stone-200 rounded-lg"></div>
              <div className="h-64 w-full bg-stone-200 rounded-3xl"></div>
            </div>
          }
        >
          <ArticleContent slug={slug} />
        </Suspense>
      </div>
    </div>
  );
}