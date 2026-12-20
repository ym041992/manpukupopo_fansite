// YouTube のサムネイルURL（16:9、黒帯なし）
export function thumbnailUrl(videoId: string) {
    return `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;
}

// 動画が「削除（404）」「非公開（401/403）」と確定したときだけ false を返す。
// 通信エラーなど、はっきりしないときは true（表示する）にする。
const UNAVAILABLE_STATUSES = [400, 401, 403, 404];

export async function thumbnailExists(videoId: string): Promise<boolean> {
    try {
        const watchUrl = `https://www.youtube.com/watch?v=${videoId}`;
        const res = await fetch(
            `https://www.youtube.com/oembed?url=${encodeURIComponent(watchUrl)}&format=json`,
            {
                signal: AbortSignal.timeout(5000),
                next: { revalidate: 3600 },
            }
        );
        return !UNAVAILABLE_STATUSES.includes(res.status);
    } catch {
        return true;
    }
}