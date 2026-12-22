// 使い方: node scripts/fetch-streams.mjs <動画のURLかID> ...
// 結果の SQL を、Supabase の SQL Editor に貼って実行する

const API_KEY = process.env.YOUTUBE_API_KEY;
if (!API_KEY) {
    console.error("環境変数 YOUTUBE_API_KEY が設定されていません。");
    process.exit(1);
}

function extractId(input) {
    const m = input.match(/(?:v=|youtu\.be\/|\/live\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(input) ? input : null;
}

const ids = [];
for (const arg of process.argv.slice(2)) {
    const id = extractId(arg);
    if (!id) {
        console.error(`-- 動画IDを読み取れませんでした: ${arg}`);
    } else if (!ids.includes(id)) {
        ids.push(id);
    }
}
if (ids.length === 0) {
    console.error("動画のURLかIDを渡してください。");
    process.exit(1);
}

// 配信の開始時刻（なければ公開日時）から、日本時間の日付を作る
function toJstDate(timestamp) {
    const jst = new Date(new Date(timestamp).getTime() + 9 * 60 * 60 * 1000);
    return jst.toISOString().slice(0, 10);
}

const items = [];
for (let i = 0; i < ids.length; i += 50) {
    const batch = ids.slice(i, i + 50);
    const url =
        "https://www.googleapis.com/youtube/v3/videos" +
        `?part=snippet,liveStreamingDetails&id=${batch.join(",")}&key=${API_KEY}`;
    const res = await fetch(url);
    if (!res.ok) {
        console.error(`APIエラー: ${res.status} ${await res.text()}`);
        process.exit(1);
    }
    const json = await res.json();
    items.push(...(json.items ?? []));
}

const found = new Set(items.map((item) => item.id));
for (const id of ids) {
    if (!found.has(id)) {
        console.error(`-- 取得できませんでした（非公開・削除・メンバー限定など）: ${id}`);
    }
}

if (items.length === 0) {
    process.exit(1);
}

const escape = (text) => text.replaceAll("'", "''");
const values = items.map((item) => {
    const startedAt =
        item.liveStreamingDetails?.actualStartTime ?? item.snippet.publishedAt;
    return `('${item.id}', '${escape(item.snippet.title)}', '${toJstDate(startedAt)}')`;
});

console.log(
    "insert into public.streams (video_id, title, streamed_on) values\n" +
    values.join(",\n") +
    "\non conflict (video_id) do nothing;"
);