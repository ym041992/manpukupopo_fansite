import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createPage } from "@/app/admin/actions";

type Props = {
    searchParams: Promise<{ error?: string }>;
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

    return (
        <>
            {errorFlag === "duplicate" && (
                <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    そのURL用の名前は、すでに使われています。
                </p>
            )}
            {errorFlag === "invalid" && (
                <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    入力内容を確認してください。URL用の名前は、半角の小文字・数字・ハイフンだけが使えます。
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
                        placeholder="例：glossary"
                        className="mt-1 w-full rounded border border-gray-300 p-2"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        半角の小文字・数字・ハイフンだけ。あとから変更できません。
                    </p>
                </div>

                <div>
                    <label htmlFor="title" className="block text-sm font-medium">
                        タイトル
                    </label>
                    <input
                        id="title"
                        name="title"
                        required
                        maxLength={100}
                        placeholder="例：用語集"
                        className="mt-1 w-full rounded border border-gray-300 p-2"
                    />
                </div>

                <div>
                    <label htmlFor="body" className="block text-sm font-medium">
                        本文
                    </label>
                    <textarea
                        id="body"
                        name="body"
                        required
                        rows={12}
                        className="mt-1 w-full rounded border border-gray-300 p-2"
                    />
                </div>

                <button
                    type="submit"
                    className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
                >
                    ページを作る
                </button>
            </form>
        </>
    );
}

export default function NewPage({ searchParams }: Props) {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <Link href="/wiki" className="text-sm text-blue-600 hover:underline">
                ← wiki一覧に戻る
            </Link>
            <h1 className="mb-6 mt-4 text-2xl font-bold">wikiのページを作る</h1>
            <Suspense fallback={<p>読み込み中…</p>}>
                <NewPageForm searchParams={searchParams} />
            </Suspense>
        </main>
    );
}