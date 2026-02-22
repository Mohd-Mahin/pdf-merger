"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/utils";
import { Check } from "lucide-react";

interface PdfPageThumbnailProps {
  pdfData: ArrayBuffer;
  pageNumber: number;
  isSelected: boolean;
  onToggle: () => void;
}

export function PdfPageThumbnail({
  pdfData,
  pageNumber,
  isSelected,
  onToggle,
}: PdfPageThumbnailProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [isRendered, setIsRendered] = useState(false);

  useEffect(() => {
    let cancelled = false;

    async function renderPage() {
      const pdfjsLib = await import("pdfjs-dist");
      pdfjsLib.GlobalWorkerOptions.workerSrc = `https://cdnjs.cloudflare.com/ajax/libs/pdf.js/4.4.168/pdf.worker.min.mjs`;

      try {
        const pdf = await pdfjsLib.getDocument({ data: pdfData.slice(0) })
          .promise;
        const page = await pdf.getPage(pageNumber);

        if (cancelled || !canvasRef.current) return;

        const viewport = page.getViewport({ scale: 0.5 });
        const canvas = canvasRef.current;
        const context = canvas.getContext("2d")!;
        canvas.height = viewport.height;
        canvas.width = viewport.width;

        await page.render({ canvasContext: context, viewport }).promise;
        if (!cancelled) setIsRendered(true);
      } catch (err) {
        console.error("Failed to render page thumbnail:", err);
      }
    }

    renderPage();
    return () => {
      cancelled = true;
    };
  }, [pdfData, pageNumber]);

  return (
    <button
      type="button"
      onClick={onToggle}
      className={cn(
        "relative group flex flex-col items-center rounded-lg overflow-hidden transition-all duration-200 focus:outline-none focus-visible:ring-2 focus-visible:ring-ring",
        isSelected
          ? "ring-2 ring-primary shadow-lg shadow-primary/20"
          : "ring-1 ring-border hover:ring-primary/50",
      )}
      aria-label={`Page ${pageNumber}, ${isSelected ? "selected" : "not selected"}`}
      aria-pressed={isSelected}
    >
      <div className="relative w-full bg-muted/30 aspect-[3/4] flex items-center justify-center overflow-hidden">
        {!isRendered && (
          <div className="absolute inset-0 flex items-center justify-center bg-secondary">
            <div className="w-6 h-6 border-2 border-muted-foreground/30 border-t-primary rounded-full animate-spin" />
          </div>
        )}
        <canvas
          ref={canvasRef}
          className={cn(
            "w-full h-full object-contain transition-opacity",
            isRendered ? "opacity-100" : "opacity-0",
          )}
        />
        {/* Selection overlay */}
        <div
          className={cn(
            "absolute inset-0 transition-all duration-200",
            isSelected
              ? "bg-primary/10"
              : "bg-transparent group-hover:bg-foreground/5",
          )}
        />
        {/* Checkbox indicator */}
        <div
          className={cn(
            "absolute top-2 right-2 w-6 h-6 rounded-full flex items-center justify-center transition-all duration-200",
            isSelected
              ? "bg-primary scale-100"
              : "bg-foreground/20 scale-90 group-hover:scale-100 group-hover:bg-foreground/30",
          )}
        >
          <Check
            className={cn(
              "w-3.5 h-3.5 transition-all",
              isSelected ? "text-primary-foreground" : "text-transparent",
            )}
          />
        </div>
      </div>
      <div
        className={cn(
          "w-full py-1.5 px-2 text-center text-xs font-medium transition-colors",
          isSelected
            ? "bg-primary/15 text-primary"
            : "bg-secondary text-muted-foreground",
        )}
      >
        Page {pageNumber}
      </div>
    </button>
  );
}
