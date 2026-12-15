import Image from "next/image";

export default function KeyVisual() {
    return (
        <div className="relative order-first h-[calc(100svh-4rem)] min-h-[420px] max-h-[900px] w-full overflow-hidden">
            <Image
                src="/key-visual.jpg"
                alt="まんぷくぽぽさんのファンアート"
                fill
                priority
                sizes="100vw"
                className="object-cover object-[center_30%]"
            />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-40 bg-linear-to-t from-black/50 to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-4 flex flex-col items-center text-sm text-white">
                <span className="tracking-widest">Scroll</span>
                <span aria-hidden="true" className="motion-safe:animate-bounce">
                    ⌄
                </span>
            </div>
        </div>
    );
}