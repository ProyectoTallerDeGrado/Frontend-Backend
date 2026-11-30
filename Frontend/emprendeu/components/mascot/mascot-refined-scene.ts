import {
  AlwaysStencilFunc,
  BufferGeometry,
  CanvasTexture,
  CatmullRomCurve3,
  Color,
  DoubleSide,
  EqualStencilFunc,
  Float32BufferAttribute,
  Group,
  HalfFloatType,
  HemisphereLight,
  KeepStencilOp,
  LatheGeometry,
  LessEqualDepth,
  MathUtils,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  Object3D,
  PCFSoftShadowMap,
  PerspectiveCamera,
  PlaneGeometry,
  PMREMGenerator,
  PointLight,
  Quaternion,
  ReplaceStencilOp,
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
  WebGLRenderTarget,
  DirectionalLight,
  type Material,
} from "three";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MarchingCubes } from "three/addons/objects/MarchingCubes.js";
import { EffectComposer } from "three/addons/postprocessing/EffectComposer.js";
import { OutputPass } from "three/addons/postprocessing/OutputPass.js";
import { RenderPass } from "three/addons/postprocessing/RenderPass.js";
import { ShaderPass } from "three/addons/postprocessing/ShaderPass.js";
import { UnrealBloomPass } from "three/addons/postprocessing/UnrealBloomPass.js";

import type { MascotState } from "./moods";

/**
 * Mascota del CIE-U (Foki): bombilla 3D modelada en código con three.js y guantes esculpidos en
 * Blender (`mascot-sculpted-gloves.glb`, cinco formas: abierta, puño relajado, puño celebrando,
 * manopla descansando/esperando y mano pensando en el mentón).
 * Unidad de referencia = 2.2; tope del vidrio y = 1, frente = +Z; suelas y = -2.696.
 * El filamento y su bloom se enmascaran con stencil sobre el vidrio visible para que brazos,
 * manos, cara y rosca lo ocluyan correctamente desde cualquier ángulo.
 */

const BG = 0x303030; // Neutral oscurece los tonos bajos: en pantalla queda ≈ #1a1a1a
const EXPOSURE = 1.15;

// ───────────────────────── materiales y texturas ─────────────────────────

