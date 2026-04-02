# YouTube Pipeline Manager — TUI Workflow

## Overview

This project is a YouTube channel management system. Data lives in `data/channels/` as one JSON file per channel. The Dashboard (`dashboard/`) is a static React+Vite site that reads these files at build time.

**You (Claude Code) are the Control Center.** You manage all entities by editing JSON files directly.

## Data Structure

```
data/channels/
  grand-archive.json   — Each channel file contains: info, skills[], pipelines[], videos[]
dashboard/             — React+Vite app, CORTEX terminal theme
```

Each channel JSON has this structure:
```json
{
  "id": "channel-slug",
  "name": "Channel Name",
  "skills": [...],
  "pipelines": [...],
  "videos": [...]
}
```

## Pipeline: Parse → Polish → TTS → Photo Improve → CapCut

Step IDs: `parse`, `polish`, `tts`, `photo-improve`, `capcut`

## Auto-Update Rules

**When you execute a pipeline step (parse, polish, etc.), you MUST automatically:**

1. Update the video's step status in the channel JSON:
   - Set completed step to `"status": "done"`, add `completed_at` timestamp
   - Set next step to `"status": "in_progress"`, add `started_at` timestamp
   - Update `current_step_id` to the next step
   - Update video `updated_at`
   - If first step (parse) on a new article → add new video entry with `parse: done`
   - If video status is `idea` → change to `in_progress`
2. Rebuild: `cd dashboard && npm run build`
3. Deploy: `npx wrangler pages deploy dashboard/dist --project-name=version-dashboard --commit-dirty=true`
4. Commit and push changes

**Example: after parsing an article**
→ Add video to channel JSON with `parse: done`, `current_step_id: polish`
→ Build → Deploy → Commit → Push

**Example: after polishing a script**
→ Update video: `polish: done`, `current_step_id: tts`
→ Build → Deploy → Commit → Push

## Adding a New Video (via Parse)

When parsing an article for a channel, add to that channel's `videos[]`:
```json
{
  "id": "vid_topic-name",
  "title": "Article Title",
  "description": "Short description",
  "status": "in_progress",
  "pipeline_id": "standard-video",
  "current_step_id": "polish",
  "source_url": "http://airwar.ru/...",
  "steps": {
    "parse": { "status": "done", "started_at": "ISO-8601", "completed_at": "ISO-8601" },
    "polish": { "status": "pending" },
    "tts": { "status": "pending" },
    "photo-improve": { "status": "pending" },
    "capcut": { "status": "pending" }
  },
  "created_at": "ISO-8601",
  "updated_at": "ISO-8601"
}
```

## Adding a New Channel

Create `data/channels/channel-slug.json` and add import in `dashboard/src/data.js`.

## Build & Deploy

```bash
cd dashboard && npm run build
npx wrangler pages deploy dashboard/dist --project-name=version-dashboard --commit-dirty=true
```

## Conventions

- IDs are kebab-case slugs
- Video IDs are prefixed: `vid_topic-name`
- Timestamps are ISO-8601 UTC
- Always update `updated_at` when modifying entities
- Step statuses: `pending` → `in_progress` → `done` | `skipped` | `failed`
- Video statuses: `idea` → `in_progress` → `done` → `published`
