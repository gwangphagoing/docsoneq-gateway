import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { verifyB2CToken } from './middlewares/auth';
import { routeLLM } from './services/llmRouter';

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

app.use(cors());
app.use(express.json());

// 헬스 체크
app.get('/health', (req, res) => {
  res.json({ status: 'Docs ONEQ Gateway is running' });
});

// 메인 라우팅 (B2C 클라이언트 API 엔드포인트)
app.post('/api/v1/docsoneq/chat', verifyB2CToken, async (req, res) => {
  try {
    const { instruction, cvd } = req.body;
    
    if (!instruction) {
      return res.status(400).json({ error: "instruction parameter is required" });
    }

    // LLM 라우터에 요청 위임 (내부 프롬프트 엔진 통과)
    const result = await routeLLM(instruction, cvd);
    
    // 단순 JSON/Text 응답 반환
    res.send(result);
  } catch (error: any) {
    console.error('Gateway Error:', error.message);
    res.status(500).json({ error: "Internal Gateway Error: " + error.message });
  }
});

app.listen(PORT, () => {
  console.log(`🚀 Docs ONEQ Gateway Server started on http://localhost:${PORT}`);
});
