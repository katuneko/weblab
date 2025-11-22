export type PlatformStorage = {
  get<T = unknown>(key: string): T | null;
  set<T = unknown>(key: string, value: T): void;
  remove(key: string): void;
};

export type PlatformLogger = (event: string, detail?: unknown) => void;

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
    onChange: (handler: (code: string) => void) => void;
  };
  createControlPanel(root: HTMLElement): HTMLElement;
};

export type PlatformHttpApi = {
  get<T = unknown>(path: string): Promise<T>;
  post<T = unknown>(path: string, body: unknown): Promise<T>;
};

export type PlatformApi = {
  moduleId: string;
  storage: PlatformStorage;
  log: PlatformLogger;
  ui: PlatformUiApi;
  http?: PlatformHttpApi;
};
