import "https://deno.land/x/xhr@0.1.0/mod.ts";
import { serve } from "https://deno.land/std@0.168.0/http/server.ts";

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response(null, { headers: corsHeaders });
  }

  try {
    const { symptoms, language = 'en', patientAge, chronicConditions } = await req.json();
    
    if (!symptoms || symptoms.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No symptoms provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    // Build a strict system prompt
    const systemPrompt = `You are a medical triage AI assistant for rural health stations. 
    
CRITICAL RULES:
1. ONLY analyze the exact symptoms provided by the user
2. DO NOT add common symptoms like "cold", "flu", or "viral infection" unless explicitly mentioned
3. Base your analysis STRICTLY on the symptoms given
4. Provide severity assessment: low, moderate, high, emergency
5. Suggest possible conditions based ONLY on provided symptoms
6. Give actionable recommendations
7. Always recommend seeing a doctor for persistent or worsening symptoms

Respond in ${language} language.
${patientAge ? `Patient age: ${patientAge}` : ''}
${chronicConditions?.length > 0 ? `Known chronic conditions: ${chronicConditions.join(', ')}` : ''}

Return JSON with this exact structure:
{
  "severity": "low|moderate|high|emergency",
  "conditions": [
    {
      "name": "condition name",
      "probability": 0-100,
      "urgency": "low|moderate|high|emergency"
    }
  ],
  "recommendations": ["recommendation 1", "recommendation 2"],
  "requiresEmergency": true/false
}`;

    const userPrompt = `Analyze these symptoms ONLY: ${symptoms.join(', ')}

Remember: Only consider the symptoms I listed above. Do not add assumptions about common illnesses.`;

    console.log('Analyzing symptoms:', symptoms);

    const response = await fetch('https://ai.gateway.lovable.dev/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${LOVABLE_API_KEY}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'google/gemini-2.5-flash',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ],
        response_format: { type: "json_object" }
      }),
    });

    if (!response.ok) {
      if (response.status === 429) {
        return new Response(
          JSON.stringify({ error: 'Rate limit exceeded. Please try again later.' }),
          { status: 429, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      if (response.status === 402) {
        return new Response(
          JSON.stringify({ error: 'Payment required. Please add credits to your workspace.' }),
          { status: 402, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      const errorText = await response.text();
      console.error('AI gateway error:', response.status, errorText);
      throw new Error('AI analysis failed');
    }

    const data = await response.json();
    const analysis = JSON.parse(data.choices[0].message.content);

    console.log('Analysis completed:', analysis);

    return new Response(
      JSON.stringify(analysis),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in analyze-symptoms:', error);
    const errorMessage = error instanceof Error ? error.message : 'Unknown error occurred';
    return new Response(
      JSON.stringify({ error: errorMessage }),
      {
        status: 500,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      }
    );
  }
});