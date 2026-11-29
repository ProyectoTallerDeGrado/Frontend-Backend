import {
  type BufferGeometry,
  AdditiveBlending,
  CanvasTexture,
  CircleGeometry,
  CatmullRomCurve3,
  Color,
  CylinderGeometry,
  DirectionalLight,
  Group,
  HemisphereLight,
  Layers,
  LatheGeometry,
  MathUtils,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Scene,
  ShaderMaterial,
  SphereGeometry,
  SplineCurve,
  Sprite,
  SRGBColorSpace,
  TorusGeometry,
  TubeGeometry,
  Vector2,
  Vector3,
  WebGLRenderer,
  type Material,
} from "three";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

import type { MascotState } from "../content";


/**
 * Mascota del CIE-U: la bombilla que presenta, modelada en código con three.js (sin archivos de
 * modelo). Radio del vidrio = 1, centro del vidrio en el origen, frente = +Z; los pies llegan a
 * y ≈ -2.75. El bloom es selectivo: solo brillan el filamento, el aro de la base y los rayos.
 */

const BG = 0x2e2e2e; // Neutral oscurece los tonos bajos: en pantalla queda ≈ #1a1a1a
const CHARCOAL = 0x6e6973;
const HAND = 0xfbd257; // guantes
const BROW = 0x4a2208; // cejas, boca y párpados
const EXPOSURE = 1.15;

/** Capa de los objetos que brillan con bloom. */
const BLOOM = 1;

// ───────────────────────── materiales y texturas ─────────────────────────

/** Gris carbón mate, como arcilla: rosca, brazos, piernas y pies. */
const clay = () => new MeshStandardMaterial({ color: CHARCOAL, roughness: 0.65, metalness: 0.2 });

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace; // el canvas pinta colores sRGB
  return tex;
}

function radialTexture(stops: [number, string][]) {
  return canvasTexture(128, (ctx, s) => {
    const g = ctx.createRadialGradient(s / 2, s / 2, 0, s / 2, s / 2, s / 2);
    stops.forEach(([at, color]) => g.addColorStop(at, color));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, s, s);
  });
}

/** Iris marrón oscuro con un degradado miel abajo y la pupila negra al centro. */
function irisTexture() {
  return canvasTexture(256, (ctx, s) => {
    const c = s / 2;
    ctx.beginPath();
    ctx.arc(c, c, c, 0, Math.PI * 2);
    ctx.clip();
    // Café oscuro arriba → ámbar abajo (el canvas se voltea al subirlo: abajo del canvas = abajo del ojo).
    const base = ctx.createLinearGradient(0, 0, 0, s);
    base.addColorStop(0, "#1c0903");
    base.addColorStop(0.5, "#4a1f06");
    base.addColorStop(0.82, "#a85512");
    base.addColorStop(1, "#e07a14");
    ctx.fillStyle = base;
    ctx.fillRect(0, 0, s, s);
    // Borde más oscuro para que el iris tenga contorno.
    const edge = ctx.createRadialGradient(c, c, c * 0.7, c, c, c);
    edge.addColorStop(0, "rgba(25,10,2,0)");
    edge.addColorStop(1, "rgba(28,9,3,0.6)");
    ctx.fillStyle = edge;
    ctx.fillRect(0, 0, s, s);
    ctx.fillStyle = "#0a0402";
    ctx.beginPath();
    ctx.arc(c, c * 0.95, c * 0.44, 0, Math.PI * 2);
    ctx.fill();
  });
}

/**
 * Vidrio ámbar con transmisión. Un shader suma una luz interna: amarilla en el centro, naranja en
 * los bordes (fresnel) y más intensa abajo, donde nace del filamento. `glow` se anima.
 */
