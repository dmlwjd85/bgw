// 3D 말 그리기(Three.js). 판 위에 투명한 캔버스를 얹고, 위에서 거의 수직으로 내려다본다.
// 판 칸 입력(눌러 고르기·끌기)은 그대로 아래 DOM 칸이 받고, 이 캔버스는 보기만 한다.
import {
  ACESFilmicToneMapping, AdditiveBlending, AmbientLight, BackSide, CanvasTexture, Color, DirectionalLight,
  Group, LineBasicMaterial, LineSegments, Material, Mesh, MeshBasicMaterial, MeshPhysicalMaterial, MeshStandardMaterial, PCFSoftShadowMap, PerspectiveCamera,
  PlaneGeometry, PMREMGenerator, Scene, ShadowMaterial, SRGBColorSpace, Texture, WebGLRenderer, RepeatWrapping,
} from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import type { PieceType } from './engine';
import { ALL_TYPES, pieceEdges, pieceParts, type ShapeStyle } from './geometry';
import { planSync } from './sync';

export type Theme3DId = 'obsidian' | 'neon' | 'armor';
export type Quality = 'high' | 'low';

interface Look {
  body: Material;
  trim: Material;
  gem: Material;
  /** 꼭대기 문양 */
  mark: Material;
  glow?: Material;
  /** 깎은 모서리를 빛나는 선으로 (수정 테마) */
  edges?: Material;
  blobColor: number;
  blobAdditive: boolean;
  blobOpacity: number;
}

export interface Theme3D {
  id: Theme3DId;
  name: string;
  style: ShapeStyle;
  exposure: number;
  envIntensity: number;
}

export const THEMES_3D: Theme3D[] = [
  { id: 'obsidian', name: '흑요석과 상아', style: 'smooth', exposure: 0.95, envIntensity: 0.55 },
  { id: 'neon', name: '네온 크리스털', style: 'crystal', exposure: 0.9, envIntensity: 0.85 },
  { id: 'armor', name: '갑옷 기사', style: 'armor', exposure: 1.0, envIntensity: 1.0 },
];

export const is3dTheme = (id: string): id is Theme3DId => THEMES_3D.some((t) => t.id === id);

// 칸 → 3D 좌표(칸 하나가 1). 8랭크가 위(z 음수), a파일이 왼쪽(x 음수).
const sqX = (sq: number) => (sq & 7) - 3.5;
const sqZ = (sq: number) => 3.5 - (sq >> 3);

function rng(seed: number) {
  let s = seed;
  return () => ((s = (s * 1664525 + 1013904223) >>> 0) / 4294967296);
}

function canvasTex(size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void, repeat = false): CanvasTexture {
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d') as CanvasRenderingContext2D;
  draw(ctx, size);
  const t = new CanvasTexture(c);
  t.colorSpace = SRGBColorSpace;
  if (repeat) t.wrapS = t.wrapT = RepeatWrapping;
  return t;
}

function marbleTexture(): Texture {
  return canvasTex(512, (ctx, n) => {
    ctx.fillStyle = '#f3ecdb';
    ctx.fillRect(0, 0, n, n);
    const r = rng(11);
    for (let i = 0; i < 26; i++) {
      ctx.beginPath();
      let x = r() * n;
      let y = r() * n;
      ctx.moveTo(x, y);
      for (let k = 0; k < 14; k++) {
        x += (r() - 0.5) * 90;
        y += (r() - 0.35) * 70;
        ctx.lineTo(x, y);
      }
      ctx.strokeStyle = `rgba(120,108,92,${0.07 + r() * 0.18})`;
      ctx.lineWidth = 0.6 + r() * 2.2;
      ctx.shadowColor = 'rgba(90,80,70,.35)';
      ctx.shadowBlur = 4;
      ctx.stroke();
    }
  });
}

function noiseBump(): Texture {
  return canvasTex(256, (ctx, n) => {
    const r = rng(5);
    ctx.fillStyle = '#808080';
    ctx.fillRect(0, 0, n, n);
    for (let i = 0; i < 2600; i++) {
      const v = Math.floor(100 + r() * 60);
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(r() * n, r() * n, 2 + r() * 5, 2 + r() * 5);
    }
  }, true);
}

function blobTexture(): Texture {
  return canvasTex(128, (ctx, n) => {
    const g = ctx.createRadialGradient(n / 2, n / 2, 0, n / 2, n / 2, n / 2);
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, n, n);
  });
}

