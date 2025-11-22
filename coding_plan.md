# KTNK Lab 実装計画（開発順序）

1. プロジェクト土台の整備  
   - Vite + TypeScript プロジェクトを初期化し、`src/app`, `src/platform`, `src/modules`, `src/shared` ディレクトリを作成。  
   - エントリーポイント `src/main.ts` を用意し、後続のルーター接続先となる `#app-root` を構成。

2. 型と契約の定義（先に固定）  
   - 要件記載の `PlatformApi` / `PlatformStorage` / `PlatformLogger` / `PlatformUiApi` / `PlatformHttpApi` 型を `src/platform/PlatformApi.ts` に定義。  
   - `ModuleType` と `ModuleMeta` を `src/platform/ModuleMeta.ts` としてまとめ、`module.json` の必須・任意プロパティを反映。

3. Platform レイヤの実装  
   - Storage: `LocalStorageImpl` を `src/platform/StorageImpl.ts` に実装し、キーを `{moduleId}:{key}` で名前空間分離。  
   - Logger: `console.log` ベースの `createLogger` を `src/platform/LoggerImpl.ts` に実装。  
   - UI API: `createCanvas2D`/`createCanvasWebGL`/`createCodeEditor`/`createControlPanel` を `src/platform/UiImpl.ts` に実装（初版は `<canvas>` + `<textarea>` ベース）。  
   - HTTP: プレースホルダの `createHttpApi` を `src/platform/HttpImpl.ts` に用意（未使用でも型を返す）。  
   - これらを束ねる `createPlatformApi(moduleId)` を `src/platform/PlatformApiFactory.ts` に実装。

4. Module 管理基盤  
   - `import.meta.glob` を用いた `ModuleRegistry` を `src/platform/ModuleRegistry.ts` に実装し、`src/modules/**/module.json` を eager 取得。  
   - 取得時に `id` 重複チェックとエラーログを行い、`getAll`/`getVisible`/`findById` を提供。  
   - `ModuleLoader` を `src/platform/ModuleLoader.ts` に実装し、`meta.entry` を dynamic import して `ModuleEntry` を返す（default/export を両対応）。

5. 共通ユーティリティとスタイル基盤  
   - `src/shared/dom.ts` にシンプルな要素生成・クラス付与ヘルパーを用意。  
   - ベーススタイル（ヘッダー・メインレイアウト・カード・ボタン・バッジなど）を `src/app/styles.css` に定義し、全ページで共有。

6. ルーティングとレイアウト  
   - ハッシュベースの `Router` を `src/app/router.ts` に実装し、`home` / `module-list` / `module-host` を解釈。  
   - ルートレイアウト `view-root.ts` を作成し、ヘッダー（タイトル＋ナビリンク）とページ領域 `<div id="page-root">` を構成。

7. ページ実装（画面ごと）  
   - `HomePage`: 簡易説明と「モジュール一覧へ」導線を表示。  
   - `ModuleListPage`: `ModuleRegistry.getVisible()` をカードで描画し、type フィルタ（任意）を実装。  
   - `ModuleHostPage`: ルートから `moduleId` を受け取り、`ModuleRegistry.findById` → `ModuleLoader.load` → `createPlatformApi` → `ModuleEntry(root, api)` の順に実行し、`try/catch` でエラー表示にフォールバック。  
   - `ErrorPage`: モジュール未存在や読み込み失敗時の簡易表示と「一覧へ戻る」導線を持たせる。

8. モジュール雛形の追加（各 type を最低 1 つずつ）  
   - `src/modules/{type-example}/module.json` と `index.ts` を用意し、PlatformApi を利用する最小 UI を実装。  
   - 例: `console` はカートリッジ一覧＋詳細表示と `storage` 復元、`shader` は WebGL キャンバスに簡易描画、`tool` は入力＋実行ボタンの結果表示、`twine` は埋め込み HTML 表示、`proof` はテーブル表示とステータス切替、`game` は簡易リセット可能な画面、`note` はテキスト保存。  
   - 各モジュールで `storage` を使用し、要件の状態保存を確認できるようにする。

9. 仕上げと非機能対応  
   - ModuleEntry 呼び出しの例外をロギングし、モジュール領域にエラーメッセージを表示。  
   - `ModuleRegistry` で `hidden` フラグを尊重し、`order` があればソートを適用。  
   - 遅延ロードにより初期バンドルを抑えつつ、主要画面は 1〜2 ステップで表示できることを確認。

10. 動作確認と微調整  
    - `npm run build` と `npm run dev` でビルド・起動確認。  
    - ルート遷移（home → list → host）、モジュールごとの保存・復元、エラー時のフォールバックを手動確認し、必要な UI/ログ文言を微調整。
