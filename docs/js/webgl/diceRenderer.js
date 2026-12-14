import { resolveEffectiveFace } from '../engine/combat.js';
import { createStartingDice } from '../engine/constants.js';
                                                                   
import { drawFaceCanvas, getFaceSignature } from './faceTexture.js';
import {
  FRONT_FACING_QUATERNIONS,
  TOP_UP_QUATERNIONS,
  intersectRayDie,
  mat4FromQuatTransScale,
  mat4Invert,
  mat4LookAt,
  mat4Mul,
  mat4Perspective,
  norm3,
  quatAngle,
  quatFromAxisAngle,
  quatFromEuler,
  quatIdentity,
  quatMul,
  quatNormalize,
  quatSlerp,
  sub3,
  unprojectRay,
            
            
            
} from './math3d.js';

const VERT_SRC = `
attribute vec3 aPos;
attribute vec3 aNorm;
attribute vec2 aUv;

uniform mat4 uProjView;
uniform mat4 uModel;

varying vec3 vNorm;
varying vec2 vUv;
varying vec3 vWorldPos;

void main() {
  vec4 world = uModel * vec4(aPos, 1.0);
  vWorldPos = world.xyz;
  vNorm = normalize(mat3(uModel) * aNorm);
  vUv = aUv;
  gl_Position = uProjView * world;
}
`;

const FRAG_SRC = `
precision mediump float;

uniform sampler2D uTex;
uniform vec3 uKeyDir;
uniform vec3 uRimDir;
uniform vec3 uCamPos;
uniform float uAlpha;
uniform vec3 uTint;
uniform float uUseTex;

varying vec3 vNorm;
varying vec2 vUv;
varying vec3 vWorldPos;

void main() {
  vec4 texColor = uUseTex > 0.5 ? texture2D(uTex, vUv) : vec4(1.0);
  vec3 albedo = texColor.rgb * uTint;

  vec3 N = normalize(vNorm);
  vec3 L1 = normalize(uKeyDir);
  vec3 L2 = normalize(uRimDir);
  vec3 V = normalize(uCamPos - vWorldPos);

  float diff1 = max(dot(N, L1), 0.0);
  float diff2 = max(dot(N, L2), 0.0);

  vec3 H = normalize(L1 + V);
  float spec = pow(max(dot(N, H), 0.0), 36.0) * 0.28;

  vec3 lighting = vec3(0.42, 0.38, 0.34)
    + vec3(0.74, 0.69, 0.60) * diff1
    + vec3(0.18, 0.24, 0.34) * diff2;

  vec3 color = albedo * lighting + vec3(1.0, 0.94, 0.82) * spec;
  gl_FragColor = vec4(color, texColor.a * uAlpha);
}
`;

                          
               
              
           
 

const FACE_BASES                            = [
  { normal: [0, 1, 0], right: [1, 0, 0], up: [0, 0, -1] },  // 0: +Y
  { normal: [0, 0, 1], right: [1, 0, 0], up: [0, 1, 0] },   // 1: +Z
  { normal: [1, 0, 0], right: [0, 0, -1], up: [0, 1, 0] },  // 2: +X
  { normal: [-1, 0, 0], right: [0, 0, 1], up: [0, 1, 0] },  // 3: -X
  { normal: [0, 0, -1], right: [-1, 0, 0], up: [0, 1, 0] }, // 4: -Z
  { normal: [0, -1, 0], right: [1, 0, 0], up: [0, 0, 1] },  // 5: -Y
];

                           
                   
                   
                     
 

                       
                   
                   
                     
 

                    
                            
                        
               
                
              
                                  
                               
                             
                                
                                
                                
                               
                              
                                
                                
                        
                          
                                      
                         
 

function compileShader(gl                       , type        , src        )              {
  const s = gl.createShader(type) ;
  gl.shaderSource(s, src);
  gl.compileShader(s);
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(s);
    gl.deleteShader(s);
    throw new Error(`Shader compile error: ${info}`);
  }
  return s;
}

function buildRoundedCubeFace(
  gl                       ,
  def                ,
  size        ,
  subdiv        ,
  radius        ,
)                  {
  const half = size * 0.5;
  const innerHalf = half - radius;
  const verts           = [];
  const indices           = [];

  for (let iy = 0; iy <= subdiv; iy += 1) {
    const v = iy / subdiv;
    const sv = (v - 0.5) * size;
    for (let ix = 0; ix <= subdiv; ix += 1) {
      const u = ix / subdiv;
      const su = (u - 0.5) * size;

      const rawX = def.normal[0] * half + def.right[0] * su + def.up[0] * sv;
      const rawY = def.normal[1] * half + def.right[1] * su + def.up[1] * sv;
      const rawZ = def.normal[2] * half + def.right[2] * su + def.up[2] * sv;

      const cx = Math.max(-innerHalf, Math.min(innerHalf, rawX));
      const cy = Math.max(-innerHalf, Math.min(innerHalf, rawY));
      const cz = Math.max(-innerHalf, Math.min(innerHalf, rawZ));

      const dx = rawX - cx;
      const dy = rawY - cy;
      const dz = rawZ - cz;
      const dLen = Math.hypot(dx, dy, dz);

      let px = rawX;
      let py = rawY;
      let pz = rawZ;
      let nx = def.normal[0];
      let ny = def.normal[1];
      let nz = def.normal[2];

      if (dLen > 1e-5) {
        const inv = 1 / dLen;
        const dirX = dx * inv;
        const dirY = dy * inv;
        const dirZ = dz * inv;
        px = cx + dirX * radius;
        py = cy + dirY * radius;
        pz = cz + dirZ * radius;
        [nx, ny, nz] = norm3([
          def.normal[0] * 0.45 + dirX * 0.55,
          def.normal[1] * 0.45 + dirY * 0.55,
          def.normal[2] * 0.45 + dirZ * 0.55,
        ]);
      }

      verts.push(px, py, pz, nx, ny, nz, u, v);
    }
  }

  const stride = subdiv + 1;
  for (let iy = 0; iy < subdiv; iy += 1) {
    for (let ix = 0; ix < subdiv; ix += 1) {
      const a = iy * stride + ix;
      const b = a + 1;
      const c = a + stride;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const vbo = gl.createBuffer() ;
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);

  const ibo = gl.createBuffer() ;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);

  return { vbo, ibo, indexCount: indices.length };
}

