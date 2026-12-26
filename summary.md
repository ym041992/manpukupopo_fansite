# ぽぽらーのわ（まんぷくぽぽ 非公式ファンサイト）開発まとめ

2026/12/27時点。引き継ぎ資料（初版〜第6版）と、共有されたコードをもとにまとめたもの。

## 1. 概要

- YouTubeチャンネル「まんぷくぽぽ」さんの非公式ファンサイト。学習を兼ねて制作中
- サイト名「ぽぽらーのわ」：ぽぽらー同士がつながる輪になれたら、という想い。ロゴはファンマークの🥟と🌕
- 公開先: https://manpukupopo-fansite.vercel.app （noindex中）
- リポジトリ: ym041992/manpukupopo_fansite（Private）、`main` へ push すると Vercel が自動デプロイ

### 技術と環境

- Next.js 16.4.6（App Router / TypeScript / Tailwind v4、Cache Components 有効）＋ Supabase
- Vercel（Hobby）。関数の地域はシドニー（syd1）。Supabase がオーストラリアのため
- Windows（PowerShell）、`C:\popo\popo-fansite`
- 環境変数は `NEXT_PUBLIC_SUPABASE_URL` と `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY` のみ（`sb_secret_` は使わない）

### 進め方の希望

日本語で、1ステップずつゆっくり。エラーは画面（ログ）をそのまま貼る。コードは、大きい変更はファイル全体、小さい変更は行単位で案内する。

## 2. 方針

- **読むだけのサイト**（本人の意向）。ログイン・編集提案・コメントは公開側に出さない。使えるのは管理者1人だけ
- wiki は「まんぷく百科事典」（URLは `/wiki`）。小さな項目も1記事ずつ立項する
- 非営利で運営する
- 許可: サムネイル画像と配信スクリーンショットは本人から直接許可を取得。キービジュアルは野ヤギさん（@meemee_yagi_san）から許諾を取得。公式の二次創作ガイドラインは確認済み

### 交流機能を再開するとき

コードとDBは残してあり、スイッチで閉じている。

1. `lib/features.ts` の `FAN_EDITING_ENABLED` を `true` にする
2. Supabase の新規ユーザー登録をオンに戻す

管理者の入口は `/owner-login`（リンクはどこにも出さない）。

## 3. ページ構成

| URL | 内容 |
| --- | --- |
| `/` | キービジュアル、配信予定、プロフィール、歴史、うた |
| `/profile` | 通常／白狼の姿の切り替え |
| `/timeline` | 年表。種別の絞り込みと検索 |
| `/music` | 歌ってみた一覧と、配信で歌った歌への入口 |
| `/music/[id]` | 曲の詳細 |
| `/music/stream-songs` | 配信で歌った歌の表（検索、種別、年代別グラフ、採点のまとめ） |
| `/wiki` | 百科事典のトップ（検索、カテゴリ、最近の更新） |
| `/wiki/all`、`/wiki/categories/[id]`、`/wiki/search` | 一覧と検索 |
| `/wiki/[slug]` | 項目ページ（概要、元配信、目次、本文、関連項目） |
| `/about` | このサイトについて |
| `/admin/pages` 以下 | 項目の作成・編集・削除・復元（管理者のみ） |

- `/admin/revisions`、`/wiki/[slug]/edit`・`history`、`auth-code-error` は旧デザインのまま（自分しか見ない、または閉じている）
- 百科事典のカテゴリ: 用語・ミーム／名場面／企画配信／ゲーム／音楽／その他・小ネタ
- 本文は Markdown。画像は自分の Storage（`wiki-images`）のものだけ表示し、生のHTMLと h1 は出さない

## 4. デザイン

| 色 | 値 | 用途 |
| --- | --- | --- |
| mint | `#bcefe8` | メイン、ナビ背景、区切り線 |
| mint-deep | `#5fa89d` | 線と飾り（文字には使わない） |
| mint-ink | `#2f7f74` | リンクの文字、フッター背景 |
| mint-pale | `#e8faf7` | フッターの文字、カード背景 |
| cream | `#fde3b0` | アクセント |
| ink | `#3a4150` | 本文 |

- フォント: Jost（英数字）、Noto Sans JP（日本語）
- 見出し: `SectionHeading`（英語を大きく細く、日本語を小さく。英語は `translate="no"`）
- カード: 枠なし、`bg-white`、`shadow-xs`、ホバーで `shadow-md`
- ボタン: ミントのピル型。保存・送信は `bg-mint-ink` ＋白文字
- ナビとハンバーガーの切り替えは `lg`（1024px）。ダークモードはなし

## 5. データベース

権限は RLS と GRANT の2段階で管理する。

- ユーザー: `profiles`、関数 `is_admin()`
- プロフィール: `artist_profile`、`profile_facts`、`profile_forms`
- 年表: `timeline_events`、`timeline_event_types`（動画・配信・記念配信・音楽・ツイート）
- 歌: `songs`、`tags`、`song_tags`、`streams`、`stream_songs`
- 百科事典: `wiki_pages`、`wiki_revisions`、`wiki_categories`、`wiki_related`
- Storage: `wiki-images`（公開、1MBまで、webpのみ、アップロードは管理者のみ）

注意点:

