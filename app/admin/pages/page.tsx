import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { softDeletePage, restorePage } from "@/app/admin/actions";
import ConfirmSubmitButton from "@/components/ConfirmSubmitButton";

type Props = {
    searchParams: Promise<{ deleted?: string; restored?: string; error?: string }>;
};

type Row = {
    slug: string;
    title: string;
    summary: string | null;
    deleted_at: string | null;
    wiki_categories: { name: string } | null;
    current_revision: { created_at: string } | null;
};

const linkClass = "text-mint-ink hover:underline";

function PageRow({ page }: { page: Row }) {
    const isDeleted = page.deleted_at !== null;
    const updated = page.current_revision
        ? new Date(page.current_revision.created_at).toLocaleDateString("ja-JP", {
            timeZone: "Asia/Tokyo",
        })
        : null;

    return (
        <li className="rounded-lg bg-white p-3 shadow-xs">
            <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
                <span className="font-medium">{page.title}</span>
                <span className="text-xs text-ink/70">
                    {page.wiki_categories?.name ?? "未分類"}
                </span>
                <span className="text-xs text-ink/70">
                    {updated ? `最終更新 ${updated}` : "本文なし"}
                </span>
                {!page.summary && (
                    <span className="rounded-full bg-cream px-2 py-0.5 text-xs">
                        概要なし
                    </span>
                )}
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-sm">
                {!isDeleted && (
                    <Link href={`/wiki/${page.slug}`} className={linkClass}>
                        表示
                    </Link>
                )}
                <Link
                    href={`/admin/pages/${encodeURIComponent(page.slug)}/edit`}
                    className={linkClass}
                >
                    編集
                </Link>

                {isDeleted ? (
                    <form action={restorePage}>
                        <input type="hidden" name="slug" value={page.slug} />
                        <button type="submit" className={linkClass}>
                            復元
                        </button>
                    </form>
                ) : (
                    <form action={softDeletePage}>
                        <input type="hidden" name="slug" value={page.slug} />
                        <ConfirmSubmitButton
                            message={`「${page.title}」を削除しますか？（あとで復元できます）`}
                            className="text-red-700 hover:underline"
                        >
                            削除
                        </ConfirmSubmitButton>
                    </form>
                )}
            </div>
        </li>
    );
}

async function PageList({ searchParams }: Props) {
    await connection();

    const { deleted, restored, error: errorFlag } = await searchParams;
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

    const { data: pages, error } = await supabase
        .from("wiki_pages")
        .select(
            "slug, title, summary, deleted_at, wiki_categories(name), current_revision:wiki_revisions!current_revision_id(created_at)"
        )
        .order("title");

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    const active = (pages ?? []).filter((p) => p.deleted_at === null);
    const removed = (pages ?? []).filter((p) => p.deleted_at !== null);

    return (
        <>
            {deleted && (
                <p className="mb-4 rounded bg-green-100 p-3 text-sm text-green-800">
                    削除しました。下の「削除済み」から復元できます。
                </p>
            )}
            {restored && (
                <p className="mb-4 rounded bg-green-100 p-3 text-sm text-green-800">
                    復元しました。
                </p>
            )}
            {errorFlag && (
                <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    処理に失敗しました。もう一度お試しください。
                </p>
            )}

            <section>
                <h2 className="mb-3 border-b border-mint pb-1 text-xl font-light">
                    公開中（{active.length}件）
                </h2>
                {active.length === 0 ? (
                    <p className="text-ink/70">公開中の項目はありません。</p>
                ) : (
                    <ul className="space-y-3">
                        {active.map((page) => (
                            <PageRow key={page.slug} page={page} />
                        ))}
                    </ul>
                )}
            </section>

            <section className="mt-10">
                <h2 className="mb-3 border-b border-mint pb-1 text-xl font-light">
                    削除済み（{removed.length}件）
                </h2>
                {removed.length === 0 ? (
                    <p className="text-ink/70">削除済みの項目はありません。</p>
                ) : (
                    <ul className="space-y-3 opacity-80">
                        {removed.map((page) => (
                            <PageRow key={page.slug} page={page} />
                        ))}
                    </ul>
                )}
            </section>
        </>
    );
}

export default function AdminPagesPage({ searchParams }: Props) {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <div className="flex flex-wrap items-center justify-between gap-3">
                <h1 className="text-2xl font-light">項目の管理</h1>
                <Link
                    href="/admin/pages/new"
                    className="rounded-full bg-mint px-4 py-1.5 text-sm font-medium hover:opacity-80"
                >
                    ＋ 項目を作る
                </Link>
            </div>
            <div className="mt-6">
                <Suspense fallback={<p>読み込み中…</p>}>
                    <PageList searchParams={searchParams} />
                </Suspense>
            </div>
        </main>
    );
}