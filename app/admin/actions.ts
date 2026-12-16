"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { extractVideoId, extractStartSeconds, parseTimestamp } from "@/lib/youtube";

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
    const body = String(formData.get("body") ?? "").trim();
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

    redirect(`/wiki/${slug}`);
}