function glassMaterial(glow: { value: number }) {
  const m = new MeshPhysicalMaterial({
    color: 0xf59200, // base naranja: el amarillo del centro lo pone el degradado emisivo
    transmission: 0.1, // poca: más oscurecería el vidrio contra el fondo
    thickness: 1.5,
    roughness: 0.08,
    clearcoat: 1,
    clearcoatRoughness: 0.06,
    // Sin escribir profundidad: el filamento (transparente, se dibuja después) se ve a través del
    // vidrio, y una mano delante sí lo tapa.
    depthWrite: false,
    emissive: 0xffffff,
  });
  m.onBeforeCompile = (shader) => {
    shader.uniforms.uCore = { value: new Color(0xffd21a) };
    shader.uniforms.uRim = { value: new Color(0xfb9e00) };
    shader.uniforms.uGlow = glow;
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vObjY;\nvarying vec3 vObjPos;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvObjY = position.y;\nvObjPos = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace("#include <common>", "#include <common>\nvarying float vObjY;\nvarying vec3 vObjPos;\nuniform vec3 uCore;\nuniform vec3 uRim;\nuniform float uGlow;")
      .replace(
        "#include <emissivemap_fragment>",
        `#include <emissivemap_fragment>
        float fres = pow(1.0 - clamp(abs(dot(normalize(normal), normalize(vViewPosition))), 0.0, 1.0), 1.4);
        float low = smoothstep(0.9, -1.1, vObjY);
        // Fresnel: centro amarillo claro, bordes naranja; algo más de naranja arriba.
        // Amarillo en una zona amplia del centro; el naranja solo aparece cerca del borde.
        vec3 inner = mix(uCore, uRim, smoothstep(0.06, 0.62, fres)); // amarillo solo en el centro; naranja hacia el borde (Fresnel)
        totalEmissiveRadiance = inner * uGlow * (0.78 + 0.35 * low) * (1.0 - 0.35 * fres);`,
      )
      // Reflejo: franja blanca ancha y difuminada que sigue el contorno superior izquierdo de la cúpula.
      .replace(
        "#include <opaque_fragment>",
        `vec2 hd = vec2(vObjPos.x, vObjPos.y - (${DOME_Y.toFixed(3)}));
        float hr = length(hd) / ${DOME_R.toFixed(3)};
        float ha = degrees(atan(hd.y, hd.x));
        float hAlong = smoothstep(96.0, 116.0, ha) * (1.0 - smoothstep(158.0, 185.0, ha));
        float hAcross = smoothstep(0.7, 0.77, hr) * (1.0 - smoothstep(0.83, 0.9, hr));
        float hl = hAlong * hAcross * step(0.0, vObjPos.z);
        outgoingLight = mix(outgoingLight * (1.0 - 0.25 * hAlong * smoothstep(0.55, 0.95, hr)), vec3(1.6), hl * 0.5); // > 1: queda blanco tras el tone mapping
        #include <opaque_fragment>`,
      );
  };
  return m;
}

// ───────────────────────── utilidades de geometría ─────────────────────────

type V3 = [number, number, number];

function mesh(geometry: BufferGeometry, material: Material, position?: V3, scale?: V3) {
  const m = new Mesh(geometry, material);
  if (position) m.position.set(...position);
  if (scale) m.scale.set(...scale);
  return m;
}

/** Tubo suave sobre una Catmull-Rom con las puntas redondeadas (cápsula curva). */
function softTube(points: V3[], radius: number, material: Material) {
  const g = new Group();
  const curve = new CatmullRomCurve3(points.map((p) => new Vector3(...p)), false, "centripetal");
  g.add(new Mesh(new TubeGeometry(curve, 64, radius, 16, false), material));
  for (const p of [points[0], points[points.length - 1]]) g.add(mesh(new SphereGeometry(radius, 16, 12), material, p));
  return g;
}

/**
 * Torno a partir de una spline 2D (perfil radio-altura). LatheGeometry pone las normales hacia
 * afuera solo si el perfil va de abajo hacia arriba, así que se ordena por altura.
 */
function lathe(profile: [number, number][], segments = 96, samples = 80) {
  const points = new SplineCurve(profile.map(([x, y]) => new Vector2(x, y))).getPoints(samples);
  if (points[0].y > points[points.length - 1].y) points.reverse();
  return new LatheGeometry(points, segments);
}

// ───────────────────────── vidrio ─────────────────────────

// Cúpula: semicírculo exacto (radio 1.1, centro en y = -0.1); debajo, el cuello que se estrecha.
// ── Referencia (public/mascota/referencia-foco.png). Unidad = ancho máximo del vidrio; origen =
// centro superior del vidrio; Y hacia ABAJO. En la imagen: origen en el píxel (224, 127), 1 u = 268 px.

const UNIT = 2.2; // 1 u de la referencia en unidades de la escena (ancho del vidrio)
const REF_TOP = 1.0; // y del tope del vidrio en la escena
const BODY_X = 0.183; // desplazamiento del cuerpo: con la inclinación, el tope del vidrio queda en x = 0
const TILT = 0.06; // inclinación del cuerpo desde la base de la rosca
const PIVOT_Y = -2.05; // pivote de la inclinación (base de la rosca)
/** Referencia (u, v) → escena (x, y). */
const refToWorld = (u: number, v: number) => new Vector2(u * UNIT, REF_TOP - v * UNIT);
/** Escena → coordenadas del cuerpo superior (deshace el desplazamiento y la inclinación). */
function worldToUpper(p: Vector2) {
  const x = p.x - BODY_X;
  const y = p.y - PIVOT_Y;
  const c = Math.cos(TILT);
  const s = Math.sin(TILT);
  return new Vector2(x * c + y * s, -x * s + y * c + PIVOT_Y);
}
/** Referencia → coordenadas del cuerpo superior. */
const ref = (u: number, v: number) => worldToUpper(refToWorld(u, v));
/** Referencia → coordenadas del cuerpo sin inclinar (piernas y zapatos). */
const refBody = (u: number, v: number) => refToWorld(u, v).sub(new Vector2(BODY_X, 0));

const DOME_R = 1.1;
const DOME_Y = -0.1;
const GLASS_PROFILE: [number, number][] = [
  ...[90, 72, 54, 36, 18, 0].map((deg): [number, number] => {
    const a = MathUtils.degToRad(deg);
    return [DOME_R * Math.cos(a), DOME_Y + DOME_R * Math.sin(a)];
  }),
  [1.04, -0.45],
  [0.88, -0.74],
  [0.72, -0.97],
  [0.55, -1.14],
  [0.517, -1.354],
];
const GLASS_POINTS = new SplineCurve(GLASS_PROFILE.map(([x, y]) => new Vector2(x, y))).getPoints(120);

