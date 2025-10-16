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
    const { healthRecords, patientInfo } = await req.json();
    
    if (!healthRecords || healthRecords.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No health records provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const LOVABLE_API_KEY = Deno.env.get('LOVABLE_API_KEY');
    if (!LOVABLE_API_KEY) {
      throw new Error('LOVABLE_API_KEY is not configured');
    }

    const systemPrompt = `You are a medical AI assistant that creates concise clinical summaries for doctors.
Analyze the patient's health records and create a professional medical summary.

Include:
1. Patient Overview (age, chronic conditions, allergies if available)
2. Recent Vital Signs Trends
3. Symptom Patterns
4. Significant Findings
5. Recommended Actions or Follow-ups

Format the summary in a clear, structured manner suitable for physician review.

Return JSON with this structure:
{
  "summary": "comprehensive clinical summary text",
  "keyFindings": ["finding 1", "finding 2"],
  "vitalsTrends": "analysis of vital signs over time",
  "recommendations": ["recommendation 1", "recommendation 2"],
  "urgencyLevel": "routine|priority|urgent"
}`;

    const userPrompt = `Generate a doctor summary for:
Patient Info: ${JSON.stringify(patientInfo || {})}
Health Records: ${JSON.stringify(healthRecords)}`;

    console.log('Generating doctor summary...');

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
      throw new Error('AI summary generation failed');
    }

    const data = await response.json();
    const summary = JSON.parse(data.choices[0].message.content);

    console.log('Doctor summary generated');

    return new Response(
      JSON.stringify(summary),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );

  } catch (error) {
    console.error('Error in generate-doctor-summary:', error);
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
