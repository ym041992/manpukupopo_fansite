"use client";

import { useState } from "react";
import Image from "next/image";
import PlaceholderLabel from "@/components/PlaceholderLabel";

type Form = {
    id: number;
    key: string;
    name: string;
    display_name: string | null;
    tagline: string | null;
    image_path: string | null;
};

type Fact = {
    label: string;
    value: string;
    form_id: number | null;
};

export default function ProfileSwitcher({
    name,
    tagline,
    bio,
    forms,
    facts,
}: {
    name: string;
    tagline: string | null;
    bio: string | null;
    forms: Form[];
    facts: Fact[];
}) {
    const [activeKey, setActiveKey] = useState(forms[0].key);
    const activeIndex = forms.findIndex((form) => form.key === activeKey);
    const active = forms[activeIndex];

    // 全姿に共通の項目（form_id が空）と、いまの姿だけの項目を表示する
    const visibleFacts = facts.filter(
        (fact) => fact.form_id === null || fact.form_id === active.id
    );
    const shownTagline = active.tagline ?? tagline;
    const shownName = active.display_name ?? name;

    return (
        <div>
            {/* 切り替えボタン */}
            <div
                role="tablist"
                aria-label="姿の切り替え"
                className="mx-auto flex w-fit rounded-full bg-mint-pale p-1"
            >
                {forms.map((form) => {
                    const selected = form.key === activeKey;
                    return (
                        <button
                            key={form.key}
                            type="button"
                            role="tab"
                            id={`tab-${form.key}`}
                            aria-selected={selected}
                            aria-controls="profile-panel"
                            onClick={() => setActiveKey(form.key)}
                            className={`rounded-full px-6 py-2 text-sm font-medium transition-colors duration-300 motion-reduce:transition-none ${selected
                                ? "bg-mint-ink text-white"
                                : "text-mint-ink hover:bg-mint/60"
                                }`}
                        >
                            {form.name}
                        </button>
                    );
                })}
            </div>

            <div
                id="profile-panel"
                role="tabpanel"
                aria-labelledby={`tab-${activeKey}`}
                className="mt-10 md:grid md:grid-cols-[minmax(0,26rem)_1fr] md:items-start md:gap-12"
            >
                {/* 立ち絵：全部の姿を重ねて、選ばれたものだけ表示する */}
                <div className="relative mx-auto aspect-[5/8] w-full max-w-sm md:max-w-none">
                    {forms.map((form, index) => {
                        const selected = index === activeIndex;
                        // 選ばれていない姿は、左右どちらかにずれながら消える
                        const shift =
                            index < activeIndex ? "-translate-x-6" : "translate-x-6";
                        return (
                            <div
                                key={form.key}
                                aria-hidden={!selected}
                                className={`absolute inset-0 transition-all duration-500 ease-out motion-reduce:transition-none ${selected
                                    ? "translate-x-0 opacity-100"
                                    : `pointer-events-none opacity-0 ${shift}`
                                    }`}
                            >
                                {form.image_path ? (
                                    <Image
                                        src={form.image_path}
                                        alt={`${form.display_name ?? name}（${form.name}の姿）`}
                                        fill
                                        sizes="(min-width: 768px) 26rem, 24rem"
                                        className="object-contain object-bottom"
                                    />
                                ) : (
                                    <div className="flex h-full items-center justify-center rounded-lg border border-dashed border-mint-deep text-sm text-ink/70">
                                        準備中
                                    </div>
                                )}
                                <PlaceholderLabel />
                            </div>
                        );
                    })}
                </div>

                {/* 文字：姿が変わるたびに、ふわっと入れ替わる */}
                <div key={active.key} className="animate-profile-fade-in mt-8 md:mt-0">
                    <h2 className="text-3xl font-light">{shownName}</h2>
                    {shownTagline && <p className="mt-1 text-ink/70">{shownTagline}</p>}

                    {bio && (
                        <p className="mt-6 whitespace-pre-wrap text-sm leading-relaxed">
                            {bio}
                        </p>
                    )}

                    {visibleFacts.length > 0 && (
                        <dl className="mt-8 text-sm">
                            {visibleFacts.map((fact) => (
                                <div
                                    key={`${fact.form_id ?? "common"}-${fact.label}`}
                                    className="flex gap-4 border-b border-mint py-2"
                                >
                                    <dt className="w-28 shrink-0 text-ink/70">
                                        {fact.label}
                                    </dt>
                                    <dd>{fact.value}</dd>
                                </div>
                            ))}
                        </dl>
                    )}
                </div>
            </div>
        </div>
    );
}