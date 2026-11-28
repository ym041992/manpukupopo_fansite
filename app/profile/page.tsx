import { Suspense } from "react";
import { supabase } from "@/lib/supabase";

async function Profile() {
  const { data: profile, error } = await supabase
    .from("artist_profile")
    .select("name, tagline, bio, profile_facts(label, value, sort_order)")
    .eq("id", 1)
    .order("sort_order", { referencedTable: "profile_facts" })
    .maybeSingle();

  if (error) {
    return <p>エラー: {error.message}</p>;
  }

  if (!profile) {
    return <p>プロフィールがまだ登録されていません。</p>;
  }

  return (
    <>
      <h1 className="text-3xl font-bold">{profile.name}</h1>
      {profile.tagline && (
        <p className="mt-1 text-gray-600">{profile.tagline}</p>
      )}

      {profile.bio && (
        <p className="mt-6 whitespace-pre-wrap">{profile.bio}</p>
      )}

      {profile.profile_facts.length > 0 && (
        <dl className="mt-8 grid grid-cols-[8rem_1fr] gap-y-2 text-sm">
          {profile.profile_facts.map(
            (fact: { label: string; value: string }) => (
              <div key={fact.label} className="contents">
                <dt className="text-gray-500">{fact.label}</dt>
                <dd>{fact.value}</dd>
              </div>
            )
          )}
        </dl>
      )}
    </>
  );
}

export default function ProfilePage() {
  return (
    <main className="mx-auto max-w-3xl p-8">
      <Suspense fallback={<p>読み込み中…</p>}>
        <Profile />
      </Suspense>
    </main>
  );
}