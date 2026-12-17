import Link from "next/link";
import { connection } from "next/server";
import { createClient } from "@/lib/supabase/server";

export default async function AdminEditLink({ slug }: { slug: string }) {
    await connection();

    const supabase = await createClient();
    const { data } = await supabase.auth.getClaims();
    if (!data?.claims) {
        return null;
    }

    const { data: me } = await supabase
        .from("profiles")
        .select("role")
        .eq("id", data.claims.sub)
        .maybeSingle();

    if (me?.role !== "admin") {
        return null;
    }

    return (
        <p className="mt-2 text-sm">
            <Link
                href={`/admin/pages/${encodeURIComponent(slug)}/edit`}
                className="text-mint-ink hover:underline"
            >
                ✎ この項目を編集（管理者）
            </Link>
        </p>
    );
}