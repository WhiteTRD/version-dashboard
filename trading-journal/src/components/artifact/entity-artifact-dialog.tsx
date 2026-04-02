"use client"

import { useEffect, useId, useState, type ReactNode } from "react"

import { ArtifactContextRail } from "@/components/artifact/artifact-context-rail"
import { ArtifactDialogHeader } from "@/components/artifact/artifact-dialog-header"
import { ScrollArea } from "@/components/ui/scroll-area"
import { Separator } from "@/components/ui/separator"
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs"
import { Dialog, DialogContent } from "@/components/ui/dialog"
import { cn } from "@/lib/utils"

type ArtifactTab = {
  value: string
  label: string
  content: ReactNode
}

type EntityArtifactDialogProps = {
  open: boolean
  title: string
  subtitle?: string
  meta?: ReactNode
  tabs: ArtifactTab[]
  rail: ReactNode
  actions?: ReactNode
  onOpenChange: (open: boolean) => void
}

function EntityArtifactDialog({
  open,
  title,
  subtitle,
  meta,
  tabs,
  rail,
  actions,
  onOpenChange,
}: EntityArtifactDialogProps) {
  const [activeTab, setActiveTab] = useState(tabs[0]?.value ?? "")
  const titleId = useId()
  const subtitleId = useId()

  useEffect(() => {
    if (tabs.length === 0) {
      if (activeTab !== "") {
        setActiveTab("")
      }

      return
    }

    if (!tabs.some((tab) => tab.value === activeTab)) {
      setActiveTab(tabs[0].value)
    }
  }, [activeTab, tabs])

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent
        showCloseButton={false}
        overlayClassName="artifact-surface-overlay"
        aria-labelledby={titleId}
        aria-describedby={subtitle ? subtitleId : undefined}
        className={cn(
          "artifact-surface-shell flex h-[var(--artifact-surface-max-height)] w-[min(1180px,calc(100vw-1rem))] max-w-none flex-col gap-0 overflow-hidden rounded-[28px] border-border/70 bg-popover/95 p-0 text-popover-foreground shadow-[0_30px_120px_rgba(2,6,23,0.65)] sm:w-[min(1180px,calc(100vw-2rem))]",
        )}
      >
        <ArtifactDialogHeader
          title={title}
          subtitle={subtitle}
          meta={meta}
          actions={actions}
          titleId={titleId}
          subtitleId={subtitleId}
          onClose={() => onOpenChange(false)}
        />

        <Separator />

        <div className="artifact-surface-body grid min-h-0 flex-1 lg:grid-cols-[minmax(0,1fr)_1px_minmax(19rem,20rem)]">
          <ScrollArea className="artifact-surface-pane min-h-0 border-b border-border/60 lg:border-b-0">
            <div className="flex min-h-0 flex-col gap-4 p-5 sm:p-6">
              <Tabs value={activeTab} onValueChange={(value) => setActiveTab(String(value))} className="min-h-0 flex-1 gap-4">
                <TabsList variant="line" className="w-full justify-start overflow-x-auto">
                  {tabs.map((tab) => (
                    <TabsTrigger key={tab.value} value={tab.value}>
                      {tab.label}
                    </TabsTrigger>
                  ))}
                </TabsList>

                {tabs.map((tab) => (
                  <TabsContent key={tab.value} value={tab.value} className="min-h-0">
                    {tab.content}
                  </TabsContent>
                ))}
              </Tabs>
            </div>
          </ScrollArea>

          <Separator orientation="vertical" className="hidden lg:block" />

          <ArtifactContextRail>{rail}</ArtifactContextRail>
        </div>
      </DialogContent>
    </Dialog>
  )
}

export { EntityArtifactDialog }
export type { ArtifactTab, EntityArtifactDialogProps }
