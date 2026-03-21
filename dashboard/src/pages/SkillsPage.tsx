import { useState } from 'react'
import skillsJson from '@data/skills.json'
import type { Skill } from '@/types'

const skills = skillsJson.skills as unknown as Skill[]

const allTags = Array.from(new Set(skills.flatMap(s => s.tags))).sort()

export default function SkillsPage() {
  const [activeTag, setActiveTag] = useState<string | null>(null)

  const filtered = activeTag
    ? skills.filter(s => s.tags.includes(activeTag))
    : skills

  function handleDelete(id: string) {
    console.log(`[delete] skill: ${id}`)
  }

  return (
    <div>
      <h1 className="text-lg font-semibold mb-4">Skills</h1>

      <div className="flex flex-wrap gap-1 mb-6">
        <button
          onClick={() => setActiveTag(null)}
          className={`text-xs px-2 py-0.5 border ${
            activeTag === null
              ? 'border-emerald-500 text-emerald-400'
              : 'border-neutral-700 text-neutral-500 hover:text-neutral-300'
          }`}
        >
          all
        </button>
        {allTags.map(tag => (
          <button
            key={tag}
            onClick={() => setActiveTag(tag === activeTag ? null : tag)}
            className={`text-xs px-2 py-0.5 border ${
              activeTag === tag
                ? 'border-emerald-500 text-emerald-400'
                : 'border-neutral-700 text-neutral-500 hover:text-neutral-300'
            }`}
          >
            {tag}
          </button>
        ))}
      </div>

      <div className="space-y-2">
        {filtered.map(skill => (
          <div key={skill.id} className="border border-neutral-800 p-3">
            <div className="flex items-start justify-between">
              <div className="flex-1 min-w-0">
                <div className="text-sm font-mono">{skill.name}</div>
                <div className="text-xs text-neutral-500 mt-1">{skill.description}</div>
                <div className="flex flex-wrap gap-1 mt-2">
                  {skill.tags.map(t => (
                    <span key={t} className="text-[10px] px-1.5 py-0.5 border border-neutral-700 text-neutral-400">
                      {t}
                    </span>
                  ))}
                </div>
                <div className="text-[10px] text-neutral-600 font-mono mt-2">
                  v{skill.version} &middot; in: {Object.keys(skill.input_schema).join(', ')} &middot; out: {Object.keys(skill.output_schema).join(', ')}
                </div>
              </div>
              <button
                onClick={() => handleDelete(skill.id)}
                className="text-neutral-600 hover:text-red-500 text-xs ml-3"
                title="Delete skill"
              >
                ×
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
