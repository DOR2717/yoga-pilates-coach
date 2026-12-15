// 회원 혜택 아이콘: 상단 메뉴 오른쪽에 쿠폰 아이콘을 넣고,
// 누르면 로그인(카카오/이메일) 안내 또는 로그인한 회원의 수강 할인 쿠폰을 보여 줍니다.
// app.js 가 member-config.js → member.js 순서로 불러옵니다.
(function () {
  const cfg = window.YPC_MEMBER || {};
  const ready = !!(cfg.url && cfg.anonKey);
  const header = document.querySelector("header");
  const nav = header && header.querySelector("nav");
  if (!header || !nav || document.querySelector(".ypc-mem")) return;

  const css = document.createElement("style");
  css.textContent = `
  .ypc-right{display:flex;align-items:center}
  .ypc-mem{background:none;border:0;color:inherit;cursor:pointer;margin-left:18px;padding:6px;display:flex;opacity:.85;transition:opacity .2s}
  .ypc-mem:hover,.ypc-mem:focus-visible{opacity:1}
  .ypc-mem svg{width:21px;height:21px}
  .ypc-ov{position:fixed;inset:0;z-index:60;background:#0007;display:flex;align-items:center;justify-content:center;padding:16px;
    font:14px/1.7 "Noto Sans CJK KR","Apple SD Gothic Neo","Malgun Gothic",sans-serif;word-break:keep-all;color:#111}
  .ypc-ov[hidden]{display:none}
  .ypc-card{position:relative;background:#fbfaf7;border-radius:12px;width:100%;max-width:400px;max-height:86vh;overflow:auto;padding:30px 26px 26px;box-shadow:0 20px 60px -20px #0008}
  .ypc-card .x{position:absolute;top:10px;right:12px;background:none;border:0;font-size:22px;line-height:1;color:#888;cursor:pointer;padding:6px}
  .ypc-card .no{font-size:11px;letter-spacing:4px;color:#6b6b6b}
  .ypc-card h2{font-weight:400;font-size:22px;line-height:1.4;margin:4px 0 8px;font-family:"Noto Serif CJK KR","Nanum Myeongjo","Batang",serif}
  .ypc-card p{color:#555;font-size:14px}
  .ypc-card [hidden],.ypc-card form.btns[hidden]{display:none}
  .ypc-card .btn:disabled{cursor:default}
  .ypc-card .blog-preview:not(:empty):not([hidden]){display:grid}
  .ypc-card .blog-preview:empty{display:none}
  .ypc-card .btns{display:grid;gap:10px;margin-top:20px}
  .ypc-card .btn{font:inherit;font-size:14px;border-radius:30px;padding:12px 16px;cursor:pointer;border:1px solid #111;background:#111;color:#fff}
  .ypc-card .btn.kakao{background:#fee500;border-color:#fee500;color:#191919}
  .ypc-card .btn.line{background:none;color:#555;border-color:#0003;padding:8px 14px;font-size:13px}
  .ypc-card .note{font-size:12px;color:#888;margin-top:14px}
  .ypc-coupon{background:#fff;border:1px dashed #0003;border-radius:8px;padding:16px 16px 14px;margin-top:12px}
  .ypc-coupon b{font-weight:600;font-size:15px;display:block}
  .ypc-coupon span.d{display:block;font-size:13px;color:#555;margin-top:2px}
  .ypc-coupon .code{display:flex;gap:8px;align-items:center;margin-top:10px}
  .ypc-coupon code{flex:1;background:#f3f1ec;border-radius:6px;padding:7px 10px;font-size:14px;letter-spacing:1px;word-break:break-all}
  .ypc-coupon .cp{font:inherit;font-size:12px;border:1px solid #111;background:none;border-radius:20px;padding:6px 12px;cursor:pointer}
  .ypc-coupon i{display:block;font-style:normal;font-size:11.5px;color:#888;margin-top:8px}`;
  document.head.appendChild(css);

  const TICKET = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round" aria-hidden="true"><path d="M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4z"/><path d="M14 6v2.5M14 11v2M14 15.5V18" stroke-linecap="round"/></svg>';

  // 상단 메뉴(nav)와 아이콘을 한 묶음으로 만들어 오른쪽에 둔다
  const btn = document.createElement("button");
  btn.type = "button"; btn.className = "ypc-mem";
  btn.setAttribute("aria-label", "회원 혜택"); btn.setAttribute("aria-haspopup", "dialog");
  btn.innerHTML = TICKET;
  const wrap = document.createElement("div");
  wrap.className = "ypc-right";
  nav.replaceWith(wrap);
  wrap.append(nav, btn);

  // 팝업
  const ov = document.createElement("div");
  ov.className = "ypc-ov"; ov.hidden = true;
  const card = document.createElement("div");
  card.className = "ypc-card"; card.setAttribute("role", "dialog"); card.setAttribute("aria-modal", "true");
  card.setAttribute("aria-label", "회원 혜택");
  ov.appendChild(card);
  document.body.appendChild(ov);

  function el(tag, cls, text) {
    const e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  let providers = null, authMessage = "", request = 0;
  let sb = null, user = null, status = ready ? "loading" : "off", coupons = null, couponsFailed = false, isOpen = false;

  function head(title, desc) {
    const x = el("button", "x", "×"); x.type = "button"; x.setAttribute("aria-label", "닫기"); x.onclick = close;
    card.append(x, el("div", "no", "MEMBER"), el("h2", "", title));
    if (desc) card.appendChild(el("p", "", desc));
  }
  function blogLink(value,label){
    if(typeof value!=="string"||!value.trim())return null;
    try{
      const url=new URL(value);
      if(!/^https?:$/.test(url.protocol)||!url.hostname.includes(".")||url.username||url.password||url.href.length>500)return null;
      const a=el("a","btn line",label);
      a.href=url.href;a.target="_blank";a.rel="noopener noreferrer";a.style.textAlign="center";
      return a;
    }catch{return null}
  }
  function line(text, fn) {
    const b = el("button", "btn line", text); b.type = "button"; b.onclick = fn; return b;
  }
  function fmtDate(d) { return String(d).replace(/-/g, "."); }

  function render() {
    card.replaceChildren();
    if (status === "off") {
      head("회원 혜택", "회원 로그인은 준비 중입니다. 곧 만나요.");
    } else if (status === "loading") {
      head("회원 혜택", "불러오는 중입니다…");
    } else if (status === "error") {
      head("연결할 수 없어요", "인터넷 연결을 확인하고 잠시 후 다시 열어 주세요.");
    } else if (!user) {
      head("회원 혜택", "로그인하면 수강 할인 쿠폰을 확인할 수 있어요.");
      const box = el("div", "btns");
      const k = el("button", "btn kakao", "카카오로 시작하기"); k.type = "button"; k.onclick = () => login("kakao");
      box.append(k);
      updateSocial(box);
      let signup=false;
      const toggle=line("이메일 로그인",()=>choose(false));
      const join=line("블로그 회원가입",()=>choose(true));
      box.append(toggle,join);
      function choose(mode){
        const hide=signup===mode&&!form.hidden;
        signup=mode;
        form.hidden=hide;
        toggle.setAttribute("aria-expanded",String(!hide&&!signup));
        join.setAttribute("aria-expanded",String(!hide&&signup));
        blog.hidden=blog.disabled=!signup;
        blog.required=signup;
        hint.hidden=preview.hidden=!signup;
        pass.autocomplete=signup?"new-password":"current-password";
        enter.textContent=signup?"이메일로 회원가입":"로그인";
        note.textContent="";
        if(!hide) email.focus();
      }
      const form=el("form","btns"), email=el("input"), pass=el("input");
      form.hidden=!authMessage;
      form.style.marginTop="4px";
      email.type="email"; email.placeholder="이메일"; email.autocomplete="email";
      pass.type="password"; pass.placeholder="비밀번호"; pass.autocomplete="current-password";
      const blog=el("input"), hint=el("small","","가입 시 공개 블로그 주소가 회원 정보에 저장됩니다.");
      blog.placeholder="블로그 주소 (예: blog.naver.com/myblog)";
      blog.inputMode="url";blog.autocomplete="url";blog.maxLength=500;
      blog.autocapitalize="none";blog.spellcheck=false;
      for(const input of [email,pass,blog]){
        input.required=true; input.setAttribute("aria-label",input.placeholder);
        input.style.cssText="width:100%;box-sizing:border-box;padding:12px;border:1px solid #bbb;border-radius:8px;background:white;color:#222;font-size:16px";
      }
      blog.hidden=blog.disabled=hint.hidden=true;blog.required=false;
      toggle.setAttribute("aria-expanded",String(!form.hidden));
      join.setAttribute("aria-expanded","false");
      const enter=el("button","btn","로그인");
      enter.type="submit";
      const note=el("p","note",authMessage); note.setAttribute("role","status");
      const preview=el("div");
      preview.className="blog-preview";
      blog.oninput=()=>{
        const value=blog.value.trim();
        const link=blogLink(/^https?:\/\//i.test(value)?value:"https://"+value,"입력한 블로그 열기");
        preview.replaceChildren();
        if(link)preview.appendChild(link);
      };
      form.append(email,pass,blog,preview,hint,enter,note);
      form.onsubmit=async event=>{
        event.preventDefault();
        if(enter.disabled)return;
        let blogUrl;
        if(signup){
          try{
            const raw=blog.value.trim();
            const url=new URL(/^https?:\/\//i.test(raw)?raw:"https://"+raw);
            if(!/^https?:$/.test(url.protocol)||!url.hostname.includes(".")||url.username||url.password||/\s/.test(raw)||url.href.length>500)throw Error();
            blogUrl=url.href;
          }catch{note.textContent="블로그 주소를 확인해 주세요. 예: https://blog.naver.com/myblog";blog.focus();return}
        }
        enter.disabled=toggle.disabled=join.disabled=true;
        note.textContent="확인 중…";
        try{
          const credentials={email:email.value.trim(),password:pass.value};
          const {data,error}=signup?await sb.auth.signUp({...credentials,options:{data:{blog_url:blogUrl},emailRedirectTo:location.origin+location.pathname+"?coupon=1"}}):await sb.auth.signInWithPassword(credentials);
          if(error)note.textContent=error.status===429?"잠시 뒤 다시 시도해 주세요.":signup?"가입할 수 없어요. 이메일과 비밀번호(6자 이상)를 확인해 주세요.":"이메일, 비밀번호와 가입 인증 여부를 확인해 주세요.";
          else if(!data.session)note.textContent="가입 확인 메일의 링크를 누른 뒤 로그인해 주세요. 이미 가입했다면 로그인해 주세요.";
        }catch{note.textContent="연결을 확인하고 다시 시도해 주세요."}
        finally{enter.disabled=toggle.disabled=join.disabled=false}
      };
      box.append(form); card.appendChild(box);
      card.appendChild(el("p", "note", "현재 쿠폰은 테스트용으로 실제 결제에 사용할 수 없어요."));
    } else {
      const m = user.user_metadata || {};
      const name = m.name || m.full_name || m.nickname || m.preferred_username || (user.email ? user.email.split("@")[0] : "회원");
      head(name + "님, 반갑습니다", "지금 받을 수 있는 수강 할인 쿠폰이에요.");
      if (coupons === null) {
        card.appendChild(el("p", "note", "쿠폰을 불러오는 중…"));
      } else if (couponsFailed) {
        card.appendChild(el("p", "note", "쿠폰을 불러오지 못했어요. 잠시 후 다시 열어 주세요."));
      } else if (!coupons.length) {
        card.appendChild(el("p", "note", "지금 받을 수 있는 쿠폰이 없어요. 새 쿠폰이 생기면 여기에 보여요."));
      } else {
        coupons.forEach(c => {
          const box = el("div", "ypc-coupon");
          box.appendChild(el("b", "", c.title));
          if (c.description) box.appendChild(el("span", "d", c.description));
          if (c.code) {
            const row = el("div", "code");
            const cp = el("button", "cp", "복사"); cp.type = "button";
            cp.onclick = () => {
              (navigator.clipboard ? navigator.clipboard.writeText(c.code) : Promise.reject())
                .then(() => { cp.textContent = "복사됨"; }, () => { cp.textContent = "직접 복사해 주세요"; });
            };
            row.append(el("code", "", c.code), cp); box.appendChild(row);
          }
          if (c.valid_until) box.appendChild(el("i", "", fmtDate(c.valid_until) + "까지"));
          card.appendChild(box);
        });
      }
      const box = el("div", "btns");
      const mine=blogLink(m.blog_url,"내 블로그 열기");
      if(mine)box.appendChild(mine);
      box.appendChild(line("로그아웃", logout));
      card.appendChild(box);
    }
  }

  function open() { isOpen = true; ov.hidden = false; if(couponsFailed)coupons=null; render(); loadCoupons(); const x = card.querySelector(".x"); if (x) x.focus(); }
  function close() { isOpen = false; ov.hidden = true; btn.focus(); }
  btn.onclick = open;
  const link=document.getElementById("coupon-link");
  if(link)link.onclick=e=>{e.preventDefault();open()};
  const params=new URLSearchParams(location.search);
  if(params.has("coupon")||location.hash==="#coupon"||/^#(access_token|error)=/.test(location.hash)){
    if(location.hash.startsWith("#error")||params.has("error"))authMessage="로그인이 완료되지 않았어요. 다시 시도해 주세요.";
    open();
  }
  if(ready)fetch(cfg.url+"/auth/v1/settings",{headers:{apikey:cfg.anonKey}})
    .then(r=>r.json()).then(data=>{
      providers=data.external||{};
      updateSocial(card);
    }).catch(()=>{providers=false;updateSocial(card)});
  function updateSocial(root){
    for(const [key,label] of [["kakao","카카오"]]){
      const button=root.querySelector("."+key);
      if(!button)continue;
      button.disabled=providers?.[key]!==true;
      button.textContent=label+"로 시작하기"+(!button.disabled?"":providers===null?" · 확인 중":providers===false?" · 연결 확인 실패":" · 준비 중");
    }
  }
  ov.addEventListener("click", e => { if (e.target === ov) close(); });
  document.addEventListener("keydown", e => { if (e.key === "Escape" && isOpen) close(); });

  async function login(provider) {
    if (!sb || !providers?.[provider]) return;
    const { error } = await sb.auth.signInWithOAuth({ provider, options: { redirectTo: location.origin + location.pathname+"?coupon=1" } });
    if (error) { status = "error"; render(); }
  }
  async function logout() { if (sb) await sb.auth.signOut(); }

  async function loadCoupons() {
    if (!sb || !user || coupons !== null) return;
    const ticket=++request;
    const { data, error } = await sb.from("coupons").select("title,description,code,valid_until").order("created_at", { ascending: false });
    if(ticket!==request||!user)return;
    couponsFailed = !!error; coupons = error ? [] : (data || []);
    if (isOpen) render();
  }

  // 로그인 라이브러리(Supabase)는 설정이 채워져 있을 때만 불러온다
  if (ready) {
    const s = document.createElement("script");
    s.src = "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.min.js";
    s.onerror = () => { status = "error"; if (isOpen) render(); };
    s.onload = () => {
      try {
        sb = window.supabase.createClient(cfg.url, cfg.anonKey);
        sb.auth.onAuthStateChange((_ev, session) => {
          const next=session?.user||null;
          if(status==="ready"&&user?.id===next?.id)return;
          request++; user=next; coupons=null; couponsFailed=false; status="ready";
          if(user)authMessage="";
          if(isOpen){render();setTimeout(loadCoupons,0)}
        });
      } catch (e) { status = "error"; if (isOpen) render(); }
    };
    document.head.appendChild(s);
  }
})();
