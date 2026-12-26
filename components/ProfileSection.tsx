import { Suspense } from "react";
import Link from "next/link";
import Image from "next/image";
import { supabase } from "@/lib/supabase";
import SectionHeading from "./SectionHeading";
import { cacheLife, cacheTag } from "next/cache";
import PlaceholderLabel from "@/components/PlaceholderLabel";

// トップページに出す項目の数
const TOP_FACTS = 5;
// トップページに出す姿（まんぷくぽぽさんなら1、白狼ぽぽさんなら2）
const TOP_FORM_ID = 1;

type ProfileFact = {
    label: string;
    value: string;
    sort_order: number | null;
    form_id: number | null;
};

async function ProfileContent() {
    "use cache";
    cacheLife("minutes");
    cacheTag("profile");

    const { data: profile, error } = await supabase
        .from("artist_profile")
        .select("name, tagline, profile_facts(label, value, sort_order, form_id)")
        .eq("id", 1)
        .or(`form_id.eq.${TOP_FORM_ID},form_id.is.null`, {
            referencedTable: "profile_facts",
        })
        .order("sort_order", { referencedTable: "profile_facts" })
        .maybeSingle();

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!profile) {
        return <p>プロフィールがまだ登録されていません。</p>;
    }

    const allFacts = (profile.profile_facts ?? []) as ProfileFact[];
    const facts = allFacts
        .filter((fact) => fact.form_id === TOP_FORM_ID || fact.form_id === null)
        .slice(0, TOP_FACTS);

    return (
        <div className="grid items-center gap-8 md:grid-cols-2">
            <div className="relative h-80 w-full">
                <Image
                    src="/popo-image.png"
                    alt="まんぷくぽぽさんのイラスト（仮）"
                    fill
                    sizes="(min-width: 768px) 50vw, 100vw"
                    className="object-contain"
                />
                <PlaceholderLabel />
            </div>

            <div>
                {profile.tagline && <p className="text-center text-sm">{profile.tagline}</p>}
                <h3 className="text-center mt-1 text-3xl font-light">{profile.name}</h3>

                {facts.length > 0 ? (
                    <dl className="mt-6 grid grid-cols-[7rem_1fr] gap-y-3 text-sm">
                        {facts.map((fact, index) => (
                            <div key={`${fact.label}-${index}`} className="contents">
                                <dt className="text-ink/70">{fact.label}</dt>
                                <dd>{fact.value}</dd>
                            </div>
                        ))}
                    </dl>
                ) : (
                    <p className="mt-6 text-center text-sm text-ink/70">
                        表示できるプロフィール項目がありません。
                    </p>
                )}

                <p className="mt-6 text-right text-sm">
                    <Link href="/profile" className="text-mint-ink hover:underline">
                        詳しく見る <span aria-hidden="true">▶</span>
                    </Link>
                </p>
            </div>
        </div>
    );
}

export default function ProfileSection() {
    return (
        <section>
            <SectionHeading en="Profile" ja="プロフィール" />
            <Suspense fallback={<p>読み込み中…</p>}>
                <ProfileContent />
            </Suspense>
        </section>
    );
}