function buildRingMesh(gl                       , innerR        , outerR        , segs = 32)              {
  const verts           = [];
  const indices           = [];
  for (let i = 0; i <= segs; i += 1) {
    const a = (i / segs) * Math.PI * 2;
    const ca = Math.cos(a);
    const sa = Math.sin(a);
    verts.push(ca * innerR, 0, sa * innerR, 0, 1, 0, 0.5, 0.5);
    verts.push(ca * outerR, 0, sa * outerR, 0, 1, 0, 0.5, 0.5);
  }
  for (let i = 0; i < segs; i += 1) {
    const k = i * 2;
    indices.push(k, k + 1, k + 3, k, k + 3, k + 2);
  }
  const vbo = gl.createBuffer() ;
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array(verts), gl.STATIC_DRAW);
  const ibo = gl.createBuffer() ;
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, new Uint16Array(indices), gl.STATIC_DRAW);
  return { vbo, ibo, indexCount: indices.length };
}

function initGL(canvas                   )                  {
  let gl                               = null;
  try {
    gl = (canvas.getContext('webgl2', { alpha: true, antialias: true }) ||
      canvas.getContext('webgl', { alpha: true, antialias: true }))                                ;
  } catch {
    return null;
  }
  if (!gl) return null;

  const vs = compileShader(gl, gl.VERTEX_SHADER, VERT_SRC);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, FRAG_SRC);
  const program = gl.createProgram() ;
  gl.attachShader(program, vs);
  gl.attachShader(program, fs);
  gl.linkProgram(program);
  gl.deleteShader(vs);
  gl.deleteShader(fs);

  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return null;
  }

  gl.enable(gl.DEPTH_TEST);
  gl.enable(gl.CULL_FACE);
  gl.enable(gl.BLEND);
  gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
  gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);

  const faceMeshes = FACE_BASES.map((def) => buildRoundedCubeFace(gl , def, 1.12, 6, 0.14));
  const ringMesh = buildRingMesh(gl, 0.67, 0.83, 32);
  const shadowMesh = buildRingMesh(gl, 0.0, 0.72, 24);

  const whiteTex = gl.createTexture() ;
  gl.bindTexture(gl.TEXTURE_2D, whiteTex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([255, 255, 255, 255]));

  return {
    gl,
    program,
    aPos: gl.getAttribLocation(program, 'aPos'),
    aNorm: gl.getAttribLocation(program, 'aNorm'),
    aUv: gl.getAttribLocation(program, 'aUv'),
    uProjView: gl.getUniformLocation(program, 'uProjView') ,
    uModel: gl.getUniformLocation(program, 'uModel') ,
    uTex: gl.getUniformLocation(program, 'uTex') ,
    uKeyDir: gl.getUniformLocation(program, 'uKeyDir') ,
    uRimDir: gl.getUniformLocation(program, 'uRimDir') ,
    uCamPos: gl.getUniformLocation(program, 'uCamPos') ,
    uAlpha: gl.getUniformLocation(program, 'uAlpha') ,
    uTint: gl.getUniformLocation(program, 'uTint') ,
    uUseTex: gl.getUniformLocation(program, 'uUseTex') ,
    faceMeshes,
    ringMesh,
    shadowMesh,
    texCache: new Map(),
    whiteTex,
  };
}

function getOrUploadFaceTexture(bundle          , face         , isVirtual         )               {
  const sig = getFaceSignature(face, isVirtual);
  const existing = bundle.texCache.get(sig);
  if (existing) return existing;

  const { gl } = bundle;
  const imgCanvas = drawFaceCanvas(face, isVirtual, 256);
  const tex = gl.createTexture() ;
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.NEAREST);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.NEAREST);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, imgCanvas);

  bundle.texCache.set(sig, tex);
  return tex;
}

function bindMeshAttributes(bundle          , vbo             , ibo             ) {
  const { gl, aPos, aNorm, aUv } = bundle;
  const stride = 8 * 4;
  gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
  gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
  gl.enableVertexAttribArray(aPos);
  gl.vertexAttribPointer(aPos, 3, gl.FLOAT, false, stride, 0);
  gl.enableVertexAttribArray(aNorm);
  gl.vertexAttribPointer(aNorm, 3, gl.FLOAT, false, stride, 3 * 4);
  gl.enableVertexAttribArray(aUv);
  gl.vertexAttribPointer(aUv, 2, gl.FLOAT, false, stride, 6 * 4);
}

