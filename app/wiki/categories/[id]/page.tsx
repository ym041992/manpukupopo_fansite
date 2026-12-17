import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

type Props = {
    params: Promise<{ id: string }>;
};

async function CategoryArticles({ params }: Props) {
    const { id } = await params;
    const categoryId = Number(id);

    if (!Number.isInteger(categoryId)) {
        return <p className="mt-4">カテゴリが見つかりません。</p>;
    }

    const { data: category } = await supabase
        .from("wiki_categories")
        .select("id, name")
        .eq("id", categoryId)
        .maybeSingle();

    if (!category) {
        return <p className="mt-4">カテゴリが見つかりません。</p>;
    }

    // 公開されている本文がある項目だけを、タイトル順に取得する
    const { data: pages, error } = await supabase
        .from("wiki_pages")
        .select("slug, title, summary")
        .eq("category_id", categoryId)
        .is("deleted_at", null)
        .not("current_revision_id", "is", null)
        .order("title");

    if (error) {
        return <p className="mt-4">エラー: {error.message}</p>;
    }

    return (
        <>
            <h1 className="mt-4 text-3xl font-light">{category.name}</h1>
            <p className="mt-1 text-sm text-ink/70">{pages.length}件</p>

            {pages.length === 0 ? (
                <p className="mt-6 text-ink/70">まだ項目がありません。</p>
            ) : (
                <ul className="mt-6 divide-y divide-mint">
                    {pages.map((page) => (
                        <li key={page.slug} className="py-4">
                            <Link
                                href={`/wiki/${page.slug}`}
                                className="font-medium text-mint-ink hover:underline"
                            >
                                {page.title}
                            </Link>
                            {page.summary && (
                                <p className="mt-1 text-sm text-ink/70">{page.summary}</p>
                            )}
                        </li>
                    ))}
                </ul>
            )}
        </>
    );
}

export default function CategoryPageRoute({ params }: Props) {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <Link href="/wiki" className="text-sm text-mint-ink hover:underline">
                ← まんぷく百科事典に戻る
            </Link>
            <Suspense fallback={<p className="mt-4">読み込み中…</p>}>
                <CategoryArticles params={params} />
            </Suspense>
        </main>
    );
}