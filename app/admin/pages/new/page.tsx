import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createPage } from "@/app/admin/actions";
import PageFields from "@/components/PageFields";

type Props = {
    searchParams: Promise<{ error?: string }>;
};

const ERROR_MESSAGES: Record<string, string> = {
    duplicate: "そのURL用の名前は、すでに使われています。",
    invalid:
        "入力内容を確認してください。URL用の名前は、半角の小文字・数字・ハイフンだけが使えます。",
    source:
        "元配信のURLから動画を読み取れませんでした。YouTubeのURLを確認してください。",
    time: "開始時間は、「12:34」や「1:02:03」の形で入力してください。元配信のURLも必要です。",
    summary: "概要は200文字以内で入力してください。",
};

async function NewPageForm({ searchParams }: Props) {
    await connection();

    const { error: errorFlag } = await searchParams;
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

    const { data: categories } = await supabase
        .from("wiki_categories")
        .select("id, name")
        .order("sort_order")
        .order("id");

    // 関連項目の候補（公開中の項目）
    const { data: relatedCandidates } = await supabase
        .from("wiki_pages")
        .select("id, title")
        .is("deleted_at", null)
        .order("title");

    return (
        <>
            {errorFlag && ERROR_MESSAGES[errorFlag] && (
                <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    {ERROR_MESSAGES[errorFlag]}
                </p>
            )}

            <form action={createPage} className="space-y-4">
                <div>
                    <label htmlFor="slug" className="block text-sm font-medium">
                        URL用の名前
                    </label>
                    <input
                        id="slug"
                        name="slug"
                        required
                        maxLength={60}
                        pattern="[a-z0-9]+(-[a-z0-9]+)*"
                        placeholder="例：onigiri"
                        className="mt-1 w-full rounded border border-mint-deep bg-white p-2"
                    />
                    <p className="mt-1 text-xs text-ink/70">
                        半角の小文字・数字・ハイフンだけ。あとから変更できません。
                    </p>
                </div>

                <PageFields
                    mode="create"
                    categories={categories ?? []}
                    relatedCandidates={relatedCandidates ?? []}
                />

                <button
                    type="submit"
                    className="rounded-full bg-mint-ink px-5 py-2 text-sm font-medium text-white hover:opacity-90"
                >
                    項目を作る
                </button>
            </form>
        </>
    );
}

export default function NewPage({ searchParams }: Props) {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <Link href="/admin/pages" className="text-sm text-mint-ink hover:underline">
                ← 項目の管理に戻る
            </Link>
            <h1 className="mb-6 mt-4 text-2xl font-light">百科事典の項目を作る</h1>
            <Suspense fallback={<p>読み込み中…</p>}>
                <NewPageForm searchParams={searchParams} />
            </Suspense>
        </main>
    );
}