/** Radio del vidrio a la altura `y`. */
function radiusAt(y: number) {
  for (let i = 1; i < GLASS_POINTS.length; i++) {
    const a = GLASS_POINTS[i - 1];
    const b = GLASS_POINTS[i];
    if ((a.y - y) * (b.y - y) <= 0) return MathUtils.lerp(a.x, b.x, (y - a.y) / (b.y - a.y || 1));
  }
  return 0;
}

/** Pega un objeto a la superficie del vidrio en (x, y), orientado hacia afuera. */
function onGlass(item: Object3D, x: number, y: number, lift = 0) {
  const r = radiusAt(y) + lift;
  const z = Math.sqrt(Math.max(r * r - x * x, 0.0001));
  item.position.set(x, y, z);
  const normal = new Vector3(x, y * 0.3, z).normalize();
  item.lookAt(item.position.clone().add(normal));
}

// ───────────────────────── cara ─────────────────────────

const EYE_R = 0.297; // +12 %
const EYE_DEPTH = 0.3; // aplastado: el ojo se integra a la curva del vidrio
const EYE_TALL = 1.08; // casi redondo: apenas más alto que ancho
const IRIS_R = 0.7 * EYE_R; // iris circular de ~70 % del ancho del ojo
/** Desplazamiento del iris: la media luna blanca queda a la izquierda y abajo, como en la referencia. */
const IRIS_SHIFT: [number, number] = [0.024, 0.012];

/** Casquete de esfera que mira a +Z con UV planas (para pintarle una textura de frente). */
function frontCap(radius: number, angle: number) {
  const g = new SphereGeometry(radius, 48, 24, 0, Math.PI * 2, 0, angle);
  g.rotateX(Math.PI / 2);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  const span = radius * Math.sin(angle);
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / (2 * span) + 0.5, pos.getY(i) / (2 * span) + 0.5);
  return g;
}

/**
 * Ojo por capas separadas en Z para que ninguna tape a otra: esclerótica → iris completo →
 * brillos; el párpado es una línea fina pegada solo al arco superior.
 */
function buildEye(irisMap: CanvasTexture) {
  const eye = new Group();
  const front = EYE_R * EYE_DEPTH; // z del frente de la esclerótica

  // Sin iluminación: blanco crema plano, sin sombras grises.
  eye.add(mesh(new SphereGeometry(EYE_R, 48, 32), new MeshBasicMaterial({ color: 0xfff6e6, toneMapped: false }), undefined, [1, EYE_TALL, EYE_DEPTH]));

  // Párpado: arco fino solo arriba, apoyado sobre el borde de la esclerótica.
  const lid = mesh(new TorusGeometry(EYE_R * 1.0, 0.02, 8, 48, Math.PI * 0.62), new MeshBasicMaterial({ color: new Color(BROW).multiplyScalar(1 / EXPOSURE), toneMapped: false }));
  lid.rotation.z = Math.PI * 0.19; // centra el arco en la parte de arriba
  lid.scale.set(1, EYE_TALL, 1);
  lid.position.z = front * 0.3; // pegado al borde superior
  eye.add(lid);

  // Iris: casquete propio, apoyado por delante de la esclerótica en todo su borde.
  const look = new Group();
  const capAngle = 1.0;
  const capRadius = IRIS_R / Math.sin(capAngle);
  const irisDepth = 0.35;
  const [sx, sy] = IRIS_SHIFT;
  const reach = Math.min(Math.hypot(sx, sy) + IRIS_R, EYE_R * 0.98);
  const scleraAtRim = front * Math.sqrt(1 - (reach / EYE_R) ** 2);
  const iris = mesh(
    frontCap(capRadius, capAngle),
    new MeshBasicMaterial({ map: irisMap, toneMapped: false, polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2 }),
  );
  iris.scale.set(1, 1, irisDepth); // círculo completo
  iris.position.set(sx, sy, scleraAtRim + 0.012 - capRadius * Math.cos(capAngle) * irisDepth);
  look.add(iris);
  eye.add(look);

  // Brillos fijos (vienen de la luz): grande arriba a la izquierda, punto chico abajo a la derecha.
  const top = iris.position.z + capRadius * irisDepth;
  const shine = new MeshBasicMaterial({ color: 0xffffff });
  eye.add(mesh(new SphereGeometry(0.058, 20, 14), shine, [sx - 0.06, sy + 0.07, top + 0.004], [1, 1.1, 0.3]));
  eye.add(mesh(new SphereGeometry(0.022, 14, 10), shine, [sx + 0.065, sy - 0.07, top - 0.004], [1, 1, 0.3]));
  return { eye, look };
}

