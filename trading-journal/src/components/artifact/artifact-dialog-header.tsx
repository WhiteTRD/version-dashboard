"use client"

import type { ReactNode } from "react"
import { XIcon } from "lucide-react"

import { Button } from "@/components/ui/button"
import { DialogDescription, DialogTitle } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

type ArtifactDialogHeaderProps = {
  title: string
  subtitle?: string
  meta?: ReactNode
  actions?: ReactNode
  titleId?: string
  subtitleId?: string
  onClose: () => void
  className?: string
}

function ArtifactDialogHeader({
  title,
  subtitle,
  meta,
  actions,
  titleId,
  subtitleId,
  onClose,
  className,
}: ArtifactDialogHeaderProps) {
  return (
    <header
      data-slot="artifact-dialog-header"
      className={cn(
        "artifact-surface-header sticky z-20 border-b border-border/70 bg-popover/90 px-5 py-4 backdrop-blur-xl sm:px-6",
        className,
      )}
    >
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0 space-y-2">
          <DialogTitle id={titleId} className="text-lg font-semibold tracking-tight text-foreground">
            {title}
          </DialogTitle>
          {subtitle ? (
            <DialogDescription id={subtitleId} className="max-w-3xl text-sm text-muted-foreground">
              {subtitle}
            </DialogDescription>
          ) : null}
          {meta ? <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">{meta}</div> : null}
        </div>

        <div className="flex flex-wrap items-center justify-end gap-2">
          {actions}
          <Button
            type="button"
            variant="ghost"
            size="icon-sm"
            aria-label="Close artifact dialog"
            className="shrink-0"
            onClick={onClose}
          >
            <XIcon />
          </Button>
        </div>
      </div>
    </header>
  )
}

export { ArtifactDialogHeader }
export type { ArtifactDialogHeaderProps }
