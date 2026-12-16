"""블로그 페이지 만들기.

사용법 (저장소 맨 위 폴더에서):  python tools/make_blog.py .
- 아래 POSTS 목록에 글을 추가/수정한 뒤 실행하면
  blog/index.html 과 blog/posts/<slug>.html 이 다시 만들어집니다.
- 실행 결과로 홈 '최근 글' 카드 HTML(최신 3개)이 화면에 출력됩니다.
  홈(index.html)의 <div class="posts"> 안을 그 내용으로 바꿔 주세요.
- 새 글을 추가하면 sw.js 의 FILES 에도 주소를 넣고 CACHE 버전을 하나 올리세요.
"""
import os, sys, html
BASE = "https://dor2717.github.io/yoga-pilates-coach/"
root = sys.argv[1]
CAT = {"요가": "#fbf8f3", "필라테스": "#f5f8fa", "자이로토닉": "#f7f6fa", "아동발달": "#fbf6f4"}

POSTS = [
 dict(slug="desk-stretch", date="2026.12.14", cat="요가",
  title="오래 앉아 있는 날, 5분 스트레칭",
  summary="하루 대부분을 앉아서 보낸다면 목·어깨·허리가 쉽게 굳습니다. 의자에서 바로 할 수 있는 다섯 가지 동작을 소개합니다.",
  body="""<p>책상 앞에 오래 앉아 있으면 몸은 한 자세로 굳어 갑니다. 목은 앞으로 빠지고, 어깨는 말리고, 골반 주변은 뻐근해지지요. 거창한 운동이 아니어도 괜찮습니다. 한 시간에 한 번, 5분만 몸을 깨워 주세요.</p>
<h2>시작하기 전에</h2>
<p>의자 앞쪽에 앉아 두 발을 바닥에 붙이고, 정수리가 위로 길어진다는 느낌으로 앉습니다. 모든 동작은 숨을 참지 않고, 아프지 않은 범위에서만 합니다.</p>
<h2>1. 목 옆 늘리기</h2>
<p>오른손으로 의자 옆을 잡고, 고개를 왼쪽으로 천천히 기울입니다. 오른쪽 목 옆이 늘어나는 느낌으로 다섯 번 호흡하고 반대쪽도 합니다.</p>
<h2>2. 어깨 돌리기</h2>
<p>숨을 들이쉬며 어깨를 귀 쪽으로 올리고, 내쉬며 뒤로 크게 돌려 내립니다. 다섯 번 반복합니다.</p>
<h2>3. 앉아서 비틀기</h2>
<p>숨을 들이쉬며 허리를 세우고, 내쉬며 몸통을 오른쪽으로 돌립니다. 골반은 정면을 유지하고, 다섯 번 호흡 뒤 반대쪽도 합니다.</p>
<h2>4. 고양이·소 자세(앉아서)</h2>
<p>두 손을 무릎에 올립니다. 들이쉬며 가슴을 열고 시선을 살짝 위로, 내쉬며 등을 둥글게 말아 배꼽을 봅니다. 호흡에 맞춰 여섯 번 오갑니다.</p>
<h2>5. 엉덩이 늘리기</h2>
<p>오른쪽 발목을 왼쪽 무릎 위에 올리고, 허리를 편 채 상체를 조금 앞으로 기울입니다. 오른쪽 엉덩이가 늘어나는 느낌으로 다섯 번 호흡하고 반대쪽도 합니다.</p>
<div class="note">통증이 있거나 수술·질환이 있다면 무리하지 말고, 먼저 전문가와 상의해 주세요.</div>"""),
 dict(slug="yoga-vs-pilates", date="2026.12.07", cat="필라테스",
  title="요가와 필라테스, 무엇이 다를까요?",
  summary="둘 다 매트 위에서 호흡하며 움직이지만 출발점과 초점이 다릅니다. 나에게 맞는 수업을 고르는 기준을 정리했습니다.",
  body="""<p>“요가랑 필라테스, 뭐가 달라요?” 처음 문의하시는 분들께 가장 많이 듣는 질문입니다. 둘 다 매트 위에서 호흡과 함께 움직이지만, 시작된 배경과 중심을 두는 곳이 조금 다릅니다.</p>
<h2>요가</h2>
<p>고대 인도에서 시작된 심신 수련입니다. 자세(아사나), 호흡, 명상을 함께 다루며, 몸을 늘리고 마음을 가라앉히는 데 무게를 둡니다. 한 자세에 머무르며 호흡을 느끼는 시간이 상대적으로 깁니다.</p>
<h2>필라테스</h2>
<p>20세기 초 조지프 필라테스가 만든 운동법입니다. 몸통(코어)의 힘, 몸의 정렬, 정확한 움직임에 초점을 둡니다. 매트에서도 하고, 리포머 같은 전용 기구를 쓰기도 합니다.</p>
<h2>이렇게 골라 보세요</h2>
<ul>
<li><strong>몸이 뻣뻣하고 긴장이 잦다면</strong> — 요가로 호흡과 이완을 먼저 익혀 보세요.</li>
<li><strong>자세를 바로잡고 몸통 힘을 기르고 싶다면</strong> — 필라테스가 잘 맞습니다.</li>
<li><strong>둘 다 궁금하다면</strong> — 번갈아 경험해 보고, 몸이 더 편안하게 반응하는 쪽을 고르셔도 좋습니다.</li>
</ul>
<p>어느 쪽이든 중요한 것은 지금 내 몸의 상태에서 시작하는 것입니다. 상담 때 평소 생활과 불편한 곳을 알려 주시면 수업 방향을 함께 정할 수 있습니다.</p>"""),
 dict(slug="gyrotonic-first", date="2026.12.01", cat="자이로토닉",
  title="자이로토닉, 처음이라면 알아 두면 좋은 것",
  summary="원과 나선을 그리는 움직임, 전용 기구, 호흡의 리듬. 처음 자이로토닉 수업에 오기 전에 궁금한 점을 모았습니다.",
  body="""<p>자이로토닉은 아직 낯선 분이 많습니다. 기구 모양이 독특해서 어렵게 느껴지기도 하지요. 처음 오시는 분들이 자주 묻는 것들을 정리했습니다.</p>
<h2>어떤 운동인가요?</h2>
<p>원과 나선을 그리는 움직임을 호흡에 맞춰 끊김 없이 이어 가는 운동입니다. 척추를 앞뒤·옆·회전 방향으로 부드럽게 움직이며, 관절을 크고 둥글게 쓰는 것이 특징입니다.</p>
<h2>기구가 꼭 필요한가요?</h2>
<p>도르래와 손잡이가 달린 전용 기구를 주로 사용합니다. 기구가 움직임의 방향을 안내해 주기 때문에 처음이어도 큰 흐름을 따라가기 어렵지 않습니다.</p>
<h2>무엇을 준비하면 되나요?</h2>
<ul>
<li>몸을 크게 움직이기 편한 옷</li>
<li>식사는 수업 1~2시간 전에 가볍게</li>
<li>불편한 부위나 최근 다친 곳이 있다면 미리 알려 주세요</li>
</ul>
<h2>첫 수업은 이렇게 진행돼요</h2>
<p>호흡과 기본 움직임을 먼저 익히고, 기구에서 짧은 흐름을 이어 본 뒤 정리합니다. 잘하려고 애쓰기보다 움직임의 리듬을 느끼는 것에서 시작하면 충분합니다.</p>"""),
]

