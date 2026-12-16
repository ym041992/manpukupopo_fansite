import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export default async function AccountName() {
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;

    // ログインしていないときは何も出さない
    if (!claims) {
        return null;
    }

    const name =
        claims.user_metadata?.full_name ?? claims.user_metadata?.name ?? "ファン";

    return (
        <p className="border-t border-mint-deep/30 px-6 py-3 text-sm">{name} さん</p>
    );
}