function canvasTexture(size: number, draw: (ctx: CanvasRenderingContext2D, size: number) => void) {
  const c = document.createElement("canvas");
  c.width = c.height = size;
  draw(c.getContext("2d")!, size);
  const tex = new CanvasTexture(c);
  tex.colorSpace = SRGBColorSpace;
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

/**
 * Vidrio dorado translúcido calibrado a las imágenes de referencia de Foki:
 * brillo interno radial del filamento, doble pared vítrea Fresnel con borde luminoso,
 * reflejo satinado dependiente de la cámara, rubor cálido en las mejillas y transición
 * cromática al rojo encendido en el estado `enojado`.
 */
function glassMaterial(glow: { value: number }, anger: { value: number }) {
  const m = new MeshStandardMaterial({
    color: 0xffffff,
    roughness: 1.0,
    metalness: 0.0,
    depthWrite: true,
    emissive: 0xffffff,
    envMapIntensity: 0,
  });
  m.onBeforeCompile = (shader) => {
    // Escala lineal calibrada para NeutralToneMapping: vidrio cristalino dorado vibrante,
    // pared Fresnel nítida (#fff2a4) y profundidad ámbar rica en el cuello y bordes.
    const c = (hex: number, boost = 1.08) => new Color(hex).multiplyScalar(boost / EXPOSURE);
    shader.uniforms.uTop = { value: c(0xfa8e12, 1.04) };         // cúpula alta ámbar cálida
    shader.uniforms.uForehead = { value: c(0xffcb12, 1.12) };    // frente dorada vibrante (#fdcf1f)
    shader.uniforms.uUnderMouth = { value: c(0xffda38, 1.18) };  // centro luminoso entre ojos y boca
    shader.uniforms.uCoreGlow = { value: c(0xffe84e, 1.24) };    // resplandor interno del filamento
    shader.uniforms.uBasePool = { value: c(0xfff282, 1.44) };    // baño de luz sobre la base de la rosca
    shader.uniforms.uLeftMid = { value: c(0xf79402, 1.06) };     // curvatura izquierda saturada
    shader.uniforms.uRightMid = { value: c(0xfa9e06, 1.08) };    // curvatura derecha saturada
    shader.uniforms.uGlassRim = { value: c(0xfff3a8, 1.56) };    // pared de vidrio luminosa y cristalina
    shader.uniforms.uOuterEdge = { value: c(0xee8a08, 1.02) };   // silueta exterior ámbar nítida
    shader.uniforms.uLowLeft = { value: c(0xf58e02, 1.06) };     // cuello izquierdo ámbar rico
    shader.uniforms.uLowRight = { value: c(0xfa9c08, 1.08) };    // cuello derecho ámbar rico
    shader.uniforms.uBlush = { value: c(0xfc681c, 1.10) };       // mejillas coral-melocotón cálidas
    // Paleta roja encendida calibrada a `enojado.jpeg`
    shader.uniforms.uRedTop = { value: c(0xdc1c18, 1.08) };
    shader.uniforms.uRedForehead = { value: c(0xff5a34, 1.14) };
    shader.uniforms.uRedUnderMouth = { value: c(0xff6f42, 1.18) };
    shader.uniforms.uRedCoreGlow = { value: c(0xff7e50, 1.22) };
    shader.uniforms.uRedBasePool = { value: c(0xffb878, 1.38) };
    shader.uniforms.uRedLeftMid = { value: c(0xe42218, 1.08) };
    shader.uniforms.uRedRightMid = { value: c(0xec2a1e, 1.08) };
    shader.uniforms.uRedGlassRim = { value: c(0xffb4a2, 1.50) };
    shader.uniforms.uRedOuterEdge = { value: c(0xc41814, 1.04) };
    shader.uniforms.uRedLowLeft = { value: c(0xde2016, 1.06) };
    shader.uniforms.uRedLowRight = { value: c(0xe8281c, 1.08) };
    shader.uniforms.uRedBlush = { value: c(0xde1c18, 1.18) };
    shader.uniforms.uGlow = glow;
    shader.uniforms.uAnger = anger;

    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying vec3 vObj; varying vec3 vN; varying vec3 vEye;")
      .replace(
        "#include <begin_vertex>",
        "#include <begin_vertex>\nvObj=position;vN=normalize(normalMatrix*normal);vEye=-(modelViewMatrix*vec4(position,1.0)).xyz;",
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        varying vec3 vObj; varying vec3 vN; varying vec3 vEye;
        uniform vec3 uTop; uniform vec3 uForehead; uniform vec3 uUnderMouth;
        uniform vec3 uCoreGlow; uniform vec3 uBasePool;
        uniform vec3 uLeftMid; uniform vec3 uRightMid;
        uniform vec3 uGlassRim; uniform vec3 uOuterEdge;
        uniform vec3 uLowLeft; uniform vec3 uLowRight;
        uniform vec3 uBlush;
        uniform vec3 uRedTop; uniform vec3 uRedForehead; uniform vec3 uRedUnderMouth;
        uniform vec3 uRedCoreGlow; uniform vec3 uRedBasePool;
        uniform vec3 uRedLeftMid; uniform vec3 uRedRightMid;
        uniform vec3 uRedGlassRim; uniform vec3 uRedOuterEdge;
        uniform vec3 uRedLowLeft; uniform vec3 uRedLowRight;
        uniform vec3 uRedBlush;
        uniform float uGlow; uniform float uAnger;`,
      )
      .replace(
        "#include <color_fragment>",
        `#include <color_fragment>
      vec3 N = normalize(vN);
      vec3 V = normalize(vEye);
      float ndv = clamp(abs(dot(N, V)), 0.0, 1.0);
      float f = pow(1.0 - ndv, 1.35);
      float sideR = smoothstep(-0.22, 0.22, vObj.x);
      float glowBoost = clamp(uGlow, 0.65, 1.35);
      float ang = clamp(uAnger, 0.0, 1.0);

      vec3 topC = mix(uTop, uRedTop, ang);
      vec3 foreheadC = mix(uForehead, uRedForehead, ang);
      vec3 underMouthC = mix(uUnderMouth, uRedUnderMouth, ang);
      vec3 coreGlowC = mix(uCoreGlow, uRedCoreGlow, ang);
      vec3 basePoolC = mix(uBasePool, uRedBasePool, ang);
      vec3 leftMidC = mix(uLeftMid, uRedLeftMid, ang);
      vec3 rightMidC = mix(uRightMid, uRedRightMid, ang);
      vec3 glassRimC = mix(uGlassRim, uRedGlassRim, ang);
      vec3 outerEdgeC = mix(uOuterEdge, uRedOuterEdge, ang);
      vec3 lowLeftC = mix(uLowLeft, uRedLowLeft, ang);
      vec3 lowRightC = mix(uLowRight, uRedLowRight, ang);
      vec3 blushC = mix(uBlush, uRedBlush, ang);

      // 1. Base vertical translúcida: centro luminoso -> cúpula ámbar cálida (o roja en enojado)
      vec3 warm = mix(foreheadC, topC, smoothstep(0.22, 0.94, vObj.y));

      // Iluminación suave en el rostro central (entre ojos y bajo la boca)
      float faceCenter = exp(-dot((vObj.xy - vec2(0.06, -0.26)) / vec2(0.68, 0.56), (vObj.xy - vec2(0.06, -0.26)) / vec2(0.68, 0.56)));
      warm = mix(warm, underMouthC, faceCenter * 0.55 * smoothstep(-0.2, 0.35, vObj.z));

      // 2. Profundidad saturada en las curvaturas laterales (da volumen esférico de vidrio)
      vec3 sideMid = mix(leftMidC, rightMidC, sideR);
      float midBand = smoothstep(-1.25, -0.25, vObj.y) * (1.0 - smoothstep(0.45, 0.95, vObj.y));
      float depthRing = smoothstep(0.14, 0.56, f) * (1.0 - smoothstep(0.80, 0.96, f));
      warm = mix(warm, sideMid, depthRing * midBand * 0.88);

      // Zona baja del cuello: ámbar/rojo cálido hacia los bordes, más luminoso al centro
      vec3 lowCol = mix(lowLeftC, lowRightC, sideR);
      float lowMask = 1.0 - smoothstep(-1.20, -0.56, vObj.y);
      warm = mix(warm, lowCol, lowMask * (0.58 + 0.36 * smoothstep(0.14, 0.72, f)));

      // 3. Resplandor interno radial del filamento
      vec2 filD = (vObj.xy - vec2(0.05, -0.78)) / vec2(0.50, 0.42);
      float filRadial = exp(-dot(filD, filD)) * smoothstep(-0.20, 0.35, vObj.z);
      warm = mix(warm, coreGlowC, filRadial * 0.32 * glowBoost);

      // Halo luminoso cálido en la base del vidrio sobre la rosca
      vec2 baseD = (vObj.xy - vec2(0.04, -1.27)) / vec2(0.42, 0.19);
      float baseRadial = exp(-dot(baseD, baseD)) * smoothstep(-0.30, 0.2, vObj.z);
      warm = mix(warm, basePoolC, baseRadial * 0.44 * glowBoost);

      // 4. Mejillas ruborizadas coral-melocotón (más intensas al enojarse)
      vec2 leftCheek = (vObj.xy - vec2(-0.56, -0.44)) / vec2(0.26, 0.18);
      vec2 rightCheek = (vObj.xy - vec2(0.67, -0.37)) / vec2(0.25, 0.17);
      float blush = max(exp(-dot(leftCheek, leftCheek)), exp(-dot(rightCheek, rightCheek)));
      warm = mix(warm, blushC, blush * mix(0.74, 0.88, ang) * smoothstep(0.05, 0.28, vObj.z));

      // 5. Doble pared de vidrio cristalina (línea Fresnel nítida recorriendo todo el contorno y cuello)
      float glassWall = smoothstep(0.68, 0.83, f) * (1.0 - smoothstep(0.91, 0.985, f));
      float wallBias = mix(0.78, 1.0, sideR) * (0.84 + 0.16 * smoothstep(-0.5, 0.7, vObj.y));
      float neckRim = (1.0 - smoothstep(-1.34, -0.48, vObj.y)) * smoothstep(0.58, 0.83, f) * (1.0 - smoothstep(0.91, 0.985, f));
      warm = mix(warm, glassRimC, clamp(glassWall * wallBias * 0.84 + neckRim * 0.68, 0.0, 0.90));

      // Arco vítreo fino sobre la coronilla de la cúpula
      float topCrest = smoothstep(0.75, 0.98, vObj.y) * smoothstep(0.42, 0.78, f) * (1.0 - smoothstep(0.88, 0.985, f));
      warm = mix(warm, glassRimC, topCrest * 0.52);

      // Silueta exterior limpia para recortar con nitidez sobre fondo oscuro o claro
      warm = mix(warm, outerEdgeC, smoothstep(0.90, 0.995, f) * 0.72);

      // 6. Brillo especular vítreo dependiente de la cámara (luce como vidrio real al rotar en 3D)
      vec3 keyDir = normalize(vec3(-0.52, 0.58, 0.63));
      vec3 halfKey = normalize(keyDir + V);
      float specSoft = pow(max(0.0, dot(N, halfKey)), 26.0) * 0.10;
      vec3 rimDir = normalize(vec3(0.75, 0.35, 0.56));
      vec3 halfRim = normalize(rimDir + V);
      float specRim = pow(max(0.0, dot(N, halfRim)), 38.0) * 0.12;
      warm += mix(vec3(1.0, 0.95, 0.78), vec3(1.0, 0.86, 0.82), ang) * (specSoft + specRim);

      diffuseColor.rgb = vec3(0.0);
    `,
      )
      .replace(
        "#include <emissivemap_fragment>",
        "#include <emissivemap_fragment>\n totalEmissiveRadiance = warm * (0.95 + 0.06 * uGlow);",
      );
  };
  return m;
}

/** Reflejo vítreo curvo adherido a la superficie, con borde limpio y brillo cremoso. */
function reflection(points: V3[], width: number, opacity: number, tailFade = 0.0) {
  const curve = new CatmullRomCurve3(points.map((point) => new Vector3(...point)));
  const vertices: number[] = [];
  const uv: number[] = [];
  const indices: number[] = [];
  const lengthSegments = 80;
  const widthSegments = 10;
  const stride = widthSegments + 1;
  for (let row = 0; row <= lengthSegments; row++) {
    const t = row / lengthSegments;
    const center = curve.getPoint(t);
    const tangent = curve.getTangent(t);
    const side = new Vector2(-tangent.y, tangent.x).normalize();
    const halfWidth = width * Math.pow(Math.sin(Math.PI * t), 0.32);
    for (let column = 0; column <= widthSegments; column++) {
      const u = column / widthSegments;
      const across = (2 * u - 1) * halfWidth;
      const x = center.x + side.x * across;
      const y = center.y + side.y * across;
      const r = radiusAt(y);
      const z = Math.sqrt(Math.max(0.001, r * r - x * x)) + 0.022;
      vertices.push(x + glassAxisAt(y), y, z);
      uv.push(u, t);
      if (row < lengthSegments && column < widthSegments) {
        const index = row * stride + column;
        indices.push(index, index + 1, index + stride, index + 1, index + stride + 1, index + stride);
      }
    }
  }

  const geometry = new BufferGeometry();
  geometry.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geometry.setAttribute("uv", new Float32BufferAttribute(uv, 2));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  const map = canvasTexture(128, (ctx, size) => {
    const gradient = ctx.createLinearGradient(0, 0, size, 0);
    gradient.addColorStop(0, "rgba(255,253,242,0)");
    gradient.addColorStop(0.08, "rgba(255,253,244,.88)");
    gradient.addColorStop(0.45, "rgba(255,255,250,1)");
    gradient.addColorStop(0.90, "rgba(255,253,244,.94)");
    gradient.addColorStop(1, "rgba(255,253,242,0)");
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, size, size);
    if (tailFade > 0) {
      ctx.globalCompositeOperation = "destination-in";
      const vGrad = ctx.createLinearGradient(0, 0, 0, size);
      vGrad.addColorStop(0, "rgba(255,255,255,0.92)");
      vGrad.addColorStop(0.15, "rgba(255,255,255,1)");
      vGrad.addColorStop(0.75, `rgba(255,255,255,${(1 - tailFade * 0.45).toFixed(2)})`);
      vGrad.addColorStop(1, `rgba(255,255,255,${(1 - tailFade).toFixed(2)})`);
      ctx.fillStyle = vGrad;
      ctx.fillRect(0, 0, size, size);
    }
  });
  const patch = new Mesh(
    geometry,
    new MeshBasicMaterial({
      map,
      transparent: true,
      opacity,
      depthWrite: false,
      toneMapped: false,
      side: DoubleSide,
    }),
  );
  patch.renderOrder = 5;
  return patch;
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
  const curve = new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    false,
    "centripetal",
  );
  g.add(new Mesh(new TubeGeometry(curve, 64, radius, 16, false), material));
  for (const p of [points[0], points[points.length - 1]]) {
    g.add(mesh(new SphereGeometry(radius, 16, 12), material, p));
  }
  return g;
}

function lathe(profile: [number, number][], segments = 96, samples = 80) {
  const points = new SplineCurve(profile.map(([x, y]) => new Vector2(x, y))).getPoints(samples);
  if (points[0].y > points[points.length - 1].y) points.reverse();
  return new LatheGeometry(points, segments);
}

// ───────────────────────── vidrio ─────────────────────────

const DOME_R = 1.1;
const DOME_Y = -0.1;
// Cuello con curva continua sin quiebre; ancho inferior 0.47 (radio 0.47 * 2.2 / 2 = 0.517)
const GLASS_PROFILE: [number, number][] = [
  ...[90, 72, 54, 36, 18, 0].map((deg): [number, number] => {
    const a = MathUtils.degToRad(deg);
    return [DOME_R * Math.cos(a), DOME_Y + DOME_R * Math.sin(a)];
  }),
  [1.078, -0.42],
  [0.922, -0.73],
  [0.738, -0.98],
  [0.578, -1.18],
  [0.517, -1.368],
];
const SOCKET_X = 0.047;

function glassAxisAt(y: number) {
  return SOCKET_X * MathUtils.smoothstep(-y, 0.76, 1.32);
}

const GLASS_POINTS = new SplineCurve(GLASS_PROFILE.map(([x, y]) => new Vector2(x, y))).getPoints(128);

function glassGeometry() {
  const geometry = new LatheGeometry([...GLASS_POINTS].reverse(), 128);
  const position = geometry.getAttribute("position");
  const normal = geometry.getAttribute("normal");
  const warpedNormal = new Vector3();
  for (let i = 0; i < position.count; i++) {
    const y = position.getY(i);
    position.setX(i, position.getX(i) + glassAxisAt(y));
    const axisSlope = (glassAxisAt(y + 0.001) - glassAxisAt(y - 0.001)) / 0.002;
    warpedNormal.fromBufferAttribute(normal, i);
    warpedNormal.y -= axisSlope * warpedNormal.x;
    warpedNormal.normalize();
    normal.setXYZ(i, warpedNormal.x, warpedNormal.y, warpedNormal.z);
  }
  return geometry;
}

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
  item.position.set(x + glassAxisAt(y), y, z);
  const normal = new Vector3(x, y * 0.3, z).normalize();
  item.lookAt(item.position.clone().add(normal));
}

// ───────────────────────── cara (ojos con shader + párpados + boca D) ─────────────────────────

function ovalGeometry(width: number, height: number, depth: number) {
  const g = new SphereGeometry(1, 64, 40);
  g.scale(width / 2, height / 2, depth);
  const pos = g.attributes.position;
  const uv = g.attributes.uv;
  for (let i = 0; i < pos.count; i++) uv.setXY(i, pos.getX(i) / width + 0.5, pos.getY(i) / height + 0.5);
  return g;
}

function taperedTube(points: V3[], radius: number, material: Material) {
  const curve = new CatmullRomCurve3(
    points.map((p) => new Vector3(...p)),
    false,
    "centripetal",
  );
  const geo = new TubeGeometry(curve, 64, radius, 16, false);
  const pos = geo.attributes.position;
  for (let i = 0; i <= 64; i++) {
    const center = curve.getPointAt(i / 64);
    const factor = 0.48 + 0.52 * Math.pow(Math.sin((Math.PI * i) / 64), 0.7);
    for (let j = 0; j <= 16; j++) {
      const k = i * 17 + j;
      const v = new Vector3().fromBufferAttribute(pos, k).sub(center).multiplyScalar(factor).add(center);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  geo.computeVertexNormals();
  const group = new Group();
  group.add(new Mesh(geo, material));
  for (const pt of [points[0], points.at(-1)!]) group.add(mesh(new SphereGeometry(radius * 0.48, 20, 12), material, pt));
  return group;
}

type EyeShaderUniforms = {
  uLook: { value: Vector2 };
  uLid: { value: number };
  uLidTilt: { value: number };
  uAnger: { value: number };
  uLeft: { value: number };
  uAspect: { value: number };
};

/**
 * Shader del ojo completo: esclerótica crema, iris marrón/ámbar recortado dentro del globo (nunca
 * se sale al mirar arriba-derecha en `pensando`), brillos especulares nítidos y párpado 3D
 * con inclinación (triste/enojado), pliegue y pestaña oscura para parpadeos y expresiones.
 */
function createEyeShaderMaterial(left: boolean, aspect: number) {
  const uniforms: EyeShaderUniforms = {
    uLook: { value: new Vector2(0, 0) },
    uLid: { value: 0 },
    uLidTilt: { value: 0 },
    uAnger: { value: 0 },
    uLeft: { value: left ? 1 : 0 },
    uAspect: { value: aspect },
  };
  const mat = new ShaderMaterial({
    uniforms,
    toneMapped: false,
    vertexShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      void main() {
        vUv = uv;
        vNormalView = normalize(normalMatrix * normal);
        gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
      }
    `,
    fragmentShader: `
      varying vec2 vUv;
      varying vec3 vNormalView;
      uniform vec2 uLook;
      uniform float uLid;
      uniform float uLidTilt;
      uniform float uAnger;
      uniform float uLeft;
      uniform float uAspect;

      // Convierte colores sRGB medidos de las referencias a espacio lineal para OutputPass (Neutral + sRGB)
      vec3 toLin(vec3 srgb) {
        return pow(max(srgb, 0.0), vec3(2.2)) / 1.15;
      }

      void main() {
        vec2 p = (vUv - 0.5) * 2.0;
        float rEye = length(p);
        float ang = clamp(uAnger, 0.0, 1.0);

        // Esclerótica luminosa crema-blanco con sombra ambiental suave bajo el párpado superior
        // y borde inferior integrado cálidamente al foco (sin aro marrón duro abajo, igual a biebenida)
        vec3 sclera = mix(toLin(vec3(1.0, 0.992, 0.97)), toLin(vec3(0.99, 0.94, 0.84)), smoothstep(0.28, 0.88, rEye));
        // Sombra suave superior proyectada por el arco de pestaña (da volumen y vida al ojo)
        float topAO = smoothstep(0.30, 0.96, p.y);
        sclera = mix(sclera, toLin(vec3(0.84, 0.67, 0.50)), topAO * 0.42);
        // Transición cálida melocotón-dorada (o coral-roja en enojado) en el borde exterior/inferior
        vec3 edgeTint = mix(toLin(vec3(0.95, 0.72, 0.44)), toLin(vec3(0.94, 0.40, 0.28)), ang);
        sclera = mix(sclera, edgeTint, smoothstep(0.76, 1.01, rEye) * 0.65);
        if (uLeft > 0.5) {
          float warmCorner = exp(-dot((vUv - vec2(0.14, 0.28)) * 2.0, (vUv - vec2(0.14, 0.28)) * 2.0));
          sclera = mix(sclera, mix(toLin(vec3(0.96, 0.63, 0.34)), toLin(vec3(0.92, 0.34, 0.24)), ang), warmCorner * 0.24);
        }

        // Iris calibrado a la referencia: izq 0.17x0.20 en (-0.11,0.53), der 0.16x0.205 en (0.225,0.475)
        vec2 baseIris = uLeft > 0.5 ? vec2(0.28, -0.01) : vec2(-0.24, -0.03);
        vec2 irisCenter = baseIris + uLook;

        vec2 irisRad = uLeft > 0.5 ? vec2(0.66, 0.77) : vec2(0.69, 0.77);
        vec2 dIris = (p - irisCenter) / irisRad;
        float rIris = length(dIris);
        float irisMask = 1.0 - smoothstep(0.94, 1.01, rIris);

        // Iris más oscuro (#361102 y #5b2508); media luna #cd5200 a #f6b203 SOLO en el 25% inferior
        float irisY = clamp(dIris.y * 0.5 + 0.5, 0.0, 1.0);
        vec3 colDark = toLin(vec3(0.212, 0.067, 0.008));   // #361102
        vec3 colMid  = toLin(vec3(0.357, 0.145, 0.031));   // #5b2508
        vec3 colAmb1 = toLin(vec3(0.804, 0.322, 0.0));     // #cd5200
        vec3 colAmb2 = toLin(vec3(0.965, 0.698, 0.012));   // #f6b203

        vec3 irisCol = mix(colMid, colDark, smoothstep(0.22, 0.62, irisY));

        // Media luna ámbar (#cd5200 -> #f6b203) concentrada en el 25 % inferior + reflejo cálido del filamento
        float bottomBand = 1.0 - smoothstep(0.05, 0.28, irisY);
        vec2 crescentPos = dIris - vec2(uLeft > 0.5 ? 0.04 : -0.03, -0.76);
        float crescent = exp(-dot(crescentPos / vec2(0.56, 0.24), crescentPos / vec2(0.56, 0.24)));
        vec3 amberGrad = mix(colAmb2, colAmb1, smoothstep(0.0, 0.24, irisY));
        irisCol = mix(irisCol, amberGrad * 1.32, clamp(bottomBand * 0.88 + crescent * 0.78, 0.0, 0.96));
        // Pequeño punto de rebote dorado del filamento en el fondo del iris
        vec2 bouncePos = dIris - vec2(uLeft > 0.5 ? 0.03 : -0.02, -0.82);
        float bounceDot = exp(-dot(bouncePos / vec2(0.24, 0.14), bouncePos / vec2(0.24, 0.14)));
        irisCol += toLin(vec3(1.0, 0.88, 0.36)) * bounceDot * 0.68;

        // Pupila profunda (#210801)
        vec2 pupilPos = dIris - vec2(uLeft > 0.5 ? 0.03 : -0.02, 0.06);
        float rPupil = length(pupilPos / vec2(0.56, 0.60));
        float pupilMask = 1.0 - smoothstep(0.70, 0.96, rPupil);
        irisCol = mix(irisCol, toLin(vec3(0.12, 0.03, 0.004)), pupilMask * 0.92);

        // Aro limbal oscuro suave alrededor del iris
        float irisRim = smoothstep(0.85, 0.99, rIris);
        irisCol = mix(irisCol, colDark * 0.75, irisRim * 0.85);

        // Un solo brillo grande por ojo (diámetro ~0.048, arriba); sin brillo pequeño
        vec2 mainGlintPos = dIris - vec2(uLeft > 0.5 ? 0.14 : -0.24, 0.42);
        float mainGlint = 1.0 - smoothstep(0.25, 0.30, length(mainGlintPos / vec2(0.98, 1.02)));
        irisCol = mix(irisCol, vec3(2.8), mainGlint);

        vec3 col = mix(sclera, irisCol, irisMask);

        // Párpado superior 3D (descansando, triste con caída exterior, enojado con corte interior y parpadeo)
        float lidAmt = clamp(uLid, 0.0, 1.0);
        if (lidAmt > 0.005) {
          float arch = 0.14 * (1.0 - p.x * p.x) * (1.0 - min(abs(uLidTilt) * 1.4, 0.85));
          float tiltSign = uLeft > 0.5 ? 1.0 : -1.0;
          float lidY = mix(1.18, -1.08, lidAmt) + arch * (1.0 - lidAmt * 0.65) + p.x * tiltSign * uLidTilt;
          float distFromEdge = p.y - lidY;

          float lidShadow = smoothstep(-0.30, 0.0, distFromEdge) * (1.0 - smoothstep(0.0, 0.04, distFromEdge));
          col = mix(col, col * vec3(0.62, 0.48, 0.34), lidShadow * 0.64 * smoothstep(0.05, 0.25, lidAmt));

          float lidHeight = clamp(distFromEdge / max(0.35, 1.05 - lidY), 0.0, 1.0);
          float domeShade = clamp(dot(normalize(vNormalView), normalize(vec3(-0.35, 0.45, 0.82))), 0.0, 1.0);
          vec3 goldLid = mix(toLin(vec3(0.98, 0.70, 0.08)), toLin(vec3(1.0, 0.86, 0.22)), smoothstep(0.08, 0.72, lidHeight));
          vec3 redLid = mix(toLin(vec3(0.94, 0.28, 0.18)), toLin(vec3(1.0, 0.48, 0.30)), smoothstep(0.08, 0.72, lidHeight));
          vec3 lidCol = mix(goldLid, redLid, ang);
          lidCol *= 0.90 + 0.16 * domeShade;
          // Pliegue superior suave integrado al vidrio (evita corte duro en triste/descansando)
          float topBorder = smoothstep(0.86, 0.995, rEye) * smoothstep(0.05, 0.45, p.y);
          vec3 foldTint = mix(toLin(vec3(0.96, 0.62, 0.08)), toLin(vec3(0.86, 0.22, 0.14)), ang);
          lidCol = mix(lidCol, foldTint, topBorder * 0.40);

          float inLid = smoothstep(-0.015, 0.02, distFromEdge);
          col = mix(col, lidCol, inLid);

          float lashLine = 1.0 - smoothstep(0.044, 0.082, abs(distFromEdge));
          col = mix(col, toLin(vec3(0.165, 0.063, 0.02)), lashLine * smoothstep(0.04, 0.18, lidAmt));
        }

        // Sin segunda línea oscura en el shader: el párpado 3D #2a1005 va pegado directamente al ojo
        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });
  return { mat, uniforms };
}

function buildEye(left: boolean) {
  const eye = new Group();
  eye.name = left ? "eye-left" : "eye-right";
  // Medidas calibradas a la superposición (izq 0.26x0.26, der 0.23x0.265 compensando perspectiva)
  const w = left ? 0.528 : 0.492;
  const h = left ? 0.525 : 0.535;
  const lidMat = new MeshBasicMaterial({ color: 0x2a1005, toneMapped: false });
  const { mat: eyeMat, uniforms } = createEyeShaderMaterial(left, w / h);

  eye.add(mesh(ovalGeometry(w, h, 0.088), eyeMat, [0, -0.004, 0.008]));

  // Párpado grueso #2a1005 pegado directamente al borde superior del ojo (se oculta al bajar el párpado)
  const lidPoints: V3[] = [];
  const startA = left ? 0.06 : -0.04;
  const sweep = left ? Math.PI * 1.02 : Math.PI * 1.0;
  for (let i = 0; i < 11; i++) {
    const angle = startA + (sweep * i) / 10;
    lidPoints.push([Math.cos(angle) * w * 0.492, Math.sin(angle) * h * 0.492, 0.022]);
  }
  const lidArc = taperedTube(lidPoints, left ? 0.028 : 0.026, lidMat);
  eye.add(lidArc);
  return { eye, uniforms, lidArc };
}

/**
 * Boca abierta feliz en forma de D (como en `celebrando`): labio superior sonriente, interior
 * marrón oscuro y lengua coral-rosada regordeta en la parte inferior, adaptada a la curva del vidrio.
 */
function buildHappyMouth() {
  const mouth = new Group();
  mouth.name = "mouth";
  const mouthTex = canvasTexture(512, (ctx, s) => {
    ctx.clearRect(0, 0, s, s);
    // Forma de D feliz: parte superior ligeramente cóncava hacia arriba y base U profunda
    ctx.save();
    ctx.beginPath();
    ctx.moveTo(s * 0.09, s * 0.24);
    ctx.quadraticCurveTo(s * 0.50, s * 0.36, s * 0.91, s * 0.20);
    ctx.bezierCurveTo(s * 0.96, s * 0.62, s * 0.78, s * 0.94, s * 0.50, s * 0.94);
    ctx.bezierCurveTo(s * 0.22, s * 0.94, s * 0.04, s * 0.62, s * 0.09, s * 0.24);
    ctx.closePath();

    // Interior oscuro cálido
    const bg = ctx.createLinearGradient(0, s * 0.2, 0, s * 0.94);
    bg.addColorStop(0, "#3b1005");
    bg.addColorStop(0.55, "#591b0c");
    bg.addColorStop(1, "#6b2312");
    ctx.fillStyle = bg;
    ctx.fill();

    // Recortar lengua dentro de la cavidad
    ctx.clip();
    const tongue = ctx.createRadialGradient(s * 0.50, s * 0.68, s * 0.06, s * 0.50, s * 0.78, s * 0.38);
    tongue.addColorStop(0, "#ff8b74");
    tongue.addColorStop(0.55, "#ef6a54");
    tongue.addColorStop(1, "#c74837");
    ctx.beginPath();
    ctx.ellipse(s * 0.50, s * 0.80, s * 0.31, s * 0.24, 0, 0, Math.PI * 2);
    ctx.fillStyle = tongue;
    ctx.fill();

    // Brillo suave en la lengua
    ctx.beginPath();
    ctx.ellipse(s * 0.48, s * 0.70, s * 0.14, s * 0.06, -0.08, 0, Math.PI * 2);
    ctx.fillStyle = "rgba(255, 200, 185, 0.28)";
    ctx.fill();
    ctx.restore();

    // Contorno marrón sutil en el borde superior
    ctx.beginPath();
    ctx.moveTo(s * 0.09, s * 0.24);
    ctx.quadraticCurveTo(s * 0.50, s * 0.36, s * 0.91, s * 0.20);
    ctx.bezierCurveTo(s * 0.96, s * 0.62, s * 0.78, s * 0.94, s * 0.50, s * 0.94);
    ctx.bezierCurveTo(s * 0.22, s * 0.94, s * 0.04, s * 0.62, s * 0.09, s * 0.24);
    ctx.closePath();
    ctx.strokeStyle = "#4c1707";
    ctx.lineWidth = s * 0.032;
    ctx.stroke();
  });

  // Plano ligeramente curvado sobre la convexidad del vidrio (tamaño generoso como en `celebrando`)
  const geo = new PlaneGeometry(0.46, 0.42, 16, 12);
  const pos = geo.attributes.position;
  for (let i = 0; i < pos.count; i++) {
    const x = pos.getX(i);
    const y = pos.getY(i);
    pos.setZ(i, -(x * x * 0.42 + y * y * 0.35));
  }
  geo.computeVertexNormals();
  const mat = new MeshBasicMaterial({
    map: mouthTex,
    transparent: true,
    alphaTest: 0.25, // opaco con recorte limpio -> participa en profundidad
    toneMapped: false,
    side: DoubleSide,
  });
  mouth.add(new Mesh(geo, mat));
  return mouth;
}

function buildFace() {
  const face = new Group();
  face.name = "face";
  const eyes: Group[] = [];
  const eyeUniforms: EyeShaderUniforms[] = [];
  const lidArcs: Object3D[] = [];
  const brows: Object3D[] = [];
  const browMaterial = new MeshStandardMaterial({
    color: 0x5c2808,
    roughness: 0.42,
    metalness: 0.02,
    emissive: 0x260d02,
    emissiveIntensity: 0.35,
  });

  for (const side of [-1, 1] as const) {
    const left = side < 0;
    const { eye, uniforms, lidArc } = buildEye(left);
    // Ojo izq (-0.15, 0.53), ojo der (0.26, 0.465) ajustados exactamente a la superposición
    onGlass(eye, left ? -0.305 : 0.52, left ? -0.194 : -0.072, left ? 0.018 : 0.028);
    eye.rotation.set(0, left ? -0.18 : 0.31, 0.11);
    face.add(eye);
    eyes.push(eye);
    eyeUniforms.push(uniforms);
    lidArcs.push(lidArc);

    const brow = taperedTube(
      [
        [-0.16, -0.035, 0],
        [-0.08, 0.025, 0],
        [0.04, 0.045, 0],
        [0.15, 0.018, 0],
      ],
      0.046,
      browMaterial,
    );
    // Ceja izquierda: (-0.20, 0.33), extremo derecho +8°; ceja derecha sin cambios
    onGlass(brow, left ? -0.41 : 0.466, left ? 0.215 : 0.335, 0.016);
    brow.rotation.set(0, 0, left ? 0.32 : -0.12);
    brow.userData.baseY = brow.position.y;
    face.add(brow);
    brows.push(brow);
  }

  const smileMaterial = new MeshStandardMaterial({
    color: 0x692604,
    roughness: 0.38,
    metalness: 0.02,
    emissive: 0x2b0d01,
    emissiveIntensity: 0.38,
  });
  // Boca: centro (0.09, 0.617), 0.16 ancho x 0.07 alto, #692604
  const smile = taperedTube(
    [
      [-0.158, 0.045, 0],
      [-0.095, -0.016, 0.008],
      [0, -0.042, 0.012],
      [0.092, -0.014, 0.008],
      [0.152, 0.072, 0],
    ],
    0.024,
    smileMaterial,
  );
  smile.name = "smile";
  onGlass(smile, 0.186, -0.378, 0.020);
  smile.rotation.set(0, 0, 0);
  face.add(smile);

  const mouth = buildHappyMouth();
  mouth.visible = false;
  // Boca feliz centrada entre las mejillas, bien debajo de los ojos y justo encima del filamento
  onGlass(mouth, 0.14, -0.495, 0.038);
  face.add(mouth);

  // Ceño fruncido (arco invertido) calibrado a `enojado.jpeg`
  const frown = taperedTube(
    [
      [-0.125, -0.044, 0],
      [-0.068, 0.015, 0.008],
      [0, 0.036, 0.012],
      [0.068, 0.015, 0.008],
      [0.125, -0.044, 0],
    ],
    0.025,
    smileMaterial,
  );
  frown.name = "frown";
  frown.visible = false;
  onGlass(frown, 0.12, -0.345, 0.022);
  frown.rotation.set(0, 0, 0);
  face.add(frown);

  // Lágrima celeste cristalina 3D sobre la mejilla derecha (calibrada a `triste.jpeg`)
  const tearGeo = lathe(
    [
      [0, -0.135],
      [0.044, -0.126],
      [0.076, -0.095],
      [0.086, -0.048],
      [0.074, 0.012],
      [0.046, 0.074],
      [0.020, 0.124],
      [0, 0.156],
    ],
    40,
    44,
  );
  const tearMat = new ShaderMaterial({
    transparent: true,
    toneMapped: false,
    vertexShader: `
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        vP = position;
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      varying vec3 vN;
      varying vec3 vV;
      varying vec3 vP;
      vec3 toLin(vec3 srgb) { return pow(max(srgb, 0.0), vec3(2.2)) / 1.15; }
      void main() {
        vec3 N = normalize(vN);
        vec3 V = normalize(vV);
        float ndv = clamp(dot(N, V), 0.0, 1.0);
        float fres = pow(1.0 - ndv, 1.55);
        float vertical = smoothstep(-0.13, 0.15, vP.y);
        vec3 deepAqua = toLin(vec3(0.28, 0.72, 0.94));
        vec3 skyCyan = toLin(vec3(0.68, 0.92, 1.0));
        vec3 iceWhite = toLin(vec3(0.98, 1.0, 1.0));
        vec3 col = mix(deepAqua, skyCyan, 0.25 + 0.60 * vertical);
        // Contorno cristalino brillante como gota de agua real
        col = mix(col, iceWhite, smoothstep(0.32, 0.92, fres) * 0.92);
        // Reflejo especular ovalado limpio en la zona superior-izquierda
        vec3 lDir = normalize(vec3(-0.42, 0.56, 0.85));
        float spec = pow(max(0.0, dot(N, normalize(lDir + V))), 34.0);
        float glint = smoothstep(0.45, 0.72, spec);
        col += vec3(2.4) * (spec * 0.50 + glint * 1.15);
        gl_FragColor = vec4(col, 0.96);
      }`,
  });
  const tear = new Mesh(tearGeo, tearMat);
  tear.name = "tear";
  tear.scale.set(0.92, 0.92, 0.58);
  tear.visible = false;
  onGlass(tear, 0.635, -0.405, 0.046);
  tear.rotation.z -= 0.05;
  tear.renderOrder = 6;
  face.add(tear);

  return { face, eyes, eyeUniforms, lidArcs, brows, smile, mouth, frown, tear };
}

// ───────────────────────── luz interior (enmascarada con stencil al vidrio visible) ─────────────────────────

function applyFilamentStencil(material: Material) {
  material.depthTest = false;
  material.depthWrite = false;
  material.stencilWrite = true;
  material.stencilRef = 1;
  material.stencilFunc = EqualStencilFunc;
  material.stencilFuncMask = 0xff;
  material.stencilWriteMask = 0x00;
  material.stencilFail = KeepStencilOp;
  material.stencilZFail = KeepStencilOp;
  material.stencilZPass = KeepStencilOp;
}

function buildFilament(anger: { value: number }) {
  const filament = new Group();
  filament.name = "filament";
  // Núcleo incandescente crema-amarillo (#fffad0) y borde dorado cálido (#ffe252); coral-crema en enojado
  const wire = new ShaderMaterial({
    transparent: true,
    toneMapped: false,
    uniforms: {
      uCore: { value: new Color(0xfffad0).multiplyScalar(1.12 / EXPOSURE) },
      uEdge: { value: new Color(0xffe252).multiplyScalar(0.96 / EXPOSURE) },
      uRedCore: { value: new Color(0xffe9dc).multiplyScalar(1.14 / EXPOSURE) },
      uRedEdge: { value: new Color(0xff9c7c).multiplyScalar(0.98 / EXPOSURE) },
      uAnger: anger,
    },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform vec3 uCore;
      uniform vec3 uEdge;
      uniform vec3 uRedCore;
      uniform vec3 uRedEdge;
      uniform float uAnger;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float facing = clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0);
        float ang = clamp(uAnger, 0.0, 1.0);
        vec3 coreC = mix(uCore, uRedCore, ang);
        vec3 edgeC = mix(uEdge, uRedEdge, ang);
        vec3 col = mix(edgeC, coreC, smoothstep(0.12, 0.68, facing));
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  applyFilamentStencil(wire);

  // Calibrado a Fase 3: X -0.155 a 0.255, lazo izq hasta Y 0.74, der hasta Y 0.72, tallos hasta Y 1.055, grosor 0.034
  const z = 0.36;
  const leftPoints: V3[] = [
    [-0.032, -1.285, z],
    [-0.025, -1.06, z],
    [-0.068, -0.82, z],
    [-0.168, -0.64, z],
    [-0.312, -0.60, z],
    [-0.362, -0.695, z],
    [-0.255, -0.815, z],
    [-0.068, -0.84, z],
  ];
  const rightPoints: V3[] = [
    [0.032, -1.285, z],
    [0.048, -1.05, z],
    [0.115, -0.80, z],
    [0.255, -0.59, z],
    [0.425, -0.555, z],
    [0.470, -0.645, z],
    [0.345, -0.795, z],
    [0.112, -0.835, z],
  ];
  const leftLoop = softTube(leftPoints, 0.035, wire);
  filament.add(leftLoop);

  const rightLoop = softTube(rightPoints, 0.035, wire);
  filament.add(rightLoop);

  const wireMeshes: Mesh[] = [];
  filament.traverse((object) => {
    if (object instanceof Mesh) {
      object.renderOrder = 2;
      wireMeshes.push(object);
    }
  });

  // Halo difuso interno sutil detrás de los lazos del filamento (enmascarado al vidrio visible)
  const loopAuraMat = new MeshBasicMaterial({
    map: radialTexture([
      [0, "rgba(255,244,165,0.26)"],
      [0.40, "rgba(255,222,74,0.14)"],
      [0.75, "rgba(255,190,18,0.04)"],
      [1, "rgba(255,176,10,0)"],
    ]),
    transparent: true,
    toneMapped: false,
  });
  applyFilamentStencil(loopAuraMat);
  const loopAura = mesh(new PlaneGeometry(1.06, 0.78), loopAuraMat, [0.04, -0.84, 0.28]);
  loopAura.name = "filament-loop-aura";
  loopAura.renderOrder = 1;
  filament.add(loopAura);

  // Baño de luz dorado en la base del cuello justo sobre la rosca
  const discMat = new MeshBasicMaterial({
    map: radialTexture([
      [0, "rgba(255,250,196,0.96)"],
      [0.34, "rgba(255,235,112,.88)"],
      [0.66, "rgba(255,200,36,.58)"],
      [0.88, "rgba(255,178,12,.20)"],
      [1, "rgba(255,168,8,0)"],
    ]),
    transparent: true,
    toneMapped: false,
  });
  applyFilamentStencil(discMat);
  const disc = mesh(new PlaneGeometry(0.96, 0.14), discMat, [0, -1.277, 0.22]);
  disc.name = "filament-disc";
  disc.renderOrder = 1;
  filament.add(disc);

  // Reflejos cáusticos suaves en la base interior del vidrio (más orgánicos, sin aros rígidos)
  const innerRings = new Group();
  innerRings.name = "glass-interior-rings";
  const innerRingMats: { mat: MeshBasicMaterial; gold: Color; red: Color }[] = [];
  for (const [radius, tube, color, redColor, opacity] of [
    [0.445, 0.009, 0xffd245, 0xff7650, 0.42],
    [0.355, 0.011, 0xfff08a, 0xffa67a, 0.52],
    [0.245, 0.012, 0xfff8c8, 0xffd0b0, 0.48],
  ]) {
    const ringMat = new MeshBasicMaterial({
      color,
      opacity,
      transparent: true,
      toneMapped: false,
    });
    applyFilamentStencil(ringMat);
    const ring = mesh(new TorusGeometry(radius, tube, 12, 108), ringMat, [0, -1.292, 0]);
    ring.rotation.x = Math.PI / 2;
    ring.renderOrder = 3;
    innerRings.add(ring);
    innerRingMats.push({ mat: ringMat, gold: new Color(color), red: new Color(redColor) });
  }
  filament.add(innerRings);

  return { filament, disc, wireMeshes, innerRings, loopAuraMat, discMat, innerRingMats };
}

// ───────────────────────── rayos ─────────────────────────

function luminousGoldShaderMaterial(centerHex: number, edgeHex: number) {
  return new ShaderMaterial({
    uniforms: {
      centerColor: { value: new Color(centerHex).multiplyScalar(1.20 / EXPOSURE) },
      edgeColor: { value: new Color(edgeHex).multiplyScalar(0.94 / EXPOSURE) },
    },
    vertexShader: `
      varying vec3 viewNormal;
      varying vec3 toEye;
      void main() {
        vec4 viewPosition = modelViewMatrix * vec4(position, 1.0);
        viewNormal = normalMatrix * normal;
        toEye = -viewPosition.xyz;
        gl_Position = projectionMatrix * viewPosition;
      }`,
    fragmentShader: `
      uniform vec3 centerColor;
      uniform vec3 edgeColor;
      varying vec3 viewNormal;
      varying vec3 toEye;
      void main() {
        vec3 n = normalize(viewNormal);
        vec3 v = normalize(toEye);
        float facing = max(0.0, dot(n, v));
        float grade = smoothstep(0.18, 0.88, facing);
        vec3 lDir = normalize(vec3(-0.38, 0.65, 0.90));
        float light = max(0.0, dot(n, lDir));
        float spec = pow(max(0.0, dot(n, normalize(lDir + v))), 26.0) * 0.34;
        vec3 col = mix(edgeColor, centerColor, grade) * (0.80 + 0.24 * light) + vec3(1.0, 0.98, 0.86) * spec;
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
}

function buildRays() {
  const rays = new Group();
  const list: Mesh[] = [];
  // Centro dorado-amarillo nítido (#ffea52) y borde ámbar-naranja rico (#e67e02)
  const gold = luminousGoldShaderMaterial(0xffea52, 0xe67e02);
  const geometry = lathe(
    [
      [0, -0.16],
      [0.035, -0.153],
      [0.059, -0.13],
      [0.075, -0.084],
      [0.092, 0.005],
      [0.105, 0.087],
      [0.102, 0.136],
      [0.083, 0.175],
      [0.055, 0.198],
      [0, 0.209],
    ],
    48,
    56,
  );
  // Destello izq (-0.195,-0.057) 0.20x0.075, central (0.052,-0.12) 0.205x0.095, der (0.283,-0.058) 0.20x0.075
  const specs: [number, number, number, number, number, number][] = [
    [0, -0.45, 1.145, 0.84, 0.85, 1.16],
    [1, 0.096, 1.268, -0.03, 1.0, 1.20],
    [2, 0.598, 1.135, -0.82, 0.85, 1.16],
  ];
  for (const [i, x, y, angle, sx, sy] of specs) {
    const ray = mesh(geometry, gold, [x, y, 0], [sx, sy, sx]);
    ray.name = "idea-ray-" + i;
    ray.rotation.z = angle;
    rays.add(ray);
    list.push(ray);
  }
  return { rays, list };
}

/** Estrella dorada 3D de 4 puntas redondeadas flotando sobre el rayo central (calibrada a `feliz.jpeg`). */
function buildHappyStar() {
  const angSegs = 96;
  const radSegs = 14;
  const vertices: number[] = [];
  const indices: number[] = [];

  // Forma de destello ✦ regordeta con cintura llena y 4 puntas suaves redondeadas (como `feliz.jpeg`)
  const starRadius = (theta: number) => {
    const c = Math.cos(2 * theta);
    return 0.084 + 0.108 * Math.pow(c * c, 1.15);
  };

  // Hemisferio frontal (+Z) y trasero (-Z) unidos en el borde para un volumen 3D abombado suave
  for (const side of [1, -1] as const) {
    const baseVertex = vertices.length / 3;
    vertices.push(0, 0, side * 0.064);
    for (let r = 1; r <= radSegs; r++) {
      const u = r / radSegs;
      const z = side * 0.064 * Math.sqrt(Math.max(0, 1 - u * u));
      for (let a = 0; a <= angSegs; a++) {
        const theta = (a / angSegs) * Math.PI * 2;
        const rad = starRadius(theta) * u;
        vertices.push(Math.cos(theta) * rad, Math.sin(theta) * rad, z);
      }
    }
    const stride = angSegs + 1;
    // Abanico central
    for (let a = 0; a < angSegs; a++) {
      const v1 = baseVertex + 1 + a;
      const v2 = baseVertex + 1 + a + 1;
      if (side > 0) indices.push(baseVertex, v1, v2);
      else indices.push(baseVertex, v2, v1);
    }
    // Anillos concéntricos
    for (let r = 1; r < radSegs; r++) {
      const row0 = baseVertex + 1 + (r - 1) * stride;
      const row1 = baseVertex + 1 + r * stride;
      for (let a = 0; a < angSegs; a++) {
        const p00 = row0 + a;
        const p01 = row0 + a + 1;
        const p10 = row1 + a;
        const p11 = row1 + a + 1;
        if (side > 0) {
          indices.push(p00, p10, p11, p00, p11, p01);
        } else {
          indices.push(p00, p11, p10, p00, p01, p11);
        }
      }
    }
  }

  const geo = new BufferGeometry();
  geo.setAttribute("position", new Float32BufferAttribute(vertices, 3));
  geo.setIndex(indices);
  geo.computeVertexNormals();

  const mat = luminousGoldShaderMaterial(0xfff172, 0xe88604);
  const star = new Mesh(geo, mat);
  star.name = "happy-star";
  star.position.set(0.096, 1.74, 0.02);
  star.visible = false;
  return star;
}

/** Dos nubes 3D de vapor rojo-coral con tres lóbulos bien definidos y colita hacia la cabeza (`enojado.jpeg`). */
function buildSteamPuffs() {
  const mat = luminousGoldShaderMaterial(0xff7264, 0xd82822);
  const group = new Group();
  group.name = "angry-steam";
  const puffs: Group[] = [];
  const meshes: Mesh[] = [];

  // Perfil de la colita puntiaguda curva que nace desde la cabeza hacia los 3 lóbulos
  const tailCurve = new CatmullRomCurve3(
    [
      new Vector3(-0.02, 0.09, 0),
      new Vector3(0.04, -0.01, 0),
      new Vector3(0.115, -0.105, 0),
      new Vector3(0.195, -0.175, 0),
    ],
    false,
    "centripetal",
  );
  const tailGeo = new TubeGeometry(tailCurve, 28, 0.088, 16, false);
  const pos = tailGeo.attributes.position;
  for (let i = 0; i <= 28; i++) {
    const t = i / 28;
    const center = tailCurve.getPointAt(t);
    const factor = Math.pow(1 - t, 1.15);
    for (let j = 0; j <= 16; j++) {
      const k = i * 17 + j;
      const v = new Vector3().fromBufferAttribute(pos, k).sub(center).multiplyScalar(factor).add(center);
      pos.setXYZ(k, v.x, v.y, v.z);
    }
  }
  tailGeo.computeVertexNormals();

  const lobeTopGeo = new SphereGeometry(0.145, 28, 20);
  const lobeSideGeo = new SphereGeometry(0.125, 28, 20);
  const coreGeo = new SphereGeometry(0.115, 24, 18);

  for (const side of [-1, 1] as const) {
    const puff = new Group();
    puff.name = side < 0 ? "steam-left" : "steam-right";
    // Tres lóbulos esféricos nítidos en trébol (silueta de nube de vapor exacta a `enojado.jpeg`)
    const topLobe = mesh(lobeTopGeo, mat, [-0.02, 0.255, 0], [1.0, 1.0, 0.88]);
    const outerLobe = mesh(lobeSideGeo, mat, [-0.155, 0.095, 0], [1.0, 1.0, 0.88]);
    const innerLobe = mesh(lobeSideGeo, mat, [0.135, 0.135, 0], [1.0, 1.0, 0.88]);
    const core = mesh(coreGeo, mat, [-0.01, 0.125, 0], [1.0, 1.0, 0.85]);
    const tail = new Mesh(tailGeo, mat);
    puff.add(topLobe, outerLobe, innerLobe, core, tail);
    puff.position.set(side < 0 ? -0.72 : 0.78, 1.12, 0.03);
    puff.rotation.z = side < 0 ? 0.12 : -0.12;
    if (side > 0) puff.scale.x = -1;
    puff.visible = false;
    group.add(puff);
    puffs.push(puff);
    puff.traverse((o) => {
      if (o instanceof Mesh) meshes.push(o);
    });
  }
  return { group, puffs, meshes };
}

/** Signo de interrogación 3D dorado brillante + dos rayitas curvas sobre la cadera derecha (`duda.jpeg`). */
function buildQuestionMark() {
  const mat = luminousGoldShaderMaterial(0xfff37a, 0xee960c);
  const group = new Group();
  group.name = "doubt-question";
  const hook = softTube(
    [
      [-0.155, 0.22, 0],
      [-0.13, 0.355, 0],
      [0.015, 0.425, 0],
      [0.165, 0.355, 0],
      [0.185, 0.215, 0],
      [0.095, 0.095, 0],
      [0.0, 0.01, 0],
      [0.0, -0.09, 0],
    ],
    0.068,
    mat,
  );
  const dot = mesh(new SphereGeometry(0.074, 24, 18), mat, [0, -0.275, 0]);
  group.add(hook, dot);
  group.position.set(1.22, 1.06, 0.04);
  group.rotation.z = -0.22;
  group.visible = false;

  const meshes: Mesh[] = [];
  group.traverse((o) => {
    if (o instanceof Mesh) meshes.push(o);
  });

  // Dos rayitas curvas doradas de énfasis en el hueco del codo derecho (como en `duda.jpeg`)
  const hipLines = new Group();
  hipLines.name = "doubt-hip-lines";
  const lineMat = luminousGoldShaderMaterial(0xffd84a, 0xe07b04);
  hipLines.add(
    softTube(
      [
        [0.0, 0.075, 0],
        [0.065, 0.04, 0.01],
        [0.11, -0.025, 0],
      ],
      0.016,
      lineMat,
    ),
  );
  hipLines.add(
    softTube(
      [
        [0.055, 0.13, 0],
        [0.13, 0.085, 0.01],
        [0.175, 0.015, 0],
      ],
      0.016,
      lineMat,
    ),
  );
  hipLines.position.set(0.68, -1.32, 0.36);
  hipLines.visible = false;

  return { group, meshes, hipLines };
}

// ───────────────────────── cuerpo ─────────────────────────

function graphiteMaterial(
  roughness: number,
  warmEdge: number,
  topRing = false,
  shoeWarm = false,
  glow?: { value: number },
  anger?: { value: number },
) {
  const gray = new Color(topRing ? 0x5c5358 : shoeWarm ? 0x50494e : 0x564e53);
  const luminance = gray.r * 0.2126 + gray.g * 0.7152 + gray.b * 0.0722;
  const material = new MeshStandardMaterial({ color: gray, roughness, metalness: topRing ? 0.14 : 0.08 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uGrayTint = { value: gray.clone().multiplyScalar(1 / luminance) };
    shader.uniforms.uWarmEdge = { value: warmEdge };
    shader.uniforms.uTopRing = { value: topRing ? 1 : 0 };
    shader.uniforms.uShoeWarm = { value: shoeWarm ? 1 : 0 };
    shader.uniforms.uGlow = glow ?? { value: 1 };
    shader.uniforms.uAnger = anger ?? { value: 0 };
    // Paleta pizarra-satinada limpia y rebotes cálidos medidos en las referencias
    shader.uniforms.uBand1 = { value: new Color(0x72696e) };
    shader.uniforms.uBand2 = { value: new Color(0x685f64) };
    shader.uniforms.uBand3 = { value: new Color(0x5e565b) };
    shader.uniforms.uLeftAmber = { value: new Color(0xca803e) };
    shader.uniforms.uRightAmber = { value: new Color(0xae8169) };
    shader.uniforms.uLeftRed = { value: new Color(0xd85538) };
    shader.uniforms.uRightRed = { value: new Color(0xbc5a48) };
    shader.vertexShader = shader.vertexShader
      .replace("#include <common>", "#include <common>\nvarying float vGraphiteHeight; varying vec3 vLocalN; varying vec3 vLocalP;")
      .replace("#include <begin_vertex>", "#include <begin_vertex>\nvGraphiteHeight = position.y; vLocalN = normal; vLocalP = position;");
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        `#include <common>
        uniform vec3 uGrayTint;
        uniform float uWarmEdge;
        uniform float uTopRing;
        uniform float uShoeWarm;
        uniform float uGlow;
        uniform float uAnger;
        uniform vec3 uBand1;
        uniform vec3 uBand2;
        uniform vec3 uBand3;
        uniform vec3 uLeftAmber;
        uniform vec3 uRightAmber;
        uniform vec3 uLeftRed;
        uniform vec3 uRightRed;
        varying float vGraphiteHeight;
        varying vec3 vLocalN;
        varying vec3 vLocalP;`,
      )
      .replace(
        "#include <opaque_fragment>",
        `
        float shade = dot(outgoingLight, vec3(.2126,.7152,.0722));
        vec3 baseTint = uGrayTint;
        vec3 V = normalize(vViewPosition);
        float edge = 1.0 - max(0.0, dot(normal, V));
        float glowK = clamp(uGlow, 0.7, 1.3);
        float angK = clamp(uAnger, 0.0, 1.0);
        vec3 leftBounce = mix(uLeftAmber, uLeftRed, angK);
        vec3 rightBounce = mix(uRightAmber, uRightRed, angK);
        if (uTopRing > 0.5) {
          // Rosca pizarra mate-satinada: bandas limpias, surcos suaves y rebote cálido del foco
          vec3 bCol = mix(uBand3, uBand2, smoothstep(-1.785, -1.755, vGraphiteHeight));
          bCol = mix(bCol, uBand1, smoothstep(-1.578, -1.548, vGraphiteHeight));
          float bLum = max(0.01, dot(bCol, vec3(.2126,.7152,.0722)));
          // Contraste limpio sin surcos negros artificiales (como cerámica/metal satinado de las referencias)
          float ridgeContrast = pow(clamp(shade / bLum * 0.72, 0.34, 1.24), 0.88);
          vec3 graphite = bCol * ridgeContrast;

          // Brillo satinado amplio y suave a lo largo del frente superior de cada anillo
          vec3 keyH = normalize(normalize(vec3(-0.32, 0.62, 0.72)) + V);
          float satinSpec = pow(max(0.0, dot(normal, keyH)), 9.0) * 0.11;
          graphite += vec3(0.86, 0.82, 0.85) * satinSpec;

          // Sombra natural suave en la cúpula inferior de la rosca (sin volverse negra)
          float underCup = smoothstep(-1.86, -2.08, vGraphiteHeight);
          graphite *= mix(1.0, 0.78, underCup);

          // Rebote cálido cobrizo-ámbar (o rojizo en enojado) en la curvatura izquierda de las tres bandas
          float leftFace = smoothstep(-0.12, 0.82, dot(normalize(vLocalN), normalize(vec3(-0.88, 0.36, 0.30))));
          float leftRim = smoothstep(0.12, 0.76, edge) * leftFace * (1.0 - underCup * 0.65);
          // Borde derecho cálido envolvente (como en biebenida/celebrando/pensando)
          float rightFace = smoothstep(0.15, 0.85, dot(normalize(vLocalN), normalize(vec3(0.92, 0.24, 0.25))));
          float rightRim = smoothstep(0.32, 0.88, edge) * rightFace * (1.0 - underCup * 0.65);
          // Baño dorado/coral cálido sobre el labio superior justo bajo el vidrio
          float topLip = smoothstep(-1.50, -1.37, vGraphiteHeight) * smoothstep(0.12, 0.88, normalize(vLocalN).y);

          outgoingLight = mix(graphite, leftBounce * (0.72 + 0.36 * ridgeContrast), clamp(leftRim * 0.58 * glowK, 0.0, 0.64));
          outgoingLight = mix(outgoingLight, rightBounce * (0.70 + 0.34 * ridgeContrast), clamp(rightRim * 0.44 * glowK, 0.0, 0.48));
          outgoingLight += leftBounce * topLip * 0.34 * glowK;
        } else if (uShoeWarm > 0.5) {
          // Zapatos: grafito-pizarra mate-satinado suave con rebote superior y suela limpia
          float deepShade = pow(clamp(shade * 1.12, 0.14, 1.12), 1.18);
          vec3 graphite = baseTint * (0.06 + deepShade * 0.48);
          vec3 ln = normalize(vLocalN);
          // Brillo mate-satinado amplio (sin punto especular duro)
          vec3 shoeH = normalize(normalize(vec3(-0.30, 0.78, 0.54)) + V);
          float shoeSpec = pow(max(0.0, dot(normal, shoeH)), 6.0) * 0.062;
          graphite += vec3(0.86, 0.81, 0.83) * shoeSpec;
          // Sutil rebote ámbar superior desde el foco
          float topBounce = smoothstep(0.28, 0.90, dot(ln, normalize(vec3(-0.35, 0.88, 0.32))));
          graphite += topBounce * mix(vec3(0.048, 0.028, 0.010), vec3(0.056, 0.020, 0.014), angK) * glowK;
          // Definición sutil en la suela plana y bisel inferior (para celebrando y descansando)
          float soleMask = smoothstep(-0.55, -0.92, ln.y);
          float soleEdge = smoothstep(0.55, 0.95, length(vLocalP.xz));
          graphite = mix(graphite, graphite * (0.82 + 0.20 * soleEdge), soleMask * 0.72);
          // Sombra de contacto cerca de la base
          float baseAO = smoothstep(0.22, 0.0, vLocalP.y) * (1.0 - soleMask);
          graphite *= mix(1.0, 0.72, baseAO);
          // Contorno discreto para separar del fondo oscuro sin halo lila
          float contour = smoothstep(0.64, 0.98, edge) * 0.018;
          outgoingLight = graphite + vec3(contour * 1.0, contour * 0.88, contour * 0.82);
        } else {
          // Brazos y piernas: grafito satinado más rico con rebote cálido hacia el foco
          float limbShade = pow(clamp(shade * 1.08, 0.10, 1.15), 1.24);
          vec3 graphite = baseTint * (0.05 + limbShade * 0.54);
          vec3 limbH = normalize(normalize(vec3(-0.32, 0.72, 0.62)) + V);
          float limbSpec = pow(max(0.0, dot(normal, limbH)), 12.0) * 0.09;
          graphite += vec3(0.85, 0.80, 0.82) * limbSpec;
          // Rebote cálido del vidrio en el borde iluminado
          float warmDir = smoothstep(-0.05, 0.82, dot(normal, normalize(vec3(-0.62, 0.72, 0.30))));
          float amber = uWarmEdge * smoothstep(0.26, 0.84, edge) * warmDir * glowK;
          outgoingLight = graphite + leftBounce * amber * 0.58;
          float contour = smoothstep(0.58, 0.98, edge) * smoothstep(0.32, 0.92, abs(normal.x));
          outgoingLight += contour * vec3(.026, .020, .018);
        }
        #include <opaque_fragment>
      `,
      );
  };
  return material;
}

function buildBase(glow: { value: number }, anger: { value: number }) {
  // Divisiones exactas en Y = 1.165 (wy = -1.563) y Y = 1.26 (wy = -1.772); cúpula inferior más estrecha hasta Y = 1.405 (wy = -2.091)
  const profile: [number, number][] = [
    // Cúpula inferior más estrecha hasta wy = -2.091 (Y = 1.405)
    [0, -2.091],
    [0.10, -2.089],
    [0.21, -2.078],
    [0.30, -2.055],
    [0.38, -2.020],
    [0.435, -1.978],
    [0.468, -1.932],
    // Banda 3 (y: -1.93..-1.772) y división 2 en y = -1.772 (Y = 1.26)
    [0.488, -1.895],
    [0.502, -1.855],
    [0.505, -1.815],
    [0.494, -1.790],
    [0.472, -1.772],
    [0.486, -1.755],
    // Banda 2 (y: -1.755..-1.563) y división 1 en y = -1.563 (Y = 1.165)
    [0.522, -1.725],
    [0.538, -1.685],
    [0.540, -1.632],
    [0.530, -1.592],
    [0.500, -1.563],
    [0.514, -1.545],
    // Banda 1 (y: -1.545..-1.368)
    [0.548, -1.515],
    [0.562, -1.475],
    [0.564, -1.425],
    [0.556, -1.390],
    [0.538, -1.370],
    [0.505, -1.368],
    [0.32, -1.371],
    [0, -1.371],
  ];
  const screw = mesh(lathe(profile, 160, 260), graphiteMaterial(0.46, 0.24, true, false, glow, anger));
  screw.name = "screw";
  screw.scale.set(1.01, 1.0, 1.01);
  screw.position.set(SOCKET_X, 0, 0);
  return screw;
}

// ───────────────────────── guantes y brazos articulados ─────────────────────────

type Ball = [number, number, number, number];

function blob(material: Material, balls: Ball[], resolution = 48, subtract = 40) {
  const lo = [Infinity, Infinity, Infinity];
  const hi = [-Infinity, -Infinity, -Infinity];
  for (const [x, y, z, r] of balls) {
    [x, y, z].forEach((v, i) => {
      lo[i] = Math.min(lo[i], v - r);
      hi[i] = Math.max(hi[i], v + r);
    });
  }
  const center = lo.map((v, i) => (v + hi[i]) / 2);
  const half = Math.max(...hi.map((v, i) => v - lo[i])) * 0.62;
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

function buildFallbackFist(skin: Material) {
  const h = new Group();
  h.add(
    blob(
      skin,
      [
        [0, 0.14, 0, 0.16],
        [-0.08, 0.14, 0.06, 0.08],
        [0.06, 0.2, 0.04, 0.075],
      ],
      48,
      55,
    ),
  );
  return h;
}

function buildFallbackOpen(skin: Material) {
  const balls: Ball[] = [
    [0, 0.12, 0, 0.15],
    [-0.14, 0.16, 0.02, 0.065],
    [-0.06, 0.28, 0.01, 0.055],
    [0, 0.31, 0.01, 0.058],
    [0.06, 0.27, 0.01, 0.054],
  ];
  const h = new Group();
  h.add(blob(skin, balls, 48, 55));
  return h;
}

function gloveMaterial() {
  // Guantes amarillo-dorado cálido (#ffc933) con sombra saturada mandarina (#de7402) y brillo suave
  const material = new MeshStandardMaterial({ color: 0xffc933, roughness: 0.38, metalness: 0.02 });
  material.onBeforeCompile = (shader) => {
    shader.uniforms.uLitGold = { value: new Color(0xffd74a) };
    shader.uniforms.uMidGold = { value: new Color(0xfba60c) };
    shader.uniforms.uShadowTint = { value: new Color(0xd66802) };
    shader.fragmentShader = shader.fragmentShader
      .replace(
        "#include <common>",
        "#include <common>\nuniform vec3 uLitGold;\nuniform vec3 uMidGold;\nuniform vec3 uShadowTint;",
      )
      .replace(
        "#include <opaque_fragment>",
        `
        vec3 V = normalize(vViewPosition);
        // Iluminación envolvente suave (estilo subsurface cálido de Pixar/referencia)
        float keyWrap = clamp(dot(normal, normalize(vec3(-0.30, 0.72, 0.62))) * 0.5 + 0.5, 0.0, 1.0);
        float rawLum = dot(outgoingLight, vec3(.2126,.7152,.0722));
        float lightFactor = clamp(rawLum * 0.42 + keyWrap * 0.58, 0.0, 1.0);

        vec3 gloveCol = mix(uShadowTint * 0.85, uMidGold, smoothstep(0.18, 0.62, lightFactor));
        gloveCol = mix(gloveCol, uLitGold * 1.12, smoothstep(0.54, 0.94, lightFactor));

        // Brillo suave satinado arriba y rebote cálido en el borde superior hacia el foco
        vec3 H = normalize(normalize(vec3(-0.35, 0.75, 0.58)) + V);
        float softSpec = pow(max(0.0, dot(normal, H)), 14.0) * 0.16;
        float rim = pow(1.0 - max(0.0, dot(normal, V)), 2.2) * smoothstep(-0.1, 0.8, normal.y);
        outgoingLight = gloveCol * (0.94 + 0.18 * rawLum) + vec3(1.0, 0.93, 0.66) * (softSpec + rim * 0.22);
        #include <opaque_fragment>
      `,
      );
  };
  return material;
}

const HAND_KINDS = ["open", "fist", "celebrate", "rest", "clasp", "thinking"] as const;
type HandKind = (typeof HAND_KINDS)[number];

type ArmRig = {
  side: 1 | -1;
  radius: number;
  shoulder: Vector3;
  tube: Mesh;
  wristCap: Mesh;
  handRoot: Group;
  mirrorSlot: Group;
  slots: Record<HandKind, Group>;
};

// Grosor Fase 4: brazo izquierdo 0.083 (radio ~0.090), derecho 0.075 (radio ~0.082)
const ARM_RADIUS_L = 0.090;
const ARM_RADIUS_R = 0.082;

function buildArms(glow: { value: number }, anger: { value: number }) {
  const arm = graphiteMaterial(0.54, 0.28, false, false, glow, anger);
  const skin = gloveMaterial();
  const rigs: ArmRig[] = [];
  const group = new Group();
  for (const side of [1, -1] as const) {
    const radius = side > 0 ? ARM_RADIUS_R : ARM_RADIUS_L;
    const g = new Group();
    g.name = side > 0 ? "arm-right" : "arm-left";
    const tube = new Mesh(new BufferGeometry(), arm);
    tube.name = side > 0 ? "right-arm" : "left-arm";
    tube.frustumCulled = false;
    const wristCap = new Mesh(new SphereGeometry(radius * 0.98, 14, 12), arm);
    wristCap.name = side > 0 ? "right-wrist-cap" : "left-wrist-cap";
    g.add(tube, wristCap);

    const handRoot = new Group();
    handRoot.name = side > 0 ? "hand-right-root" : "hand-left-root";
    const mirrorSlot = new Group();
    handRoot.add(mirrorSlot);
    const slots = {} as Record<HandKind, Group>;
    for (const kind of HAND_KINDS) {
      const slot = new Group();
      slot.name = `hand-${side > 0 ? "right" : "left"}-${kind}`;
      slot.visible = false;
      mirrorSlot.add(slot);
      slots[kind] = slot;
    }
    g.add(handRoot);

    rigs.push({
      side,
      radius,
      shoulder: new Vector3(side > 0 ? 0.55 : -0.53, side > 0 ? -1.02 : -1.01, -0.05),
      tube,
      wristCap,
      handRoot,
      mirrorSlot,
      slots,
    });
    group.add(g);
  }
  return { group, rigs, skin };
}

// ───────────────────────── anticolisión estricta e IK ─────────────────────────

/** Radio sólido exacto del vidrio y la rosca a cualquier altura `y`. */
function solidRadius(y: number) {
  if (y >= -1.389 && y <= 1.02) {
    return radiusAt(MathUtils.clamp(y, -1.388, 0.999));
  }
  if (y < -1.389 && y > -2.18) {
    const t = MathUtils.clamp((-y - 1.389) / (2.18 - 1.389), 0, 1);
    return MathUtils.lerp(0.585, 0.49, t * t);
  }
  return 0;
}

/** Empuja un punto `p` estrictamente fuera del volumen sólido (vidrio + rosca) dejando `margin`. */
function pushOut(p: Vector3, margin: number, weight = 1) {
  if (weight <= 0) return;
  // Verificación esférica en la cúpula superior para que brazos levantados nunca entren por arriba
  if (p.y > -0.1) {
    const cx = 0;
    const cy = DOME_Y;
    const dx = p.x - cx;
    const dy = p.y - cy;
    const dz = p.z;
    const d = Math.hypot(dx, dy, dz);
    const minDome = DOME_R + 0.045 + margin;
    if (d < minDome) {
      const inv = d > 1e-4 ? 1 / d : 0;
      const nx = d > 1e-4 ? dx * inv : 0;
      const ny = d > 1e-4 ? dy * inv : 1;
      const nz = d > 1e-4 ? dz * inv : 0;
      const next = d + (minDome - d) * weight;
      p.set(cx + nx * next, cy + ny * next, nz * next);
      return;
    }
  }
  const r = solidRadius(p.y);
  if (r <= 0) return;
  const axis = glassAxisAt(Math.max(p.y, -1.389));
  const dx = p.x - axis;
  const rho = Math.hypot(dx, p.z);
  const min = r + margin;
  if (rho >= min) return;
  const nx = rho > 1e-4 ? dx / rho : 0;
  const nz = rho > 1e-4 ? p.z / rho : 1;
  const next = rho + (min - rho) * weight;
  p.x = axis + nx * next;
  p.z = nz * next;
}

const _basisX = new Vector3();
const _basisY = new Vector3();
const _basisZ = new Vector3();
const _basisMat = new Matrix4();
const _rollQ = new Quaternion();

type ArmPoseInput = {
  wrist: V3;
  pole: V3;
  bend: number;
  palm: V3;
  aim: V3 | null;
  roll: number;
  mirrorX: 1 | -1;
  handScale: number;
  weights: Record<HandKind, number>;
};

/**
 * Resuelve un brazo articulado con IK de dos huesos, empuja muñeca, centro de la mano, codo y
 * todas las muestras del tubo fuera del vidrio/rosca (nunca atraviesa la cabeza ni el cuerpo), y
 * orienta el guante con una base ortonormal limpia sin giros bruscos ni muñecas invertidas.
 */
function poseArm(rig: ArmRig, input: ArmPoseInput) {
  const S = rig.shoulder;
  const W = new Vector3(...input.wrist);
  // Margen generoso en la muñeca y en el centro estimado de la mano
  pushOut(W, 0.14);

  const dir = W.clone().sub(S);
  const raw = dir.length();
  const bone = MathUtils.clamp(raw * input.bend, 0.28, 0.74);
  const dist = MathUtils.clamp(raw, 0.24, bone * 2 - 0.018);
  dir.normalize();
  W.copy(S).addScaledVector(dir, dist);
  pushOut(W, 0.13);

  const a = dist / 2;
  const h = Math.sqrt(Math.max(bone * bone - a * a, 0));
  const pv = new Vector3(...input.pole);
  pv.addScaledVector(dir, -pv.dot(dir));
  if (pv.lengthSq() < 1e-5) pv.set(rig.side, -0.5, 0);
  pv.normalize();
  const E = S.clone().addScaledVector(dir, a).addScaledVector(pv, h);
  pushOut(E, rig.radius + 0.06, 1);

  // Construye el tubo del brazo y empuja cada muestra intermedia fuera del vidrio/rosca
  const base = new CatmullRomCurve3([S.clone(), E, W.clone()], false, "centripetal");
  const pts: Vector3[] = [S.clone()];
  for (let i = 1; i <= 12; i++) {
    const t = i / 12;
    const point = base.getPoint(t);
    if (t < 1) {
      pushOut(point, rig.radius + 0.04, MathUtils.smoothstep(t, 0.14, 0.42));
    }
    pts.push(point);
  }
  const finalW = pts[pts.length - 1];
  const forearm = finalW.clone().sub(pts[pts.length - 3]).normalize();

  // Dirección de la mano (+Y local del guante): explícita si el estado la fija, o tangente del antebrazo
  if (input.aim) {
    _basisY.set(...input.aim).normalize();
  } else {
    _basisY.copy(forearm);
  }

  // Comprobar también que el volumen de la palma no penetre el vidrio ni la rosca
  const palmCenter = finalW.clone().addScaledVector(_basisY, 0.14 * input.handScale);
  const palmBefore = palmCenter.clone();
  pushOut(palmCenter, 0.135 * input.handScale, 1);
  const palmDelta = palmCenter.sub(palmBefore);
  if (palmDelta.lengthSq() > 1e-6) {
    finalW.add(palmDelta);
    // Suaviza las últimas muestras del antebrazo para que lleguen sin quiebre a la muñeca ajustada
    for (let i = 6; i < pts.length - 1; i++) {
      const k = MathUtils.smoothstep(i, 6, pts.length - 1);
      pts[i].addScaledVector(palmDelta, k);
      pushOut(pts[i], rig.radius + 0.04, 1);
    }
  }

  rig.tube.geometry.dispose();
  rig.tube.geometry = new TubeGeometry(new CatmullRomCurve3(pts, false, "centripetal"), 44, rig.radius, 14, false);
  rig.wristCap.position.copy(finalW);

  // Base ortonormal estable (x = y × z, y = dirección mano, z = frente/palma hacia cámara)
  _basisZ.set(...input.palm);
  _basisZ.addScaledVector(_basisY, -_basisZ.dot(_basisY));
  if (_basisZ.lengthSq() < 1e-5) {
    _basisZ.set(0, 0, 1);
    _basisZ.addScaledVector(_basisY, -_basisZ.dot(_basisY));
    if (_basisZ.lengthSq() < 1e-5) _basisZ.set(1, 0, 0);
  }
  _basisZ.normalize();
  _basisX.crossVectors(_basisY, _basisZ).normalize();
  _basisZ.crossVectors(_basisX, _basisY).normalize();

  _basisMat.makeBasis(_basisX, _basisY, _basisZ);
  rig.handRoot.quaternion.setFromRotationMatrix(_basisMat);
  if (Math.abs(input.roll) > 1e-4) {
    _rollQ.setFromAxisAngle(_basisY, input.roll);
    rig.handRoot.quaternion.premultiply(_rollQ);
  }
  // Inserta el guante ligeramente sobre la punta del antebrazo para una unión continua
  rig.handRoot.position.copy(finalW).addScaledVector(_basisY, -0.025);
  rig.mirrorSlot.scale.set(input.mirrorX, 1, 1);

  for (const kind of HAND_KINDS) {
    const w = input.weights[kind];
    const slot = rig.slots[kind];
    slot.visible = w > 0.02;
    if (slot.visible) {
      slot.scale.setScalar(Math.max(w, 0.001) * 1.18 * input.handScale);
    }
  }
}

// ───────────────────────── piernas curvas y zapatos con suela ─────────────────────────

type LegRig = {
  leg: Mesh;
  shoe: Mesh;
  hip0: Vector3;
  ankleOff: Vector3;
  shoe0: Vector3;
  side: 1 | -1;
};

// Piernas más rectas y grosor 0.09 (radio 0.099) de Y 1.39 a 1.52 (Fase 5); zapatos mantienen posición exacta
const LEG_RADIUS = 0.099;

function buildLegs(glow: { value: number }, anger: { value: number }) {
  const g = new Group();
  g.name = "legs-and-shoes";
  const legMat = graphiteMaterial(0.54, 0.22, false, false, glow, anger);
  const shoeMat = graphiteMaterial(0.50, 0.24, false, true, glow, anger);
  // Zapato: domo redondeado con base plana definida y bisel sutil en la suela
  const foot = lathe(
    [
      [0, 0],
      [0.78, 0],
      [0.95, 0.025],
      [1.0, 0.13],
      [0.92, 0.42],
      [0.64, 0.72],
      [0, 0.82],
    ],
    48,
    56,
  );
  const rigs: LegRig[] = [];
  for (const side of [-1, 1] as const) {
    const leg = new Mesh(new BufferGeometry(), legMat);
    leg.name = side < 0 ? "leg-left" : "leg-right";
    leg.frustumCulled = false;

    // Piernas Fase 5: izq X -0.11 a -0.155, der X 0.12 a 0.16, desde Y 1.39 (wy = -2.05) hasta el zapato
    const hip0 = new Vector3(side < 0 ? -0.245 : 0.268, -2.02, 0.02);
    // Posición de los zapatos SIN CAMBIAR (regla explícita)
    const shoe0 = new Vector3(side < 0 ? -0.44 : 0.484, -2.696, 0.1);
    const shoe = mesh(foot, shoeMat, [shoe0.x, shoe0.y, shoe0.z], [0.319, 0.456, 0.4]);
    shoe.name = side < 0 ? "shoe-left" : "shoe-right";
    shoe.rotation.y = 0.1 * side;
    g.add(leg, shoe);
    // Tobillo interno en el corazón del zapato, ligeramente hacia adentro para seguir la recta X -0.155 / 0.16
    const ankleLocal = new Vector3(side < 0 ? 0.065 : -0.075, 0.20, -0.02);
    rigs.push({
      leg,
      shoe,
      hip0,
      ankleOff: ankleLocal,
      shoe0,
      side,
    });
  }
  return { group: g, rigs };
}

// ───────────────────────── bloom selectivo ─────────────────────────

const MIX_VERTEX = `varying vec2 vUv;
void main() { vUv = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`;
const MIX_FRAGMENT = `uniform sampler2D baseTexture; uniform sampler2D bloomTexture; varying vec2 vUv;
void main() {
  vec4 base = texture2D(baseTexture, vUv);
  vec3 glow = texture2D(bloomTexture, vUv).rgb;
  // Soft-knee para un halo cálido contenido y nítido sin niebla sobre el fondo
  vec3 softGlow = glow / (1.0 + glow * 1.85);
  float peak = max(glow.r, max(glow.g, glow.b));
  float localHalo = smoothstep(0.008, 0.045, peak);
  gl_FragColor = vec4(base.rgb + min(softGlow, vec3(0.24)) * localHalo, base.a);
}`;

// ───────────────────────── escena y poses ─────────────────────────

export type MascotHandle = { dispose: () => void; setEstado: (estado: MascotState) => void };
export type MascotOptions = {
  animated?: boolean;
  controls?: boolean;
  initial?: MascotState;
  transparent?: boolean;
  compact?: boolean;
  isPaused?: () => boolean;
};

type Pose = {
  // Postura general
  tiltZ: number;
  lean: number;
  yaw: number;
  sit: number;
  jump: number;
  bendR: number;
  bendL: number;
  // Brazo derecho (+X, derecha del visor)
  wristR: V3;
  poleR: V3;
  palmR: V3;
  aimR: V3; // vector (0,0,0) = seguir el antebrazo automáticamente
  aimWeightR: number;
  rollR: number;
  mirrorR: 1 | -1;
  handScaleR: number;
  handR: HandKind;
  waveR: V3;
  freqR: number;
  // Brazo izquierdo (-X, izquierda del visor)
  wristL: V3;
  poleL: V3;
  palmL: V3;
  aimL: V3;
  aimWeightL: number;
  rollL: number;
  mirrorL: 1 | -1;
  handScaleL: number;
  handL: HandKind;
  waveL: V3;
  freqL: number;
  // Piernas y zapatos (posición relativa, rotación euler del zapato y curva de rodilla)
  footR: V3;
  footRotR: V3;
  kneeR: V3;
  footL: V3;
  footRotL: V3;
  kneeL: V3;
  // Rayos, puntos de descanso, accesorios expresivos e iluminación
  ray: number;
  dots: number;
  star: number;
  steam: number;
  tear: number;
  question: number;
  anger: number;
  glow: number;
  light: number;
  // Cara: mirada, párpados, cejas, sonrisa/ceño/boca abierta
  lookX: number;
  lookY: number;
  browLy: number;
  browRy: number;
  browLr: number;
  browRr: number;
  lid: number;
  lidTilt: number;
  mouth: number;
  frown: number;
  smileScale: number;
  smileTilt: number;
  smileY: number;
  talk: number;
  // Vida y movimiento secundario
  breath: number;
  sway: number;
  flicker: number;
  pulse: number;
  fidget: number;
  thinkTap: number;
  shake: number;
};

const REPOSO: Pose = {
  tiltZ: 0,
  lean: 0,
  yaw: 0,
  sit: 0,
  jump: 0,
  bendR: 0.56,
  bendL: 0.56,
  wristR: [0.8, -1.62, 0.1],
  poleR: [0.8, -0.2, -0.4],
  palmR: [0, 0, 1],
  aimR: [0, 0, 0],
  aimWeightR: 0,
  rollR: 0,
  mirrorR: 1,
  handScaleR: 1,
  handR: "fist",
  waveR: [0, 0, 0],
  freqR: 3,
  wristL: [-0.76, -1.66, 0.14],
  poleL: [-0.95, 0.15, -0.15],
  palmL: [0.15, 0, 1],
  aimL: [0.05, -1, 0.05],
  aimWeightL: 0.85,
  rollL: 0,
  mirrorL: 1,
  handScaleL: 1.0,
  handL: "fist",
  waveL: [0, 0, 0],
  freqL: 3,
  footR: [0, 0, 0],
  footRotR: [0, 0.1, 0],
  kneeR: [0, 0, 0.01],
  footL: [0, 0, 0],
  footRotL: [0, -0.1, 0],
  kneeL: [0, 0, 0.01],
  ray: 1,
  dots: 0,
  star: 0,
  steam: 0,
  tear: 0,
  question: 0,
  anger: 0,
  glow: 1,
  light: 2.5,
  lookX: 0,
  lookY: 0,
  browLy: 0,
  browRy: 0,
  browLr: 0,
  browRr: 0,
  lid: 0,
  lidTilt: 0,
  mouth: 0,
  frown: 0,
  smileScale: 1,
  smileTilt: 0,
  smileY: 0,
  talk: 0,
  breath: 1,
  sway: 0.35,
  flicker: 0,
  pulse: 0,
  fidget: 0,
  thinkTap: 0,
  shake: 0,
};

const POSES: Record<MascotState, Pose> = {
  // 1. biebenida (Fase 4): brazo izq arco suave, derecho un solo arco sin S, puño (-0.33, 1.24), mano der (0.735, 0.70)
  bienvenida: {
    ...REPOSO,
    tiltZ: -0.012,
    yaw: 0.045,
    bendR: 0.505,
    bendL: 0.535,
    wristR: [1.33, -0.71, 0.14],
    poleR: [0.30, -0.95, -0.08],
    palmR: [-0.10, 0.08, 1],
    aimR: [0.96, 0.28, 0.06],
    aimWeightR: 0.94,
    rollR: 0.04,
    mirrorR: 1,
    handScaleR: 1.38,
    handR: "open",
    waveR: [0.035, 0.075, 0.015],
    freqR: 2.5,
    wristL: [-0.79, -1.52, 0.14],
    poleL: [-0.96, 0.08, -0.05],
    palmL: [0.16, 0, 1],
    aimL: [0.22, -0.97, 0.06],
    aimWeightL: 0.92,
    mirrorL: 1,
    handScaleL: 1.38,
    handL: "fist",
    waveL: [-0.012, 0.018, 0],
    freqL: 1.6,
    browRy: 0.03,
    glow: 1.05,
    breath: 1.2,
    sway: 0.42,
  },

  // 2. celebrando: ambos puños grandes arriba en V, boca D feliz bien ubicada, pie derecho pateando con suela visible.
  celebrando: {
    ...REPOSO,
    tiltZ: -0.028,
    lean: -0.02,
    yaw: 0.04,
    jump: 1,
    sway: 0.2,
    breath: 0.4,
    bendR: 0.50,
    bendL: 0.50,
    wristR: [1.34, -0.22, 0.24],
    poleR: [0.65, -0.82, -0.10],
    palmR: [-0.10, 0.06, 1],
    aimR: [0.46, 0.88, 0.08],
    aimWeightR: 0.94,
    mirrorR: 1,
    handScaleR: 1.36,
    handR: "celebrate",
    waveR: [0.022, 0.11, 0.02],
    freqR: 4.19,
    wristL: [-1.32, -0.26, 0.24],
    poleL: [-0.65, -0.82, -0.10],
    palmL: [0.10, 0.06, 1],
    aimL: [-0.46, 0.88, 0.08],
    aimWeightL: 0.94,
    mirrorL: -1,
    handScaleL: 1.36,
    handL: "celebrate",
    waveL: [-0.022, 0.11, 0.02],
    freqL: 4.19,
    footR: [0.16, 0.36, 0.14],
    footRotR: [-0.66, 0.58, -0.44],
    kneeR: [0.14, -0.02, 0.05],
    footL: [-0.04, 0, 0],
    footRotL: [0.04, -0.14, 0.04],
    kneeL: [-0.12, 0.02, 0.04],
    ray: 1.22,
    glow: 1.25,
    light: 3.4,
    pulse: 1,
    lookX: 0,
    lookY: 0.04,
    browLy: 0.08,
    browRy: 0.08,
    browLr: -0.09,
    browRr: 0.09,
    mouth: 1.0,
    talk: 0.22,
  },

  // 3. descansando: sentado sobre su base, piernas cortas bien conectadas dentro del pie, manoplas lisas descansando en la rosca.
  descansando: {
    ...REPOSO,
    sit: 1,
    lean: 0.02,
    yaw: 0.02,
    sway: 0.18,
    breath: 2.3,
    bendR: 0.62,
    bendL: 0.62,
    wristR: [0.60, -1.66, 0.54],
    poleR: [1.0, -0.28, 0.06],
    palmR: [0.12, 0.15, 1],
    aimR: [-0.84, -0.52, 0.12],
    aimWeightR: 0.94,
    rollR: 0.14,
    mirrorR: -1,
    handScaleR: 1.32,
    handR: "rest",
    waveR: [0, 0.02, 0],
    freqR: 1.55,
    wristL: [-0.54, -1.66, 0.54],
    poleL: [-1.0, -0.28, 0.06],
    palmL: [-0.12, 0.15, 1],
    aimL: [0.84, -0.52, 0.12],
    aimWeightL: 0.94,
    rollL: -0.14,
    mirrorL: 1,
    handScaleL: 1.32,
    handL: "rest",
    waveL: [0, 0.02, 0],
    freqL: 1.55,
    // Sentado: pies abiertos y pegados a las piernas cortas, mostrando ambas suelas limpias sin traspasar
    footR: [0.20, 0.12, 0.40],
    footRotR: [-1.02, 0.34, -0.40],
    kneeR: [0.06, -0.03, -0.02],
    footL: [-0.20, 0.12, 0.40],
    footRotL: [-1.02, -0.34, 0.40],
    kneeL: [-0.06, -0.03, -0.02],
    ray: 0,
    dots: 1,
    glow: 0.86,
    light: 1.95,
    lid: 0.49,
    lookX: 0,
    lookY: -0.08,
    browLy: -0.025,
    browRy: -0.025,
    browLr: -0.04,
    browRr: 0.04,
    smileScale: 0.94,
  },

  // 4. esperandorespuesta: manoplas grandes y suaves juntas en el pecho tapando el filamento, cejas preocupadas-esperanzadas.
  esperando: {
    ...REPOSO,
    tiltZ: 0.022,
    lean: 0.015,
    yaw: 0.03,
    bendR: 0.66,
    bendL: 0.66,
    wristR: [0.23, -1.24, 0.78],
    poleR: [0.92, -0.78, 0.02],
    palmR: [-0.14, 0.10, 1],
    aimR: [-0.36, 0.93, 0.12],
    aimWeightR: 0.95,
    mirrorR: 1,
    handScaleR: 1.30,
    handR: "clasp",
    waveR: [-0.012, 0.024, 0.008],
    freqR: 3.4,
    wristL: [-0.18, -1.24, 0.78],
    poleL: [-0.92, -0.78, 0.02],
    palmL: [0.14, 0.10, 1],
    aimL: [0.36, 0.93, 0.12],
    aimWeightL: 0.95,
    mirrorL: -1,
    handScaleL: 1.30,
    handL: "clasp",
    waveL: [0.012, 0.024, 0.008],
    freqL: 3.4,
    browLy: -0.04,
    browRy: -0.055,
    browLr: 0.28,
    browRr: -0.36,
    lookX: 0.0,
    lookY: 0.06,
    smileScale: 0.86,
    glow: 0.96,
    breath: 1.35,
    sway: 0.38,
    fidget: 1,
  },

  // 5. pensando: mano derecha esculpida y generosa en el mentón, mirada bien arriba-derecha, cejas asimétricas.
  pensando: {
    ...REPOSO,
    tiltZ: 0.022,
    lean: 0.01,
    yaw: 0.035,
    bendR: 0.72,
    bendL: 0.54,
    wristR: [0.39, -0.84, 0.88],
    poleR: [0.76, -0.86, 0.16],
    palmR: [-0.14, 0.05, 1],
    aimR: [-0.08, 0.99, 0.12],
    aimWeightR: 0.96,
    rollR: 0.04,
    mirrorR: 1,
    handScaleR: 1.36,
    handR: "thinking",
    waveR: [0.012, 0.022, 0.01],
    freqR: 2.2,
    wristL: [-0.76, -1.65, 0.16],
    poleL: [-0.85, -0.15, -0.10],
    palmL: [0.16, 0, 1],
    aimL: [0.06, -1, 0.06],
    aimWeightL: 0.9,
    mirrorL: 1,
    handScaleL: 1.28,
    handL: "fist",
    waveL: [-0.01, 0.015, 0],
    freqL: 1.5,
    ray: 0.94,
    glow: 0.95,
    flicker: 1,
    lookX: 0.32,
    lookY: 0.36,
    browLy: -0.085,
    browLr: 0.12,
    browRy: 0.10,
    browRr: -0.02,
    smileScale: 0.84,
    smileTilt: 0.15,
    sway: 0.45,
    thinkTap: 1,
  },

  // 6. feliz (feliz.jpeg): manos en la cintura con codos simétricos, sonrisa amplia y estrellita sobre el rayo central.
  feliz: {
    ...REPOSO,
    tiltZ: -0.008,
    yaw: 0.035,
    bendR: 0.70,
    bendL: 0.70,
    wristR: [0.80, -1.56, 0.20],
    poleR: [1.0, 0.16, -0.06],
    palmR: [-0.22, 0.12, 1],
    aimR: [-0.88, -0.34, 0.28],
    aimWeightR: 0.94,
    rollR: 0.08,
    mirrorR: -1,
    handScaleR: 1.28,
    handR: "rest",
    waveR: [0.01, 0.018, 0],
    freqR: 2.4,
    wristL: [-0.71, -1.56, 0.20],
    poleL: [-1.0, 0.16, -0.06],
    palmL: [0.22, 0.12, 1],
    aimL: [0.88, -0.34, 0.28],
    aimWeightL: 0.94,
    rollL: -0.08,
    mirrorL: 1,
    handScaleL: 1.28,
    handL: "rest",
    waveL: [-0.01, 0.018, 0],
    freqL: 2.4,
    ray: 1.04,
    star: 1,
    glow: 1.12,
    light: 2.85,
    pulse: 0.55,
    lookX: 0,
    lookY: 0.02,
    browLy: 0.045,
    browRy: 0.045,
    browLr: -0.04,
    browRr: 0.04,
    smileScale: 1.26,
    smileTilt: -0.08,
    smileY: -0.015,
    breath: 1.35,
    sway: 0.42,
  },

  // 7. enojado (enojado.jpeg): vidrio rojo encendido, dos nubes de vapor, cejas en V, boca en ceño y puños en la cintura.
  enojado: {
    ...REPOSO,
    tiltZ: 0,
    lean: 0.03,
    yaw: 0.02,
    bendR: 0.72,
    bendL: 0.72,
    wristR: [0.80, -1.55, 0.24],
    poleR: [1.0, 0.26, -0.04],
    palmR: [0.24, 0.12, 1],
    aimR: [-0.90, -0.22, 0.26],
    aimWeightR: 0.94,
    rollR: 0.22,
    mirrorR: -1,
    handScaleR: 1.30,
    handR: "celebrate",
    waveR: [0.012, 0.014, 0],
    freqR: 7.5,
    wristL: [-0.71, -1.55, 0.24],
    poleL: [-1.0, 0.26, -0.04],
    palmL: [-0.24, 0.12, 1],
    aimL: [0.90, -0.22, 0.26],
    aimWeightL: 0.94,
    rollL: -0.22,
    mirrorL: 1,
    handScaleL: 1.30,
    handL: "celebrate",
    waveL: [-0.012, 0.014, 0],
    freqL: 7.5,
    ray: 0,
    steam: 1,
    anger: 1,
    glow: 1.16,
    light: 3.1,
    pulse: 0.65,
    lookX: 0,
    lookY: 0.02,
    browLy: -0.175,
    browRy: -0.185,
    browLr: -0.82,
    browRr: 0.64,
    lid: 0.22,
    lidTilt: -0.36,
    frown: 1,
    smileScale: 0.01,
    breath: 1.75,
    sway: 0.12,
    shake: 1,
  },

  // 8. triste (triste.jpeg): párpados caídos inclinados, cejas preocupadas, lágrima celeste y manos abrazadas al pecho.
  triste: {
    ...REPOSO,
    tiltZ: 0.032,
    lean: 0.035,
    yaw: 0.02,
    bendR: 0.68,
    bendL: 0.68,
    wristR: [0.21, -1.24, 0.78],
    poleR: [0.95, -0.82, 0.04],
    palmR: [-0.12, 0.10, 1],
    aimR: [-0.48, 0.86, 0.12],
    aimWeightR: 0.95,
    mirrorR: 1,
    handScaleR: 1.30,
    handR: "clasp",
    waveR: [-0.008, 0.012, 0.004],
    freqR: 1.8,
    wristL: [-0.16, -1.20, 0.84],
    poleL: [-0.95, -0.82, 0.06],
    palmL: [0.12, 0.10, 1],
    aimL: [0.54, 0.82, 0.12],
    aimWeightL: 0.95,
    mirrorL: -1,
    handScaleL: 1.30,
    handL: "clasp",
    waveL: [0.008, 0.012, 0.004],
    freqL: 1.8,
    ray: 0.92,
    tear: 1,
    glow: 0.90,
    light: 2.1,
    lookX: 0.02,
    lookY: -0.10,
    browLy: -0.055,
    browRy: -0.075,
    browLr: 0.30,
    browRr: -0.34,
    lid: 0.37,
    lidTilt: 0.28,
    smileScale: 0.56,
    smileTilt: 0.04,
    smileY: 0.03,
    breath: 1.65,
    sway: 0.22,
  },

  // 9. duda (duda.jpeg): mirada arriba-derecha hacia el signo `?`, brazo izquierdo relajado y mano derecha en la cintura.
  duda: {
    ...REPOSO,
    tiltZ: 0.042,
    lean: 0.01,
    yaw: 0.04,
    bendR: 0.70,
    bendL: 0.54,
    wristR: [0.78, -1.56, 0.24],
    poleR: [1.0, 0.18, -0.05],
    palmR: [-0.22, 0.12, 1],
    aimR: [-0.88, -0.24, 0.28],
    aimWeightR: 0.94,
    rollR: 0.08,
    mirrorR: -1,
    handScaleR: 1.28,
    handR: "rest",
    waveR: [0.01, 0.018, 0],
    freqR: 2.2,
    wristL: [-0.76, -1.66, 0.16],
    poleL: [-0.90, 0.06, -0.10],
    palmL: [0.16, 0, 1],
    aimL: [0.06, -1, 0.06],
    aimWeightL: 0.90,
    mirrorL: 1,
    handScaleL: 1.32,
    handL: "fist",
    waveL: [-0.01, 0.015, 0],
    freqL: 1.6,
    ray: 1.0,
    question: 1,
    glow: 1.04,
    light: 2.55,
    lookX: 0.36,
    lookY: 0.22,
    browLy: 0.01,
    browLr: 0.02,
    browRy: 0.03,
    browRr: -0.28,
    smileScale: 0.78,
    smileTilt: 0.22,
    smileY: 0.01,
    breath: 1.15,
    sway: 0.42,
  },
};

type RuntimePose = Omit<Pose, "handR" | "handL" | "mirrorR" | "mirrorL"> & {
  weightsR: Record<HandKind, number>;
  weightsL: Record<HandKind, number>;
  mirrorR: 1 | -1;
  mirrorL: 1 | -1;
};

function makeRuntimePose(pose: Pose): RuntimePose {
  const weightsR = {} as Record<HandKind, number>;
  const weightsL = {} as Record<HandKind, number>;
  for (const kind of HAND_KINDS) {
    weightsR[kind] = pose.handR === kind ? 1 : 0;
    weightsL[kind] = pose.handL === kind ? 1 : 0;
  }
  const cloned = JSON.parse(JSON.stringify(pose)) as Pose;
  const { handR: _hr, handL: _hl, ...rest } = cloned;
  void _hr;
  void _hl;
  return { ...rest, weightsR, weightsL };
}

export function mountMascot(canvas: HTMLCanvasElement, host: HTMLElement, options: MascotOptions = {}): MascotHandle {
  const {
    animated = false,
    controls: withControls = false,
    initial = "bienvenida",
    transparent = false,
    compact = false,
    isPaused = () => document.documentElement.dataset.motion === "paused",
  } = options;
  // stencil: true es imprescindible para enmascarar el filamento dentro del vidrio visible
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: transparent, stencil: true });
  renderer.outputColorSpace = SRGBColorSpace;
  renderer.shadowMap.enabled = !compact;
  renderer.shadowMap.type = PCFSoftShadowMap;
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = EXPOSURE;
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  if (transparent) renderer.setClearColor(0x000000, 0);

  const scene = new Scene();
  const background = transparent ? null : new Color(BG);
  scene.background = background;
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.04).texture;
  room.dispose();
  scene.environment = env;
  scene.environmentIntensity = 0.25;

  const camera = new PerspectiveCamera(23, 1, 0.1, 60);
  if (compact) {
    camera.position.set(0.08, -0.32, 10.6);
    camera.lookAt(0.08, -0.32, 0);
  } else {
    camera.position.set(0.175, -0.39, 12);
    camera.lookAt(0.175, -0.39, 0);
  }

  scene.add(new HemisphereLight(0xfff6e5, 0x483b42, 1.05));
  const key = new DirectionalLight(0xfff2dd, 2.35);
  key.position.set(-4.2, 5.8, 6.2);
  key.castShadow = false;
  scene.add(key);
  const rimLight = new DirectionalLight(0xffb44d, 2.6);
  rimLight.position.set(2.8, 2.8, -4.8);
  scene.add(rimLight);
  const rimLow = new DirectionalLight(0xff9d36, 2.3);
  rimLow.position.set(-3.2, -1.2, -3.8);
  scene.add(rimLow);

  const glow = { value: 1 };
  const anger = { value: 0 };
  const sharedGlassGeo = glassGeometry();
  const glass = mesh(sharedGlassGeo, glassMaterial(glow, anger));
  glass.name = "glass";
  glass.renderOrder = 0;

  // Máscara de stencil opaca: se dibuja tras toda la geometría opaca (`renderOrder = 10`) y escribe
  // stencil = 1 SOLO en los píxeles donde el vidrio es la superficie más cercana a la cámara.
  const glassMaskMaterial = new MeshBasicMaterial({
    colorWrite: false,
    depthWrite: false,
    depthTest: true,
    depthFunc: LessEqualDepth,
    polygonOffset: true,
    polygonOffsetFactor: -0.5,
    polygonOffsetUnits: -0.5,
    stencilWrite: true,
    stencilRef: 1,
    stencilFunc: AlwaysStencilFunc,
    stencilFuncMask: 0xff,
    stencilWriteMask: 0xff,
    stencilFail: KeepStencilOp,
    stencilZFail: KeepStencilOp,
    stencilZPass: ReplaceStencilOp,
  });
  const glassStencilMask = new Mesh(sharedGlassGeo, glassMaskMaterial);
  glassStencilMask.name = "glass-stencil-mask";
  glassStencilMask.renderOrder = 10;

  // Sin paneles rectangulares ni clearcoat que generaban el rectángulo pálido y puntos blancos espurios
  const outerMaterial = new MeshBasicMaterial({
    color: 0xffd95b,
    transparent: true,
    opacity: 0.0,
    depthWrite: false,
  });
  const outer = mesh(sharedGlassGeo, outerMaterial);
  outer.scale.setScalar(1.006);
  outer.name = "glass-shell";
  outer.visible = false;
  outer.renderOrder = 4;

  // Reflejos vítreos curvos calibrados a las imágenes de referencia de Foki
  const highlights = new Group();
  highlights.name = "glass-reflections";
  // 1. Reflejo principal izquierdo: arco amplio y cristalino como en las 5 referencias
  highlights.add(
    reflection(
      [
        [-0.16, 0.74, 0],
        [-0.51, 0.57, 0],
        [-0.78, 0.22, 0],
        [-0.88, -0.15, 0],
      ],
      0.102,
      0.96,
      0.22,
    ),
  );
  // 2. Destello especular fino pegado al borde curvo izquierdo (como en las 5 referencias)
  highlights.add(
    reflection(
      [
        [-0.955, -0.25, 0],
        [-0.92, -0.39, 0],
      ],
      0.019,
      0.82,
      0.18,
    ),
  );
  // 3. Reflejo superior derecho acompañando la curvatura de la cúpula
  highlights.add(
    reflection(
      [
        [0.42, 0.71, 0],
        [0.66, 0.55, 0],
        [0.83, 0.33, 0],
      ],
      0.052,
      0.78,
      0.28,
    ),
  );
  // 4. Reflejo vítreo nítido descendiendo por el borde derecho del cuello hacia la rosca
  highlights.add(
    reflection(
      [
        [0.78, -0.74, 0],
        [0.65, -1.02, 0],
        [0.53, -1.26, 0],
      ],
      0.030,
      0.64,
      0.22,
    ),
  );

  const { face, eyeUniforms, lidArcs, brows, smile, mouth, frown, tear } = buildFace();
  const { filament, disc, wireMeshes, innerRings, loopAuraMat, discMat, innerRingMats } = buildFilament(anger);
  filament.position.set(SOCKET_X, -0.035, 0);
  const arms = buildArms(glow, anger);
  const { rays, list: rayList } = buildRays();
  const happyStar = buildHappyStar();
  const steam = buildSteamPuffs();
  const question = buildQuestionMark();

  const bulbLight = new PointLight(0xffb42e, 1.75, 2.8, 1.8);
  bulbLight.position.set(0, -0.95, 0.35);

  // Tres esferas luminosas en arco suave sobre la cúpula (como en `descansando`)
  const dotMaterial = luminousGoldShaderMaterial(0xffe652, 0xeb8c04);
  const dotGeometry = new SphereGeometry(0.145, 28, 20);
  const DOT_POSITIONS: [number, number][] = [
    [-0.46, 1.24],
    [0.03, 1.36],
    [0.52, 1.22],
  ];
  const dots = DOT_POSITIONS.map(([x, y], i) => {
    const dot = mesh(dotGeometry, dotMaterial, [x, y, 0]);
    dot.name = "rest-dot-" + i;
    dot.visible = false;
    return dot;
  });

  const PIVOT_Y = -2.05;
  const upper = new Group();
  upper.position.y = -PIVOT_Y;
  upper.add(
    glass,
    glassStencilMask,
    outer,
    highlights,
    face,
    filament,
    bulbLight,
    buildBase(glow, anger),
    arms.group,
    rays,
    happyStar,
    steam.group,
    question.group,
    question.hipLines,
    ...dots,
  );

  const tilt = new Group();
  tilt.position.y = PIVOT_Y;
  tilt.add(upper);

  const body = new Group();
  body.name = "mascot";
  const legRig = buildLegs(glow, anger);
  body.add(tilt, legRig.group);

  const root = new Group();
  root.add(body);
  scene.add(root);

  const floor = mesh(
    new PlaneGeometry(2.7, 0.24),
    new MeshBasicMaterial({
      map: radialTexture([
        [0, "rgba(0,0,0,.7)"],
        [0.5, "rgba(0,0,0,.28)"],
        [1, "rgba(0,0,0,0)"],
      ]),
      transparent: true,
      depthWrite: false,
    }),
    [0, -2.66, -0.2],
  );
  floor.name = "contact-shadow";
  floor.visible = !transparent;
  scene.add(floor);

  // Halo cálido muy limpio y nítido concentrado en el filamento y base (en modo compacto se omite bloom para preservar alfa y rendimiento)
  const renderScene = new RenderPass(scene, camera);
  renderScene.clearAlpha = transparent ? 0 : 1;
  const bloomPass = new UnrealBloomPass(new Vector2(256, 256), 0.15, 0.14, 0.44);
  bloomPass.compositeMaterial.uniforms.bloomFactors.value = [1, 0.38, 0.12, 0.02, 0];
  const bloomTarget = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    stencilBuffer: true,
  });
  const bloomComposer = new EffectComposer(renderer, bloomTarget);
  bloomComposer.renderToScreen = false;
  bloomComposer.addPass(renderScene);
  bloomComposer.addPass(bloomPass);

  const mixPass = new ShaderPass(
    new ShaderMaterial({
      uniforms: {
        baseTexture: { value: null },
        bloomTexture: { value: bloomPass.renderTargetsHorizontal[0].texture },
      },
      vertexShader: MIX_VERTEX,
      fragmentShader: MIX_FRAGMENT,
    }),
    "baseTexture",
  );
  mixPass.needsSwap = true;

  const sceneTarget = new WebGLRenderTarget(1, 1, {
    type: HalfFloatType,
    samples: compact ? 2 : 4,
    stencilBuffer: true,
  });
  const finalComposer = new EffectComposer(renderer, sceneTarget);
  finalComposer.addPass(renderScene);
  if (!compact) finalComposer.addPass(mixPass);
  finalComposer.addPass(new OutputPass());

  const darkMaterial = new MeshBasicMaterial({ color: 0x000000 });
  // Aura cálida muy discreta en el contorno del vidrio (dorada en reposo, coral-roja en enojado)
  const glassAuraGlow = new ShaderMaterial({
    transparent: false,
    toneMapped: false,
    uniforms: { uAnger: anger },
    vertexShader: `
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        vec4 mv = modelViewMatrix * vec4(position, 1.0);
        vN = normalize(normalMatrix * normal);
        vV = normalize(-mv.xyz);
        gl_Position = projectionMatrix * mv;
      }`,
    fragmentShader: `
      uniform float uAnger;
      varying vec3 vN;
      varying vec3 vV;
      void main() {
        float rim = pow(1.0 - clamp(abs(dot(normalize(vN), normalize(vV))), 0.0, 1.0), 2.6);
        vec3 baseAura = mix(vec3(1.0, 0.62, 0.08), vec3(1.0, 0.28, 0.18), clamp(uAnger, 0.0, 1.0));
        vec3 col = baseAura * (0.015 + 0.26 * rim);
        gl_FragColor = vec4(col, 1.0);
      }`,
  });
  const rayGlow = new MeshBasicMaterial({
    color: new Color(0xffcc28).multiplyScalar(0.32),
    toneMapped: false,
  });
  const steamGlow = new MeshBasicMaterial({
    color: new Color(0xff4c42).multiplyScalar(0.46),
    toneMapped: false,
  });
  const questionGlow = new MeshBasicMaterial({
    color: new Color(0xffda42).multiplyScalar(0.56),
    toneMapped: false,
  });
  const wireGlow = new MeshBasicMaterial({
    color: new Color(0xffe670).multiplyScalar(1.18),
    transparent: true,
    toneMapped: false,
  });
  applyFilamentStencil(wireGlow);

  const discGlow = (disc.material as MeshBasicMaterial).clone();
  discGlow.color.setScalar(1.05);
  applyFilamentStencil(discGlow);

  const bloomSources = new Map<Mesh, Material>();
  bloomSources.set(glass, glassAuraGlow);
  for (const ray of rayList) bloomSources.set(ray, rayGlow);
  bloomSources.set(happyStar, rayGlow);
  for (const m of steam.meshes) bloomSources.set(m, steamGlow);
  for (const m of question.meshes) bloomSources.set(m, questionGlow);
  for (const dot of dots) bloomSources.set(dot, rayGlow);
  for (const wireMesh of wireMeshes) bloomSources.set(wireMesh, wireGlow);
  bloomSources.set(disc, discGlow);

  const bloomHiddenObjects = [outer, highlights, innerRings, floor];
  const savedMaterials = new Map<Mesh, Material | Material[]>();

  const renderBloom = () => {
    savedMaterials.clear();
    const savedVisibility = bloomHiddenObjects.map((o) => o.visible);
    for (const o of bloomHiddenObjects) o.visible = false;

    scene.traverse((obj) => {
      if (!(obj instanceof Mesh) || obj === glassStencilMask) return;
      savedMaterials.set(obj, obj.material);
      const glowMat = bloomSources.get(obj);
      obj.material = glowMat ?? darkMaterial;
    });

    scene.background = null;
    try {
      bloomComposer.render();
    } finally {
      for (const [obj, mat] of savedMaterials) obj.material = mat;
      savedMaterials.clear();
      bloomHiddenObjects.forEach((o, i) => {
        o.visible = savedVisibility[i];
      });
      scene.background = background;
    }
  };

  // ───────── carga de los 5 guantes esculpidos ─────────
  let dirty = true;
  let disposed = false;

  const addFallbackHands = () => {
    for (const rig of arms.rigs) {
      for (const kind of HAND_KINDS) {
        rig.slots[kind].add(kind === "open" ? buildFallbackOpen(arms.skin) : buildFallbackFist(arms.skin));
      }
    }
  };

  new GLTFLoader().load(
    "/brand/mascot-sculpted-gloves.glb",
    ({ scene: asset }) => {
      const importedMaterials = new Set<Material>();
      const found = new Map<HandKind, Mesh>();
      asset.traverse((object) => {
        if (!(object instanceof Mesh)) return;
        [object.material].flat().forEach((material) => importedMaterials.add(material));
        const match = HAND_KINDS.find((k) => object.name === `glove-${k}`);
        if (!match || disposed) {
          object.geometry.dispose();
          return;
        }
        found.set(match, object);
      });

      if (!disposed) {
        if (found.size > 0) {
          for (const [kind, source] of found) {
            if (source.geometry.hasAttribute("color")) {
              arms.skin.vertexColors = true;
              arms.skin.needsUpdate = true;
            }
            for (const rig of arms.rigs) {
              const slot = rig.slots[kind];
              slot.traverse((part) => {
                if (part instanceof Mesh) part.geometry.dispose();
              });
              slot.clear();
              const glove = new Mesh(source.geometry, arms.skin);
              glove.name = source.name;
              glove.position.copy(source.position);
              glove.quaternion.copy(source.quaternion);
              glove.scale.copy(source.scale);
              slot.add(glove);
            }
          }
          // Cualquier forma ausente usa el puño cargado como respaldo
          const fallbackSrc = found.get("fist") ?? found.values().next().value;
          for (const kind of HAND_KINDS) {
            if (!found.has(kind) && fallbackSrc) {
              for (const rig of arms.rigs) {
                rig.slots[kind].add(new Mesh(fallbackSrc.geometry, arms.skin));
              }
            }
          }
          host.dataset.glovesLoaded = found.size === HAND_KINDS.length ? "true" : "partial";
        } else {
          addFallbackHands();
          host.dataset.glovesLoaded = "fallback";
        }
        dirty = true;
      }
      importedMaterials.forEach((material) => material.dispose());
    },
    undefined,
    () => {
      if (!disposed) {
        addFallbackHands();
        host.dataset.glovesLoaded = "fallback";
        dirty = true;
      }
    },
  );

  const resize = () => {
    const { width, height } = host.getBoundingClientRect();
    if (!width || !height) return;
    const ratio = Math.min(window.devicePixelRatio, 2);
    if (renderer.getPixelRatio() !== ratio) {
      renderer.setPixelRatio(ratio);
      bloomComposer.setPixelRatio(ratio);
      finalComposer.setPixelRatio(ratio);
    }
    renderer.setSize(width, height, false);
    bloomComposer.setSize(width, height);
    finalComposer.setSize(width, height);
    camera.aspect = width / height;
    camera.updateProjectionMatrix();
    dirty = true;
  };
  const resizeObserver = new ResizeObserver(resize);
  resizeObserver.observe(host);
  window.addEventListener("resize", resize);
  resize();

  let visible = true;
  const io = new IntersectionObserver(([entry]) => (visible = entry.isIntersecting));
  io.observe(host);

  // ───────── animación por estados ─────────
  const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");
  const current: RuntimePose = makeRuntimePose(POSES[initial]);
  let target: Pose = POSES[initial];
  let time = 0;
  let needsApply = true;

  const browBaseX = brows.map((brow) => brow.position.x);
  const browBaseY = brows.map((brow) => brow.position.y);
  const browBaseZ = brows.map((brow) => brow.position.z);
  const browBaseR = brows.map((brow) => brow.rotation.z);
  const smileBaseY = smile.position.y;
  const tearBaseY = tear.position.y;
  const starBaseY = happyStar.position.y;
  const questionBaseY = question.group.position.y;
  const steamBaseY = steam.puffs.map((p) => p.position.y);
  const rayBase = rayList.map((ray) => ray.scale.clone());
  const rayBaseY = rayList.map((ray) => ray.position.y);
  const baseLight = bulbLight.intensity;
  const bulbGoldColor = new Color(0xffb42e);
  const bulbRedColor = new Color(0xff3c1e);
  const wireGoldGlow = new Color(0xffe670).multiplyScalar(1.18);
  const wireRedGlow = new Color(0xff8c66).multiplyScalar(1.18);
  const auraGoldTint = new Color(0xffffff);
  const auraRedTint = new Color(0xff8466);
  const discGoldTint = new Color(0xffffff);
  const discRedTint = new Color(0xff9c7c);
  const discGlowGold = new Color(0xffffff).multiplyScalar(1.05);
  const discGlowRed = new Color(0xff8866).multiplyScalar(1.05);
  const damp = (k: number, dt: number) => 1 - Math.exp(-k * dt);

  const tmpHip = new Vector3();
  const tmpKnee = new Vector3();
  const tmpAnkle = new Vector3();

  const approach = (dt: number) => {
    const f = damp(8.5, dt);
    const fHand = damp(13.0, dt);
    let moved = false;

    const scalarAndVecKeys = Object.keys(target) as (keyof Pose)[];
    for (const key of scalarAndVecKeys) {
      if (key === "handR" || key === "handL" || key === "mirrorR" || key === "mirrorL") continue;
      const from = current[key] as number | V3;
      const to = target[key] as number | V3;
      if (typeof from === "number" && typeof to === "number") {
        const diff = to - from;
        if (Math.abs(diff) > 1e-4) {
          const step =
            key === "ray" ||
            key === "dots" ||
            key === "star" ||
            key === "steam" ||
            key === "tear" ||
            key === "question" ||
            key === "mouth" ||
            key === "frown"
              ? fHand
              : f;
          (current[key] as number) = Math.abs(diff) < 8e-4 ? to : from + diff * step;
          moved = true;
        }
      } else if (Array.isArray(from) && Array.isArray(to)) {
        for (let i = 0; i < 3; i++) {
          const diff = to[i] - from[i];
          if (Math.abs(diff) > 1e-4) {
            from[i] = Math.abs(diff) < 8e-4 ? to[i] : from[i] + diff * f;
            moved = true;
          }
        }
      }
    }

    // Crossfade suave entre formas de guante y cambio de espejo en el punto mínimo
    for (const side of ["R", "L"] as const) {
      const targetKind = side === "R" ? target.handR : target.handL;
      const weights = side === "R" ? current.weightsR : current.weightsL;
      const targetMirror = side === "R" ? target.mirrorR : target.mirrorL;
      if (side === "R") current.mirrorR = targetMirror;
      else current.mirrorL = targetMirror;

      for (const kind of HAND_KINDS) {
        const to = kind === targetKind ? 1 : 0;
        const diff = to - weights[kind];
        if (Math.abs(diff) > 1e-4) {
          weights[kind] = Math.abs(diff) < 5e-3 ? to : weights[kind] + diff * fHand;
          moved = true;
        }
      }
    }
    return moved;
  };

  const applyPose = (t: number, still: boolean) => {
    const c = current;
    const live = still ? 0 : 1;
    const breathWave = Math.sin(t * 1.55);
    const breath = breathWave * 0.013 * c.breath * live;

    // Salto cíclico (celebrando): agacharse (anticipación), impulso, aire y aterrizaje con rebote
    const cycle = (t % 1.35) / 1.35;
    const air = MathUtils.clamp((cycle - 0.16) / 0.56, 0, 1);
    const airSin = Math.sin(Math.PI * air);
    const crouch = cycle < 0.16 ? Math.sin((Math.PI * cycle) / 0.16) : 0;
    const land = cycle > 0.72 && cycle < 0.9 ? Math.sin((Math.PI * (cycle - 0.72)) / 0.18) : 0;
    const hop = c.jump * live * airSin * 0.34;
    const squash = c.jump * live * (crouch * 0.095 + land * 0.065 - airSin * 0.05);

    body.position.y = hop;
    floor.scale.setScalar(1 - hop * 0.38 + c.sit * 0.14);
    root.position.y = c.sit * 0.22;
    floor.position.y = -2.66 + c.sit * 0.14;
    // Al sentarse (`descansando`), la base de la rosca baja hasta casi apoyarse en el suelo
    tilt.position.x = c.shake * live * Math.sin(t * 28.0) * 0.012;
    tilt.position.y = PIVOT_Y - c.sit * 0.44;
    tilt.scale.set(1 + squash * 0.62 - breath * 0.45, 1 - squash + breath, 1 + squash * 0.25);
    tilt.rotation.z =
      c.tiltZ + Math.sin(t * 0.85) * 0.022 * c.sway * live + c.fidget * Math.sin(t * 1.7) * 0.016 * live;
    tilt.rotation.x = c.lean + breathWave * 0.014 * c.sit * live;
    body.rotation.y = c.yaw * Math.sin(t * 1.05) * live;

    // Brazos con movimiento vivo (saludo, bombeo de puños, fidget nervioso, golpecito pensativo)
    const fidgetPulse = c.fidget * live * Math.sin(t * 4.2);
    const thinkNod = c.thinkTap * live * Math.sin(t * 2.6);
    const wR: V3 = [
      c.wristR[0] + c.waveR[0] * Math.sin(t * c.freqR) * live - fidgetPulse * 0.01,
      c.wristR[1] + c.waveR[1] * Math.sin(t * c.freqR) * live + breath * 1.1 + thinkNod * 0.022,
      c.wristR[2] + c.waveR[2] * Math.sin(t * c.freqR) * live + thinkNod * 0.012,
    ];
    const wL: V3 = [
      c.wristL[0] + c.waveL[0] * Math.sin(t * c.freqL + 1.1) * live + fidgetPulse * 0.01,
      c.wristL[1] + c.waveL[1] * Math.sin(t * c.freqL + 1.1) * live + breath * 1.1,
      c.wristL[2] + c.waveL[2] * Math.sin(t * c.freqL + 1.1) * live,
    ];

    // Sutil seguimiento de muñeca (follow-through) al saludar o celebrar
    const rollAnimR = c.rollR + (c.weightsR.open * Math.sin(t * c.freqR - 0.5) * 0.14 + thinkNod * 0.06) * live;
    const rollAnimL = c.rollL + c.weightsL.celebrate * Math.sin(t * c.freqL + 0.6) * 0.08 * live;

    poseArm(arms.rigs[0], {
      wrist: wR,
      pole: c.poleR,
      bend: c.bendR,
      palm: c.palmR,
      aim: c.aimWeightR > 0.1 ? c.aimR : null,
      roll: rollAnimR,
      mirrorX: c.mirrorR,
      handScale: c.handScaleR,
      weights: c.weightsR,
    });
    poseArm(arms.rigs[1], {
      wrist: wL,
      pole: c.poleL,
      bend: c.bendL,
      palm: c.palmL,
      aim: c.aimWeightL > 0.1 ? c.aimL : null,
      roll: rollAnimL,
      mirrorX: c.mirrorL,
      handScale: c.handScaleL,
      weights: c.weightsL,
    });

    // Piernas curvas (cadera -> rodilla -> tobillo) y zapatos con rotación completa de suela
    const kickBoost = c.jump > 0.5 && !still ? 0.65 + 0.45 * airSin : 1;
    for (const rig of legRig.rigs) {
      const isRight = rig.side > 0;
      const foot = isRight ? c.footR : c.footL;
      const footRot = isRight ? c.footRotR : c.footRotL;
      const kneeOff = isRight ? c.kneeR : c.kneeL;
      const k = isRight && c.jump > 0.5 ? kickBoost : 1;

      rig.shoe.position.set(
        rig.shoe0.x + foot[0] * k,
        rig.shoe0.y + foot[1] * k + c.sit * Math.sin(t * 1.55) * 0.008 * live,
        rig.shoe0.z + foot[2] * k,
      );
      rig.shoe.rotation.set(footRot[0] * k, footRot[1], footRot[2] * k);

      // Cadera pegada a la parte inferior de la rosca (acompaña al sentarse)
      tmpHip.copy(rig.hip0);
      tmpHip.y -= c.sit * 0.42;
      tmpHip.x += rig.side * c.sit * 0.02;
      tmpHip.z += c.sit * 0.04;

      // Tobillo en el corazón interno del zapato para que el tubo nunca atraviese la suela ni salga atrás
      tmpAnkle.copy(rig.ankleOff).applyEuler(rig.shoe.rotation).add(rig.shoe.position);
      tmpKnee.copy(tmpHip).lerp(tmpAnkle, 0.45);
      tmpKnee.x += kneeOff[0] * k;
      tmpKnee.y += kneeOff[1] * k;
      tmpKnee.z += kneeOff[2] * k;

      const legCurve = new CatmullRomCurve3([tmpHip.clone(), tmpKnee.clone(), tmpAnkle.clone()], false, "centripetal");
      rig.leg.geometry.dispose();
      rig.leg.geometry = new TubeGeometry(legCurve, 20, LEG_RADIUS, 14, false);
    }

    // Rayos, puntos de descanso, estrella feliz, vapor de enojo y signo `?`
    const pulse = Math.sin(t * 5.2) * 0.5 + 0.5;
    rayList.forEach((ray, i) => {
      const k = Math.max(c.ray, 0) * (1 + c.pulse * pulse * live * 0.18 * (1 + i * 0.08) + breath * 1.8);
      ray.visible = k > 0.14;
      if (ray.visible) {
        ray.scale.set(rayBase[i].x * k, rayBase[i].y * k, rayBase[i].z * k);
        ray.position.y = rayBaseY[i] + Math.sin(t * 2.1 + i * 1.1) * 0.018 * live;
      }
    });
    dots.forEach((dot, i) => {
      const k = Math.max(c.dots, 0);
      dot.visible = k > 0.14;
      if (dot.visible) {
        const wave = Math.sin(t * 2.1 - i * 0.85);
        dot.scale.setScalar(Math.max(k, 0.001) * (1 + wave * 0.11 * live));
        dot.position.y = DOT_POSITIONS[i][1] + wave * 0.055 * live * k;
      }
    });

    happyStar.visible = c.star > 0.12;
    if (happyStar.visible) {
      const starPulse = 1 + Math.sin(t * 4.6) * 0.12 * live;
      happyStar.scale.setScalar(Math.max(c.star, 0.001) * starPulse);
      happyStar.position.y = starBaseY + Math.sin(t * 2.4) * 0.03 * live;
    }

    steam.puffs.forEach((puff, i) => {
      const k = Math.max(c.steam, 0);
      puff.visible = k > 0.12;
      if (puff.visible) {
        const puffWave = Math.sin(t * 5.6 + i * 1.35);
        const s = Math.max(k, 0.001) * (1 + puffWave * 0.10 * live);
        puff.scale.set(i === 1 ? -s : s, s, s);
        puff.position.y = steamBaseY[i] + (puffWave * 0.5 + 0.5) * 0.045 * live * k;
      }
    });

    question.group.visible = c.question > 0.12;
    question.hipLines.visible = c.question > 0.18;
    if (question.group.visible) {
      const qScale = Math.max(c.question, 0.001) * 1.12 * (1 + Math.sin(t * 3.1) * 0.05 * live);
      question.group.scale.setScalar(qScale);
      question.group.position.y = questionBaseY + Math.sin(t * 2.4) * 0.045 * live;
      question.group.rotation.z = -0.22 + Math.sin(t * 1.9) * 0.07 * live;
    }
    if (question.hipLines.visible) {
      const hlScale = Math.max(c.question, 0.001) * (1 + Math.sin(t * 5.4) * 0.10 * live);
      question.hipLines.scale.setScalar(hlScale);
    }

    const flick = c.flicker * live * (Math.sin(t * 11.5) * Math.sin(t * 4.7) * 0.16);
    glow.value = Math.max(0.25, c.glow + flick + c.pulse * pulse * live * 0.22 + breath * 1.5);
    anger.value = MathUtils.clamp(c.anger, 0, 1);
    bulbLight.intensity = baseLight * (c.light / 2.5) * (1 + flick);
    bulbLight.color.copy(bulbGoldColor).lerp(bulbRedColor, anger.value);
    wireGlow.color.copy(wireGoldGlow).lerp(wireRedGlow, anger.value);
    loopAuraMat.color.copy(auraGoldTint).lerp(auraRedTint, anger.value);
    discMat.color.copy(discGoldTint).lerp(discRedTint, anger.value);
    discGlow.color.copy(discGlowGold).lerp(discGlowRed, anger.value);
    for (const r of innerRingMats) r.mat.color.copy(r.gold).lerp(r.red, anger.value);

    // Cara: parpadeo natural con párpados 3D, mirada recortada en el ojo, cejas, sonrisa/ceño/boca D y lágrima
    const blinkCycle = c.sit > 0.5 ? 4.8 : 3.5;
    const phase = still ? blinkCycle : t % blinkCycle;
    const blinkDur = c.sit > 0.5 ? 0.22 : 0.14;
    const blink = phase < blinkDur ? Math.sin((Math.PI * phase) / blinkDur) : 0;
    const sleepyDroop = c.sit * live * (Math.sin(t * 1.55 - 0.4) * 0.035);
    const totalLid = MathUtils.clamp(c.lid + sleepyDroop + (1 - c.lid) * blink, 0, 1);

    const driftX = (Math.sin(t * 0.75) * 0.025 + c.thinkTap * Math.sin(t * 0.55) * 0.035 + c.fidget * Math.sin(t * 1.4) * 0.03) * live;
    const driftY = (Math.sin(t * 0.52 + 0.8) * 0.016 + c.thinkTap * Math.cos(t * 0.65) * 0.02) * live;

    eyeUniforms.forEach((u, i) => {
      u.uLook.value.set(c.lookX + driftX, c.lookY + driftY);
      u.uLid.value = totalLid;
      u.uLidTilt.value = c.lidTilt;
      u.uAnger.value = anger.value;
      lidArcs[i].visible = totalLid < 0.14;
    });

    const browY = [c.browLy, c.browRy];
    const browR = [c.browLr, c.browRr];
    const browBounce = c.jump * live * airSin * 0.025 + c.fidget * live * Math.sin(t * 2.2) * 0.008;
    brows.forEach((brow, i) => {
      const inward = i === 0 ? 0.085 : -0.085;
      brow.position.x = browBaseX[i] + inward * anger.value;
      brow.position.y = browBaseY[i] + browY[i] + browBounce + (i === 1 ? c.thinkTap * live * Math.sin(t * 1.3) * 0.012 : 0);
      brow.position.z = browBaseZ[i] + 0.065 * anger.value;
      brow.rotation.z = browBaseR[i] + browR[i];
      brow.scale.set(1 + 0.20 * anger.value, 1 + 0.22 * anger.value, 1 + 0.15 * anger.value);
    });

    const open = MathUtils.clamp(
      c.mouth + c.talk * live * Math.abs(Math.sin(t * 8.5) * (0.65 + 0.35 * Math.sin(t * 3.4))),
      0,
      1,
    );
    const isFrown = c.frown >= 0.45;
    smile.visible = !isFrown && open < 0.22;
    mouth.visible = !isFrown && open >= 0.22;
    frown.visible = isFrown;
    smile.scale.set(c.smileScale, c.smileScale, 1);
    smile.position.y = smileBaseY + c.smileY;
    smile.rotation.z = c.smileTilt;
    frown.scale.setScalar(Math.max(c.frown, 0.001));
    mouth.scale.set(0.96 + 0.14 * open, 0.38 + 0.72 * open, 1);

    tear.visible = c.tear > 0.12;
    if (tear.visible) {
      const tScale = Math.max(c.tear, 0.001);
      tear.scale.set(0.92 * tScale, 0.92 * tScale, 0.58 * tScale);
      tear.position.y = tearBaseY - (Math.sin(t * 2.2) * 0.5 + 0.5) * 0.025 * live * tScale;
    }
  };

  const animate = (dt: number, still: boolean) => {
    const moved = approach(dt);
    if (still) {
      if (!moved && !needsApply) return false;
      applyPose(0, true);
      needsApply = false;
      return true;
    }
    time += dt;
    applyPose(time, false);
    needsApply = true;
    return true;
  };
  applyPose(0, true);
  needsApply = false;

  const controls = animated && withControls ? new OrbitControls(camera, canvas) : null;
  if (controls) {
    controls.target.set(0.175, -0.39, 0);
    controls.enableDamping = true;
    controls.enablePan = false;
    controls.minDistance = 7;
    controls.maxDistance = 18;
    controls.maxPolarAngle = Math.PI * 0.62;
    controls.minPolarAngle = Math.PI * 0.3;
    controls.addEventListener("change", () => {
      dirty = true;
    });
    controls.update();
  }

  let last = performance.now();
  renderer.setAnimationLoop(() => {
    const now = performance.now();
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    if (!visible) return;
    if (animated) {
      const still = isPaused() || reduced.matches;
      if (animate(dt, still)) dirty = true;
      controls?.update();
    }
    if (dirty) {
      if (!compact) renderBloom();
      finalComposer.render();
      dirty = false;
    }
  });

  host.dataset.mascotReady = "true";
  return {
    setEstado(estado) {
      if (!animated) return;
      target = POSES[estado];
      needsApply = true;
      dirty = true;
    },
    dispose() {
      disposed = true;
      renderer.setAnimationLoop(null);
      controls?.dispose();
      resizeObserver.disconnect();
      window.removeEventListener("resize", resize);
      io.disconnect();
      const materials = new Set<Material>([
        darkMaterial,
        glassMaskMaterial,
        glassAuraGlow,
        rayGlow,
        steamGlow,
        questionGlow,
        wireGlow,
        discGlow,
      ]);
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
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