HEAD = """<!DOCTYPE html>
<html lang="ko"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>{title}</title>
<meta name="description" content="{desc}">
<link rel="canonical" href="{canon}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="MOVEMENT STUDIO">
<meta property="og:locale" content="ko_KR">
<meta property="og:title" content="{title}">
<meta property="og:description" content="{desc}">
<meta property="og:url" content="{canon}">
<meta property="og:image" content="https://dor2717.github.io/yoga-pilates-coach/icons/icon-512.png">
<meta name="twitter:card" content="summary">
<link rel="stylesheet" href="{up}blog/blog.css">
<link rel="manifest" href="{up}manifest.webmanifest">
<meta name="theme-color" content="#fbfaf7">
<link rel="icon" type="image/png" sizes="32x32" href="{up}icons/favicon-32.png">
<link rel="apple-touch-icon" href="{up}icons/apple-touch-icon.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="MOVEMENT">
</head><body>
<header><a class="logo" href="{up}">MOVEMENT STUDIO</a>
<nav><a href="{up}">HOME</a><a href="{up}blog/" class="on">BLOG</a><a href="{up}network/">NETWORK</a><a href="{up}store/">STORE</a></nav></header>
"""
FOOT = """<footer>© MOVEMENT STUDIO</footer>
<script src="{up}app.js" data-root="{up}" defer></script>
</body></html>
"""

