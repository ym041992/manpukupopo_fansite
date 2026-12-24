"use client";

import { useMemo, useState } from "react";
import { formatTimestamp, youtubeUrl } from "@/lib/youtube";

export type StreamSongRow = {
    id: number;
    song_title: string;
    artist: string | null;
    release_year: number | null;
    kind: string | null;
    score: number | null;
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

// 点数は、小数点以下3桁で表示する（なければ「—」）
function formatScore(score: number | null) {
    return score === null ? "—" : score.toFixed(3);
}

export default function StreamSongsTable({ rows }: { rows: StreamSongRow[] }) {
    const [selectedKind, setSelectedKind] = useState<string | null>(null);
    const [selectedDecade, setSelectedDecade] = useState<number | "unknown" | null>(null);
    const [inputValue, setInputValue] = useState(""); // 入力欄に見えている文字
    const [query, setQuery] = useState(""); // 絞り込みに使う文字（変換の確定後に更新）

    // 年代ごとの歌った回数（絞り込みの前の、全件で数える）
    const decadeRows = useMemo(() => {
        const counts = new Map<number, number>();
        let unknown = 0;
        for (const row of rows) {
            if (row.release_year === null) {
                unknown++;
                continue;
            }
            const decade = Math.floor(row.release_year / 10) * 10;
            counts.set(decade, (counts.get(decade) ?? 0) + 1);
        }
        const items: { key: number | "unknown"; label: string; count: number }[] = [
            ...[...counts.entries()]
                .sort((a, b) => a[0] - b[0])
                .map(([decade, count]) => ({
                    key: decade,
                    label: `${decade}年代`,
                    count,
                })),
        ];
        if (unknown > 0) {
            items.push({ key: "unknown", label: "不明", count: unknown });
        }
        return items;
    }, [rows]);

    const maxDecadeCount = Math.max(1, ...decadeRows.map((item) => item.count));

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
                if (selectedDecade === "unknown") {
                    if (row.release_year !== null) return false;
                } else if (selectedDecade !== null) {
                    if (
                        row.release_year === null ||
                        row.release_year < selectedDecade ||
                        row.release_year > selectedDecade + 9
                    ) {
                        return false;
                    }
                }
                return words.every((word) => text.includes(word));
            })
            .map(({ row }) => row);
    }, [searchable, selectedKind, selectedDecade, query]);

    // 採点のまとめ（絞り込み後の歌で計算。点数のない行は数えない）
    const scoreSummary = useMemo(() => {
        const scored = filtered.filter((row) => row.score !== null);
        if (scored.length === 0) return null;
        const total = scored.reduce((sum, row) => sum + (row.score ?? 0), 0);
        const best = scored.reduce((a, b) =>
            (b.score ?? 0) > (a.score ?? 0) ? b : a
        );
        return { count: scored.length, average: total / scored.length, best };
    }, [filtered]);

    const isFiltering =
        selectedKind !== null || selectedDecade !== null || query.trim() !== "";

    function resetFilters() {
        setSelectedKind(null);
        setSelectedDecade(null);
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

                {decadeRows.length > 0 && (
                    <div>
                        <p id="decade-heading" className="mb-2 text-sm font-medium">
                            リリース年代別の歌った回数（押すと絞り込めます）
                        </p>
                        <ul className="space-y-1" aria-labelledby="decade-heading">
                            {decadeRows.map((item) => {
                                const on = selectedDecade === item.key;
                                const percent = Math.round((item.count / rows.length) * 100);
                                return (
                                    <li key={item.key}>
                                        <button
                                            type="button"
                                            aria-pressed={on}
                                            onClick={() => setSelectedDecade(on ? null : item.key)}
                                            className="flex w-full items-center gap-3 rounded px-1 py-0.5 text-left text-sm hover:bg-mint/40"
                                        >
                                            <span className="w-20 shrink-0 tabular-nums">
                                                {item.label}
                                            </span>
                                            <span
                                                className="h-4 flex-1 rounded-full bg-mint/40"
                                                aria-hidden="true"
                                            >
                                                <span
                                                    className={`block h-full rounded-full ${on ? "bg-mint-ink" : "bg-mint-deep"}`}
                                                    style={{
                                                        width: `${Math.max(3, (item.count / maxDecadeCount) * 100)}%`,
                                                    }}
                                                />
                                            </span>
                                            <span className="w-28 shrink-0 text-right tabular-nums text-ink/70">
                                                {item.count}回（{percent}%）
                                            </span>
                                        </button>
                                    </li>
                                );
                            })}
                        </ul>
                    </div>
                )}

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
                {scoreSummary && (
                    <dl className="flex flex-wrap gap-x-6 gap-y-1 rounded-lg bg-white px-4 py-3 text-sm shadow-xs">
                        <div>
                            <dt className="inline text-ink/70">採点回数 </dt>
                            <dd className="inline tabular-nums">{scoreSummary.count}回</dd>
                        </div>
                        <div>
                            <dt className="inline text-ink/70">平均点 </dt>
                            <dd className="inline font-medium tabular-nums">
                                {scoreSummary.average.toFixed(3)}点
                            </dd>
                        </div>
                        <div>
                            <dt className="inline text-ink/70">最高点 </dt>
                            <dd className="inline">
                                <span className="font-medium tabular-nums">
                                    {formatScore(scoreSummary.best.score)}点
                                </span>
                                <span className="text-ink/70">
                                    （{scoreSummary.best.song_title}
                                    {scoreSummary.best.streamed_on &&
                                        `・${scoreSummary.best.streamed_on.replaceAll("-", "/")}`}
                                    ）
                                </span>
                            </dd>
                        </div>
                    </dl>
                )}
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
                                    <th scope="col" className="px-3 py-2 font-medium">点数</th>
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
                                        <td className="px-3 py-2 whitespace-nowrap">{row.kind ?? "—"}</td>
                                        <td className="px-3 py-2 text-right tabular-nums">
                                            {formatScore(row.score)}
                                        </td>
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
                                row.score !== null ? `${formatScore(row.score)}点` : null,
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