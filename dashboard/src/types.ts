export interface Channel {
  id: string
  name: string
  description: string
  youtube_url: string
  youtube_handle: string
  language: string
  niche: string
  pipeline_ids: string[]
  default_pipeline_id: string | null
  settings: {
    default_language: string
    default_tags: string[]
    brand_colors: string[]
    target_duration_minutes: number
  }
  created_at: string
  updated_at: string
}

export interface Skill {
  id: string
  name: string
  description: string
  prompt: string
  tags: string[]
  input_schema: Record<string, string>
  output_schema: Record<string, string>
  config: Record<string, unknown>
  version: number
  created_at: string
  updated_at: string
}

export interface PipelineStep {
  step_id: string
  skill_id: string | null
  name: string
  type: 'ai' | 'manual' | 'review'
  input_map?: Record<string, string>
  optional: boolean
  estimated_minutes: number
}

export interface Pipeline {
  id: string
  name: string
  description: string
  tags: string[]
  steps: PipelineStep[]
  created_at: string
  updated_at: string
}

export interface VideoStepProgress {
  status: 'pending' | 'in_progress' | 'done' | 'failed'
  started_at: string | null
  completed_at: string | null
  output: unknown
  notes: string
}

export interface Video {
  id: string
  title: string
  description: string
  channel_id: string
  pipeline_id: string
  status: 'pending' | 'in_progress' | 'done' | 'failed'
  current_step_id: string
  steps: Record<string, VideoStepProgress>
  metadata: { tags: string[] }
  priority: 'low' | 'medium' | 'high'
  due_date: string
  created_at: string
  updated_at: string
}
