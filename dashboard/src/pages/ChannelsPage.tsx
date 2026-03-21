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
    <div className="fade-in">
      <div className="uppercase-label mb-4">
        Channels
        <span className="ml-2 muted">({channels.length})</span>
      </div>
      <div className="space-y-2 stagger-children">
        {channels.map((ch, i) => {
          const chPipelines = pipelines.filter(p => ch.pipeline_ids.includes(p.id))
          const chVideos = videos.filter(v => v.channel_id === ch.id)
          const expanded = expandedId === ch.id

          return (
            <div key={ch.id} className="wf scanner">
              <div className="wf-header">
                <div className="flex items-center gap-2">
                  <span style={{ color: 'var(--text-muted)' }}>{String(i + 1).padStart(2, '0')}</span>
                  <span style={{ color: 'var(--text-high)' }}>{ch.name}</span>
                </div>
                <div className="flex items-center gap-3">
                  <span>{chPipelines.length} PL</span>
                  <span>{chVideos.length} VD</span>
                  <button
                    onClick={(e) => { e.stopPropagation(); handleDelete(ch.id) }}
                    className="btn-danger btn"
                    title="Delete channel"
                  >
                    DEL
                  </button>
                </div>
              </div>
              <div
                className="quick-item"
                onClick={() => setExpandedId(expanded ? null : ch.id)}
              >
                <span className="quick-item-index">{expanded ? '-' : '+'}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-[11px]" style={{ color: 'var(--text-primary)' }}>
                    {ch.niche}
                    <span className="mx-2" style={{ color: 'var(--text-muted)' }}>|</span>
                    {ch.language}
                    <span className="mx-2" style={{ color: 'var(--text-muted)' }}>|</span>
                    <span style={{ color: 'var(--text-dim)' }}>{ch.youtube_handle}</span>
                  </div>
                </div>
              </div>
              {expanded && (
                <div className="wf-body" style={{ borderTop: '1px solid var(--border)' }}>
                  <div className="text-[11px] mb-2" style={{ color: 'var(--text-dim)' }}>{ch.description}</div>
                  <div className="space-y-1 text-[11px]">
                    <div>
                      <span className="muted">Handle:</span>{' '}
                      <span style={{ color: 'var(--text-primary)' }}>{ch.youtube_handle}</span>
                    </div>
                    <div>
                      <span className="muted">Tags:</span>{' '}
                      <span style={{ color: 'var(--text-primary)' }}>{ch.settings.default_tags.join(', ')}</span>
                    </div>
                    <div>
                      <span className="muted">Target Duration:</span>{' '}
                      <span style={{ color: 'var(--text-primary)' }}>{ch.settings.target_duration_minutes}min</span>
                    </div>
                    <div className="flex items-center gap-1 mt-2">
                      <span className="muted">Colors:</span>
                      {ch.settings.brand_colors.map(c => (
                        <span
                          key={c}
                          className="inline-block w-3 h-3"
                          style={{ backgroundColor: c, border: '1px solid var(--border)' }}
                        />
                      ))}
                    </div>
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
