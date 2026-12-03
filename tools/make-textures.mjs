// Crops the Natural Earth I relief raster (public domain) into the two textures the atlas uses.
import sharp from 'sharp'
const [src, outDir] = process.argv.slice(2)
sharp.cache(false)
const W = 21600, H = 10800, ppd = 60
const img = () => sharp(src, { limitInputPixels: false })
await img().resize(4096, 2048).jpeg({ quality: 86 }).toFile(`${outDir}/relief-world.jpg`)
// Region: lon 14..44, lat -4..-36
const [lon0, lon1, lat0, lat1] = [14, 44, -4, -36]
const left = (lon0 + 180) * ppd, top = (90 - lat0) * ppd
await img().extract({ left, top, width: (lon1 - lon0) * ppd, height: (lat0 - lat1) * ppd })
  .resize(2048, 2048).jpeg({ quality: 88 }).toFile(`${outDir}/relief-region.jpg`)
console.log('done')