function buildLook(theme: Theme3DId, color: 'w' | 'b', shared: { marble: Texture; bump: Texture }): Look {
  if (theme === 'obsidian') {
    const white = color === 'w';
    return {
      body: white
        ? new MeshPhysicalMaterial({ color: 0xffffff, map: shared.marble, roughness: 0.2, clearcoat: 1, clearcoatRoughness: 0.06, metalness: 0 })
        : new MeshPhysicalMaterial({ color: 0x0b0b10, roughness: 0.1, clearcoat: 1, clearcoatRoughness: 0.04, metalness: 0.15 }),
      trim: new MeshStandardMaterial({ color: 0xf0c45a, metalness: 1, roughness: 0.16 }),
      gem: new MeshStandardMaterial({ color: white ? 0x3a2a18 : 0xe6b84f, metalness: white ? 0.2 : 1, roughness: 0.3 }),
      // 문양: 백은 짙은 상아 위 금, 흑은 흑요석 위 금. 둘 다 밝게 빛나 또렷하다.
      mark: new MeshStandardMaterial({ color: 0xffd36a, emissive: 0x8a5a10, emissiveIntensity: 0.35, metalness: 1, roughness: 0.14 }),
      blobColor: 0x000000, blobAdditive: false, blobOpacity: 0.62,
    };
  }
  if (theme === 'neon') {
    const c = color === 'w' ? { base: 0x14b4d6, em: 0x00607e, glow: 0x20e0ff } : { base: 0xc41cb4, em: 0x7a0870, glow: 0xff3df0 };
    return {
      body: new MeshPhysicalMaterial({
        // 앞면만 그린다: 안쪽 면이 비쳐 면이 뒤엉켜 보이던 것을 없애고, 깎은 면 하나하나가 또렷하게 빛을 받게
        color: c.base, emissive: c.em, emissiveIntensity: 0.5, roughness: 0.04, metalness: 0.1, clearcoat: 1, clearcoatRoughness: 0.02,
        transparent: true, opacity: 0.9, flatShading: true,
      }),
      trim: new MeshStandardMaterial({ color: c.glow, emissive: c.glow, emissiveIntensity: 0.9, roughness: 0.2, flatShading: true }),
      gem: new MeshStandardMaterial({ color: 0xffffff, emissive: c.glow, emissiveIntensity: 0.5, roughness: 0.05, metalness: 0.3, flatShading: true }),
      // 문양: 흰 빛을 내는 깎은 보석(납작한 흰 칠 대신 면마다 반짝임이 달라진다)
      mark: new MeshStandardMaterial({ color: 0xffffff, emissive: 0xffffff, emissiveIntensity: 0.75, roughness: 0.08, metalness: 0.2, flatShading: true }),
      edges: new LineBasicMaterial({ color: c.glow, transparent: true, opacity: 0.85, blending: AdditiveBlending, depthWrite: false }),
      glow: new MeshBasicMaterial({ color: c.glow, side: BackSide, transparent: true, opacity: 0.16, blending: AdditiveBlending, depthWrite: false }),
      blobColor: c.em, blobAdditive: true, blobOpacity: 0.7,
    };
  }
  const white = color === 'w';
  return {
    body: white
      ? new MeshStandardMaterial({ color: 0xd3dae6, metalness: 1, roughness: 0.3, bumpMap: shared.bump, bumpScale: 0.6 })
      : new MeshStandardMaterial({ color: 0x3a3c46, metalness: 1, roughness: 0.36, bumpMap: shared.bump, bumpScale: 0.8 }),
    trim: white
      ? new MeshStandardMaterial({ color: 0xd9b25a, metalness: 1, roughness: 0.25 })
      : new MeshStandardMaterial({ color: 0xb8733c, metalness: 1, roughness: 0.3 }),
    gem: white
      ? new MeshPhysicalMaterial({ color: 0x2f6bff, emissive: 0x1c4fe0, emissiveIntensity: 0.9, roughness: 0.08, clearcoat: 1 })
      : new MeshPhysicalMaterial({ color: 0xff2e3c, emissive: 0xd01020, emissiveIntensity: 0.9, roughness: 0.08, clearcoat: 1 }),
    mark: white
      ? new MeshPhysicalMaterial({ color: 0x3d7bff, emissive: 0x2a5cff, emissiveIntensity: 1.1, roughness: 0.06, clearcoat: 1, metalness: 0.1 })
      : new MeshPhysicalMaterial({ color: 0xff3a46, emissive: 0xe01828, emissiveIntensity: 1.1, roughness: 0.06, clearcoat: 1, metalness: 0.1 }),
    blobColor: 0x000000, blobAdditive: false, blobOpacity: 0.66,
  };
}

