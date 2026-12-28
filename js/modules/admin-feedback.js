/**
 * Hộp thư góp ý cho quản trị viên (SV3).
 * Đọc kho localStorage riêng do biểu mẫu trang chủ ghi vào.
 */
import { initLayout, escapeHtml, formatDate, showToast } from "../main.js";
import { adminSubnav, requireAdmin, stateBlock } from "../admin-shared.js";
import { listFeedback, setFeedbackStatus, removeFeedback, TOPIC_LABELS } from "../feedback-store.js";

const user = initLayout({ active: "admin-feedback", requireAuth: true, role: "admin" });
if (!user || !requireAdmin(user)) throw new Error("redirect");

const subnav = document.getElementById("adminFeedbackSubnav");
if (subnav) subnav.innerHTML = adminSubnav("admin-feedback");

const content = document.getElementById("adminFeedbackContent");

const TOPIC_CLASS = {
  "Góp ý cải thiện website": "",
  "Yêu cầu hỗ trợ": "t-support",
  "Báo lỗi trang web": "t-bug"
};

function topicClass(label) {
  return TOPIC_CLASS[label] || "";
}

function cardHtml(fb) {
  const label = TOPIC_LABELS[fb.topic] || fb.topic || "Góp ý";
  const done = fb.status === "done";
  return `<article class="mc-fb-card" data-status="${done ? "done" : "new"}" data-id="${fb.id}">
    <div class="mc-fb-head">
      <span class="mc-fb-name">${escapeHtml(fb.name || "Khách ẩn danh")}</span>
      <span class="mc-fb-email">${escapeHtml(fb.email || "")}</span>
      <span class="mc-fb-topic ${topicClass(label)}">${escapeHtml(label)}</span>
      <span class="mc-fb-time">${escapeHtml(formatDate(fb.at, true))}</span>
    </div>
    <p class="mc-fb-msg">${escapeHtml(fb.message || "")}</p>
    <div class="mc-fb-tools">
      <button type="button" class="mc-btn mc-btn-sm ${done ? "mc-btn-outline" : "mc-btn-primary"}" data-toggle="${done ? "reopen" : "done"}">
        ${done ? "↩ Mở lại" : "✓ Đã xử lý"}
      </button>
      <a class="mc-btn mc-btn-sm mc-btn-outline" href="mailto:${encodeURIComponent(fb.email || "")}?subject=${encodeURIComponent("[MarCompass] Phản hồi góp ý của bạn")}&body=${encodeURIComponent("Chào " + (fb.name || "bạn") + ",\n\nCảm ơn bạn đã góp ý cho MarCompass.\n\n— Nhóm 13")}">✉ Trả lời qua email</a>
      <button type="button" class="mc-btn mc-btn-sm mc-btn-ghost" data-remove>Xoá</button>
    </div>
  </article>`;
}

function render() {
  const rows = listFeedback();
  if (!rows.length) {
    content.innerHTML = stateBlock({
      icon: "📭",
      title: "Chưa có góp ý nào",
      desc: "Khi người dùng gửi biểu mẫu ở trang chủ, ý kiến sẽ xuất hiện tại đây."
    });
    return;
  }
  const openCount = rows.filter((r) => r.status !== "done").length;
  content.innerHTML = `
    <div class="mc-kpi-grid" style="margin-bottom:1.2rem;">
      <div class="mc-kpi"><div class="mc-stat-value">${rows.length}</div><div class="mc-stat-label">Tổng góp ý</div></div>
      <div class="mc-kpi"><div class="mc-stat-value">${openCount}</div><div class="mc-stat-label">Cần xử lý</div></div>
      <div class="mc-kpi"><div class="mc-stat-value">${rows.length - openCount}</div><div class="mc-stat-label">Đã xử lý</div></div>
    </div>
    <div class="mc-fb-list">${rows.map(cardHtml).join("")}</div>`;
}

content.addEventListener("click", (event) => {
  const card = event.target.closest(".mc-fb-card");
  if (!card) return;
  const id = Number(card.dataset.id);
  if (event.target.closest("[data-remove]")) {
    removeFeedback(id);
    showToast("Đã xoá góp ý.", "info");
    render();
    return;
  }
  const toggle = event.target.closest("[data-toggle]");
  if (toggle) {
    const next = toggle.dataset.toggle === "done" ? "done" : "new";
    setFeedbackStatus(id, next);
    showToast(next === "done" ? "Đã đánh dấu xử lý." : "Đã mở lại góp ý.", next === "done" ? "success" : "info");
    render();
  }
});

render();
