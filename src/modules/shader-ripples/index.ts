import { PlatformApi } from '../../platform/PlatformApi';

const VERTEX_SOURCE = `
  attribute vec2 position;
  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

const DEFAULT_FRAGMENT = `precision mediump float;
uniform float u_time;
uniform vec2 u_res;

void main() {
  vec2 uv = (gl_FragCoord.xy - 0.5 * u_res) / u_res.y;
  float dist = length(uv);
  float waves = sin(10.0 * dist - u_time * 0.8);
  float glow = 0.6 + 0.4 * waves;
  vec3 color = mix(vec3(0.08, 0.25, 0.45), vec3(0.45, 0.9, 1.0), glow);
  gl_FragColor = vec4(color, 1.0);
}`;

type GLState = {
  gl: WebGLRenderingContext;
  buffer: WebGLBuffer;
  program?: WebGLProgram;
  uniforms?: {
    time: WebGLUniformLocation | null;
    res: WebGLUniformLocation | null;
  };
};

const STORAGE_KEY = 'shaderSource';

const compileShader = (gl: WebGLRenderingContext, type: number, source: string): WebGLShader => {
  const shader = gl.createShader(type);
  if (!shader) {
    throw new Error('Failed to create shader');
  }
  gl.shaderSource(shader, source);
  gl.compileShader(shader);
  if (!gl.getShaderParameter(shader, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(shader);
    gl.deleteShader(shader);
    throw new Error(info ?? 'Shader compile error');
  }
  return shader;
};

const createProgram = (gl: WebGLRenderingContext, fragSource: string): WebGLProgram => {
  const vs = compileShader(gl, gl.VERTEX_SHADER, VERTEX_SOURCE);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fragSource);
  const program = gl.createProgram();
  if (!program) {
    throw new Error('Failed to create program');
  }
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(program);
    throw new Error(info ?? 'Program link error');
  }
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  return program;
};

const draw = (state: GLState, time: number) => {
  const { gl, buffer, program, uniforms } = state;
  if (!program || !uniforms) return;

  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height);
  gl.clear(gl.COLOR_BUFFER_BIT);
  gl.useProgram(program);
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);

  const positionLoc = gl.getAttribLocation(program, 'position');
  gl.enableVertexAttribArray(positionLoc);
  gl.vertexAttribPointer(positionLoc, 2, gl.FLOAT, false, 0, 0);

  gl.uniform1f(uniforms.time, time * 0.001);
  gl.uniform2f(uniforms.res, gl.canvas.width, gl.canvas.height);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
};

const startLoop = (state: GLState) => {
  let running = true;
  const loop = (t: number) => {
    if (!running) return;
    draw(state, t);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
  return () => {
    running = false;
  };
};

const setupGl = (canvas: HTMLCanvasElement, fragmentSource: string): { state: GLState; stop: () => void } => {
  const gl = canvas.getContext('webgl');
  if (!gl) {
    throw new Error('WebGL not available');
  }
  const buffer = gl.createBuffer();
  if (!buffer) {
    throw new Error('Failed to create buffer');
  }
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
  const program = createProgram(gl, fragmentSource);
  const uniforms = {
    time: gl.getUniformLocation(program, 'u_time'),
    res: gl.getUniformLocation(program, 'u_res'),
  };
  const state: GLState = { gl, buffer, program, uniforms };
  const stop = startLoop(state);
  return { state, stop };
};

export const ModuleEntry = (root: HTMLElement, api: PlatformApi): void => {
  root.innerHTML = '';
  const savedSource = api.storage.get<string>(STORAGE_KEY) ?? DEFAULT_FRAGMENT;

  const canvas = api.ui.createCanvasWebGL(root);
  const controls = api.ui.createControlPanel(root);
  const editor = api.ui.createCodeEditor(root, savedSource, 'glsl');
  const status = document.createElement('div');
  status.className = 'muted';

  let stopLoop: (() => void) | null = null;

  const run = () => {
    try {
      stopLoop?.();
      const { state, stop } = setupGl(canvas, editor.getCode());
      stopLoop = stop;
      status.textContent = 'Running';
      api.log('shader_run');
      api.storage.set(STORAGE_KEY, editor.getCode());
    } catch (err) {
      status.textContent = err instanceof Error ? err.message : String(err);
      api.log('shader_error', err);
    }
  };

  const runButton = document.createElement('button');
  runButton.textContent = 'Compile & Run';
  runButton.className = 'primary';
  runButton.addEventListener('click', run);

  controls.appendChild(runButton);
  root.appendChild(status);

  editor.onChange((code) => {
    api.storage.set(STORAGE_KEY, code);
  });

  run();
};

export default ModuleEntry;
