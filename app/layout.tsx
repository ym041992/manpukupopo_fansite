import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata = {
    title: "まんぷくぽぽ ファンサイト",
    description: "まんぷくぽぽさんの非公式ファンサイト",
    robots: {
        index: false,
        follow: false,
    },
};

export default function RootLayout({ children }: LayoutProps<"/">) {
    return (
        <html
            lang="ja"
            className={`${geistSans.variable} ${geistMono.variable} h-full antialiased`}
        >
            <body className="min-h-full flex flex-col">
                <Header />
                {children}
                <footer className="mt-12 border-t border-gray-200 p-4 text-center text-xs text-gray-500">
                    このサイトは、ファンが作った非公式のファンサイトです。
                </footer>
            </body>
        </html>
    );
}
