import MarkdownEditor from "@/components/MarkdownEditor";
import RelatedPicker from "@/components/RelatedPicker";

export type PageFieldsDefaults = {
    title: string;
    summary: string;
    categoryId: number | null;
    sourceUrl: string;
    sourceTime: string;
    sourceLabel: string;
    body: string;
};

export const EMPTY_PAGE_DEFAULTS: PageFieldsDefaults = {
    title: "",
    summary: "",
    categoryId: null,
    sourceUrl: "",
    sourceTime: "",
    sourceLabel: "",
    body: "",
};

const inputClass = "mt-1 w-full rounded border border-mint-deep bg-white p-2";
const helpClass = "mt-1 text-xs text-ink/70";

export default function PageFields({
    mode,
    categories,
    defaults = EMPTY_PAGE_DEFAULTS,
    relatedCandidates = [],
    defaultRelatedIds = [],
}: {
    mode: "create" | "edit";
    categories: { id: number; name: string }[];
    defaults?: PageFieldsDefaults;
    relatedCandidates?: { id: number; title: string }[];
    defaultRelatedIds?: number[];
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
                    placeholder="項目の名前を入力"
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
                    placeholder="この項目を、1〜2文で説明します。"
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
                        YouTubeの「共有」で「開始位置」にチェックを入れてコピーしたURLなら、開始時間も自動で読み取ります。
                        {mode === "edit" &&
                            "空にして保存すると、元配信の設定がすべて消えます。"}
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
                        {mode === "create"
                            ? "URLに時間がついていれば、空のままで大丈夫です。入力した場合は、こちらが優先されます。"
                            : "入力した場合は、URLについた時間より優先されます。URLを変えたときは、この欄も確認してください。"}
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
            <div>
                <span className="block text-sm font-medium">関連項目</span>
                <p className={helpClass}>
                    項目ページの下に「関連項目」として表示されます。選んだ順に並びます。
                </p>
                <div className="mt-1">
                    <RelatedPicker
                        candidates={relatedCandidates}
                        defaultIds={defaultRelatedIds}
                    />
                </div>
            </div>
        </>
    );
}