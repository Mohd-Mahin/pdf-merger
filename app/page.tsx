"use client";

import { useCallback, useState } from "react";
import { Download, Trash2, Layers, ArrowRight, FileCheck } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { PdfDropZone } from "@/components/pdf-drop-zone";
import { PdfFileCard, type PdfFileData } from "@/components/pdf-file-card";
import { MergeLoader } from "@/components/merge-loader";
import { SiteHeader } from "@/components/site-header";
import { mergePdfs, downloadPdf } from "@/lib/pdf-merge";

export default function Home() {
  const [pdfFiles, setPdfFiles] = useState<PdfFileData[]>([]);
  const [isMerging, setIsMerging] = useState(false);
  const [mergedResult, setMergedResult] = useState<Uint8Array | null>(null);
  const [mergeComplete, setMergeComplete] = useState(false);

  console.log(pdfFiles, "pdfFiles");

  const handleFilesAdded = useCallback(async (files: File[]) => {
    const newFiles: PdfFileData[] = [];

    for (const file of files) {
      const arrayBuffer = await file.arrayBuffer();
      newFiles.push({
        id: `${file.name}-${Date.now()}-${Math.random().toString(36).slice(2)}`,
        file,
        arrayBuffer,
        pageCount: 0,
        selectedPages: [],
      });
    }

    console.log(newFiles, "newFiles");

    setPdfFiles((prev) => [...prev, ...newFiles]);
    setMergedResult(null);
    setMergeComplete(false);
  }, []);

  const handleRemoveFile = useCallback((id: string) => {
    setPdfFiles((prev) => prev.filter((f) => f.id !== id));
    setMergedResult(null);
    setMergeComplete(false);
  }, []);

  const handlePagesChange = useCallback((id: string, pages: number[]) => {
    setPdfFiles((prev) =>
      prev.map((f) => (f.id === id ? { ...f, selectedPages: pages } : f)),
    );
    setMergedResult(null);
    setMergeComplete(false);
  }, []);

  const handleClearAll = useCallback(() => {
    setPdfFiles([]);
    setMergedResult(null);
    setMergeComplete(false);
  }, []);

  const totalSelectedPages = pdfFiles.reduce(
    (sum, f) => sum + f.selectedPages.length,
    0,
  );

  const canMerge = pdfFiles.length >= 1 && totalSelectedPages > 0;

  const handleMerge = useCallback(async () => {
    if (!canMerge) return;

    setIsMerging(true);
    setMergedResult(null);
    setMergeComplete(false);

    try {
      // Small delay so the loader is visible
      await new Promise((r) => setTimeout(r, 800));

      const inputs = pdfFiles
        .filter((f) => f.selectedPages.length > 0)
        .map((f) => ({
          arrayBuffer: f.arrayBuffer,
          selectedPages: f.selectedPages,
          fileName: f.file.name,
        }));

      const result = await mergePdfs(inputs);
      setMergedResult(result);
      setMergeComplete(true);
    } catch (err) {
      console.error("Merge failed:", err);
    } finally {
      setIsMerging(false);
    }
  }, [canMerge, pdfFiles]);

  const handleDownload = useCallback(() => {
    if (!mergedResult) return;
    downloadPdf(mergedResult, "merged-document.pdf");
  }, [mergedResult]);

  return (
    <>
      {isMerging && <MergeLoader />}
      <div className="min-h-screen flex flex-col bg-background">
        <SiteHeader />
        <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 md:px-6 md:py-12">
          {/* Hero Section */}
          <div className="text-center mb-10">
            <h2 className="text-3xl md:text-4xl font-bold text-foreground tracking-tight text-balance">
              Merge PDF Pages with Precision
            </h2>
            <p className="text-muted-foreground mt-3 max-w-xl mx-auto leading-relaxed text-pretty">
              Upload multiple PDFs, select the exact pages you need from each,
              and combine them into a single document.
            </p>
          </div>

          {/* Drop Zone */}
          <PdfDropZone onFilesAdded={handleFilesAdded} />

          {/* File List */}
          {pdfFiles.length > 0 && (
            <div className="mt-8">
              {/* Toolbar */}
              <div className="flex flex-wrap items-center gap-3 mb-4">
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-primary" />
                  <span className="text-sm font-semibold text-foreground">
                    {pdfFiles.length} {pdfFiles.length === 1 ? "file" : "files"}
                  </span>
                </div>
                <Badge variant="outline" className="text-xs tabular-nums">
                  {totalSelectedPages} pages selected
                </Badge>
                <div className="flex-1" />
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleClearAll}
                  className="text-muted-foreground hover:text-destructive"
                >
                  <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                  Clear All
                </Button>
              </div>

              {/* File Cards */}
              <div className="flex flex-col gap-4">
                {pdfFiles.map((pdfFile) => (
                  <PdfFileCard
                    key={pdfFile.id}
                    pdfFile={pdfFile}
                    onRemove={() => handleRemoveFile(pdfFile.id)}
                    onPagesChange={(pages) =>
                      handlePagesChange(pdfFile.id, pages)
                    }
                  />
                ))}
              </div>

              {/* Merge Action Bar */}
              <div className="mt-8 flex flex-col sm:flex-row items-center gap-4 p-5 rounded-xl border border-border bg-card">
                {!mergeComplete ? (
                  <>
                    <div className="flex-1 text-center sm:text-left">
                      <p className="text-sm font-semibold text-foreground">
                        Ready to merge?
                      </p>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        {totalSelectedPages} pages from{" "}
                        {
                          pdfFiles.filter((f) => f.selectedPages.length > 0)
                            .length
                        }{" "}
                        file(s) will be combined
                      </p>
                    </div>
                    <Button
                      size="lg"
                      onClick={handleMerge}
                      disabled={!canMerge}
                      className="w-full sm:w-auto min-w-[180px]"
                    >
                      Merge Pages
                      <ArrowRight className="w-4 h-4 ml-1" />
                    </Button>
                  </>
                ) : (
                  <>
                    <div className="flex items-center gap-3 flex-1">
                      <div className="flex items-center justify-center w-10 h-10 rounded-full bg-primary/15">
                        <FileCheck className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-foreground">
                          Merge complete
                        </p>
                        <p className="text-xs text-muted-foreground">
                          {totalSelectedPages} pages merged successfully
                        </p>
                      </div>
                    </div>
                    <Button
                      size="lg"
                      onClick={handleDownload}
                      className="w-full sm:w-auto min-w-[180px]"
                    >
                      <Download className="w-4 h-4 mr-1.5" />
                      Download PDF
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}

          {/* Empty state hint */}
          {pdfFiles.length === 0 && (
            <div className="mt-12 flex flex-col items-center gap-6">
              <div className="flex items-center gap-6 text-muted-foreground/50">
                <div className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-full border-2 border-dashed border-current flex items-center justify-center text-xs font-bold">
                    1
                  </div>
                  <span className="text-xs">Upload</span>
                </div>
                <ArrowRight className="w-4 h-4" />
                <div className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-full border-2 border-dashed border-current flex items-center justify-center text-xs font-bold">
                    2
                  </div>
                  <span className="text-xs">Select Pages</span>
                </div>
                <ArrowRight className="w-4 h-4" />
                <div className="flex flex-col items-center gap-2">
                  <div className="w-10 h-10 rounded-full border-2 border-dashed border-current flex items-center justify-center text-xs font-bold">
                    3
                  </div>
                  <span className="text-xs">Merge & Download</span>
                </div>
              </div>
            </div>
          )}
        </main>

        {/* Footer */}
        <footer className="border-t border-border py-4">
          <div className="max-w-5xl mx-auto px-4 md:px-6 flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              All processing happens in your browser. No files are uploaded to
              any server.
            </p>
            <p className="text-xs text-muted-foreground hidden sm:block">
              PDF Merge Pro
            </p>
          </div>
        </footer>
      </div>
    </>
  );
}
