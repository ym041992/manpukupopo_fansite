import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";
import LoginButton from "./LoginButton";
import LogoutButton from "./LogoutButton";
import { FAN_EDITING_ENABLED } from "@/lib/features";

export default async function AuthStatus({ place }: { place: "top" | "footer" }) {
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    const claims = data?.claims;

    // ログインしていないとき：スイッチが入っているときだけ、フッターにログインボタンを出す
    if (!claims) {
        return place === "footer" && FAN_EDITING_ENABLED ? <LoginButton /> : null;
    }

    // ログインしているとき：フッターには何も出さない
    if (place === "footer") {
        return null;
    }

    const { data: me } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", claims.sub)
        .maybeSingle();

    const name =
        claims.user_metadata?.full_name ?? claims.user_metadata?.name ?? "ファン";

    return (
        <div className="order-first bg-ink text-mint-pale">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center gap-x-4 gap-y-1 px-4 py-1 text-xs">
                <span>{name} さん</span>
                {me?.role === "admin" && (
                    <>
                        <Link href="/admin/revisions" className="underline hover:no-underline">
                            承認待ち
                        </Link>
                        <Link href="/admin/pages" className="underline hover:no-underline">
                            項目の管理
                        </Link>
                        <Link href="/admin/pages/new" className="underline hover:no-underline">
                            ページ作成
                        </Link>
                    </>
                )}
                <div className="ml-auto">
                    <LogoutButton />
                </div>
            </div>
        </div>
    );
}