import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SectionHeading from "@/components/SectionHeading";
import { thumbnailUrl, thumbnailExists } from "@/lib/youtube-thumbnail";
import { getStreamSongRows } from "@/lib/stream-songs";
import { cacheLife, cacheTag } from "next/cache";

async function SongList() {
    "use cache";
    cacheLife("minutes");
    cacheTag("songs");

    const { data: songs, error } = await supabase
        .from("songs")
        .select("id, title, youtube_video_id, tags(name)")
        .order("id");

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    // 全曲のサムネイルを同時に確認し、404（削除など）の曲は外す
    const checked = await Promise.all(
        (songs ?? []).map(async (song) => ({
            song,
            visible: song.youtube_video_id
                ? await thumbnailExists(song.youtube_video_id)
                : true,
        }))
    );
    const visibleSongs = checked.filter((c) => c.visible).map((c) => c.song);

    if (visibleSongs.length === 0) {
        return <p className="text-ink/70">まだ曲が登録されていません。</p>;
    }

    return (
        <ul className="space-y-3">
            {visibleSongs.map((song) => (
                <li key={song.id}>
                    <Link
                        href={`/music/${song.id}`}
                        className="flex items-center gap-4 rounded-lg bg-white p-3 shadow-xs transition hover:shadow-md"
                    >
                        {song.youtube_video_id ? (
                            // eslint-disable-next-line @next/next/no-img-element
                            <img
                                src={thumbnailUrl(song.youtube_video_id)}
                                alt=""
                                loading="lazy"
                                className="aspect-video w-32 shrink-0 rounded object-cover sm:w-44"
                            />
                        ) : (
                            <div className="aspect-video w-32 shrink-0 rounded bg-mint sm:w-44" />
                        )}
                        <div className="min-w-0">
                            <p className="font-medium text-mint-ink">{song.title}</p>
                            {song.tags.length > 0 && (
                                <div className="mt-2 flex flex-wrap gap-2">
                                    {song.tags.map((tag: { name: string }) => (
                                        <span
                                            key={tag.name}
                                            className="rounded-full bg-mint px-2 py-0.5 text-xs text-ink"
                                        >
                                            {tag.name}
                                        </span>
                                    ))}
                                </div>
                            )}
                        </div>
                    </Link>
                </li>
            ))}
        </ul>
    );
}

async function StreamSongsLink() {
    const { rows } = await getStreamSongRows();

    return (
        <div>
            <p className="text-ink/70">
                配信で歌ったカラオケ・アカペラ・鼻歌を、曲名やリリース年などの表でまとめています。
                {rows.length > 0 && `（全${rows.length}件）`}
            </p>
            <Link
                href="/music/stream-songs"
                className="mt-4 inline-block rounded-full bg-mint px-5 py-2 text-sm font-medium hover:opacity-80"
            >
                一覧を見る →
            </Link>
        </div>
    );
}

export default function SongsPage() {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <h1 className="sr-only">まんぷくぽぽのうた</h1>
            <section>
                <SectionHeading en="Stream Songs" ja="配信で歌った歌" />
                <Suspense fallback={<p>読み込み中…</p>}>
                    <StreamSongsLink />
                </Suspense>
            </section>
            <SectionHeading en="Music" ja="まんぷくぽぽのうた" />
            <Suspense fallback={<p>読み込み中…</p>}>
                <SongList />
            </Suspense>


        </main>
    );
}