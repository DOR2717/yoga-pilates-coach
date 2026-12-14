// 앱(홈 화면 설치)으로 쓰는 분들을 위한 공통 기능
// 1) 휴대폰에서 설치 안내  2) 새 내용이 올라오면 새로고침 안내  3) 서비스 워커 등록(오프라인)  4) 회원 혜택 아이콘
// 각 페이지에서 <script src="(상대경로)app.js" data-root="(상대경로)" defer></script> 로 불러옵니다.
(function () {
  const root = (document.currentScript && document.currentScript.dataset.root) || "./";
  const KEY = "ypc-install-dismissed";
  const ua = navigator.userAgent;
  const isIOS = /iPhone|iPad|iPod/.test(ua) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isMobile = isIOS || /Android/.test(ua);
  const standalone = window.matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;

  const css = document.createElement("style");
  css.textContent = `
  .ypc-bar{position:fixed;left:12px;right:12px;bottom:12px;z-index:50;display:flex;align-items:center;gap:12px;
    background:#fff;color:#111;border:1px solid #e6e6e6;border-radius:12px;padding:14px 14px 14px 16px;
    box-shadow:0 10px 30px -12px #0004;font:14px/1.5 "Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;
    transform:translateY(130%);transition:transform .4s;max-width:520px;margin:auto;word-break:keep-all}
  .ypc-bar.on{transform:none}
  .ypc-bar img{width:40px;height:40px;border-radius:9px;flex:none}
  .ypc-bar .t{flex:1}.ypc-bar b{display:block;font-weight:600;font-size:14px}
  .ypc-bar span{font-size:12.5px;color:#555}
  .ypc-bar svg{width:14px;height:14px;vertical-align:-2px}
  .ypc-bar button{font:inherit;font-size:13px;border-radius:20px;padding:8px 14px;cursor:pointer;border:1px solid #111;background:#111;color:#fff;flex:none}
  .ypc-bar button.x{background:none;border:0;color:#888;padding:6px;font-size:18px;line-height:1}
  .ypc-bar.dark{background:#111;color:#fff;border-color:#111}.ypc-bar.dark span{color:#ccc}
  .ypc-bar.dark button{background:#fff;color:#111;border-color:#fff}`;
  document.head.appendChild(css);

  function bar(html, cls) {
    const el = document.createElement("div");
    el.className = "ypc-bar " + (cls || "");
    el.setAttribute("role", "status");
    el.innerHTML = html;
    document.body.appendChild(el);
    requestAnimationFrame(() => requestAnimationFrame(() => el.classList.add("on")));
    return el;
  }
  function close(el) { el.classList.remove("on"); setTimeout(() => el.remove(), 450); }
  let dismissed = false;
  try { dismissed = localStorage.getItem(KEY) === "1"; } catch (e) {}
  const remember = () => { try { localStorage.setItem(KEY, "1"); } catch (e) {} };

  // 1) 설치 안내 — 휴대폰, 아직 설치 안 했고, 닫은 적 없을 때만
  const icon = `<img src="${root}icons/apple-touch-icon.png" alt="">`;
  const SHARE = `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><path d="M12 3v12M7 8l5-5 5 5M5 12v8h14v-8"/></svg>`;
  if (isMobile && !standalone && !dismissed) {
    if (isIOS) {
      setTimeout(() => {
        const el = bar(`${icon}<div class="t"><b>앱처럼 설치하기</b><span>Safari 아래 ${SHARE} 공유 버튼 → <b style="display:inline">홈 화면에 추가</b></span></div><button class="x" aria-label="닫기">×</button>`);
        el.querySelector(".x").onclick = () => { remember(); close(el); };
      }, 2500);
    } else {
      window.addEventListener("beforeinstallprompt", e => {
        e.preventDefault();
        const ev = e;
        const el = bar(`${icon}<div class="t"><b>앱처럼 설치하기</b><span>홈 화면에서 바로 열 수 있어요</span></div><button class="go">설치</button><button class="x" aria-label="닫기">×</button>`);
        el.querySelector(".go").onclick = async () => { close(el); ev.prompt(); await ev.userChoice.catch(() => {}); remember(); };
        el.querySelector(".x").onclick = () => { remember(); close(el); };
      });
    }
  }
  window.addEventListener("appinstalled", remember);

  // 2) 서비스 워커 등록 + 새 내용 안내
  if ("serviceWorker" in navigator) {
    const hadController = !!navigator.serviceWorker.controller;
    let shown = false;
    navigator.serviceWorker.addEventListener("controllerchange", () => {
      if (!hadController || shown) return;   // 처음 설치 때는 안내하지 않음
      shown = true;
      const el = bar(`<div class="t"><b>새 내용이 있어요</b><span>새로고침하면 최신 화면으로 바뀌어요</span></div><button class="go">새로고침</button><button class="x" aria-label="닫기">×</button>`, "dark");
      el.querySelector(".go").onclick = () => location.reload();
      el.querySelector(".x").onclick = () => close(el);
    });
    window.addEventListener("load", () => {
      navigator.serviceWorker.register(root + "sw.js").then(reg => reg.update()).catch(() => {});
    });
  }

  // 3) 회원 혜택 아이콘(로그인 + 수강 할인 쿠폰) — 설정은 member-config.js
  ["member-config.js", "member.js"].forEach(f => {
    const s = document.createElement("script");
    s.src = root + f; s.async = false;
    document.head.appendChild(s);
  });
})();
