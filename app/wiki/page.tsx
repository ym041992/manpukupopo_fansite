import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

async function WikiList() {
    const { data: pages, error } = await supabase
        .from("wiki_pages")
        .select("slug, title, category_id")
        .order("title");

    const { data: categories, error: categoryError } = await supabase
        .from("wiki_categories")
        .select("id, name")
        .order("sort_order")
        .order("id");

    if (error || categoryError) {
        return <p>エラー: {(error ?? categoryError)?.message}</p>;
    }

    if (!pages || pages.length === 0) {
        return <p>まだ項目がありません。</p>;
    }

    // カテゴリごとに分ける（項目のないカテゴリは出さない）
    const groups = [
        ...(categories ?? []).map((category) => ({
            name: category.name,
            pages: pages.filter((page) => page.category_id === category.id),
        })),
        {
            name: "未分類",
            pages: pages.filter((page) => page.category_id === null),
        },
    ].filter((group) => group.pages.length > 0);

    return (
        <div className="space-y-10">
            {groups.map((group) => (
                <section key={group.name}>
                    <h2 className="mb-3 border-b border-mint pb-1 text-xl font-light">
                        {group.name}
                    </h2>
                    <ul className="grid gap-x-8 gap-y-2 sm:grid-cols-2">
                        {group.pages.map((page) => (
                            <li key={page.slug}>
                                <Link
                                    href={`/wiki/${page.slug}`}
                                    className="text-mint-ink hover:underline"
                                >
                                    {page.title}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}

export default function WikiIndexPage() {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <h1 className="mb-8 text-center text-3xl font-light">まんぷく百科事典</h1>
            <Suspense fallback={<p>読み込み中…</p>}>
                <WikiList />
            </Suspense>
        </main>
    );
}