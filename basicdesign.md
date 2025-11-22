# KTNK Lab 共通プラットフォーム 基本設計書

（要件定義書 v1.1 準拠）

## 0. 前提・設計方針

### 0.1 技術スタック前提（暫定）

* 言語: TypeScript
* ビルドツール: Vite
* 実行環境: ブラウザ（最新 PC ブラウザ）
* UI:

  * アプリケーションシェルは **Vanilla TypeScript + シンプルな View ヘルパー**
  * 個々のモジュール内では、必要に応じて各自のライブラリ（Canvas, WebGL, など）を利用可能
* ルーティング: ハッシュベース `/#/...`（サーバ設定を簡単にするため）

> ポイント：
> **PlatformApi + ModuleEntry を“唯一の契約”にして、シェルをできるだけ薄く保つ。**
> フレームワークを変えたくなった時も「シェルの実装だけ差し替えればよい」構造にする。

### 0.2 アーキテクチャ方針

* **プラグインアーキテクチャ**

  * `src/modules/**/module.json` と `index.ts` を追加するだけでモジュールを増やせる。
* **責務分離**

  * アプリケーションシェル：ナビゲーション・レイアウト・モジュール管理・PlatformApi 実装
  * モジュール：個々の趣味ロジック・UI
* **疎結合**

  * モジュールはプラットフォームの内部実装（DOM 構造・フレームワーク）を知らない。
  * `root: HTMLElement` と `PlatformApi` のみを前提に実装する。

---

## 1. 全体構成設計

### 1.1 レイヤ構造（論理アーキテクチャ）

上から下に向かって依存する構造：

1. **Application Layer（アプリケーションシェル）**

   * ルーター（URL ⇔ 画面）
   * レイアウト（ヘッダー、サイドバー、コンテンツ領域）
   * モジュール一覧画面、トップ画面
2. **Platform Layer（プラットフォーム共通機能）**

   * ModuleRegistry（module.json 読み込み）
   * ModuleLoader（ダイナミック import）
   * PlatformApiFactory（PlatformStorage / Logger / UI / Http）
3. **Module Layer（趣味モジュール）**

   * shader / tool / twine / console / proof / game / note
     各モジュールの UI・ロジック

依存関係：

* Application → Platform → Module
* Module は PlatformApi にのみ依存し、Application には依存しない。

### 1.2 物理構成 / ディレクトリ構成（案）

```text
src/
  main.ts               // エントリーポイント
  app/
    router.ts           // ハッシュルーター
    view-root.ts        // ルートレイアウト（ヘッダー＋メイン）
    pages/
      HomePage.ts
      ModuleListPage.ts
      ModuleHostPage.ts
      ErrorPage.ts
  platform/
    PlatformApi.ts      // PlatformApi 型定義（要件定義の通り）
    PlatformApiImpl.ts  // 具体実装（storage, logger, ui, http）
    ModuleRegistry.ts   // module.json の読み込み＆保持
    ModuleLoader.ts     // dynamic import と ModuleEntry 起動
    StorageImpl.ts      // localStorage / in-memory fallback
    LoggerImpl.ts
    UiImpl.ts           // createCanvas2D 等
    HttpImpl.ts         // 将来用
  modules/
    console-pico8-lab/
      module.json
      index.ts
      ...
    shader-ripples/
      module.json
      index.ts
      ...
    proof-lean-playground/
      module.json
      index.ts
      ...
    ...（他モジュール）
  shared/
    dom.ts              // DOM utility（要素生成など）
    types.ts            // 共通型（Route 定義など）
```

---

## 2. 画面設計

### 2.1 画面一覧

1. トップ画面（HomePage）
2. モジュール一覧画面（ModuleListPage）
3. モジュールホスト画面（ModuleHostPage）
4. エラー画面（ErrorPage）

共通レイアウト（ヘッダー＋メインコンテンツ）は `view-root.ts` で提供。

### 2.2 共通レイアウト構造

```html
<body>
  <div id="app-root">
    <header>KTNK Lab</header>
    <main>
      <!-- 各ページ内容をここに差し込む -->
    </main>
  </div>
</body>
```

* `header`:

  * サイトタイトル
  * 「ホーム」「モジュール一覧」へのリンク（ボタン）
