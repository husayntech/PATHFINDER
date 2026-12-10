import fs from 'node:fs'
import zlib from 'node:zlib'

function decodePng(buf) {
  let pos = 8
  let ihdr
  const idat = []
  while (pos < buf.length) {
    const len = buf.readUInt32BE(pos)
    const type = buf.toString('ascii', pos + 4, pos + 8)
    const data = buf.subarray(pos + 8, pos + 8 + len)
    if (type === 'IHDR') ihdr = data
    if (type === 'IDAT') idat.push(data)
    pos += 12 + len
  }
  const width = ihdr.readUInt32BE(0)
  const height = ihdr.readUInt32BE(4)
  const raw = zlib.inflateSync(Buffer.concat(idat))
  const bpp = 4
  const stride = width * bpp
  const out = Buffer.alloc(height * stride)
  let rp = 0
  for (let y = 0; y < height; y++) {
    const filter = raw[rp++]
    const row = raw.subarray(rp, rp + stride)
    rp += stride
    const prev = y > 0 ? out.subarray((y - 1) * stride, y * stride) : null
    const cur = out.subarray(y * stride, (y + 1) * stride)
    for (let x = 0; x < stride; x++) {
      const a = x >= bpp ? cur[x - bpp] : 0
      const b = prev ? prev[x] : 0
      const c = prev && x >= bpp ? prev[x - bpp] : 0
      let v = row[x]
      if (filter === 1) v += a
      else if (filter === 2) v += b
      else if (filter === 3) v += (a + b) >> 1
      else if (filter === 4) {
        const p = a + b - c
        const pa = Math.abs(p - a)
        const pb = Math.abs(p - b)
        const pc = Math.abs(p - c)
        v += pa <= pb && pa <= pc ? a : pb <= pc ? b : c
      }
      cur[x] = v & 0xff
    }
  }
  return { width, height, data: out }
}

function encodePng(width, height, rgba) {
  const stride = width * 4
  const raw = Buffer.alloc(height * (stride + 1))
  for (let y = 0; y < height; y++) {
    raw[y * (stride + 1)] = 0
    rgba.copy(raw, y * (stride + 1) + 1, y * stride, (y + 1) * stride)
  }
  const idat = zlib.deflateSync(raw, { level: 9 })
  const chunks = []
  const chunk = (type, data) => {
    const len = Buffer.alloc(4)
    len.writeUInt32BE(data.length)
    const body = Buffer.concat([Buffer.from(type, 'ascii'), data])
    const crc = Buffer.alloc(4)
    crc.writeUInt32BE(crc32(body) >>> 0)
    return Buffer.concat([len, body, crc])
  }
  const ihdr = Buffer.alloc(13)
  ihdr.writeUInt32BE(width, 0)
  ihdr.writeUInt32BE(height, 4)
  ihdr[8] = 8
  ihdr[9] = 6
  chunks.push(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))
  chunks.push(chunk('IHDR', ihdr))
  chunks.push(chunk('IDAT', idat))
  chunks.push(chunk('IEND', Buffer.alloc(0)))
  return Buffer.concat(chunks)
}

let table = null
function crc32(buf) {
  if (!table) {
    table = new Int32Array(256)
    for (let n = 0; n < 256; n++) {
      let c = n
      for (let k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1
      table[n] = c
    }
  }
  let c = -1
  for (let i = 0; i < buf.length; i++) c = table[(c ^ buf[i]) & 0xff] ^ (c >>> 8)
  return c ^ -1
}

const src = decodePng(fs.readFileSync('public/images/school-logo.png'))
const SS = 4
const size = 128
const hi = size * SS

// supersampled canvas: white circle with the logo inset
const canvas = Buffer.alloc(hi * hi * 4)
const inset = 1
const corner = hi * 0.22

const logoScale = 0.92
const logoW = hi * logoScale
const logoH = (logoW * src.height) / src.width
const logoX = (hi - logoW) / 2
const logoY = (hi - logoH) / 2

for (let y = 0; y < hi; y++) {
  for (let x = 0; x < hi; x++) {
    const i = (y * hi + x) * 4
    const dx = Math.max(inset + corner - x, x - (hi - inset - corner), 0)
    const dy = Math.max(inset + corner - y, y - (hi - inset - corner), 0)
    const inShape =
      x >= inset && y >= inset && x <= hi - inset && y <= hi - inset && dx * dx + dy * dy <= corner * corner
    if (!inShape) continue

    let r = 255
    let g = 255
    let b = 255
    const lx = x - logoX
    const ly = y - logoY
    if (lx >= 0 && ly >= 0 && lx < logoW && ly < logoH) {
      const sx = Math.min(src.width - 1, Math.floor((lx / logoW) * src.width))
      const sy = Math.min(src.height - 1, Math.floor((ly / logoH) * src.height))
      const si = (sy * src.width + sx) * 4
      const a = src.data[si + 3] / 255
      r = src.data[si] * a + 255 * (1 - a)
      g = src.data[si + 1] * a + 255 * (1 - a)
      b = src.data[si + 2] * a + 255 * (1 - a)
    }
    canvas[i] = r
    canvas[i + 1] = g
    canvas[i + 2] = b
    canvas[i + 3] = 255
  }
}

// box downsample for anti-aliased edges
const out = Buffer.alloc(size * size * 4)
for (let y = 0; y < size; y++) {
  for (let x = 0; x < size; x++) {
    let r = 0
    let g = 0
    let b = 0
    let a = 0
    for (let sy = 0; sy < SS; sy++) {
      for (let sx = 0; sx < SS; sx++) {
        const i = ((y * SS + sy) * hi + (x * SS + sx)) * 4
        r += canvas[i]
        g += canvas[i + 1]
        b += canvas[i + 2]
        a += canvas[i + 3]
      }
    }
    const n = SS * SS
    const oi = (y * size + x) * 4
    const alpha = a / n
    out[oi] = Math.round(r / n)
    out[oi + 1] = Math.round(g / n)
    out[oi + 2] = Math.round(b / n)
    out[oi + 3] = Math.round(alpha)
  }
}

fs.writeFileSync('public/favicon.png', encodePng(size, size, out))
console.log('wrote public/favicon.png', fs.statSync('public/favicon.png').size, 'bytes')
