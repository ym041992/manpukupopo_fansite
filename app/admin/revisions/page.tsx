import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { reviewRevision } from "@/app/admin/actions";

async function PendingList() {
    await connection();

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

    const { data: revisions, error } = await supabase
        .from("wiki_revisions")
        .select(
            "id, body, created_at, wiki_pages!page_id(title, slug), profiles!edited_by(display_name)"
        )
        .eq("status", "pending")
        .order("created_at");

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!revisions || revisions.length === 0) {
        return <p>承認待ちの提案はありません。</p>;
    }

    return (
        <ul className="space-y-6">
            {revisions.map((revision) => (
                <li key={revision.id} className="rounded border border-gray-300 p-4">
                    <div className="flex flex-wrap items-baseline gap-x-3 text-sm">
                        <Link
                            href={`/wiki/${revision.wiki_pages?.slug}`}
                            className="font-medium text-blue-600 hover:underline"
                        >
                            {revision.wiki_pages?.title}
                        </Link>
                        <span className="text-gray-500">
                            提案者：{revision.profiles?.display_name ?? "不明"}
                        </span>
                        <span className="text-gray-500">
                            {new Date(revision.created_at).toLocaleString("ja-JP", {
                                timeZone: "Asia/Tokyo",
                            })}
                        </span>
                    </div>

                    <p className="mt-3 whitespace-pre-wrap rounded bg-gray-50 p-3 text-sm">
                        {revision.body}
                    </p>

                    <form action={reviewRevision} className="mt-3 flex gap-3">
                        <input type="hidden" name="revision_id" value={revision.id} />
                        <button
                            type="submit"
                            name="decision"
                            value="approve"
                            className="rounded bg-green-600 px-3 py-1 text-sm text-white hover:bg-green-700"
                        >
                            承認する
                        </button>
                        <button
                            type="submit"
                            name="decision"
                            value="reject"
                            className="rounded bg-gray-500 px-3 py-1 text-sm text-white hover:bg-gray-600"
                        >
                            却下する
                        </button>
                    </form>
                </li>
            ))}
        </ul>
    );
}

export default function AdminRevisionsPage() {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <h1 className="mb-6 text-2xl font-bold">承認待ちの提案</h1>
            <Suspense fallback={<p>読み込み中…</p>}>
                <PendingList />
            </Suspense>
        </main>
    );
}