import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";
import SectionHeading from "./SectionHeading";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faYoutube, faXTwitter } from "@fortawesome/free-brands-svg-icons";
import { faTowerBroadcast, faMusic, faCircle } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

// 種別ごとのアイコン（種別の名前と一致させる）
const TYPE_ICONS: Record<string, IconDefinition> = {
    動画: faYoutube,
    配信: faTowerBroadcast,
    音楽: faMusic,
    ツイート: faXTwitter,
};

async function HistoryContent() {
    const { data: events, error } = await supabase
        .from("timeline_events")
        .select(
            "id, event_date, title, source_url, songs(id, title), timeline_event_types(name)"
        )
        .order("event_date");

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!events || events.length === 0) {
        return <p>まだ年表が登録されていません。</p>;
    }

    // 日付順に並んでいるので、同じ年が続くあいだ同じグループに入れる
    const groups: { year: string; items: typeof events }[] = [];
    for (const event of events) {
        const year = event.event_date.slice(0, 4);
        const last = groups[groups.length - 1];
        if (last && last.year === year) {
            last.items.push(event);
        } else {
            groups.push({ year, items: [event] });
        }
    }

    return (
        <div className="space-y-2">
            {groups.map((group, i) => (
                <details key={group.year} open={i === 0} className="group">
                    <summary className="flex cursor-pointer list-none items-center justify-center gap-2 py-2 text-2xl font-light [&::-webkit-details-marker]:hidden">
                        {group.year}
                        <span
                            aria-hidden="true"
                            className="text-base transition-transform group-open:rotate-180"
                        >
                            ⌄
                        </span>
                    </summary>

                    <ul className="mx-auto max-w-xl space-y-4 pb-6 pt-2">
                        {group.items.map((event) => {
                            const typeName = event.timeline_event_types?.name;
                            return (
                                <li
                                    key={event.id}
                                    className="rounded-md bg-white p-4 shadow-xs transition hover:shadow-sm"
                                >
                                    <p className="text-xs text-ink/70">
                                        {event.event_date.replaceAll("-", "/")}
                                    </p>
                                    <p className="mt-1 flex items-start gap-2 text-sm">
                                        {typeName && (
                                            <>
                                                <FontAwesomeIcon
                                                    icon={TYPE_ICONS[typeName] ?? faCircle}
                                                    fixedWidth
                                                    className="mt-0.5 shrink-0 text-mint-ink"
                                                />
                                                <span className="sr-only">{typeName}：</span>
                                            </>
                                        )}
                                        <span>{event.title}</span>
                                    </p>
                                    {(event.songs || event.source_url) && (
                                        <p className="mt-2 flex gap-4 text-xs">
                                            {event.songs && (
                                                <Link
                                                    href={`/songs/${event.songs.id}`}
                                                    className="text-mint-ink hover:underline"
                                                >
                                                    曲のページ
                                                </Link>
                                            )}
                                            {event.source_url && (
                                                <a
                                                    href={event.source_url}
                                                    target="_blank"
                                                    rel="noopener noreferrer"
                                                    className="text-mint-ink hover:underline"
                                                >
                                                    出典 ↗
                                                </a>
                                            )}
                                        </p>
                                    )}
                                </li>
                            );
                        })}
                    </ul>
                </details>
            ))}

            <p className="text-right text-sm">
                <Link href="/timeline" className="text-mint-ink hover:underline">
                    年表をすべて見る <span aria-hidden="true">▶</span>
                </Link>
            </p>
        </div>
    );
}

export default function HistorySection() {
    return (
        <section>
            <SectionHeading en="History" ja="まんぷくぽぽの歴史" />
            <Suspense fallback={<p>読み込み中…</p>}>
                <HistoryContent />
            </Suspense>
        </section>
    );
}