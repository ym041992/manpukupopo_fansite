"use client";

import { useState } from "react";

const MAX_RELATED = 10;

type Candidate = { id: number; title: string };

// 検索用：全角半角・大文字小文字の違いをそろえる
function normalize(text: string) {
    return text.normalize("NFKC").toLowerCase();
}

export default function RelatedPicker({
    candidates,
    defaultIds,
}: {
    candidates: Candidate[];
    defaultIds: number[];
}) {
    // 候補にない項目（削除済みなど）は、最初から除く
    const [selectedIds, setSelectedIds] = useState<number[]>(
        defaultIds.filter((id) => candidates.some((c) => c.id === id))
    );
    const [query, setQuery] = useState("");

    const selected = selectedIds
        .map((id) => candidates.find((c) => c.id === id))
        .filter((c): c is Candidate => c !== undefined);

    const q = normalize(query.trim());
    const results = candidates.filter(
        (c) => !selectedIds.includes(c.id) && normalize(c.title).includes(q)
    );

    const full = selectedIds.length >= MAX_RELATED;

    function add(id: number) {
        if (full) return;
        setSelectedIds([...selectedIds, id]);
    }

    function remove(id: number) {
        setSelectedIds(selectedIds.filter((x) => x !== id));
    }

    function move(index: number, direction: -1 | 1) {
        const target = index + direction;
        if (target < 0 || target >= selectedIds.length) return;
        const next = [...selectedIds];
        [next[index], next[target]] = [next[target], next[index]];
        setSelectedIds(next);
    }

    return (
        <div className="space-y-3 rounded border border-mint-deep p-4">
            {/* 選んだ順に、フォームと一緒に送る */}
            {selectedIds.map((id) => (
                <input key={id} type="hidden" name="related_page_id" value={id} />
            ))}

            <div>
                <p className="text-sm font-medium">
                    選んだ項目（{selectedIds.length} / {MAX_RELATED}）
                </p>
                {selected.length === 0 ? (
                    <p className="mt-1 text-sm text-ink/70">まだ選んでいません。</p>
                ) : (
                    <ul className="mt-1 divide-y divide-mint rounded border border-mint bg-white">
                        {selected.map((item, index) => (
                            <li
                                key={item.id}
                                className="flex items-center justify-between gap-2 px-3 py-2 text-sm"
                            >
                                <span>{item.title}</span>
                                <span className="flex shrink-0 gap-1">
                                    <button
                                        type="button"
                                        onClick={() => move(index, -1)}
                                        disabled={index === 0}
                                        aria-label={`${item.title}を上へ`}
                                        className="rounded border border-mint-deep px-2 py-0.5 hover:bg-mint-pale disabled:opacity-30"
                                    >
                                        ↑
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => move(index, 1)}
                                        disabled={index === selected.length - 1}
                                        aria-label={`${item.title}を下へ`}
                                        className="rounded border border-mint-deep px-2 py-0.5 hover:bg-mint-pale disabled:opacity-30"
                                    >
                                        ↓
                                    </button>
                                    <button
                                        type="button"
                                        onClick={() => remove(item.id)}
                                        className="rounded border border-mint-deep px-2 py-0.5 hover:bg-mint-pale"
                                    >
                                        外す
                                    </button>
                                </span>
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            <div>
                <label htmlFor="related-search" className="block text-sm font-medium">
                    項目を探して追加
                </label>
                <input
                    id="related-search"
                    type="text"
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="項目名の一部を入力"
                    className="mt-1 w-full rounded border border-mint-deep bg-white p-2 text-sm"
                />

                {full && (
                    <p className="mt-1 text-xs text-ink/70">
                        関連項目は{MAX_RELATED}件までです。追加するには、どれかを外してください。
                    </p>
                )}

                {results.length === 0 ? (
                    <p className="mt-2 text-sm text-ink/70">
                        追加できる項目がありません。
                    </p>
                ) : (
                    <ul className="mt-2 max-h-48 divide-y divide-mint overflow-y-auto rounded border border-mint bg-white">
                        {results.map((c) => (
                            <li key={c.id}>
                                <button
                                    type="button"
                                    onClick={() => add(c.id)}
                                    disabled={full}
                                    className="block w-full px-3 py-2 text-left text-sm hover:bg-mint-pale disabled:opacity-40"
                                >
                                    {c.title}
                                </button>
                            </li>
                        ))}
                    </ul>
                )}
            </div>
        </div>
    );
}