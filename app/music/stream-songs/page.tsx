import { Suspense } from "react";
import Link from "next/link";
import SectionHeading from "@/components/SectionHeading";
import StreamSongsTable from "@/components/StreamSongsTable";
import { getStreamSongRows } from "@/lib/stream-songs";

async function StreamSongs() {
    const { rows, error } = await getStreamSongRows();

    if (error) {
        return <p>エラー: {error}</p>;
    }

    if (rows.length === 0) {
        return <p className="text-ink/70">まだ登録されていません。</p>;
    }

    return <StreamSongsTable rows={rows} />;
}

export default function StreamSongsPage() {
    const backLink = (
        <Link href="/music" className="text-sm text-mint-ink hover:underline">
            ← まんぷくぽぽのうたに戻る
        </Link>
    );

    return (
        <main className="mx-auto w-full max-w-[96rem] p-8">
            <div className="mb-6">{backLink}</div>
            <h1 className="sr-only">配信で歌った歌</h1>
            <SectionHeading en="Stream Songs" ja="配信で歌った歌" />
            <Suspense fallback={<p>読み込み中…</p>}>
                <StreamSongs />
            </Suspense>
            <div className="mt-10">{backLink}</div>
        </main>
    );
}