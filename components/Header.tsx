import Link from "next/link";
import Image from "next/image";

const links = [
    { href: "/profile", label: "プロフィール" },
    { href: "/timeline", label: "まんぷくぽぽの歴史" },
    { href: "/songs", label: "歌動画紹介" },
    { href: "/wiki", label: "ぽぽらーwiki" },
];

export default function Header() {
    return (
        <header className="sticky top-0 z-50 bg-mint text-ink shadow-sm">
            <nav className="mx-auto flex max-w-5xl flex-wrap items-center justify-center gap-x-8 gap-y-2 px-4 py-2">
                <Link href="/" className="shrink-0">
                    <Image
                        src="/sitelogo_m.png"
                        alt="ぽぽらーのわ トップへ"
                        width={972}
                        height={575}
                        priority
                        className="h-12 w-auto"
                    />
                </Link>
                <div className="flex flex-wrap justify-center gap-x-6 gap-y-1 font-medium">
                    {links.map((link) => (
                        <Link key={link.href} href={link.href} className="hover:underline">
                            {link.label}
                        </Link>
                    ))}
                </div>
            </nav>
        </header>
    );
}