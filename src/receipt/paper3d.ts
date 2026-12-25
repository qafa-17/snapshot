import {
  BufferAttribute,
  BufferGeometry,
  CanvasTexture,
  Color,
  DoubleSide,
  LinearSRGBColorSpace,
  Mesh,
  NoColorSpace,
  PerspectiveCamera,
  Scene,
  ShaderMaterial,
  WebGLRenderer,
} from 'three';
import { SHEEN, WIDTH } from './receipt';

const ROWS = 260;
/** When the paper has fully landed, in seconds. */
export const LANDED = 2.72;
export const PRINT_START = 0.45;
export const TEAR_OFF = 1.05;

const clamp = (x: number) => Math.max(0, Math.min(1, x));
export const easeOut = (x: number) => 1 - (1 - x) ** 3;
export const easeInOut = (x: number) => (x < 0.5 ? 4 * x ** 3 : 1 - (-2 * x + 2) ** 3 / 2);
/** How far through the stretch of time from `start` lasting `length` we are, 0 to 1. */
export const during = (t: number, start: number, length: number) => clamp((t - start) / length);

const vertexShader = `
varying vec3 vNormalW; varying vec2 vUv;
void main() {
  vNormalW = normalize(mat3(modelMatrix) * normal);
  vUv = uv;
  gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
}`;

// Flat paper facing you comes out exactly the colour of the drawing, so the swap to the
// still version at the end can't be seen. Bent paper gets shade and a metallic glint.
const fragmentShader = `
uniform sampler2D map; uniform float sheen; uniform vec3 back;
varying vec3 vNormalW; varying vec2 vUv;
void main() {
  vec4 t = texture2D(map, vUv);
  if (t.a < 0.4) discard;
  vec3 n = normalize(vNormalW);
  if (!gl_FrontFacing) n = -n;
  vec3 c = gl_FrontFacing ? t.rgb / max(t.a, 0.01) : back * 0.95;
  c *= 1.0 - 0.42 * smoothstep(0.0, 1.0, 1.0 - n.z) - 0.12 * clamp(-n.y, 0.0, 1.0);
  float glint = exp(-pow((n.y - 0.42) * 7.0, 2.0)) + 0.6 * exp(-pow((n.y + 0.5) * 9.0, 2.0));
  c += glint * (0.12 + 0.5 * sheen) * vec3(0.92, 1.0, 1.03) * 0.6;
  gl_FragColor = vec4(min(c, 1.0), 1.0);
}`;

interface Stage {
  width: number;
  height: number;
  /** Final width of the receipt and the distance from the top of the stage, in CSS pixels. */
  paperWidth: number;
  top: number;
  /** Height of the printer's slot above the bottom of the stage. */
  slot: number;
  /** Width of the paper while it is still in the slot. */
  slotWidth: number;
}

/**
 * A strip of paper that is printed, rolls up in the air and unrolls in the middle of the screen.
 *
 * The paper is a ribbon of rows. For every frame we decide how much it bends at each row and add up the
 * bends from top to bottom, so its length never changes, just like real paper.
 */
export class Paper3D {
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera = new PerspectiveCamera(30, 1, 10, 8000);
  private geometry = new BufferGeometry();
  private material: ShaderMaterial;
  private mesh: Mesh;
  private positions = new Float32Array((ROWS + 1) * 6);
  private normals = new Float32Array((ROWS + 1) * 6);
  private angle = new Float32Array(ROWS + 1);
  private y = new Float32Array(ROWS + 1);
  private z = new Float32Array(ROWS + 1);
  private stage!: Stage;
  private length = 1;

