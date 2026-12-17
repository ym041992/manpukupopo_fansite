import {
    faYoutube,
    faXTwitter,
    faBuildAwesome,
} from "@fortawesome/free-brands-svg-icons";
import { faTowerBroadcast, faMusic } from "@fortawesome/free-solid-svg-icons";
import type { IconDefinition } from "@fortawesome/fontawesome-svg-core";

// 種別ごとのアイコン（DBの種別の名前と一致させる）
export const TYPE_ICONS: Record<string, IconDefinition> = {
    動画: faYoutube,
    配信: faTowerBroadcast,
    記念配信: faBuildAwesome,
    音楽: faMusic,
    ツイート: faXTwitter,
};