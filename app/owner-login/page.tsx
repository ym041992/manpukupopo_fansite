import LoginButton from "@/components/LoginButton";

export const metadata = {
    robots: { index: false, follow: false },
};

export default function OwnerLoginPage() {
    return (
        <main className="mx-auto max-w-3xl p-8">
            <h1 className="mb-4 text-xl font-light">管理者ログイン</h1>
            <LoginButton />
        </main>
    );
}