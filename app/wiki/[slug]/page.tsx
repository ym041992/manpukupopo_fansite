import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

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
            "slug, title, current_revision:wiki_revisions!current_revision_id(body, created_at)"
        )
        .eq("slug", slug)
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

            <div className="mt-4 flex items-center justify-between">
                <h1 className="text-2xl font-bold">{page.title}</h1>
                <div className="flex gap-4 text-sm">
                    <Link
                        href={`/wiki/${page.slug}/edit`}
                        className="text-blue-600 hover:underline"
                    >
                        編集する
                    </Link>
                    <Link
                        href={`/wiki/${page.slug}/history`}
                        className="text-blue-600 hover:underline"
                    >
                        履歴
                    </Link>
                </div>
            </div>

            {revision ? (
                <>
                    <div className="prose mt-6 max-w-none">
                        <ReactMarkdown
                            remarkPlugins={[remarkGfm]}
                            disallowedElements={["img", "h1"]}
                            unwrapDisallowed
                            components={{
                                a: ({ href, children }) => (
                                    <a href={href} target="_blank" rel="noopener noreferrer">
                                        {children}
                                    </a>
                                ),
                            }}
                        >
                            {revision.body}
                        </ReactMarkdown>
                    </div>
                    <p className="mt-8 text-xs text-gray-500">
                        最終更新：
                        {new Date(revision.created_at).toLocaleDateString("ja-JP", {
                            timeZone: "Asia/Tokyo",
                        })}
                    </p>
                </>
            ) : (
                <p className="mt-6 text-gray-500">
                    まだ公開されている本文がありません。
                </p>
            )}
        </>
    );
}

export default function WikiPageRoute({ params, searchParams }: Props) {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <Link href="/wiki" className="text-sm text-blue-600 hover:underline">
                ← wiki一覧に戻る
            </Link>
            <Suspense fallback={<p className="mt-4">読み込み中…</p>}>
                <WikiArticle params={params} searchParams={searchParams} />
            </Suspense>
        </main>
    );
}