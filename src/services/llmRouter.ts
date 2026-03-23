import { generateBaseSystemPrompt } from './promptEngine';

export async function routeLLM(instruction: string, cvdData: string): Promise<string> {
  const apiKey = process.env.DOCSONEQ_MASTER_OPENAI_KEY;
  
  if (!apiKey || apiKey === 'sk-your-openai-master-api-key-here') {
    // Fallback Dummy Response for Testing local Gateway without API Key
    const isReplaceTitle = instruction.includes("조광현") && instruction.includes("주형호");
    return \`op: thinking
content: 게이트웨이 서버의 OpenAI 통합 연동 키가 아직 '.env' 에 등록되지 않아 임시 라우터 더미 값을 반환합니다. 

\${isReplaceTitle ? 'op: replace_paragraph\\nid: block_002\\nold_text: 지원자: 조광현\\nnew_text: 지원자: 주형호\\n\\n' : ''}op: message
content: 🌐 B2C Gateway Server 확인 완료: "\${instruction}" 명령 접수됨 (운영 API Key 미등록 상태)\`;
  }

  const systemPrompt = generateBaseSystemPrompt();
  const targetCvd = cvdData || \`yamlblocks:\\n  - id: block_001\\n    text: 샘플 블록\`;
  
  // 외부 LLM API(OpenAI) 라우팅
  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "Authorization": \`Bearer \${apiKey}\`
    },
    body: JSON.stringify({
      model: "gpt-4o-mini",
      messages: [
        { role: "system", content: systemPrompt },
        { role: "user", content: \`Current CVD:\\n\${targetCvd}\\n\\nUser Request: \${instruction}\` }
      ],
      temperature: 0.2
    })
  });

  if (!response.ok) {
    throw new Error(\`OpenAI API Error: \${response.status}\`);
  }

  const data = await response.json();
  return data.choices[0].message.content;
}
