import pipelinesJson from '@data/pipelines.json'
import type { Pipeline } from '@/types'

const pipelines = pipelinesJson.pipelines as Pipeline[]

const stepColors: Record<string, { border: string; color: string }> = {
  ai:     { border: 'var(--step-ai)',     color: 'var(--step-ai)' },
  manual: { border: 'var(--step-manual)', color: 'var(--step-manual)' },
  review: { border: 'var(--step-review)', color: 'var(--step-review)' },
}

function handleDelete(id: string) {
  console.log(`[delete] pipeline: ${id}`)
}

export default function PipelinesPage() {
  return (
    <div className="fade-in">
      <div className="uppercase-label mb-4">
        Pipelines
        <span className="ml-2 muted">({pipelines.length})</span>
      </div>
      <div className="space-y-4 stagger-children">
        {pipelines.map((pipeline, idx) => (
          <div key={pipeline.id} className="wf scanner">
            <div className="wf-header">
              <div className="flex items-center gap-2">
                <span style={{ color: 'var(--text-muted)' }}>{String(idx + 1).padStart(2, '0')}</span>
                <span style={{ color: 'var(--text-high)' }}>{pipeline.name}</span>
              </div>
              <div className="flex items-center gap-2">
                <span>{pipeline.steps.length} STEPS</span>
                <span>~{pipeline.steps.reduce((s, st) => s + st.estimated_minutes, 0)}MIN</span>
                <button
                  onClick={() => handleDelete(pipeline.id)}
                  className="btn btn-danger"
                  title="Delete pipeline"
                >
                  DEL
                </button>
              </div>
            </div>
            <div className="wf-body">
              <div className="text-[11px] mb-2" style={{ color: 'var(--text-dim)' }}>{pipeline.description}</div>
              <div className="flex flex-wrap gap-1 mb-3">
                {pipeline.tags.map(t => (
                  <span key={t} className="tag">{t}</span>
                ))}
              </div>

              {/* Steps Chain */}
              <div className="flex items-center gap-0 overflow-x-auto py-2">
                {pipeline.steps.map((step, i) => {
                  const sc = stepColors[step.type] || { border: 'var(--border)', color: 'var(--text-dim)' }
                  return (
                    <div key={step.step_id} className="flex items-center shrink-0">
                      <div
                        className="px-3 py-2 text-[11px]"
                        style={{
                          border: `1px solid ${sc.border}`,
                          color: sc.color,
                          background: 'var(--bg)',
                        }}
                      >
                        <div>{step.name}</div>
                        <div className="text-[9px] mt-0.5" style={{ opacity: 0.6 }}>
                          {step.type.toUpperCase()}
                          <span className="mx-1">|</span>
                          {step.estimated_minutes}MIN
                        </div>
                      </div>
                      {i < pipeline.steps.length - 1 && (
                        <span className="step-connector">&rarr;</span>
                      )}
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
