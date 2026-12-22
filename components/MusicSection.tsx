import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SectionHeading from "./SectionHeading";
import { cacheLife, cacheTag } from "next/cache";

// おすすめするオリジナル曲の ID（いまは「おすそわけ」）
const FEATURED_SONG_ID = 9;

async function MusicContent() {
    "use cache";
    cacheLife("minutes");
    cacheTag("songs");

    const { data: song, error } = await supabase
        .from("songs")
        .select("id, title, youtube_video_id, published_at, original_artist, description")
        .eq("id", FEATURED_SONG_ID)
        .maybeSingle();

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!song) {
        return <p>曲がまだ登録されていません。</p>;
    }

    const year = song.published_at
        ? new Date(song.published_at).toLocaleDateString("en-US", {
            timeZone: "Asia/Tokyo",
            year: "numeric",
        })
        : null;

    return (
        <div className="space-y-6">
            <div className="grid items-center gap-8 md:grid-cols-2">
                <Link href={`/music/${song.id}`} className="block md:order-2">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                        src={`https://i.ytimg.com/vi/${song.youtube_video_id}/maxresdefault.jpg`}
                        alt={`${song.title} のサムネイル`}
                        width={1280}
                        height={720}
                        className="w-full rounded-lg shadow-md"
                    />
                </Link>

                <div className="text-center">
                    <h3 className="text-3xl font-light">{song.title}</h3>
                    {year && <p className="mt-1 text-sm">{year}</p>}
                    {song.original_artist && (
                        <p className="mt-1 text-sm">作詞・作曲 {song.original_artist}</p>
                    )}
                    {song.description && (
                        <p className="mt-6 line-clamp-5 whitespace-pre-wrap text-sm leading-relaxed">
                            {song.description}
                        </p>
                    )}
                </div>
            </div>

            <p className="text-right text-sm">
                <Link href="/music" className="text-mint-ink hover:underline">
                    その他歌ってみた動画を見る <span aria-hidden="true">▶</span>
                </Link>
            </p>
        </div>
    );
}

export default function MusicSection() {
    return (
        <section>
            <SectionHeading en="Music" ja="まんぷくぽぽのうた" />
            <Suspense fallback={<p>読み込み中…</p>}>
                <MusicContent />
            </Suspense>
        </section>
    );
}