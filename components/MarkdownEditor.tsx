"use client";

import { useRef, useState } from "react";
import MarkdownView from "@/components/MarkdownView";

const MAX_LENGTH = 20000;

export default function MarkdownEditor({
    defaultValue,
}: {
    defaultValue: string;
}) {
    const [value, setValue] = useState(defaultValue);
    const [mode, setMode] = useState<"edit" | "preview">("edit");
    const ref = useRef<HTMLTextAreaElement>(null);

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

    const buttons: { label: string; title: string; onClick: () => void }[] = [
        { label: "見出し", title: "大きい見出し", onClick: () => prefixLines("## ", "見出し") },
        { label: "小見出し", title: "小さい見出し", onClick: () => prefixLines("### ", "小見出し") },
        { label: "太字", title: "太字", onClick: () => wrap("**", "太字") },
        { label: "斜体", title: "斜体", onClick: () => wrap("*", "斜体") },
        { label: "箇条書き", title: "箇条書き", onClick: () => prefixLines("- ", "項目") },
        { label: "番号リスト", title: "番号付きリスト", onClick: () => prefixLines("1. ", "項目") },
        { label: "リンク", title: "リンク（https://から始まるURL）", onClick: () => wrap("[", "リンクの文字", "](https://)") },
    ];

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