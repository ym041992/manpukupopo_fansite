import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

async function WikiList() {
  const { data: pages, error } = await supabase
    .from("wiki_pages")
    .select("slug, title")
    .order("title");

  if (error) {
    return <p>エラー: {error.message}</p>;
  }

  if (!pages || pages.length === 0) {
    return <p>まだページがありません。</p>;
  }

  return (
    <ul className="space-y-2">
      {pages.map((page) => (
        <li key={page.slug}>
          <Link
            href={`/wiki/${page.slug}`}
            className="text-blue-600 hover:underline"
          >
            {page.title}
          </Link>
        </li>
      ))}
    </ul>
  );
}

export default function WikiIndexPage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <h1 className="mb-6 text-2xl font-bold">まんぷくぽぽ wiki</h1>
      <Suspense fallback={<p>読み込み中…</p>}>
        <WikiList />
      </Suspense>
    </main>
  );
}