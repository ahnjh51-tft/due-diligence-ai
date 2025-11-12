import { storage } from './storage';

export interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

export interface OpenAIResponse {
  answer: string;
  sources: string[];
  confidence: 'high' | 'medium' | 'low';
}

export const testApiKey = async (apiKey: string): Promise<boolean> => {
  try {
    const response = await fetch('https://api.openai.com/v1/models', {
      headers: {
        'Authorization': `Bearer ${apiKey}`,
      },
    });
    return response.ok;
  } catch (error) {
    console.error('API key test failed:', error);
    return false;
  }
};

export const askQuestion = async (
  question: string,
  context: string
): Promise<OpenAIResponse> => {
  const apiKey = storage.getApiKey();
  
  if (!apiKey) {
    throw new Error('OpenAI API key not configured');
  }

  const systemPrompt = `You are a financial due diligence expert. Analyze the provided financial data and answer questions accurately. Always cite specific data sources and provide confidence scores.

When answering:
1. Give a direct, professional answer
2. List specific data sources (e.g., "Income Statement Q3 2024, Row 15")
3. Include relevant numbers and calculations
4. Rate your confidence as high/medium/low based on data availability
5. If data is missing, clearly state what's needed

Context:
${context}`;

  try {
    const response = await fetch('https://api.openai.com/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Authorization': `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({
        model: 'gpt-4',
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: question },
        ],
        temperature: 0.7,
        max_tokens: 1000,
      }),
    });

    if (!response.ok) {
      throw new Error(`OpenAI API error: ${response.status}`);
    }

    const data = await response.json();
    const answer = data.choices[0].message.content;

    // Extract sources and confidence from the response
    const sources = extractSources(answer);
    const confidence = extractConfidence(answer);

    return {
      answer,
      sources,
      confidence,
    };
  } catch (error) {
    console.error('OpenAI API call failed:', error);
    throw error;
  }
};

const extractSources = (answer: string): string[] => {
  const sources: string[] = [];
  const sourcePatterns = [
    /Income Statement/gi,
    /Balance Sheet/gi,
    /Cash Flow Statement/gi,
    /Q[1-4] \d{4}/gi,
    /\d{4} Q[1-4]/gi,
  ];

  sourcePatterns.forEach(pattern => {
    const matches = answer.match(pattern);
    if (matches) {
      matches.forEach(match => {
        if (!sources.includes(match)) {
          sources.push(match);
        }
      });
    }
  });

  return sources;
};

const extractConfidence = (answer: string): 'high' | 'medium' | 'low' => {
  const lowerAnswer = answer.toLowerCase();
  
  if (lowerAnswer.includes('high confidence') || lowerAnswer.includes('confident')) {
    return 'high';
  }
  
  if (lowerAnswer.includes('medium confidence') || lowerAnswer.includes('moderately confident')) {
    return 'medium';
  }
  
  if (lowerAnswer.includes('low confidence') || lowerAnswer.includes('uncertain') || lowerAnswer.includes('missing data')) {
    return 'low';
  }
  
  // Default to medium if no explicit confidence stated
  return 'medium';
};
