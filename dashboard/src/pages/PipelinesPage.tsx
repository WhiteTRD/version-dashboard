import pipelinesJson from '@data/pipelines.json'
import type { Pipeline } from '@/types'

const pipelines = pipelinesJson.pipelines as Pipeline[]

const stepTypeStyles: Record<string, string> = {
  ai: 'border-emerald-700 text-emerald-400',
  manual: 'border-amber-700 text-amber-400',
  review: 'border-blue-700 text-blue-400',
}

function handleDelete(id: string) {
  console.log(`[delete] pipeline: ${id}`)
}

export default function PipelinesPage() {
  return (
    <div>
      <h1 className="text-lg font-semibold mb-6">Pipelines</h1>
      <div className="space-y-6">
        {pipelines.map(pipeline => (
          <div key={pipeline.id} className="border border-neutral-800 p-4">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="text-sm font-mono">{pipeline.name}</div>
                <div className="text-xs text-neutral-500 mt-0.5">{pipeline.description}</div>
                <div className="flex gap-1 mt-1">
                  {pipeline.tags.map(t => (
                    <span key={t} className="text-[10px] px-1.5 py-0.5 border border-neutral-700 text-neutral-400">
                      {t}
                    </span>
                  ))}
                </div>
              </div>
              <button
                onClick={() => handleDelete(pipeline.id)}
                className="text-neutral-600 hover:text-red-500 text-xs ml-3"
                title="Delete pipeline"
              >
                ×
              </button>
            </div>

            <div className="flex items-center gap-0 overflow-x-auto py-2">
              {pipeline.steps.map((step, i) => (
                <div key={step.step_id} className="flex items-center shrink-0">
                  <div className={`border px-3 py-2 text-xs ${stepTypeStyles[step.type] || 'border-neutral-700 text-neutral-400'}`}>
                    <div className="font-mono text-[11px]">{step.name}</div>
                    <div className="text-[10px] opacity-60 mt-0.5">
                      {step.type} &middot; {step.estimated_minutes}min
                    </div>
                  </div>
                  {i < pipeline.steps.length - 1 && (
                    <span className="text-neutral-600 mx-1 text-xs">&rarr;</span>
                  )}
                </div>
              ))}
            </div>

            <div className="text-[10px] text-neutral-600 font-mono mt-2">
              Total: ~{pipeline.steps.reduce((s, st) => s + st.estimated_minutes, 0)}min
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
