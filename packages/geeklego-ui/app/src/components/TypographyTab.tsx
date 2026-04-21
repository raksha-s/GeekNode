import type { TypographyClass } from '../types.ts'

interface Props {
  classes: TypographyClass[]
  onChange: (updated: TypographyClass[]) => void
}

const FONT_SIZE_TOKENS = ['var(--font-size-10)', 'var(--font-size-11)', 'var(--font-size-12)', 'var(--font-size-14)', 'var(--font-size-16)', 'var(--font-size-20)', 'var(--font-size-24)', 'var(--font-size-28)', 'var(--font-size-32)', 'var(--font-size-36)', 'var(--font-size-40)', 'var(--font-size-48)', 'var(--font-size-56)', 'var(--font-size-64)', 'var(--font-size-72)', 'var(--font-size-80)', 'var(--font-size-96)']
const FONT_WEIGHT_TOKENS = ['var(--font-weight-thin)', 'var(--font-weight-light)', 'var(--font-weight-regular)', 'var(--font-weight-medium)', 'var(--font-weight-semibold)', 'var(--font-weight-bold)', 'var(--font-weight-extrabold)']
const LINE_HEIGHT_TOKENS = ['var(--line-height-none)', 'var(--line-height-tight)', 'var(--line-height-snug)', 'var(--line-height-normal)', 'var(--line-height-relaxed)', 'var(--line-height-loose)', 'var(--line-height-xl)', 'var(--line-height-2xl)', 'var(--line-height-3xl)', 'var(--line-height-4xl)', 'var(--line-height-5xl)']
const LETTER_SPACING_TOKENS = ['var(--letter-spacing-tightest)', 'var(--letter-spacing-tighter)', 'var(--letter-spacing-tight)', 'var(--letter-spacing-normal)', 'var(--letter-spacing-wide)', 'var(--letter-spacing-wider)', 'var(--letter-spacing-widest)', 'var(--letter-spacing-loose)', 'var(--letter-spacing-loosest)']
const FONT_FAMILY_TOKENS = ['var(--font-family-sans)', 'var(--font-family-mono)']