function drawDieWithBundle(
  bundle          ,
  faces           ,
  isVirtual         ,
  model      ,
  alpha = 1,
  tint       = [1, 1, 1],
) {
  const { gl } = bundle;
  gl.uniformMatrix4fv(bundle.uModel, false, model);
  gl.uniform1f(bundle.uAlpha, alpha);
  gl.uniform3f(bundle.uTint, tint[0], tint[1], tint[2]);
  gl.uniform1f(bundle.uUseTex, 1.0);

  for (let f = 0; f < 6; f += 1) {
    const tex = getOrUploadFaceTexture(bundle, faces[f], isVirtual);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    gl.uniform1i(bundle.uTex, 0);
    const mesh = bundle.faceMeshes[f];
    bindMeshAttributes(bundle, mesh.vbo, mesh.ibo);
    gl.drawElements(gl.TRIANGLES, mesh.indexCount, gl.UNSIGNED_SHORT, 0);
  }
}

function disposeGLBundle(bundle          ) {
  const { gl } = bundle;
  for (const m of bundle.faceMeshes) {
    gl.deleteBuffer(m.vbo);
    gl.deleteBuffer(m.ibo);
  }
  gl.deleteBuffer(bundle.ringMesh.vbo);
  gl.deleteBuffer(bundle.ringMesh.ibo);
  gl.deleteBuffer(bundle.shadowMesh.vbo);
  gl.deleteBuffer(bundle.shadowMesh.ibo);
  for (const tex of bundle.texCache.values()) {
    gl.deleteTexture(tex);
  }
  gl.deleteTexture(bundle.whiteTex);
  gl.deleteProgram(bundle.program);
}

function setupSizedCanvas(container             )                    {
  const canvas = document.createElement('canvas');
  canvas.style.width = '100%';
  canvas.style.height = '100%';
  canvas.style.display = 'block';
  container.innerHTML = '';
  container.appendChild(canvas);
  return canvas;
}

// =========================================================================
// 1. TITLE SHOWCASE 3D DIE CONTROLLER
// =========================================================================
export class ShowcaseDie3DController {
          container             ;
          canvas                   ;
          bundle                 ;
          ro                ;
          rafId = 0;
          die = createStartingDice()[0];
          destroyed = false;

  constructor(container             ) {
    this.container = container;
    this.canvas = setupSizedCanvas(container);
    this.bundle = initGL(this.canvas);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    window.addEventListener('resize', this.onWindowResize);
    window.addEventListener('orientationchange', this.onWindowResize);
    this.resize();
    this.loop(performance.now());
  }

          onWindowResize = () => this.resize();

          resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(this.container.clientWidth));
    const h = Math.max(1, Math.round(this.container.clientHeight));
    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
    }
    if (this.bundle) {
      this.bundle.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
  }

          loop = (now        ) => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const cw = Math.max(1, Math.round(this.container.clientWidth));
    const ch = Math.max(1, Math.round(this.container.clientHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.canvas.width !== Math.round(cw * dpr) || this.canvas.height !== Math.round(ch * dpr)) {
      this.resize();
    }

    if (this.bundle) {
      const { gl } = this.bundle;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.bundle.program);

      const aspect = Math.max(0.25, this.canvas.width / Math.max(1, this.canvas.height));
      const proj = mat4Perspective((34 * Math.PI) / 180, aspect, 0.1, 20);
      const camPos       = [0, 1.3, 3.6];
      const view = mat4LookAt(camPos, [0, 0, 0], [0, 1, 0]);
      const pv = mat4Mul(proj, view);

      gl.uniformMatrix4fv(this.bundle.uProjView, false, pv);
      gl.uniform3f(this.bundle.uKeyDir, 3, 5, 4);
      gl.uniform3f(this.bundle.uRimDir, -4, 2, -3);
      gl.uniform3f(this.bundle.uCamPos, camPos[0], camPos[1], camPos[2]);

      const t = now * 0.001;
      const q = quatFromEuler(Math.sin(t) * 0.28 + 0.35, t * 0.65, 0);
      const model = mat4FromQuatTransScale(q, [0, 0, 0], 1.2);
      drawDieWithBundle(this.bundle, this.die.faces, false, model, 1);
    } else {
      const ctx = this.canvas.getContext('2d');
      if (ctx) {
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.clearRect(0, 0, w, h);
        const faceImg = drawFaceCanvas(this.die.faces[Math.floor((now * 0.0007) % 6)], false, 160);
        const s = Math.min(w, h) * 0.56;
        ctx.drawImage(faceImg, (w - s) / 2, (h - s) / 2, s, s);
      }
    }
  };

         destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.ro.disconnect();
    window.removeEventListener('resize', this.onWindowResize);
    window.removeEventListener('orientationchange', this.onWindowResize);
    if (this.bundle) disposeGLBundle(this.bundle);
    this.bundle = null;
  }
}

// =========================================================================
// 2. COMBAT 3D DICE TRAY CONTROLLER
// =========================================================================
                     
                   
                
               
               
                  
                
                  
                   
                
                       
                      
                    
                  
 

export class CombatDice3DController {
          container             ;
          canvas                   ;
          bundle                 ;
          ro                ;
          rafId = 0;
          destroyed = false;

          dice        = [];
          rolls                  = [];
          selected              = new Set();
          chargedNextHand = false;
          rigs              = [];
          lastPrevTime = performance.now();

          camPos       = [0, 6.2, 5.1];
          viewProj       = new Float32Array(16);

          onToggleDie                            ;
          onHoldStart                            ;
          onHoldEnd            ;
          downX = 0;
          downY = 0;
          activePointerId                = null;
          downDieIndex = -1;
          holdTimer                = null;
          holdTriggered = false;

