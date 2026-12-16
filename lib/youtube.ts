// 秒 → 「12:34」または「1:02:03」
export function formatTimestamp(totalSeconds: number) {
    const h = Math.floor(totalSeconds / 3600);
    const m = Math.floor((totalSeconds % 3600) / 60);
    const s = totalSeconds % 60;
    const pad = (n: number) => String(n).padStart(2, "0");
    return h > 0 ? `${h}:${pad(m)}:${pad(s)}` : `${m}:${pad(s)}`;
}

// 元配信へのリンク（開始時間つき）
export function youtubeUrl(videoId: string, startSeconds?: number | null) {
    const base = `https://www.youtube.com/watch?v=${videoId}`;
    return startSeconds ? `${base}&t=${startSeconds}s` : base;
}

// 「12:34」「1:02:03」「754」「12m34s」などを秒に直す（読めなければ null）
export function parseTimestamp(text: string): number | null {
    const t = text.trim().toLowerCase();
    if (t === "") {
        return null;
    }

    // 12:34 / 1:02:03
    const parts = t.split(":");
    if (parts.length >= 2 && parts.length <= 3 && parts.every((p) => /^\d+$/.test(p))) {
        const nums = parts.map(Number);
        const [h, m, s] = parts.length === 3 ? nums : [0, nums[0], nums[1]];
        if (s >= 60 || (parts.length === 3 && m >= 60)) {
            return null;
        }
        return h * 3600 + m * 60 + s;
    }

    // 754 / 754s
    const plain = t.match(/^(\d+)s?$/);
    if (plain) {
        return Number(plain[1]);
    }

    // 1h2m3s / 12m34s
    const hms = t.match(/^(?:(\d+)h)?(?:(\d+)m)?(?:(\d+)s)?$/);
    if (hms && (hms[1] || hms[2] || hms[3])) {
        return Number(hms[1] ?? 0) * 3600 + Number(hms[2] ?? 0) * 60 + Number(hms[3] ?? 0);
    }

    return null;
}

// YouTube のURL（または動画ID）から、動画ID（11文字）を取り出す
export function extractVideoId(input: string): string | null {
    const text = input.trim();
    const isId = (value: string | null | undefined): value is string =>
        !!value && /^[A-Za-z0-9_-]{11}$/.test(value);

    if (isId(text)) {
        return text;
    }

    let url: URL;
    try {
        url = new URL(text);
    } catch {
        return null;
    }

    const host = url.hostname.replace(/^www\./, "").replace(/^m\./, "");
    let id: string | null = null;

    if (host === "youtu.be") {
        id = url.pathname.split("/")[1] ?? null;
    } else if (host === "youtube.com") {
        id = url.searchParams.get("v");
        if (!id) {
            const [kind, value] = url.pathname.split("/").filter(Boolean);
            if (kind === "live" || kind === "embed" || kind === "shorts") {
                id = value ?? null;
            }
        }
    }

    return isId(id) ? id : null;
}

// URLについている開始時間（t=...）を秒で返す（なければ null）
export function extractStartSeconds(input: string): number | null {
    try {
        const url = new URL(input.trim());
        const t = url.searchParams.get("t") ?? url.searchParams.get("start");
        return t ? parseTimestamp(t) : null;
    } catch {
        return null;
    }
}