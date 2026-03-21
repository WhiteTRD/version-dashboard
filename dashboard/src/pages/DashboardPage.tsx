import channelsJson from '@data/channels.json'
import skillsJson from '@data/skills.json'
import pipelinesJson from '@data/pipelines.json'
import videosJson from '@data/videos.json'
import type { Channel, Skill, Pipeline, Video } from '@/types'

const channels = channelsJson.channels as Channel[]
const skills = skillsJson.skills as unknown as Skill[]
const pipelines = pipelinesJson.pipelines as Pipeline[]
const videos = videosJson.videos as Video[]

export default function DashboardPage() {
  const inProgress = videos.filter(v => v.status === 'in_progress')
  const stuck = videos.filter(v => {
    if (v.status !== 'in_progress') return false
    const step = v.steps[v.current_step_id]
    if (!step?.started_at) return false
    const started = new Date(step.started_at).getTime()
    const now = Date.now()
    return now - started > 48 * 60 * 60 * 1000
  })

  const stats = [
    { label: 'CHANNELS', value: channels.length },
    { label: 'SKILLS', value: skills.length },
    { label: 'PIPELINES', value: pipelines.length },
    { label: 'VIDEOS', value: videos.length },
  ]

  return (
    <div className="fade-in">
      {/* Stats Row */}
      <div className="flex gap-px mb-8" style={{ background: 'var(--border)' }}>
        {stats.map(s => (
          <div
            key={s.label}
            className="flex-1 p-4 text-center"
            style={{ background: 'var(--bg-widget)' }}
          >
            <div className="text-xl" style={{ color: 'var(--text-high)' }}>{s.value}</div>
            <div className="uppercase-label mt-1">{s.label}</div>
          </div>
        ))}
      </div>

      {/* In Progress */}
      <section className="mb-8">
        <div className="uppercase-label mb-3">
          In Progress
          <span className="ml-2" style={{ color: 'var(--text-muted)' }}>({inProgress.length})</span>
        </div>
        {inProgress.length === 0 ? (
          <div className="dim text-[11px]">No videos in progress.</div>
        ) : (
          <div className="space-y-2 stagger-children">
            {inProgress.map((v, i) => {
              const totalSteps = Object.keys(v.steps).length
              const doneSteps = Object.values(v.steps).filter(s => s.status === 'done').length
              return (
                <div key={v.id} className="wf scanner">
                  <div className="quick-item">
                    <span className="quick-item-index">{String(i + 1).padStart(2, '0')}</span>
                    <div className="flex-1 min-w-0">
                      <div className="text-[12px] truncate" style={{ color: 'var(--text-high)' }}>{v.title}</div>
                      <div className="text-[10px] mt-0.5" style={{ color: 'var(--text-dim)' }}>
                        Step: {v.current_step_id}
                        <span className="mx-2">|</span>
                        Priority: {v.priority}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="blink inline-block w-1.5 h-1.5 rounded-full" style={{ background: 'var(--status-progress)' }} />
                      <span className="text-[11px]" style={{ color: 'var(--text-dim)' }}>
                        {doneSteps}/{totalSteps}
                      </span>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      {/* Stuck Videos */}
      <section>
        <div className="uppercase-label mb-3">
          Stuck Videos (48h+)
          <span className="ml-2" style={{ color: 'var(--status-failed)' }}>({stuck.length})</span>
        </div>
        {stuck.length === 0 ? (
          <div className="dim text-[11px]">No stuck videos.</div>
        ) : (
          <div className="space-y-2 stagger-children">
            {stuck.map((v, i) => (
              <div key={v.id} className="wf wf-danger">
                <div className="quick-item">
                  <span className="quick-item-index" style={{ color: 'var(--status-failed)' }}>
                    {String(i + 1).padStart(2, '0')}
                  </span>
                  <div className="flex-1 min-w-0">
                    <div className="text-[12px] truncate" style={{ color: 'var(--text-high)' }}>{v.title}</div>
                    <div className="text-[10px] mt-0.5" style={{ color: 'var(--status-failed)' }}>
                      Stuck at: {v.current_step_id}
                    </div>
                  </div>
                  <span className="tag badge-failed">STUCK</span>
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
