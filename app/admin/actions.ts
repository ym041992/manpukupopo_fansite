"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { extractVideoId, extractStartSeconds, parseTimestamp } from "@/lib/youtube";
import { updateTag } from "next/cache";

// 管理者であることを確認する（違えばトップへ）
async function requireAdmin() {
    const supabase = await createClient();

    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;
    if (!userId) {
        redirect("/");
    }

    const { data: profile } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

    if (profile?.role !== "admin") {
        redirect("/");
    }

    return supabase;
}

// 関連項目の上限
const MAX_RELATED = 10;

// フォームから、関連項目のIDを取り出す（数字だけ・重複なし・上限まで。選んだ順を保つ）
function parseRelatedIds(formData: FormData): number[] {
    const ids: number[] = [];
    for (const raw of formData.getAll("related_page_id")) {
        const id = Number(raw);
        if (Number.isInteger(id) && id > 0 && !ids.includes(id)) {
            ids.push(id);
        }
    }
    return ids.slice(0, MAX_RELATED);
}

// 関連項目を保存する。成功したら true
// 先に「新しい組み合わせ」を追加・更新してから、一覧にないものを消す
// （途中で失敗しても、関連が全部消えることはない）
async function saveRelated(
    supabase: Awaited<ReturnType<typeof requireAdmin>>,
    pageId: number,
    relatedIds: number[]
): Promise<boolean> {
    // 自分自身は含めない
    const ids = relatedIds.filter((id) => id !== pageId);

    if (ids.length > 0) {
        const { error: upsertError } = await supabase.from("wiki_related").upsert(
            ids.map((relatedId, index) => ({
                page_id: pageId,
                related_page_id: relatedId,
                sort_order: index,
            })),
            { onConflict: "page_id,related_page_id" }
        );
        if (upsertError) {
            console.error(upsertError.message);
            return false;
        }
    }

    // 一覧に入っていないものを消す（一覧が空なら、この項目の関連を全部消す）
    let deleteQuery = supabase.from("wiki_related").delete().eq("page_id", pageId);
    if (ids.length > 0) {
        deleteQuery = deleteQuery.not(
            "related_page_id",
            "in",
            `(${ids.join(",")})`
        );
    }
    const { error: deleteError } = await deleteQuery;
    if (deleteError) {
        console.error(deleteError.message);
        return false;
    }

    return true;
}

export async function reviewRevision(formData: FormData) {
    const supabase = await requireAdmin();

    const revisionId = Number(formData.get("revision_id"));
    const decision = String(formData.get("decision"));

    if (
        !Number.isInteger(revisionId) ||
        (decision !== "approve" && decision !== "reject")
    ) {
        redirect("/admin/revisions");
    }

    const { data: revision } = await supabase
        .from("wiki_revisions")
        .select("id, page_id")
        .eq("id", revisionId)
        .maybeSingle();

    if (!revision) {
        redirect("/admin/revisions");
    }

    // 1. 版の状態を変える
    const { error } = await supabase
        .from("wiki_revisions")
        .update({ status: decision === "approve" ? "approved" : "rejected" })
        .eq("id", revisionId);

    if (error) {
        console.error(error.message);
        redirect("/admin/revisions");
    }

    // 2. 承認なら、ページの「現在の版」を差し替える
    if (decision === "approve") {
        const { error: pageError } = await supabase
            .from("wiki_pages")
            .update({ current_revision_id: revisionId })
            .eq("id", revision.page_id);

        if (pageError) {
            console.error(pageError.message);
        }
    }
    updateTag("wiki");

    redirect("/admin/revisions");
}

export async function restoreRevision(formData: FormData) {
    const supabase = await requireAdmin();

    const revisionId = Number(formData.get("revision_id"));
    if (!Number.isInteger(revisionId)) {
        redirect("/wiki");
    }

    const { data: revision } = await supabase
        .from("wiki_revisions")
        .select("id, page_id, status, wiki_pages!page_id(slug)")
        .eq("id", revisionId)
        .maybeSingle();

    // 承認済みの版にだけ戻せる
    if (!revision || revision.status !== "approved") {
        redirect("/wiki");
    }

    const { error } = await supabase
        .from("wiki_pages")
        .update({ current_revision_id: revision.id })
        .eq("id", revision.page_id);

    if (error) {
        console.error(error.message);
    }

    updateTag("wiki");

    redirect(`/wiki/${revision.wiki_pages?.slug}/history`);
}

