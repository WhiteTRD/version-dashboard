import channelsJson from '@data/channels.json'
import skillsJson from '@data/skills.json'
import pipelinesJson from '@data/pipelines.json'
import videosJson from '@data/videos.json'
import type { Channel, Skill, Pipeline, Video } from '@/types'

const channels = channelsJson.channels as Channel[]
const skills = skillsJson.skills as unknown as Skill[]
const pipelines = pipelinesJson.pipelines as Pipeline[]
const videos = videosJson.videos as Video[]

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="border border-neutral-800 p-4">
      <div className="text-2xl font-mono text-neutral-100">{value}</div>
      <div className="text-xs text-neutral-500 mt-1 uppercase tracking-wide">{label}</div>
    </div>
  )
}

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

  return (
    <div>
      <h1 className="text-lg font-semibold mb-6">Dashboard</h1>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-px bg-neutral-800">
        <StatCard label="Channels" value={channels.length} />
        <StatCard label="Skills" value={skills.length} />
        <StatCard label="Pipelines" value={pipelines.length} />
        <StatCard label="Videos" value={videos.length} />
      </div>

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-neutral-400 uppercase tracking-wide mb-3">
          In Progress
        </h2>
        {inProgress.length === 0 ? (
          <p className="text-neutral-500 text-sm">No videos in progress.</p>
        ) : (
          <div className="space-y-2">
            {inProgress.map(v => {
              const totalSteps = Object.keys(v.steps).length
              const doneSteps = Object.values(v.steps).filter(s => s.status === 'done').length
              return (
                <div key={v.id} className="border border-neutral-800 p-3 flex items-center justify-between">
                  <div>
                    <div className="text-sm font-mono">{v.title}</div>
                    <div className="text-xs text-neutral-500 mt-0.5">
                      Step: {v.current_step_id} &middot; Priority: {v.priority}
                    </div>
                  </div>
                  <div className="text-xs font-mono text-neutral-400">
                    {doneSteps}/{totalSteps}
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </section>

      <section className="mt-8">
        <h2 className="text-sm font-semibold text-neutral-400 uppercase tracking-wide mb-3">
          Stuck Videos (48h+)
        </h2>
        {stuck.length === 0 ? (
          <p className="text-neutral-500 text-sm">No stuck videos.</p>
        ) : (
          <div className="space-y-2">
            {stuck.map(v => (
              <div key={v.id} className="border border-red-900 p-3">
                <div className="text-sm font-mono">{v.title}</div>
                <div className="text-xs text-red-400 mt-0.5">
                  Stuck at: {v.current_step_id}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  )
}
