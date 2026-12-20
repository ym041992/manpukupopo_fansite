import Link from "next/link";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import rehypeSlug from "rehype-slug";

export default function MarkdownView({ children }: { children: string }) {
    return (
        <div className="prose max-w-none">
            <ReactMarkdown
                remarkPlugins={[remarkGfm]}
                rehypePlugins={[rehypeSlug]}
                disallowedElements={["img", "h1"]}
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
                }}
            >
                {children}
            </ReactMarkdown>
        </div>
    );
}