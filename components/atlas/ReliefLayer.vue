<script setup>
// Natural Earth I shaded relief (public domain), reprojected on the GPU to the same
// orthographic camera that draws the vector layers. The illustrative gridded rainfall
// anomaly is drawn here too, from a one-texel-per-cell lookup texture.
import { onBeforeUnmount, onMounted, ref, watch } from 'vue'
import { geoBounds, geoContains } from 'd3-geo'
import worldUrl from './textures/relief-world.jpg'
import regionUrl from './textures/relief-region.jpg'
import { regional } from './geo.js'
import { anomalyBins, rainAnomaly } from './scenario.js'
import { projectionFor } from './camera.js'

const props = defineProps({
  camera: { type: Object, required: true },
  anomaly: { type: String, default: null }, // 'all' | 'dry' | 'dryonly'
  saturation: { type: Number, default: 1.05 },
  brightness: { type: Number, default: 0.92 },
})
const canvas = ref()
const REGION = [14, 44, -4, -36] // lon west, lon east, lat north, lat south

// Climate grid: 0.25 degree cells over land only; each texel holds its anomaly class + 1.
const GRID = [21, -26, 38, -11], STEP = 0.25
const GW = Math.round((GRID[2] - GRID[0]) / STEP), GH = Math.round((GRID[3] - GRID[1]) / STEP)
const landBoxes = regional.countries.map(c => [c, geoBounds(c)])
const onLand = ([x, y]) => landBoxes.some(([c, [[w, s], [e, n]]]) => x >= w && x <= e && y >= s && y <= n && geoContains(c, [x, y]))
const gridData = new Uint8Array(GW * GH * 4)
for (let j = 0; j < GH; j++) for (let i = 0; i < GW; i++) {
  const lon = GRID[0] + (i + 0.5) * STEP, lat = GRID[1] + (j + 0.5) * STEP
  if (!onLand([lon, lat])) continue
  const v = rainAnomaly(lon, lat)
  const b = anomalyBins.findIndex(bin => v >= bin.min && v < bin.max)
  if (b >= 0) { gridData[(j * GW + i) * 4] = b + 1; gridData[(j * GW + i) * 4 + 3] = 255 }
}
const binRGB = anomalyBins.map(b => [1, 3, 5].map(k => parseInt(b.color.slice(k, k + 2), 16) / 255))
const binTarget = (b, mode) => !mode ? 0
  : mode === 'dryonly' ? (b.max <= -0.3 ? b.opacity : 0)
  : mode === 'dry' && b.max <= 0.12 && b.max > -0.3 ? b.opacity * 0.5
  : mode === 'dry' && b.min >= -0.12 ? b.opacity * 0.35
  : b.opacity
const REVEAL_FROM = [29.75, -18.35], REVEAL_MS = 2600
const state = { bins: anomalyBins.map(b => binTarget(b, props.anomaly)), reveal: props.anomaly ? 1 : 0, revealStart: 0 }

