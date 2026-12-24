import Link from "next/link";

export const metadata = {
    title: "このサイトについて",
};

// 運営者のXのURLを入れてください（例: "https://x.com/アカウント名"）
// 空のままだと、リンクなしの文章として表示されます
const OPERATOR_X_URL = "https://x.com/sit7a";

const headingClass = "mb-3 border-b border-mint pb-1 text-xl font-light";
const textClass = "space-y-3 text-base leading-relaxed";

export default function AboutPage() {
    return (
        <main className="mx-auto w-full max-w-3xl p-8">
            <div className="mb-12 text-center">
                <p className="text-sm tracking-widest text-ink/70">ABOUT</p>
                <h1 className="mt-1 text-3xl font-light">このサイトについて</h1>
            </div>

            <div className="space-y-12">
                <section className="mt-4">
                    <h2 className={headingClass}>サイトの目的・思い</h2>
                    <div className={textClass}>
                        <p>
                            このサイト「ぽぽらーのわ」は、まんぷくぽぽさんを応援するファンによる、非公式のファンサイトです。
                        </p>
                        <p>
                            サイト名には、「ぽぽらー同士がつながる輪になれたら」「和を大切にしながら、みんなでまんぷくぽぽさんを応援できる場になれたら」という想いを込めました。
                        </p>
                        <p>
                            ロゴはファンマークの🥟と🌕️を使い、ロゴ全体が輪になるようなイメージで制作しました。
                        </p>
                    </div>
                </section>

                <section className="mt-4">
                    <h2 className={headingClass}>非公式であることの再確認</h2>
                    <div className={textClass}>
                        <p>
                            当サイトは、まんぷくぽぽさん本人とは一切関係のない、ファンが個人で運営する非公式サイトです。
                        </p>
                        <p>
                            配信スケジュールのサムネイルや一部の動画サムネイルの使用については本人より許可をいただいていますが、サイト全体の内容や表現について、本人や関係者が関与・監修しているものではありません。
                        </p>
                    </div>
                </section>

                <section className="mt-4">
                    <h2 className={headingClass}>謝辞</h2>
                    <div className={textClass}>
                        <p>
                            日々の配信や活動を通して、多くのぽぽらーに楽しい時間を届けてくださっているまんぷくぽぽさんに、心より感謝いたします。また、本サイトの制作を快くご了承いただいたことにも、深く御礼申し上げます。
                        </p>
                        <p>
                            キービジュアルを描いてくださった野ヤギ（
                            <a
                                href="https://x.com/meemee_yagi_san"
                                target="_blank"
                                rel="noopener noreferrer"
                                className="text-mint-ink hover:underline"
                            >
                                @meemee_yagi_san
                            </a>
                            ）さんをはじめ、サイト制作にあたりご協力いただいた方々にも、あわせてお礼申し上げます。
                        </p>
                    </div>
                </section>

                <section className="mt-4">
                    <h2 className={headingClass}>運営方針</h2>
                    <ul className="list-disc space-y-2 pl-5 text-base leading-relaxed">
                        <li>
                            当サイトは非営利で運営しています。アフィリエイトを含む営利目的の運営は行っていません。
                        </li>
                        <li>
                            まんぷくぽぽさんの活動とは関係のない外部サイトやサービスへの誘導は控えています。
                        </li>
                        <li>
                            本人からの意向を尊重し、掲示板やコメント欄など、閲覧者同士が交流できる機能は設置していません。
                        </li>
                    </ul>
                </section>

                <section className="mt-4">
                    <h2 className={headingClass}>お問い合わせ</h2>
                    <div className={textClass}>
                        <p>
                            誤った情報の指摘や、サイトに載せた方が良い情報などがございましたら、
                            {OPERATOR_X_URL ? (
                                <a
                                    href={OPERATOR_X_URL}
                                    target="_blank"
                                    rel="noopener noreferrer"
                                    className="text-mint-ink hover:underline"
                                >
                                    運営者のX（旧Twitter）
                                </a>
                            ) : (
                                "運営者のX（旧Twitter）"
                            )}
                            のDMにてご連絡ください。
                        </p>
                        <p>
                            いただいた内容は、可能な限り速やかに事実確認を行ったうえで修正いたします。また、新しい情報についても、個人で対応できる範囲でサイトへ反映するよう努めます。
                        </p>
                        <p>
                            ただし、すべてのご連絡に返信できない場合や、反映までにお時間をいただく場合がございます。あらかじめご了承ください。
                        </p>
                    </div>
                </section>

            </div>

            <p className="mt-12 text-center text-sm">
                <Link href="/" className="text-mint-ink hover:underline">
                    ← トップページに戻る
                </Link>
            </p>
        </main>
    );
}