function buildFace() {
  const face = new Group(); face.name = "face";
  const eyes: Group[] = [];
  const looks: Group[] = [];
  const irisMap = irisTexture();
  // Sin iluminación: el chocolate queda saturado, sin reflejos grises del entorno.
  // Se divide por la exposición: el tone mapping final (OutputPass) la aplica a toda la imagen.
  const browMaterial = new MeshBasicMaterial({ color: new Color(BROW).multiplyScalar(1 / EXPOSURE), toneMapped: false });
  const blush = new MeshBasicMaterial({
    map: radialTexture([
      [0, "rgba(255,107,53,0.8)"],
      [0.45, "rgba(255,107,53,0.35)"],
      [1, "rgba(255,107,53,0)"],
    ]),
    transparent: true,
    depthWrite: false,
  });

  const brows: Object3D[] = [];
  for (const side of [-1, 1] as const) {
    const { eye, look } = buildEye(irisMap);
    // Pegado al vidrio, pero orientado casi de frente a la cámara (60 % hacia +Z): el ojo derecho ya
    // no se ve de perfil y ambos miden lo mismo.
    onGlass(eye, side < 0 ? -0.33 : 0.572, side < 0 ? -0.166 : -0.012, side < 0 ? 0.008 : 0.03);
    const outward = new Vector3(0, 0, 1).applyQuaternion(eye.quaternion);
    eye.lookAt(eye.position.clone().add(outward.lerp(new Vector3(0, 0, 1), 0.6).normalize()));
    eye.scale.set(1, 0.93, 1);
    face.add(eye);
    eyes.push(eye);
    looks.push(look);

    // Ceja: cápsula corta, gruesa y arqueada, con la punta exterior un poco más baja.
    const brow = softTube(
      [
        [-0.13, -0.008, 0],
        [-0.05, 0.012, 0],
        [0.05, 0.012, 0],
        [0.13, -0.008, 0],
      ],
      0.042,
      browMaterial,
    );
    onGlass(brow, side < 0 ? -0.44 : 0.506, side < 0 ? 0.274 : 0.472, 0.01);
    brow.rotateZ(-0.2 * side); // la punta exterior baja un poco: expresión amable
    brow.userData.baseY = brow.position.y;
    face.add(brow);
    brows.push(brow);

    const cheek = mesh(new PlaneGeometry(0.4, 0.3), blush);
    onGlass(cheek, 0.6 * side, -0.37, 0.012);
    face.add(cheek);
  }

  const smile = softTube(
    [
      [-0.15, 0.03, 0],
      [-0.08, -0.018, 0],
      [0, -0.034, 0],
      [0.08, -0.018, 0],
      [0.15, 0.03, 0],
    ],
    0.028,
    browMaterial,
  );
  onGlass(smile, 0.198, -0.364, 0.012);
  face.add(smile);

  // Boca abierta (hablar): óvalo oscuro bajo la sonrisa; su alto lo pone la animación.
  const mouth = mesh(new SphereGeometry(1, 24, 16), new MeshBasicMaterial({ color: new Color(0x2a0c02).multiplyScalar(1 / EXPOSURE), toneMapped: false }));
  onGlass(mouth, 0, -0.37, 0.004);
  mouth.scale.set(0.1, 0.001, 0.02);
  mouth.visible = false;
  face.add(mouth);
  return { face, eyes, looks, brows, smile, mouth };
}

// ───────────────────────── luz interior ─────────────────────────

function buildFilament() {
  const g = new Group();
  // Transparente: queda fuera de la pasada de transmisión (sin copia refractada) y se dibuja después del vidrio.
  // Amarillo pálido exacto (sin luces); el resplandor lo pone la pasada de bloom con otra copia.
  // #fff3a0 un poco por encima de 1 para que destaque sobre el vidrio amarillo tras el tone mapping.
  // Núcleo casi blanco (con un toque cálido); el halo amarillo lo pone la pasada de bloom.
  const wire = new MeshBasicMaterial({ color: new Color(1.3, 1.25, 0.95), toneMapped: false, transparent: true });
  // Dos lazos (derecho e izquierdo) que salen de dos tallos paralelos; los tallos bajan hasta la rosca.
  const Z = 0.3;
  const loop = (sx: 1 | -1): V3[] =>
    (
      [
        [0.035, -0.93],
        [0.09, -0.77],
        [0.21, -0.65],
        [0.36, -0.64],
        [0.43, -0.75],
        [0.34, -0.87],
        [0.16, -0.92],
        [0.035, -0.93],
      ] as [number, number][]
    ).map(([x, y]) => [x * sx, y, Z]);
  for (const sx of [1, -1] as const) {
    g.add(softTube(loop(sx), 0.046, wire)); // más grueso que antes, como el trazo de la referencia (0,035 u + halo)
    g.add(softTube([[0.045 * sx, -0.93, Z], [0.05 * sx, -1.1, Z], [0.06 * sx, -1.26, Z]], 0.042, wire));
  }

  // Disco luminoso en la base, de donde nacen los tallos.
  const disc = mesh(new CircleGeometry(0.46, 64), new MeshBasicMaterial({ color: new Color(1.3, 1.0, 0.4), toneMapped: false, transparent: true, opacity: 0.95 }), [0, -1.28, 0]);
  disc.rotation.x = -Math.PI / 2;
  g.add(disc);
  // Aro brillante donde el vidrio se une a la rosca.
  const ring = mesh(new TorusGeometry(0.56, 0.016, 10, 72), new MeshBasicMaterial({ color: new Color(1.4, 1.0, 0.35), toneMapped: false }), [0, -1.29, 0]);
  ring.rotation.x = Math.PI / 2;
  g.add(ring);
  g.traverse((o) => {
    o.layers.enable(BLOOM);
    o.renderOrder = 20;
  });
  g.position.x = 0.1; // como en la referencia, el filamento está algo corrido a la derecha
  return { filament: g, wire };
}

