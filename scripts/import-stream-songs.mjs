// 使い方: node scripts/import-stream-songs.mjs <CSVファイル>
// 結果は、現在のフォルダの stream-songs.sql に書き出す（SQL Editor に貼って実行する）

import { readFileSync, writeFileSync } from "node:fs";

const file = process.argv[2];
if (!file) {
    console.error("CSVファイルを指定してください。例: node scripts/import-stream-songs.mjs songs.csv");
    process.exit(1);
}

// --- CSVの読み取り（引用符・改行・BOMに対応）---
function parseCsv(text) {
    if (text.charCodeAt(0) === 0xfeff) text = text.slice(1); // BOMを除く
    const rows = [];
    let row = [];
    let cell = "";
    let inQuotes = false;
    for (let i = 0; i < text.length; i++) {
        const ch = text[i];
        if (inQuotes) {
            if (ch === '"') {
                if (text[i + 1] === '"') {
                    cell += '"';
                    i++;
                } else {
                    inQuotes = false;
                }
            } else {
                cell += ch;
            }
        } else if (ch === '"') {
            inQuotes = true;
        } else if (ch === ",") {
            row.push(cell);
            cell = "";
        } else if (ch === "\n" || ch === "\r") {
            if (ch === "\r" && text[i + 1] === "\n") i++;
            row.push(cell);
            rows.push(row);
            row = [];
            cell = "";
        } else {
            cell += ch;
        }
    }
    if (cell !== "" || row.length > 0) {
        row.push(cell);
        rows.push(row);
    }
    return rows;
}

const table = parseCsv(readFileSync(file, "utf8")).filter((r) =>
    r.some((c) => c.trim() !== "")
);
if (table.length < 2) {
    console.error("データの行がありません。");
    process.exit(1);
}

const header = table[0].map((h) => h.trim());
const required = ["動画ID", "時刻", "曲名"];
const known = [
    "動画ID", "時刻", "曲名", "原曲アーティスト", "リリース年",
    "種別", "点数", "メモ", "確認済み",
];
for (const name of required) {
    if (!header.includes(name)) {
        console.error(`見出し「${name}」が見つかりません。1行目の見出しを確認してください。`);
        process.exit(1);
    }
}
for (const name of header) {
    if (name !== "" && !known.includes(name)) {
        console.error(`-- 注意: 見出し「${name}」は使われません（無視します）`);
    }
}

const KINDS = ["カラオケ", "アカペラ", "鼻歌"];
const errors = [];
const values = [];

function extractId(input) {
    const m = input.match(/(?:v=|youtu\.be\/|\/live\/|\/shorts\/)([A-Za-z0-9_-]{11})/);
    if (m) return m[1];
    return /^[A-Za-z0-9_-]{11}$/.test(input) ? input : null;
}

const q = (text) => `'${text.replaceAll("'", "''")}'`;

for (let i = 1; i < table.length; i++) {
    const rowNumber = i + 1; // スプレッドシートの行番号（1行目が見出し）
    const get = (name) => {
        const index = header.indexOf(name);
        return index === -1 ? "" : (table[i][index] ?? "").trim();
    };
    const fail = (message) => errors.push(`${rowNumber}行目: ${message}`);

    const videoId = extractId(get("動画ID"));
    if (!videoId) fail("動画IDを読み取れません");

    const time = get("時刻");
    if (/^\d{1,2}:\d{2}$/.test(time)) {
        fail(`時刻「${time}」は、時を付けて 0:${time} のように書いてください`);
    } else if (!/^\d{1,2}:\d{2}:\d{2}$/.test(time)) {
        fail(`時刻「${time}」は、0:12:34 の形で書いてください`);
    }

    const title = get("曲名");
    if (title === "") fail("曲名が空です");

    const kind = get("種別");
    if (kind !== "" && !KINDS.includes(kind)) {
        fail(`種別「${kind}」は、カラオケ／アカペラ／鼻歌のどれかにしてください`);
    }

    const yearText = get("リリース年");
    let year = "null::smallint";
    if (yearText !== "") {
        const y = Number(yearText);
        if (!Number.isInteger(y) || y < 1900 || y > 2100) {
            fail(`リリース年「${yearText}」は、1900〜2100の整数にしてください`);
        } else {
            year = `${y}::smallint`;
        }
    }

    const scoreText = get("点数");
    let score = "null::numeric";
    if (scoreText !== "") {
        const s = Number(scoreText);
        if (!Number.isFinite(s) || s < 0 || s > 100) {
            fail(`点数「${scoreText}」は、0〜100の数字にしてください`);
        } else {
            score = `${s}::numeric`;
        }
    }

    const checked = ["true", "1", "○", "済"].includes(get("確認済み").toLowerCase());

    const artist = get("原曲アーティスト");
    const note = get("メモ");

    if (errors.length === 0) {
        values.push(
            `(${q(videoId)}, ${q(time)}::time, ${q(title)}, ` +
            `${artist ? q(artist) : "null::text"}, ${kind ? q(kind) : "null::text"}, ` +
            `${year}, ${score}, ${note ? q(note) : "null::text"}, ${checked})`
        );
    }
}

if (errors.length > 0) {
    console.error("次の点を直してから、もう一度実行してください（SQLは作っていません）:");
    for (const e of errors) console.error("  " + e);
    process.exit(1);
}

// 同じ「配信・時刻・曲名」の行が、すでにあれば、追加しない（再実行しても重複しない）
const sql =
    "insert into public.stream_songs\n" +
    "    (video_id, start_time, song_title, artist, kind, release_year, score, note, is_checked)\n" +
    "select v.* from (values\n" +
    values.join(",\n") +
    "\n) as v(video_id, start_time, song_title, artist, kind, release_year, score, note, is_checked)\n" +
    "where not exists (\n" +
    "    select 1 from public.stream_songs s\n" +
    "    where s.video_id = v.video_id\n" +
    "      and s.start_time = v.start_time\n" +
    "      and s.song_title = v.song_title\n" +
    ");\n";

writeFileSync("stream-songs.sql", sql, "utf8");
console.error(`${values.length}行分のSQLを stream-songs.sql に書き出しました。`);