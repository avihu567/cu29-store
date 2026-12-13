// Hebrew RTL order emails (customer confirmation + store owner alert).
// Table-based HTML with inline styles so it renders in Gmail, Outlook and
// Apple Mail. Every customer-provided value is HTML-escaped.
import { BUSINESS, SUPPORT_EMAIL, SUPPORT_WHATSAPP_URL } from "../business";
import { orderDiscount, paymentProvider, type OrderRow } from "../orders";

const C = {
  page: "#FBF9F7",
  card: "#FFFFFF",
  border: "#C99E8E",
  tint: "#F4ECE8",
  brown: "#4A3226",
  muted: "#6E5B51",
  copper: "#B5785C",
  copperText: "#9E6348",
};
const FONT = "'Rubik','Segoe UI',Arial,Helvetica,sans-serif";
const SERIF = "'Cormorant Garamond',Georgia,'Times New Roman',serif";

export const SUPPORT_WHATSAPP = SUPPORT_WHATSAPP_URL;
const SITE = "https://www.cu29ritual.com";

const esc = (v: unknown) =>
  String(v ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const ils = (n: number | string) => {
  const v = Number(n);
  return `₪${Number.isInteger(v) ? v : v.toFixed(2)}`;
};

const CARE = [
  "מים קרים או בטמפרטורת החדר בלבד (לא למים חמים או משקאות מוגזים/חומציים).",
  "שטיפה ידנית עדינה בלבד (אינו מתאים למדיח כלים).",
  "שטיפה קלה במים לפני השימוש הראשון.",
  "להחזרת הברק הטבעי של הנחושת: שפשוף עדין עם חצי לימון ומעט מלח גס, ושטיפה במים (התכהות טבעית/פטינה היא סימן לנחושת טהורה ואמיתית).",
];

const ESSENCE =
  "על פי המסורת האיורוודית העתיקה, מים שנחו לילה שלם בכלי נחושת טהורה נחשבים למים מאוזנים, נקיים ומלאי חיות. " +
  "CU29 מחזירה את הטקס הזה אל היומיום: כל לגימה מבקבוק נחושת טהורה 100% היא רגע קטן של עצירה, של תשומת לב ושל איזון — " +
  "הרגל פשוט שהופך את השתייה לטקס אישי של טוהר וחיוניות.";

// ───────────────────────── building blocks ─────────────────────────

function shell(title: string, preheader: string, body: string): string {
  return `<!doctype html>
<html lang="he" dir="rtl" xmlns="http://www.w3.org/1999/xhtml">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light only">
<meta name="supported-color-schemes" content="light">
<title>${esc(title)}</title>
<style>
  @media (max-width: 620px) {
    .card { width: 100% !important; border-radius: 0 !important; border-left: 0 !important; border-right: 0 !important; }
    .pad { padding-left: 22px !important; padding-right: 22px !important; }
    .h1 { font-size: 24px !important; }
  }
  a { color: ${C.copperText}; }
</style>
</head>
<body style="margin:0;padding:0;background:${C.page};" dir="rtl">
<div style="display:none;max-height:0;overflow:hidden;opacity:0;color:${C.page};">${esc(preheader)}</div>
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${C.page};">
  <tr><td align="center" style="padding:28px 12px;">
    <table role="presentation" class="card" width="600" cellpadding="0" cellspacing="0" border="0"
      style="width:600px;max-width:600px;background:${C.card};border:1px solid ${C.border};border-radius:18px;overflow:hidden;" dir="rtl">
      <tr><td align="center" style="background:${C.brown};padding:26px 24px;">
        <div style="font-family:${SERIF};font-size:30px;letter-spacing:6px;color:#FFFFFF;line-height:1;" dir="ltr">CU29</div>
        <div style="font-family:${SERIF};font-size:15px;letter-spacing:1.5px;color:#FFFFFF;opacity:.85;margin-top:8px;" dir="ltr">Pure Flow. <span style="color:#D9AE98;">Pure Metal.</span></div>
      </td></tr>
      ${body}
    </table>
  </td></tr>
</table>
</body>
</html>`;
}

const sectionTitle = (t: string) =>
  `<div style="font-family:${FONT};font-size:12px;letter-spacing:2px;color:${C.copperText};margin:0 0 12px;">${esc(t)}</div>`;

const divider = `<tr><td class="pad" style="padding:0 40px;"><div style="height:1px;background:${C.border};opacity:.45;line-height:1px;font-size:1px;">&nbsp;</div></td></tr>`;

function itemsTable(order: OrderRow): string {
  const rows = order.items
    .map((i) => {
      const details = [
        ...i.options,
        ...(i.freeRing ? [`טבעת נשיאה מסיליקון: ${i.freeRing} (מתנה)`] : []),
      ];
      return `<tr>
        <td style="padding:12px 0;border-bottom:1px solid ${C.tint};font-family:${FONT};font-size:15px;color:${C.brown};line-height:1.6;" align="right">
          ${esc(i.name)} <span style="color:${C.muted};">× ${esc(i.quantity)}</span>
          ${details.length ? `<div style="font-size:13px;color:${C.muted};">${details.map(esc).join(" · ")}</div>` : ""}
        </td>
        <td style="padding:12px 0;border-bottom:1px solid ${C.tint};font-family:${FONT};font-size:15px;color:${C.brown};white-space:nowrap;" align="left" valign="top">
          ${ils(i.total)}${Number(i.regularTotal) > Number(i.total) ? `<div style="font-size:12px;color:${C.muted};text-decoration:line-through;">${ils(i.regularTotal)}</div>` : ""}
        </td>
      </tr>`;
    })
    .join("");
  const gift = order.gift_sleeve
    ? `<tr><td style="padding:12px 0;border-bottom:1px solid ${C.tint};font-family:${FONT};font-size:15px;color:${C.copperText};" align="right">
        🎁 שרוול קירור ממותג במתנה
        <div style="font-size:13px;color:${C.muted};">מידה: ${esc(order.gift_sleeve.size)} · צבע: ${esc(order.gift_sleeve.colorName)}</div>
      </td><td style="padding:12px 0;border-bottom:1px solid ${C.tint};font-family:${FONT};font-size:15px;color:${C.copperText};" align="left" valign="top">חינם</td></tr>`
    : "";
  const line = (label: string, value: string, strong = false) =>
    `<tr><td style="padding:${strong ? "14px" : "6px"} 0 0;font-family:${FONT};font-size:${strong ? "17px" : "14px"};color:${strong ? C.brown : C.muted};${strong ? "font-weight:600;" : ""}" align="right">${label}</td>
      <td style="padding:${strong ? "14px" : "6px"} 0 0;font-family:${FONT};font-size:${strong ? "17px" : "14px"};color:${C.brown};${strong ? "font-weight:600;" : ""}white-space:nowrap;" align="left">${value}</td></tr>`;
  return `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="rtl">
    ${rows}${gift}
    ${line("סכום ביניים", ils(order.subtotal))}
    ${orderDiscount(order) > 0 ? line("קופון RITUAL10 (10%)", `-${ils(orderDiscount(order))}`) : ""}
    ${line("משלוח", Number(order.shipping) === 0 ? "חינם" : ils(order.shipping))}
    ${line("סה״כ שולם", ils(order.total), true)}
  </table>`;
}

function addressBlock(order: OrderRow, withContact: boolean): string {
  return `<div style="font-family:${FONT};font-size:15px;color:${C.brown};line-height:1.8;">
    ${esc(order.first_name)} ${esc(order.last_name)}<br>
    ${esc(order.address)}, ${esc(order.city)}
    ${withContact ? `<br><span dir="ltr">${esc(order.phone)}</span><br><a href="mailto:${esc(order.email)}" style="color:${C.copperText};" dir="ltr">${esc(order.email)}</a>` : ""}
    ${order.notes ? `<div style="margin-top:8px;font-size:13px;color:${C.muted};">הערות לשליח: ${esc(order.notes)}</div>` : ""}
  </div>`;
}

const button = (href: string, label: string) =>
  `<table role="presentation" cellpadding="0" cellspacing="0" border="0" align="center"><tr>
    <td align="center" style="border-radius:999px;background:${C.copper};">
      <a href="${href}" style="display:inline-block;padding:13px 30px;font-family:${FONT};font-size:14px;color:#FFFFFF;text-decoration:none;letter-spacing:.5px;">${label}</a>
    </td></tr></table>`;

// ───────────────────────── customer ─────────────────────────

export function customerEmail(order: OrderRow): { subject: string; html: string; text: string } {
  const subject = `תודה על ההזמנה! אישור הזמנה #${order.order_number} | CU29`;
  const body = `
    <tr><td class="pad" style="padding:40px 40px 26px;" align="right">
      <div class="h1" style="font-family:${FONT};font-size:27px;line-height:1.4;color:${C.brown};font-weight:500;">שלום ${esc(order.first_name)},<br>תודה שבחרת להצטרף לטקס של CU29</div>
      <p style="font-family:${FONT};font-size:15px;line-height:1.9;color:${C.muted};margin:14px 0 0;">
        התשלום התקבל וההזמנה שלך כבר בהכנה. נעדכן אותך ברגע שהיא יוצאת לדרך.
      </p>
      <div style="display:inline-block;margin-top:18px;padding:8px 18px;border:1px solid ${C.copper};border-radius:999px;font-family:${FONT};font-size:14px;color:${C.copperText};">
        מספר הזמנה <span dir="ltr" style="font-weight:600;">#${esc(order.order_number)}</span>
      </div>
    </td></tr>
    ${divider}
    <tr><td class="pad" style="padding:28px 40px 8px;" align="right">
      ${sectionTitle("סיכום ההזמנה")}
      ${itemsTable(order)}
    </td></tr>
    <tr><td class="pad" style="padding:22px 40px 30px;" align="right">
      <div style="background:${C.tint};border-radius:14px;padding:18px 20px;">
        ${sectionTitle("כתובת למשלוח")}
        ${addressBlock(order, false)}
        <div style="font-family:${FONT};font-size:13px;color:${C.muted};margin-top:10px;">זמן אספקה משוער: 3–7 ימי עסקים.</div>
      </div>
    </td></tr>
    ${divider}
    <tr><td class="pad" style="padding:30px 40px 6px;" align="right">
      ${sectionTitle("המהות של CU29")}
      <p style="font-family:${FONT};font-size:15px;line-height:2;color:${C.brown};margin:0;">${esc(ESSENCE)}</p>
    </td></tr>
    <tr><td class="pad" style="padding:26px 40px 34px;" align="right">
      ${sectionTitle("שמירה על הבקבוק והברק הטבעי")}
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="rtl">
        ${CARE.map(
          (c) => `<tr>
            <td width="18" valign="top" style="padding:6px 0 0 10px;"><div style="width:7px;height:7px;border-radius:50%;background:${C.copper};margin-top:7px;"></div></td>
            <td style="padding:4px 0;font-family:${FONT};font-size:14px;line-height:1.85;color:${C.brown};" align="right">${esc(c)}</td>
          </tr>`,
        ).join("")}
      </table>
    </td></tr>
    <tr><td style="background:${C.page};border-top:1px solid ${C.tint};padding:30px 32px;" align="center">
      <p style="font-family:${FONT};font-size:14px;color:${C.brown};margin:0 0 16px;">יש שאלה על ההזמנה? אנחנו כאן בשבילך בוואטסאפ.</p>
      ${button(SUPPORT_WHATSAPP, "כתבו לנו בוואטסאפ")}
      <p style="font-family:${FONT};font-size:12px;color:${C.muted};margin:22px 0 0;line-height:1.8;">
        או במייל: <a href="mailto:${SUPPORT_EMAIL}" style="color:${C.copperText};" dir="ltr">${SUPPORT_EMAIL}</a><br><br>
        CU29 · כלים מנחושת טהורה 99.9%<br>
        ${esc(BUSINESS.legalName)} · ${esc(BUSINESS.idLabel)} ${esc(BUSINESS.id)} · ${esc(BUSINESS.address)}<br>
        <a href="${SITE}" style="color:${C.copperText};text-decoration:none;" dir="ltr">cu29ritual.com</a>
      </p>
    </td></tr>`;

  const text = [
    `שלום ${order.first_name}, תודה שבחרת להצטרף לטקס של CU29`,
    `מספר הזמנה: #${order.order_number}`,
    "",
    "סיכום ההזמנה:",
    ...order.items.map(
      (i) =>
        `• ${i.name} × ${i.quantity} — ${ils(i.total)}${i.options.length ? ` (${i.options.join(" · ")})` : ""}${i.freeRing ? ` + טבעת סיליקון ${i.freeRing} מתנה` : ""}`,
    ),
    ...(order.gift_sleeve ? [`• שרוול קירור במתנה — ${order.gift_sleeve.size} · ${order.gift_sleeve.colorName}`] : []),
    `סכום ביניים: ${ils(order.subtotal)}`,
    ...(orderDiscount(order) > 0 ? [`קופון RITUAL10 (10%): -${ils(orderDiscount(order))}`] : []),
    `משלוח: ${Number(order.shipping) === 0 ? "חינם" : ils(order.shipping)}`,
    `סה״כ שולם: ${ils(order.total)}`,
    "",
    `כתובת למשלוח: ${order.first_name} ${order.last_name}, ${order.address}, ${order.city}`,
    "",
    "המהות של CU29:",
    ESSENCE,
    "",
    "שמירה על הבקבוק והברק הטבעי:",
    ...CARE.map((c) => `• ${c}`),
    "",
    `שאלות? וואטסאפ: ${SUPPORT_WHATSAPP} · מייל: ${SUPPORT_EMAIL}`,
  ].join("\n");

  return { subject, html: shell(subject, `ההזמנה #${order.order_number} התקבלה — תודה!`, body), text };
}

// ───────────────────────── store owner ─────────────────────────

export function adminEmail(order: OrderRow): { subject: string; html: string; text: string } {
  const subject = `הזמנה חדשה ב-CU29! (#${order.order_number}) - ₪${Number(order.total)}`;
  const provider = paymentProvider(order);
  const review =
    order.status === "payment_review"
      ? `<div style="background:#FDECEC;color:#8A1F1F;border-radius:12px;padding:12px 16px;font-family:${FONT};font-size:14px;margin-bottom:18px;">⚠️ הסכום שאושר ב-${provider} לא תאם את ההזמנה. יש לבדוק בחשבון ${provider} לפני משלוח.</div>`
      : "";
  const meta = [
    ["תשלום", provider === "HYP" ? "כרטיס אשראי (HYP)" : "PayPal"],
    ...(order.paypal_order_id ? [[provider === "HYP" ? "HYP עסקה" : "PayPal Order", order.paypal_order_id]] : []),
    ...(order.paypal_capture_id ? [[provider === "HYP" ? "מספר אישור" : "PayPal Capture", order.paypal_capture_id]] : []),
    ["דיוור שיווקי", order.marketing_opt_in ? "מאשר/ת" : "לא"],
  ];
  const body = `
    <tr><td class="pad" style="padding:34px 40px 22px;" align="right">
      ${review}
      <div class="h1" style="font-family:${FONT};font-size:24px;color:${C.brown};font-weight:500;">הזמנה חדשה התקבלה ושולמה 🎉</div>
      <div style="font-family:${FONT};font-size:15px;color:${C.muted};margin-top:8px;">
        הזמנה <span dir="ltr" style="color:${C.copperText};font-weight:600;">#${esc(order.order_number)}</span> · ${ils(order.total)}
      </div>
    </td></tr>
    ${divider}
    <tr><td class="pad" style="padding:26px 40px 8px;" align="right">
      ${sectionTitle("פרטי הלקוח והמשלוח")}
      ${addressBlock(order, true)}
    </td></tr>
    <tr><td class="pad" style="padding:22px 40px 8px;" align="right">
      ${sectionTitle("פריטים")}
      ${itemsTable(order)}
    </td></tr>
    <tr><td class="pad" style="padding:22px 40px 30px;" align="right">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="rtl" style="background:${C.tint};border-radius:12px;">
        ${meta
          .map(
            ([k, v]) => `<tr><td style="padding:8px 16px;font-family:${FONT};font-size:13px;color:${C.muted};" align="right">${esc(k)}</td>
            <td style="padding:8px 16px;font-family:${FONT};font-size:13px;color:${C.brown};" align="left" dir="ltr">${esc(v)}</td></tr>`,
          )
          .join("")}
      </table>
    </td></tr>
    <tr><td style="background:${C.page};border-top:1px solid ${C.tint};padding:26px 32px;" align="center">
      ${button(`${SITE}/admin`, "לניהול ההזמנה")}
    </td></tr>`;

  const text = [
    subject,
    order.status === "payment_review" ? `⚠️ הסכום ב-${paymentProvider(order)} לא תאם את ההזמנה — לבדוק לפני משלוח.` : "",
    "",
    `לקוח: ${order.first_name} ${order.last_name}`,
    `טלפון: ${order.phone}`,
    `אימייל: ${order.email}`,
    `כתובת: ${order.address}, ${order.city}`,
    ...(order.notes ? [`הערות לשליח: ${order.notes}`] : []),
    "",
    "פריטים:",
    ...order.items.map(
      (i) =>
        `• ${i.name} × ${i.quantity} — ${ils(i.total)}${i.options.length ? ` (${i.options.join(" · ")})` : ""}${i.freeRing ? ` + טבעת ${i.freeRing}` : ""}`,
    ),
    ...(order.gift_sleeve ? [`• שרוול מתנה — ${order.gift_sleeve.size} · ${order.gift_sleeve.colorName}`] : []),
    ...(orderDiscount(order) > 0 ? [`קופון RITUAL10 (10%): -${ils(orderDiscount(order))}`] : []),
    `משלוח: ${Number(order.shipping) === 0 ? "חינם" : ils(order.shipping)}`,
    `סה״כ: ${ils(order.total)}`,
    "",
    ...meta.map(([k, v]) => `${k}: ${v}`),
    `${SITE}/admin`,
  ]
    .filter((l, idx, all) => !(l === "" && all[idx - 1] === ""))
    .join("\n");

  return { subject, html: shell(subject, `${order.first_name} ${order.last_name} · ${ils(order.total)}`, body), text };
}

// ───────────────────────── cancellation requests ─────────────────────────

export interface CancellationRequest {
  reference: string;
  fullName: string;
  phone: string;
  email: string;
  orderNumber: string;
  reason?: string;
  createdAt: string;
}

const rowsTable = (rows: [string, string][]) =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="rtl" style="background:${C.tint};border-radius:12px;">
    ${rows
      .map(
        ([k, v]) => `<tr><td style="padding:9px 16px;font-family:${FONT};font-size:13px;color:${C.muted};white-space:nowrap;" align="right" valign="top">${esc(k)}</td>
        <td style="padding:9px 16px;font-family:${FONT};font-size:14px;color:${C.brown};" align="right">${esc(v)}</td></tr>`,
      )
      .join("")}
  </table>`;

function cancellationRows(r: CancellationRequest): [string, string][] {
  return [
    ["אסמכתא", r.reference],
    ["מועד הבקשה", r.createdAt],
    ["שם מלא", r.fullName],
    ["טלפון", r.phone],
    ["דוא״ל", r.email],
    ["מספר הזמנה", r.orderNumber],
    ["סיבת הביטול", r.reason || "—"],
  ];
}

export function cancellationAdminEmail(r: CancellationRequest, orderInfo?: string) {
  const subject = `בקשת ביטול עסקה (${r.reference}) – הזמנה ${r.orderNumber}`;
  const body = `
    <tr><td class="pad" style="padding:34px 40px 10px;" align="right">
      <div class="h1" style="font-family:${FONT};font-size:23px;color:${C.brown};font-weight:500;">התקבלה בקשת ביטול עסקה</div>
      <p style="font-family:${FONT};font-size:14px;color:${C.muted};line-height:1.8;margin:8px 0 0;">
        הבקשה נשלחה דרך טופס הביטול המקוון באתר. לפי חוק הגנת הצרכן, ההחזר הכספי צריך להתבצע תוך 14 ימים מקבלת הודעת הביטול.
      </p>
    </td></tr>
    <tr><td class="pad" style="padding:18px 40px 10px;" align="right">${rowsTable(cancellationRows(r))}</td></tr>
    ${orderInfo ? `<tr><td class="pad" style="padding:8px 40px 10px;font-family:${FONT};font-size:13px;color:${C.brown};" align="right">${esc(orderInfo)}</td></tr>` : ""}
    <tr><td style="background:${C.page};border-top:1px solid ${C.tint};padding:24px 32px;margin-top:16px;" align="center">
      ${button(`${SITE}/admin`, "לניהול ההזמנות")}
    </td></tr>`;
  const text = [subject, "", ...cancellationRows(r).map(([k, v]) => `${k}: ${v}`), ...(orderInfo ? ["", orderInfo] : [])].join("\n");
  return { subject, html: shell(subject, `${r.fullName} · הזמנה ${r.orderNumber}`, body), text };
}

export function cancellationCustomerEmail(r: CancellationRequest) {
  const subject = `קיבלנו את בקשת הביטול שלך (${r.reference}) | CU29`;
  const body = `
    <tr><td class="pad" style="padding:36px 40px 12px;" align="right">
      <div class="h1" style="font-family:${FONT};font-size:24px;color:${C.brown};font-weight:500;">שלום ${esc(r.fullName)}, בקשת הביטול התקבלה</div>
      <p style="font-family:${FONT};font-size:15px;color:${C.muted};line-height:1.9;margin:10px 0 0;">
        נחזור אליך בהקדם עם הנחיות להחזרת המוצר. ההחזר הכספי יבוצע לאמצעי התשלום המקורי תוך 14 ימים מקבלת הודעת הביטול, בכפוף למדיניות הביטולים וההחזרות.
      </p>
    </td></tr>
    <tr><td class="pad" style="padding:16px 40px 26px;" align="right">${rowsTable(cancellationRows(r))}</td></tr>
    <tr><td style="background:${C.page};border-top:1px solid ${C.tint};padding:26px 32px;" align="center">
      <p style="font-family:${FONT};font-size:14px;color:${C.brown};margin:0 0 14px;">שאלות? כתבו לנו בוואטסאפ או במייל <a href="mailto:${SUPPORT_EMAIL}" style="color:${C.copperText};" dir="ltr">${SUPPORT_EMAIL}</a></p>
      ${button(SUPPORT_WHATSAPP, "כתבו לנו בוואטסאפ")}
      <p style="font-family:${FONT};font-size:12px;color:${C.muted};margin:18px 0 0;">${esc(BUSINESS.legalName)} · ${esc(BUSINESS.idLabel)} ${esc(BUSINESS.id)} · ${esc(BUSINESS.address)}</p>
    </td></tr>`;
  const text = [
    `שלום ${r.fullName}, בקשת הביטול שלך התקבלה.`,
    "ההחזר הכספי יבוצע לאמצעי התשלום המקורי תוך 14 ימים מקבלת הודעת הביטול.",
    "",
    ...cancellationRows(r).map(([k, v]) => `${k}: ${v}`),
    "",
    `שאלות: ${SUPPORT_EMAIL} · ${SUPPORT_WHATSAPP}`,
  ].join("\n");
  return { subject, html: shell(subject, `אסמכתא ${r.reference}`, body), text };
}

// ───────────────────────── marketing (newsletter + cart reminder) ─────────────────────────
// Israeli anti-spam law (Communications Law §30A): marketing emails start the
// subject with "פרסומת", identify the sender and offer a one-click way out.

const marketingFooter = (unsubscribeUrl: string) => `
    <tr><td style="background:${C.page};border-top:1px solid ${C.tint};padding:22px 32px;" align="center">
      <p style="font-family:${FONT};font-size:12px;color:${C.muted};line-height:1.8;margin:0;">
        ${esc(BUSINESS.brand)} – ${esc(BUSINESS.legalName)} · ${esc(BUSINESS.idLabel)} ${esc(BUSINESS.id)} · ${esc(BUSINESS.address)}<br>
        <a href="mailto:${SUPPORT_EMAIL}" style="color:${C.copperText};" dir="ltr">${SUPPORT_EMAIL}</a>
      </p>
      <p style="font-family:${FONT};font-size:12px;color:${C.muted};margin:10px 0 0;">
        לא רוצים לקבל מאיתנו מיילים? <a href="${esc(unsubscribeUrl)}" style="color:${C.copperText};">להסרה מרשימת התפוצה</a>
      </p>
    </td></tr>`;

export function welcomeEmail({ couponCode, unsubscribeUrl }: { couponCode: string; unsubscribeUrl: string }) {
  const subject = `פרסומת: ברוכים הבאים לריטואל – 10% הנחה מחכים לכם | CU29`;
  const shopUrl = `${SITE}/shop?utm_source=newsletter&utm_medium=email&utm_campaign=welcome`;
  const body = `
    <tr><td class="pad" style="padding:38px 40px 10px;" align="right">
      <div class="h1" style="font-family:${FONT};font-size:26px;color:${C.brown};font-weight:500;">ברוכים הבאים לריטואל</div>
      <p style="font-family:${FONT};font-size:15px;color:${C.muted};line-height:1.9;margin:12px 0 0;">
        תודה שהצטרפתם. מעכשיו תקבלו מאיתנו מדי פעם השראה לטקס הבוקר, טיפים לשמירה על הנחושת והטבות לחברי הרשימה בלבד.
        וכמו שהבטחנו – 10% הנחה על ההזמנה הראשונה שלכם:
      </p>
    </td></tr>
    <tr><td class="pad" style="padding:18px 40px 6px;" align="center">
      <div style="display:inline-block;border:1.5px dashed ${C.copper};border-radius:14px;padding:16px 30px;background:${C.tint};">
        <div style="font-family:${FONT};font-size:12px;letter-spacing:2px;color:${C.copperText};">קוד הקופון שלכם</div>
        <div style="font-family:${FONT};font-size:30px;letter-spacing:5px;color:${C.brown};font-weight:600;margin-top:6px;" dir="ltr">${esc(couponCode)}</div>
      </div>
      <p style="font-family:${FONT};font-size:13px;color:${C.muted};margin:12px 0 0;">מזינים את הקוד בסל הקניות או בעמוד התשלום. תקף להזמנה הראשונה.</p>
    </td></tr>
    <tr><td class="pad" style="padding:22px 40px 34px;" align="center">${button(shopUrl, "לבחירת בקבוק")}</td></tr>
    ${marketingFooter(unsubscribeUrl)}`;
  const text = [
    "ברוכים הבאים לריטואל של CU29.",
    `קוד הקופון שלכם: ${couponCode} – 10% הנחה על ההזמנה הראשונה.`,
    `לבחירת בקבוק: ${shopUrl}`,
    "",
    `להסרה מרשימת התפוצה: ${unsubscribeUrl}`,
  ].join("\n");
  return { subject, html: shell(subject, `קוד ${couponCode} – 10% הנחה על ההזמנה הראשונה`, body), text };
}

export interface CartReminderItem {
  name: string;
  quantity: number;
  options: string[];
}

export function cartReminderEmail({
  firstName,
  items,
  total,
  restoreUrl,
  unsubscribeUrl,
}: {
  firstName: string;
  items: CartReminderItem[];
  total: number;
  restoreUrl: string;
  unsubscribeUrl: string;
}) {
  const subject = `פרסומת: הבקבוק שלכם עדיין מחכה | CU29`;
  const hello = firstName ? `${esc(firstName)}, ` : "";
  const rows = items
    .map(
      (i) => `<tr><td style="padding:8px 0;border-bottom:1px solid ${C.tint};font-family:${FONT};font-size:14px;color:${C.brown};" align="right">
        ${esc(i.name)} × ${esc(i.quantity)}${i.options.length ? `<div style="font-size:12px;color:${C.muted};">${esc(i.options.join(" · "))}</div>` : ""}
      </td></tr>`,
    )
    .join("");
  const body = `
    <tr><td class="pad" style="padding:38px 40px 10px;" align="right">
      <div class="h1" style="font-family:${FONT};font-size:24px;color:${C.brown};font-weight:500;">${hello}שמרנו לכם את ההזמנה</div>
      <p style="font-family:${FONT};font-size:15px;color:${C.muted};line-height:1.9;margin:12px 0 0;">
        התחלתם הזמנה ב-CU29 ולא הספקתם לסיים. הכל נשמר – אפשר להמשיך בדיוק מאיפה שעצרתם, במשלוח חינם עד הבית.
      </p>
    </td></tr>
    <tr><td class="pad" style="padding:10px 40px 4px;" align="right">
      <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" dir="rtl">${rows}
        <tr><td style="padding:12px 0 0;font-family:${FONT};font-size:15px;color:${C.brown};font-weight:600;" align="right">סה״כ: ${ils(total)}</td></tr>
      </table>
    </td></tr>
    <tr><td class="pad" style="padding:24px 40px 34px;" align="center">${button(restoreUrl, "להשלמת ההזמנה")}</td></tr>
    ${marketingFooter(unsubscribeUrl)}`;
  const text = [
    `${firstName ? `${firstName}, ` : ""}שמרנו לכם את ההזמנה ב-CU29.`,
    ...items.map((i) => `• ${i.name} × ${i.quantity}`),
    `סה״כ: ${ils(total)}`,
    `להשלמת ההזמנה: ${restoreUrl}`,
    "",
    `להסרה: ${unsubscribeUrl}`,
  ].join("\n");
  return { subject, html: shell(subject, "ההזמנה שלכם שמורה – אפשר להמשיך מאיפה שעצרתם", body), text };
}
