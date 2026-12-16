import { Suspense } from "react";
import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { createPage } from "@/app/admin/actions";
import MarkdownEditor from "@/components/MarkdownEditor";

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

    const { data: categories } = await supabase
        .from("wiki_categories")
        .select("id, name")
        .order("sort_order")
        .order("id");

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
            {errorFlag === "source" && (
                <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    元配信のURLから動画を読み取れませんでした。YouTubeのURLを確認してください。
                </p>
            )}
            {errorFlag === "time" && (
                <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    開始時間は、「12:34」や「1:02:03」の形で入力してください。元配信のURLも必要です。
                </p>
            )}
            {errorFlag === "summary" && (
                <p className="mb-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    概要は200文字以内で入力してください。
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
                    <label htmlFor="summary" className="block text-sm font-medium">
                        概要
                    </label>
                    <textarea
                        id="summary"
                        name="summary"
                        rows={3}
                        maxLength={200}
                        placeholder="例：まんぷくぽぽさんの配信でよく使われる用語をまとめたページです。"
                        className="mt-1 w-full rounded border border-gray-300 p-2"
                    />
                    <p className="mt-1 text-xs text-gray-500">
                        項目の冒頭に表示される、1〜2文の説明です（200文字まで）。空でもOKです。
                    </p>
                </div>
                <div>
                    <label htmlFor="category_id" className="block text-sm font-medium">
                        カテゴリ
                    </label>
                    <select
                        id="category_id"
                        name="category_id"
                        defaultValue=""
                        className="mt-1 w-full rounded border border-gray-300 p-2"
                    >
                        <option value="">未分類</option>
                        {(categories ?? []).map((category) => (
                            <option key={category.id} value={category.id}>
                                {category.name}
                            </option>
                        ))}
                    </select>
                </div>

                <fieldset className="space-y-3 rounded border border-gray-300 p-4">
                    <legend className="px-1 text-sm font-medium">
                        元の配信（なくてもOK）
                    </legend>

                    <div>
                        <label htmlFor="source_url" className="block text-sm">
                            元配信のURL
                        </label>
                        <input
                            id="source_url"
                            name="source_url"
                            placeholder="例：https://www.youtube.com/watch?v=..."
                            className="mt-1 w-full rounded border border-gray-300 p-2"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            YouTubeの「共有」で「開始位置」にチェックを入れてコピーしたURLなら、開始時間も自動で読み取ります。
                        </p>
                    </div>

                    <div>
                        <label htmlFor="source_time" className="block text-sm">
                            開始時間
                        </label>
                        <input
                            id="source_time"
                            name="source_time"
                            placeholder="例：12:34"
                            className="mt-1 w-full rounded border border-gray-300 p-2"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            URLに時間がついていれば、空のままで大丈夫です。入力した場合は、こちらが優先されます。
                        </p>
                    </div>

                    <div>
                        <label htmlFor="source_label" className="block text-sm">
                            メモ
                        </label>
                        <input
                            id="source_label"
                            name="source_label"
                            maxLength={100}
                            placeholder="例：2025/11/12 スーパーボンバーマン配信"
                            className="mt-1 w-full rounded border border-gray-300 p-2"
                        />
                    </div>
                </fieldset>

                <div>
                    <span className="block text-sm font-medium">本文</span>
                    <div className="mt-1">
                        <MarkdownEditor defaultValue="" />
                    </div>
                </div>

                <button
                    type="submit"
                    className="rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
                >
                    項目を作る
                </button>
            </form>
        </>
    );
}

export default function NewPage({ searchParams }: Props) {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <Link href="/wiki" className="text-sm text-mint-ink hover:underline">
                ← まんぷく百科事典に戻る
            </Link>
            <h1 className="mb-6 mt-4 text-2xl font-light">百科事典の項目を作る</h1>
            <Suspense fallback={<p>読み込み中…</p>}>
                <NewPageForm searchParams={searchParams} />
            </Suspense>
        </main>
    );
}