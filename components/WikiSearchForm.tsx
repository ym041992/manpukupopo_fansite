export default function WikiSearchForm({
    defaultValue = "",
}: {
    defaultValue?: string;
}) {
    return (
        <form
            action="/wiki/search"
            method="get"
            role="search"
            className="flex gap-2"
        >
            <input
                type="search"
                name="q"
                defaultValue={defaultValue}
                maxLength={50}
                placeholder="項目を検索（例：ぽぽ）"
                aria-label="項目を検索"
                className="min-w-0 flex-1 rounded-full border border-mint-deep bg-white px-4 py-2 text-sm"
                autoComplete="off"
            />
            <button
                type="submit"
                className="shrink-0 rounded-full bg-mint px-5 py-2 text-sm font-medium hover:opacity-80"
            >
                検索
            </button>
        </form>
    );
}