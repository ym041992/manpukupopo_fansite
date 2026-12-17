import MarkdownEditor from "@/components/MarkdownEditor";

export type PageFieldsDefaults = {
    title: string;
    summary: string;
    categoryId: number | null;
    sourceUrl: string;
    sourceTime: string;
    sourceLabel: string;
    body: string;
};

const inputClass = "mt-1 w-full rounded border border-mint-deep bg-white p-2";
const helpClass = "mt-1 text-xs text-ink/70";

export default function PageFields({
    categories,
    defaults,
}: {
    categories: { id: number; name: string }[];
    defaults: PageFieldsDefaults;
}) {
    return (
        <>
            <div>
                <label htmlFor="title" className="block text-sm font-medium">
                    タイトル
                </label>
                <input
                    id="title"
                    name="title"
                    required
                    maxLength={100}
                    defaultValue={defaults.title}
                    className={inputClass}
                />
            </div>

            <div>
                <label htmlFor="summary" className="block text-sm font-medium">
                    概要
                </label>
                <textarea
                    id="summary"
                    name="summary"
                    rows={3}
                    maxLength={200}
                    defaultValue={defaults.summary}
                    className={inputClass}
                />
                <p className={helpClass}>
                    項目の冒頭に表示される、1〜2文の説明です（200文字まで）。空でもOKです。
                </p>
            </div>

            <div>
                <label htmlFor="category_id" className="block text-sm font-medium">
                    カテゴリ
                </label>
                <select
                    id="category_id"
                    name="category_id"
                    defaultValue={defaults.categoryId ?? ""}
                    className={inputClass}
                >
                    <option value="">未分類</option>
                    {categories.map((category) => (
                        <option key={category.id} value={category.id}>
                            {category.name}
                        </option>
                    ))}
                </select>
            </div>

            <fieldset className="space-y-3 rounded border border-mint-deep p-4">
                <legend className="px-1 text-sm font-medium">
                    元の配信（なくてもOK）
                </legend>

                <div>
                    <label htmlFor="source_url" className="block text-sm">
                        元配信のURL
                    </label>
                    <input
                        id="source_url"
                        name="source_url"
                        defaultValue={defaults.sourceUrl}
                        placeholder="例：https://www.youtube.com/watch?v=..."
                        className={inputClass}
                    />
                    <p className={helpClass}>
                        空にして保存すると、元配信の設定がすべて消えます。
                    </p>
                </div>

                <div>
                    <label htmlFor="source_time" className="block text-sm">
                        開始時間
                    </label>
                    <input
                        id="source_time"
                        name="source_time"
                        defaultValue={defaults.sourceTime}
                        placeholder="例：12:34"
                        className={inputClass}
                    />
                    <p className={helpClass}>
                        「12:34」や「1:02:03」の形で入力します。元配信のURLが必要です。
                    </p>
                </div>

                <div>
                    <label htmlFor="source_label" className="block text-sm">
                        メモ
                    </label>
                    <input
                        id="source_label"
                        name="source_label"
                        maxLength={100}
                        defaultValue={defaults.sourceLabel}
                        placeholder="例：2025/11/12 スーパーボンバーマン配信"
                        className={inputClass}
                    />
                </div>
            </fieldset>

            <div>
                <span className="block text-sm font-medium">本文</span>
                <div className="mt-1">
                    <MarkdownEditor defaultValue={defaults.body} />
                </div>
            </div>
        </>
    );
}