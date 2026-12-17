import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import WikiSearchForm from "@/components/WikiSearchForm";

type Props = {
    searchParams: Promise<{ q?: string }>;
};

async function SearchResults({ searchParams }: Props) {
    const { q } = await searchParams;

    // 前後の空白を除き、長すぎる検索語は50文字で切る
    // 検索条件を壊す記号（, ( ) % _ \）は空白に置き換える
    const keyword = (q ?? "")
        .trim()
        .slice(0, 50)
        .replace(/[,()%_\\]/g, " ")
        .trim();

    let content: React.ReactNode;

    if (keyword === "") {
        content = (
            <p className="mt-6 text-ink/70">検索したい言葉を入力してください。</p>
        );
    } else {
        const { data: pages, error } = await supabase
            .from("wiki_pages")
            .select("slug, title, summary")
            .is("deleted_at", null)
            .not("current_revision_id", "is", null)
            .or(`title.ilike.%${keyword}%,summary.ilike.%${keyword}%`)
            .order("title")
            .limit(50);

        if (error) {
            content = <p className="mt-6">エラー: {error.message}</p>;
        } else {
            content = (
                <>
                    <p className="mt-6 text-sm text-ink/70">
                        「{keyword}」の検索結果：{pages.length}件
                    </p>

                    {pages.length === 0 ? (
                        <p className="mt-6 text-ink/70">
                            見つかりませんでした。別の言葉でお試しください。
                        </p>
                    ) : (
                        <ul className="mt-4 divide-y divide-mint">
                            {pages.map((page) => (
                                <li key={page.slug} className="py-4">
                                    <Link
                                        href={`/wiki/${page.slug}`}
                                        className="font-medium text-mint-ink hover:underline"
                                    >
                                        {page.title}
                                    </Link>
                                    {page.summary && (
                                        <p className="mt-1 text-sm text-ink/70">
                                            {page.summary}
                                        </p>
                                    )}
                                </li>
                            ))}
                        </ul>
                    )}
                </>
            );
        }
    }

    return (
        <>
            <div className="mt-6">
                <WikiSearchForm defaultValue={keyword} />
            </div>
            {content}
        </>
    );
}

export default function SearchPageRoute({ searchParams }: Props) {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <Link href="/wiki" className="text-sm text-mint-ink hover:underline">
                ← まんぷく百科事典に戻る
            </Link>
            <h1 className="mt-4 text-3xl font-light">検索</h1>
            <Suspense fallback={<p className="mt-6">読み込み中…</p>}>
                <SearchResults searchParams={searchParams} />
            </Suspense>
        </main>
    );
}