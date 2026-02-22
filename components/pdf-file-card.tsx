"use client"

import { useState, useEffect, useCallback } from "react"
import { FileText, X, CheckSquare, Square } from "lucide-react"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { ScrollArea, ScrollBar } from "@/components/ui/scroll-area"
import { PdfPageThumbnail } from "./pdf-page-thumbnail"
import { cn } from "@/lib/utils"

export interface PdfFileData {
  id: string
  file: File
  arrayBuffer: ArrayBuffer
  pageCount: number
  selectedPages: number[]
}

interface PdfFileCardProps {
  pdfFile: PdfFileData
  onRemove: () => void
  onPagesChange: (pages: number[]) => void
}

export function PdfFileCard({
  pdfFile,
  onRemove,
  onPagesChange,
}: PdfFileCardProps) {
  const [pageCount, setPageCount] = useState(pdfFile.pageCount)
  const allSelected =
    pdfFile.selectedPages.length === pageCount && pageCount > 0

  useEffect(() => {
    async function getPageCount() {
      try {
        const pdfjsLib = await import("pdfjs-dist")
        pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`
        const pdf = await pdfjsLib.getDocument({
          data: pdfFile.arrayBuffer.slice(0),
        }).promise
        setPageCount(pdf.numPages)
        // Select all pages by default
        if (pdfFile.selectedPages.length === 0) {
          onPagesChange(Array.from({ length: pdf.numPages }, (_, i) => i + 1))
        }
      } catch (err) {
        console.error("Failed to load PDF:", err)
      }
    }
    if (pageCount === 0) {
      getPageCount()
    }
  }, [pdfFile.arrayBuffer, pageCount, pdfFile.selectedPages.length, onPagesChange])

  const togglePage = useCallback(
    (pageNum: number) => {
      const isSelected = pdfFile.selectedPages.includes(pageNum)
      if (isSelected) {
        onPagesChange(pdfFile.selectedPages.filter((p) => p !== pageNum))
      } else {
        onPagesChange([...pdfFile.selectedPages, pageNum].sort((a, b) => a - b))
      }
    },
    [pdfFile.selectedPages, onPagesChange]
  )

  const toggleAll = useCallback(() => {
    if (allSelected) {
      onPagesChange([])
    } else {
      onPagesChange(Array.from({ length: pageCount }, (_, i) => i + 1))
    }
  }, [allSelected, pageCount, onPagesChange])

  const fileSizeKB = Math.round(pdfFile.file.size / 1024)
  const fileSize =
    fileSizeKB > 1024
      ? `${(fileSizeKB / 1024).toFixed(1)} MB`
      : `${fileSizeKB} KB`

  return (
    <div className="group rounded-xl border border-border bg-card overflow-hidden transition-all hover:border-primary/30">
      {/* Header */}
      <div className="flex items-center gap-3 p-4 border-b border-border">
        <div className="flex items-center justify-center w-10 h-10 rounded-lg bg-primary/10 shrink-0">
          <FileText className="w-5 h-5 text-primary" />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm font-semibold text-foreground truncate">
            {pdfFile.file.name}
          </p>
          <div className="flex items-center gap-2 mt-0.5">
            <span className="text-xs text-muted-foreground">{fileSize}</span>
            <span className="text-muted-foreground/40">{"/"}</span>
            <span className="text-xs text-muted-foreground">
              {pageCount} {pageCount === 1 ? "page" : "pages"}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Badge
            variant="secondary"
            className={cn(
              "text-xs tabular-nums",
              pdfFile.selectedPages.length > 0 && "bg-primary/15 text-primary border-primary/20"
            )}
          >
            {pdfFile.selectedPages.length} selected
          </Badge>
          <Button
            variant="ghost"
            size="icon-sm"
            onClick={onRemove}
            className="text-muted-foreground hover:text-destructive"
            aria-label={`Remove ${pdfFile.file.name}`}
          >
            <X className="w-4 h-4" />
          </Button>
        </div>
      </div>

      {/* Page Selector Toolbar */}
      <div className="flex items-center gap-2 px-4 py-2 bg-secondary/30 border-b border-border">
        <Button
          variant="ghost"
          size="sm"
          onClick={toggleAll}
          className="text-xs h-7 px-2"
        >
          {allSelected ? (
            <>
              <CheckSquare className="w-3.5 h-3.5 mr-1" />
              Deselect All
            </>
          ) : (
            <>
              <Square className="w-3.5 h-3.5 mr-1" />
              Select All
            </>
          )}
        </Button>
        <span className="text-xs text-muted-foreground ml-auto">
          Click pages to toggle selection
        </span>
      </div>

      {/* Page Thumbnails */}
      {pageCount > 0 && (
        <ScrollArea className="w-full">
          <div className="flex gap-3 p-4">
            {Array.from({ length: pageCount }, (_, i) => i + 1).map(
              (pageNum) => (
                <div key={pageNum} className="shrink-0 w-[100px]">
                  <PdfPageThumbnail
                    pdfData={pdfFile.arrayBuffer}
                    pageNumber={pageNum}
                    isSelected={pdfFile.selectedPages.includes(pageNum)}
                    onToggle={() => togglePage(pageNum)}
                  />
                </div>
              )
            )}
          </div>
          <ScrollBar orientation="horizontal" />
        </ScrollArea>
      )}
    </div>
  )
}