const vertex = `#version 300 es
in vec2 p; void main() { gl_Position = vec4(p, 0.0, 1.0); }`
const fragment = `#version 300 es
precision highp float;
uniform vec2 uRes; uniform float uPx; uniform vec2 uT; uniform float uScale; uniform vec2 uCenter;
uniform sampler2D uWorld; uniform sampler2D uRegion; uniform vec4 uBox; uniform float uSat; uniform float uBright;
uniform sampler2D uAnom; uniform vec4 uGrid; uniform vec2 uGridSize; uniform vec4 uBins[9]; uniform vec3 uReveal;
out vec4 outColor;
void main() {
  vec2 frag = vec2(gl_FragCoord.x, uRes.y - gl_FragCoord.y) / uPx;
  vec2 p = (frag - uT) / uScale; p.y = -p.y;
  float rho = length(p);
  float edge = 1.2 / uScale;
  if (rho > 1.0 + edge) { outColor = vec4(0.0); return; }
  rho = min(rho, 0.999999);
  float c = asin(rho), sc = sin(c), cc = cos(c);
  float phi0 = uCenter.y, lam0 = uCenter.x;
  float lat = rho < 1e-7 ? phi0 : asin(cc * sin(phi0) + p.y * sc * cos(phi0) / rho);
  float lon = lam0 + atan(p.x * sc, rho * cos(phi0) * cc - p.y * sin(phi0) * sc);
  float lonD = degrees(lon), latD = degrees(lat);
  vec2 uvW = vec2(fract((lonD + 180.0) / 360.0), (90.0 - latD) / 180.0);
  vec3 col = texture(uWorld, uvW).rgb;
  vec2 uvR = vec2((lonD - uBox.x) / (uBox.y - uBox.x), (uBox.z - latD) / (uBox.z - uBox.w));
  float inside = smoothstep(0.0, 0.03, uvR.x) * smoothstep(1.0, 0.97, uvR.x) * smoothstep(0.0, 0.03, uvR.y) * smoothstep(1.0, 0.97, uvR.y);
  if (inside > 0.0) col = mix(col, texture(uRegion, uvR).rgb, inside);
  // Colour grade: deeper water, earthier land, stronger relief.
  col = pow(col, vec3(1.32));
  float l = dot(col, vec3(0.299, 0.587, 0.114));
  col = mix(vec3(l), col, uSat);
  bool water = col.b > col.r * 1.18 && col.b > col.g * 1.02;
  if (water) col = mix(col, vec3(0.03, 0.17, 0.36), 0.55);
  // Light the sphere so the globe reads as a ball; flat when zoomed in.
  vec3 n = vec3(p.x, p.y, sqrt(max(0.0, 1.0 - rho * rho)));
  float diffuse = max(dot(n, normalize(vec3(-0.45, 0.5, 0.75))), 0.0);
  float zoomed = smoothstep(900.0, 3000.0, uScale);
  col *= mix(0.32 + 0.85 * diffuse, 1.0, zoomed) * uBright;
  col = mix(col, col * vec3(0.78, 0.86, 1.05), 0.25);
  // Gridded climate layer: square cells with a thin gap, revealed outwards from the drought.
  if (uReveal.z > 0.0) {
    vec2 g = (vec2(lonD, latD) - uGrid.xy) / uGrid.z;
    if (g.x >= 0.0 && g.y >= 0.0 && g.x < uGridSize.x && g.y < uGridSize.y) {
      int b = int(texelFetch(uAnom, ivec2(g), 0).r * 255.0 + 0.5) - 1;
      if (b >= 0) {
        vec4 bc = uBins[b];
        vec2 f = fract(g), w = fwidth(g);
        vec2 cell = smoothstep(vec2(0.07) - w, vec2(0.07) + w, f) * (1.0 - smoothstep(vec2(0.93) - w, vec2(0.93) + w, f));
        float shown = 1.0 - smoothstep(uReveal.z - 40.0, uReveal.z, distance(frag, uReveal.xy));
        col = mix(col, bc.rgb, cell.x * cell.y * bc.a * shown);
      }
    }
  }
  float a = smoothstep(1.0 + edge, 1.0 - edge, length((frag - uT) / uScale));
  outColor = vec4(col * a, a);
}`

let gl, program, uniforms = {}, raf = 0
const dpr = Math.min(2, typeof window === 'undefined' ? 1 : (window.devicePixelRatio || 1))

function compile(type, source) {
  const s = gl.createShader(type)
  gl.shaderSource(s, source); gl.compileShader(s)
  if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) console.error(gl.getShaderInfoLog(s))
  return s
}
function loadTexture(unit, url) {
  const tex = gl.createTexture()
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([20, 40, 70, 255]))
  const img = new Image()
  img.onload = () => {
    if (!gl) return
    gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, tex)
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGB, gl.RGB, gl.UNSIGNED_BYTE, img)
    gl.generateMipmap(gl.TEXTURE_2D)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, unit === 0 ? gl.REPEAT : gl.CLAMP_TO_EDGE)
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE)
    const ext = gl.getExtension('EXT_texture_filter_anisotropic')
    if (ext) gl.texParameterf(gl.TEXTURE_2D, ext.TEXTURE_MAX_ANISOTROPY_EXT, 8)
    draw()
  }
  img.src = url
}
function loadGrid(unit) {
  gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, gl.createTexture())
  gl.pixelStorei(gl.UNPACK_ALIGNMENT, 1)
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, GW, GH, 0, gl.RGBA, gl.UNSIGNED_BYTE, gridData)
  for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.NEAREST], [gl.TEXTURE_MAG_FILTER, gl.NEAREST], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v)
}