* `main`:

  * Router が現在のページを描画する `<div>` を持つ（例：`<div id="page-root"></div>`）

### 2.3 トップ画面（HomePage）

**役割**

* KTNK Lab の簡単な紹介
* 「モジュール一覧へ」導線
* 任意で「最近開いたモジュール」などのショートカット（v1.0 では省略可）

**入力 / 出力**

* 入力: なし
* 出力: DOM 要素（説明文・ボタン）

### 2.4 モジュール一覧画面（ModuleListPage）

**表示内容**

* モジュールカード一覧

  * タイトル
  * type（例：`shader`, `tool`, `console`, …）
  * description
  * tags
* 検索・フィルタ（任意）

  * type によるフィルタ（check box / select）

**操作**

* カードクリック：`/#/modules/:id` へ遷移（ModuleHostPage）

**データ**

* `ModuleRegistry` が持つ `ModuleMeta[]` を参照

### 2.5 モジュールホスト画面（ModuleHostPage）

**役割**

* ModuleEntry を呼び出し、モジュール UI を `root` に描画させる。
* 「プラットフォーム側」から見た唯一のモジュールの出入口。

**レイアウト**

```html
<div class="module-layout">
  <div class="module-header">
    <span class="module-title">Console: PICO-8 Lab</span>
    <span class="module-type-badge">console</span>
    <!-- 任意: 戻る / 一覧へボタン -->
  </div>
  <div class="module-body" id="module-root">
    <!-- ModuleEntry(root, api) によりここに描画 -->
  </div>
</div>
```

**処理の流れ（概要）**

1. ルーターから `moduleId` を受け取る。
2. `ModuleRegistry.get(moduleId)` で `ModuleMeta` を取得。
3. `ModuleLoader.load(meta)` で `ModuleEntry` を `dynamic import` する。
4. `PlatformApiFactory.create(moduleId)` で API を生成。
5. `ModuleEntry(moduleRootElement, api)` を呼び出す。
6. エラー発生時は `ErrorPage` に遷移。

---

## 3. ルーティング設計

### 3.1 ルート一覧

* `/#/` : トップ画面（HomePage）
* `/#/modules` : モジュール一覧画面（ModuleListPage）
* `/#/modules/:id` : モジュールホスト画面（ModuleHostPage）

### 3.2 ルーターの構造

* ハッシュ変化を監視して、文字列をパースするシンプルな実装。

擬似コードイメージ：

```ts
type Route =
  | { name: 'home' }
  | { name: 'module-list' }
  | { name: 'module-host'; moduleId: string };

function parseLocation(hash: string): Route { /* ... */ }

export class Router {
  private currentRoute: Route;
  constructor(private onRouteChange: (route: Route) => void) {
    window.addEventListener('hashchange', () => this.handleChange());
    this.handleChange();
  }
  private handleChange() {
    this.currentRoute = parseLocation(location.hash);
    this.onRouteChange(this.currentRoute);
  }
}
```

### 3.3 画面切り替え

* `main.ts` で Router を生成し、`onRouteChange` で該当ページの描画関数を呼ぶ。

```ts
router = new Router((route) => {
  switch (route.name) {
    case 'home':
      renderHomePage(pageRoot, services);
      break;
    case 'module-list':
      renderModuleListPage(pageRoot, services);
      break;
    case 'module-host':
      renderModuleHostPage(pageRoot, services, route.moduleId);
      break;
  }
});
```

`services` は `ModuleRegistry` 等のシングルトン。

---

## 4. モジュール管理設計

### 4.1 ModuleMeta 型設計

```ts
export type ModuleType =
  | 'shader'
  | 'tool'
  | 'twine'
  | 'console'
  | 'proof'
  | 'game'
  | 'note';

export type ModuleMeta = {
  id: string;
  title: string;
  type: ModuleType;
  entry: string; // 相対パス
  tags?: string[];
  description?: string;
  order?: number;
  icon?: string;
  hidden?: boolean;
};
```

### 4.2 ModuleRegistry 設計

* 役割: `module.json` を読み込み、`ModuleMeta` の一覧を保持する。

主要メソッド（インターフェース）：

