import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { cacheLife, cacheTag } from "next/cache";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faYoutube } from "@fortawesome/free-brands-svg-icons";
import { supabase } from "@/lib/supabase";
import { FAN_EDITING_ENABLED } from "@/lib/features";
import { formatTimestamp, youtubeUrl } from "@/lib/youtube";
import MarkdownView from "@/components/MarkdownView";
import TableOfContents from "@/components/TableOfContents";
import AdminEditLink from "@/components/AdminEditLink";

type Props = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ proposed?: string }>;
};

// 項目の本文と関連項目を取得する（結果をキャッシュする）
// 管理画面で保存・承認・削除したときは、updateTag("wiki") ですぐ更新される
async function getWikiArticle(slug: string) {
    "use cache";
    cacheLife("hours");
    cacheTag("wiki");

    const { data: page, error } = await supabase
        .from("wiki_pages")
        .select(
            "id, slug, title, summary, source_video_id, source_start_seconds, source_label, wiki_categories(name), current_revision:wiki_revisions!current_revision_id(body, created_at)"
        )
        .eq("slug", slug)
        .is("deleted_at", null)
        .maybeSingle();

    if (error) {
        throw new Error(error.message);
    }
    if (!page) {
        return null;
    }

    // 関連項目（選んだ順。削除済み・本文のない項目は除く）
    const { data: relatedRows } = await supabase
        .from("wiki_related")
        .select(
            "sort_order, related:wiki_pages!related_page_id(slug, title, summary, deleted_at, current_revision_id)"
        )
        .eq("page_id", page.id)
        .order("sort_order");

    const relatedPages = (relatedRows ?? [])
        .map((row) => row.related)
        .filter(
            (p): p is NonNullable<typeof p> =>
                p !== null && p.deleted_at === null && p.current_revision_id !== null
        );

    return { page, relatedPages };
}

async function WikiArticle({ params, searchParams }: Props) {
    const { slug } = await params;
    const { proposed } = await searchParams;

    // 形式に合わないslugは、問い合わせずに「見つからない」にする
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) || slug.length > 60) {
        notFound();
    }

    let article: Awaited<ReturnType<typeof getWikiArticle>>;
    try {
        article = await getWikiArticle(slug);
    } catch (e) {
        return <p>エラー: {e instanceof Error ? e.message : "取得に失敗しました"}</p>;
    }

    if (!article) {
        notFound();
    }

    const { page, relatedPages } = article;
    const revision = page.current_revision;

    return (
        <>
            {proposed && (
                <p className="mt-4 rounded bg-green-100 p-3 text-sm text-green-800">
                    編集を提案しました。管理者が承認すると公開されます。
                </p>
            )}

            <div className="mt-4 flex items-end justify-between gap-4">
                <div>
                    {page.wiki_categories && (
                        <p className="text-xs text-ink/70">{page.wiki_categories.name}</p>
                    )}
                    <h1 className="text-3xl font-light">{page.title}</h1>
                </div>

                {FAN_EDITING_ENABLED && (
                    <div className="flex gap-4 text-sm">
                        <Link
                            href={`/wiki/${page.slug}/edit`}
                            className="text-mint-ink hover:underline"
                        >
                            編集する
                        </Link>
                        <Link
                            href={`/wiki/${page.slug}/history`}
                            className="text-mint-ink hover:underline"
                        >
                            履歴
                        </Link>
                    </div>
                )}
            </div>
            <Suspense fallback={null}>
                <AdminEditLink slug={page.slug} />
            </Suspense>
            {page.summary && (
                <p className="mt-4 border-b border-mint pb-6 text-lg leading-relaxed">
                    {page.summary}
                </p>
            )}
            {page.source_video_id && (
                <p className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-sm">
                    <a
                        href={youtubeUrl(page.source_video_id, page.source_start_seconds)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-1.5 font-medium hover:opacity-80"
                    >
                        <FontAwesomeIcon icon={faYoutube} />
                        元の配信を見る
                        {page.source_start_seconds
                            ? `（${formatTimestamp(page.source_start_seconds)}〜）`
                            : ""}
                    </a>
                    {page.source_label && (
                        <span className="text-ink/70">{page.source_label}</span>
                    )}
                </p>
            )}

            {revision ? (
                <>
                    <TableOfContents markdown={revision.body} />
                    <div className="mt-6">
                        <MarkdownView>{revision.body}</MarkdownView>
                    </div>
                    <p className="mt-8 text-xs text-ink/70">
                        最終更新：
                        {new Date(revision.created_at).toLocaleDateString("ja-JP", {
                            timeZone: "Asia/Tokyo",
                        })}
                    </p>
                    {relatedPages.length > 0 && (
                        <section className="mt-12">
                            <h2 className="mb-3 border-b border-mint pb-1 text-xl font-light">
                                関連項目
                            </h2>
                            <ul className="grid gap-3 sm:grid-cols-2">
                                {relatedPages.map((related) => (
                                    <li key={related.slug}>
                                        <Link
                                            href={`/wiki/${related.slug}`}
                                            className="block h-full rounded-lg bg-white px-4 py-3 shadow-xs hover:shadow-md"
                                        >
                                            <span className="block font-medium text-mint-ink">
                                                {related.title}
                                            </span>
                                            {related.summary && (
                                                <span className="mt-1 line-clamp-2 block text-sm text-ink/70">
                                                    {related.summary}
                                                </span>
                                            )}
                                        </Link>
                                    </li>
                                ))}
                            </ul>
                        </section>
                    )}
                </>
            ) : (
                <p className="mt-6 text-ink/70">まだ公開されている本文がありません。</p>
            )}
        </>
    );
}

export default function WikiPageRoute({ params, searchParams }: Props) {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <Link href="/wiki" className="text-sm text-mint-ink hover:underline">
                ← まんぷく百科事典に戻る
            </Link>
            <Suspense fallback={<p className="mt-4">読み込み中…</p>}>
                <WikiArticle params={params} searchParams={searchParams} />
            </Suspense>
        </main>
    );
}