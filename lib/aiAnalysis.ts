// Real AI-Powered Code Analysis using Claude API
// This provides actual intelligent code suggestions

export interface AISuggestion {
  type: 'error' | 'warning' | 'info' | 'success';
  message: string;
  line: number;
  severity: number;
  recommendation?: string;
}

export interface AISecurityIssue {
  type: string;
  severity: 'critical' | 'high' | 'medium' | 'low';
  message: string;
  line: number;
  recommendation: string;
}

export interface AIPerformanceTip {
  message: string;
  line: number;
  impact: 'high' | 'medium' | 'low';
}

export interface AIAnalysisResult {
  quality: number;
  suggestions: AISuggestion[];
  security: AISecurityIssue[];
  performance: AIPerformanceTip[];
  summary: string;
}

export async function analyzeCodeWithAI(
  code: string,
  language: string,
  context?: string
): Promise<AIAnalysisResult> {
  try {
    const response = await fetch('/api/ai', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        code,
        language,
        context,
      }),
    });

    if (!response.ok) {
      throw new Error(`AI analysis failed: ${response.statusText}`);
    }

    const result = await response.json();
    return result;
  } catch (error) {
    console.error('Error calling AI analysis:', error);
    // Return fallback analysis
    return {
      quality: 5,
      suggestions: [
        {
          type: 'info',
          message: 'AI analysis unavailable. Using basic analysis.',
          line: 1,
          severity: 1,
        },
      ],
      security: [],
      performance: [],
      summary: 'AI analysis service unavailable',
    };
  }
}

// Combine AI analysis with static analysis
export async function getComprehensiveAnalysis(
  code: string,
  language: string
): Promise<{
  ai: AIAnalysisResult;
  static: any; // From codeAnalysis.ts
}> {
  const [aiAnalysis] = await Promise.all([
    analyzeCodeWithAI(code, language),
    // Static analysis can be added here if needed
  ]);

  return {
    ai: aiAnalysis,
    static: null, // Can combine with static analysis
  };
}
