"use client";

import { useEffect, useRef, useState } from "react";
import MarkdownView from "@/components/MarkdownView";
import { createClient } from "@/lib/supabase/client";

const MAX_LENGTH = 20000;

// 画像の変換設定
const IMAGE_MAX_WIDTH = 640;
const IMAGE_MAX_HEIGHT = 480;
const IMAGE_QUALITY = 0.8;
const IMAGE_BUCKET = "wiki-images";
const MAX_SOURCE_BYTES = 30 * 1024 * 1024; // 選べる元ファイルの上限

type LinkablePage = { slug: string; title: string };
type PreparedImage = {
    blob: Blob;
    width: number;
    height: number;
    previewUrl: string;
};

// 検索用：全角半角・大文字小文字の違いをそろえる
function normalize(text: string) {
    return text.normalize("NFKC").toLowerCase();
}

// 画像を、640×480の枠に収まる大きさ（拡大はしない）のwebpに変換する
async function convertToWebp(file: File) {
    const bitmap = await createImageBitmap(file);
    try {
        const scale = Math.min(
            IMAGE_MAX_WIDTH / bitmap.width,
            IMAGE_MAX_HEIGHT / bitmap.height,
            1
        );
        const width = Math.max(1, Math.round(bitmap.width * scale));
        const height = Math.max(1, Math.round(bitmap.height * scale));

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) throw new Error("canvas");
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(bitmap, 0, 0, width, height);

        const blob = await new Promise<Blob | null>((resolve) =>
            canvas.toBlob(resolve, "image/webp", IMAGE_QUALITY)
        );
        // webpに対応していないブラウザでは、別の形式になるため弾く
        if (!blob || blob.type !== "image/webp") throw new Error("webp");

        return { blob, width, height };
    } finally {
        bitmap.close();
    }
}

