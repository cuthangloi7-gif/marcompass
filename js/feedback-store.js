/**
 * Kho lưu góp ý / yêu cầu hỗ trợ (SV3).
 * Dùng khoá localStorage riêng để không đụng DB mock chính và không cần seed lại.
 */
const FEEDBACK_KEY = "marcompass_feedback_v1";
export const ADMIN_EMAIL = "admin@e.tlu.edu.vn";

export const TOPIC_LABELS = {
  suggestion: "Góp ý cải thiện website",
  support: "Yêu cầu hỗ trợ",
  bug: "Báo lỗi trang web"
};

function readAll() {
  try {
    const arr = JSON.parse(localStorage.getItem(FEEDBACK_KEY) || "[]");
    return Array.isArray(arr) ? arr : [];
  } catch {
    return [];
  }
}

function writeAll(rows) {
  localStorage.setItem(FEEDBACK_KEY, JSON.stringify(rows));
}

export function listFeedback() {
  return readAll().sort((a, b) => String(b.at || "").localeCompare(String(a.at || "")));
}

export function addFeedback(entry) {
  const rows = readAll();
  const id = rows.reduce((max, r) => Math.max(max, Number(r.id) || 0), 0) + 1;
  const record = { id, status: "new", at: new Date().toISOString(), ...entry };
  rows.push(record);
  writeAll(rows);
  return record;
}

export function setFeedbackStatus(id, status) {
  const rows = readAll().map((r) => (Number(r.id) === Number(id) ? { ...r, status } : r));
  writeAll(rows);
  return rows;
}

export function removeFeedback(id) {
  writeAll(readAll().filter((r) => Number(r.id) !== Number(id)));
}

export function countOpen() {
  return readAll().filter((r) => r.status !== "done").length;
}

export function mailtoHref({ topic, message, name, email }) {
  const subject = `MarCompass · ${TOPIC_LABELS[topic] || topic || "Góp ý"}`;
  const body = `${message || ""}\n\n— ${name || "Khách"} (${email || "không rõ email"})`;
  return `mailto:${ADMIN_EMAIL}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}
