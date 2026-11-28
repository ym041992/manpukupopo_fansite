import Link from "next/link";

export default function AuthCodeErrorPage() {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <h1 className="text-xl font-bold">ログインに失敗しました</h1>
            <p className="mt-2">お手数ですが、もう一度お試しください。</p>
            <Link href="/" className="mt-4 inline-block text-blue-600 hover:underline">
                トップページに戻る
            </Link>
        </main>
    );
}