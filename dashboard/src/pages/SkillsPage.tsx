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
    <div className="fade-in">
      <div className="uppercase-label mb-4">
        Skills
        <span className="ml-2 muted">({filtered.length})</span>
      </div>

      {/* Tag Filters */}
      <div className="flex flex-wrap gap-1 mb-6">
        <button
          onClick={() => setActiveTag(null)}
          className={`btn ${activeTag === null ? 'btn-active' : ''}`}
        >
          ALL
        </button>
        {allTags.map(tag => (
          <button
            key={tag}
            onClick={() => setActiveTag(tag === activeTag ? null : tag)}
            className={`btn ${activeTag === tag ? 'btn-active' : ''}`}
          >
            {tag}
          </button>
        ))}
      </div>

      {/* Skills List */}
      <div className="space-y-2 stagger-children">
        {filtered.map((skill, i) => (
          <div key={skill.id} className="wf">
            <div className="wf-header">
              <div className="flex items-center gap-2">
                <span style={{ color: 'var(--text-muted)' }}>{String(i + 1).padStart(2, '0')}</span>
                <span style={{ color: 'var(--text-high)' }}>{skill.name}</span>
                <span className="tag" style={{ marginLeft: '6px' }}>v{skill.version}</span>
              </div>
              <button
                onClick={() => handleDelete(skill.id)}
                className="btn btn-danger"
                title="Delete skill"
              >
                DEL
              </button>
            </div>
            <div className="wf-body">
              <div className="text-[11px] mb-2" style={{ color: 'var(--text-dim)' }}>{skill.description}</div>
              <div className="flex flex-wrap gap-1 mb-2">
                {skill.tags.map(t => (
                  <span key={t} className="tag">{t}</span>
                ))}
              </div>
              <div className="text-[10px]" style={{ color: 'var(--text-muted)' }}>
                IN: {Object.keys(skill.input_schema).join(', ')}
                <span className="mx-2">|</span>
                OUT: {Object.keys(skill.output_schema).join(', ')}
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
