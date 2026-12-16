import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import AuthStatus from "./AuthStatus";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faYoutube, faXTwitter } from "@fortawesome/free-brands-svg-icons";
import { faLink } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";
import { FAN_EDITING_ENABLED } from "@/lib/features";

// ↓ ここに、公式のURLを入れてください
const YOUTUBE_URL = "https://www.youtube.com/@%E3%81%BE%E3%82%93%E3%81%B7%E3%81%8F%E3%81%BD%E3%81%BD";
const X_URL = "https://x.com/manpukupopo";
const LITLINK_URL = "https://lit.link/manpukupopo";

const sitemap = [
    { href: "/profile", label: "プロフィール" },
    { href: "/timeline", label: "まんぷくぽぽの歴史" },
    { href: "/songs", label: "歌動画紹介" },
    { href: "/wiki", label: "まんぷく百科事典" },
];
const officialLinks: { label: string; url: string; icon: IconDefinition }[] = [
    { label: "YouTube", url: YOUTUBE_URL, icon: faYoutube },
    { label: "X", url: X_URL, icon: faXTwitter },
    { label: "lit.link", url: LITLINK_URL, icon: faLink },
];

export default function Footer() {
    return (
        <footer className="mt-16 bg-mint-ink text-sm text-mint-pale">
            <div className="mx-auto grid max-w-5xl gap-8 px-6 py-10 md:grid-cols-[auto_auto_1fr]">
                <Link href="/" className="shrink-0">
                    <Image
                        src="/sitelogo.png"
                        alt="ぽぽらーのわ（まんぷくぽぽ ファンサイト）"
                        width={972}
                        height={575}
                        className="h-24 w-auto"
                    />
                </Link>

                <nav>
                    <p className="mb-2 font-medium text-mint">サイトマップ</p>
                    <ul className="space-y-1">
                        {sitemap.map((item) => (
                            <li key={item.href}>
                                <Link href={item.href} className="hover:underline">
                                    {item.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                </nav>

                <div className="space-y-4">
                    <div className="space-y-1">
                        <p>このWebサイトは、まんぷくぽぽさんの非公式ファンサイトです。</p>
                        <p>まんぷくぽぽさん本人とは一切関係ありません。</p>
                        <p>当サイトで使用している画像の肖像権・著作権は各権利者に帰属いたします。</p>
                    </div>

                    <p>
                        キービジュアル：
                        <a
                            href="https://x.com/meemee_yagi_san"
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-mint underline hover:no-underline"
                        >
                            野ヤギ（@meemee_yagi_san）
                        </a>
                        さん
                    </p>

                    <div>
                        <p className="mb-1 font-medium text-mint">まんぷくぽぽ 公式リンク</p>
                        <div className="flex gap-5 text-2xl">
                            {officialLinks.map(
                                (link) =>
                                    link.url && (
                                        <a
                                            key={link.label}
                                            href={link.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            aria-label={`${link.label}（新しいタブで開く）`}
                                            title={link.label}
                                            className="text-mint hover:text-white"
                                        >
                                            <FontAwesomeIcon icon={link.icon} fixedWidth />
                                        </a>
                                    )
                            )}
                        </div>
                    </div>
                </div>
            </div>

            <div className="flex justify-center pb-6">
                <Suspense fallback={null}>
                    <AuthStatus place="footer" />
                </Suspense>
            </div>
        </footer>
    );
}