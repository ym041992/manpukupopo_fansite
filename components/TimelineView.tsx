"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { TYPE_ICONS } from "@/lib/timeline-type-icons";

export type TimelineEvent = {
    id: number;
    event_date: string;
    title: string;
    description: string | null;
    source_url: string | null;
    songs: { id: number; title: string } | null;
    timeline_event_types: { name: string } | null;
};

// 全角・半角、大文字・小文字、カタカナ・ひらがなの違いをそろえる
function normalize(text: string) {
    return text
        .normalize("NFKC")
        .toLowerCase()
        .replace(/[\u30a1-\u30f6]/g, (ch) =>
            String.fromCharCode(ch.charCodeAt(0) - 0x60)
        );
}

export default function TimelineView({
    events,
    typeNames,
}: {
    events: TimelineEvent[];
    typeNames: string[];
}) {
    const [selectedType, setSelectedType] = useState<string | null>(null);
    const [inputValue, setInputValue] = useState(""); // 入力欄に見えている文字
    const [query, setQuery] = useState(""); // 絞り込みに使う文字（変換の確定後に更新）

    // 検索用の文字列を、最初に1回だけ作っておく
    const searchable = useMemo(
        () =>
            events.map((event) => ({
                event,
                text: normalize(
                    [event.title, event.description ?? "", event.songs?.title ?? ""].join(" ")
                ),
            })),
        [events]
    );

    const filtered = useMemo(() => {
        const words = normalize(query).split(/\s+/).filter(Boolean);
        return searchable
            .filter(({ event, text }) => {
                if (
                    selectedType &&
                    event.timeline_event_types?.name !== selectedType
                ) {
                    return false;
                }
                return words.every((word) => text.includes(word));
            })
            .map(({ event }) => event);
    }, [searchable, selectedType, query]);

    // 日付順に並んでいるので、同じ年が続くあいだ同じグループに入れる
    const groups: { year: string; items: TimelineEvent[] }[] = [];
    for (const event of filtered) {
        const year = event.event_date.slice(0, 4);
        const last = groups[groups.length - 1];
        if (last && last.year === year) {
            last.items.push(event);
        } else {
            groups.push({ year, items: [event] });
        }
    }

    const isFiltering = selectedType !== null || query.trim() !== "";

    function resetFilters() {
        setSelectedType(null);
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
                    placeholder="出来事を検索（例：池袋）"
                    aria-label="出来事を検索"
                    autoComplete="off"
                    className="w-full rounded-full border border-mint-deep bg-white px-4 py-2 text-sm"
                />

                <div className="flex flex-wrap gap-2" role="group" aria-label="種別で絞り込み">
                    <button
                        type="button"
                        aria-pressed={selectedType === null}
                        onClick={() => setSelectedType(null)}
                        className={`${chipBase} ${selectedType === null ? chipOn : chipOff}`}
                    >
                        すべて
                    </button>
                    {typeNames.map((name) => (
                        <button
                            key={name}
                            type="button"
                            aria-pressed={selectedType === name}
                            onClick={() =>
                                setSelectedType(selectedType === name ? null : name)
                            }
                            className={`${chipBase} ${selectedType === name ? chipOn : chipOff}`}
                        >
                            {TYPE_ICONS[name] && (
                                <FontAwesomeIcon icon={TYPE_ICONS[name]} />
                            )}
                            {name}
                        </button>
                    ))}
                </div>

                <p className="text-sm text-ink/70" aria-live="polite">
                    {isFiltering
                        ? `${filtered.length}件が見つかりました`
                        : `全${events.length}件`}
                </p>
            </div>

            {filtered.length === 0 ? (
                <div className="mt-8 rounded-lg bg-white p-6 text-center shadow-xs">
                    <p className="text-ink/70">該当する出来事がありません。</p>
                    <button
                        type="button"
                        onClick={resetFilters}
                        className="mt-3 rounded-full bg-mint px-4 py-1.5 text-sm font-medium hover:opacity-80"
                    >
                        絞り込みを解除する
                    </button>
                </div>
            ) : (
                <div className="mt-8 space-y-10">
                    {groups.map((group) => (
                        <section key={group.year}>
                            <h2 className="mb-4 text-2xl font-light">{group.year}</h2>
                            <ol className="border-l-2 border-mint pl-6">
                                {group.items.map((event) => (
                                    <li key={event.id} className="relative mb-8 last:mb-0">
                                        <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-mint-deep" />
                                        <div className="flex items-center gap-2 text-sm text-ink/70">
                                            <span>{event.event_date.replaceAll("-", "/")}</span>
                                            {event.timeline_event_types && (
                                                <span className="inline-flex items-center gap-1 rounded-full bg-mint px-2 py-0.5 text-xs text-ink">
                                                    {TYPE_ICONS[event.timeline_event_types.name] && (
                                                        <FontAwesomeIcon
                                                            icon={TYPE_ICONS[event.timeline_event_types.name]}
                                                        />
                                                    )}
                                                    {event.timeline_event_types.name}
                                                </span>
                                            )}
                                        </div>
                                        <div className="font-medium">{event.title}</div>
                                        {event.description && (
                                            <p className="mt-1 text-sm">{event.description}</p>
                                        )}
                                        {event.songs && (
                                            <Link
                                                href={`/songs/${event.songs.id}`}
                                                className="mt-1 inline-block text-sm text-mint-ink hover:underline"
                                            >
                                                🎵 {event.songs.title}
                                            </Link>
                                        )}
                                        {event.source_url && (
                                            <a
                                                href={event.source_url}
                                                target="_blank"
                                                rel="noopener noreferrer"
                                                className="mt-1 ml-3 inline-block text-sm text-ink/70 hover:underline"
                                            >
                                                出典
                                            </a>
                                        )}
                                    </li>
                                ))}
                            </ol>
                        </section>
                    ))}
                </div>
            )}
        </div>
    );
}