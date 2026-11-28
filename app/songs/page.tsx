import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

async function SongList() {
    const { data: songs, error } = await supabase
        .from("songs")
        .select("id, title, tags(name)")
        .order("id");

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    return (
        <ul className="space-y-4">
            {(songs ?? []).map((song) => (
                <li key={song.id}>
                    <Link
                        href={`/songs/${song.id}`}
                        className="font-medium text-blue-600 hover:underline"
                    >
                        {song.title}
                    </Link>
                    <div className="mt-1 flex gap-2">
                        {song.tags.map((tag: { name: string }) => (
                            <span
                                key={tag.name}
                                className="rounded-full bg-gray-200 px-2 py-0.5 text-sm text-gray-800"
                            >
                                {tag.name}
                            </span>
                        ))}
                    </div>
                </li>
            ))}
        </ul>
    );
}

export default function SongsPage() {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <h1 className="mb-4 text-2xl font-bold">歌ってみた一覧</h1>
            <Suspense fallback={<p>読み込み中…</p>}>
                <SongList />
            </Suspense>
        </main>
    );
}