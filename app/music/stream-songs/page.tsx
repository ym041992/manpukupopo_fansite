import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SectionHeading from "@/components/SectionHeading";
import StreamSongsTable, { type StreamSongRow } from "@/components/StreamSongsTable";

async function StreamSongs() {
    const { data, error } = await supabase
        .from("stream_songs")
        .select(
            "id, song_title, artist, release_year, kind, start_seconds, video_id, streams(title, streamed_on, is_members_only)"
        );

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    const rows: StreamSongRow[] = (data ?? []).flatMap((row) => {
        const stream = row.streams;
        if (!stream) return [];
        return [
            {
                id: row.id,
                song_title: row.song_title,
                artist: row.artist,
                release_year: row.release_year,
                kind: row.kind,
                start_seconds: row.start_seconds ?? 0,
                video_id: row.video_id,
                stream_title: stream.title,
                streamed_on: stream.streamed_on,
                is_members_only: stream.is_members_only,
            },
        ];
    });

    // 配信日の新しい順（日付なしは最後）、同じ配信の中は時間順
    rows.sort((a, b) => {
        if (a.streamed_on !== b.streamed_on) {
            if (!a.streamed_on) return 1;
            if (!b.streamed_on) return -1;
            return a.streamed_on < b.streamed_on ? 1 : -1;
        }
        if (a.video_id !== b.video_id) return a.video_id.localeCompare(b.video_id);
        return a.start_seconds - b.start_seconds;
    });

    if (rows.length === 0) {
        return <p className="text-ink/70">まだ登録されていません。</p>;
    }

    return <StreamSongsTable rows={rows} />;
}

export default function StreamSongsPage() {
    const backLink = (
        <Link href="/music" className="text-sm text-mint-ink hover:underline">
            ← まんぷくぽぽのうたに戻る
        </Link>
    );

    return (
        <main className="mx-auto w-full max-w-[96rem] p-8">
            <div className="mb-6">{backLink}</div>
            <h1 className="sr-only">配信で歌った歌</h1>
            <SectionHeading en="Stream Songs" ja="配信で歌った歌" />
            <Suspense fallback={<p>読み込み中…</p>}>
                <StreamSongs />
            </Suspense>
            <div className="mt-10">{backLink}</div>
        </main>
    );
}