"use client";

import { useMemo, useState } from "react";
import { formatTimestamp, youtubeUrl } from "@/lib/youtube";

export type StreamSongRow = {
    id: number;
    song_title: string;
    artist: string | null;
    release_year: number | null;
    kind: string | null;
    start_seconds: number;
    video_id: string;
    stream_title: string;
    streamed_on: string | null;
    is_members_only: boolean;
};

const KINDS = ["カラオケ", "アカペラ", "鼻歌"];

// 全角・半角、大文字・小文字、カタカナ・ひらがなの違いをそろえる
function normalize(text: string) {
    return text
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\u30a1-\u30f6]/g, (ch) =>
            String.fromCharCode(ch.charCodeAt(0) - 0x60)
        );
}

export default function StreamSongsTable({ rows }: { rows: StreamSongRow[] }) {
    const [selectedKind, setSelectedKind] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState(""); // 入力欄に見えている文字
    const [query, setQuery] = useState(""); // 絞り込みに使う文字（変換の確定後に更新）

    // 検索用の文字列を、最初に1回だけ作っておく
    const searchable = useMemo(
        () =>
            rows.map((row) => ({
                row,
                text: normalize(
                    [
                        row.song_title,
                        row.artist ?? "",
                        row.stream_title,
                        row.release_year ?? "",
                        row.kind ?? "",
                    ].join(" ")
                ),
            })),
        [rows]
    );

    const filtered = useMemo(() => {
        const words = normalize(query).split(/\s+/).filter(Boolean);
        return searchable
            .filter(({ row, text }) => {
                if (selectedKind && row.kind !== selectedKind) return false;
                return words.every((word) => text.includes(word));
            })
            .map(({ row }) => row);
    }, [searchable, selectedKind, query]);

    const isFiltering = selectedKind !== null || query.trim() !== "";

    function resetFilters() {
        setSelectedKind(null);
        setInputValue("");
        setQuery("");
    }

    const chipBase =
        "inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-sm font-medium transition";
    const chipOn = "bg-mint-ink text-white";
    const chipOff = "bg-mint hover:opacity-80";

    return (
        <div>
            <div className="space-y-4">
                <input
                    type="search"
                    value={inputValue}
                    onChange={(e) => {
                        setInputValue(e.target.value);
                        // 変換中は絞り込まない。確定した入力だけ反映する
                        if (!(e.nativeEvent as InputEvent).isComposing) {
                            setQuery(e.target.value);
                        }
                    }}
                    onCompositionEnd={(e) => setQuery(e.currentTarget.value)}
                    maxLength={50}
                    placeholder="曲名・アーティスト・配信名で検索"
                    aria-label="配信で歌った歌を検索"
                    autoComplete="off"
                    className="w-full rounded-full border border-mint-deep bg-white px-4 py-2 text-sm"
                />

                <div className="flex flex-wrap gap-2" role="group" aria-label="種別で絞り込み">
                    <button
                        type="button"
                        aria-pressed={selectedKind === null}
                        onClick={() => setSelectedKind(null)}
                        className={`${chipBase} ${selectedKind === null ? chipOn : chipOff}`}
                    >
                        すべて
                    </button>
                    {KINDS.map((kind) => (
                        <button
                            key={kind}
                            type="button"
                            aria-pressed={selectedKind === kind}
                            onClick={() =>
                                setSelectedKind(selectedKind === kind ? null : kind)
                            }
                            className={`${chipBase} ${selectedKind === kind ? chipOn : chipOff}`}
                        >
                            {kind}
                        </button>
                    ))}
                </div>

                <p className="text-sm text-ink/70" aria-live="polite">
                    {isFiltering
                        ? `${filtered.length}件が見つかりました`
                        : `全${rows.length}件`}
                </p>

                <p className="text-sm text-ink/70">
                    <span role="img" aria-label="メンバーシップ">
                        🥟
                    </span>
                    {" "}はメンバーシップ限定の配信です（加入者のみ視聴できます）。
                </p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-6 rounded-lg bg-white p-6 text-center shadow-xs">
                    <p className="text-ink/70">該当する歌がありません。</p>
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-3 rounded-full bg-mint px-4 py-1.5 text-sm font-medium hover:opacity-80"
                    >
                        絞り込みを解除する
                    </button>
                </div>
            ) : (
                <>
                    <div className="mt-6 hidden overflow-x-auto rounded-lg bg-white shadow-xs lg:block">
                        <table className="w-full min-w-[56rem] text-left text-sm">
                            <caption className="sr-only">配信で歌った歌の一覧</caption>
                            <thead className="bg-mint">
                                <tr>
                                    <th scope="col" className="px-3 py-2 font-medium">曲名</th>
                                    <th scope="col" className="px-3 py-2 font-medium">原曲アーティスト</th>
                                    <th scope="col" className="px-3 py-2 font-medium">リリース年</th>
                                    <th scope="col" className="px-3 py-2 font-medium">種別</th>
                                    <th scope="col" className="px-3 py-2 font-medium">配信</th>
                                    <th scope="col" className="px-3 py-2 font-medium">配信日</th>
                                    <th scope="col" className="px-3 py-2 font-medium">時刻</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-mint">
                                {filtered.map((row) => (
                                    <tr
                                        key={row.id}
                                        className="transition-colors hover:bg-mint/40 focus-within:bg-mint/40"
                                    >
                                        <th scope="row" className="px-3 py-2 font-medium">
                                            {row.song_title}
                                        </th>
                                        <td className="px-3 py-2">{row.artist ?? "—"}</td>
                                        <td className="px-3 py-2 tabular-nums">
                                            {row.release_year ?? "—"}
                                        </td>
                                        <td className="px-3 py-2">{row.kind ?? "—"}</td>
                                        <td className="px-3 py-2">
                                            {row.is_members_only && (
                                                <>
                                                    <span role="img" aria-label="メンバーシップ限定">
                                                        🥟
                                                    </span>{" "}
                                                </>
                                            )}
                                            {row.stream_title}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                                            {row.streamed_on
                                                ? row.streamed_on.replaceAll("-", "/")
                                                : "—"}
                                        </td>
                                        <td className="whitespace-nowrap px-3 py-2 tabular-nums">
                                            <a
                                                href={youtubeUrl(row.video_id, row.start_seconds)}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="text-mint-ink hover:underline"
                                            >
                                                ▶ {formatTimestamp(row.start_seconds)}
                                                <span className="sr-only">
                                                    （YouTubeのこの時間から再生。別タブで開きます）
                                                </span>
                                            </a>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                    {/* PC幅：表（ここは①で変更した <div> から </div> まで、そのまま） */}

                    {/* スマホ・タブレット幅：カード */}
                    <ul className="mt-6 space-y-3 lg:hidden">
                        {filtered.map((row) => {
                            const sub = [
                                row.artist,
                                row.release_year ? `${row.release_year}年` : null,
                            ]
                                .filter(Boolean)
                                .join(" ・ ");

                            return (
                                <li key={row.id} className="rounded-lg bg-white p-4 shadow-xs">
                                    <div className="flex items-start justify-between gap-2">
                                        <p className="font-medium">{row.song_title}</p>
                                        {row.kind && (
                                            <span className="shrink-0 rounded-full bg-mint px-2 py-0.5 text-xs">
                                                {row.kind}
                                            </span>
                                        )}
                                    </div>
                                    {sub && <p className="mt-1 text-sm text-ink/70">{sub}</p>}
                                    <p className="mt-2 text-sm">
                                        {row.is_members_only && (
                                            <>
                                                <span role="img" aria-label="メンバーシップ限定">
                                                    🥟
                                                </span>{" "}
                                            </>
                                        )}
                                        {row.stream_title}
                                    </p>
                                    <div className="mt-3 flex items-center justify-between gap-2">
                                        <span className="text-sm tabular-nums text-ink/70">
                                            {row.streamed_on
                                                ? row.streamed_on.replaceAll("-", "/")
                                                : ""}
                                        </span>
                                        <a
                                            href={youtubeUrl(row.video_id, row.start_seconds)}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className="inline-flex min-h-11 items-center rounded-full bg-mint px-4 text-sm font-medium tabular-nums hover:opacity-80"
                                        >
                                            ▶ {formatTimestamp(row.start_seconds)}
                                            <span className="sr-only">
                                                （YouTubeのこの時間から再生。別タブで開きます）
                                            </span>
                                        </a>
                                    </div>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
        </div>
    );
}