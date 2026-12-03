import { onBeforeUnmount, shallowRef, watch } from 'vue'
import { interpolateZoom } from 'd3-interpolate'
import { easeCubicInOut } from 'd3-ease'
import { geoOrthographic, geoTransform, geoClipRectangle } from 'd3-geo'

const RAD = Math.PI / 180

// Animated camera: flies between views with a smooth zoom-and-pan (van Wijk) curve.
export function useCamera(target, duration = () => 2000) {
  const camera = shallowRef({ ...target() })
  let frame = 0
  const fly = (from, to) => {
    cancelAnimationFrame(frame)
    const zoom = interpolateZoom(
      [from.lon * RAD, from.lat * RAD, 1920 / from.scale],
      [to.lon * RAD, to.lat * RAD, 1920 / to.scale],
    )
    const ms = Math.max(duration(), zoom.duration * 0.55)
    const start = performance.now()
    const tick = now => {
      const t = Math.min(1, (now - start) / ms)
      const e = easeCubicInOut(t)
      const [lon, lat, width] = zoom(e)
      camera.value = {
        lon: lon / RAD, lat: lat / RAD, scale: 1920 / width,
        x: from.x + (to.x - from.x) * e, y: from.y + (to.y - from.y) * e,
      }
      if (t < 1) frame = requestAnimationFrame(tick)
    }
    frame = requestAnimationFrame(tick)
  }
  watch(target, (to, from) => {
    if (from && JSON.stringify(to) !== JSON.stringify(from)) fly(camera.value, to)
  })
  onBeforeUnmount(() => cancelAnimationFrame(frame))
  return camera
}

// The orthographic projection for a camera, as { stream, point }.
// Zoomed out (the globe): d3's full spherical pipeline with horizon clipping.
// Zoomed in: everything drawn lies well inside the visible hemisphere, so the same
// orthographic formula is applied directly with cheap rectangle clipping (several times faster).
export function projectionFor(c) {
  if (c.scale < 1500) {
    const p = geoOrthographic().rotate([-c.lon, -c.lat]).scale(c.scale).translate([c.x, c.y])
      .clipExtent([[-80, -80], [2000, 1160]]).precision(0)
    return { stream: s => p.stream(s), point: ll => p(ll) }
  }
  const l0 = c.lon * RAD, s0 = Math.sin(c.lat * RAD), c0 = Math.cos(c.lat * RAD)
  const k = c.scale, tx = c.x, ty = c.y
  const clip = geoClipRectangle(-200, -200, 2120, 1280)
  const transform = geoTransform({
    point(lon, lat) {
      const l = lon * RAD - l0, p = lat * RAD, cp = Math.cos(p)
      this.stream.point(tx + k * cp * Math.sin(l), ty - k * (c0 * Math.sin(p) - s0 * cp * Math.cos(l)))
    },
  })
  return {
    stream: s => transform.stream(clip(s)),
    point: ([lon, lat]) => {
      const l = lon * RAD - l0, p = lat * RAD, cp = Math.cos(p)
      return [tx + k * cp * Math.sin(l), ty - k * (c0 * Math.sin(p) - s0 * cp * Math.cos(l))]
    },
  }
}