AUTHOR = """<div class="author"><b>MOVEMENT STUDIO 대표 강사</b><span>수성대학교 치료재활학과 학사 · 운동발달재활사(보건복지부 국가자격 인증, 증빙 비공개)</span><small>가상 블로그입니다. 글은 연습용 일반 정보이며 의학적 조언이 아닙니다.</small><div><a href="{up}">홈</a> · <a href="{up}store/">스토어</a> · <a href="{up}network/">네트워크</a> · <a href="{up}#contact">문의하기</a></div></div>"""
REL = {"매트": "매트", "소도구": "소도구", "의류": "의류"}

def card(p, prefix):
    return (f'<a class="post" href="{prefix}{p["slug"]}.html" style="--c:{CAT[p["cat"]]}">'
            f'<i>{p["date"]} · {p["cat"]}</i><h3 class="serif">{html.escape(p["title"])}</h3>'
            f'<p>{html.escape(p["summary"])}</p><span class="go">읽기</span></a>')

os.makedirs(os.path.join(root, "blog", "posts"), exist_ok=True)
POSTS += [
 dict(slug="choose-mat", date="2026.12.15", cat="요가", related="매트",
  title="매트 두께, 어떻게 고를까요?",
  summary="요가 매트와 필라테스 매트는 두께가 다른 이유가 있습니다. 내 수업과 몸에 맞는 두께를 고르는 기준입니다.",
  body="""<p>처음 매트를 사려면 두께부터 고민하게 됩니다. 두껍다고 무조건 좋은 것도, 얇다고 불편한 것도 아닙니다. 어떤 움직임을 주로 하는지가 기준입니다.</p>
<h2>요가 매트 (4~6mm)</h2>
<p>한 발로 서거나 균형을 잡는 동작이 많아 너무 두꺼우면 흔들립니다. 바닥을 단단히 느낄 수 있는 4~6mm가 무난합니다. 무릎이 예민하다면 6mm를 권합니다.</p>
<h2>필라테스 매트 (8~12mm)</h2>
<p>척추를 굴리거나 누워서 하는 동작이 많아 등뼈와 꼬리뼈가 닿는 곳에 쿠션이 필요합니다. 도톰한 10mm 안팎이 편합니다.</p>
<h2>고를 때 체크할 것</h2>
<ul><li>미끄럼: 손바닥과 발이 매트 위에서 밀리지 않는지</li><li>무게: 들고 다닐 수 있는 무게인지</li><li>냄새·소재: 처음 펼쳤을 때 냄새가 심하지 않은지</li></ul>
<p>수업에서 쓰는 매트는 <a href="../../store/">스토어(가상)</a>에서 볼 수 있습니다.</p>"""),
 dict(slug="props-guide", date="2026.12.12", cat="필라테스", related="소도구",
  title="블록·스트랩·링, 소도구 쓰는 법",
  summary="소도구는 동작을 쉽게 만드는 보조가 아니라 몸의 방향을 알려 주는 안내자입니다. 네 가지 도구의 기본 쓰임새입니다.",
  body="""<p>처음에는 도구를 쓰는 것이 '못해서'라고 느끼기 쉽습니다. 하지만 도구는 몸이 가야 할 방향을 알려 주는 안내자에 가깝습니다.</p>
<h2>요가 블록</h2><p>손이 바닥에 닿지 않는 전굴이나 삼각 자세에서 바닥을 높여 줍니다. 허리를 둥글게 말지 않고 길게 늘일 수 있습니다.</p>
<h2>요가 스트랩</h2><p>누워서 발바닥에 걸어 다리를 늘일 때 씁니다. 팔을 쭉 펴고 어깨를 편안하게 둘 수 있습니다.</p>
<h2>필라테스 링</h2><p>양손이나 허벅지 사이에 끼우고 누르면 안쪽 근육의 쓰임이 분명하게 느껴집니다. 힘을 주는 방향을 찾는 데 도움이 됩니다.</p>
<h2>소프트 볼</h2><p>등이나 골반 아래에 받치면 이완을, 다리 사이에 끼우면 코어 연결을 느끼게 합니다.</p>
<div class="note">통증이 있으면 즉시 멈추고, 질환이 있다면 먼저 전문가와 상의해 주세요.</div>"""),
 dict(slug="breath-5min", date="2026.12.10", cat="요가", related="매트",
  title="자기 전 5분, 호흡으로 하루 닫기",
  summary="복잡한 동작 없이 숨만 길게 쉬어도 몸은 달라집니다. 잠들기 전에 해 볼 수 있는 5분 호흡 루틴입니다.",
  body="""<p>하루 끝에는 머리가 바쁘고 몸은 긴장해 있습니다. 숨을 길게 내쉬는 것만으로도 몸은 이완 쪽으로 방향을 바꿉니다.</p>
<h2>준비</h2><p>침대나 매트에 편하게 눕고, 한 손은 가슴에, 한 손은 배에 올립니다.</p>
<h2>1~2분: 관찰하기</h2><p>숨을 바꾸지 말고 들고 나는 흐름만 바라봅니다.</p>
<h2>3~4분: 길게 내쉬기</h2><p>코로 4초 들이쉬고, 입이나 코로 6초 내쉽니다. 배가 부풀고 꺼지는 것을 느낍니다.</p>
<h2>마지막 1분</h2><p>호흡을 자연스럽게 두고, 오늘 몸이 고마웠던 곳을 한 군데 떠올려 봅니다.</p>
<div class="note">어지럽거나 불편하면 평소 호흡으로 돌아와 주세요.</div>"""),
 dict(slug="kids-movement", date="2026.12.05", cat="아동발달", related="의류",
  title="아이와 함께하는 집 안 움직임 놀이",
  summary="아이에게 운동은 놀이입니다. 거실에서 5분이면 할 수 있는 균형·유연·협응 놀이 세 가지를 소개합니다.",
  body="""<p>아이들은 정해진 동작을 따라 하기보다 이야기 속에서 몸을 움직일 때 더 오래 즐깁니다. 놀이처럼 시작해 보세요.</p>
<h2>동물 걷기</h2><p>곰처럼 네 발로, 게처럼 옆으로, 개구리처럼 쪼그려 뛰며 방 안을 건너 봅니다. 팔과 다리의 협응을 키웁니다.</p>
<h2>한 발 서기 놀이</h2><p>'플라밍고가 되어 열을 세 보자'로 시작합니다. 균형을 잡는 시간을 아이 속도에 맞춰 늘립니다.</p>
<h2>수건 줄다리기</h2><p>수건 양 끝을 잡고 천천히 당기고 풀며 몸통과 어깨 힘을 씁니다.</p>
<ul><li>미끄럽지 않은 바닥에서, 양말보다는 맨발이나 논슬립을 권합니다</li><li>'잘했다'보다 '재밌었다'를 먼저 이야기해 주세요</li></ul>"""),
 dict(slug="class-wear", date="2026.12.03", cat="필라테스", related="의류",
  title="수업복, 이렇게 고르면 편합니다",
  summary="몸의 정렬이 보이고 움직임을 방해하지 않는 옷이 좋은 수업복입니다. 고를 때 확인할 점을 정리했습니다.",
  body="""<p>수업복은 멋보다 움직임이 먼저입니다. 다음 세 가지만 확인하세요.</p>
<h2>1. 신축성</h2><p>앉고, 굽히고, 다리를 들어도 당기거나 말려 올라가지 않는지 확인합니다.</p>
<h2>2. 몸의 선</h2><p>너무 헐렁하면 강사가 정렬을 봐 주기 어렵고, 너무 얇으면 비칠 수 있습니다. 적당히 달라붙는 핏이 좋습니다.</p>
<h2>3. 양말과 신발</h2><p>매트 위에서는 미끄럼을 줄여 주는 논슬립 양말이 안정적입니다.</p>
<p>수업에서 쓰는 의류는 <a href="../../store/">스토어(가상)</a>에서 볼 수 있습니다.</p>"""),
]
POSTS.sort(key=lambda p: p["date"], reverse=True)

