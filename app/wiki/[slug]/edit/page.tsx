import { connection } from "next/server";
import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import LoginButton from "@/components/LoginButton";
import { proposeEdit } from "@/app/wiki/actions";
import MarkdownEditor from "@/components/MarkdownEditor";
import { canUseEditing } from "@/lib/access";

type Props = {
    params: Promise<{ slug: string }>;
    searchParams: Promise<{ error?: string }>;
};

async function EditForm({ params, searchParams }: Props) {
    await connection();

    const { slug } = await params;
    const { error: errorFlag } = await searchParams;

    const supabase = await createClient();
    // スイッチが切れているときは、管理者以外には、このページがないものとして扱う
    if (!(await canUseEditing(supabase))) {
        return <p className="mt-6">このページは公開されていません。</p>;
    }

    const { data: claimsData } = await supabase.auth.getClaims();
    if (!claimsData?.claims) {
        return (
            <div className="mt-6">
                <p className="mb-3">編集するにはログインが必要です。</p>
                <LoginButton />
            </div>
        );
    }

    const { data: page, error } = await supabase
        .from("wiki_pages")
        .select(
            "slug, title, current_revision:wiki_revisions!current_revision_id(body)"
        )
        .eq("slug", slug)
        .maybeSingle();

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!page) {
        notFound();
    }

    return (
        <>
            <h1 className="mt-4 text-2xl font-bold">「{page.title}」を編集</h1>
            <p className="mt-2 text-sm text-gray-600">
                送信した内容は、管理者が承認すると公開されます。
            </p>

            {errorFlag && (
                <p className="mt-4 rounded bg-red-100 p-3 text-sm text-red-800">
                    送信できませんでした。本文が空でないか、長すぎないかを確認してください。
                </p>
            )}

            <form action={proposeEdit} className="mt-4">
                <input type="hidden" name="slug" value={page.slug} />
                <MarkdownEditor defaultValue={page.current_revision?.body ?? ""} />
                <button
                    type="submit"
                    className="mt-3 rounded bg-indigo-600 px-4 py-2 text-sm text-white hover:bg-indigo-700"
                >
                    編集を提案する
                </button>
            </form>
        </>
    );
}

export default function EditPage({ params, searchParams }: Props) {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <Suspense fallback={<p>読み込み中…</p>}>
                <EditForm params={params} searchParams={searchParams} />
            </Suspense>
        </main>
    );
}