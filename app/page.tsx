import { Suspense } from "react";
import Link from "next/link";
import { supabase } from "@/lib/supabase";

async function LatestSongs() {
  const { data: songs, error } = await supabase
    .from("songs")
    .select("id, title, published_at")
    .order("published_at", { ascending: false, nullsFirst: false })
    .limit(3);

  if (error) {
    return <p>エラー: {error.message}</p>;
  }

  if (!songs || songs.length === 0) {
    return <p>まだ曲が登録されていません。</p>;
  }

  return (
    <ul className="space-y-2">
      {songs.map((song) => (
        <li key={song.id}>
          <Link
            href={`/songs/${song.id}`}
            className="text-blue-600 hover:underline"
          >
            {song.title}
          </Link>
          {song.published_at && (
            <span className="ml-2 text-sm text-gray-500">
              {new Date(song.published_at).toLocaleDateString("ja-JP", {
                timeZone: "Asia/Tokyo",
              })}
            </span>
          )}
        </li>
      ))}
    </ul>
  );
}

async function LatestEvents() {
  const { data: events, error } = await supabase
    .from("timeline_events")
    .select("id, event_date, title")
    .order("event_date", { ascending: false })
    .limit(3);

  if (error) {
    return <p>エラー: {error.message}</p>;
  }

  if (!events || events.length === 0) {
    return <p>まだ年表が登録されていません。</p>;
  }

  return (
    <ul className="space-y-2">
      {events.map((event) => (
        <li key={event.id}>
          <span className="mr-2 text-sm text-gray-500">
            {event.event_date.replaceAll("-", "/")}
          </span>
          {event.title}
        </li>
      ))}
    </ul>
  );
}

export default function Home() {
  return (
    <main className="mx-auto max-w-3xl space-y-10 p-8">
      <section>
        <h1 className="text-3xl font-bold">まんぷくぽぽ ファンサイト</h1>
        <p className="mt-2 text-gray-600">
          まんぷくぽぽさんの歌ってみたや活動の記録をまとめた、非公式のファンサイトです。
        </p>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">新着の歌ってみた</h2>
        <Suspense fallback={<p>読み込み中…</p>}>
          <LatestSongs />
        </Suspense>
        <Link
          href="/songs"
          className="mt-3 inline-block text-sm text-blue-600 hover:underline"
        >
          一覧をすべて見る →
        </Link>
      </section>

      <section>
        <h2 className="mb-3 text-xl font-bold">最近の活動</h2>
        <Suspense fallback={<p>読み込み中…</p>}>
          <LatestEvents />
        </Suspense>
        <Link
          href="/timeline"
          className="mt-3 inline-block text-sm text-blue-600 hover:underline"
        >
          年表をすべて見る →
        </Link>
      </section>
    </main>
  );
}