// ───────────────────────── rayos ─────────────────────────

function buildRays() {
  const g = new Group();
  const list: Mesh[] = [];
  // Sin iluminación y sin tone mapping: el amarillo #ffd21c sale exacto (con luz se aclaraba a crema).
  const m = new MeshBasicMaterial({ color: 0xffd21c, toneMapped: false, transparent: true });
  // transparent: queda fuera de la pasada de transmisión, así no se refracta dentro del vidrio.
  // Gota corta y gordita: más ancha arriba, más fina abajo.
  const geometry = lathe(
    [
      [0, -0.16],
      [0.066, -0.14],
      [0.084, -0.05],
      [0.105, 0.065],
      [0.11, 0.135],
      [0.072, 0.19],
      [0, 0.205],
    ],
    32,
    40,
  );
  for (const angle of [MathUtils.degToRad(38), 0, MathUtils.degToRad(-38)]) {
    const pivot = new Group(); // gira desde el centro de la cabeza: el rayo apunta hacia afuera
    pivot.rotation.z = angle;
    const ray = mesh(geometry, m.clone(), [0, 1.25, 0]); // material propio: cada rayo parpadea a su ritmo
    ray.layers.enable(BLOOM); // el brillo lo da el bloom, sin halos aparte
    pivot.add(ray);
    g.add(pivot);
    list.push(ray);
  }
  return { rays: g, list, material: m };
}

// ───────────────────────── cuerpo ─────────────────────────

/**
 * Rosca (referencia: ancho 0,51 u, alto 0,33 u): un cilindro interior une tres anillos gruesos,
 * centrados y casi sin separación; abajo, la base redondeada.
 */
function buildBase() {
  const g = new Group();
  g.name = "rosca";
  const m = new MeshStandardMaterial({ color: 0x7b7b7d, roughness: 0.6, metalness: 0.1 }); // gris neutro
  const core = new MeshStandardMaterial({ color: 0x5c5c5e, roughness: 0.7, metalness: 0.1 }); // apenas más oscuro: marca el pliegue
  const RING_R = 0.44; // + grosor 0,12 = radio exterior 0,56 (0,51 u de ancho)
  const TUBE = 0.12;
  g.add(mesh(new CylinderGeometry(0.47, 0.47, 0.62, 48), core, [0, -1.66, 0]));
  for (const y of [-1.46, -1.68, -1.9]) {
    const ring = mesh(new TorusGeometry(RING_R, TUBE, 28, 72), m, [0, y, 0]);
    ring.rotation.x = Math.PI / 2;
    g.add(ring);
  }
  g.add(mesh(new SphereGeometry(0.44, 48, 24, 0, Math.PI * 2, Math.PI / 2, Math.PI / 2), m, [0, -1.97, 0], [1, 0.26, 1]));
  return g;
}

type Ball = [number, number, number, number]; // x, y, z, radio (unidades del mundo)

/**
 * Forma blanda con metaballs (MarchingCubes): las esferas se funden en una sola superficie
 * continua, sin cortes entre dedos y palma. Se calcula una vez al crear la escena.
 */
function blob(material: Material, balls: Ball[], resolution = 48, subtract = 40) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const [x, y, z, r] of balls)
    [x, y, z].forEach((v, i) => {
      lo[i] = Math.min(lo[i], v - r);
      hi[i] = Math.max(hi[i], v + r);
    });
  const center = lo.map((v, i) => (v + hi[i]) / 2);
  const half = Math.max(...hi.map((v, i) => v - lo[i])) * 0.62; // margen: la superficie crece al fundirse
  const mc = new MarchingCubes(resolution, material, false, false, 60000);
  mc.reset();
  for (const [x, y, z, r] of balls) {
    const rn = r / (2 * half);
    mc.addBall(
      0.5 + (x - center[0]) / (2 * half),
      0.5 + (y - center[1]) / (2 * half),
      0.5 + (z - center[2]) / (2 * half),
      rn * rn * (mc.isolation + subtract),
      subtract,
    );
  }
  mc.update();
  mc.position.set(center[0], center[1], center[2]);
  mc.scale.setScalar(half);
  mc.frustumCulled = false;
  return mc;
}

/** Puño cerrado: bola achatada con nudillos suaves y el pulgar curvado al frente, todo fundido. */
function buildFist(skin: Material) {
  const balls: Ball[] = [
    [0, 0.035, 0, 0.17],
    [0, -0.045, 0, 0.17],
    ...[0.09, 0.03, -0.03, -0.09].map((y): Ball => [0.1, y, 0.1, 0.075]),
    [-0.11, 0.06, 0.1, 0.05],
    [-0.04, 0.09, 0.16, 0.05],
    [0.05, 0.07, 0.18, 0.048],
  ];
  const h = new Group();
  h.add(blob(skin, balls));
  return h;
}

