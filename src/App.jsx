import { useState } from 'react'
import './App.css'

const EXAMPLE_FEEDBACK = `The app crashes every time I try to export my data. This has been happening for 2 weeks and no fix yet. Very frustrating.

The UI is clean and easy to navigate, love the new dashboard design.

Please add dark mode! So many users have been asking for this.

Onboarding was confusing - I had no idea what to do after signing up. Took me 30 minutes to figure out the basic features.

Customer support is excellent, they responded within an hour.

The mobile app is way too slow. Loading takes 10+ seconds on 4G. The desktop version is fine though.

Would love to see integrations with Slack and Notion. That would make this a 10/10 product.

Pricing feels too high for what you get compared to competitors.`

const FREQ_CONFIG = {
  high:   { label: 'High',   class: 'badge-high' },
  medium: { label: 'Medium', class: 'badge-medium' },
  low:    { label: 'Low',    class: 'badge-low' },
}

function HealthGauge({ score }) {
  const r = 54
  const circ = 2 * Math.PI * r
  const offset = circ - (score / 100) * circ
  const color = score >= 70 ? '#34d399' : score >= 40 ? '#fbbf24' : '#f87171'
  return (
    <div className="gauge-wrap">
      <svg width="130" height="130" viewBox="0 0 130 130">
        <circle cx="65" cy="65" r={r} fill="none" stroke="rgba(255,255,255,0.08)" strokeWidth="10" />
        <circle cx="65" cy="65" r={r} fill="none" stroke={color} strokeWidth="10"
          strokeDasharray={circ} strokeDashoffset={offset}
          strokeLinecap="round" transform="rotate(-90 65 65)"
          style={{ transition: 'stroke-dashoffset 1s ease' }} />
      </svg>
      <div className="gauge-text">
        <span className="gauge-score" style={{ color }}>{score}</span>
        <span className="gauge-label">/ 100</span>
      </div>
    </div>
  )
}

export default function App() {
  const [feedback, setFeedback] = useState('')
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const analyze = async () => {
    if (feedback.trim().length < 10) { setError('Please paste some feedback first.'); return }
    setLoading(true); setError(''); setResult(null)
    try {
      const res = await fetch('/api/analyze', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ feedback }),
      })
      const data = await res.json()
      if (!res.ok) throw new Error(data.error || 'Something went wrong')
      setResult(data)
    } catch (err) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  const reset = () => { setFeedback(''); setResult(null); setError('') }

  return (
    <div className="app">
      <div className="bg-orb orb1" />
      <div className="bg-orb orb2" />

      <div className="content">
        {!result ? (
          <div className="input-view">
            <div className="hero-text">
              <h1>Feedback <span className="gradient-text">Analyzer</span></h1>
              <p>Turn raw customer feedback into clear, actionable product insights using AI.</p>
            </div>

            <div className="glass-card input-card">
              <label className="input-label">Paste your feedback</label>
              <textarea
                className="feedback-input"
                placeholder="Drop in reviews, support tickets, survey responses — any raw feedback..."
                value={feedback}
                onChange={e => setFeedback(e.target.value)}
                rows={9}
              />
              <div className="input-meta">
                <span className="char-count">{feedback.length} characters</span>
                <button className="example-link" onClick={() => setFeedback(EXAMPLE_FEEDBACK)}>Load example →</button>
              </div>
              {error && <div className="error-msg">⚠ {error}</div>}
              <button className="analyze-btn" onClick={analyze} disabled={loading || feedback.trim().length < 10}>
                {loading
                  ? <span className="loading-content"><span className="spinner" />Analyzing...</span>
                  : <span>Analyze Feedback <span className="btn-arrow">→</span></span>}
              </button>
            </div>

            <p className="built-by">Built by <strong>Yamini Meshram</strong> · Claude Code · Groq AI</p>
          </div>
        ) : (
          <div className="results-view">
            <div className="results-header">
              <div className="results-title">
                <span className="pill">Analysis Complete</span>
                <h2>Here's what your users are saying</h2>
              </div>
              <button className="back-btn" onClick={reset}>← New Analysis</button>
            </div>

            <div className="results-grid">

              {/* Health + Summary row */}
              <div className="glass-card health-card">
                <div className="section-label">Product Health</div>
                <HealthGauge score={result.health_score} />
              </div>

              <div className="glass-card summary-card">
                <div className="section-label">Summary</div>
                <p className="summary-text">{result.summary}</p>
                <div className="sentiment-row">
                  <div className="sentiment-bar">
                    <div className="seg-pos" style={{ width: `${result.sentiment.positive}%` }} title={`Positive ${result.sentiment.positive}%`} />
                    <div className="seg-neu" style={{ width: `${result.sentiment.neutral}%` }} title={`Neutral ${result.sentiment.neutral}%`} />
                    <div className="seg-neg" style={{ width: `${result.sentiment.negative}%` }} title={`Negative ${result.sentiment.negative}%`} />
                  </div>
                  <div className="sentiment-legend">
                    <span className="leg-item"><span className="leg-dot pos" />{result.sentiment.positive}% positive</span>
                    <span className="leg-item"><span className="leg-dot neu" />{result.sentiment.neutral}% neutral</span>
                    <span className="leg-item"><span className="leg-dot neg" />{result.sentiment.negative}% negative</span>
                  </div>
                </div>
              </div>

              {/* Complaints */}
              <div className="glass-card complaints-card">
                <div className="section-label">🔥 Top Complaints</div>
                <div className="complaint-list">
                  {result.top_complaints.map((c, i) => {
                    const fc = FREQ_CONFIG[c.frequency] || FREQ_CONFIG.medium
                    return (
                      <div key={i} className="complaint-item">
                        <div className="complaint-top">
                          <span className="complaint-title">{c.issue}</span>
                          <span className={`badge ${fc.class}`}>{fc.label}</span>
                        </div>
                        <p className="complaint-detail">{c.detail}</p>
                      </div>
                    )
                  })}
                </div>
              </div>

              {/* Feature Requests + Priority */}
              <div className="right-stack">
                <div className="glass-card requests-card">
                  <div className="section-label">💡 Feature Requests</div>
                  <ul className="request-list">
                    {result.feature_requests.map((r, i) => (
                      <li key={i} className="request-item">
                        <span className="request-name">{r.request}</span>
                        <span className="request-detail">{r.detail}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="glass-card priority-card">
                  <div className="section-label">🎯 Priority Fix</div>
                  <p className="priority-text">{result.priority_fix}</p>
                </div>
              </div>

            </div>

            <p className="built-by">Built by <strong>Yamini Meshram</strong> · Claude Code · Groq AI</p>
          </div>
        )}
      </div>
    </div>
  )
}
