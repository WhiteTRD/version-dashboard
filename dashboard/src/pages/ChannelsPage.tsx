import { useState } from 'react'
import channelsJson from '@data/channels.json'
import pipelinesJson from '@data/pipelines.json'
import videosJson from '@data/videos.json'
import type { Channel, Pipeline, Video } from '@/types'

const channels = channelsJson.channels as Channel[]
const pipelines = pipelinesJson.pipelines as Pipeline[]
const videos = videosJson.videos as Video[]

export default function ChannelsPage() {
  const [expandedId, setExpandedId] = useState<string | null>(null)

  function handleDelete(id: string) {
    console.log(`[delete] channel: ${id}`)
  }

  return (
    <div>
      <h1 className="text-lg font-semibold mb-6">Channels</h1>
      <div className="space-y-2">
        {channels.map(ch => {
          const chPipelines = pipelines.filter(p => ch.pipeline_ids.includes(p.id))
          const chVideos = videos.filter(v => v.channel_id === ch.id)
          const expanded = expandedId === ch.id

          return (
            <div key={ch.id} className="border border-neutral-800">
              <div
                className="p-3 flex items-center justify-between cursor-pointer hover:bg-neutral-900"
                onClick={() => setExpandedId(expanded ? null : ch.id)}
              >
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-mono truncate">{ch.name}</div>
                  <div className="text-xs text-neutral-500 mt-0.5">
                    {ch.niche} &middot; {ch.language} &middot; {chPipelines.length} pipeline(s) &middot; {chVideos.length} video(s)
                  </div>
                </div>
                <div className="flex items-center gap-3 ml-3">
                  <span className="text-neutral-600 text-xs">{expanded ? '−' : '+'}</span>
                  <button
                    onClick={e => { e.stopPropagation(); handleDelete(ch.id) }}
                    className="text-neutral-600 hover:text-red-500 text-xs"
                    title="Delete channel"
                  >
                    ×
                  </button>
                </div>
              </div>
              {expanded && (
                <div className="border-t border-neutral-800 p-3 text-xs text-neutral-400 space-y-2">
                  <p>{ch.description}</p>
                  <div className="font-mono">
                    <span className="text-neutral-500">Handle:</span> {ch.youtube_handle}
                  </div>
                  <div className="font-mono">
                    <span className="text-neutral-500">Tags:</span> {ch.settings.default_tags.join(', ')}
                  </div>
                  <div className="font-mono">
                    <span className="text-neutral-500">Target duration:</span> {ch.settings.target_duration_minutes}min
                  </div>
                  <div className="flex gap-1 mt-1">
                    {ch.settings.brand_colors.map(c => (
                      <span key={c} className="w-4 h-4 inline-block border border-neutral-700" style={{ backgroundColor: c }} />
                    ))}
                  </div>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
}
