import { PlatformUiApi } from './PlatformApi';

const setCanvasBaseSize = (canvas: HTMLCanvasElement) => {
  canvas.width = 640;
  canvas.height = 360;
};

export const createUiApi = (): PlatformUiApi => {
  return {
    createCanvas2D(root) {
      const canvas = document.createElement('canvas');
      canvas.className = 'lab-canvas canvas-2d';
      setCanvasBaseSize(canvas);
      root.appendChild(canvas);
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.fillStyle = '#0d1b2a';
        ctx.fillRect(0, 0, canvas.width, canvas.height);
      }
      return canvas;
    },
    createCanvasWebGL(root) {
      const canvas = document.createElement('canvas');
      canvas.className = 'lab-canvas canvas-webgl';
      setCanvasBaseSize(canvas);
      root.appendChild(canvas);
      const gl = canvas.getContext('webgl2') ?? canvas.getContext('webgl');
      if (gl) {
        gl.clearColor(0.05, 0.12, 0.2, 1);
        gl.clear(gl.COLOR_BUFFER_BIT);
      }
      return canvas;
    },
    createCodeEditor(root, initialCode, lang) {
      const wrapper = document.createElement('div');
      wrapper.className = `lab-code-editor lang-${lang}`;
      const textarea = document.createElement('textarea');
      textarea.value = initialCode;
      textarea.spellcheck = false;
      wrapper.appendChild(textarea);
      root.appendChild(wrapper);
      return {
        getCode: () => textarea.value,
        setCode: (src: string) => {
          textarea.value = src;
        },
        onChange: (handler: (code: string) => void) => {
          textarea.addEventListener('input', () => handler(textarea.value));
        },
      };
    },
    createControlPanel(root) {
      const panel = document.createElement('div');
      panel.className = 'lab-control-panel';
      root.appendChild(panel);
      return panel;
    },
  };
};
