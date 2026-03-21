# YouTube Pipeline Manager — TUI Workflow

## Overview

This project is a YouTube channel management system. Data lives in `data/` as JSON files. The Dashboard (`dashboard/`) is a static React site that reads these files at build time.

**You (Claude Code) are the Control Center.** You manage all entities by editing JSON files directly.

## Data Files

```
data/
  channels.json    — YouTube channels with pipeline assignments
  skills.json      — AI instruction definitions (reusable prompts)
  pipelines.json   — Ordered skill chains (workflows)
  videos.json      — Video projects with per-step progress
```

## Entity Operations

### Add a Channel
Edit `data/channels.json` → append to `channels[]` array:
```json
{
  "id": "slug-name",
  "name": "Display Name",
  "description": "...",
  "youtube_handle": "@handle",
  "language": "uk",
  "niche": "category",
  "pipeline_ids": ["pipeline-id"],
  "default_pipeline_id": "pipeline-id",
  "settings": {},
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}
```

### Add a Skill
Edit `data/skills.json` → append to `skills[]` array:
```json
{
  "id": "skill-slug",
  "name": "Skill Name",
  "description": "What this skill does",
  "prompt": "The AI instruction with {{variables}}",
  "tags": ["tag1", "tag2"],
  "input_schema": { "var_name": "type" },
  "output_schema": { "field": "type" },
  "config": { "temperature": 0.5 },
  "version": 1,
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}
```

### Add a Pipeline
Edit `data/pipelines.json` → append to `pipelines[]` array. Each step references a skill by `skill_id` (or null for manual/review steps).

### Add a Video
Edit `data/videos.json` → append to `videos[]` array. Initialize `steps` object with all pipeline step_ids set to `{ "status": "pending" }`.

### Advance a Video Step
Edit `data/videos.json` → find the video → update its `steps` object:
- Set current step to `"status": "done"`, add `completed_at`
- Set next step to `"status": "in_progress"`, add `started_at`
- Update `current_step_id` to the next step
- Update `updated_at`

### Delete an Entity
Remove the object from the corresponding array in the JSON file.

## Build & Deploy

```bash
cd dashboard && npm run build
```

The `dashboard/dist/` folder is deployed to Cloudflare Pages on `git push`.

## Conventions

- IDs are kebab-case slugs (e.g., `parse-historical-article`)
- Video IDs are prefixed: `vid_topic-name`
- Timestamps are ISO-8601 UTC
- Always update `updated_at` when modifying entities
- Pipeline step types: `ai` (skill-driven), `manual` (human), `review` (human approval)
- Video statuses: `idea` → `in_progress` → `review` → `done` → `published` → `archived`
- Step statuses: `pending` → `in_progress` → `done` | `skipped` | `failed`
