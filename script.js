/**
 * สุ่มคำตอบแล้วส่งเข้า Google Form (เฉพาะฟอร์มที่คุณเป็นเจ้าของ)
 * ใช้เพื่อทดสอบ/QA เท่านั้น ห้ามใช้สแปมหรือทำผิดนโยบายของ Google
 */

const SETTINGS = {
  FORM_ID: '1x_--rabcmkV7vJvKFAPPprcITkHeZSf-qE9ff6DT87I', // เช่น 1FAIpQLSdXXXXXXXXXXXX
  MAX_SUBMISSIONS: 3,                   // จำกัดจำนวนชุดคำตอบที่ต้องการส่ง
  DELAY_MS: 600,                        // เว้นช่วงต่อคำตอบ (มิลลิวินาที)
  OWNER_EMAIL: 'hassatorn2532@gmail.com'        // อีเมลเจ้าของ (กันพลาด)
};

function submitRandom() {
  guardrails_();

  const form = FormApp.openById(SETTINGS.FORM_ID);
  const items = form.getItems();

  for (let n = 0; n < SETTINGS.MAX_SUBMISSIONS; n++) {
    const resp = form.createResponse();

    items.forEach(item => {
      const t = item.getType();
      switch (t) {
        case FormApp.ItemType.MULTIPLE_CHOICE: {
          const it = item.asMultipleChoiceItem();
          const choices = it.getChoices();
          if (choices.length > 0) {
            const pick = randChoice_(choices).getValue();
            resp.withItemResponse(it.createResponse(pick));
          }
          break;
        }
        case FormApp.ItemType.CHECKBOX: {
          const it = item.asCheckboxItem();
          const choices = it.getChoices().map(c => c.getValue());
          if (choices.length > 0) {
            const selected = sampleSome_(choices, randInt_(1, Math.max(1, Math.ceil(choices.length / 2))));
            resp.withItemResponse(it.createResponse(selected));
          }
          break;
        }
        case FormApp.ItemType.LIST: {
          const it = item.asListItem();
          const choices = it.getChoices();
          if (choices.length > 0) {
            const pick = randChoice_(choices).getValue();
            resp.withItemResponse(it.createResponse(pick));
          }
          break;
        }
        case FormApp.ItemType.SCALE: {
          const it = item.asScaleItem();
          const v = randInt_(it.getLowerBound(), it.getUpperBound());
          resp.withItemResponse(it.createResponse(v));
          break;
        }
        case FormApp.ItemType.TEXT: {
          const it = item.asTextItem();
          resp.withItemResponse(it.createResponse(fakeText_()));
          break;
        }
        case FormApp.ItemType.PARAGRAPH_TEXT: {
          const it = item.asParagraphTextItem();
          resp.withItemResponse(it.createResponse(fakeParagraph_()));
          break;
        }
        case FormApp.ItemType.DATE: {
          const it = item.asDateItem();
          resp.withItemResponse(it.createResponse(randDate_()));
          break;
        }
        case FormApp.ItemType.DATETIME: {
          const it = item.asDateTimeItem();
          resp.withItemResponse(it.createResponse(randDateTime_()));
          break;
        }
        case FormApp.ItemType.TIME: {
          const it = item.asTimeItem();
          resp.withItemResponse(it.createResponse(randTime_()));
          break;
        }
        case FormApp.ItemType.GRID: {
          // เลือก 1 ตัวเลือกต่อแถว
          const it = item.asGridItem();
          const rows = it.getRows();
          const cols = it.getColumns();
          if (rows.length && cols.length) {
            const map = {};
            rows.forEach(r => { map[r] = randChoice_(cols); });
            resp.withItemResponse(it.createResponse(map));
          }
          break;
        }
        case FormApp.ItemType.CHECKBOX_GRID: {
          const it = item.asCheckboxGridItem();
          const rows = it.getRows();
          const cols = it.getColumns();
          if (rows.length && cols.length) {
            const map = {};
            rows.forEach(r => { map[r] = sampleSome_(cols, randInt_(1, Math.max(1, Math.ceil(cols.length/2)))); });
            resp.withItemResponse(it.createResponse(map));
          }
          break;
        }
        default:
          // ไอเท็มประเภทอื่น ๆ (ไฟล์อัปโหลด/ภาพ/วิดีโอ/คำอธิบาย) ข้ามไป
          break;
      }
    });

    resp.submit();
    Utilities.sleep(SETTINGS.DELAY_MS);
  }
  Logger.log(`DONE: Submitted ${SETTINGS.MAX_SUBMISSIONS} responses.`);
}

/* ---------- Utilities & Random Generators ---------- */

function guardrails_() {
  // ป้องกันรันผิด: เช็คอีเมล (สำหรับ Workspace อาจต้องปรับ)
  const me = Session.getActiveUser().getEmail();
  if (SETTINGS.OWNER_EMAIL && me && me !== SETTINGS.OWNER_EMAIL) {
    throw new Error(`อีเมลผู้รัน (${me}) ไม่ตรงกับ OWNER_EMAIL (${SETTINGS.OWNER_EMAIL})`);
  }
  if (!SETTINGS.FORM_ID || SETTINGS.FORM_ID === 'วาง_FORM_ID_ของคุณที่นี่') {
    throw new Error('กรุณาใส่ FORM_ID ก่อนรัน');
  }
  if (SETTINGS.MAX_SUBMISSIONS > 50) {
    throw new Error('อย่าส่งเกิน 50 ครั้งต่อการรัน (ป้องกันการสแปม)');
  }
}

function randInt_(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function randChoice_(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function sampleSome_(arr, k) {
  const a = [...arr];
  a.sort(() => Math.random() - 0.5);
  return a.slice(0, Math.min(k, a.length));
}

function fakeText_() {
  const pool = [
    'ทดสอบระบบ', 'ตัวอย่างข้อมูล', 'Lorem ipsum', 'ผู้ใช้ทดสอบ', 'QA sample',
    'ฟอร์มเวอร์ชันใหม่', 'draft', 'ok', 'pass', 'demo'
  ];
  return randChoice_(pool) + ' #' + randInt_(100, 999);
}

function fakeParagraph_() {
  const s = [
    'กำลังทดสอบการกรอกอัตโนมัติของฟอร์มนี้เพื่อเช็ค validation และสรุปผล.',
    'นี่คือข้อมูลตัวอย่างแบบย่อเพื่อใช้ในการทดสอบระบบตอบกลับ.',
    'ข้อความยาวเล็กน้อยสำหรับทดสอบส่วนคำถามแบบพารากราฟและการตัดบรรทัด.'
  ];
  return randChoice_(s);
}

function randDate_() {
  // วันที่แบบสุ่มภายใน ±120 วัน
  const now = new Date();
  const d = new Date(now.getTime() + (randInt_(-120, 120) * 24 * 60 * 60 * 1000));
  return d;
}

function randTime_() {
  // เวลาแบบสุ่ม ชั่วโมง/นาที
  const h = randInt_(0, 23);
  const m = [0, 15, 30, 45][randInt_(0, 3)];
  return { hours: h, minutes: m };
}

function randDateTime_() {
  const d = randDate_();
  const t = randTime_();
  d.setHours(t.hours);
  d.setMinutes(t.minutes);
  d.setSeconds(0);
  d.setMilliseconds(0);
  return d;
}
