import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import MobileMenu from "./MobileMenu";
import AccountName from "./AccountName";

const links = [
    { href: "/profile", label: "プロフィール" },
    { href: "/timeline", label: "まんぷくぽぽの歴史" },
    { href: "/music", label: "まんぷくぽぽのうた" },
    { href: "/wiki", label: "まんぷく百科事典" },
    { href: "/about", label: "このサイトについて" }
];

export default function Header() {
    return (
        <header className="sticky top-0 z-50 text-ink bg-linear-to-b from-mint to-mint-light">
            <nav className="mx-auto flex max-w-5xl items-center justify-between px-4 py-2 lg:justify-center lg:gap-8">
                <Link href="/" className="shrink-0">
                    <Image
                        src="/sitelogo_m.png"
                        alt="ぽぽらーのわ トップへ"
                        width={973}
                        height={585}
                        priority
                        className="h-12 w-auto"
                    />
                </Link>

                {/* パソコン幅：横並びのナビ */}
                <div className="hidden gap-x-6 font-medium lg:flex">
                    {links.map((link) => (
                        <Link key={link.href} href={link.href} className="hover:underline">
                            {link.label}
                        </Link>
                    ))}
                </div>

                {/* スマホ幅：ハンバーガーメニュー */}
                <MobileMenu links={links}>
                    <Suspense fallback={null}>
                        <AccountName />
                    </Suspense>
                </MobileMenu>
            </nav>
        </header>
    );
}