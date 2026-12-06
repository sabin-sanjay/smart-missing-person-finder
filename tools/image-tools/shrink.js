const sharp = require('sharp'), path = require('path')
const [src, out] = process.argv.slice(2)
const jobs = [
  ['dontletgo.jpg', 'reaching-hands.webp', 720],
  ['family.jpg', 'caring-hands.webp', 480],
  ['lights.jpg', 'south-india-night.webp', 720],
  ['delhi.jpg', 'crowd.webp', 720],
]
;(async () => {
  for (const [i, o, w] of jobs) {
    const info = await sharp(path.join(src, i)).resize({ width: w }).webp({ quality: 52 }).toFile(path.join(out, o))
    console.log(o, Math.round(info.size / 1024) + ' KB')
  }
})()
