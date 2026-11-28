import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

async function Timeline() {
  const { data: events, error } = await supabase
    .from("timeline_events")
    .select("id, event_date, title, description, songs(id, title)")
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
          <div className="text-sm text-gray-500">
            {event.event_date.replaceAll("-", "/")}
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