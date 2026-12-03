// Natural Earth vector layers (public domain), clipped and simplified by tools/ (see README).
import { feature, mesh, merge } from 'topojson-client'
import region from '../geo/region.json'
import world from '../geo/world.json'
import urban from '../geo/urban.json'

const r = region.objects
export const regional = {
  countries: feature(region, r.countries).features,
  borders: mesh(region, r.countries, (a, b) => a !== b),
  zimbabwe: feature(region, r.countries).features.find(f => f.properties.ADM0_A3 === 'ZWE'),
  provinceLines: mesh(region, r.provinces, (a, b) => a !== b),
  lakes: feature(region, r.lakes),
  majorRivers: { type: 'MultiLineString', coordinates: feature(region, r.rivers).features.filter(f => f.properties.scalerank <= 6).flatMap(lines) },
  minorRivers: { type: 'MultiLineString', coordinates: feature(region, r.rivers).features.filter(f => f.properties.scalerank > 6).flatMap(lines) },
  highways: { type: 'MultiLineString', coordinates: feature(region, r.roads).features.filter(f => f.properties.scalerank <= 4).flatMap(lines) },
  roads: { type: 'MultiLineString', coordinates: feature(region, r.roads).features.filter(f => f.properties.scalerank > 4).flatMap(lines) },
  places: feature(region, r.places).features.map(f => ({ name: f.properties.name, country: f.properties.adm0_a3, pop: f.properties.pop_max, lonlat: f.geometry.coordinates })),
  urban: merge(urban, urban.objects.ne_10m_urban_areas.geometries),
}

const w = world.objects
export const global = {
  land: feature(world, w.land),
  borders: mesh(world, w.countries, (a, b) => a !== b),
  lakes: feature(world, w.lakes),
}

function lines(f) {
  const g = f.geometry
  if (!g) return []
  return g.type === 'LineString' ? [g.coordinates] : g.coordinates
}
