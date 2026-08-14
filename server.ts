import express, { Request, Response } from "express";
import path from "path";
import { createServer as createViteServer } from "vite";
import { GoogleGenAI } from "@google/genai";
import dotenv from "dotenv";

dotenv.config();

const app = express();
const PORT = 3000;

app.use(express.json({ limit: "20mb" }));

// Lazy initialize Gemini client
function getGeminiClient(): GoogleGenAI | null {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  return new GoogleGenAI({
    apiKey,
    httpOptions: {
      headers: {
        "User-Agent": "aistudio-build",
      },
    },
  });
}

// Health Check
app.get("/api/health", (_req: Request, res: Response) => {
  res.json({
    status: "ok",
    hospital: "โรงพยาบาลโพนนาแก้ว",
    department: "กลุ่มงานบริการด้านปฐมภูมิและองค์รวม",
    timestamp: new Date().toISOString(),
    geminiAvailable: Boolean(process.env.GEMINI_API_KEY),
  });
});

// AI Care Plan & Clinical Recommendations
app.post("/api/ai/care-plan", async (req: Request, res: Response) => {
  try {
    const { patient, recentVisit } = req.body;
    const ai = getGeminiClient();

    if (!ai) {
      // Return smart fallback clinical rule-based recommendations if no API key
      return res.json({
        success: true,
        source: "rule_engine",
        analysis: generateRuleBasedCarePlan(patient, recentVisit),
      });
    }

    const prompt = `คุณคือแพทย์เวชศาสตร์ครอบครัวและพยาบาลเวชปฏิบัติครอบครัว กลุ่มงานบริการด้านปฐมภูมิและองค์รวม โรงพยาบาลโพนนาแก้ว จ.สกลนคร
โปรดวิเคราะห์ข้อมูลผู้ป่วยเยี่ยมบ้านและสร้างแผนการดูแลแบบองค์รวม (Holistic Home Care Plan) ภาษาไทยที่กระชับ นำไปปฏิบัติได้จริงในบริบทปฐมภูมิไทย

ข้อมูลผู้ป่วย:
- ชื่อ-สกุล: ${patient.name}, อายุ ${patient.age} ปี, เพศ ${patient.gender}
- กลุ่มคัดกรอง: ${patient.triage === "red" ? "กลุ่มสีแดง (ติดเตียง/วิกฤต)" : patient.triage === "yellow" ? "กลุ่มสีเหลือง (ติดบ้าน)" : "กลุ่มสีเขียว (ติดสังคม)"}
- โรคประจำตัว (Diagnosis): ${patient.diseases?.join(", ") || "ไม่มีระบุ"}
- คะแนน ADL (Barthel Index): ${patient.adlScore}/20
- อุปกรณ์ทางการแพทย์: ${patient.medicalDevices?.join(", ") || "ไม่มี"}
- สัญญาณชีพล่าสุด: BP ${recentVisit?.vitals?.sbp || "-"}/${recentVisit?.vitals?.dbp || "-"} mmHg, Pulse ${recentVisit?.vitals?.pulse || "-"} bpm, DTX ${recentVisit?.vitals?.dtx || "-"} mg/dL, SpO2 ${recentVisit?.vitals?.spo2 || "-"}%, Temp ${recentVisit?.vitals?.temp || "-"} °C
- แผลกดทับ: ${patient.wounds?.length ? `มี ${patient.wounds.length} ตำแหน่ง: ${patient.wounds.map((w: any) => `${w.location} (${w.stage}, ขนาด ${w.length}x${w.width} ซม.)`).join("; ")}` : "ไม่มี"}
- ปัญหาสำคัญ/ข้อสังเกต: ${recentVisit?.nursingNote || "ไม่มีข้อมูลเพิ่มเติม"}

โปรดตอบในรูปแบบ JSON ที่มีโครงสร้างดังนี้:
{
  "clinicalRiskSummary": "สรุปความเสี่ยงและจุดที่ต้องเฝ้าระวังด่วน 2-3 บรรทัด",
  "nursingInterventions": ["กิจกรรมการพยาบาลที่ต้องทำในการเยี่ยมครั้งนี้ 3-4 ข้อ"],
  "medicationReview": "ข้อแนะนำการดูแลเรื่องยาและการประเมินความร่วมมือในการใช้ยา",
  "woundCareAdvice": "คำแนะนำการทำแผลและลดแรงกดทับ (ถ้ามี)",
  "caregiverEducation": ["คำแนะนำสอนญาติ/ผู้ดูแลและ อสม. ในพื้นที่ 2-3 ข้อ"],
  "emergencyRedFlags": ["สัญญาณอันตรายที่ต้องรีบโทรแจ้ง รพ.โพนนาแก้ว ทันที"],
  "suggestedNextVisitDays": 7 หรือ 14 หรือ 30 (ตัวเลขจำนวนวันที่ควรนัดครั้งต่อไป)
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
        systemInstruction: "You are an expert Family Medicine Physician and Community Health Nurse Specialist at Phon Na Kaeo Hospital, Sakon Nakhon. Respond strictly with valid JSON in fluent Thai medical terms.",
      },
    });

    const text = response.text || "{}";
    let parsed;
    try {
      parsed = JSON.parse(text);
    } catch {
      parsed = { rawText: text };
    }

    return res.json({
      success: true,
      source: "gemini",
      analysis: parsed,
    });
  } catch (error: any) {
    console.error("Gemini care-plan error:", error);
    // Fallback gracefully
    const fallback = generateRuleBasedCarePlan(req.body.patient, req.body.recentVisit);
    return res.json({
      success: true,
      source: "rule_engine_fallback",
      analysis: fallback,
      errorNotice: error?.message,
    });
  }
});

// AI Voice / Rough Note to Structured SOAP + 2INHOMES
app.post("/api/ai/voice-to-soap", async (req: Request, res: Response) => {
  try {
    const { transcript, patientName, triage } = req.body;
    const ai = getGeminiClient();

    if (!ai || !transcript) {
      return res.json({
        success: true,
        source: "rule_engine",
        soap: {
          s: transcript || "ผู้ป่วยรู้สึกตัวดี ญาติติดขัดเรื่องการพลิกตัว",
          o: "สัญญาณชีพคงที่ ไม่มีไข้ แผลกดทับแห้งดี",
          a: `ผู้ป่วย ${patientName || "เคสเยี่ยมบ้าน"} อยู่ในเกณฑ์ ${triage === "red" ? "สีแดง ติดเตียง" : "สีเหลือง ติดบ้าน"}`,
          p: "ติดตามการดูแลต่อเนื่อง นัดทำแผลและประเมินซ้ำตามรอบ",
          twoInHomes: {
            immobility: "พลิกตัวทุก 2 ชม.",
            nutrition: "อาหารทางสายยางครบตามสูตร",
            housing: "อากาศถ่ายเทดี แสงสว่างพอเหมาะ",
            medication: "ทานยาตามเวลา",
          },
        },
      });
    }

    const prompt = `แปลงข้อความจากการลงพื้นที่เยี่ยมบ้านผู้ป่วย (บันทึกเสียงหรือข้อความพิมพ์ด่วน) ให้เป็นบันทึกเวชระเบียนมาตรฐาน SOAP Note และ 2INHOMES สำหรับกลุ่มงานบริการด้านปฐมภูมิ รพ.โพนนาแก้ว
ข้อความดิบ: "${transcript}"
ผู้ป่วย: ${patientName || "ไม่ระบุ"}

ตอบในรูปแบบ JSON:
{
  "s": "Subjective (อาการที่ผู้ป่วย/ญาติบอกเล่า ความรู้สึก ปัญหา)",
  "o": "Objective (สิ่งที่ตรวจพบ สัญญาณชีพ ผลตรวจ แผล อุปกรณ์)",
  "a": "Assessment (การประเมินสภาวะปัญหา สรุปอาการ)",
  "p": "Plan (แผนการพยาบาล การรักษา การส่งต่อ นัดหมายครั้งต่อไป)",
  "twoInHomes": {
    "immobility": "การประเมินการเคลื่อนไหว/การป้องกันแผลกดทับ",
    "nutrition": "โภชนาการและการกลืน",
    "housing": "สภาพแวดล้อมบ้านและความปลอดภัย",
    "medication": "การจัดการยาและความถูกต้อง"
  }
}`;

    const response = await ai.models.generateContent({
      model: "gemini-3.7-flash",
      contents: prompt,
      config: {
        responseMimeType: "application/json",
      },
    });

    const text = response.text || "{}";
    const soap = JSON.parse(text);
    return res.json({ success: true, source: "gemini", soap });
  } catch (error: any) {
    return res.json({
      success: false,
      error: error?.message || "Failed to parse SOAP",
    });
  }
});

// Helper for rule-based care plan when AI key is absent
function generateRuleBasedCarePlan(patient: any, recentVisit: any) {
  const isRed = patient?.triage === "red";
  const sbp = recentVisit?.vitals?.sbp || 120;
  const dtx = recentVisit?.vitals?.dtx || 110;
  const hasWound = (patient?.wounds?.length || 0) > 0;

  return {
    clinicalRiskSummary: isRed
      ? `ผู้ป่วยกลุ่มสีแดง (ติดเตียง) เสี่ยงต่อภาวะข้อติด แผลกดทับ ปอดอักเสบจากการสำลัก และการติดเชื้อระบบทางเดินปัสสาวะ ต้องเฝ้าระวังใกล้ชิด`
      : `ผู้ป่วยกลุ่ม ${patient?.triage === "yellow" ? "สีเหลือง (ติดบ้าน)" : "สีเขียว (ติดสังคม)"} ควบคุมโรคเรื้อรังและส่งเสริมการฟื้นฟูสมรรถภาพอย่างต่อเนื่อง`,
    nursingInterventions: [
      hasWound ? "ทำความสะอาดแผลกดทับด้วย Normal Saline ประเมิน Slough และใช้ Hydrocolloid/Foam dressing" : "ตรวจเช็กความสะอาดผิวหนังและปุ่มกระดูกเพื่อป้องกันแผลกดทับ",
      "ประเมินสัญญาณชีพ (BP, DTX, SpO2) และประเมินความเสี่ยงหกล้ม",
      "ตรวจสอบสต็อกยา ยาหมดอายุ และแนะนำการจัดตลับยา 7 วัน",
      patient?.medicalDevices?.includes("Foley Catheter") ? "ตรวจสอบสายสวนปัสสาวะ ระบายถุงปัสสาวะไม่ให้ย้อนกลับ และกำหนดวันเปลี่ยนสาย" : "ประเมินสุขอนามัยและการขับถ่าย",
    ],
    medicationReview: `ประเมินความสม่ำเสมอในการรับประทานยา NCDs แนะนำไม่ให้ปรับลดยาเอง และประสานเภสัชกรปฐมภูมิ รพ.โพนนาแก้ว หากพบผลข้างเคียง`,
    woundCareAdvice: hasWound ? "พลิกตัวเปลี่ยนท่านอนทุก 2 ชั่วโมง ใช้ที่นอนลมและหมอนหนุนปุ่มกระดูก" : "บำรุงผิวด้วยโลชั่น ไม่นวดคลึงปุ่มกระดูกที่แดง",
    caregiverEducation: [
      "สอนการเคาะปอดและจัดท่านอนศีรษะสูง 30-45 องศาขณะให้อาหาร",
      "ประสาน อสม. ประจำคุ้มบ้านติดตามเยี่ยมสัปดาห์ละ 1-2 ครั้ง",
    ],
    emergencyRedFlags: [
      "ไข้สูง หายใจเหนื่อยหอบ SpO2 < 95%",
      "ซึมลง ไม่รู้สึกตัว หรือชักเกร็ง",
      "ปัสสาวะไม่ออก ขุ่น มีเลือดปน หรือสายสวนปัสสาวะหลุด",
      `ความดันโลหิต > 180/110 mmHg หรือ DTX < 70 หรือ > 300 mg/dL`,
    ],
    suggestedNextVisitDays: isRed ? 7 : 14,
  };
}

async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (_req: Request, res: Response) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Phon Na Kaeo Home Healthcare System server running on http://localhost:${PORT}`);
  });
}

startServer();
