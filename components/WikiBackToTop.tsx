"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export default function WikiBackToTop() {
    const pathname = usePathname();

    // 百科事典のトップ（/wiki）では出さない
    if (pathname === "/wiki") {
        return null;
    }

    return (
        <div className="mx-auto w-full max-w-3xl px-8 pb-12">
            <Link href="/wiki" className="text-sm text-mint-ink hover:underline">
                ← まんぷく百科事典に戻る
            </Link>
        </div>
    );
}