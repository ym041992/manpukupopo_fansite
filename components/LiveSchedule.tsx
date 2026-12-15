import SectionHeading from "./SectionHeading";

const SCHEDULE_VIDEO_ID = "6lbKzBmKsyc";

export default function LiveSchedule() {
    return (
        <section>
            <SectionHeading en="Live schedule" ja="配信予定" />
            <a
                href={`https://www.youtube.com/watch?v=${SCHEDULE_VIDEO_ID}`}
                target="_blank"
                rel="noopener noreferrer"
            >
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                    src={`https://i.ytimg.com/vi/${SCHEDULE_VIDEO_ID}/maxresdefault.jpg`}
                    alt="今週の配信スケジュール（YouTubeで見る）"
                    width={1280}
                    height={720}
                    className="mx-auto w-full max-w-2xl rounded-lg"
                />
            </a>
        </section>
    );
}