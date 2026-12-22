import { Suspense } from "react";
import { supabase } from "@/lib/supabase";
import SectionHeading from "@/components/SectionHeading";
import ProfileSwitcher from "@/components/ProfileSwitcher";
import { cacheLife, cacheTag } from "next/cache";

async function Profile() {
    "use cache";
    cacheLife("minutes");
    cacheTag("profile");

    const { data: profile, error } = await supabase
        .from("artist_profile")
        .select(
            "name, tagline, bio, profile_forms(id, key, name, display_name, tagline, image_path, sort_order), profile_facts(label, value, sort_order, form_id)"
        )
        .eq("id", 1)
        .order("sort_order", { referencedTable: "profile_forms" })
        .order("sort_order", { referencedTable: "profile_facts" })
        .maybeSingle();

    if (error) {
        return <p>エラー: {error.message}</p>;
    }

    if (!profile) {
        return <p>プロフィールがまだ登録されていません。</p>;
    }

    if (profile.profile_forms.length === 0) {
        return <p>姿の情報がまだ登録されていません。</p>;
    }

    return (
        <ProfileSwitcher
            name={profile.name}
            tagline={profile.tagline}
            bio={profile.bio}
            forms={profile.profile_forms}
            facts={profile.profile_facts}
        />
    );
}

export default function ProfilePage() {
    return (
        <main className="mx-auto w-full max-w-4xl p-8">
            <h1 className="sr-only">プロフィール</h1>
            <SectionHeading en="Profile" ja="プロフィール" />
            <Suspense fallback={<p>読み込み中…</p>}>
                <Profile />
            </Suspense>
        </main>
    );
}