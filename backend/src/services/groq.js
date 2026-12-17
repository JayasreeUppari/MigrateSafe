/**
 * chatJson({ system, user })
 *
 * POST https://api.groq.com/openai/v1/chat/completions
 * Authorization: Bearer <GROQ_API_KEY>, model: <GROQ_MODEL>,
 * temperature 0.2, response_format { type: "json_object" }, timeout 15s.
 *
 * Returns parsed JSON object from choices[0].message.content.
 * Throws nothing — caller handles result/status/message.
 */
async function chatJson({ system, user }) {
  const apiKey = process.env.GROQ_API_KEY || '';
  const model = process.env.GROQ_MODEL || '';

  if (!apiKey || !model) {
    return { status: 'error', message: 'Missing required environment variables GROQ_API_KEY and GROQ_MODEL' };
  }

  const url = 'https://api.groq.com/openai/v1/chat/completions';
  const body = {
    model,
    messages: [
      { role: 'system', content: system },
      { role: 'user', content: user },
    ],
  };

  const payload = {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${apiKey}`,
      'Response-Transform': 'response-format=json_object',
    },
    body: JSON.stringify(body),
  };

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 15000); // 15 s

  try {
    const res = await fetch(url, { ...payload, signal: controller.signal });

    clearTimeout(timeoutId);

    if (res.status === 429) {
      return { status: 429, message: 'Rate limit exceeded. Please retry later.' };
    }

    if (res.status === 502) {
      return { status: 502, message: 'Groq API returned bad gateway. Service may be down.' };
    }

    if (!res.ok) {
      const errorText = await res.text();
      console.error('Groq API Error:', errorText);

      return {
        status: res.status,
        message: errorText
      };
    }

    let text = await res.text();

    try {
      const parsed = JSON.parse(text);
      const content = parsed?.choices?.[0]?.message?.content;
      if (content === undefined || content === null) {
        return { status: 502, message: 'Invalid response: missing choices[0].message.content' };
      }
      const json = JSON.parse(content);
      if (typeof json !== 'object' || Array.isArray(json)) {
        return { status: 502, message: 'Response is not a valid JSON object' };
      }
      return json;
    } catch (parseErr) {
      return { status: 502, message: 'Failed to parse the API response as JSON' };
    }
  } catch (err) {
    clearTimeout(timeoutId);
    if (err.name === 'AbortError') {
      return { status: 504, message: 'Request timed out after 15 seconds' };
    }
    return { status: 503, message: err.message || 'An unexpected error occurred while contacting Groq API' };
  }
}

module.exports = { chatJson };