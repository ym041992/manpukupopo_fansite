import { Suspense } from "react";
import Link from "next/link";
import { notFound } from "next/navigation";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faYoutube } from "@fortawesome/free-brands-svg-icons";
import { supabase } from "@/lib/supabase";
import { thumbnailExists } from "@/lib/youtube-thumbnail";
import { cacheLife, cacheTag } from "next/cache";

function BackToList() {
    return (
        <Link
            href="/music"
            className="text-mint-ink items-center px-4 py-1.5 text-sm font-medium hover:opacity-80"
        >
            ← 一覧に戻る
        </Link>
    );
}

// 公開されている曲の一覧（前後の曲を決めるのに使う。削除・非公開は除く）
async function getVisibleSongs() {
    "use cache";
    cacheLife("minutes");
    cacheTag("songs");

    const { data, error } = await supabase
        .from("songs")
        .select("id, title, youtube_video_id")
        .order("id");

    if (error) {
        throw new Error(error.message);
    }

    const checked = await Promise.all(
        (data ?? []).map(async (s) => ({
            song: s,
            visible: s.youtube_video_id
                ? await thumbnailExists(s.youtube_video_id)
                : true,
        }))
    );
    return checked.filter((c) => c.visible).map((c) => c.song);
}

// 1曲分の情報
async function getSong(songId: number) {
    "use cache";
    cacheLife("minutes");
    cacheTag("songs");

    const { data, error } = await supabase
        .from("songs")
        .select(
            "id, title, youtube_video_id, published_at, original_title, original_artist, description, tags(name)"
        )
        .eq("id", songId)
        .maybeSingle();

    if (error) {
        throw new Error(error.message);
    }
    return data;
}

async function SongDetail({ params }: { params: Promise<{ id: string }> }) {
    const { id } = await params;

    const songId = Number(id);
    if (!Number.isInteger(songId)) {
        notFound();
    }

    const [song, visibleSongs] =
        (await Promise.all([getSong(songId), getVisibleSongs()]).catch(
            () => null
        )) ?? [null, []];

    if (!song) {
        notFound();
    }

    const isPublic = visibleSongs.some((s) => s.id === song.id);
    const prevSong = [...visibleSongs].reverse().find((s) => s.id < song.id) ?? null;
    const nextSong = visibleSongs.find((s) => s.id > song.id) ?? null;

    const infoRows: { label: string; value: string }[] = [];
    if (song.published_at) {
        infoRows.push({
            label: "公開日",
            value: new Date(song.published_at).toLocaleDateString("ja-JP", {
                timeZone: "Asia/Tokyo",
            }),
        });
    }
    if (song.original_title) {
        infoRows.push({ label: "原曲", value: song.original_title });
    }
    if (song.original_artist) {
        infoRows.push({ label: "原曲の作者", value: song.original_artist });
    }

    return (
        <>
            <div className="mt-6">
                <p className="text-xs tracking-widest text-ink/70">Music</p>
                <h1 className="text-3xl font-light">{song.title}</h1>
            </div>

            {isPublic ? (
                <>
                    {song.tags.length > 0 && (
                        <div className="mt-3 flex flex-wrap gap-2">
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

                    {song.youtube_video_id && (
                        <>
                            <div className="mt-6 aspect-video overflow-hidden rounded-lg shadow-xs">
                                <iframe
                                    className="h-full w-full"
                                    src={`https://www.youtube.com/embed/${song.youtube_video_id}`}
                                    title={song.title}
                                    allowFullScreen
                                />
                            </div>

                            <p className="mt-4">
                                <a
                                    href={`https://www.youtube.com/watch?v=${song.youtube_video_id}`}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="inline-flex items-center gap-2 rounded-full bg-mint px-4 py-1.5 text-sm font-medium hover:opacity-80"
                                >
                                    <FontAwesomeIcon icon={faYoutube} />
                                    YouTubeで見る
                                </a>
                            </p>
                        </>
                    )}

                    {infoRows.length > 0 && (
                        <dl className="mt-6 grid grid-cols-[auto_1fr] gap-x-6 gap-y-2 rounded-lg bg-white p-4 text-sm shadow-xs">
                            {infoRows.map((row) => (
                                <div key={row.label} className="contents">
                                    <dt className="text-ink/70">{row.label}</dt>
                                    <dd>{row.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}

                    {song.description && (
                        <p className="mt-6 whitespace-pre-wrap leading-relaxed">
                            {song.description}
                        </p>
                    )}
                </>
            ) : (
                <p className="mt-6 rounded-lg bg-white p-6 text-ink/70 shadow-xs">
                    この動画は現在公開されていません。
                </p>
            )}

            {/* 前後の曲 */}
            <div className="mt-10 grid grid-cols-2 gap-3">
                {prevSong ? (
                    <Link
                        href={`/music/${prevSong.id}`}
                        className="rounded-lg bg-white p-3 shadow-xs transition hover:shadow-md"
                    >
                        <span className="block text-xs text-ink/70">← 前の曲</span>
                        <span className="mt-1 line-clamp-2 block text-sm font-medium text-mint-ink">
                            {prevSong.title}
                        </span>
                    </Link>
                ) : (
                    <div />
                )}
                {nextSong ? (
                    <Link
                        href={`/music/${nextSong.id}`}
                        className="col-start-2 rounded-lg bg-white p-3 text-right shadow-xs transition hover:shadow-md"
                    >
                        <span className="block text-xs text-ink/70">次の曲 →</span>
                        <span className="mt-1 line-clamp-2 block text-sm font-medium text-mint-ink">
                            {nextSong.title}
                        </span>
                    </Link>
                ) : null}
            </div>

            <div className="mt-8">
                <BackToList />
            </div>
        </>
    );
}

export default function SongDetailPage({
    params,
}: {
    params: Promise<{ id: string }>;
}) {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <BackToList />
            <Suspense fallback={<p className="mt-4">読み込み中…</p>}>
                <SongDetail params={params} />
            </Suspense>
        </main>
    );
}