import { Doodle } from './Doodle'

const TABLES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]
const TABLE_COLORS = ['c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'c7', 'c8', 'c9', 'c10'] as const

type Props = {
  chartTable: number
  onSelect: (n: number) => void
  onLearn: (n: number) => void
  phrase: (table: number, step: number, lang: 'en') => string
}

export function ChartScreen({ chartTable, onSelect, onLearn, phrase }: Props) {
  const shownPerGroup = Math.min(chartTable, 4)
  const extraPerGroup = chartTable - shownPerGroup

  return (
    <div className="chart-screen">
      <div className="chart-header chart-hero">
        <div>
          <p className="eyebrow">Table chart • Visual learning</p>
          <h2>{chartTable} times table</h2>
          <p className="chart-sub">See the animal groups, count the drawings, and learn the pattern!</p>
        </div>
        <div className="chart-hero-right">
          <div className={`chart-hero-badge color-${TABLE_COLORS[chartTable - 1]}`}>
            <span className="chart-hero-doodle"><Doodle kind={chartTable} size={46} /></span>
            <span>{chartTable}s</span>
          </div>
          <button className="primary-btn" onClick={() => onLearn(chartTable)}>Learn this table →</button>
        </div>
      </div>

      <div className="chart-picker">
        {TABLES.map((n, i) => (
          <button
            key={n}
            className={`chart-pick doodle-pick color-${TABLE_COLORS[i]} ${chartTable === n ? 'selected' : ''}`}
            onClick={() => onSelect(n)}
            aria-pressed={chartTable === n}
            aria-label={`Show ${n} times table`}
            title={`${n} times table`}
          >
            <span className="chart-pick-doodle"><Doodle kind={n} size={40} /></span>
            <span className="chart-pick-num">{n}</span>
          </button>
        ))}
      </div>

      <div className="chart-concept">
        <div className="concept-card">
          <span className="concept-icon"><Doodle kind="groups" size={34} /></span>
          <div><strong>Groups</strong><p>{chartTable} animals in each group</p></div>
        </div>
        <div className="concept-card">
          <span className="concept-icon"><Doodle kind="add" size={34} /></span>
          <div><strong>Add again &amp; again</strong><p>Multiplication is repeated addition</p></div>
        </div>
        <div className="concept-card">
          <span className="concept-icon"><Doodle kind="count" size={34} /></span>
          <div><strong>Count by {chartTable}s</strong><p>{Array.from({ length: 5 }, (_, i) => chartTable * (i + 1)).join(', ')}...</p></div>
        </div>
      </div>

      <section className="chart-summary">
        <div className="chart-summary-head">
          <div>
            <p className="eyebrow">Quick summary</p>
            <h3>{chartTable} times table we are learning</h3>
          </div>
          <span className="summary-tip">Read it, then cover it and say it!</span>
        </div>
        <div className="chart-summary-wrap">
          <table className="chart-summary-table">
            <thead>
              <tr>
                <th>Times</th>
                <th>Add again &amp; again</th>
                <th>Answer</th>
              </tr>
            </thead>
            <tbody>
              {Array.from({ length: 10 }, (_, i) => i + 1).map((b) => {
                const addition = Array.from({ length: Math.min(b, 6) }, () => chartTable).join(' + ') + (b > 6 ? ' + …' : '')
                return (
                  <tr key={b}>
                    <td>
                      <span className="summary-eq">
                        <span>{chartTable}</span><span className="summary-op">×</span><span>{b}</span>
                      </span>
                    </td>
                    <td className="summary-add">{addition}</td>
                    <td><strong className="summary-answer">{chartTable * b}</strong></td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </section>

      <div className="chart-visual-grid">
        {Array.from({ length: 10 }, (_, i) => i + 1).map((b) => {
          const ans = chartTable * b
          const addition = Array.from({ length: Math.min(b, 6) }, () => chartTable).join(' + ') + (b > 6 ? ' + …' : '')
          return (
            <div key={b} className={`chart-vcard color-${TABLE_COLORS[(b - 1) % 10]}`}>
              <div className="chart-vcard-top">
                <span className="chart-vcard-step">{b}</span>
                <span className="chart-vcard-icon"><Doodle kind={chartTable} size={30} /></span>
                <p className="chart-vcard-eq">
                  <span className="cv-a">{chartTable}</span>
                  <span className="cv-op">×</span>
                  <span className="cv-b">{b}</span>
                  <span className="cv-op">=</span>
                  <span className="cv-ans">{ans}</span>
                </p>
              </div>

              <div className="chart-vcard-groups" aria-label={`${b} groups of ${chartTable}`}>
                {Array.from({ length: b }, (_, gi) => (
                  <span key={gi} className="chart-mini-group" title={`Group ${gi + 1}: ${chartTable}`}>
                    {Array.from({ length: shownPerGroup }, (_, ii) => (
                      <Doodle key={ii} kind={chartTable} size={22} />
                    ))}
                    {extraPerGroup > 0 && <span className="group-extra">+{extraPerGroup}</span>}
                  </span>
                ))}
              </div>

              <div className="chart-vcard-math">
                <p className="chart-vcard-add"><span className="mini-label">Add:</span> {addition} = <strong>{ans}</strong></p>
                <p className="chart-vcard-say">“{phrase(chartTable, b, 'en')}”</p>
              </div>
            </div>
          )
        })}
      </div>
    </div>
  )
}