# 목록
up = "../"
lst = HEAD.format(title="블로그 | MOVEMENT STUDIO", desc="요가, 필라테스, 자이로토닉, 아동발달 이야기와 운동 팁", up=up, canon=BASE + "blog/")
lst += '<main><div class="no">BLOG</div><h1 class="serif">움직임 이야기</h1>'
lst += '<p class="lead">수업에서 나누는 이야기와 일상에서 해 볼 수 있는 운동 팁을 기록합니다.</p>'
lst += AUTHOR.format(up="../")
lst += '<div class="posts">' + "\n".join(card(p, "posts/") for p in POSTS) + "</div></main>\n"
LOADER = '<script src="../member-config.js"></script>\n<script>\n// DB(Supabase)에 새로 올라온 글(파일이 없는 글)을 목록 맨 위에 추가한다.\n(async()=>{const C=window.YPC_MEMBER;if(!C||!C.url)return;try{\n const r=await fetch(C.url+"/rest/v1/ypc_posts?select=slug,title,summary,category,date&static=eq.false&active=eq.true&order=date.desc",{headers:{apikey:C.anonKey,Authorization:"Bearer "+C.anonKey}});if(!r.ok)return;\n const L=await r.json(),box=document.querySelector(".posts"),col={"요가":"#fbf8f3","필라테스":"#f5f8fa","자이로토닉":"#f7f6fa","아동발달":"#fbf6f4"};\n L.reverse().forEach(p=>{const a=document.createElement("a");a.className="post";a.href="post.html?slug="+encodeURIComponent(p.slug);a.style.setProperty("--c",col[p.category]||"#fbfaf7");\n  a.innerHTML="<i></i><h3 class=\'serif\'></h3><p></p><span class=\'go\'>읽기</span>";a.querySelector("i").textContent=p.date+" · "+p.category;a.querySelector("h3").textContent=p.title;a.querySelector("p").textContent=p.summary||"";box.prepend(a)})}catch{}})();\n</script>\n'
lst += LOADER + FOOT.format(up=up)
open(os.path.join(root, "blog", "index.html"), "w", encoding="utf-8").write(lst)

