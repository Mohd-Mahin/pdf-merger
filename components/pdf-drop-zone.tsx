"use client";

import { useCallback, useState } from "react";
import { Upload, FileText } from "lucide-react";
import { cn } from "@/lib/utils";

interface PdfDropZoneProps {
  onFilesAdded: (files: File[]) => void;
}

export function PdfDropZone({ onFilesAdded }: PdfDropZoneProps) {
  const [isDragOver, setIsDragOver] = useState(false);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragOver(false);
  }, []);

  const handleDrop = useCallback(
    (e: React.DragEvent) => {
      e.preventDefault();
      e.stopPropagation();
      setIsDragOver(false);

      const files = Array.from(e.dataTransfer.files).filter(
        (file) => file.type === "application/pdf",
      );
      if (files.length > 0) {
        onFilesAdded(files);
      }
    },
    [onFilesAdded],
  );

  const handleFileSelect = useCallback(
    (e: React.ChangeEvent<HTMLInputElement>) => {
      const files = Array.from(e.target.files || []).filter(
        (file) => file.type === "application/pdf",
      );
      if (files.length > 0) {
        onFilesAdded(files);
      }
      e.target.value = "";
    },
    [onFilesAdded],
  );

  return (
    <div
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      className={cn(
        "relative flex flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 md:p-12 transition-all duration-300 cursor-pointer group",
        isDragOver
          ? "border-primary bg-primary/10 scale-[1.02]"
          : "border-border hover:border-primary/50 hover:bg-secondary/50",
      )}
    >
      <input
        type="file"
        accept=".pdf,application/pdf"
        multiple
        onChange={handleFileSelect}
        className="absolute inset-0 w-full h-full opacity-0 cursor-pointer z-10"
        aria-label="Upload PDF files"
      />
      <div
        className={cn(
          "flex items-center justify-center w-16 h-16 rounded-2xl mb-4 transition-all duration-300",
          isDragOver
            ? "bg-primary/20 scale-110"
            : "bg-secondary group-hover:bg-primary/10",
        )}
      >
        {isDragOver ? (
          <FileText className="w-8 h-8 text-primary" />
        ) : (
          <Upload className="w-8 h-8 text-muted-foreground group-hover:text-primary transition-colors" />
        )}
      </div>
      <p className="text-foreground font-semibold text-lg mb-1">
        {isDragOver ? "Drop your PDFs here" : "Drop PDF files here"}
      </p>
      <p className="text-muted-foreground text-sm">or click to browse files</p>
      <p className="text-muted-foreground/60 text-xs mt-2">
        Supports multiple PDF files
      </p>
    </div>
  );
}
