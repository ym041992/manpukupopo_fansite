import { supabase } from "@/lib/supabase";
import { thumbnailExists } from "@/lib/youtube-thumbnail";
import type { StreamSongRow } from "@/components/StreamSongsTable";

// 公開する「配信で歌った歌」の一覧を返す
// - 削除・非公開と確定した配信の歌は除く（メンバーシップ限定の配信は確認できないので対象外）
// - 配信日の新しい順（日付なしは最後）、同じ配信の中は時間順
export async function getStreamSongRows(): Promise<{
    rows: StreamSongRow[];
    error: string | null;
}> {
    const { data, error } = await supabase
        .from("stream_songs")
        .select(
            "id, song_title, artist, release_year, kind, start_seconds, video_id, streams(title, streamed_on, is_members_only)"
        );

    if (error) {
        return { rows: [], error: error.message };
    }

    let rows: StreamSongRow[] = (data ?? []).flatMap((row) => {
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

    // 配信ごとに1回だけ、動画が見られる状態か確認する
    const videoIds = [
        ...new Set(rows.filter((r) => !r.is_members_only).map((r) => r.video_id)),
    ];
    const checks = await Promise.all(
        videoIds.map(async (id) => [id, await thumbnailExists(id)] as const)
    );
    const unavailable = new Set(
        checks.filter(([, available]) => !available).map(([id]) => id)
    );
    rows = rows.filter((r) => !unavailable.has(r.video_id));

    rows.sort((a, b) => {
        if (a.streamed_on !== b.streamed_on) {
            if (!a.streamed_on) return 1;
            if (!b.streamed_on) return -1;
            return a.streamed_on < b.streamed_on ? 1 : -1;
        }
        if (a.video_id !== b.video_id) return a.video_id.localeCompare(b.video_id);
        return a.start_seconds - b.start_seconds;
    });

    return { rows, error: null };
}