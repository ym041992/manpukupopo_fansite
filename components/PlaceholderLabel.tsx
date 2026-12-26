export default function PlaceholderLabel() {
    return (
        <div className="pointer-events-none absolute inset-x-0 bottom-6 bg-white/85 py-2 text-center text-ink">
            <p className="text-2xl font-light tracking-widest" translate="no">
                Coming Soon
            </p>
            <p className="text-xs">立ち絵は準備中です（仮の画像）</p>
        </div>
    );
}