  constructor(
    container             ,
    onToggleDie                            ,
    onHoldStart                            ,
    onHoldEnd            ,
  ) {
    this.container = container;
    this.onToggleDie = onToggleDie;
    this.onHoldStart = onHoldStart;
    this.onHoldEnd = onHoldEnd;
    this.canvas = setupSizedCanvas(container);
    this.canvas.style.touchAction = 'none';
    this.canvas.setAttribute('data-testid', 'combat-dice-canvas');
    this.bundle = initGL(this.canvas);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    window.addEventListener('resize', this.onWindowResize);
    window.addEventListener('orientationchange', this.onWindowResize);
    this.resize();

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);
    window.addEventListener('pointercancel', this.handlePointerCancel);
    this.canvas.addEventListener('contextmenu', this.handleContextMenu);

    this.loop(performance.now());
  }

          onWindowResize = () => this.resize();

          resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(this.container.clientWidth));
    const h = Math.max(1, Math.round(this.container.clientHeight));
    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
    }
    if (this.bundle) {
      this.bundle.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
  }

         getDiceScreenPositions(relativeToEl             )                                               {
    const cRect = this.canvas.getBoundingClientRect();
    const rRect = relativeToEl.getBoundingClientRect();
    if (cRect.width <= 0 || cRect.height <= 0) return [];

    if (this.bundle) {
      const m = this.viewProj;
      const out                                               = [];
      for (const rig of this.rigs) {
        const wx = rig.curX;
        const wy = rig.curY + 0.12;
        const wz = 0;
        const cx = m[0] * wx + m[4] * wy + m[8] * wz + m[12];
        const cy = m[1] * wx + m[5] * wy + m[9] * wz + m[13];
        const cw = m[3] * wx + m[7] * wy + m[11] * wz + m[15];
        if (Math.abs(cw) < 1e-4) continue;
        const ndcX = cx / cw;
        const ndcY = cy / cw;
        const sx = cRect.left - rRect.left + ((ndcX + 1) * 0.5) * cRect.width;
        const sy = cRect.top - rRect.top + ((1 - ndcY) * 0.5) * cRect.height;
        out.push({ dieIndex: rig.dieIndex, x: sx, y: sy });
      }
      return out;
    }

    const n = Math.max(1, this.dice.length);
    const slotW = cRect.width / n;
    return this.dice.map((_, i) => ({
      dieIndex: i,
      x: cRect.left - rRect.left + slotW * (i + 0.5),
      y: cRect.top - rRect.top + cRect.height * 0.5,
    }));
  }

         update(
    dice       ,
    rolls                 ,
    selectedIndices          ,
    _rollVersion        ,
    chargedNextHand = false,
  ) {
    this.dice = dice;
    this.rolls = rolls;
    this.selected = new Set(selectedIndices);
    this.chargedNextHand = chargedNextHand;

    const count = dice.length;
    const spacing = count >= 7 ? 1.66 : 1.88;

    if (this.rigs.length !== count) {
      this.rigs = dice.map((_, i) => {
        const prev = this.rigs[i];
        const targetX = (i - (count - 1) / 2) * spacing;
        if (prev) {
          return { ...prev, dieIndex: i, baseX: targetX };
        }
        return {
          dieIndex: i,
          baseX: targetX,
          curX: targetX,
          curY: 0,
          targetY: 0,
          curQuat: quatIdentity(),
          startQuat: quatIdentity(),
          targetQuat: quatIdentity(),
          animT: 1,
          isAnimating: false,
          lastFaceIdx: -1,
          lastNonce: -1,
          lastSig: '',
        };
      });
    }

    for (let i = 0; i < count; i += 1) {
      const rig = this.rigs[i];
      const die = dice[i];
      const roll = rolls.find((r) => r.dieIndex === i) ?? {
        dieIndex: i,
        rolledFaceIndex: 0,
        rollNonce: 1,
      };
      const rollNonce = roll.rollNonce ?? 1;
      rig.baseX = (i - (count - 1) / 2) * spacing;
      rig.targetY = this.selected.has(i) ? 0.44 : 0;

      const sigParts           = [];
      for (let f = 0; f < 6; f += 1) {
        const eff = f === roll.rolledFaceIndex ? resolveEffectiveFace(roll, die) : die.faces[f];
        sigParts.push(`${eff.ranks.join(',')}:${eff.suits.join(',')}`);
      }
      const nextSig = sigParts.join('|');

      const baseTop = TOP_UP_QUATERNIONS[roll.rolledFaceIndex] ?? TOP_UP_QUATERNIONS[0];
      const subtleYaw = (((i * 37 + roll.rolledFaceIndex * 19) % 11) - 5) * 0.028;
      const yawQ = quatFromAxisAngle([0, 1, 0], subtleYaw);
      const finalTarget = quatNormalize(quatMul(yawQ, baseTop));

      const isInitial = rig.lastFaceIdx === -1;
      const nonceChanged = rig.lastNonce !== rollNonce;
      if (isInitial || nonceChanged || rig.lastSig !== nextSig || rig.lastFaceIdx !== roll.rolledFaceIndex) {
        if (isInitial || nonceChanged) {
          const spinQ = quatFromEuler(
            Math.PI * (1.2 + (i % 3) * 0.5),
            Math.PI * (0.8 + (i % 2) * 0.6),
            Math.PI * 0.9,
          );
          rig.startQuat = quatNormalize(quatMul(rig.curQuat, spinQ));
          rig.targetQuat = finalTarget;
          rig.animT = 0;
          rig.isAnimating = true;
        } else {
          rig.curQuat = finalTarget;
          rig.targetQuat = finalTarget;
        }
        rig.lastFaceIdx = roll.rolledFaceIndex;
        rig.lastNonce = rollNonce;
        rig.lastSig = nextSig;
      }
    }
  }

          pickDieAtClient(clientX        , clientY        )         {
    const rect = this.canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return -1;
    if (clientX < rect.left || clientX > rect.right || clientY < rect.top || clientY > rect.bottom) {
      return -1;
    }
    const ndcX = ((clientX - rect.left) / rect.width) * 2 - 1;
    const ndcY = -((clientY - rect.top) / rect.height) * 2 + 1;

    if (this.bundle) {
      const inv = mat4Invert(this.viewProj);
      if (!inv) return -1;
      const ray = unprojectRay(ndcX, ndcY, inv);
      let bestT = Infinity;
      let bestDie = -1;

      for (const rig of this.rigs) {
        const hit = intersectRayDie(ray.origin, ray.dir, [rig.curX, rig.curY, 0], rig.curQuat, 0.7);
        if (hit && hit.t < bestT) {
          bestT = hit.t;
          bestDie = rig.dieIndex;
        }
      }
      if (bestDie >= 0) return bestDie;

      // Forgiving proximity fallback on dice plane for smaller 3D cubes
      const spacing = this.dice.length >= 7 ? 1.66 : 1.88;
      if (Math.abs(ray.dir[1]) > 1e-4) {
        const tPlane = (0.12 - ray.origin[1]) / ray.dir[1];
        if (tPlane > 0) {
          const hitX = ray.origin[0] + ray.dir[0] * tPlane;
          const hitZ = ray.origin[2] + ray.dir[2] * tPlane;
          if (Math.abs(hitZ) <= 0.85) {
            let closestDist = spacing * 0.42;
            let closestIdx = -1;
            for (const rig of this.rigs) {
              const dx = Math.abs(hitX - rig.curX);
              if (dx <= closestDist) {
                closestDist = dx;
                closestIdx = rig.dieIndex;
              }
            }
            return closestIdx;
          }
        }
      }
      return -1;
    }

    if (this.dice.length > 0) {
      const relX = (clientX - rect.left) / rect.width;
      return Math.min(this.dice.length - 1, Math.max(0, Math.floor(relX * this.dice.length)));
    }
    return -1;
  }

          clearHoldTimer() {
    if (this.holdTimer !== null) {
      window.clearTimeout(this.holdTimer);
      this.holdTimer = null;
    }
  }

          handleContextMenu = (e            ) => {
    e.preventDefault();
  };

          handlePointerDown = (e              ) => {
    if (e.button === 2) {
      e.preventDefault();
      return;
    }
    this.clearHoldTimer();
    this.activePointerId = e.pointerId;
    this.downX = e.clientX;
    this.downY = e.clientY;
    this.holdTriggered = false;
    this.downDieIndex = this.pickDieAtClient(e.clientX, e.clientY);

    if (this.downDieIndex >= 0) {
      const heldIdx = this.downDieIndex;
      this.holdTimer = window.setTimeout(() => {
        this.holdTimer = null;
        if (this.destroyed || this.activePointerId === null) return;
        this.holdTriggered = true;
        this.onHoldStart(heldIdx);
      }, 280);
    }
  };

          handlePointerMove = (e              ) => {
    if (this.activePointerId !== e.pointerId) return;
    if (!this.holdTriggered && Math.hypot(e.clientX - this.downX, e.clientY - this.downY) > 12) {
      this.clearHoldTimer();
    }
  };

          handlePointerUp = (e              ) => {
    if (this.activePointerId !== e.pointerId) return;
    this.clearHoldTimer();
    const wasHold = this.holdTriggered;
    const dist = Math.hypot(e.clientX - this.downX, e.clientY - this.downY);
    const dieIdx = this.downDieIndex;
    this.activePointerId = null;
    this.downDieIndex = -1;
    this.holdTriggered = false;

    if (wasHold) {
      this.onHoldEnd();
      return;
    }
    if (e.button === 2 || dist > 14) return;
    const hitUp = this.pickDieAtClient(e.clientX, e.clientY);
    const picked = hitUp >= 0 ? hitUp : dieIdx;
    if (picked >= 0) {
      this.onToggleDie(picked);
    }
  };

          handlePointerCancel = (e              ) => {
    if (this.activePointerId !== e.pointerId) return;
    this.clearHoldTimer();
    const wasHold = this.holdTriggered;
    this.activePointerId = null;
    this.downDieIndex = -1;
    this.holdTriggered = false;
    if (wasHold) {
      this.onHoldEnd();
    }
  };

          loop = (now        ) => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const cw = Math.max(1, Math.round(this.container.clientWidth));
    const ch = Math.max(1, Math.round(this.container.clientHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.canvas.width !== Math.round(cw * dpr) || this.canvas.height !== Math.round(ch * dpr)) {
      this.resize();
    }

    const dt = Math.min(0.05, (now - this.lastPrevTime) / 1000);
    this.lastPrevTime = now;

    for (const rig of this.rigs) {
      if (rig.isAnimating) {
        rig.animT = Math.min(1, rig.animT + dt * 2.05);
        const t = rig.animT;
        const ease = 1 - Math.pow(1 - t, 3);
        rig.curQuat = quatSlerp(rig.startQuat, rig.targetQuat, ease);
        const arcY =
          t < 0.72
            ? Math.sin((t / 0.72) * Math.PI) * 1.18
            : Math.sin(((t - 0.72) / 0.28) * Math.PI) * 0.28;
        rig.curY += (rig.targetY + arcY - rig.curY) * 0.36;
        if (t >= 1) {
          rig.isAnimating = false;
          rig.curQuat = rig.targetQuat;
        }
      } else {
        rig.curY += (rig.targetY - rig.curY) * 0.22;
      }
      rig.curX += (rig.baseX - rig.curX) * 0.22;
    }

    if (this.bundle) {
      const { gl } = this.bundle;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.bundle.program);

      const aspect = Math.max(0.25, this.canvas.width / Math.max(1, this.canvas.height));
      const vFov = (26 * Math.PI) / 180;
      const count = Math.max(1, this.dice.length);
      const spacing = count >= 7 ? 1.66 : 1.88;
      const halfSpanX = ((count - 1) * spacing) / 2 + 1.08;
      const halfSpanY = 1.28;
      const distForHeight = halfSpanY / Math.tan(vFov / 2);
      const distForWidth = halfSpanX / (Math.tan(vFov / 2) * aspect);
      const camDist = Math.max(distForHeight, distForWidth) * 1.24;
      this.camPos = [0, camDist * 0.82, camDist * 0.56];

      const proj = mat4Perspective(vFov, aspect, 0.1, 40);
      const view = mat4LookAt(this.camPos, [0, 0.04, 0], [0, 1, 0]);
      this.viewProj = mat4Mul(proj, view);

      gl.uniformMatrix4fv(this.bundle.uProjView, false, this.viewProj);
      gl.uniform3f(this.bundle.uKeyDir, 2.8, 8.5, 4.2);
      gl.uniform3f(this.bundle.uRimDir, -4, 4, -3);
      gl.uniform3f(this.bundle.uCamPos, this.camPos[0], this.camPos[1], this.camPos[2]);

      // Ground shadows & luminous Hold/Charge rings
      gl.activeTexture(gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.bundle.whiteTex);
      gl.uniform1i(this.bundle.uTex, 0);
      gl.uniform1f(this.bundle.uUseTex, 0.0);

      for (const rig of this.rigs) {
        const die = this.dice[rig.dieIndex];
        if (!die) continue;

        // Height-responsive shadow disc
        const shScale = Math.max(0.66, 1.0 - Math.max(0, rig.curY) * 0.24);
        const shModel = mat4FromQuatTransScale(quatIdentity(), [rig.curX, -0.6, 0], shScale);
        gl.uniformMatrix4fv(this.bundle.uModel, false, shModel);
        gl.uniform1f(this.bundle.uAlpha, Math.max(0.16, 0.36 * shScale));
        gl.uniform3f(this.bundle.uTint, 0.04, 0.02, 0.01);
        bindMeshAttributes(this.bundle, this.bundle.shadowMesh.vbo, this.bundle.shadowMesh.ibo);
        gl.drawElements(gl.TRIANGLES, this.bundle.shadowMesh.indexCount, gl.UNSIGNED_SHORT, 0);

        const isSel = this.selected.has(rig.dieIndex);
        if (isSel || die.isVirtual) {
          const pulse = Math.sin(now * 0.007 + rig.dieIndex * 0.8);
          const ringScale = isSel ? 1.02 + pulse * 0.055 : 0.98;
          const ringModel = mat4FromQuatTransScale(quatIdentity(), [rig.curX, -0.58, 0], ringScale);
          gl.uniformMatrix4fv(this.bundle.uModel, false, ringModel);
          gl.uniform1f(this.bundle.uAlpha, isSel ? 0.82 + pulse * 0.14 : 0.34);
          if (die.isVirtual && !isSel) {
            gl.uniform3f(this.bundle.uTint, 0.43, 0.91, 1.0);
          } else if (this.chargedNextHand && isSel) {
            gl.uniform3f(this.bundle.uTint, 0.99, 0.94, 0.56);
          } else {
            gl.uniform3f(this.bundle.uTint, 0.98, 0.8, 0.32);
          }
          bindMeshAttributes(this.bundle, this.bundle.ringMesh.vbo, this.bundle.ringMesh.ibo);
          gl.drawElements(gl.TRIANGLES, this.bundle.ringMesh.indexCount, gl.UNSIGNED_SHORT, 0);

          if (isSel) {
            const outerModel = mat4FromQuatTransScale(
              quatIdentity(),
              [rig.curX, -0.585, 0],
              1.18 + pulse * 0.07,
            );
            gl.uniformMatrix4fv(this.bundle.uModel, false, outerModel);
            gl.uniform1f(this.bundle.uAlpha, this.chargedNextHand ? 0.54 : 0.38);
            if (this.chargedNextHand) {
              gl.uniform3f(this.bundle.uTint, 0.42, 0.92, 1.0);
            } else {
              gl.uniform3f(this.bundle.uTint, 1.0, 0.86, 0.44);
            }
            gl.drawElements(gl.TRIANGLES, this.bundle.ringMesh.indexCount, gl.UNSIGNED_SHORT, 0);
          }
        }
      }

      // Draw each die
      for (const rig of this.rigs) {
        const die = this.dice[rig.dieIndex];
        if (!die) continue;
        const roll = this.rolls.find((r) => r.dieIndex === rig.dieIndex) ?? {
          dieIndex: rig.dieIndex,
          rolledFaceIndex: 0,
          rollNonce: 1,
        };
        const effFaces            = die.faces.map((f, idx) =>
          idx === roll.rolledFaceIndex ? resolveEffectiveFace(roll, die) : f,
        );
        const isSel = this.selected.has(rig.dieIndex);
        const dieTint       = isSel
          ? this.chargedNextHand
            ? [1.1, 1.07, 0.95]
            : [1.06, 1.04, 0.98]
          : [1, 1, 1];
        const model = mat4FromQuatTransScale(rig.curQuat, [rig.curX, rig.curY, 0], 1);
        drawDieWithBundle(this.bundle, effFaces, Boolean(die.isVirtual), model, die.isVirtual ? 0.88 : 1.0, dieTint);
      }
    } else {
      // 2D fallback renderer if WebGL unavailable
      const ctx = this.canvas.getContext('2d');
      if (ctx) {
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.clearRect(0, 0, w, h);
        const n = Math.max(1, this.dice.length);
        const slotW = w / n;
        const size = Math.min(slotW * 0.78, h * 0.65);
        for (let i = 0; i < this.dice.length; i += 1) {
          const die = this.dice[i];
          const roll = this.rolls.find((r) => r.dieIndex === i) ?? {
            dieIndex: i,
            rolledFaceIndex: 0,
            rollNonce: 1,
          };
          const eff = resolveEffectiveFace(roll, die);
          const faceImg = drawFaceCanvas(eff, Boolean(die.isVirtual), 160);
          const x = slotW * i + (slotW - size) / 2;
          const y = (h - size) / 2 - (this.selected.has(i) ? size * 0.14 : 0);
          if (this.selected.has(i)) {
            ctx.strokeStyle = this.chargedNextHand ? '#38bdf8' : '#f5c55a';
            ctx.lineWidth = 6;
            ctx.strokeRect(x - 4, y - 4, size + 8, size + 8);
          }
          ctx.drawImage(faceImg, x, y, size, size);
        }
      }
    }
  };

         destroy() {
    this.destroyed = true;
    this.clearHoldTimer();
    cancelAnimationFrame(this.rafId);
    this.ro.disconnect();
    window.removeEventListener('resize', this.onWindowResize);
    window.removeEventListener('orientationchange', this.onWindowResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    window.removeEventListener('pointercancel', this.handlePointerCancel);
    this.canvas.removeEventListener('contextmenu', this.handleContextMenu);
    if (this.bundle) disposeGLBundle(this.bundle);
    this.bundle = null;
  }
}

