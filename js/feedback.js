/**
 * Biểu mẫu Hỗ trợ & Góp ý ở cuối trang chủ (SV3).
 * Lưu góp ý vào kho riêng và mở email gửi quản trị viên. Không dùng alert().
 */
import { addFeedback, mailtoHref, ADMIN_EMAIL } from "./feedback-store.js";

const form = document.getElementById("mcFeedbackForm");
if (form) {
  const done = document.getElementById("mcFeedbackDone");
  const mailAgain = document.getElementById("fbMailAgain");
  const mailDirect = document.getElementById("fbMail");
  if (mailDirect) mailDirect.href = mailtoHref({ topic: "suggestion" });

  const setError = (key, msg) => {
    const field = form.querySelector(`[name="${key}"]`)?.closest(".mc-sfield");
    const box = form.querySelector(`[data-err="${key}"]`);
    if (field) field.classList.toggle("is-invalid", Boolean(msg));
    if (box) {
      box.textContent = msg || "";
      box.hidden = !msg;
    }
  };

  form.addEventListener("submit", (event) => {
    event.preventDefault();
    const data = new FormData(form);
    const name = String(data.get("name") || "").trim();
    const email = String(data.get("email") || "").trim();
    const topic = String(data.get("topic") || "suggestion");
    const message = String(data.get("message") || "").trim();

    const errors = {};
    if (name.length < 2) errors.name = "Vui lòng nhập họ tên của bạn.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) errors.email = "Thư điện tử chưa hợp lệ.";
    if (message.length < 5) errors.message = "Nội dung góp ý cần dài hơn (tối thiểu 5 ký tự).";

    ["name", "email", "message"].forEach((key) => setError(key, errors[key]));
    if (Object.keys(errors).length) {
      const firstBad = form.querySelector(".is-invalid input, .is-invalid textarea");
      if (firstBad) firstBad.focus();
      return;
    }

    addFeedback({ name, email, topic, message });
    form.reset();

    if (done) done.hidden = false;
    if (mailAgain) mailAgain.href = mailtoHref({ name, email, topic, message });
    if (done) done.scrollIntoView({ behavior: "smooth", block: "center" });
  });
}

export { ADMIN_EMAIL };
