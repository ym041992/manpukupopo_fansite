"use server";

import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { canUseEditing } from "@/lib/access";

export async function proposeEdit(formData: FormData) {
    const slug = String(formData.get("slug") ?? "");
    const body = String(formData.get("body") ?? "").trim();

    const supabase = await createClient();
    if (!(await canUseEditing(supabase))) {
        redirect("/wiki");
    }

    // 対象のページがあるか確認する
    const { data: page } = await supabase
        .from("wiki_pages")
        .select("id, slug")
        .eq("slug", slug)
        .maybeSingle();

    if (!page) {
        redirect("/wiki");
    }

    const base = `/wiki/${page.slug}`;

    // ログインしているか確認する（getClaimsで検証）
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;

    if (!userId) {
        redirect(`${base}/edit`);
    }

    // 空、または長すぎる本文は受け付けない
    if (body.length === 0 || body.length > 20000) {
        redirect(`${base}/edit?error=1`);
    }

    // 未承認の版として保存する
    const { error } = await supabase.from("wiki_revisions").insert({
        page_id: page.id,
        body,
        edited_by: userId,
        status: "pending",
    });

    if (error) {
        console.error(error.message);
        redirect(`${base}/edit?error=1`);
    }

    redirect(`${base}?proposed=1`);
}