/** Mano abierta tipo mitón: palma redonda, dedos unidos curvados hacia afuera y el pulgar arriba. */
function buildMitten(skin: Material) {
  const balls: Ball[] = [
    [0, 0, 0, 0.15],
    [0.06, 0.02, 0, 0.13],
    [-0.05, -0.03, 0, 0.12],
  ];
  // Tres dedos horizontales y redondeados, unidos a la palma; la separación deja surcos visibles.
  [
    [0.078, 0.24],
    [0.0, 0.27],
    [-0.078, 0.22],
  ].forEach(([y, len]) => {
    for (const t of [0, 0.25, 0.5, 0.75, 1]) balls.push([0.06 + len * t, y + 0.012 * t, 0.01, 0.054]);
  });
  // Pulgar a la izquierda, apuntando hacia arriba y afuera.
  for (const [x, y, z] of [
    [-0.08, 0.05, 0.03],
    [-0.13, 0.1, 0.04],
    [-0.17, 0.15, 0.05],
    [-0.19, 0.2, 0.05],
  ])
    balls.push([x, y, z, 0.058]);
  const h = new Group();
  // Más «resta» en el campo: las bolas se funden menos y los surcos entre dedos se marcan.
  const shape = blob(skin, balls, 64, 160);
  h.add(shape);
  h.scale.z = 0.8; // mano un poco aplanada
  return h;
}

// Brazos continuos: cada lado conserva su grupo para una animación posterior.
function buildArms() {
  const arm = new MeshStandardMaterial({ color: 0x6e544e, roughness: 0.65 });
  // Amarillo claro; la sombra se vuelve naranja suave: el emisivo naranja asoma donde llega poca luz.
  const skin = new MeshStandardMaterial({ color: HAND, roughness: 0.5, emissive: 0xde8102, emissiveIntensity: 0.16 });
  const right = new Group(); right.name = "arm-right";
  right.add(softTube([[0.66,-1.002,0],[1.012,-0.892,0.05],[1.32,-0.694,0.1]],0.077,arm));
  const open = buildMitten(skin);
  // Palma hacia arriba y hacia la cámara (giro en X), más grande como en la referencia.
  open.position.set(1.5, -0.6, 0.18); open.rotation.set(-0.5, 0, -0.08); open.scale.set(1.35, 1.35, 1.08);
  right.add(open);
  const left = new Group(); left.name = "arm-left";
  left.add(softTube([[-0.594,-1.024,0],[-0.814,-1.244,0.03],[-0.792,-1.53,0.1]],0.077,arm));
  const fist=buildFist(skin); fist.position.set(-0.726,-1.728,0.13); fist.rotation.z=0.25;
  left.add(fist);
  return {right,left};
}

function buildLegs() {
  const g = new Group();
  const m = clay();
  // Pie: domo ancho con la base plana y el borde redondeado.
  const foot = lathe(
    [
      [0, 0],
      [0.82, 0],
      [0.96, 0.04],
      [1.0, 0.14],
      [0.92, 0.42],
      [0.62, 0.72],
      [0, 0.82],
    ],
    48,
    48,
  );
  for (const side of [-1, 1]) {
    const leg = mesh(new CylinderGeometry(0.1, 0.11, 0.5, 18), m, [0.32 * side, -2.25, 0]);
    leg.rotation.z = 0.2 * side; // en "A": las piernas se abren hacia abajo
    g.add(leg);
    const f = mesh(foot, m, [side < 0 ? -0.44 : 0.484, -2.696, 0.1], [0.319, 0.456, 0.40]);
    f.rotation.y = 0.25 * side;
    g.add(f);
  }
  return g;
}

// ───────────────────────── bloom selectivo ─────────────────────────

