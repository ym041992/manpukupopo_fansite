import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { updatePage } from "@/app/admin/actions";
import PageFields from "@/components/PageFields";
import { formatTimestamp } from "@/lib/youtube";

type Props = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ error?: string; saved?: string }>;
};

const ERROR_MESSAGES: Record<string, string> = {
    invalid: "入力内容を確認してください（タイトルと本文は必須です）。",
    summary: "概要は200文字以内で入力してください。",
    source:
        "元配信のURLから動画を読み取れませんでした。YouTubeのURLを確認してください。",
    time: "開始時間は、「12:34」や「1:02:03」の形で入力してください。元配信のURLも必要です。",
    save: "保存できませんでした。もう一度お試しください。",
    related:
        "項目は保存しましたが、関連項目を保存できませんでした。もう一度お試しください。",
};

async function EditForm({ params, searchParams }: Props) {
    await connection();

    const { slug } = await params;
    const { error: errorFlag, saved } = await searchParams;
    const supabase = await createClient();

    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    if (!userId) {
        return <p>ログインが必要です。</p>;
    }

    const { data: me } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

    if (me?.role !== "admin") {
        return <p>このページは管理者だけが見られます。</p>;
    }

    const [{ data: page, error }, { data: categories }, { data: relatedCandidates }] =
        await Promise.all([
            supabase
                .from("wiki_pages")
                .select(
                    "id, slug, title, summary, category_id, source_video_id, source_start_seconds, source_label, deleted_at, current_revision:wiki_revisions!current_revision_id(body)"
                )
                .eq("slug", slug)
                .maybeSingle(),
            supabase
                .from("wiki_categories")
                .select("id, name")
                .order("sort_order")
                .order("id"),
            // 関連項目の候補（公開中で、この項目自身は除く）
            supabase
                .from("wiki_pages")
                .select("id, title")
                .is("deleted_at", null)
                .neq("slug", slug)
                .order("title"),
        ]);

    if (error) {
        return <p>エラー: {error.message}</p>;
    }
    if (!page) {
        return <p>この項目は見つかりません。</p>;
    }
    const { data: relatedRows } = await supabase
        .from("wiki_related")
        .select("related_page_id")
        .eq("page_id", page.id)
        .order("sort_order");

    return (
        <>
            <h1 className="mt-4 text-2xl font-light">「{page.title}」を編集</h1>
            <p className="mt-1 text-xs text-ink/70">
                URL用の名前：{page.slug}（変更できません）
            </p>

            {page.deleted_at && (
                <p className="mt-4 rounded bg-amber-100 p-3 text-sm text-amber-900">
                    この項目は削除されています（公開されていません）。
                </p>
            )}

            {saved && (
                <p className="mt-4 rounded bg-green-100 p-3 text-sm text-green-800">
                    保存しました。
                    {!page.deleted_at && (
                        <Link
                            href={`/wiki/${page.slug}`}
                            className="ml-2 text-mint-ink underline"
                        >
                            項目ページを見る
                        </Link>
                    )}
                </p>
            )}

            {errorFlag && (
                <p className="mt-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    {ERROR_MESSAGES[errorFlag] ?? ERROR_MESSAGES.save}
                </p>
            )}

            <form action={updatePage} className="mt-6 space-y-4">
                <input type="hidden" name="slug" value={page.slug} />

                <PageFields
                    mode="edit"
                    categories={categories ?? []}
                    defaults={{
                        title: page.title,
                        summary: page.summary ?? "",
                        categoryId: page.category_id,
                        sourceUrl: page.source_video_id
                            ? `https://www.youtube.com/watch?v=${page.source_video_id}`
                            : "",
                        sourceTime: page.source_start_seconds
                            ? formatTimestamp(page.source_start_seconds)
                            : "",
                        sourceLabel: page.source_label ?? "",
                        body: page.current_revision?.body ?? "",
                    }}
                    relatedCandidates={relatedCandidates ?? []}
                    defaultRelatedIds={(relatedRows ?? []).map((r) => r.related_page_id)}
                />

                <button
                    type="submit"
                    className="rounded-full bg-mint-ink px-5 py-2 text-sm font-medium text-white hover:opacity-90"
                >
                    保存する
                </button>
            </form>
        </>
    );
}

export default function AdminEditPage({ params, searchParams }: Props) {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <Link href="/admin/pages" className="text-sm text-mint-ink hover:underline">
                ← 項目の管理に戻る
            </Link>
            <Suspense fallback={<p className="mt-4">読み込み中…</p>}>
                <EditForm params={params} searchParams={searchParams} />
            </Suspense>
        </main>
    );
}