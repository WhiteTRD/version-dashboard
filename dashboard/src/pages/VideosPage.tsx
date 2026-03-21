import videosJson from '@data/videos.json'
import pipelinesJson from '@data/pipelines.json'
import type { Video, Pipeline } from '@/types'

const videos = videosJson.videos as Video[]
const pipelines = pipelinesJson.pipelines as Pipeline[]

const statusColor: Record<string, string> = {
  done: 'bg-emerald-500',
  in_progress: 'bg-amber-500',
  pending: 'bg-neutral-700',
  failed: 'bg-red-500',
}

const statusText: Record<string, string> = {
  done: 'text-emerald-400',
  in_progress: 'text-amber-400',
  pending: 'text-neutral-500',
  failed: 'text-red-400',
}

function handleDelete(id: string) {
  console.log(`[delete] video: ${id}`)
}

export default function VideosPage() {
  return (
    <div>
      <h1 className="text-lg font-semibold mb-6">Videos</h1>
      <div className="space-y-3">
        {videos.map(video => {
          const pipeline = pipelines.find(p => p.id === video.pipeline_id)
          const stepIds = pipeline ? pipeline.steps.map(s => s.step_id) : Object.keys(video.steps)

          return (
            <div key={video.id} className="border border-neutral-800 p-4">
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-mono truncate">{video.title}</div>
                  <div className="text-xs text-neutral-500 mt-0.5">
                    {video.channel_id} &middot; {video.pipeline_id} &middot;{' '}
                    <span className={statusText[video.status] || 'text-neutral-500'}>
                      {video.status}
                    </span>
                    {video.priority === 'high' && (
                      <span className="text-red-400 ml-1">! high</span>
                    )}
                  </div>
                  <div className="text-xs text-neutral-600 mt-0.5">{video.description}</div>
                </div>
                <button
                  onClick={() => handleDelete(video.id)}
                  className="text-neutral-600 hover:text-red-500 text-xs ml-3"
                  title="Delete video"
                >
                  ×
                </button>
              </div>

              <div className="mt-3">
                <div className="text-[10px] text-neutral-500 mb-1 uppercase tracking-wide">Pipeline Progress</div>
                <div className="flex gap-0.5">
                  {stepIds.map(sid => {
                    const stepProgress = video.steps[sid]
                    const st = stepProgress?.status || 'pending'
                    const isActive = sid === video.current_step_id
                    return (
                      <div
                        key={sid}
                        className="flex-1 group relative"
                        title={`${sid}: ${st}`}
                      >
                        <div
                          className={`h-1.5 ${statusColor[st] || 'bg-neutral-700'} ${
                            isActive ? 'ring-1 ring-amber-400' : ''
                          }`}
                        />
                        <div className="text-[9px] font-mono text-neutral-600 mt-0.5 truncate">
                          {sid}
                        </div>
                      </div>
                    )
                  })}
                </div>
              </div>

              <div className="flex gap-1 mt-2">
                {video.metadata.tags.map(t => (
                  <span key={t} className="text-[10px] px-1.5 py-0.5 border border-neutral-700 text-neutral-500">
                    {t}
                  </span>
                ))}
              </div>

              <div className="text-[10px] text-neutral-600 font-mono mt-2">
                Due: {video.due_date} &middot; Created: {video.created_at.split('T')[0]}
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