const approach = (v, t) => Math.abs(t - v) < 0.004 ? t : v + (t - v) * 0.12
function render() {
  raf = 0
  if (!gl) return
  // Ease the climate layer towards its target state.
  let moving = false
  state.bins = anomalyBins.map((b, i) => { const t = binTarget(b, props.anomaly), n = approach(state.bins[i], t); if (n !== t) moving = true; return n })
  if (props.anomaly && state.reveal < 1) {
    state.reveal = Math.min(1, (performance.now() - state.revealStart) / REVEAL_MS)
    if (state.reveal < 1) moving = true
  }
  const c = props.camera
  gl.viewport(0, 0, gl.canvas.width, gl.canvas.height)
  gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT)
  gl.uniform2f(uniforms.uRes, gl.canvas.width, gl.canvas.height)
  gl.uniform1f(uniforms.uPx, gl.canvas.width / 1920)
  gl.uniform2f(uniforms.uT, c.x, c.y)
  gl.uniform1f(uniforms.uScale, c.scale)
  gl.uniform2f(uniforms.uCenter, c.lon * Math.PI / 180, c.lat * Math.PI / 180)
  gl.uniform1f(uniforms.uSat, props.saturation)
  gl.uniform1f(uniforms.uBright, props.brightness)
  gl.uniform4fv(uniforms.uBins, state.bins.flatMap((a, i) => [...binRGB[i], a]))
  const anyBins = state.bins.some(a => a > 0)
  const [rx, ry] = projectionFor(c).point(REVEAL_FROM)
  const eased = 1 - Math.pow(1 - state.reveal, 3)
  gl.uniform3f(uniforms.uReveal, rx, ry, anyBins ? Math.max(0.001, 1600 * eased) : 0)
  gl.drawArrays(gl.TRIANGLES, 0, 3)
  if (moving) raf = requestAnimationFrame(render)
}
function draw() { if (gl && !raf) raf = requestAnimationFrame(render) }

onMounted(() => {
  const el = canvas.value
  el.width = Math.round(1920 * dpr); el.height = Math.round(1080 * dpr)
  gl = el.getContext('webgl2', { premultipliedAlpha: true, preserveDrawingBuffer: false, antialias: false })
  if (!gl) return
  program = gl.createProgram()
  gl.attachShader(program, compile(gl.VERTEX_SHADER, vertex))
  gl.attachShader(program, compile(gl.FRAGMENT_SHADER, fragment))
  gl.linkProgram(program); gl.useProgram(program)
  const buf = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buf)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const loc = gl.getAttribLocation(program, 'p')
  gl.enableVertexAttribArray(loc); gl.vertexAttribPointer(loc, 2, gl.FLOAT, false, 0, 0)
  for (const name of ['uRes', 'uPx', 'uT', 'uScale', 'uCenter', 'uWorld', 'uRegion', 'uBox', 'uSat', 'uBright', 'uAnom', 'uGrid', 'uGridSize', 'uBins', 'uReveal']) uniforms[name] = gl.getUniformLocation(program, name)
  gl.uniform1i(uniforms.uWorld, 0); gl.uniform1i(uniforms.uRegion, 1); gl.uniform1i(uniforms.uAnom, 2)
  gl.uniform4f(uniforms.uBox, ...REGION)
  gl.uniform4f(uniforms.uGrid, GRID[0], GRID[1], STEP, 0)
  gl.uniform2f(uniforms.uGridSize, GW, GH)
  loadTexture(0, worldUrl); loadTexture(1, regionUrl); loadGrid(2)
  draw()
})
watch(() => props.anomaly, (now, before) => {
  if (now && !before) { state.reveal = 0; state.revealStart = performance.now() }
  draw()
})
watch(() => [props.camera, props.saturation, props.brightness], draw)
onBeforeUnmount(() => { cancelAnimationFrame(raf); gl?.getExtension('WEBGL_lose_context')?.loseContext(); gl = null })
</script>

<template>
  <canvas ref="canvas" class="relief-layer" aria-hidden="true" />
</template>

<style scoped>
.relief-layer { position: absolute; inset: 0; width: 100%; height: 100%; }
</style>
