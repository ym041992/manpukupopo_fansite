import { createClient } from "@/lib/supabase/server";
import { FAN_EDITING_ENABLED } from "@/lib/features";

type Supabase = Awaited<ReturnType<typeof createClient>>;

// ログイン中の人が管理者かどうか
export async function isAdmin(supabase: Supabase) {
    const { data } = await supabase.auth.getClaims();
    const userId = data?.claims?.sub;
    if (!userId) {
        return false;
    }

    const { data: me } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", userId)
        .maybeSingle();

    return me?.role === "admin";
}

// 編集まわりを使ってよいか（スイッチが入っているか、管理者のとき）
export async function canUseEditing(supabase: Supabase) {
    if (FAN_EDITING_ENABLED) {
        return true;
    }
    return isAdmin(supabase);
}