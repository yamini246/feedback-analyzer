import Groq from 'groq-sdk';

const groq = new Groq({ apiKey: process.env.GROQ_API_KEY });

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { feedback } = req.body;

  if (!feedback || feedback.trim().length < 10) {
    return res.status(400).json({ error: 'Please paste some feedback to analyze.' });
  }

  const prompt = `You are a product analyst. Analyze the following customer feedback and extract structured insights.

Feedback:
"""
${feedback}
"""

Respond with a raw JSON object (no markdown, no backticks, just JSON) with exactly these fields:
{
  "summary": "2-sentence overall summary of the feedback",
  "sentiment": {
    "positive": 40,
    "neutral": 20,
    "negative": 40
  },
  "top_complaints": [
    { "issue": "Issue title", "frequency": "high/medium/low", "detail": "One sentence detail" },
    { "issue": "Issue title", "frequency": "high/medium/low", "detail": "One sentence detail" },
    { "issue": "Issue title", "frequency": "high/medium/low", "detail": "One sentence detail" }
  ],
  "feature_requests": [
    { "request": "Feature name", "detail": "One sentence detail" },
    { "request": "Feature name", "detail": "One sentence detail" }
  ],
  "priority_fix": "One clear sentence on the single most important thing to fix first and why",
  "health_score": 72
}

Rules:
- sentiment values must add up to 100
- health_score is 0-100 (overall product health based on feedback tone)
- top_complaints should have 2-4 items
- feature_requests should have 1-3 items
- Be specific and actionable, not vague`;

  try {
    const completion = await groq.chat.completions.create({
      model: 'llama-3.1-8b-instant',
      messages: [{ role: 'user', content: prompt }],
      temperature: 0.4,
    });

    const text = completion.choices[0].message.content.trim();
    const jsonStart = text.indexOf('{');
    const jsonEnd = text.lastIndexOf('}') + 1;
    const data = JSON.parse(text.slice(jsonStart, jsonEnd));
    res.json(data);
  } catch (error) {
    console.error('Groq error:', error.message);
    res.status(500).json({ error: 'Something went wrong. Please try again.' });
  }
}
