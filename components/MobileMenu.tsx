"use client";

import { useState, useEffect } from "react";
import type { ReactNode } from "react";
import Link from "next/link";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBars, faXmark } from "@fortawesome/free-solid-svg-icons";

type NavLink = { href: string; label: string };

export default function MobileMenu({
    links,
    children,
}: {
    links: NavLink[];
    children?: ReactNode;
}) {
    const [open, setOpen] = useState(false);

    // メニュー表示中は背景スクロールをロック
    useEffect(() => {
        if (open) {
            document.body.style.overflow = "hidden";
        } else {
            document.body.style.overflow = "";
        }

        // コンポーネントが消えるときも解除
        return () => {
            document.body.style.overflow = "";
        };
    }, [open]);

    return (
        <div className="lg:hidden">
            <button
                type="button"
                aria-expanded={open}
                aria-controls="mobile-menu"
                aria-label={open ? "メニューを閉じる" : "メニューを開く"}
                onClick={() => setOpen(!open)}
                className="flex h-12 w-12 items-center justify-center text-2xl"
            >
                <FontAwesomeIcon icon={open ? faXmark : faBars} fixedWidth />
            </button>

            {open && (
                <>
                    {/* 外側タップで閉じるためのオーバーレイ */}
                    <div
                        className="fixed inset-0 z-40 bg-black/10"
                        onClick={() => setOpen(false)}
                        aria-hidden="true"
                    />

                    {/* メニュー本体 */}
                    <div
                        id="mobile-menu"
                        className="absolute inset-x-0 top-full z-50 mt-2 overflow-hidden rounded-2xl bg-white shadow-lg"
                    >
                        <ul>
                            {links.map((link) => (
                                <li key={link.href} className="border-t border-mint-deep/30">
                                    <Link
                                        href={link.href}
                                        onClick={() => setOpen(false)}
                                        className="block px-5 py-3.5 text-[15px] font-medium text-ink hover:bg-mint/50 transition-colors"
                                    >
                                        {link.label}
                                    </Link>
                                </li>
                            ))}
                        </ul>
                        {children && (
                            <div className="border-t border-mint/30 px-5 py-3 text-sm text-ink/70">
                                {children}
                            </div>
                        )}
                    </div>
                </>
            )}
        </div>
    );
}