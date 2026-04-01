"use client"

import type { ReactNode } from "react"

import { ScrollArea } from "@/components/ui/scroll-area"
import { cn } from "@/lib/utils"

type ArtifactContextRailProps = {
  children: ReactNode
  className?: string
  contentClassName?: string
  ariaLabel?: string
}

function ArtifactContextRail({
  children,
  className,
  contentClassName,
  ariaLabel = "Artifact context rail",
}: ArtifactContextRailProps) {
  return (
    <aside
      aria-label={ariaLabel}
      className={cn(
        "artifact-surface-pane min-h-0 border-t border-border/60 bg-muted/10 lg:border-t-0",
        className,
      )}
    >
      <ScrollArea className="h-full min-h-0">
        <div className={cn("flex min-h-0 flex-col gap-4 p-5 sm:p-6", contentClassName)}>{children}</div>
      </ScrollArea>
    </aside>
  )
}

export { ArtifactContextRail }
export type { ArtifactContextRailProps }