```ts
export interface ModuleRegistry {
  getAll(): ModuleMeta[];
  getVisible(): ModuleMeta[];
  findById(id: string): ModuleMeta | undefined;
}
```

実装方針：

* Vite の `import.meta.glob` を利用し、ビルド時に `module.json` をまとめて登録。

例：

```ts
const moduleJsonFiles = import.meta.glob('/src/modules/**/module.json', { eager: true });

const metas: ModuleMeta[] = Object.entries(moduleJsonFiles).map(([path, mod]) => {
  const json = mod as any;
  // entry は path から "./index.ts" を推測 or json に明示
  return { ...json } as ModuleMeta;
});
```

### 4.3 ModuleLoader 設計

* 役割: `ModuleMeta.entry` から ModuleEntry を動的 import する。

インターフェース：

```ts
export type ModuleEntry = (root: HTMLElement, api: PlatformApi) => void;

export interface ModuleLoader {
  load(meta: ModuleMeta): Promise<ModuleEntry>;
}
```

実装例（イメージ）：

```ts
async function load(meta: ModuleMeta): Promise<ModuleEntry> {
  const mod = await import(/* @vite-ignore */ meta.entry);
  return mod.default ?? mod.mount ?? (mod as ModuleEntry);
}
```

---

## 5. PlatformApi 実装設計

※ 型定義自体は要件定義どおり。その **内部実装の方針** をここで決める。

### 5.1 Storage 実装（PlatformStorage）

方針：

* 基本: `localStorage`
* キーは `{moduleId}:{key}` で名前空間分離。

インターフェース（再掲）：

```ts
export type PlatformStorage = {
  get<T = unknown>(key: string): T | null;
  set<T = unknown>(key: string, value: T): void;
  remove(key: string): void;
};
```

内部実装例（イメージ）：

```ts
class LocalStorageImpl implements PlatformStorage {
  constructor(private moduleId: string) {}
  private buildKey(key: string) {
    return `${this.moduleId}:${key}`;
  }
  get<T>(key: string): T | null {
    const raw = localStorage.getItem(this.buildKey(key));
    if (!raw) return null;
    return JSON.parse(raw) as T;
  }
  set<T>(key: string, value: T): void {
    localStorage.setItem(this.buildKey(key), JSON.stringify(value));
  }
  remove(key: string): void {
    localStorage.removeItem(this.buildKey(key));
  }
}
```

### 5.2 Logger 実装（PlatformLogger）

* v1.0 では `console.log` ベース
* 将来サーバ送信を追加できるよう、関数 1 つに集約。

```ts
export type PlatformLogger = (event: string, detail?: unknown) => void;

const createLogger = (moduleId: string): PlatformLogger => {
  return (event, detail) => {
    console.log(`[${moduleId}] ${event}`, detail ?? '');
  };
};
```

### 5.3 UI API 実装（PlatformUiApi）

```ts
export type PlatformUiApi = {
  createCanvas2D(root: HTMLElement): HTMLCanvasElement;
  createCanvasWebGL(root: HTMLElement): HTMLCanvasElement;
  createCodeEditor(
    root: HTMLElement,
    initialCode: string,
    lang: 'glsl' | 'javascript' | 'plaintext'
  ): {
    getCode: () => string;
    setCode: (src: string) => void;
    onChange?: (handler: (code: string) => void) => void;
  };
  createControlPanel(root: HTMLElement): HTMLElement;
};
```

実装方針：

* `createCanvas2D` / `createCanvasWebGL`

  * `root` に `<canvas>` 要素を生成・追加し、コンテキスト種別に応じて初期化。
* `createCodeEditor`

  * v1.0 ではシンプルな `<textarea>` ベースでもよい。
  * 将来的に Monaco / CodeMirror に差し替え可能なように、
    返り値を**抽象インターフェース**にしておく。
* `createControlPanel`

  * `<div class="control-panel">` を生成し、モジュール側でボタンや入力を自由に追加できるようにする。

### 5.4 Http API 実装（PlatformHttpApi）

* v1.0 では未使用前提。型だけ用意。

```ts
export type PlatformHttpApi = {
  get<T = unknown>(path: string): Promise<T>;
  post<T = unknown>(path: string, body: unknown): Promise<T>;
};
```

