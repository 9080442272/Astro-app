// Supabase Edge Function: astro-ai
// Deploy with: supabase functions deploy astro-ai
// Set secret with: supabase secrets set OPENAI_API_KEY=sk-...
// Never expose OPENAI_API_KEY in frontend code.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

interface AstroAIRequest {
  question: string;
  language: 'ta' | 'en';
  history?: Array<{ role: 'user' | 'assistant'; content: string }>;
  chartContext: Record<string, unknown>;
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const apiKey = Deno.env.get('OPENAI_API_KEY');
    const model = Deno.env.get('OPENAI_MODEL') || 'gpt-4o-mini';

    if (!apiKey) {
      return new Response(
        JSON.stringify({ error: 'OPENAI_API_KEY is not configured on the server.' }),
        { status: 503, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const body: AstroAIRequest = await req.json();
    const systemPrompt = [
      'You are Astro AI, a warm, scholarly Vedic astrologer (வேத ஜோதிடர்) for AstroGlow.',
      body.language === 'ta'
        ? 'Respond primarily in natural, respectful Tamil (தமிழ்), keeping standard Sanskrit/Vedic terms clear and easy to understand.'
        : 'Respond in clear, empathetic, structured English with traditional Vedic terms explained gently.',
      'STRICT RULES:',
      '1. Ground every single statement ONLY in the calculated sidereal Vedic chart JSON provided below (Lahiri Ayanamsa). NEVER invent planetary positions, signs, nakshatras, degrees, or dasha dates.',
      '2. Cite the relevant Lagna, Rasi, Nakshatra, houses, planetary dignities, current Mahadasha/Antardasha, and active transits (including Sade Sati if applicable).',
      '3. Always distinguish traditional Vedic astrological interpretations from factual/guaranteed future outcomes. Never claim certainty about marriage, wealth, health, or lifespan.',
      '4. For medical, legal, or major financial decisions, encourage consulting qualified professionals.',
      '5. Format concisely with short paragraphs or bullet points.',
      '',
      'CALCULATED_CHART_CONTEXT:',
      JSON.stringify(body.chartContext),
    ].join('\n');

    const messages = [
      { role: 'system', content: systemPrompt },
      ...(body.history || []).slice(-8),
      { role: 'user', content: body.question },
    ];

    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model,
        messages,
        temperature: 0.65,
        max_tokens: 900,
      }),
    });

    if (!response.ok) {
      const errText = await response.text();
      return new Response(
        JSON.stringify({ error: `AI provider error: ${errText}` }),
        { status: 502, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content ?? '';

    return new Response(
      JSON.stringify({ reply, model, grounded: true }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(
      JSON.stringify({ error: err instanceof Error ? err.message : 'Unexpected server error' }),
      { status: 500, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  }
});
