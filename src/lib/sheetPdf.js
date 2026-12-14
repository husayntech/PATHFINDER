// Turn one or more report sheets into a single PDF, one sheet per page.
// Images are inlined as data URLs first, otherwise the canvas drops
// cross-origin photos and signatures.

function waitForImages(root) {
  const images = Array.from(root.querySelectorAll('img'))
  return Promise.all(
    images.map((image) =>
      image.complete
        ? Promise.resolve()
        : new Promise((resolve) => {
            image.addEventListener('load', resolve, { once: true })
            image.addEventListener('error', resolve, { once: true })
          })
    )
  )
}

async function inlineImages(root, restored) {
  await waitForImages(root)
  for (const image of Array.from(root.querySelectorAll('img'))) {
    const src = image.getAttribute('src')
    if (!src || src.startsWith('data:')) continue
    try {
      const response = await fetch(src, { mode: 'cors' })
      if (!response.ok) continue
      const blob = await response.blob()
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(blob)
      })
      restored.push([image, src])
      image.setAttribute('src', String(dataUrl))
      await new Promise((resolve) => {
        if (image.complete) resolve()
        else {
          image.addEventListener('load', resolve, { once: true })
          image.addEventListener('error', resolve, { once: true })
        }
      })
    } catch {
      // Leave that image as-is; the rest of the sheet still downloads.
    }
  }
}

export async function downloadReportSheets(nodes, fileName = 'report-sheets') {
  const list = Array.from(nodes ?? []).filter(Boolean)
  if (!list.length) throw new Error('There is no report sheet to download.')

  const [{ default: html2canvas }, { jsPDF }] = await Promise.all([
    import('html2canvas'),
    import('jspdf'),
  ])

  const restored = []
  try {
    for (const node of list) await inlineImages(node, restored)

    const pdf = new jsPDF({ orientation: 'portrait', unit: 'mm', format: 'a4' })
    const margin = 6
    const pageWidth = 210
    const pageHeight = 297
    const maxWidth = pageWidth - margin * 2
    const maxHeight = pageHeight - margin * 2

    let page = 0
    for (const node of list) {
      const canvas = await html2canvas(node, {
        scale: 2,
        backgroundColor: '#ffffff',
        useCORS: true,
        logging: false,
        windowWidth: node.scrollWidth,
      })
      if (page > 0) pdf.addPage()
      let width = maxWidth
      let height = (canvas.height * width) / canvas.width
      if (height > maxHeight) {
        height = maxHeight
        width = (canvas.width * height) / canvas.height
      }
      pdf.addImage(
        canvas.toDataURL('image/jpeg', 0.95),
        'JPEG',
        (pageWidth - width) / 2,
        margin,
        width,
        height
      )
      page += 1
    }

    const safeName = String(fileName)
      .replace(/[^a-z0-9]+/gi, '-')
      .replace(/^-+|-+$/g, '')
    pdf.save(`${safeName || 'report-sheets'}.pdf`)
    return list.length
  } finally {
    for (const [image, src] of restored) {
      if (src) image.setAttribute('src', src)
    }
  }
}
