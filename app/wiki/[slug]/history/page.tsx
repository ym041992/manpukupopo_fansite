import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { restoreRevision } from "@/app/admin/actions";
import { canUseEditing } from "@/lib/access";

type Props = {
    params: Promise<{ slug: string }>;
};

async function History({ params }: Props) {
    await connection();

    const { slug } = await params;
    const supabase = await createClient();
    // スイッチが切れているときは、管理者以外には、このページがないものとして扱う
    if (!(await canUseEditing(supabase))) {
        return <p className="mt-6">このページは公開されていません。</p>;
    }

    const { data: page } = await supabase
        .from("wiki_pages")
        .select("id, slug, title, current_revision_id")
        .eq("slug", slug)
        .maybeSingle();

    if (!page) {
        notFound();
    }

    // 管理者かどうか（「戻す」ボタンの表示に使う）
    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;

    let isAdmin = false;
    if (userId) {
        const { data: me } = await supabase
            .from("profiles")
            .select("role")
            .eq("id", userId)
            .maybeSingle();
        isAdmin = me?.role === "admin";
    }

    const { data: revisions, error } = await supabase
        .from("wiki_revisions")
        .select("id, body, created_at, profiles!edited_by(display_name)")
        .eq("page_id", page.id)
        .eq("status", "approved")
        .order("created_at", { ascending: false });

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    return (
        <>
            <h1 className="mt-4 text-2xl font-bold">「{page.title}」の編集履歴</h1>

            {!revisions || revisions.length === 0 ? (
                <p className="mt-6">承認済みの版がまだありません。</p>
            ) : (
                <ul className="mt-6 space-y-3">
                    {revisions.map((revision) => {
                        const isCurrent = revision.id === page.current_revision_id;
                        return (
                            <li
                                key={revision.id}
                                className="rounded border border-gray-300 p-4"
                            >
                                <details>
                                    <summary className="cursor-pointer text-sm">
                                        {new Date(revision.created_at).toLocaleString("ja-JP", {
                                            timeZone: "Asia/Tokyo",
                                        })}
                                        {revision.profiles?.display_name && (
                                            <span className="ml-3 text-gray-500">
                                                編集者：{revision.profiles.display_name}
                                            </span>
                                        )}
                                        {isCurrent && (
                                            <span className="ml-3 rounded bg-green-100 px-2 py-0.5 text-xs text-green-800">
                                                現在の版
                                            </span>
                                        )}
                                    </summary>

                                    <p className="mt-3 whitespace-pre-wrap rounded bg-gray-50 p-3 text-sm">
                                        {revision.body}
                                    </p>

                                    {isAdmin && !isCurrent && (
                                        <form action={restoreRevision} className="mt-3">
                                            <input
                                                type="hidden"
                                                name="revision_id"
                                                value={revision.id}
                                            />
                                            <button
                                                type="submit"
                                                className="rounded bg-indigo-600 px-3 py-1 text-sm text-white hover:bg-indigo-700"
                                            >
                                                この版に戻す
                                            </button>
                                        </form>
                                    )}
                                </details>
                            </li>
                        );
                    })}
                </ul>
            )}
        </>
    );
}

export default function HistoryPage({ params }: Props) {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <Link
                href={`/wiki`}
                className="text-sm text-blue-600 hover:underline"
            >
                ← wiki一覧に戻る
            </Link>
            <Suspense fallback={<p className="mt-4">読み込み中…</p>}>
                <History params={params} />
            </Suspense>
        </main>
    );
}