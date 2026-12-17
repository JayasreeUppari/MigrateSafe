// Quick manual test for groq.js chatJson
// Usage: GROQ_API_KEY=your_key GROQ_MODEL=llama-3.3-70b-versatile node test-groq.js

require('dotenv').config({ path: './.env' });
const { chatJson } = require('./src/services/groq');

async function test() {
  const result = await chatJson({
    system: 'You are a JSON-only responder.',
    user: 'Return {"status":"ok"} only.'
  });
  console.log(result);
}

test();