- `wiki_pages` の UPDATE 権限は列ごと。`slug` は変更しない
- `stream_songs` は `is_checked = true` の行だけ公開される
- `streams` と `stream_songs` は、Table Editor か SQL Editor で入力する
- 時刻は必ず `0:12:34` の形（`12:34` は12時間34分になる）

型の再生成（テーブルや列を変えたとき）:

```powershell
cmd /c "npx supabase gen types typescript --project-id <ID> > lib\database.types.ts"
```

## 6. 運用

### キャッシュ（use cache）

- 一覧や年表などは数分、wiki の項目とカテゴリは1時間（タグ `wiki`）の設計
- 管理画面で保存すると `updateTag("wiki")` で即反映。Table Editor で直した分は遅れて反映される
- 検索と管理画面はキャッシュしない

### スクリプト（`scripts/`）

| ファイル | 役割 |
| --- | --- |
| `fetch-streams.mjs` | 指定した動画を `streams` に入れるSQLを作る |
| `fetch-channel-streams.mjs` | チャンネルの配信をまとめて取得する |
| `import-stream-songs.mjs` | CSVから `stream_songs` のSQLを作る |
| `make-favicon.mjs` | `app/favicon.ico` を作る |

YouTube Data API のキーは環境変数 `YOUTUBE_API_KEY` で渡し、ファイルに保存しない。メンバー限定の配信は手で追加する。

### バックアップ

- `pg_dump`（Session pooler、publicスキーマ）で `backup/` に保存する。Git には載せない
- Storage の画像と auth のユーザーは含まれないので、別に残す
- タイミング: 歌をまとめて入力したあと、大きな機能追加の前後、ほかは月1回。PC以外にもコピーを置く

## 7. 学んだ注意点

- 新しいテーブルには GRANT と RLS が必要。後から足した列にも GRANT が要る場合がある
- 管理者が削除済みの行を読むには、専用の SELECT ポリシーが必要
- データ取得や Cookie を読む部品は `<Suspense>` で包む。ログイン状態を読む部品は先頭で `await connection()`
- `"use cache"` の中では cookies を使わない。`updateTag` は `redirect` の前に呼ぶ
- `notFound()` を Suspense 内で呼び、開発サーバーの再読み込みが止まらなくなったことがある
- ミドルウェアは `proxy.ts`。URLの `[id]` は `Number()` で変換する
- 日付は `Asia/Tokyo` を指定する
- 画像のファイル名は小文字（Vercelは大文字小文字を区別する）
- 日本語入力の変換中は、絞り込みを動かさない
- YouTube の oEmbed: 公開・限定公開=200、削除=404、非公開=403、埋め込み不可=401、存在しないID=400
- 削除の順番: `wiki_revisions` → `wiki_pages`、`stream_songs` → `streams`
- SQL Editor は、まとめて実行すると最後の結果だけ表示される
- Tailwind が効かないときは、`.next` を消して再起動する
- `.env.local` はコミットしない

## 8. 現在の課題

### コードを見て気づいた点（要確認）

- [ ] `app/wiki/categories/[id]/page.tsx`: `use cache` が入っていない
- [ ] `components/MobileMenu.tsx`: `children` を表示していないため、メニューにアカウント名が出ない
- [ ] `app/music/page.tsx`: 配信で歌った歌が上、歌ってみたが下になっている（第6版の記録とは逆。意図どおりか確認）

### 未確認・持ち越し

- [ ] `timeline_events` の id 3 の `source_url` を本物の投稿URLに直す
- [ ] 確認用の項目と画像の片づけ
- [ ] 白狼の立ち絵の差し替え（`aspect-[5/8]` の調整が必要かも）
- [ ] スマホ実機での総点検の残り
- [ ] Supabase のプラン確認（Free なら自動バックアップがない）
- [ ] noindex を外すタイミングの決定（`app/robots.ts` と `app/layout.tsx`）

## 9. 今後の候補

- 「公開中の曲を集める」処理の共通化（`lib/songs.ts` など）
- 管理画面に「キャッシュを更新する」ボタン
- 配信で歌った歌: 1,000行に近づいたら取得を分ける、重複を除いた集計、`song_id` の活用、配信ごとのセットリスト
- 使っていない画像の整理画面
- 関連項目の双方向化
- 百科事典の五十音順（読み仮名の列）
- 歌のランダム表示（オリジナル曲の目印が必要）
- ページ作成・承認をデータベース関数で1回にまとめる
- エディタの required 対応、スケルトン表示
- 項目の登録を進める
- 公開前に、別アカウントのファンに表示を確認してもらう

## 10. これまでの歩み

| 段階 | 主な内容 |
| --- | --- |
| 初版 | DB、Discordログイン、基本ページ |
| 第2版 | Vercel公開、年表の種別、Markdownエディタ |
| 第3版（12/16） | 読むだけのサイトへ方針変更、デザイン、百科事典化 |
| 第4版（12/18） | 百科事典の概要・目次・検索、about、プロフィールの姿切り替え |
| 第5版（12/20） | 歌と年表のデザイン、項目の管理画面 |
| 第6版（12/23） | 画像、内部リンク、関連項目、配信で歌った歌、キャッシュ、バックアップ |
| 第6版以降 | faviconの作成と表示確認、aboutの絵文字の権利表記を検討（外してもよさそうと判断） |
