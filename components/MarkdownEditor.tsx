"use client";

import { useEffect, useRef, useState } from "react";
import MarkdownView from "@/components/MarkdownView";
import { createClient } from "@/lib/supabase/client";

const MAX_LENGTH = 20000;

type LinkablePage = { slug: string; title: string };

// 検索用：全角半角・大文字小文字の違いをそろえる
function normalize(text: string) {
    return text.normalize("NFKC").toLowerCase();
}

export default function MarkdownEditor({
    defaultValue,
}: {
    defaultValue: string;
}) {
    const [value, setValue] = useState(defaultValue);
    const [mode, setMode] = useState<"edit" | "preview">("edit");
    const ref = useRef<HTMLTextAreaElement>(null);

    // 内部リンク挿入パネル
    const [linkPanelOpen, setLinkPanelOpen] = useState(false);
    const [linkQuery, setLinkQuery] = useState("");
    const [linkablePages, setLinkablePages] = useState<LinkablePage[] | null>(null);
    const [linkError, setLinkError] = useState<string | null>(null);
    // パネルを開いた時点の選択範囲（入力欄に移るとテキストエリアの選択が見えなくなるため保存）
    const savedSelection = useRef<{ s: number; e: number } | null>(null);

    // パネルを初めて開いたときに、公開中の項目の一覧を取得する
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

    // 「内部リンク」ボタン：パネルを開閉する（開くときに選択範囲を保存）
    function toggleLinkPanel() {
        if (linkPanelOpen) {
            setLinkPanelOpen(false);
            return;
        }
        const el = ref.current;
        if (el) {
            savedSelection.current = { s: el.selectionStart, e: el.selectionEnd };
        }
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

    const buttons: { label: string; title: string; onClick: () => void }[] = [
        { label: "見出し", title: "大きい見出し", onClick: () => prefixLines("## ", "見出し") },
        { label: "小見出し", title: "小さい見出し", onClick: () => prefixLines("### ", "小見出し") },
        { label: "太字", title: "太字", onClick: () => wrap("**", "太字") },
        { label: "斜体", title: "斜体", onClick: () => wrap("*", "斜体") },
        { label: "箇条書き", title: "箇条書き", onClick: () => prefixLines("- ", "項目") },
        { label: "番号リスト", title: "番号付きリスト", onClick: () => prefixLines("1. ", "項目") },
        { label: "外部リンク", title: "外部サイトへのリンク（https://から始まるURL）", onClick: () => wrap("[", "リンクの文字", "](https://)") },
        { label: "内部リンク", title: "百科事典の別の項目へのリンク", onClick: toggleLinkPanel },
    ];

    // 検索の絞り込み（空欄のときは全件）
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
                {value.length} / {MAX_LENGTH}文字　画像は表示されません。
            </p>
        </div>
    );
}