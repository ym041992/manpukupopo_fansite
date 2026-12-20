import { Suspense } from "react";
import type { ReactNode } from "react";
import WikiBackToTop from "@/components/WikiBackToTop";

export default function WikiLayout({ children }: { children: ReactNode }) {
    return (
        <>
            {children}
            <Suspense fallback={null}>
                <WikiBackToTop />
            </Suspense>
        </>
    );
}