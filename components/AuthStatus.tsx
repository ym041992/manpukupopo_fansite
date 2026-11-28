import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import LoginButton from "./LoginButton";
import LogoutButton from "./LogoutButton";

export default async function AuthStatus() {
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;

    if (!claims) {
        return <LoginButton />;
    }

    const { data: me } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", claims.sub)
        .maybeSingle();

    const name =
        claims.user_metadata?.full_name ?? claims.user_metadata?.name ?? "ファン";

    return (
        <div className="flex items-center gap-3 text-sm">
            {me?.role === "admin" && (
                <>
                    <Link href="/admin/revisions" className="text-blue-600 hover:underline">
                        承認待ち
                    </Link>
                    <Link href="/admin/pages/new" className="text-blue-600 hover:underline">
                        ページ作成
                    </Link>
                </>
            )}
            <span>{name}</span>
            <LogoutButton />
        </div>
    );
}