  constructor(canvas: HTMLCanvasElement) {
    this.renderer = new WebGLRenderer({ canvas, alpha: true, antialias: true });
    const uv = new Float32Array((ROWS + 1) * 4);
    const index: number[] = [];
    for (let i = 0; i <= ROWS; i++) {
      uv.set([0, 1 - i / ROWS, 1, 1 - i / ROWS], i * 4);
      const a = i * 2;
      if (i < ROWS) index.push(a, a + 2, a + 1, a + 1, a + 2, a + 3);
    }
    this.geometry.setAttribute('position', new BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('normal', new BufferAttribute(this.normals, 3));
    this.geometry.setAttribute('uv', new BufferAttribute(uv, 2));
    this.geometry.setIndex(index);
    this.material = new ShaderMaterial({
      side: DoubleSide,
      transparent: true,
      vertexShader,
      fragmentShader,
      uniforms: {
        map: { value: null },
        sheen: { value: SHEEN },
        back: { value: new Color().setRGB(0.961, 0.945, 0.91, LinearSRGBColorSpace) },
      },
    });
    this.mesh = new Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.scene.add(this.mesh);
  }

  load(paper: HTMLCanvasElement, length: number, stage: Stage) {
    this.stage = stage;
    this.length = length;
    (this.material.uniforms.map.value as CanvasTexture | null)?.dispose();
    const texture = new CanvasTexture(paper);
    texture.colorSpace = NoColorSpace;
    texture.anisotropy = 8;
    this.material.uniforms.map.value = texture;

    this.renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
    this.renderer.setSize(stage.width, stage.height, false);
    this.camera.aspect = stage.width / stage.height;
    // Far enough back that one unit is one CSS pixel at z = 0.
    this.camera.position.z = stage.height / 2 / Math.tan((15 * Math.PI) / 180);
    this.camera.updateProjectionMatrix();
  }

  /** Draws the paper as it looks `t` seconds in. */
  draw(t: number) {
    const { width, height, paperWidth, top, slot, slotWidth } = this.stage;
    const L = this.length;
    const printed = easeOut(during(t, PRINT_START, 0.55));
    const rolled = easeInOut(during(t, 1.02, 0.62));
    const opened = easeInOut(during(t, 1.55, 1.15));
    const out = Math.max(1, L * printed); // how much has left the slot
    const flat = L * opened; // how much has unrolled
    const step = L / ROWS;

    let y = 0;
    let z = 0;
    let spiral = 0;
    for (let i = 0; i <= ROWS; i++) {
      const s = i * step;
      const fromSlot = Math.max(0, out - s);
      const sway = 0.2 * Math.sin((fromSlot / L) * 7 - t * 11) * Math.min(1, (fromSlot / L) * 3);
      const curl = -1.5 * Math.max(0, 1 - s / (L * 0.22)) ** 2 * (0.4 + 0.6 * printed);
      if (s > flat) spiral += step / Math.sqrt(256 + (Math.max(0, L - s) * 4.2) / Math.PI);
      const angle = (sway + curl) * (1 - rolled) + (s > flat ? spiral : 0) * rolled;
      this.angle[i] = angle;
      if (i && s <= out + step) {
        y -= Math.cos(angle) * step;
        z += Math.sin(angle) * step;
      }
      this.y[i] = y;
      this.z[i] = z;
    }

    // Held by its bottom edge in the slot at first, and by its top edge once it's in the air.
    const inSlot = 1 - rolled;
    const [holdY, holdZ] = [this.y[ROWS] * inSlot, this.z[ROWS] * inSlot];
    for (let i = 0; i <= ROWS; i++) {
      const [py, pz] = [this.y[i] - holdY, this.z[i] - holdZ];
      const [ny, nz] = [Math.sin(this.angle[i]), Math.cos(this.angle[i])];
      this.positions.set([-WIDTH / 2, py, pz, WIDTH / 2, py, pz], i * 6);
      this.normals.set([0, ny, nz, 0, ny, nz], i * 6);
    }
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;

    const hop = Math.sin(Math.PI * rolled);
    const waiting = 1 - easeInOut(during(t, 1.6, 0.7)); // hangs mid-screen, then the top rises as it opens
    const small = slotWidth / WIDTH;
    const scale = small + (paperWidth / WIDTH - small) * rolled;
    const slotY = slot - height / 2;
    let up = slotY * inSlot + (height / 2 - top - waiting * height * 0.36) * rolled + hop * 40;
    // As it leaves the slot, the loose end pulls up and away instead of sliding down over the printer.
    const looseEnd = up + (this.y[ROWS] - holdY) * scale;
    up += Math.max(0, slotY + 60 * rolled - looseEnd) * (1 - easeInOut(during(rolled, 0.4, 0.6)));
    this.mesh.scale.setScalar(scale);
    this.mesh.position.set(hop * width * 0.05, up, hop * 120);
    this.mesh.rotation.set(0, hop * 0.75, hop * -0.22);
    this.renderer.render(this.scene, this.camera);
  }
}