interface Tween {
  from: { x: number; z: number };
  t0: number;
  dur: number;
  arc: number;
}

interface Piece {
  id: number;
  char: string;
  sq: number;
  group: Group;
  blob: Mesh;
  x: number;
  z: number;
  lift: number;
  liftTarget: number;
  scale: number;
  scaleTarget: number;
  drop: number; // 위에서 내려앉는 연출용 높이
  tween: Tween | null;
  removing: boolean;
  dragging: boolean;
}

export const CAM_FOV = 32; // 클수록 가장자리 말이 바깥으로 더 기울어 입체감이 커진다 // 클수록 가장자리 말이 바깥으로 더 기울어 입체감이 커진다

export const PIECE_SCALE = 0.86; // 가장자리 말의 꼭대기가 판 밖으로 크게 벗어나지 않게 조금 줄인다

const ease = (t: number) => (t < 0.5 ? 2 * t * t : 1 - Math.pow(-2 * t + 2, 2) / 2);

export class Scene3D {
  readonly canvas: HTMLCanvasElement;
  private renderer: WebGLRenderer;
  private scene = new Scene();
  private camera: PerspectiveCamera;
  private light: DirectionalLight;
  private ground: Mesh;
  private env: Texture;
  private shared = { marble: marbleTexture(), bump: noiseBump() };
  private blobTex = blobTexture();
  private blobGeo = new PlaneGeometry(1.15, 1.15).rotateX(-Math.PI / 2);
  private pieces: Piece[] = [];
  private nextId = 1;
  private theme: Theme3D = THEMES_3D[0];
  private looks: Record<'w' | 'b', Look> | null = null;
  private blobMats: Record<'w' | 'b', MeshBasicMaterial> | null = null;
  private flip = true;
  private quality: Quality = 'high';
  private size = 0;
  private raf = 0;
  private thumbs = new Map<string, string>();
  private selected: number | null = null;
  private dragId: number | null = null;
  lowPerformance = false;

