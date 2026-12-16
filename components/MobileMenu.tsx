"use client";

import { useState } from "react";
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

    return (
        <div className="md:hidden">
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
                <div
                    id="mobile-menu"
                    className="absolute inset-x-0 top-full bg-mint shadow-md"
                >
                    <ul>
                        {links.map((link) => (
                            <li key={link.href} className="border-t border-mint-deep/30">
                                <Link
                                    href={link.href}
                                    onClick={() => setOpen(false)}
                                    className="block px-6 py-4 text-lg font-medium"
                                >
                                    {link.label}
                                </Link>
                            </li>
                        ))}
                    </ul>
                    {children}
                </div>
            )}
        </div>
    );
}