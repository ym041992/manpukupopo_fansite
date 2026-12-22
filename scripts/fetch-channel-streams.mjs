// 使い方:
//   node scripts/fetch-channel-streams.mjs @ハンドル
//   node scripts/fetch-channel-streams.mjs UCxxxxxxxxxxxxxxxxxxxxxx --after=2026-01-01
// 結果は、現在のフォルダの streams.sql に書き出す（SQL Editor に貼って実行する）

import { writeFileSync } from "node:fs";

const API_KEY = process.env.YOUTUBE_API_KEY;
if (!API_KEY) {
    console.error("環境変数 YOUTUBE_API_KEY が設定されていません。");
    process.exit(1);
}

const args = process.argv.slice(2);
const channelArg = args.find((a) => !a.startsWith("--"));
const after = args.find((a) => a.startsWith("--after="))?.slice("--after=".length);

if (!channelArg) {
    console.error("チャンネルの @ハンドル か チャンネルID（UCから始まる）を渡してください。");
    process.exit(1);
}

async function api(path, params) {
    const url = new URL(`https://www.googleapis.com/youtube/v3/${path}`);
    for (const [key, value] of Object.entries(params)) {
        url.searchParams.set(key, value);
    }
    url.searchParams.set("key", API_KEY);
    const res = await fetch(url);
    if (!res.ok) {
        console.error(`APIエラー: ${res.status} ${await res.text()}`);
        process.exit(1);
    }
    return res.json();
}

// 配信の開始時刻（なければ公開日時）から、日本時間の日付を作る
function toJstDate(timestamp) {
    const jst = new Date(new Date(timestamp).getTime() + 9 * 60 * 60 * 1000);
    return jst.toISOString().slice(0, 10);
}

// 1. チャンネルを探して、アップロード一覧のIDを得る
const channelParams = channelArg.startsWith("@")
    ? { forHandle: channelArg }
    : { id: channelArg };
const channelJson = await api("channels", {
    part: "contentDetails,snippet",
    ...channelParams,
});
const channel = channelJson.items?.[0];
if (!channel) {
    console.error("チャンネルが見つかりませんでした。");
    process.exit(1);
}
const uploadsId = channel.contentDetails.relatedPlaylists.uploads;
console.error(`チャンネル: ${channel.snippet.title}`);

// 2. アップロード一覧の動画IDを、すべて集める
const videoIds = [];
let pageToken;
do {
    const json = await api("playlistItems", {
        part: "contentDetails",
        playlistId: uploadsId,
        maxResults: "50",
        ...(pageToken ? { pageToken } : {}),
    });
    for (const item of json.items ?? []) {
        videoIds.push(item.contentDetails.videoId);
    }
    pageToken = json.nextPageToken;
} while (pageToken);
console.error(`アップロード済みの動画: ${videoIds.length}本`);

// 3. 詳細を取って、終了済みのライブ配信だけを残す
const streams = [];
for (let i = 0; i < videoIds.length; i += 50) {
    const batch = videoIds.slice(i, i + 50);
    const json = await api("videos", {
        part: "snippet,liveStreamingDetails",
        id: batch.join(","),
    });
    for (const item of json.items ?? []) {
        if (!item.liveStreamingDetails) continue; // 通常の動画・ショートは除く
        if (item.snippet.liveBroadcastContent !== "none") continue; // 予定中・配信中は除く
        const startedAt =
            item.liveStreamingDetails.actualStartTime ?? item.snippet.publishedAt;
        streams.push({
            id: item.id,
            title: item.snippet.title,
            date: toJstDate(startedAt),
        });
    }
}

const filtered = after ? streams.filter((s) => s.date >= after) : streams;
filtered.sort((a, b) => (a.date < b.date ? -1 : a.date > b.date ? 1 : 0));
console.error(`ライブ配信: ${filtered.length}本${after ? `（${after}以降）` : ""}`);

if (filtered.length === 0) {
    process.exit(1);
}

// 4. SQLをファイルに書き出す（登録済みの動画は、そのまま残す）
const escape = (text) => text.replaceAll("'", "''");
const sql =
    "insert into public.streams (video_id, title, streamed_on) values\n" +
    filtered
        .map((s) => `('${s.id}', '${escape(s.title)}', '${s.date}')`)
        .join(",\n") +
    "\non conflict (video_id) do nothing;\n";

writeFileSync("streams.sql", sql, "utf8");
console.error("streams.sql に書き出しました。");