// =========================================================================
// 3. 3D CUSTOMIZER DIE CONTROLLER (360-DEGREE ORBIT + RAYCAST FACE PICK)
// =========================================================================
export class CustomizerDie3DController {
          container             ;
          canvas                   ;
          bundle                 ;
          ro                ;
          rafId = 0;
          destroyed = false;

          die      = createStartingDice()[0];
          selectedFaceIndex = 0;
          lastPulseVersion = 0;
          pulseTimer = 0;

          curQuat       = FRONT_FACING_QUATERNIONS[0];
          targetQuat              = null;
          velX = 0;
          velY = 0;
          isDragging = false;
          downX = 0;
          downY = 0;
          lastX = 0;
          lastY = 0;
          movedDist = 0;
          lastPrevTime = performance.now();

          camPos       = [0, 0.35, 3.7];
          viewProj       = new Float32Array(16);
          onSelectFace                             ;

  constructor(container             , onSelectFace                             ) {
    this.container = container;
    this.onSelectFace = onSelectFace;
    this.canvas = setupSizedCanvas(container);
    this.canvas.style.touchAction = 'none';
    this.canvas.style.cursor = 'grab';
    this.canvas.setAttribute('data-testid', 'customizer-3d-canvas');
    this.bundle = initGL(this.canvas);

    this.ro = new ResizeObserver(() => this.resize());
    this.ro.observe(container);
    window.addEventListener('resize', this.onWindowResize);
    window.addEventListener('orientationchange', this.onWindowResize);
    this.resize();

    this.canvas.addEventListener('pointerdown', this.handlePointerDown);
    window.addEventListener('pointermove', this.handlePointerMove);
    window.addEventListener('pointerup', this.handlePointerUp);

    this.loop(performance.now());
  }