# 글
up = "../../"
for i, p in enumerate(POSTS):
    h = HEAD.format(title=html.escape(f'{p["title"]} | MOVEMENT STUDIO 블로그'), desc=html.escape(p["summary"]), up=up, canon=BASE + "blog/posts/" + p["slug"] + ".html")
    h += f'<main><article><div class="meta"><span class="tag" style="--c:{CAT[p["cat"]]}">{p["cat"]}</span>{p["date"]}</div>'
    h += f'<h1 class="serif">{html.escape(p["title"])}</h1><div class="body">{p["body"]}</div>'
    h += AUTHOR.format(up=up)
    h += f'<div class="ask"><p>수업이나 특강이 궁금하시면 편하게 문의해 주세요.</p>'
    h += f'<a class="cta" href="{up}#contact">문의하기</a></div>'
    others = [q for q in POSTS if q is not p][:3]
    h += '<h2 class="serif" style="margin-top:40px">다른 글</h2><div class="posts">' + "\n".join(card(q, "") for q in others) + '</div>'
    if p.get("related"):
        h += f'<p style="margin-top:24px"><a class="cta" href="{up}store/#{p["related"]}">관련 상품 보기 (가상 스토어)</a></p>'
    h += f'<div class="end"><a href="../">← 글 목록</a><a href="{up}">홈으로</a></div></article></main>\n'
    h += FOOT.format(up=up)
    open(os.path.join(root, "blog", "posts", p["slug"] + ".html"), "w", encoding="utf-8").write(h)

# 홈 '최근 글' 카드 (홈에서 붙여 넣을 조각)
print("\n".join(card(p, "blog/posts/") for p in POSTS[:3]))
