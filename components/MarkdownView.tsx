import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

// 表示を許可する画像の置き場所（自分のSupabase Storageの、wiki-imagesバケットだけ）
const ALLOWED_IMAGE_PREFIX = `${process.env.NEXT_PUBLIC_SUPABASE_URL}/storage/v1/object/public/wiki-images/`;

// ファイル名の末尾「_640x360.webp」から、幅と高さを読み取る
function parseImageSize(src: string) {
    const match = src.match(/_(\d+)x(\d+)\.webp$/);
    if (!match) return {};
    return { width: Number(match[1]), height: Number(match[2]) };
}

export default function MarkdownView({ children }: { children: string }) {
    return (
        <div className="prose max-w-none">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeSlug]}
                disallowedElements={["h1"]}
                unwrapDisallowed
                components={{
                    a: ({ href, children }) => {
                        // 内部リンク（/ から始まる。// は外部サイトの書き方なので除く）
                        if (href && href.startsWith("/") && !href.startsWith("//")) {
                            return <Link href={href}>{children}</Link>;
                        }

                        // ページ内リンク（#見出し）
                        if (href && href.startsWith("#")) {
                            return <a href={href}>{children}</a>;
                        }

                        // 外部リンク：別タブ＋「↗」
                        return (
                            <a href={href} target="_blank" rel="noopener noreferrer">
                                {children}
                                <span aria-hidden="true" className="ml-0.5 text-[0.85em]">
                                    ↗
                                </span>
                                <span className="sr-only">（外部サイト）</span>
                            </a>
                        );
                    },
                    img: ({ src, alt, title }) => {
                        // 自分のStorageの画像だけ表示する（それ以外は何も出さない）
                        if (
                            typeof src !== "string" ||
                            !src.startsWith(ALLOWED_IMAGE_PREFIX) ||
                            src.includes("..")
                        ) {
                            return null;
                        }
                        const { width, height } = parseImageSize(src);
                        return (
                            <span className="my-6 block">
                                {/* eslint-disable-next-line @next/next/no-img-element */}
                                <img
                                    src={src}
                                    alt={alt ?? ""}
                                    width={width}
                                    height={height}
                                    loading="lazy"
                                    decoding="async"
                                    className="m-0 h-auto max-w-full rounded"
                                />
                                {title && (
                                    <span className="mt-1 block text-xs text-ink/70">
                                        {title}
                                    </span>
                                )}
                            </span>
                        );
                    },
                }}
            >
                {children}
            </ReactMarkdown>
        </div>
    );
}