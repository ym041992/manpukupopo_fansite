import { Suspense } from "react";
import { supabase } from "@/lib/supabase";
import SectionHeading from "@/components/SectionHeading";
import TimelineView from "@/components/TimelineView";
import { cacheLife, cacheTag } from "next/cache";

async function Timeline() {
    "use cache";
    cacheLife("minutes");
    cacheTag("timeline");

    const [eventsResult, typesResult] = await Promise.all([
        supabase
            .from("timeline_events")
            .select(
                "id, event_date, title, description, source_url, songs(id, title), timeline_event_types(name)"
            )
            .order("event_date"),
        supabase.from("timeline_event_types").select("id, name").order("id"),
    ]);

    const { data: events, error } = eventsResult;

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!events || events.length === 0) {
        return <p>まだ年表が登録されていません。</p>;
    }

    const typeNames = (typesResult.data ?? []).map((t) => t.name);

    return <TimelineView events={events} typeNames={typeNames} />;
}

export default function TimelinePage() {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <h1 className="sr-only">まんぷくぽぽの歴史</h1>
            <SectionHeading en="History" ja="まんぷくぽぽの歴史" />
            <Suspense fallback={<p>読み込み中…</p>}>
                <Timeline />
            </Suspense>
        </main>
    );
}