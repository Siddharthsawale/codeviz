import { NextRequest, NextResponse } from 'next/server';
import Anthropic from '@anthropic-ai/sdk';

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || '',
});

export async function POST(request: NextRequest) {
  try {
    const { code, language, context } = await request.json();

    if (!code || !language) {
      return NextResponse.json(
        { error: 'Code and language are required' },
        { status: 400 }
      );
    }

    if (!process.env.ANTHROPIC_API_KEY) {
      return NextResponse.json(
        { error: 'AI API key not configured' },
        { status: 500 }
      );
    }

    // Analyze code with Claude
    const prompt = `You are an expert code reviewer and software engineer. Analyze the following ${language} code and provide:

1. Code quality assessment (1-10 scale)
2. Specific suggestions for improvement
3. Security vulnerabilities (if any)
4. Performance optimizations
5. Best practices recommendations

Format your response as JSON with this structure:
{
  "quality": <number 1-10>,
  "suggestions": [
    {
      "type": "error" | "warning" | "info" | "success",
      "message": "<description>",
      "line": <line number>,
      "severity": <1-5>,
      "recommendation": "<how to fix>"
    }
  ],
  "security": [
    {
      "type": "sql-injection" | "xss" | "insecure-random" | "hardcoded-secret" | "other",
      "severity": "critical" | "high" | "medium" | "low",
      "message": "<description>",
      "line": <line number>,
      "recommendation": "<how to fix>"
    }
  ],
  "performance": [
    {
      "message": "<optimization suggestion>",
      "line": <line number>,
      "impact": "high" | "medium" | "low"
    }
  ],
  "summary": "<brief overall assessment>"
}

Code to analyze:
\`\`\`${language}
${code}
\`\`\`

${context ? `Context: ${context}` : ''}

Respond ONLY with valid JSON, no markdown formatting or code blocks.`;

    const message = await anthropic.messages.create({
      model: 'claude-3-5-sonnet-20241022',
      max_tokens: 4000,
      messages: [
        {
          role: 'user',
          content: prompt,
        },
      ],
    });

    const content = message.content[0];
    if (content.type !== 'text') {
      throw new Error('Unexpected response type from Claude');
    }

    // Parse JSON response
    let analysis;
    try {
      // Remove any markdown code blocks if present
      const jsonText = content.text.replace(/```json\n?/g, '').replace(/```\n?/g, '').trim();
      analysis = JSON.parse(jsonText);
    } catch (parseError) {
      // If parsing fails, create a fallback response
      analysis = {
        quality: 7,
        suggestions: [
          {
            type: 'info',
            message: 'AI analysis completed. Review the code for best practices.',
            line: 1,
            severity: 2,
            recommendation: 'Continue following coding best practices',
          },
        ],
        security: [],
        performance: [],
        summary: content.text.substring(0, 200),
      };
    }

    return NextResponse.json(analysis);
  } catch (error: any) {
    console.error('AI analysis error:', error);
    return NextResponse.json(
      {
        error: error.message || 'Failed to analyze code',
        quality: 5,
        suggestions: [],
        security: [],
        performance: [],
        summary: 'AI analysis unavailable',
      },
      { status: 500 }
    );
  }
}