実装方針：

* `fetch` ラッパー
* `/api/...` パスを想定

### 5.5 PlatformApiFactory 設計

```ts
export type PlatformApi = {
  moduleId: string;
  storage: PlatformStorage;
  log: PlatformLogger;
  ui: PlatformUiApi;
  http?: PlatformHttpApi;
};

export function createPlatformApi(moduleId: string): PlatformApi {
  return {
    moduleId,
    storage: new LocalStorageImpl(moduleId),
    log: createLogger(moduleId),
    ui: createUiApi(moduleId),
    http: createHttpApi(), // 将来必要になれば
  };
}
```

---

## 6. 代表ユースケースの処理フロー

### 6.1 モジュール起動フロー（共通）

1. ユーザーが `/#/modules/console-pico8-lab` に遷移
2. Router が `Route: { name: 'module-host', moduleId: 'console-pico8-lab' }` を生成
3. `renderModuleHostPage` が呼ばれる
4. `ModuleRegistry.findById('console-pico8-lab')`

   * 見つからない → ErrorPage へ
5. `ModuleLoader.load(meta)` で `ModuleEntry` を import
6. `createPlatformApi('console-pico8-lab')` で PlatformApi 生成
7. `ModuleEntry(moduleRootElement, api)` を `try/catch` 付きで呼び出し

   * 例外発生 → ログ出力＋エラーメッセージ表示

### 6.2 Console モジュール（PICO-8 Lab）の例

モジュール内の処理（ざっくり）：

1. 起動時に `storage.get('cartridges')` を読み込み、`CartridgeMeta[]` を復元
2. カート一覧を表示
3. クリックされたカートを `selectedId` として状態に保持し、詳細ビューに表示
4. `storage.set('lastOpened', selectedId)` で前回の選択を保存
5. 任意で Web 版コンソールを `iframe` などで埋め込む

### 6.3 Proof モジュール（Lean Playground）の例

1. 起動時に `storage.get('theorems')` を読み込み、`Theorem[]` を復元
2. テーブル形式で一覧表示
3. 行クリックで詳細ビューに遷移（モジュール内画面切り替え）
4. ステータス変更時に `storage.set('theorems', updatedList)` で保存

---

## 7. データ設計（概要）

### 7.1 ブラウザストレージキーの規約

* 物理キー: `${moduleId}:${logicalKey}`
* 各モジュール内の `logicalKey` はモジュール自由だが、推奨ルール例：

  * `cartridges`, `lastOpened`, `settings`, `theorems` など

### 7.2 代表データ構造

#### 7.2.1 Console モジュール

```ts
type CartridgeMeta = {
  id: string;           // ユニークID（ファイル名など）
  title: string;
  tags?: string[];
  updatedAt: string;    // ISO 8601
  description?: string;
  playUrl?: string;     // 埋め込みURL or 外部リンク
};
```

#### 7.2.2 Proof モジュール

```ts
type TheoremStatus = 'todo' | 'in_progress' | 'done';

type Theorem = {
  id: string;
  title: string;
  difficulty: 1 | 2 | 3 | 4 | 5;
  status: TheoremStatus;
  description: string;
  leanSnippet?: string;   // コード断片
  filePath?: string;      // ローカルプロジェクト上のパス（メモ用）
};
```

他モジュールも同様の粒度で定義する想定。

---

## 8. 非機能要件への対応設計

### 8.1 性能（1〜2 秒以内の画面遷移）

* 初期バンドルはアプリケーションシェル＋最低限のモジュールだけにする。
* 他モジュールは `ModuleLoader` の dynamic import で **遅延ロード**。

### 8.2 信頼性（1モジュールのエラーで全体を落とさない）

* ModuleEntry 呼び出しは必ず `try/catch` でラップ。
* エラー時：

  * `log('module_error', error)`
  * モジュール領域に「モジュール側でエラーが発生しました」と簡易表示。
  * 上部に「一覧へ戻る」ボタン。

### 8.3 拡張性

* 新しいモジュールを追加する手順：

  1. `src/modules/my-module/module.json` を作成
  2. `src/modules/my-module/index.ts` に `ModuleEntry` を実装
* Platform / App 層のコード修正は不要。
