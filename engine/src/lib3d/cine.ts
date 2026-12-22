/** Cinema kit for 3D Shorts: depth of field on every shot, real camera motion blur, coloured shadows, and a rim of the key light's colour on characters.
 *  Wiring: const cine = new CinePass(cam); composer.addPass(new RenderPass(..)); composer.addPass(cine); then bloom, OutputPass.
 *          call withDepth(composer) once, addRim(character) once, and cine.shot({...}) before every composer.render(). */
import * as THREE from "three";
import { Pass, FullScreenQuad } from "three/examples/jsm/postprocessing/Pass.js";

export const withDepth = (composer: any) => { for (const rt of [composer.renderTarget1, composer.renderTarget2]) { rt.depthTexture = new THREE.DepthTexture(rt.width, rt.height, THREE.UnsignedIntType); rt.depthBuffer = true; } };

export type CineShot = { focus: number; ap?: number; prev?: { pos: THREE.Vector3; look: THREE.Vector3; fov: number } | null; shutter?: number; tint?: number; /** metres around the focus that stay sharp because the camera follows the subject */ track?: number };
export class CinePass extends Pass {
  private m: THREE.ShaderMaterial; private q: FullScreenQuad; private pc = new THREE.PerspectiveCamera();
  constructor(private cam: THREE.PerspectiveCamera) {
    super();
    this.m = new THREE.ShaderMaterial({ depthTest: false, depthWrite: false,
      uniforms: { tC: { value: null }, tD: { value: null }, near: { value: 0.1 }, far: { value: 100 }, focus: { value: 4 }, ap: { value: 10 }, px: { value: new THREE.Vector2() }, inv: { value: new THREE.Matrix4() }, prevVP: { value: new THREE.Matrix4() }, mb: { value: 0 }, tint: { value: 1 }, keep: { value: 0.8 }, track: { value: 0 } },
      vertexShader: "varying vec2 v; void main(){ v = uv; gl_Position = vec4(position.xy, 0., 1.); }",
      fragmentShader: `varying vec2 v; uniform sampler2D tC, tD; uniform float near, far, focus, ap, mb, tint, keep, track; uniform vec2 px; uniform mat4 inv, prevVP;
        float lin(float d){ return near*far/(far - d*(far-near)); }
        float coc(float z){ return min(ap*abs(z-focus)/max(z,.05), ap*1.35); }
        float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)))*43758.5453); }
        void main(){
          float d0 = texture2D(tD, v).r, z0 = lin(d0), c0 = coc(z0);
          // camera motion blur: where was this world point one frame ago
          vec4 w = inv*vec4(vec3(v, d0)*2.-1., 1.); w /= w.w; vec4 p = prevVP*w; vec2 vel = (v - (p.xy/p.w*.5+.5))*mb; float L = length(vel/px); if (L > 46.) vel *= 46./L; if (p.w <= 0.) vel = vec2(0.); vel *= mix(1., smoothstep(keep, keep*2.2, abs(z0-focus)), track); L = length(vel/px);
          float r0 = h(gl_FragCoord.xy); vec3 s = texture2D(tC, v).rgb; float n = 1.;
          if (L > 1.) for (int i = 0; i < 8; i++) { float k = (float(i)+r0)/8. - .5; vec2 q = v - vel*k; float w1 = 1.; if (track > .5) { float zq = lin(texture2D(tD, q).r); w1 = max(.02, smoothstep(keep, keep*2.2, abs(zq-focus))); } s += texture2D(tC, q).rgb*w1; n += w1; }
          vec3 col = s/n;
          // depth of field: golden-angle gather; a sharp subject never bleeds over a soft background
          if (ap > 0.) { vec3 a = col; float t = 1.; float R = max(c0, ap*.55); for (int i = 1; i < 30; i++) { float fi = float(i), rr = sqrt(fi/30.)*R, an = fi*2.39996 + r0*6.283; vec2 q = v + vec2(cos(an), sin(an))*rr*px; float z = lin(texture2D(tD, q).r), c = coc(z); if (z > z0) c = min(c, c0); float k = smoothstep(rr-1.2, rr+1.2, c); a += min(texture2D(tC, q).rgb, vec3(6.))*k; t += k; } col = a/t; }
          // shadows lean blue-violet instead of grey; lights keep their own colour
          float l = dot(col, vec3(.2126,.7152,.0722)); float sh = 1. - smoothstep(0., .16, l); col = mix(col, col*vec3(.96,.93,1.30) + vec3(.0022,.0012,.0060), sh*tint);
          gl_FragColor = vec4(col, 1.); }` });
    this.q = new FullScreenQuad(this.m);
  }
  shot(o: CineShot) { const u = this.m.uniforms, c = this.cam; c.updateMatrixWorld(); u.near.value = c.near; u.far.value = c.far; u.focus.value = o.focus; u.ap.value = o.ap ?? 10; u.tint.value = o.tint ?? 1; u.track.value = o.track ? 1 : 0; u.keep.value = o.track || 0.8;
    u.inv.value.copy(c.matrixWorld).multiply(c.projectionMatrixInverse); u.mb.value = o.prev ? o.shutter ?? 0.5 : 0;
    if (o.prev) { const p = this.pc; p.near = c.near; p.far = c.far; p.aspect = c.aspect; p.fov = o.prev.fov; p.position.copy(o.prev.pos); p.up.copy(c.up); p.lookAt(o.prev.look); p.updateProjectionMatrix(); p.updateMatrixWorld(); u.prevVP.value.multiplyMatrices(p.projectionMatrix, p.matrixWorldInverse); } }
  render(r: THREE.WebGLRenderer, write: THREE.WebGLRenderTarget, read: THREE.WebGLRenderTarget) { const u = this.m.uniforms; u.tC.value = read.texture; u.tD.value = read.depthTexture; u.px.value.set(1 / read.width, 1 / read.height); r.setRenderTarget(this.renderToScreen ? null : write); this.q.render(r); }
}

/** rim of the key light's colour on a character: thick on the light's side, gone on the far side. dir = world direction TOWARD the light. */
export const RIM = { dir: { value: new THREE.Vector3(-0.45, 0.35, -0.82).normalize() }, col: { value: new THREE.Color("#ffc890") }, k: { value: 0.5 } };
export const addRim = (root: THREE.Object3D) => root.traverse((o: any) => { if (!o.isMesh) return; const f = (m: any) => { if (m.userData.rim) return m; const c = m.clone(); c.userData.rim = true; const old = m.onBeforeCompile?.bind(m); c.onBeforeCompile = (sh: any, r: any) => { old?.(sh, r); sh.uniforms.rDir = RIM.dir; sh.uniforms.rCol = RIM.col; sh.uniforms.rK = RIM.k;
    sh.fragmentShader = sh.fragmentShader.replace("#include <common>", "#include <common>\nuniform vec3 rDir, rCol; uniform float rK;").replace("#include <opaque_fragment>", `{ vec3 n = normalize(normal), e = normalize(vViewPosition); vec3 ld = normalize((viewMatrix*vec4(rDir, 0.)).xyz); float fr = pow(1. - clamp(dot(n, e), 0., 1.), 3.4); outgoingLight += rCol*rK*fr*smoothstep(-.15, .75, dot(n, ld)); }\n#include <opaque_fragment>`); }; c.customProgramCacheKey = () => "rim1"; return c; }; o.material = Array.isArray(o.material) ? o.material.map(f) : f(o.material); });
