import { Suspense } from "react";
import Link from "next/link";
import AuthStatus from "./AuthStatus";

const links = [
    { href: "/profile", label: "プロフィール" },
    { href: "/songs", label: "歌ってみた" },
    { href: "/timeline", label: "活動年表" },
    { href: "/wiki", label: "wiki" },
];

export default function Header() {
    return (
        <header className="border-b border-gray-200">
            <nav className="mx-auto flex max-w-3xl flex-wrap items-center gap-x-6 gap-y-2 p-4">
                <Link href="/" className="font-bold">
                    まんぷくぽぽ ファンサイト
                </Link>
                <div className="flex gap-4 text-sm">
                    {links.map((link) => (
                        <Link key={link.href} href={link.href} className="hover:underline">
                            {link.label}
                        </Link>
                    ))}
                </div>
                <div className="ml-auto">
                    <Suspense fallback={<span className="text-sm text-gray-400">…</span>}>
                        <AuthStatus />
                    </Suspense>
                </div>
            </nav>
        </header>
    );
}