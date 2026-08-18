import { useEffect, useState } from 'react'
import {
  FileText, Puzzle, Users, MessageSquare, BookOpen, Landmark, ChartColumn, Globe, Clock,
} from 'lucide-react'
import { api } from '../../api/client'
import Alert from '../../components/ui/Alert.jsx'
import Skeleton from '../../components/ui/Skeleton.jsx'

const CHART_COLORS = ['var(--color-chart-1)', 'var(--color-chart-2)', 'var(--color-chart-3)', 'var(--color-chart-4)', 'var(--color-chart-5)', 'var(--color-chart-6)']

const FALLBACK_TOPICS = [
  { topic: 'Government', count: 13, percentage: 85 },
  { topic: 'Agriculture', count: 2, percentage: 12 },
  { topic: 'Healthcare', count: 0, percentage: 3 },
]

export default function AdminOverview() {
  const [data, setData] = useState(null)
  const [analytics, setAnalytics] = useState(null)
  const [error, setError] = useState('')

  useEffect(() => {
    Promise.all([api.admin.dashboard(), api.admin.analytics()])
      .then(([d, a]) => { setData(d); setAnalytics(a) })
      .catch((e) => setError(e.message))
  }, [])

  if (error) return <div className="docs-page"><Alert tone="error">{error}</Alert></div>
  if (!data || !analytics) return (
    <div className="docs-page">
      <div className="ov-skeleton-grid">
        {[1, 2, 3, 4].map((i) => <Skeleton key={i} height={120} />)}
      </div>
      <Skeleton height={180} />
    </div>
  )

  const docCount = data?.documents_total ?? 0
  const indexedCount = data?.documents_indexed ?? 0
  const indexedPct = docCount ? Math.round((indexedCount / docCount) * 100) : 0
  const chunkCount = data?.total_chunks ?? 0
  const userCount = data?.total_users ?? 0
  const questionCount = data?.total_questions ?? 0
  const latencyMs = analytics?.avg_response_ms ?? 0

  const topics = (analytics?.topics && analytics.topics.length
    ? analytics.topics
    : FALLBACK_TOPICS
  ).map((t) => ({ ...t, percentage: t.percentage ?? t.count ?? 0 }))

  const langEntries = analytics?.language_usage ? Object.entries(analytics.language_usage) : []
  const langs = langEntries.length
    ? langEntries.map(([language, count]) => ({ language, count }))
    : [{ language: 'English', count: docCount }]

  const days = analytics?.daily_questions ?? []
  const chartMax = Math.max(1, ...days.map((d) => d.count))

  const activity = data?.recent_activity ?? []

  return (
    <div className="docs-page">
      <header className="page-header">
        <div>
          <h1>Dashboard Overview</h1>
          <p className="sub">Welcome back! Here&apos;s what&apos;s happening in GramAI</p>
        </div>
      </header>

      <div className="ov-kpi-grid">
        <div className="ov-kpi ov-kpi-green">
          <div className="ov-kpi-icon" aria-hidden="true"><FileText size={26} /></div>
          <div className="ov-kpi-body">
            <div className="ov-kpi-value">{docCount}</div>
            <div className="ov-kpi-label">Documents</div>
            <div className="ov-kpi-delta">{indexedPct}% indexed</div>
          </div>
        </div>

        <div className="ov-kpi ov-kpi-teal">
          <div className="ov-kpi-icon" aria-hidden="true"><Puzzle size={26} /></div>
          <div className="ov-kpi-body">
            <div className="ov-kpi-value">{chunkCount}</div>
            <div className="ov-kpi-label">Knowledge chunks</div>
            <div className="ov-kpi-delta">{indexedCount} docs indexed</div>
          </div>
        </div>

        <div className="ov-kpi ov-kpi-gold">
          <div className="ov-kpi-icon" aria-hidden="true"><Users size={26} /></div>
          <div className="ov-kpi-body">
            <div className="ov-kpi-value">{userCount}</div>
            <div className="ov-kpi-label">Total users</div>
            <div className="ov-kpi-delta">active / 7d</div>
          </div>
        </div>

        <div className="ov-kpi ov-kpi-orange">
          <div className="ov-kpi-icon" aria-hidden="true"><MessageSquare size={26} /></div>
          <div className="ov-kpi-body">
            <div className="ov-kpi-value">{questionCount}</div>
            <div className="ov-kpi-label">Questions asked</div>
            <div className="ov-kpi-delta">{latencyMs}ms avg response</div>
          </div>
        </div>
      </div>

      <div className="ov-grid">
        <div className="dash-panel ov-panel">
          <h3><BookOpen size={18} aria-hidden="true" /> Knowledge Base Health</h3>
          <div className="ov-indexed-ring" style={{ '--pct': indexedPct }}>
            <div className="ov-ring-inner">
              <span className="ov-ring-pct">{indexedPct}%</span>
              <span className="ov-ring-label">Indexed</span>
            </div>
          </div>
          <div className="ov-status-bar">
            <div className="ov-status-seg" style={{ width: `${indexedPct}%`, background: 'var(--color-chart-1)' }} />
          </div>
          <div className="ov-legend">
            <span className="ov-legend-item"><span className="ov-legend-dot" style={{ background: 'var(--color-chart-1)' }} /> Indexed</span>
            <span className="ov-legend-item"><span className="ov-legend-dot" style={{ background: 'var(--color-neutral-200)' }} /> Pending</span>
          </div>
        </div>

        <div className="dash-panel ov-panel">
          <h3><Landmark size={18} aria-hidden="true" /> Question Topics</h3>
          <div className="ov-topics">
            {topics.map((t, i) => (
              <div key={t.topic} className="ov-topic-row">
                <span className="ov-topic-name">{t.topic}</span>
                <div className="ov-topic-track">
                  <div
                    className="ov-topic-fill"
                    style={{ width: `${Math.min(100, t.percentage)}%`, background: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                </div>
                <span className="ov-topic-pct">{Math.round(t.percentage)}%</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="ov-grid">
        <div className="dash-panel ov-panel">
          <h3><ChartColumn size={18} aria-hidden="true" /> Questions — Last 7 Days</h3>
          <div className="ov-chart">
            {days.length ? days.map((d) => (
              <div key={d.date} className="ov-chart-col">
                <span className="ov-chart-value">{d.count}</span>
                <div className="ov-chart-track">
                  <div
                    className="ov-chart-bar"
                    style={{ height: `${Math.max(4, (d.count / chartMax) * 100)}%`, background: 'var(--color-chart-1)' }}
                  />
                </div>
                <span className="ov-chart-label">{new Date(d.date).toLocaleDateString([], { weekday: 'short' })}</span>
              </div>
            )) : <p className="typing">No questions in the last 7 days.</p>}
          </div>
        </div>

        <div className="dash-panel ov-panel">
          <h3><Globe size={18} aria-hidden="true" /> Document Languages</h3>
          <div className="ov-langs">
            {langs.map((l, i) => (
              <div key={l.language} className="ov-lang-row">
                <span className="ov-lang-name">{l.language}</span>
                <div className="ov-lang-track">
                  <div
                    className="ov-lang-fill"
                    style={{ width: `${Math.min(100, l.percentage)}%`, background: CHART_COLORS[i % CHART_COLORS.length] }}
                  />
                </div>
                <span className="ov-lang-count">{l.count}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      <div className="dash-panel ov-panel">
        <h3><Clock size={18} aria-hidden="true" /> Recent Activity</h3>
        {activity.length ? (
          <div className="ov-activity">
            {activity.map((a, i) => (
              <div key={i} className="ov-activity-item">
                <span className="ov-activity-time">{a.time ?? ''}</span>
                <span>{a.text ?? a.description ?? a.action ?? ''}</span>
              </div>
            ))}
          </div>
        ) : <p className="typing">Activity data will appear here.</p>}
      </div>
    </div>
  )
}