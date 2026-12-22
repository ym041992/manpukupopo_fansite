import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import WikiSearchForm from "@/components/WikiSearchForm";
import { cacheLife, cacheTag } from "next/cache";

async function WikiDashboard() {
    "use cache";
    cacheLife("minutes");
    cacheTag("wiki");

    // 公開されている項目を、まとめて1回で取得する
    const { data: pages, error } = await supabase
        .from("wiki_pages")
        .select(
            "slug, title, category_id, current_revision:wiki_revisions!current_revision_id(created_at)"
        )
        .is("deleted_at", null)
        .not("current_revision_id", "is", null);

    const { data: categories, error: categoryError } = await supabase
        .from("wiki_categories")
        .select("id, name")
        .order("sort_order")
        .order("id");

    if (error || categoryError) {
        return <p>エラー: {(error ?? categoryError)?.message}</p>;
    }

    const allPages = pages ?? [];

    // カテゴリごとの件数（項目のないカテゴリは出さない）
    const categoryCards = (categories ?? [])
        .map((category) => ({
            id: category.id,
            name: category.name,
            count: allPages.filter((page) => page.category_id === category.id).length,
        }))
        .filter((card) => card.count > 0);

    // 最近更新された5件（現在の版の日付が新しい順）
    const recentPages = [...allPages]
        .sort((a, b) =>
            (b.current_revision?.created_at ?? "").localeCompare(
                a.current_revision?.created_at ?? ""
            )
        )
        .slice(0, 5);

    return (
        <div className="space-y-12">
            <section className="mt-4">
                <h2 className="mb-3 border-b border-mint pb-1 text-xl font-light">
                    項目を検索
                </h2>
                <WikiSearchForm />
            </section>

            <section className="mt-4">
                <h2 className="mb-3 border-b border-mint pb-1 text-xl font-light">
                    カテゴリ
                </h2>
                <ul className="grid gap-3 sm:grid-cols-2 md:grid-cols-3">
                    {categoryCards.map((card) => (
                        <li key={card.id}>
                            <Link
                                href={`/wiki/categories/${card.id}`}
                                className="block rounded-lg bg-mint-pale/60 px-4 py-4 hover:opacity-80"
                            >
                                <span className="block font-medium text-mint-ink">
                                    {card.name}
                                </span>
                                <span className="mt-1 block text-sm text-ink/70">
                                    {card.count}件
                                </span>
                            </Link>
                        </li>
                    ))}
                </ul>
                <p className="mt-4 text-sm">
                    <Link href="/wiki/all" className="text-mint-ink hover:underline">
                        全項目一覧を見る →
                    </Link>
                </p>
            </section>

            <section className="mt-4">
                <h2 className="mb-3 border-b border-mint pb-1 text-xl font-light">
                    最近更新された項目
                </h2>
                {recentPages.length === 0 ? (
                    <p className="text-ink/70">まだ項目がありません。</p>
                ) : (
                    <ul className="divide-y divide-mint">
                        {recentPages.map((page) => (
                            <li
                                key={page.slug}
                                className="flex items-baseline justify-between gap-4 py-3"
                            >
                                <Link
                                    href={`/wiki/${page.slug}`}
                                    className="text-mint-ink hover:underline"
                                >
                                    {page.title}
                                </Link>
                                {page.current_revision && (
                                    <span className="shrink-0 text-sm text-ink/70">
                                        {new Date(
                                            page.current_revision.created_at
                                        ).toLocaleDateString("ja-JP", {
                                            timeZone: "Asia/Tokyo",
                                        })}
                                    </span>
                                )}
                            </li>
                        ))}
                    </ul>
                )}
            </section>

            <section className="mt-4">
                <h2 className="mb-3 border-b border-mint pb-1 text-xl font-light">
                    ご案内
                </h2>
                <ul className="list-disc space-y-2 pl-5 text-sm leading-relaxed">
                    <li>
                        このサイトは、まんぷくぽぽさんの非公式ファンサイトです。公式とは関係ありません。
                    </li>
                    <li>
                        「元の配信を見る」ボタンがある項目は、該当の場面から配信を再生できます。
                    </li>
                    <li>
                        サイトの目的や、間違いの指摘・お問い合わせについては、
                        <Link href="/about" className="text-mint-ink hover:underline">
                            このサイトについて
                        </Link>
                        をご覧ください。
                    </li>
                </ul>
            </section>
        </div>
    );
}

export default function WikiIndexPage() {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <h1 className="text-center text-3xl font-light">まんぷく百科事典</h1>
            <p className="mb-10 mt-2 text-center text-sm text-ink/70">
                まんぷくぽぽさんの用語・名場面をまとめた辞典です
            </p>
            <Suspense fallback={<p>読み込み中…</p>}>
                <WikiDashboard />
            </Suspense>
        </main>
    );
}