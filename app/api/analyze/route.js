import Anthropic from '@anthropic-ai/sdk';

const client = new Anthropic();

export async function POST(request) {
  try {
    const { jobTitle, region, currency, candidateExpectation, internalMin, internalMax, additionalContext } =
      await request.json();

    if (!jobTitle || !region || !candidateExpectation || !internalMin || !internalMax) {
      return Response.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const prompt = `You are an expert compensation consultant helping a recruiter craft a competitive salary offer.

Analyze the following hiring context and return a structured JSON recommendation.

Role: ${jobTitle}
Location / Region: ${region}
Currency: ${currency}
Candidate's Salary Expectation: ${Number(candidateExpectation).toLocaleString()} ${currency}
Internal Salary Range: ${Number(internalMin).toLocaleString()} – ${Number(internalMax).toLocaleString()} ${currency}
Additional Context: ${additionalContext || 'None provided'}

Using your knowledge of current compensation benchmarks for this role in this region, provide a recommendation that:
1. Is attractive to the candidate
2. Is aligned with the local market
3. Respects the internal budget where possible, while flagging if the budget is out of step with market reality

Return ONLY a valid JSON object with exactly this structure (no markdown, no explanation outside the JSON):
{
  "recommendedRange": { "min": <number>, "max": <number> },
  "marketPositioning": "<below_market|at_market|above_market>",
  "internalRangeAssessment": "<competitive|slightly_below_market|significantly_below_market|above_market>",
  "candidateExpectationAssessment": "<below_market|realistic|slightly_above_market|significantly_above_market>",
  "marketContext": "<2-3 sentences describing typical compensation for this role in this region>",
  "rationale": "<2-3 sentences explaining how the recommended range was derived>",
  "flags": [<array of string warnings, empty array if none>],
  "recommendation": "<1 paragraph actionable recommendation for the recruiter>"
}`;

    const message = await client.messages.create({
      model: 'claude-sonnet-4-6',
      max_tokens: 1024,
      messages: [{ role: 'user', content: prompt }],
    });

    const text = message.content[0].text.trim();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) {
      throw new Error('Model did not return valid JSON');
    }

    const result = JSON.parse(jsonMatch[0]);
    return Response.json(result);
  } catch (err) {
    console.error('Analyze error:', err);
    return Response.json(
      { error: err.message || 'Failed to generate recommendation' },
      { status: 500 }
    );
  }
}
