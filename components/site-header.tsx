import { FileText } from "lucide-react"

export function SiteHeader() {
  return (
    <header className="border-b border-border bg-card/50 backdrop-blur-sm sticky top-0 z-40">
      <div className="max-w-5xl mx-auto flex items-center gap-3 px-4 h-14 md:px-6">
        <div className="flex items-center justify-center w-8 h-8 rounded-lg bg-primary/15">
          <FileText className="w-4 h-4 text-primary" />
        </div>
        <h1 className="text-base font-bold text-foreground tracking-tight">
          PDF Merge Pro
        </h1>
        <span className="hidden sm:block text-xs text-muted-foreground ml-1">
          Select pages, merge, download
        </span>
      </div>
    </header>
  )
}
