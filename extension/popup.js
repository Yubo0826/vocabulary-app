/**
 * 工具列視窗（點瀏覽器右上角的 Moji 圖示）：顯示 Moji 網站的登入狀態與使用方式。
 * 登入狀態由 background.js 呼叫 GET /api/extension/me（帶網站的 cookie）。
 */
import { getBaseUrl } from "./config.js";

const account = document.getElementById("account");
const site = document.getElementById("site");

document.getElementById("options").addEventListener("click", () => {
  chrome.runtime.openOptionsPage();
  window.close();
});

const base = await getBaseUrl();
site.textContent = new URL(base).host;
site.title = base;

const res = await chrome.runtime.sendMessage({ type: "me" }).catch((err) => ({ ok: false, error: String(err) }));

if (!res?.ok) {
  account.replaceChildren(
    el("p", { className: "error" }, res?.error ?? "無法取得登入狀態"),
    actions(button("開啟 Moji", "filled", "/")),
  );
} else if (res.data?.user) {
  const { name, email, image } = res.data.user;
  const avatar = el("span", { className: "avatar", ariaHidden: "true" });
  if (image) {
    const img = el("img", { alt: "", referrerPolicy: "no-referrer" });
    img.src = image;
    img.addEventListener("error", () => avatar.replaceChildren(initial(name || email)));
    avatar.append(img);
  } else {
    avatar.append(initial(name || email));
  }
  account.replaceChildren(
    el("div", { className: "who" }, avatar, el("div", {}, el("div", { className: "name" }, name || email), el("div", { className: "email" }, email))),
    el("p", { className: "hint" }, "已登入。在 Moji 開啟的頁面可以直接收藏、寫筆記。"),
    actions(button("我的收藏", "filled", "/saved"), button("複習", "text", "/review")),
  );
} else {
  account.replaceChildren(
    el("div", { className: "status" }, el("span", { className: "dot" }), "尚未登入"),
    el("p", { className: "hint" }, "不登入也能查字；登入 Moji 後才能收藏單字、寫筆記和複習。"),
    actions(button("登入", "filled", "/login"), button("建立帳號", "text", "/signup")),
  );
}

// ---------------------------------------------------------------- 小工具

function el(tag, props = {}, ...children) {
  const node = Object.assign(document.createElement(tag), props);
  node.append(...children);
  return node;
}

function initial(text) {
  return (text || "?").trim().charAt(0).toUpperCase();
}

function actions(...buttons) {
  return el("div", { className: "actions" }, ...buttons);
}

/** 在新分頁開啟 Moji 網站的頁面，然後關掉視窗 */
function button(label, variant, path) {
  const node = el("button", { type: "button", className: `btn ${variant}` }, label);
  node.addEventListener("click", async () => {
    await chrome.tabs.create({ url: base + path });
    window.close();
  });
  return node;
}