          onWindowResize = () => this.resize();

          resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    const w = Math.max(1, Math.round(this.container.clientWidth));
    const h = Math.max(1, Math.round(this.container.clientHeight));
    const bw = Math.round(w * dpr);
    const bh = Math.round(h * dpr);
    if (this.canvas.width !== bw || this.canvas.height !== bh) {
      this.canvas.width = bw;
      this.canvas.height = bh;
    }
    if (this.bundle) {
      this.bundle.gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    }
  }

         update(die     , selectedFaceIndex        , pulseVersion        ) {
    this.die = die;
    if (this.selectedFaceIndex !== selectedFaceIndex) {
      this.selectedFaceIndex = selectedFaceIndex;
      this.targetQuat = FRONT_FACING_QUATERNIONS[selectedFaceIndex] ?? FRONT_FACING_QUATERNIONS[0];
    }
    if (this.lastPulseVersion !== pulseVersion) {
      this.lastPulseVersion = pulseVersion;
      this.pulseTimer = 1;
      this.targetQuat = FRONT_FACING_QUATERNIONS[selectedFaceIndex] ?? FRONT_FACING_QUATERNIONS[0];
    }
  }

          handlePointerDown = (e              ) => {
    this.isDragging = true;
    this.targetQuat = null;
    this.downX = e.clientX;
    this.downY = e.clientY;
    this.lastX = e.clientX;
    this.lastY = e.clientY;
    this.movedDist = 0;
    this.canvas.style.cursor = 'grabbing';
  };

          handlePointerMove = (e              ) => {
    if (!this.isDragging) return;
    const dx = e.clientX - this.lastX;
    const dy = e.clientY - this.lastY;
    this.movedDist += Math.hypot(dx, dy);
    this.lastX = e.clientX;
    this.lastY = e.clientY;

    const rotY = quatFromAxisAngle([0, 1, 0], dx * 0.011);
    const rotX = quatFromAxisAngle([1, 0, 0], dy * 0.011);
    this.curQuat = quatNormalize(quatMul(rotX, quatMul(rotY, this.curQuat)));
    this.velY = dx * 0.011;
    this.velX = dy * 0.011;
  };

          handlePointerUp = (e              ) => {
    if (!this.isDragging) return;
    this.isDragging = false;
    this.canvas.style.cursor = 'grab';

    if (this.movedDist < 7 && Math.hypot(e.clientX - this.downX, e.clientY - this.downY) < 7) {
      const rect = this.canvas.getBoundingClientRect();
      if (
        e.clientX >= rect.left &&
        e.clientX <= rect.right &&
        e.clientY >= rect.top &&
        e.clientY <= rect.bottom &&
        this.bundle
      ) {
        const ndcX = ((e.clientX - rect.left) / rect.width) * 2 - 1;
        const ndcY = -((e.clientY - rect.top) / rect.height) * 2 + 1;
        const inv = mat4Invert(this.viewProj);
        if (inv) {
          const ray = unprojectRay(ndcX, ndcY, inv);
          const scale = 1.3;
          const hit = intersectRayDie(ray.origin, ray.dir, [0, 0, 0], this.curQuat, 0.56 * scale);
          if (hit) {
            this.velX = 0;
            this.velY = 0;
            this.onSelectFace(hit.faceIndex);
          }
        }
      }
    }
  };

          loop = (now        ) => {
    if (this.destroyed) return;
    this.rafId = requestAnimationFrame(this.loop);

    const cw = Math.max(1, Math.round(this.container.clientWidth));
    const ch = Math.max(1, Math.round(this.container.clientHeight));
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    if (this.canvas.width !== Math.round(cw * dpr) || this.canvas.height !== Math.round(ch * dpr)) {
      this.resize();
    }

    const dt = Math.min(0.05, (now - this.lastPrevTime) / 1000);
    this.lastPrevTime = now;

    if (this.targetQuat) {
      this.curQuat = quatSlerp(this.curQuat, this.targetQuat, Math.min(1, dt * 8));
      if (quatAngle(this.curQuat, this.targetQuat) < 0.012) {
        this.curQuat = this.targetQuat;
        this.targetQuat = null;
      }
    } else if (!this.isDragging) {
      if (Math.abs(this.velY) > 0.0004 || Math.abs(this.velX) > 0.0004) {
        const qY = quatFromAxisAngle([0, 1, 0], this.velY);
        const qX = quatFromAxisAngle([1, 0, 0], this.velX);
        this.curQuat = quatNormalize(quatMul(qX, quatMul(qY, this.curQuat)));
        this.velY *= 0.92;
        this.velX *= 0.92;
      }
    }

    let scale = 1.3;
    if (this.pulseTimer > 0) {
      this.pulseTimer = Math.max(0, this.pulseTimer - dt * 2.8);
      scale = 1.3 * (1 + Math.sin(this.pulseTimer * Math.PI) * 0.14);
    }

    if (this.bundle) {
      const { gl } = this.bundle;
      gl.clearColor(0, 0, 0, 0);
      gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT);
      gl.useProgram(this.bundle.program);

      const aspect = Math.max(0.25, this.canvas.width / Math.max(1, this.canvas.height));
      const camZ = aspect < 1.1 ? 4.35 : 3.75;
      this.camPos = [0, 0.3, camZ];
      const proj = mat4Perspective((34 * Math.PI) / 180, aspect, 0.1, 30);
      const view = mat4LookAt(this.camPos, [0, 0, 0], [0, 1, 0]);
      this.viewProj = mat4Mul(proj, view);

      gl.uniformMatrix4fv(this.bundle.uProjView, false, this.viewProj);
      gl.uniform3f(this.bundle.uKeyDir, 3, 4, 5);
      gl.uniform3f(this.bundle.uRimDir, -4, -2, 2);
      gl.uniform3f(this.bundle.uCamPos, this.camPos[0], this.camPos[1], this.camPos[2]);

      const model = mat4FromQuatTransScale(this.curQuat, [0, 0, 0], scale);
      drawDieWithBundle(this.bundle, this.die.faces, false, model, 1);
    } else {
      const ctx = this.canvas.getContext('2d');
      if (ctx) {
        const w = this.canvas.width;
        const h = this.canvas.height;
        ctx.clearRect(0, 0, w, h);
        const faceImg = drawFaceCanvas(this.die.faces[this.selectedFaceIndex], false, 200);
        const s = Math.min(w, h) * 0.56;
        ctx.drawImage(faceImg, (w - s) / 2, (h - s) / 2, s, s);
      }
    }
  };

         destroy() {
    this.destroyed = true;
    cancelAnimationFrame(this.rafId);
    this.ro.disconnect();
    window.removeEventListener('resize', this.onWindowResize);
    window.removeEventListener('orientationchange', this.onWindowResize);
    this.canvas.removeEventListener('pointerdown', this.handlePointerDown);
    window.removeEventListener('pointermove', this.handlePointerMove);
    window.removeEventListener('pointerup', this.handlePointerUp);
    if (this.bundle) disposeGLBundle(this.bundle);
    this.bundle = null;
  }
}
