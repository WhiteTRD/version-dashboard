import videosJson from '@data/videos.json'
import pipelinesJson from '@data/pipelines.json'
import type { Video, Pipeline } from '@/types'

const videos = videosJson.videos as Video[]
const pipelines = pipelinesJson.pipelines as Pipeline[]

const statusBarColors: Record<string, string> = {
  done: 'var(--status-done)',
  in_progress: 'var(--status-progress)',
  pending: 'var(--status-pending)',
  failed: 'var(--status-failed)',
}

const statusBadgeClass: Record<string, string> = {
  done: 'badge-done',
  in_progress: 'badge-progress',
  pending: 'badge-pending',
  failed: 'badge-failed',
}

function handleDelete(id: string) {
  console.log(`[delete] video: ${id}`)
}

export default function VideosPage() {
  return (
    <div className="fade-in">
      <div className="uppercase-label mb-4">
        Videos
        <span className="ml-2 muted">({videos.length})</span>
      </div>
      <div className="space-y-3 stagger-children">
        {videos.map((video, idx) => {
          const pipeline = pipelines.find(p => p.id === video.pipeline_id)
          const stepIds = pipeline ? pipeline.steps.map(s => s.step_id) : Object.keys(video.steps)

          return (
            <div key={video.id} className="wf scanner">
              <div className="wf-header">
                <div className="flex items-center gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>{String(idx + 1).padStart(2, '0')}</span>
                  <span style={{ color: 'var(--text-high)' }} className="truncate max-w-[400px]">{video.title}</span>
                  <span className={`tag ${statusBadgeClass[video.status] || ''}`}>{video.status.replace('_', ' ')}</span>
                  {video.priority === 'high' && (
                    <span className="tag badge-high">! HIGH</span>
                  )}
                </div>
                <button
                  onClick={() => handleDelete(video.id)}
                  className="btn btn-danger"
                  title="Delete video"
                >
                  DEL
                </button>
              </div>
              <div className="wf-body">
                <div className="text-[11px] mb-1" style={{ color: 'var(--text-dim)' }}>
                  {video.channel_id}
                  <span className="mx-2" style={{ color: 'var(--text-muted)' }}>|</span>
                  {video.pipeline_id}
                </div>
                <div className="text-[11px] mb-3" style={{ color: 'var(--text-dim)' }}>{video.description}</div>

                {/* Progress Bar */}
                <div className="mb-2">
                  <div className="uppercase-label mb-1">Pipeline Progress</div>
                  <div className="flex gap-[2px]">
                    {stepIds.map(sid => {
                      const stepProgress = video.steps[sid]
                      const st = stepProgress?.status || 'pending'
                      const isActive = sid === video.current_step_id
                      return (
                        <div
                          key={sid}
                          className={`progress-segment ${isActive ? 'active' : ''}`}
                          style={{ background: statusBarColors[st] || 'var(--status-pending)' }}
                          title={`${sid}: ${st}`}
                        />
                      )
                    })}
                  </div>
                  <div className="flex gap-[2px] mt-0.5">
                    {stepIds.map(sid => {
                      const isActive = sid === video.current_step_id
                      return (
                        <div
                          key={sid}
                          className="flex-1 text-[8px] truncate text-center"
                          style={{ color: isActive ? 'var(--text-high)' : 'var(--text-muted)' }}
                        >
                          {sid}
                        </div>
                      )
                    })}
                  </div>
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1 mb-2">
                  {video.metadata.tags.map(t => (
                    <span key={t} className="tag">{t}</span>
                  ))}
                </div>

                {/* Meta */}
                <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                  DUE: {video.due_date}
                  <span className="mx-2">|</span>
                  CREATED: {video.created_at.split('T')[0]}
                </div>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