function shortToken(v: string): string {
  return v.replace(/var\(--[\w-]+-/, '').replace(')', '')
}

// Group classes by prefix (display, heading, body, etc.)
function groupClasses(classes: TypographyClass[]): Record<string, TypographyClass[]> {
  const groups: Record<string, TypographyClass[]> = {}
  for (const cls of classes) {
    const parts = cls.name.replace('text-', '').split('-')
    const group = parts[0]
    if (!groups[group]) groups[group] = []
    groups[group].push(cls)
  }
  return groups
}

function TypeRow({
  cls,
  onUpdate,
  onDelete,
}: {
  cls: TypographyClass
  onUpdate: (updated: TypographyClass) => void
  onDelete: () => void
}) {
  const isCode = cls.fontFamily.includes('mono')

  // Resolve numeric weight for preview
  const weightLabel = shortToken(cls.fontWeight)
  const weightNum =
    weightLabel === 'extrabold' ? 800
    : weightLabel === 'bold' ? 700
    : weightLabel === 'semibold' ? 600
    : weightLabel === 'medium' ? 500
    : weightLabel === 'light' ? 300
    : weightLabel === 'thin' ? 100
    : 400

  const sizeNum = parseInt(cls.fontSize.replace('var(--font-size-', '').replace(')', ''), 10) || 16

  return (
    <div
      className="overflow-hidden mb-3 group"
      style={{
        borderRadius: 14,
        border: '1px solid rgba(255,255,255,0.07)',
        background: 'var(--surface-1)',
        boxShadow: 'inset 0 1px 0 rgba(255,255,255,0.04), 0 2px 8px rgba(0,0,0,0.35)',
      }}
    >
      {/* Preview area */}
      <div
        className="px-6 flex items-center"
        style={{
          minHeight: 72,
          background: 'linear-gradient(to bottom, #0f0f0f, #0a0a0a)',
          fontFamily: isCode ? "'JetBrains Mono', monospace" : "'Inter', sans-serif",
          fontSize: `clamp(11px, ${sizeNum}px, 52px)`,
          fontWeight: weightNum,
          textTransform: cls.textTransform as any ?? 'none',
          color: '#d4d4d4',
          letterSpacing: 'normal',
        }}
      >
        The quick brown fox — {cls.name}
      </div>

      {/* Controls bar */}
      <div
        className="flex flex-wrap gap-3 items-center px-5 py-3"
        style={{
          borderTop: '1px solid rgba(255,255,255,0.05)',
          background: 'rgba(255,255,255,0.015)',
        }}
      >
        {/* Class name badge */}
        <span
          className="font-mono flex-shrink-0"
          style={{
            fontSize: 11,
            padding: '3px 8px',
            borderRadius: 6,
            background: 'rgba(99,102,241,0.12)',
            color: '#818cf8',
            border: '1px solid rgba(99,102,241,0.2)',
            minWidth: 140,
          }}
        >.{cls.name}</span>

        {/* Controls */}
        {[
          { label: 'Size', key: 'fontSize' as const, tokens: FONT_SIZE_TOKENS },
          { label: 'Weight', key: 'fontWeight' as const, tokens: FONT_WEIGHT_TOKENS },
          { label: 'Line-h', key: 'lineHeight' as const, tokens: LINE_HEIGHT_TOKENS },
          { label: 'Spacing', key: 'letterSpacing' as const, tokens: LETTER_SPACING_TOKENS },
          { label: 'Family', key: 'fontFamily' as const, tokens: FONT_FAMILY_TOKENS },
        ].map(({ label, key, tokens }) => (
          <div key={key} className="flex items-center gap-1.5">
            <label style={{ fontSize: 10, textTransform: 'uppercase', letterSpacing: '0.06em', color: '#525252', fontWeight: 500 }}>{label}</label>
            <select
              value={cls[key]}
              onChange={e => onUpdate({ ...cls, [key]: e.target.value })}
              className="gl-select"
              style={{ fontSize: 11, padding: '3px 8px' }}
            >
              {tokens.map(t => <option key={t} value={t}>{shortToken(t)}</option>)}
            </select>
          </div>
        ))}

        <button
          onClick={onDelete}
          className="ml-auto opacity-0 group-hover:opacity-100 transition-all text-xs"
          style={{ color: '#6b7280', background: 'none', border: 'none', cursor: 'pointer', padding: '2px 6px', borderRadius: 6 }}
          onMouseEnter={e => {
            (e.currentTarget as HTMLElement).style.color = '#f87171'
            ;(e.currentTarget as HTMLElement).style.background = 'rgba(248,113,113,0.08)'
          }}
          onMouseLeave={e => {
            (e.currentTarget as HTMLElement).style.color = '#6b7280'
            ;(e.currentTarget as HTMLElement).style.background = 'none'
          }}
        >✕ remove</button>
      </div>
    </div>
  )
}

export default function TypographyTab({ classes, onChange }: Props) {
  const groups = groupClasses(classes)

  const updateClass = (name: string, updated: TypographyClass) => {
    onChange(classes.map(c => c.name === name ? updated : c))
  }

  const deleteClass = (name: string) => {
    onChange(classes.filter(c => c.name !== name))
  }

  const addNewClass = (group: string) => {
    const newClass: TypographyClass = {
      name: `text-${group}-new`,
      fontFamily: 'var(--font-family-sans)',
      fontSize: 'var(--font-size-14)',
      fontWeight: 'var(--font-weight-regular)',
      lineHeight: 'var(--line-height-normal)',
      letterSpacing: 'var(--letter-spacing-normal)',
    }
    onChange([...classes, newClass])
  }

  return (
    <div className="overflow-y-auto h-full">
      <div className="px-6 py-6 max-w-4xl">
        {/* Page header */}
        <div className="mb-7">
          <h2 style={{ fontSize: 16, fontWeight: 600, color: '#f0f0f0', margin: 0, letterSpacing: '-0.01em' }}>
            Typography Classes
          </h2>
          <p style={{ fontSize: 12, color: '#6b7280', marginTop: 4 }}>
            {classes.length} utility classes · Click dropdowns to edit token references
          </p>
        </div>

        {Object.entries(groups).map(([groupName, items]) => (
          <div key={groupName} className="mb-8">
            {/* Group heading */}
            <div className="flex items-center gap-3 mb-4">
              <h3 style={{ fontSize: 12, fontWeight: 600, color: '#c0c0c0', textTransform: 'capitalize', margin: 0 }}>
                {groupName}
              </h3>
              <div style={{ flex: 1, height: 1, background: 'rgba(255,255,255,0.05)' }} />
              <span style={{ fontSize: 11, color: '#3f3f3f' }}>{items.length} classes</span>
              <button
                onClick={() => addNewClass(groupName)}
                style={{
                  fontSize: 12,
                  color: '#818cf8',
                  background: 'none',
                  border: 'none',
                  cursor: 'pointer',
                  padding: '2px 6px',
                  borderRadius: 6,
                }}
                onMouseEnter={e => {
                  (e.currentTarget as HTMLElement).style.color = '#a5b4fc'
                  ;(e.currentTarget as HTMLElement).style.background = 'rgba(99,102,241,0.08)'
                }}
                onMouseLeave={e => {
                  (e.currentTarget as HTMLElement).style.color = '#818cf8'
                  ;(e.currentTarget as HTMLElement).style.background = 'none'
                }}
              >+ add</button>
            </div>

            {items.map(cls => (
              <TypeRow
                key={cls.name}
                cls={cls}
                onUpdate={updated => updateClass(cls.name, updated)}
                onDelete={() => deleteClass(cls.name)}
              />
            ))}
          </div>
        ))}
      </div>
    </div>
  )
}
