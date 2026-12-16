import type { Metadata } from "next";
import { Suspense } from "react";
import AuthStatus from "@/components/AuthStatus";
import { Jost, Noto_Sans_JP } from "next/font/google";
import "./globals.css";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import { config } from "@fortawesome/fontawesome-svg-core";
import "@fortawesome/fontawesome-svg-core/styles.css";
config.autoAddCss = false;

const jost = Jost({
    variable: "--font-jost",
    subsets: ["latin"],
});

const notoSansJP = Noto_Sans_JP({
    variable: "--font-noto-sans-jp",
    subsets: ["latin"],
    preload: false,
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
            className={`${jost.variable} ${notoSansJP.variable} h-full antialiased scroll-pt-20`}
        >
            <body className="min-h-full flex flex-col">
                <Suspense fallback={null}>
                    <AuthStatus place="top" />
                </Suspense>
                <Header />
                {children}
                <Footer />
            </body>
        </html>
    );
}