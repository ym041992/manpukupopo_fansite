import GithubSlugger from "github-slugger";

type Heading = { level: 2 | 3; text: string; id: string };

// Markdownの本文から「## 」「### 」の見出しを拾う
function extractHeadings(markdown: string): Heading[] {
    const slugger = new GithubSlugger();
    const headings: Heading[] = [];
    let inCodeBlock = false;

    for (const line of markdown.split("\n")) {
        // コードブロックの中の「#」は見出しではないので飛ばす
        if (/^\s*(```|~~~)/.test(line)) {
            inCodeBlock = !inCodeBlock;
            continue;
        }
        if (inCodeBlock) continue;

        const match = line.match(/^(#{2,3})\s+(.+?)(?:\s+#+)?\s*$/);
        if (!match) continue;

        // リンクや太字などの記号を外して、表示される文字だけにする
        const text = match[2]
            .replace(/\[([^\]]+)\]\([^)]*\)/g, "$1")
            .replace(/(\*\*|__|\*|`)/g, "")
            .trim();

        headings.push({
            level: match[1].length as 2 | 3,
            text,
            id: slugger.slug(text),
        });
    }

    return headings;
}

export default function TableOfContents({ markdown }: { markdown: string }) {
    const headings = extractHeadings(markdown);

    // 見出しが2つ以下の短い記事では、目次を出さない
    if (headings.length < 3) return null;

    return (
        <nav
            aria-label="目次"
            className="mt-6 rounded-lg bg-mint-pale/60 px-5 py-4"
        >
            <p className="text-sm font-medium text-ink">目次</p>
            <ol className="mt-2 space-y-1 text-sm">
                {headings.map((h) => (
                    <li key={h.id} className={h.level === 3 ? "ml-5" : ""}>
                        <a href={`#${h.id}`} className="text-mint-ink hover:underline">
                            {h.text}
                        </a>
                    </li>
                ))}
            </ol>
        </nav>
    );
}