export async function createPage(formData: FormData) {
    const supabase = await requireAdmin();

    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    if (!userId) {
        redirect("/");
    }

    const slug = String(formData.get("slug") ?? "").trim();
    const title = String(formData.get("title") ?? "").trim();
    const body = String(formData.get("body") ?? "")
        .replace(/\r\n/g, "\n")
        .trim();
    const summary = String(formData.get("summary") ?? "").trim();

    // 入力の確認（slugは小文字・数字・ハイフンだけ）
    const slugOk = /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(slug) && slug.length <= 60;
    const titleOk = title.length > 0 && title.length <= 100;
    const bodyOk = body.length > 0 && body.length <= 20000;
    const summaryOk = summary.length <= 200;

    // カテゴリ（空なら未分類）
    const categoryRaw = String(formData.get("category_id") ?? "");
    const categoryId = categoryRaw === "" ? null : Number(categoryRaw);
    const categoryOk = categoryId === null || Number.isInteger(categoryId);

    // 元配信（すべて任意）
    const sourceUrl = String(formData.get("source_url") ?? "").trim();
    const sourceTime = String(formData.get("source_time") ?? "").trim();
    const sourceLabel = String(formData.get("source_label") ?? "").trim();
    const labelOk = sourceLabel.length <= 100;

    if (!slugOk || !titleOk || !bodyOk || !categoryOk || !labelOk) {
        redirect("/admin/pages/new?error=invalid");
    }
    if (!summaryOk) {
        redirect("/admin/pages/new?error=summary");
    }

    let videoId: string | null = null;
    let startSeconds: number | null = null;

    if (sourceUrl !== "") {
        videoId = extractVideoId(sourceUrl);
        if (!videoId) {
            redirect("/admin/pages/new?error=source");
        }
        startSeconds = extractStartSeconds(sourceUrl);
    }

    if (sourceTime !== "") {
        const parsed = parseTimestamp(sourceTime);
        // 開始時間は、元配信のURLがあるときだけ入れられる
        if (parsed === null || !videoId) {
            redirect("/admin/pages/new?error=time");
        }
        startSeconds = parsed;
    }

    // 1. ページを作る
    const { data: page, error: pageError } = await supabase
        .from("wiki_pages")
        .insert({
            slug,
            title,
            summary: summary === "" ? null : summary,
            category_id: categoryId,
            source_video_id: videoId,
            source_start_seconds: startSeconds,
            source_label: sourceLabel === "" ? null : sourceLabel,
        })
        .select("id")
        .single();

    if (pageError) {
        // 23505 は「すでに同じ値がある」（slugの重複）
        redirect(
            pageError.code === "23505"
                ? "/admin/pages/new?error=duplicate"
                : "/admin/pages/new?error=invalid"
        );
    }

    // 2. 最初の版を、未承認で追加する
    const { data: revision, error: revisionError } = await supabase
        .from("wiki_revisions")
        .insert({
            page_id: page.id,
            body,
            edited_by: userId,
            status: "pending",
        })
        .select("id")
        .single();

    if (revisionError) {
        console.error(revisionError.message);
        redirect("/admin/pages/new?error=invalid");
    }

    // 3. 管理者の権限で、承認済みにする
    await supabase
        .from("wiki_revisions")
        .update({ status: "approved" })
        .eq("id", revision.id);

    // 4. ページの「現在の版」に指定する
    await supabase
        .from("wiki_pages")
        .update({ current_revision_id: revision.id })
        .eq("id", page.id);

    // 5. 関連項目を保存する（失敗しても項目は作成済みなので、修正画面で知らせる）
    const relatedOk = await saveRelated(supabase, page.id, parseRelatedIds(formData));
    updateTag("wiki");
    if (!relatedOk) {
        redirect(`/admin/pages/${encodeURIComponent(slug)}/edit?error=related`);
    }

    redirect(`/wiki/${slug}`);
}
export async function updatePage(formData: FormData) {
    const supabase = await requireAdmin();

    const { data: claimsData } = await supabase.auth.getClaims();
    const userId = claimsData?.claims?.sub;
    if (!userId) {
        redirect("/");
    }

    const slug = String(formData.get("slug") ?? "").trim();
    const editPath = `/admin/pages/${encodeURIComponent(slug)}/edit`;

    // 対象の項目と、いまの本文を取得する
    const { data: page } = await supabase
        .from("wiki_pages")
        .select(
            "id, slug, current_revision:wiki_revisions!current_revision_id(body)"
        )
        .eq("slug", slug)
        .maybeSingle();

    if (!page) {
        redirect("/wiki");
    }

    const title = String(formData.get("title") ?? "").trim();
    const summary = String(formData.get("summary") ?? "").trim();
    const body = String(formData.get("body") ?? "")
        .replace(/\r\n/g, "\n")
        .trim();

    const titleOk = title.length > 0 && title.length <= 100;
    const bodyOk = body.length > 0 && body.length <= 20000;
    const summaryOk = summary.length <= 200;

    const categoryRaw = String(formData.get("category_id") ?? "");
    const categoryId = categoryRaw === "" ? null : Number(categoryRaw);
    const categoryOk = categoryId === null || Number.isInteger(categoryId);

    const sourceUrl = String(formData.get("source_url") ?? "").trim();
    const sourceTime = String(formData.get("source_time") ?? "").trim();
    const sourceLabel = String(formData.get("source_label") ?? "").trim();
    const labelOk = sourceLabel.length <= 100;

    if (!titleOk || !bodyOk || !categoryOk || !labelOk) {
        redirect(`${editPath}?error=invalid`);
    }
    if (!summaryOk) {
        redirect(`${editPath}?error=summary`);
    }

    let videoId: string | null = null;
    let startSeconds: number | null = null;

    if (sourceUrl !== "") {
        videoId = extractVideoId(sourceUrl);
        if (!videoId) {
            redirect(`${editPath}?error=source`);
        }
        startSeconds = extractStartSeconds(sourceUrl);
    }

    if (sourceTime !== "") {
        const parsed = parseTimestamp(sourceTime);
        // 開始時間は、元配信のURLがあるときだけ入れられる
        if (parsed === null || !videoId) {
            redirect(`${editPath}?error=time`);
        }
        startSeconds = parsed;
    }

    // 1. 本文が変わったときだけ、新しい版を追加して承認済みにする
    const currentBody = (page.current_revision?.body ?? "")
        .replace(/\r\n/g, "\n")
        .trim();

    let newRevisionId: number | null = null;

    if (body !== currentBody) {
        const { data: revision, error: revisionError } = await supabase
            .from("wiki_revisions")
            .insert({
                page_id: page.id,
                body,
                edited_by: userId,
                status: "pending",
            })
            .select("id")
            .single();

        if (revisionError) {
            console.error(revisionError.message);
            redirect(`${editPath}?error=save`);
        }

        const { error: approveError } = await supabase
            .from("wiki_revisions")
            .update({ status: "approved" })
            .eq("id", revision.id);

        if (approveError) {
            console.error(approveError.message);
            redirect(`${editPath}?error=save`);
        }

        newRevisionId = revision.id;
    }

    // 2. 項目の情報と「現在の版」を、1回の更新でまとめて書き換える
    const { error: pageError } = await supabase
        .from("wiki_pages")
        .update({
            title,
            summary: summary === "" ? null : summary,
            category_id: categoryId,
            source_video_id: videoId,
            source_start_seconds: startSeconds,
            source_label: sourceLabel === "" ? null : sourceLabel,
            ...(newRevisionId !== null
                ? { current_revision_id: newRevisionId }
                : {}),
        })
        .eq("id", page.id);

    if (pageError) {
        console.error(pageError.message);
        redirect(`${editPath}?error=save`);
    }

    // 3. 関連項目を保存する
    const relatedOk = await saveRelated(supabase, page.id, parseRelatedIds(formData));
    updateTag("wiki");
    if (!relatedOk) {
        redirect(`${editPath}?error=related`);
    }

    redirect(`${editPath}?saved=1`);
}
export async function softDeletePage(formData: FormData) {
    const supabase = await requireAdmin();

    const slug = String(formData.get("slug") ?? "").trim();
    if (slug === "") {
        redirect("/admin/pages");
    }

    const { error } = await supabase
        .from("wiki_pages")
        .update({ deleted_at: new Date().toISOString() })
        .eq("slug", slug);

    if (error) {
        console.error(error.message);
        redirect("/admin/pages?error=1");
    }

    updateTag("wiki");
    redirect("/admin/pages?deleted=1");
}

export async function restorePage(formData: FormData) {
    const supabase = await requireAdmin();

    const slug = String(formData.get("slug") ?? "").trim();
    if (slug === "") {
        redirect("/admin/pages");
    }

    const { error } = await supabase
        .from("wiki_pages")
        .update({ deleted_at: null })
        .eq("slug", slug);

    if (error) {
        console.error(error.message);
        redirect("/admin/pages?error=1");
    }

    updateTag("wiki");
    redirect("/admin/pages?restored=1");
}