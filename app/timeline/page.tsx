import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

async function Timeline() {
    const { data: events, error } = await supabase
        .from("timeline_events")
        .select(
            "id, event_date, title, description, source_url, songs(id, title), timeline_event_types(name)"
        )
        .order("event_date");

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!events || events.length === 0) {
        return <p>まだ年表が登録されていません。</p>;
    }

    return (
        <ol className="border-l-2 border-gray-300 pl-6">
            {events.map((event) => (
                <li key={event.id} className="relative mb-8">
                    <span className="absolute -left-[31px] top-1.5 h-3 w-3 rounded-full bg-gray-500" />
                    <div className="flex items-center gap-2 text-sm text-gray-500">
                        <span>{event.event_date.replaceAll("-", "/")}</span>
                        {event.timeline_event_types && (
                            <span className="rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-700">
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
                            className="mt-1 inline-block text-sm text-blue-600 hover:underline"
                        >
                            🎵 {event.songs.title}
                        </Link>
                    )}
                    {event.source_url && (
                        <a
                            href={event.source_url}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="mt-1 ml-3 inline-block text-sm text-gray-500 hover:underline"
                        >
                            出典
                        </a>
                    )}
                </li>
            ))}
        </ol>
    );
}

export default function TimelinePage() {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <h1 className="mb-6 text-2xl font-bold">活動年表</h1>
            <Suspense fallback={<p>読み込み中…</p>}>
                <Timeline />
            </Suspense>
        </main>
    );
}