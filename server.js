
import express from 'express';
import cors from 'cors';

const app = express();

app.use(cors());
app.use(express.json({ limit: '2mb' }));

const BASE = (process.env.BLYNK_BASE_URL || 'https://blynk.cloud').replace(/\/$/, '');

app.get('/api/health', (_req, res) => {
  res.json({
    ok: true,
    service: 'guava-precision-api',
    blynkConfigured: Boolean(process.env.BLYNK_AUTH_TOKEN)
  });
});

// อ่านค่า Datastream จาก Blynk Cloud
app.get('/api/blynk/read', async (_req, res) => {
  const token = process.env.BLYNK_AUTH_TOKEN;

  if (!token) {
    return res.status(503).json({
      error: 'ยังไม่ได้ตั้งค่า BLYNK_AUTH_TOKEN'
    });
  }

  const outsidePin = process.env.BLYNK_VPIN_OUTSIDE || 'V0';
  const insidePin = process.env.BLYNK_VPIN_INSIDE || 'V1';

  try {
    const readPin = async (pin) => {
      const response = await fetch(
        `${BASE}/external/api/get?token=${encodeURIComponent(token)}&${encodeURIComponent(pin)}`
      );

      const body = await response.text();

      if (!response.ok) {
        throw new Error(`Blynk ${pin}: HTTP ${response.status} ${body}`);
      }

      const value = Number(body);

      if (!Number.isFinite(value)) {
        throw new Error(`ค่า ${pin} จาก Blynk ไม่ใช่ตัวเลข: ${body}`);
      }

      return value;
    };

    const [outside, inside] = await Promise.all([
      readPin(outsidePin),
      readPin(insidePin)
    ]);

    res.json({
      outside,
      inside,
      source: 'blynk',
      receivedAt: new Date().toISOString(),
      pins: {
        outside: outsidePin,
        inside: insidePin
      }
    });
  } catch (error) {
    res.status(502).json({
      error: error.message
    });
  }
});

// รับข้อมูลจาก ESP32
app.post('/api/sensor', (req, res) => {
  const outside = Number(req.body?.outside);
  const inside = Number(req.body?.inside);

  if (
    !Number.isFinite(outside) ||
    !Number.isFinite(inside) ||
    outside <= 0 ||
    inside < 0
  ) {
    return res.status(400).json({
      error: 'ต้องส่ง outside > 0 และ inside >= 0 เป็นตัวเลข'
    });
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

export default app;
