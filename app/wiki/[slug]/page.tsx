import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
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

async function WikiArticle({ params, searchParams }: Props) {
    const { slug } = await params;
    const { proposed } = await searchParams;

    const { data: page, error } = await supabase
        .from("wiki_pages")
        .select(
            "slug, title, summary, source_video_id, source_start_seconds, source_label, wiki_categories(name), current_revision:wiki_revisions!current_revision_id(body, created_at)"
        )
        .eq("slug", slug)
        .is("deleted_at", null)
        .maybeSingle();

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!page) {
        notFound();
    }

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