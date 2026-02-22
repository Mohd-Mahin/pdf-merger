import { PDFDocument } from "pdf-lib"

export interface MergeInput {
  arrayBuffer: ArrayBuffer
  selectedPages: number[]
  fileName: string
}

export async function mergePdfs(inputs: MergeInput[]): Promise<Uint8Array> {
  const mergedPdf = await PDFDocument.create()

  for (const input of inputs) {
    if (input.selectedPages.length === 0) continue

    const sourcePdf = await PDFDocument.load(input.arrayBuffer)
    // pdf-lib uses 0-based indexing, our pages are 1-based
    const pageIndices = input.selectedPages.map((p) => p - 1)
    const copiedPages = await mergedPdf.copyPages(sourcePdf, pageIndices)

    for (const page of copiedPages) {
      mergedPdf.addPage(page)
    }
  }

  return mergedPdf.save()
}

export function downloadPdf(pdfBytes: Uint8Array, filename: string) {
  const blob = new Blob([pdfBytes], { type: "application/pdf" })
  const url = URL.createObjectURL(blob)
  const link = document.createElement("a")
  link.href = url
  link.download = filename
  document.body.appendChild(link)
  link.click()
  document.body.removeChild(link)
  URL.revokeObjectURL(url)
}
