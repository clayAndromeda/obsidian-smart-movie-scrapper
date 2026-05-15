# Obsidian Smart Movie Scrapper

映画タイトルからTMDB APIで情報を取得し、ポスター画像付きのノートを自動生成するObsidianプラグイン。

## ビルド・開発コマンド

```bash
npm install          # 依存関係インストール（bash環境から実行不可、ユーザーに依頼）
npm run build        # TypeScript型チェック + esbuild本番ビルド → main.js
npm run dev          # esbuild watchモード（開発用）
npm run deploy:local # .envのOBSIDIAN_VAULT_PATHへデプロイ（main.js, manifest.json, styles.css）
```

## アーキテクチャ

- **エントリーポイント**: `src/main.ts` — SmartMovieScrapperPlugin (Obsidian Plugin継承)
- **API**: `src/tmdb-api.ts` — TMDB API v3 (api_keyによる認証、`requestUrl`でCORS回避)
- **UI**: `src/movie-search-modal.ts` — 2段階モーダル (入力Modal → 結果SuggestModal)
- **ノート生成**: `src/movie-note-creator.ts` — `{{placeholder}}` regex置換、ポスターDL
- **型定義**: `src/types.ts` — MovieSearchResult, MovieInfo, SmartMovieScrapperSettings, デフォルト値
- **設定**: `src/settings-tab.ts` — 設定タブUI

## TMDBについて

- API v3 を使用。APIキーは設定タブで入力（必須）。
- APIキーは https://www.themoviedb.org/settings/api で取得。
- `language=ja-JP` を全リクエストに付与（日本語タイトル・あらすじ取得のため）。
- 検索: `/search/movie?query=...&language=ja-JP&include_adult=false`
- 詳細: `/movie/{id}?language=ja-JP&append_to_response=credits`（監督・キャスト同時取得）
- ポスター: `https://image.tmdb.org/t/p/w500{poster_path}`

## コーディング規約

- TypeScript strict mode (`strictNullChecks: true`)
- Obsidian API の `requestUrl()` を使用（fetch禁止、CORS問題回避のため）
- 外部ライブラリは最小限（テンプレートはregex置換、ライブラリ不要）
- UIテキストは日本語
- esbuild で CommonJS にバンドル、`obsidian` は external

## 注意事項

- bash環境からnpmが使えない。`npm install` / `npm run build` 等はユーザーに手動実行を依頼すること
- `.env` にはローカルのVaultパスが入っている。コミットしないこと
- `main.js` はビルド成果物。gitignore済み
- Obsidian最低バージョン: 0.15.0