export default function MarkdownEditor({
    defaultValue,
}: {
    defaultValue: string;
}) {
    const [value, setValue] = useState(defaultValue);
    const [mode, setMode] = useState<"edit" | "preview">("edit");
    const ref = useRef<HTMLTextAreaElement>(null);

    // パネルを開いた時点の選択範囲（入力欄に移るとテキストエリアの選択が見えなくなるため保存）
    const savedSelection = useRef<{ s: number; e: number } | null>(null);

    // 内部リンク挿入パネル
    const [linkPanelOpen, setLinkPanelOpen] = useState(false);
    const [linkQuery, setLinkQuery] = useState("");
    const [linkablePages, setLinkablePages] = useState<LinkablePage[] | null>(null);
    const [linkError, setLinkError] = useState<string | null>(null);

    // 画像追加パネル
    const [imagePanelOpen, setImagePanelOpen] = useState(false);
    const [prepared, setPrepared] = useState<PreparedImage | null>(null);
    const [imageAlt, setImageAlt] = useState("");
    const [imageCredit, setImageCredit] = useState("");
    const [imageBusy, setImageBusy] = useState<"converting" | "uploading" | null>(null);
    const [imageError, setImageError] = useState<string | null>(null);
    const fileInputRef = useRef<HTMLInputElement>(null);

    // プレビュー用のURLは、画像を替えたとき・閉じたときに解放する
    useEffect(() => {
        return () => {
            if (prepared) URL.revokeObjectURL(prepared.previewUrl);
        };
    }, [prepared]);

    // 内部リンクのパネルを初めて開いたときに、公開中の項目の一覧を取得する
    useEffect(() => {
        if (!linkPanelOpen || linkablePages !== null) return;
        let cancelled = false;
        (async () => {
            const supabase = createClient();
            const { data, error } = await supabase
                .from("wiki_pages")
                .select("slug, title")
                .is("deleted_at", null)
                .order("title");
            if (cancelled) return;
            if (error) {
                setLinkError(error.message);
            } else {
                setLinkablePages(data ?? []);
            }
        })();
        return () => {
            cancelled = true;
        };
    }, [linkPanelOpen, linkablePages]);

    // 選択中の文字を、前後の記号で囲む（選択がなければ見本の文字を入れる）
    function wrap(before: string, placeholder: string, after: string = before) {
        const el = ref.current;
        if (!el) return;
        const s = el.selectionStart;
        const e = el.selectionEnd;
        const selected = value.slice(s, e) || placeholder;
        setValue(value.slice(0, s) + before + selected + after + value.slice(e));
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(
                s + before.length,
                s + before.length + selected.length
            );
        });
    }

    // 選択中の行の先頭に、記号を付ける（見出し・リスト用）
    function prefixLines(prefix: string, placeholder: string) {
        const el = ref.current;
        if (!el) return;
        const s = el.selectionStart;
        const e = el.selectionEnd;
        const lineStart = s === 0 ? 0 : value.lastIndexOf("\n", s - 1) + 1;
        let lineEnd = value.indexOf("\n", e);
        if (lineEnd === -1) lineEnd = value.length;
        const block = value.slice(lineStart, lineEnd) || placeholder;
        const changed = block
            .split("\n")
            .map((line) => prefix + line)
            .join("\n");
        setValue(value.slice(0, lineStart) + changed + value.slice(lineEnd));
        requestAnimationFrame(() => {
            el.focus();
            el.setSelectionRange(lineStart, lineStart + changed.length);
        });
    }

    function saveSelection() {
        const el = ref.current;
        if (el) {
            savedSelection.current = { s: el.selectionStart, e: el.selectionEnd };
        }
    }

    // 「内部リンク」ボタン：パネルを開閉する
    function toggleLinkPanel() {
        if (linkPanelOpen) {
            setLinkPanelOpen(false);
            return;
        }
        saveSelection();
        closeImagePanel();
        setLinkQuery("");
        setLinkPanelOpen(true);
    }

    // 選んだ項目へのリンクを、カーソル位置に入れる
    function insertInternalLink(page: LinkablePage) {
        const el = ref.current;
        if (!el) return;
        const sel = savedSelection.current ?? {
            s: el.selectionStart,
            e: el.selectionEnd,
        };
        // 表示名に [ ] が入っていてもリンクが壊れないよう、エスケープする
        const label = (value.slice(sel.s, sel.e) || page.title).replace(
            /([[\]])/g,
            "\\$1"
        );
        const markdown = `[${label}](/wiki/${page.slug})`;
        setValue(value.slice(0, sel.s) + markdown + value.slice(sel.e));
        setLinkPanelOpen(false);
        requestAnimationFrame(() => {
            el.focus();
            const pos = sel.s + markdown.length;
            el.setSelectionRange(pos, pos);
        });
    }

    // 「画像を追加」ボタン：パネルを開閉する
    function toggleImagePanel() {
        if (imagePanelOpen) {
            closeImagePanel();
            return;
        }
        saveSelection();
        setLinkPanelOpen(false);
        setImagePanelOpen(true);
    }

    function closeImagePanel() {
        setImagePanelOpen(false);
        setPrepared(null);
        setImageAlt("");
        setImageCredit("");
        setImageBusy(null);
        setImageError(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
    }

    // ファイルを選んだら、すぐ変換する（アップロードはまだしない）
    async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
        const file = e.target.files?.[0];
        setPrepared(null);
        setImageError(null);
        if (!file) return;

        if (!file.type.startsWith("image/")) {
            setImageError("画像ファイルを選んでください。");
            return;
        }
        if (file.size > MAX_SOURCE_BYTES) {
            setImageError("ファイルが大きすぎます（30MBまで）。");
            return;
        }

        setImageBusy("converting");
        try {
            const { blob, width, height } = await convertToWebp(file);
            setPrepared({
                blob,
                width,
                height,
                previewUrl: URL.createObjectURL(blob),
            });
        } catch {
            setImageError(
                "この画像は変換できませんでした。JPEG・PNG・WebPなどの画像を選んでください。"
            );
        } finally {
            setImageBusy(null);
        }
    }

    // アップロードして、本文に挿入する
    async function insertImage() {
        const el = ref.current;
        if (!el || !prepared || imageAlt.trim() === "") return;

        setImageBusy("uploading");
        setImageError(null);

        const path = `${crypto.randomUUID()}_${prepared.width}x${prepared.height}.webp`;
        const supabase = createClient();
        const { error } = await supabase.storage
            .from(IMAGE_BUCKET)
            .upload(path, prepared.blob, {
                contentType: "image/webp",
                cacheControl: "31536000",
                upsert: false,
            });

        if (error) {
            setImageError(`アップロードできませんでした：${error.message}`);
            setImageBusy(null);
            return;
        }

        const { data } = supabase.storage.from(IMAGE_BUCKET).getPublicUrl(path);

        // 説明は [ ] を、出典は " をそのまま使えないので整える
        const alt = imageAlt.trim().replace(/\s+/g, " ").replace(/([[\]\\])/g, "\\$1");
        const credit = imageCredit.trim().replace(/\s+/g, " ").replace(/"/g, "”");
        const markdown = credit
            ? `![${alt}](${data.publicUrl} "${credit}")`
            : `![${alt}](${data.publicUrl})`;

        // 画像は独立した段落にしたいので、前後に空行を入れる
        const pos = savedSelection.current?.e ?? el.selectionEnd;
        const head = value.slice(0, pos);
        const tail = value.slice(pos);
        const before =
            head === "" || head.endsWith("\n\n") ? "" : head.endsWith("\n") ? "\n" : "\n\n";
        const after =
            tail === "" || tail.startsWith("\n\n") ? "" : tail.startsWith("\n") ? "\n" : "\n\n";
        const inserted = before + markdown + after;

        setValue(head + inserted + tail);
        closeImagePanel();
        requestAnimationFrame(() => {
            el.focus();
            const cursor = pos + inserted.length;
            el.setSelectionRange(cursor, cursor);
        });
    }

    const buttons: { label: string; title: string; onClick: () => void }[] = [
        { label: "見出し", title: "大きい見出し", onClick: () => prefixLines("## ", "見出し") },
        { label: "小見出し", title: "小さい見出し", onClick: () => prefixLines("### ", "小見出し") },
        { label: "太字", title: "太字", onClick: () => wrap("**", "太字") },
        { label: "斜体", title: "斜体", onClick: () => wrap("*", "斜体") },
        { label: "箇条書き", title: "箇条書き", onClick: () => prefixLines("- ", "項目") },
        { label: "番号リスト", title: "番号付きリスト", onClick: () => prefixLines("1. ", "項目") },
        { label: "外部リンク", title: "外部サイトへのリンク（https://から始まるURL）", onClick: () => wrap("[", "リンクの文字", "](https://)") },
        { label: "内部リンク", title: "百科事典の別の項目へのリンク", onClick: toggleLinkPanel },
        { label: "画像を追加", title: "画像をアップロードして挿入", onClick: toggleImagePanel },
    ];

    // 内部リンクの絞り込み（空欄のときは全件）
    const filteredPages = (linkablePages ?? []).filter((page) =>
        normalize(page.title).includes(normalize(linkQuery.trim()))
    );

    return (
        <div>
            <div className="flex gap-2 border-b border-gray-300">
                <button
                    type="button"
                    onClick={() => setMode("edit")}
                    className={`px-3 py-2 text-sm ${mode === "edit"
                        ? "border-b-2 border-indigo-600 font-medium"
                        : "text-gray-500"
                        }`}
                >
                    編集
                </button>
                <button
                    type="button"
                    onClick={() => setMode("preview")}
                    className={`px-3 py-2 text-sm ${mode === "preview"
                        ? "border-b-2 border-indigo-600 font-medium"
                        : "text-gray-500"
                        }`}
                >
                    プレビュー
                </button>
            </div>

            {mode === "edit" && (
                <div className="mt-2 flex flex-wrap gap-2">
                    {buttons.map((b) => (
                        <button
                            key={b.label}
                            type="button"
                            title={b.title}
                            onClick={b.onClick}
                            className="rounded border border-gray-300 px-2 py-1 text-sm hover:bg-gray-100"
                        >
                            {b.label}
                        </button>
                    ))}
                </div>
            )}

            {mode === "edit" && linkPanelOpen && (
                <div className="mt-2 rounded border border-gray-300 p-3">
                    <label htmlFor="link-search" className="block text-sm font-medium">
                        リンクする項目を探す
                    </label>
                    <input
                        id="link-search"
                        type="text"
                        value={linkQuery}
                        onChange={(e) => setLinkQuery(e.target.value)}
                        placeholder="項目名の一部を入力"
                        autoFocus
                        className="mt-1 w-full rounded border border-gray-300 p-2 text-sm"
                    />

                    {linkError ? (
                        <p className="mt-2 text-sm text-red-700">
                            項目の一覧を取得できませんでした：{linkError}
                        </p>
                    ) : linkablePages === null ? (
                        <p className="mt-2 text-sm text-gray-500">読み込み中…</p>
                    ) : filteredPages.length === 0 ? (
                        <p className="mt-2 text-sm text-gray-500">
                            該当する項目がありません。
                        </p>
                    ) : (
                        <ul className="mt-2 max-h-48 divide-y divide-gray-200 overflow-y-auto rounded border border-gray-200">
                            {filteredPages.map((page) => (
                                <li key={page.slug}>
                                    <button
                                        type="button"
                                        onClick={() => insertInternalLink(page)}
                                        className="block w-full px-3 py-2 text-left text-sm hover:bg-gray-100"
                                    >
                                        {page.title}
                                    </button>
                                </li>
                            ))}
                        </ul>
                    )}

                    <p className="mt-2 text-xs text-gray-500">
                        本文の文字を選んでから押すと、その文字が表示名になります。
                    </p>
                </div>
            )}

            {mode === "edit" && imagePanelOpen && (
                <div className="mt-2 space-y-3 rounded border border-gray-300 p-3">
                    <div>
                        <label htmlFor="image-file" className="block text-sm font-medium">
                            画像ファイル
                        </label>
                        <input
                            id="image-file"
                            ref={fileInputRef}
                            type="file"
                            accept="image/*"
                            onChange={handleFileChange}
                            className="mt-1 block w-full text-sm"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            {IMAGE_MAX_WIDTH}×{IMAGE_MAX_HEIGHT}の枠に収まる大きさのwebpに、自動で変換します（元より大きくはしません）。
                        </p>
                    </div>

                    {imageBusy === "converting" && (
                        <p className="text-sm text-gray-500">変換中…</p>
                    )}

                    {prepared && (
                        <div>
                            {/* eslint-disable-next-line @next/next/no-img-element */}
                            <img
                                src={prepared.previewUrl}
                                alt="変換後の画像のプレビュー"
                                width={prepared.width}
                                height={prepared.height}
                                className="max-h-40 w-auto rounded border border-gray-200"
                            />
                            <p className="mt-1 text-xs text-gray-500">
                                {prepared.width}×{prepared.height}px ・{" "}
                                {Math.max(1, Math.round(prepared.blob.size / 1024))}KB
                            </p>
                        </div>
                    )}

                    <div>
                        <label htmlFor="image-alt" className="block text-sm font-medium">
                            説明（alt）<span className="text-red-700">必須</span>
                        </label>
                        <input
                            id="image-alt"
                            type="text"
                            value={imageAlt}
                            onChange={(e) => setImageAlt(e.target.value)}
                            maxLength={200}
                            placeholder="例：ボンバーマン配信中の画面"
                            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            画像が見えない人にも伝わる、短い説明を書きます。
                        </p>
                    </div>

                    <div>
                        <label htmlFor="image-credit" className="block text-sm font-medium">
                            出典・クレジット（任意）
                        </label>
                        <input
                            id="image-credit"
                            type="text"
                            value={imageCredit}
                            onChange={(e) => setImageCredit(e.target.value)}
                            maxLength={100}
                            placeholder="例：ファンアート：○○さん／配信スクリーンショット"
                            className="mt-1 w-full rounded border border-gray-300 p-2 text-sm"
                        />
                        <p className="mt-1 text-xs text-gray-500">
                            画像の下に小さく表示されます。
                        </p>
                    </div>

                    {imageError && (
                        <p className="text-sm text-red-700">{imageError}</p>
                    )}

                    <div className="flex gap-2">
                        <button
                            type="button"
                            onClick={insertImage}
                            disabled={
                                !prepared || imageAlt.trim() === "" || imageBusy !== null
                            }
                            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-40"
                        >
                            {imageBusy === "uploading" ? "アップロード中…" : "本文に挿入"}
                        </button>
                        <button
                            type="button"
                            onClick={closeImagePanel}
                            disabled={imageBusy === "uploading"}
                            className="rounded border border-gray-300 px-3 py-1 text-sm hover:bg-gray-100 disabled:opacity-40"
                        >
                            閉じる
                        </button>
                    </div>
                </div>
            )}

            {/* プレビュー中も textarea は残す（送信する本文を保つため） */}
            <textarea
                ref={ref}
                name="body"
                rows={16}
                value={value}
                onChange={(e) => setValue(e.target.value)}
                className={`mt-2 w-full rounded border border-gray-300 p-3 ${mode === "edit" ? "" : "hidden"
                    }`}
            />

            {mode === "preview" && (
                <div className="mt-2 min-h-[16rem] rounded border border-gray-300 p-3">
                    {value.trim() === "" ? (
                        <p className="text-gray-500">まだ何も書かれていません。</p>
                    ) : (
                        <MarkdownView>{value}</MarkdownView>
                    )}
                </div>
            )}

            <p className="mt-1 text-xs text-gray-500">
                {value.length} / {MAX_LENGTH}文字
            </p>
        </div>
    );
}