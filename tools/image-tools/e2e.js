const sharp = require('sharp')
const [a, b, out] = process.argv.slice(2)
;(async () => {
  await sharp(a).resize({ width: 800 }).jpeg({ quality: 80 }).toFile(out + '/case.jpg')
  await sharp(b).resize({ width: 800 }).jpeg({ quality: 80 }).toFile(out + '/found.jpg')
  console.log('ok')
})()