const MIX_VERTEX = `varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const MIX_FRAGMENT = `uniform sampler2D baseTexture; uniform sampler2D bloomTexture; varying vec2 vUv;
void main() {
  // Mezcla tipo «pantalla»: el halo se nota sobre lo oscuro y casi no aclara lo que ya es claro
  // (los rayos conservan su amarillo y la boca no se aclara).
  vec4 base = texture2D(baseTexture, vUv);
  vec4 glow = texture2D(bloomTexture, vUv);
  float lum = dot(base.rgb, vec3(0.2126, 0.7152, 0.0722));
  gl_FragColor = vec4(base.rgb + glow.rgb * clamp(1.0 - lum, 0.0, 1.0), base.a);
}`;

// ───────────────────────── escena ─────────────────────────

/** Dónde cae la referencia en el lienzo (px CSS): origen y tamaño de 1 u. */
export type RefFrame = { x: number; y: number; unit: number };
export type MascotHandle = {
  dispose: () => void;
  setEstado: (nombre: MascotState) => void;
  /** Congela toda la animación (para comparar con la referencia). */
  setFrozen: (frozen: boolean) => void;
  referenceFrame: () => RefFrame;
};

export function mountMascot(canvas: HTMLCanvasElement, host: HTMLElement): MascotHandle {
  const renderer = new WebGLRenderer({ canvas, antialias: true });
  renderer.outputColorSpace = SRGBColorSpace;
  // Neutral conserva el amarillo saturado (ACES lo desaturaba hacia crema).
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));

  const scene = new Scene();
  const background = new Color(BG);
  scene.background = background;
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  scene.environment = env;
  scene.environmentIntensity = 0.12; // solo reflejos: más intensidad vuelve lechoso el vidrio

  // Perspectiva cerrada (FOV 22), casi sin deformación: así se compara con la ilustración.
  // Cámara calculada para que el lienzo (mismo aspecto que la imagen, 491 × 586) coincida con la
  // referencia: 1 u = 268 px → el alto visible en z = 0 es 586 · UNIT / 268, y el tope del vidrio
  // (0, REF_TOP) cae en el píxel (224, 127).
  const FOV = 22;
  const viewH = (586 * UNIT) / 268;
  const camDist = viewH / 2 / Math.tan(MathUtils.degToRad(FOV / 2));
  const camX = ((491 / 2 - 224) * UNIT) / 268;
  const camY = REF_TOP - ((586 / 2 - 127) * UNIT) / 268;
  const camera = new PerspectiveCamera(FOV, 491 / 586, 0.1, 60);
  camera.position.set(camX, camY, camDist);
  camera.lookAt(camX, camY, 0);

  // Estudio suave: cielo cálido, luz principal arriba a la izquierda (brillo en el borde izquierdo
  // del vidrio) y un contraluz cálido que separa la silueta del fondo.
  scene.add(new HemisphereLight(0xfff0dc, 0x2a2018, 0.6));
  const key = new DirectionalLight(0xffffff, 1.1);
  key.position.set(-4, 5, 6);
  scene.add(key);
  const rimLight = new DirectionalLight(0xffb45c, 2.4);
  rimLight.position.set(2.5, 3, -5);
  scene.add(rimLight);
  // Contraluz cálido bajo: dibuja el contorno de la rosca, las piernas y los pies.
  const rimLow = new DirectionalLight(0xffa24a, 2.2);
  rimLow.position.set(-3, -1.5, -4);
  scene.add(rimLow);

  const glow = { value: 0.75 };
  const glass = mesh(lathe(GLASS_PROFILE, 128, 120), glassMaterial(glow));
  // El vidrio usa su propio entorno limpio: en RoomEnvironment una caja de luz se reflejaba como un
  // cuadrado en la frente (y envMapIntensity no afecta a scene.environment).
  const glassEnvScene = new Scene();
  glassEnvScene.background = new Color(0x0c0c0c);
  const panel = new Mesh(new PlaneGeometry(5, 7), new MeshBasicMaterial({ color: new Color(1.6, 1.6, 1.6) }));
  panel.position.set(-5, 3.5, 4);
  panel.lookAt(0, 0, 0);
  glassEnvScene.add(panel);
  const glassEnv = pmrem.fromScene(glassEnvScene, 0.06).texture;
  panel.geometry.dispose();
  panel.material.dispose();
  (glass.material as MeshPhysicalMaterial).envMap = glassEnv;
  (glass.material as MeshPhysicalMaterial).envMapIntensity = 0.35;
  // Capa exterior: un cascarón apenas mayor que solo suma un brillo cálido en el borde (Fresnel).
  const shell = new Mesh(
    glass.geometry,
    new ShaderMaterial({
      transparent: true,
      depthWrite: false,
      blending: AdditiveBlending,
      vertexShader: `varying vec3 vN; varying vec3 vV;
        void main() { vec4 mv = modelViewMatrix * vec4(position, 1.0); vN = normalize(normalMatrix * normal); vV = normalize(-mv.xyz); gl_Position = projectionMatrix * mv; }`,
      fragmentShader: `varying vec3 vN; varying vec3 vV;
        void main() { float f = pow(1.0 - max(dot(normalize(vN), normalize(vV)), 0.0), 3.0); gl_FragColor = vec4(vec3(1.0, 0.86, 0.6) * f * 0.55, 1.0); }`,
    }),
  );
  shell.scale.setScalar(1.012);
  glass.add(shell);
  const { face, eyes, looks, brows, smile, mouth } = buildFace();
  const { filament, wire } = buildFilament();
  const { right, left } = buildArms();
  const { rays, list: rayList } = buildRays();

  // Luz cálida dentro del foco: ilumina el filamento y el borde superior de la rosca.
  const bulbLight = new PointLight(0xffc04a, 2.5, 1.8, 2);
  bulbLight.position.set(0, -0.85, 0);

  // La parte de arriba (vidrio, cara, rosca, brazos, rayos) se inclina ~3,5° a la izquierda con
  // el pivote en la base de la rosca; las piernas quedan rectas, apoyadas en el suelo.
  const upper = new Group();
  upper.position.y = -PIVOT_Y;
  upper.add(glass, face, filament, bulbLight, buildBase(), right, left, rays);
  const tilt = new Group();
  tilt.position.y = PIVOT_Y;
  tilt.rotation.z = TILT;
  tilt.add(upper);
  glass.name="glass"; filament.name="filament"; rays.name="rays";
  const body = new Group(); body.name="mascot";
  body.position.x = BODY_X;
  body.add(tilt, buildLegs());
  const root = new Group();
  root.add(body);
  scene.add(root);

  // Bloom selectivo: una pasada solo con lo que brilla (el resto en negro) y luego se suma.
  const renderScene = new RenderPass(scene, camera);
  const bloomPass = new UnrealBloomPass(new Vector2(256, 256), 0.2, 0.3, 0.9);
  const bloomComposer = new EffectComposer(renderer);
  bloomComposer.renderToScreen = false;
  bloomComposer.addPass(renderScene);
  bloomComposer.addPass(bloomPass);
  const mixPass = new ShaderPass(
    new ShaderMaterial({
      uniforms: { baseTexture: { value: null }, bloomTexture: { value: bloomComposer.renderTarget2.texture } },
      vertexShader: MIX_VERTEX,
      fragmentShader: MIX_FRAGMENT,
    }),
    "baseTexture",
  );
  mixPass.needsSwap = true;
  const finalComposer = new EffectComposer(renderer);
  finalComposer.addPass(renderScene);
  finalComposer.addPass(mixPass);
  finalComposer.addPass(new OutputPass());

  const bloomLayer = new Layers();
  bloomLayer.set(BLOOM);
  const black = new MeshBasicMaterial({ color: 0x000000 });
  const rayGlow = new MeshBasicMaterial({ color: new Color(1.6, 1.0, 0.02), toneMapped: false });
  // Resplandor cálido y pequeño del filamento (solo en la pasada de bloom).
  const wireGlow = new MeshBasicMaterial({ color: new Color(1.7, 1.25, 0.15), toneMapped: false }); // halo amarillo
  const saved = new Map<Mesh, Material | Material[]>();
  const renderBloom = () => {
    scene.background = null;
    glass.visible = false; // el vidrio no tapa el filamento en esta pasada
    // Los rayos brillan en esta pasada con una copia más intensa: el halo existe aunque su color
    // real quede bajo el umbral.
    for (const r of rayList) {
      saved.set(r, r.material);
      r.material = rayGlow;
    }
    filament.traverse((o) => {
      if (o instanceof Mesh && o.material === wire) {
        saved.set(o, o.material);
        o.material = wireGlow;
      }
    });
    scene.traverse((o) => {
      if (o instanceof Mesh && !bloomLayer.test(o.layers)) {
        saved.set(o, o.material);
        o.material = black;
      }
    });
    bloomComposer.render();
    saved.forEach((m, o) => (o.material = m));
    saved.clear();
    glass.visible = true;
    scene.background = background;
  };

  // Comparación estática: ni cursor, resortes ni parpadeo modifican la pose.
  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    renderer.setSize(width, height, false);
    const ratio = renderer.getPixelRatio();
    bloomComposer.setPixelRatio(ratio); finalComposer.setPixelRatio(ratio);
    bloomComposer.setSize(width, height); finalComposer.setSize(width, height);
    camera.aspect = width / height; camera.updateProjectionMatrix();
  };
  const resizeObserver = new ResizeObserver(resize); resizeObserver.observe(host); resize();
  let visible = true;
  const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting)); io.observe(host);
  const setEstado = (_name: MascotState) => { void _name; }; // Fase 6 pendiente de aprobación.
  // Causa del aviso «No se pudo iniciar la vista 3D»: el objeto devuelto usaba setFrozen y
  // referenceFrame sin definirlos (ReferenceError dentro de mountMascot → catch del componente).
  const setFrozen = (_frozen: boolean) => { void _frozen; }; // la pose ya es fija hasta la fase 6
  const ndc = new Vector3();
  /** Dónde caen el origen de la referencia y 1 u en el lienzo, en px CSS. */
  const referenceFrame = (): RefFrame => {
    const { width, height } = host.getBoundingClientRect();
    const toPx = (x: number, y: number) => {
      ndc.set(x, y, 0).project(camera);
      return [((ndc.x + 1) / 2) * width, ((1 - ndc.y) / 2) * height];
    };
    const [ox, oy] = toPx(0, REF_TOP);
    const [ux] = toPx(UNIT, REF_TOP);
    return { x: ox, y: oy, unit: ux - ox };
  };
  renderer.setAnimationLoop(() => { if (visible) { renderBloom(); finalComposer.render(); (window as unknown as { __mascotFrames?: number }).__mascotFrames = renderer.info.render.frame; } });

  return {
    setEstado,
    setFrozen,
    referenceFrame,
    dispose() {
      renderer.setAnimationLoop(null);
      resizeObserver.disconnect();
      io.disconnect();
      const materials = new Set<Material>([black, rayGlow, wireGlow]);
      scene.traverse((o) => {
        if (o instanceof Mesh || o instanceof Sprite) {
          o.geometry.dispose();
          for (const m of [o.material].flat()) materials.add(m);
        }
      });
      for (const m of materials) {
        for (const value of Object.values(m)) if (value instanceof CanvasTexture) value.dispose();
        m.dispose();
      }
      bloomComposer.dispose();
      finalComposer.dispose();
      env.dispose();
      glassEnv.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
