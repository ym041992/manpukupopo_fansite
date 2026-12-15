import KeyVisual from "@/components/KeyVisual";
import LiveSchedule from "@/components/LiveSchedule";
import ProfileSection from "@/components/ProfileSection";
import HistorySection from "@/components/HistorySection";
import MusicSection from "@/components/MusicSection";

export default function Home() {
    return (
        <>
            <KeyVisual />
            <main className="mx-auto max-w-3xl px-8 pb-8 pt-16">
                <h1 className="sr-only">まんぷくぽぽ ファンサイト ぽぽらーのわ</h1>
                <div className="space-y-20">
                    <LiveSchedule />
                    <ProfileSection />
                    <HistorySection />
                    <MusicSection />
                </div>
            </main>
        </>
    );
}