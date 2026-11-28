import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { supabase } from "@/lib/supabase";

async function SongDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const songId = Number(id);
    if (!Number.isInteger(songId)) {
        notFound();
    }

    const { data: song, error } = await supabase
        .from("songs")
        .select(
            "id, title, youtube_video_id, published_at, original_title, original_artist, description, tags(name)"
        )
        .eq("id", songId)
        .single();

    if (error || !song) {
        notFound();
    }

    return (
        <>
            <h1 className="mt-4 text-2xl font-bold">{song.title}</h1>

            <div className="mt-2 flex gap-2">
                {song.tags.map((tag: { name: string }) => (
                    <span
                        key={tag.name}
                        className="rounded-full bg-gray-200 px-2 py-0.5 text-sm text-gray-800"
                    >
                        {tag.name}
                    </span>
                ))}
            </div>

            <div className="mt-6 aspect-video">
                <iframe
                    className="h-full w-full"
                    src={`https://www.youtube.com/embed/${song.youtube_video_id}`}
                    title={song.title}
                    allowFullScreen
                />
            </div>

            <dl className="mt-6 space-y-1 text-sm">
                {song.published_at && (
                    <div>
                        公開日：
                        {new Date(song.published_at).toLocaleDateString("ja-JP", {
                            timeZone: "Asia/Tokyo",
                        })}
                    </div>
                )}
                {song.original_title && <div>原曲：{song.original_title}</div>}
                {song.original_artist && <div>原曲の作者：{song.original_artist}</div>}
            </dl>

            {song.description && (
                <p className="mt-6 whitespace-pre-wrap">{song.description}</p>
            )}
        </>
    );
}

export default function SongDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <Link href="/songs" className="text-sm text-blue-600 hover:underline">
                ← 一覧に戻る
            </Link>
            <Suspense fallback={<p className="mt-4">読み込み中…</p>}>
                <SongDetail params={params} />
            </Suspense>
        </main>
    );
}