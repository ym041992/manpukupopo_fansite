export default function SectionHeading({ en, ja }: { en: string; ja: string }) {
    return (
        <div className="mb-8 border-b border-mint pb-2 text-center">
            <h2 translate="no" className="text-2xl font-light tracking-wide">{en}</h2>
            <p className="text-xs">{ja}</p>
        </div>
    );
}