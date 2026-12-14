import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

dotenv.config();

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const app = express();
app.use(cors());
app.use(express.json({ limit: '2mb' }));

const PORT = process.env.PORT || 3001;
const BASE = (process.env.BLYNK_BASE_URL || 'https://blynk.cloud').replace(/\/$/, '');

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'guava-precision-api',
    blynkConfigured: Boolean(process.env.BLYNK_AUTH_TOKEN)
  });
});

// Read BH1750 light readings from Blynk. Keep the auth token on the server.
app.get('/api/blynk/read', async (_req, res) => {
  const token = process.env.BLYNK_AUTH_TOKEN;
  if (!token) {
    return res.status(503).json({ error: 'ยังไม่ได้ตั้งค่า BLYNK_AUTH_TOKEN ใน Environment Variables' });
  }

  const outsidePin = process.env.BLYNK_VPIN_OUTSIDE || 'V0';
  const insidePin = process.env.BLYNK_VPIN_INSIDE || 'V1';

  try {
    const readPin = async (pin) => {
      const response = await fetch(
        `${BASE}/external/api/get?token=${encodeURIComponent(token)}&${encodeURIComponent(pin)}`
      );
      const body = await response.text();
      if (!response.ok) throw new Error(`Blynk ${pin}: HTTP ${response.status} ${body}`);
      const value = Number(body);
      if (!Number.isFinite(value)) throw new Error(`ค่า ${pin} จาก Blynk ไม่ใช่ตัวเลข: ${body}`);
      return value;
    };

    const [outside, inside] = await Promise.all([readPin(outsidePin), readPin(insidePin)]);
    res.json({
      outside,
      inside,
      source: 'blynk',
      receivedAt: new Date().toISOString(),
      pins: { outside: outsidePin, inside: insidePin }
    });
  } catch (error) {
    res.status(502).json({ error: error.message || 'อ่านข้อมูลจาก Blynk ไม่สำเร็จ' });
  }
});

// Endpoint for a future direct ESP32 HTTP integration.
app.post('/api/sensor', (req, res) => {
  const outside = Number(req.body?.outside);
  const inside = Number(req.body?.inside);
  if (!Number.isFinite(outside) || !Number.isFinite(inside) || outside <= 0 || inside < 0) {
    return res.status(400).json({ error: 'ต้องส่ง outside > 0 และ inside >= 0 เป็นตัวเลข' });
  }
  res.json({
    ok: true,
    outside,
    inside,
    rla: (inside / outside) * 100,
    source: 'esp32-http',
    receivedAt: new Date().toISOString()
  });
});

// Vercel serves the built frontend from the configured output directory (public).
// Keep static serving and app.listen only for local `npm start` usage.
if (!process.env.VERCEL) {
  const publicPath = path.join(__dirname, 'public');
  app.use(express.static(publicPath));
  app.get('*', (_req, res) => res.sendFile(path.join(publicPath, 'index.html')));
  app.listen(PORT, () => console.log(`Guava web/API listening on port ${PORT}`));
}

export default app;
