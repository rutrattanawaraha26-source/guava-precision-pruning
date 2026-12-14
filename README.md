# Guava Precision Pruning System

เว็บแอป React + Vite พร้อม API Server สำหรับอ่านค่า Blynk IoT โดยเก็บ Auth Token ไว้ฝั่ง Server

## สิ่งที่มีในเวอร์ชันนี้
- หน้า Data Capture: อัปโหลดภาพ, เลือกทิศ, ปรับค่า Lux แบบ manual
- อ่านค่า Blynk Cloud ผ่าน Backend API
- คำนวณ RLA แบบเรียลไทม์
- หน้า Pruning Map: แผนภาพกิ่งแบบ interactive (ข้อมูลตัวอย่าง/ยังไม่ใช่ AI ตรวจภาพจริง)
- ปรับ COI และคำนวณ Pruning Score ตามน้ำหนักที่กำหนด
- Dashboard และประวัติใน Local Storage ของ browser
- รองรับมือถือและคอมพิวเตอร์

## การติดตั้ง
ต้องติดตั้ง Node.js รุ่น LTS ก่อน

```bash
npm install
```

คัดลอก `.env.example` เป็น `.env` แล้วใส่ Blynk Device Auth Token และ Virtual Pin ให้ตรงกับ Datastream ของคุณ

```bash
npm run dev
```

เปิดเว็บที่ URL ที่ Vite แสดง (ปกติ http://localhost:5173)

เปิดอีก Terminal แล้วรัน API:

```bash
npm run server
```

API จะทำงานที่ http://localhost:3001

สำหรับ build:

```bash
npm run build
```

## ตั้งค่า Blynk
1. สร้าง Template และ Device ใน Blynk Console
2. สร้าง Datastream แบบ Virtual Pin สำหรับค่า Lux Outside และ Lux Inside
3. ค่าเริ่มต้นใน `.env.example` คือ V0 = Lux Outside และ V1 = Lux Inside
4. นำ Device Auth Token มาใส่ใน `.env` ที่เครื่อง Server เท่านั้น
5. กดปุ่ม “ดึงค่าจาก Blynk IoT” ในหน้าแอป

Backend เรียก Blynk External API รูปแบบ:
`/external/api/get?token=DEVICE_TOKEN&V0`

หากใช้ region หรือ base URL อื่น ให้ปรับ `BLYNK_BASE_URL`

## API ที่เตรียมไว้
- `GET /api/health` ตรวจสอบ API และการตั้งค่า Blynk
- `GET /api/blynk/read` อ่านค่าจาก Blynk VPin ที่ตั้งไว้
- `POST /api/sensor` รับ JSON `{ "outside": 1000, "inside": 180 }` สำหรับการเชื่อมต่อ ESP32 โดยตรงในอนาคต

## ข้อจำกัดที่ต้องทราบ
- เวอร์ชันนี้เชื่อม Blynk ได้เมื่อใส่ Token และ Virtual Pin จริงบน Server
- หากเปิดเว็บอย่างเดียวโดยไม่รัน API จะยังอ่าน Blynk ไม่ได้
- แผนที่กิ่งเป็นโครงสร้างตัวอย่างที่คลิกได้ ไม่ได้ประมวลผลภาพอัปโหลดเพื่อจำแนกกิ่งจริง
- COI ในตอนนี้ปรับค่าได้เพื่อทดสอบ workflow; การคำนวณ COI จากภาพจริงต้องเพิ่มโมเดล Computer Vision
- ประวัติเก็บใน browser เครื่องนั้นด้วย Local Storage ยังไม่ใช่ฐานข้อมูลกลาง
- ก่อนใช้งานจริงในสวน ควรตรวจสอบความปลอดภัย, HTTPS, การยืนยันตัวตน, การสอบเทียบเซนเซอร์ และเกณฑ์เกษตรกับข้อมูลภาคสนาม


## Deploy บน Render (เว็บและ API ในบริการเดียว)
1. อัปโหลดโฟลเดอร์โปรเจกต์นี้ขึ้น GitHub repository
2. ใน Render เลือก New > Web Service แล้วเชื่อม repository
3. ตั้ง Root Directory เป็น `guava-precision-app`
4. Build Command: `npm install && npm run build`
5. Start Command: `npm start`
6. เพิ่ม Environment Variables: `BLYNK_AUTH_TOKEN`, `BLYNK_BASE_URL`, `BLYNK_VPIN_OUTSIDE`, `BLYNK_VPIN_INSIDE` ตามการตั้งค่าจริงใน Blynk
7. Deploy แล้วเปิด URL ที่ Render ให้มา

แอปจะให้บริการหน้าเว็บและ `/api` จากเซิร์ฟเวอร์เดียวกัน โดยไม่ต้องเปิด Vite dev server แยก
