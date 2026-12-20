export default function Loading() {
    return (
        <main className="mx-auto w-full max-w-3xl p-8" aria-busy="true">
            <p role="status" className="text-ink/70">
                読み込み中…
            </p>
        </main>
    );
}