  private constructor(canvas: HTMLCanvasElement, renderer: WebGLRenderer) {
    this.canvas = canvas;
    this.renderer = renderer;
    renderer.setClearColor(0x000000, 0);
    renderer.toneMapping = ACESFilmicToneMapping;
    renderer.outputColorSpace = SRGBColorSpace;
    renderer.shadowMap.type = PCFSoftShadowMap;
    const pm = new PMREMGenerator(renderer);
    this.env = pm.fromScene(new RoomEnvironment(), 0.04).texture;
    pm.dispose();
    this.scene.environment = this.env;
    // 위에서 수직으로 내려다본다. 판 가장자리에서 말이 살짝 바깥으로 기울어 보이는 정도의 원근만 둔다.
    this.camera = new PerspectiveCamera(CAM_FOV, 1, 1, 60);
    this.camera.up.set(0, 0, -1);
    const half = 4 * 1.15; // 캔버스는 판보다 가로세로 15% 크다
    this.camera.position.set(0, half / Math.tan((CAM_FOV / 2 * Math.PI) / 180), 0);
    this.camera.lookAt(0, 0, 0);
    this.light = new DirectionalLight(0xfff4e0, 3.0);
    // 그림자는 위아래 대칭이 되게 판 한가운데 바로 위에서 비춘다(마주 앉은 두 사람에게 똑같이 보인다)
    this.light.position.set(-3.2, 13, -2.4);
    // 테두리 빛: 말 옆선을 밝혀 판에서 떠 보이게 한다. 그림자는 만들지 않는다.
    const rim1 = new DirectionalLight(0xffffff, 0.9);
    rim1.position.set(-6, 4, -6);
    const rim2 = new DirectionalLight(0xfff0d8, 0.7);
    rim2.position.set(6, 4, 6);
    this.scene.add(rim1, rim2);
    this.light.castShadow = true;
    const sc = this.light.shadow.camera;
    sc.left = -6.5; sc.right = 6.5; sc.top = 6.5; sc.bottom = -6.5; sc.near = 1; sc.far = 30;
    this.light.shadow.radius = 3;
    this.light.shadow.mapSize.set(1024, 1024);
    this.light.shadow.bias = -0.0004;
    this.light.shadow.normalBias = 0.02;
    this.scene.add(this.light, new AmbientLight(0xffffff, 0.12));
    this.ground = new Mesh(new PlaneGeometry(14, 14).rotateX(-Math.PI / 2), new ShadowMaterial({ opacity: 0.55 }));
    this.ground.position.y = 0.002;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);
    this.setTheme('obsidian');
  }

  static create(): Scene3D | null {
    try {
      const canvas = document.createElement('canvas');
      canvas.className = 'scene3d';
      const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
      if (!renderer.getContext()) return null;
      return new Scene3D(canvas, renderer);
    } catch {
      return null;
    }
  }

  get themeId(): Theme3DId {
    return this.theme.id;
  }

  setQuality(q: Quality): void {
    this.quality = q;
    const on = q === 'high';
    this.renderer.shadowMap.enabled = on;
    this.light.castShadow = on;
    this.ground.visible = on;
    for (const p of this.pieces) this.applyShadowFlags(p);
    this.renderer.shadowMap.needsUpdate = true;
    this.requestRender();
  }

  private applyShadowFlags(p: Piece): void {
    p.group.traverse((o) => {
      if (o instanceof Mesh && o !== p.blob) o.castShadow = this.quality === 'high' && o.userData.part !== 'glow';
    });
  }

  setFlip(flip: boolean): void {
    this.flip = flip;
    for (const p of this.pieces) p.group.rotation.y = this.rotationFor(p.char);
    this.requestRender();
  }

  private rotationFor(char: string): number {
    return char === char.toLowerCase() && this.flip ? Math.PI : 0;
  }

  setTheme(id: Theme3DId): void {
    const theme = THEMES_3D.find((t) => t.id === id) ?? THEMES_3D[0];
    this.theme = theme;
    this.renderer.toneMappingExposure = theme.exposure;
    this.scene.environmentIntensity = theme.envIntensity;
    this.looks = { w: buildLook(id, 'w', this.shared), b: buildLook(id, 'b', this.shared) };
    this.blobMats = {
      w: this.makeBlob(this.looks.w),
      b: this.makeBlob(this.looks.b),
    };
    this.thumbs.clear();
    // 이미 놓인 말을 새 모양·재질로 바꾼다
    const old = this.pieces;
    this.pieces = [];
    for (const p of old) {
      const np = this.makePiece(p.char, p.sq);
      np.x = p.x; np.z = p.z;
      np.lift = p.lift; np.liftTarget = p.liftTarget;
      np.scale = np.scaleTarget = 1;
      np.drop = 0;
      this.place(np);
      this.scene.remove(p.group, p.blob);
    }
    this.requestRender();
  }

  private makeBlob(look: Look): MeshBasicMaterial {
    const m = new MeshBasicMaterial({ map: this.blobTex, color: look.blobColor, transparent: true, opacity: look.blobOpacity, depthWrite: false });
    if (look.blobAdditive) m.blending = AdditiveBlending;
    return m;
  }

  /** 가로세로(CSS 픽셀)와 화면 배율에 맞춰 그리기 크기를 정한다 */
  resize(cssSize: number): void {
    // 그리는 크기를 줄여 가볍게: 고해상도 큰 화면에서도 한 변 1280픽셀까지만 (그 이상은 눈에 거의 안 띄고 훨씬 무겁다)
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    const px = Math.max(64, Math.min(Math.round(cssSize * dpr), 1280));
    if (px === this.size) return;
    this.size = px;
    this.renderer.setPixelRatio(1);
    this.renderer.setSize(px, px, false);
    this.requestRender();
  }

  private makePiece(char: string, sq: number): Piece {
    const color: 'w' | 'b' = char === char.toUpperCase() ? 'w' : 'b';
    const type = char.toLowerCase() as PieceType;
    const parts = pieceParts(type, this.theme.style);
    const look = (this.looks as Record<'w' | 'b', Look>)[color];
    const group = new Group();
    const body = new Mesh(parts.body, look.body);
    const trim = new Mesh(parts.trim, look.trim);
    const gem = new Mesh(parts.gem, look.gem);
    const mark = new Mesh(parts.mark, look.mark);
    mark.userData.part = 'mark';
    body.userData.part = 'body';
    group.add(body, trim, gem, mark);
    if (look.glow) {
      const glow = new Mesh(parts.body, look.glow);
      glow.scale.set(1.06, 1.03, 1.06);
      glow.userData.part = 'glow';
      group.add(glow);
    }
    if (look.edges) {
      const edges = new LineSegments(pieceEdges(type, this.theme.style), look.edges);
      edges.userData.part = 'glow';
      group.add(edges);
    }
    group.rotation.y = this.rotationFor(char);
    const blob = new Mesh(this.blobGeo, (this.blobMats as Record<'w' | 'b', MeshBasicMaterial>)[color]);
    blob.position.y = 0.006;
    blob.renderOrder = -1;
    const p: Piece = {
      id: this.nextId++, char, sq, group, blob, x: sqX(sq), z: sqZ(sq), lift: 0, liftTarget: 0, scale: 1, scaleTarget: 1,
      drop: 0, tween: null, removing: false, dragging: false,
    };
    this.applyShadowFlags(p);
    this.scene.add(group, blob);
    this.pieces.push(p);
    return p;
  }

  private place(p: Piece): void {
    p.group.position.set(p.x, p.lift + p.drop, p.z);
    p.group.scale.setScalar(p.scale * PIECE_SCALE);
    p.blob.position.x = p.x;
    p.blob.position.z = p.z;
    const lift = p.lift + p.drop;
    p.blob.scale.setScalar(Math.max(0.01, p.scale) * (1 + lift * 0.9));
    p.blob.visible = p.scale > 0.02;
  }

  /** 판 모양에 맞게 말을 놓는다. animate가 참이면 움직임·잡힘·내려앉기 연출을 한다. */
  sync(board: string[], animate: boolean): void {
    const now = performance.now();
    const live = this.pieces.filter((p) => !p.removing);
    const targets = board.map((c, sq) => ({ char: c, sq })).filter((t) => t.char);
    const plan = planSync(live.map((p) => ({ id: p.id, char: p.char, sq: p.sq })), targets);
    const byId = new Map(live.map((p) => [p.id, p]));
    for (const m of plan.move) {
      const p = byId.get(m.id) as Piece;
      if (animate) p.tween = { from: { x: p.x, z: p.z }, t0: now, dur: 300, arc: p.char.toLowerCase() === 'n' ? 0.9 : 0.5 };
      else {
        p.x = sqX(m.to);
        p.z = sqZ(m.to);
      }
      p.sq = m.to;
    }
    for (const id of plan.remove) {
      const p = byId.get(id) as Piece;
      if (animate) {
        p.removing = true;
        p.scaleTarget = 0;
        p.liftTarget = 0.8;
        p.tween = null;
      } else this.dispose(p);
    }
    for (const t of plan.add) {
      const p = this.makePiece(t.char, t.sq);
      if (animate) {
        p.scale = 0.3;
        p.scaleTarget = 1;
        p.drop = 1.2;
      }
      this.place(p);
    }
    this.applySelection();
    this.renderer.shadowMap.needsUpdate = true;
    this.requestRender();
  }

  private dispose(p: Piece): void {
    this.scene.remove(p.group, p.blob);
    this.pieces = this.pieces.filter((q) => q !== p);
  }

  setSelected(sq: number | null): void {
    this.selected = sq;
    this.applySelection();
    this.requestRender();
  }

  private applySelection(): void {
    for (const p of this.pieces) {
      if (p.removing || p.dragging) continue;
      const up = this.selected !== null && p.sq === this.selected;
      p.liftTarget = up ? 0.5 : 0;
      p.scaleTarget = up ? 1.07 : 1;
    }
  }

  beginDrag(sq: number): void {
    const p = this.pieces.find((q) => !q.removing && q.sq === sq);
    if (!p) return;
    this.dragId = p.id;
    p.dragging = true;
    p.tween = null;
    p.liftTarget = 0.9;
    p.scaleTarget = 1.12;
    this.requestRender();
  }

  /** u,v: 판(8x8)의 왼쪽 위를 0,0으로 본 손가락 위치(0~1) */
  dragTo(u: number, v: number): void {
    const p = this.pieces.find((q) => q.id === this.dragId);
    if (!p) return;
    p.x = (Math.min(1.05, Math.max(-0.05, u)) - 0.5) * 8;
    p.z = (Math.min(1.05, Math.max(-0.05, v)) - 0.5) * 8;
    this.requestRender();
  }

  endDrag(): void {
    const p = this.pieces.find((q) => q.id === this.dragId);
    this.dragId = null;
    if (!p) return;
    p.dragging = false;
    p.tween = { from: { x: p.x, z: p.z }, t0: performance.now(), dur: 160, arc: 0 };
    this.applySelection();
    this.requestRender();
  }

  requestRender(): void {
    if (this.raf) return;
    this.raf = requestAnimationFrame((t) => this.frame(t));
  }

  private frame(_t: number): void {
    this.raf = 0;
    const now = performance.now();
    let busy = false;
    for (const p of this.pieces.slice()) {
      if (p.tween) {
        const k = Math.min(1, (now - p.tween.t0) / p.tween.dur);
        const e = ease(k);
        const tx = sqX(p.sq);
        const tz = sqZ(p.sq);
        p.x = p.tween.from.x + (tx - p.tween.from.x) * e;
        p.z = p.tween.from.z + (tz - p.tween.from.z) * e;
        p.drop = Math.sin(Math.PI * k) * p.tween.arc * 0.5;
        if (k >= 1) {
          p.tween = null;
          p.drop = 0;
        } else busy = true;
      }
      // 떠오름·크기·내려앉기를 목표로 부드럽게 다가간다
      const a = 0.28;
      p.lift += (p.liftTarget - p.lift) * a;
      p.scale += (p.scaleTarget - p.scale) * a;
      if (!p.tween && p.drop > 0.001) p.drop *= 0.72;
      else if (!p.tween) p.drop = 0;
      if (Math.abs(p.liftTarget - p.lift) > 0.004 || Math.abs(p.scaleTarget - p.scale) > 0.004 || p.drop > 0.004) busy = true;
      else {
        p.lift = p.liftTarget;
        p.scale = p.scaleTarget;
      }
      if (p.removing && p.scale < 0.04) {
        this.dispose(p);
        continue;
      }
      this.place(p);
    }
    if (this.dragId !== null) busy = false; // 끄는 동안은 손가락이 움직일 때만 다시 그린다
    if (this.quality === 'high') this.renderer.shadowMap.needsUpdate = true;
    this.renderer.render(this.scene, this.camera);
    if (busy) this.requestRender();
  }

  /** 즉시 한 번 그린다(스크린샷·테스트용) */
  renderNow(): void {
    this.frame(0);
  }

  hasPieces(): number {
    return this.pieces.length;
  }

  /** 잡은 말 칸·승격 창에 쓰는 작은 그림. 비스듬히 위에서 본 3D 모습. */
  thumb(char: string): string {
    const key = `${this.theme.id}:${char}`;
    const hit = this.thumbs.get(key);
    if (hit) return hit;
    const url = this.renderThumb(char);
    this.thumbs.set(key, url);
    return url;
  }

  private renderThumb(char: string): string {
    const scene = new Scene();
    scene.environment = this.env;
    scene.environmentIntensity = this.theme.envIntensity;
    const color: 'w' | 'b' = char === char.toUpperCase() ? 'w' : 'b';
    const type = char.toLowerCase() as PieceType;
    const parts = pieceParts(type, this.theme.style);
    const look = (this.looks as Record<'w' | 'b', Look>)[color];
    const g = new Group();
    g.add(new Mesh(parts.body, look.body), new Mesh(parts.trim, look.trim), new Mesh(parts.gem, look.gem), new Mesh(parts.mark, look.mark));
    if (look.glow) {
      const glow = new Mesh(parts.body, look.glow);
      glow.scale.set(1.06, 1.03, 1.06);
      g.add(glow);
    }
    if (look.edges) g.add(new LineSegments(pieceEdges(type, this.theme.style), look.edges));
    scene.add(g);
    const key = new DirectionalLight(0xffffff, 2.6);
    key.position.set(-2, 5, -4);
    scene.add(key, new AmbientLight(0xffffff, 0.35));
    const cam = new PerspectiveCamera(20, 1, 0.5, 30);
    const h = parts.height;
    cam.position.set(0, h * 0.5 + 1.7, -4.6);
    cam.lookAt(0, h * 0.5, 0);
    const prev = { size: this.size, bg: new Color() };
    this.renderer.getClearColor(prev.bg);
    this.renderer.setSize(200, 220, false);
    cam.aspect = 200 / 220;
    cam.updateProjectionMatrix();
    this.renderer.render(scene, cam);
    const url = this.canvas.toDataURL('image/png');
    this.size = 0;
    this.resize(prev.size / Math.min(window.devicePixelRatio || 1, 2));
    this.requestRender();
    return url;
  }

  /** 테마에 필요한 작은 그림을 미리 모두 만든다 */
  warmThumbs(): void {
    for (const c of ALL_TYPES) {
      this.thumb(c.toUpperCase());
      this.thumb(c);
    }
  }
}
