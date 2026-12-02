
(function(){
    var p = new URLSearchParams(location.search);
    if(!p.get('shell')) return;

    /* ?shell=1 → shell.html 로 즉시 이동 (쿼리스트링 그대로 전달) */
    window.location.replace('shell.html' + location.search);
})();
(function(){
    var p = new URLSearchParams(location.search);
    if(!p.get('shell')) return;

    var th = p.get('theme') || 'light';
    document.documentElement.setAttribute('data-theme', th);
    localStorage.setItem('fwork_theme', th);

    /* 모바일 바텀바 숨김 */
    var bar = document.getElementById('mobileBottomBar');
    if(bar) bar.style.display = 'none';

    var _dark = (th === 'dark');
    var _fg   = _dark ? '#F1F5F9' : '#1E293B';

    function _thIco(d, c){
        return d
            ? '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>'
            : '<svg width="30" height="30" viewBox="0 0 24 24" fill="none" stroke="'+c+'" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="5"/><line x1="12" y1="1" x2="12" y2="3"/><line x1="12" y1="21" x2="12" y2="23"/><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"/><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"/><line x1="1" y1="12" x2="3" y2="12"/><line x1="21" y1="12" x2="23" y2="12"/><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"/><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"/></svg>';
    }

    /* ── 헤더: 높이 증가 · 로고·제목 중앙 · 좌우 버튼 절대배치 ── */
    var dHeader = document.querySelector('body > header');
    var menuBtn = null;
    if(dHeader){
        dHeader.style.minHeight = '100px';
        dHeader.style.padding = '0 16px';
        dHeader.style.position = 'relative';
        dHeader.style.justifyContent = 'center';
        dHeader.style.alignItems = 'center';

        /* 로고·제목 텍스트 크기 +4px */
        var titleGrp = document.getElementById('headerTitleGroup');
        if(titleGrp){
            var h1El = titleGrp.querySelector('h1');
            if(h1El) h1El.style.setProperty('font-size', '25px', 'important');
            var iconWrap = titleGrp.querySelector('div');
            if(iconWrap){ iconWrap.style.padding = '10px'; iconWrap.style.borderRadius = '12px'; }
        }

        /* 기존 햄버거 헤더에서 숨김 */
        var origHam = document.getElementById('sidebarToggleBtn');
        if(origHam) origHam.style.display = 'none';

        /* ← 뒤로가기 (절대 좌측) */
        var backBtn = document.createElement('button');
        backBtn.style.cssText = 'position:absolute;left:12px;top:50%;transform:translateY(-50%);display:flex;align-items:center;justify-content:center;width:64px;height:64px;border-radius:16px;border:none;background:transparent;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent;';
        backBtn.innerHTML = '<svg width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="'+_fg+'" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="15 18 9 12 15 6"/></svg>';
        backBtn.onclick = function(){ window.location.href = './index.html'; };
        dHeader.insertBefore(backBtn, dHeader.firstChild);

        /* 라이트/다크 토글 (절대 우측) */
        var thBtn = document.createElement('button');
        thBtn.style.cssText = 'position:absolute;right:12px;top:50%;transform:translateY(-50%);width:60px;height:60px;border-radius:15px;background:rgba(128,128,128,0.12);border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;padding:0;-webkit-tap-highlight-color:transparent;';
        thBtn.innerHTML = _thIco(_dark, _fg);
        thBtn.onclick = function(e){
            e.stopPropagation();
            var cur = document.documentElement.getAttribute('data-theme') || 'dark';
            var nxt = cur === 'dark' ? 'light' : 'dark';
            document.documentElement.setAttribute('data-theme', nxt);
            localStorage.setItem('fwork_theme', nxt);
            var nd = (nxt === 'dark');
            var nfg = nd ? '#F1F5F9' : '#1E293B';
            thBtn.innerHTML = _thIco(nd, nfg);
            var bArr = backBtn.querySelector('svg');
            if(bArr) bArr.setAttribute('stroke', nfg);
            if(menuBtn){
                var mArr = menuBtn.querySelector('svg');
                if(mArr) mArr.setAttribute('stroke', nfg);
            }
        };
        dHeader.appendChild(thBtn);
    }

    /* ── 햄버거 버튼 (아이콘만): 카드 그리드 상단 좌측 ── */
    var mainGrid = document.getElementById('mainGrid');
    if(mainGrid){
        menuBtn = document.createElement('button');
        menuBtn.style.cssText = 'display:inline-flex;align-items:center;justify-content:center;width:52px;height:52px;border-radius:14px;border:none;background:transparent;cursor:pointer;-webkit-tap-highlight-color:transparent;';
        menuBtn.innerHTML = '<svg width="25" height="25" viewBox="0 0 24 24" fill="none" stroke="'+_fg+'" stroke-width="2.5" stroke-linecap="round"><line x1="3" y1="6" x2="21" y2="6"/><line x1="3" y1="12" x2="21" y2="12"/><line x1="3" y1="18" x2="21" y2="18"/></svg>';
        menuBtn.onclick = function(){ if(typeof openFilterDrawer==='function') openFilterDrawer(); };
        mainGrid.insertBefore(menuBtn, mainGrid.firstChild);
    }

    /* ── 카드 캐러셀 (position:absolute 슬라이드, 터치 스와이프) ── */
    function _shellCarousel(gridId, labels, minH, cardPad) {
        var grid = document.getElementById(gridId);
        if (!grid) return;
        var cards = Array.from(grid.children);
        var n = cards.length;
        if (n <= 1) return;
        var navId = gridId + '_cnav';
        if (document.getElementById(navId)) return;
        var cur = 0, _anim = false;

        /* ── 그리드: position:relative + overflow:hidden 슬라이더 컨테이너 ── */
        grid.style.setProperty('display', 'block', 'important');
        grid.style.setProperty('width', '100%', 'important');
        grid.style.setProperty('max-width', '100%', 'important');
        grid.style.setProperty('position', 'relative', 'important');
        grid.style.setProperty('overflow', 'hidden', 'important');

        /* ── 카드 초기 설정 ── */
        cards.forEach(function(c, i) {
            c.style.setProperty('display', i === 0 ? 'flex' : 'none', 'important');
            c.style.setProperty('flex-direction', 'column', 'important');
            c.style.setProperty('width', '100%', 'important');
            c.style.setProperty('max-width', '100%', 'important');
            c.style.setProperty('box-sizing', 'border-box', 'important');
            c.style.setProperty('font-size', '120%', 'important');
            if (minH)    c.style.setProperty('min-height', minH, 'important');
            if (cardPad) c.style.setProperty('padding', cardPad, 'important');
        });

        /* ── 네비게이션 바 ── */
        var navEl = document.createElement('div');
        navEl.id = navId;
        navEl.style.cssText = 'display:flex;align-items:center;padding:12px 16px 16px;gap:10px;box-sizing:border-box;width:100%;';

        function makeBtn(pts) {
            var btn = document.createElement('button');
            btn.style.cssText = 'width:48px;height:48px;flex-shrink:0;border-radius:13px;background:rgba(100,116,139,0.16);border:none;display:flex;align-items:center;justify-content:center;cursor:pointer;-webkit-tap-highlight-color:transparent;transition:opacity 0.2s;';
            btn.innerHTML = '<svg width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round"><polyline points="'+pts+'"/></svg>';
            return btn;
        }
        var prevBtn = makeBtn('15 18 9 12 15 6');
        var nextBtn = makeBtn('9 18 15 12 9 6');

        var center = document.createElement('div');
        center.style.cssText = 'flex:1;min-width:0;display:flex;flex-direction:column;align-items:center;gap:8px;';

        var nameEl = document.createElement('span');
        nameEl.style.cssText = 'font-size:15px;font-weight:700;color:#00B0FF;letter-spacing:-0.01em;white-space:nowrap;';
        nameEl.textContent = labels[0] || '';

        var dotRow = document.createElement('div');
        dotRow.style.cssText = 'display:flex;gap:6px;align-items:center;';
        var dotEls = Array.from({length: n}, function(_, i) {
            var d = document.createElement('span');
            d.style.cssText = 'display:block;height:7px;border-radius:9999px;cursor:pointer;transition:all 0.3s cubic-bezier(0.34,1.56,0.64,1);background:'+(i===0?'#00B0FF':'rgba(148,163,184,0.35)')+';width:'+(i===0?'26px':'7px')+';';
            d.onclick = function() { goTo(i); };
            return d;
        });
        dotEls.forEach(function(d){ dotRow.appendChild(d); });
        center.appendChild(nameEl);
        center.appendChild(dotRow);
        navEl.appendChild(prevBtn);
        navEl.appendChild(center);
        navEl.appendChild(nextBtn);
        grid.parentNode.insertBefore(navEl, grid.nextSibling);

        function updateNav() {
            nameEl.textContent = labels[cur] || '';
            dotEls.forEach(function(d, i) {
                d.style.background = i === cur ? '#00B0FF' : 'rgba(148,163,184,0.35)';
                d.style.width = i === cur ? '26px' : '7px';
            });
            prevBtn.style.opacity = cur === 0 ? '0.28' : '1';
            nextBtn.style.opacity = cur === n - 1 ? '0.28' : '1';
        }

        function goTo(idx) {
            if (_anim) return;
            idx = Math.max(0, Math.min(idx, n - 1));
            if (idx === cur) return;

            var dir = idx > cur ? 1 : -1;
            var oldCard = cards[cur];
            var newCard = cards[idx];
            var DUR = 400;
            var EASE = 'cubic-bezier(0.32,0.72,0,1)'; /* 애플 스프링 이징 */

            cur = idx;
            _anim = true;

            /* 새 카드: 오프스크린에 absolute 배치 (트랜지션 없이) */
            newCard.style.setProperty('position', 'absolute', 'important');
            newCard.style.setProperty('top', '0', 'important');
            newCard.style.setProperty('left', '0', 'important');
            newCard.style.setProperty('width', '100%', 'important');
            newCard.style.setProperty('transform', 'translateX(' + (dir * 100) + '%)', 'important');
            newCard.style.setProperty('transition', 'none', 'important');
            newCard.style.setProperty('display', 'flex', 'important');

            void newCard.offsetWidth; /* 강제 리플로우 */

            /* 두 카드 동시 슬라이드 */
            oldCard.style.setProperty('transition', 'transform ' + DUR + 'ms ' + EASE, 'important');
            newCard.style.setProperty('transition', 'transform ' + DUR + 'ms ' + EASE, 'important');
            oldCard.style.setProperty('transform', 'translateX(' + (-dir * 100) + '%)', 'important');
            newCard.style.setProperty('transform', 'translateX(0)', 'important');

            setTimeout(function() {
                /* 구 카드 숨기기 */
                oldCard.style.setProperty('display', 'none', 'important');
                oldCard.style.removeProperty('transform');
                oldCard.style.removeProperty('transition');
                /* 새 카드 일반 플로우로 복귀 */
                newCard.style.removeProperty('position');
                newCard.style.removeProperty('top');
                newCard.style.removeProperty('left');
                newCard.style.removeProperty('transform');
                newCard.style.removeProperty('transition');
                _anim = false;
            }, DUR + 30);

            updateNav();
        }

        prevBtn.onclick = function() { goTo(cur - 1); };
        nextBtn.onclick = function() { goTo(cur + 1); };

        /* ── 터치 스와이프 (방향 감지) ── */
        var _tx = 0, _ty = 0, _sd = null;
        grid.addEventListener('touchstart', function(e) {
            if (_anim) return;
            _tx = e.changedTouches[0].clientX;
            _ty = e.changedTouches[0].clientY;
            _sd = null;
        }, {passive: true});
        grid.addEventListener('touchmove', function(e) {
            if (_anim || _sd === 'v') return;
            var dx = Math.abs(e.changedTouches[0].clientX - _tx);
            var dy = Math.abs(e.changedTouches[0].clientY - _ty);
            if (!_sd) {
                if (dx > dy + 8) _sd = 'h';
                else if (dy > dx + 8) _sd = 'v';
            }
        }, {passive: true});
        grid.addEventListener('touchend', function(e) {
            if (_anim || _sd !== 'h') return;
            var dx = e.changedTouches[0].clientX - _tx;
            if (Math.abs(dx) > 50) goTo(dx < 0 ? cur + 1 : cur - 1);
        }, {passive: true});

        updateNav();
    }

    document.body.classList.add('shell-mode');

    _shellCarousel('topCardGrid', ['금일 작업계획', '이전 작업내용', '수출 일정', 'INFORM'], '56vh', '20px 12px');
    _shellCarousel('chartRow',   ['포장 강화 현황', '제품별 실적 누적'],              '50vh', '14px 10px');

    /* ── 인라인 !important 직접 적용 (Tailwind CDN / 캐스케이드 완전 우회) ── */
    requestAnimationFrame(function(){
        requestAnimationFrame(function(){
            function sp(el, p, v){ if(el) el.style.setProperty(p, v, 'important'); }
            function qi(id){ return document.getElementById(id); }
            function qs(sel){ return document.querySelector(sel); }

            /* 헤더 */
            sp(qs('header'), 'padding-top', '22px');
            sp(qs('header'), 'padding-bottom', '22px');
            sp(qs('header h1'), 'font-size', '22px');

            /* 카드 패딩 */
            document.querySelectorAll('#topCardGrid > div').forEach(function(c){
                sp(c, 'padding', '20px 12px');
            });

            /* 카드1 타이틀 행 → 세로 중앙정렬 */
            var c1t = qs('#remainingStatusCard > div:first-child > div');
            if(c1t){
                sp(c1t, 'flex-direction','column'); sp(c1t,'align-items','center');
                sp(c1t,'text-align','center'); sp(c1t,'gap','4px'); sp(c1t,'margin-bottom','14px');
            }
            var c1p = qs('#remainingStatusCard > div:first-child > div > p');
            if(c1p){
                sp(c1p,'font-size','12px'); sp(c1p,'text-transform','uppercase');
                sp(c1p,'letter-spacing','0.1em'); sp(c1p,'color','#94A3B8');
                sp(c1p,'justify-content','center');
            }

            /* 카드2 타이틀 행 → 세로 중앙정렬 */
            var c2t = qs('#shippedStatusCard > div:first-child');
            if(c2t){
                sp(c2t,'flex-direction','column'); sp(c2t,'align-items','center');
                sp(c2t,'text-align','center'); sp(c2t,'gap','4px'); sp(c2t,'margin-bottom','14px');
            }
            var c2p = qs('#shippedStatusCard > div:first-child > p');
            if(c2p){
                sp(c2p,'font-size','12px'); sp(c2p,'text-transform','uppercase');
                sp(c2p,'letter-spacing','0.1em'); sp(c2p,'color','#94A3B8');
                sp(c2p,'justify-content','center');
            }

            /* 포장대기 박스: 세로 중앙 레이아웃 */
            var pbox = qi('card1PendingBox');
            if(pbox){
                sp(pbox,'flex-direction','column'); sp(pbox,'align-items','center');
                sp(pbox,'justify-content','center'); sp(pbox,'gap','6px');
                sp(pbox,'padding','20px 16px');
                /* 라벨/구분자/화살표 숨김 */
                var ch = pbox.children;
                if(ch[0]) sp(ch[0],'display','none'); /* 포장대기 */
                if(ch[1]) sp(ch[1],'display','none'); /* — */
                if(ch[4]) sp(ch[4],'display','none'); /* · */
                if(ch[6]) sp(ch[6],'display','none'); /* chevron */
            }

            /* 핵심 KPI 수치: 초대형 */
            sp(qi('card1PendingQty'), 'font-size', '64px');
            sp(qi('card1PendingQty'), 'line-height', '1');
            /* BOX 단위 */
            var pboxChildren = pbox && pbox.children;
            if(pboxChildren && pboxChildren[3]) sp(pboxChildren[3],'font-size','20px');
            /* 건 수 */
            if(pboxChildren && pboxChildren[5]) sp(pboxChildren[5],'font-size','16px');

            /* 날짜 / 인원 */
            sp(qi('card1TodayDateLabel'), 'font-size', '17px');
            sp(qi('prevDayLabel'),        'font-size', '17px');
            sp(qi('card1WorkerDisplay'),  'font-size', '18px');
            sp(qi('prevDayWorkers'),      'font-size', '18px');

            /* 카드3: 수출일정 */
            sp(qi('card4RoundName'), 'font-size', '38px');
            sp(qi('card4RoundName'), 'line-height', '1.2');
            sp(qi('card4DDay'),      'font-size', '16px');

            /* 차트 카드 */
            document.querySelectorAll('#chartRow > div').forEach(function(c){
                sp(c,'padding','14px 10px');
            });
            document.querySelectorAll('#chartRow h3').forEach(function(h){
                sp(h,'font-size','16px');
            });
        });
    });
})();

// ═══════════════════════════════════════════════════════════════════════
// PE폼 발주 — 포장강화 웹 대시보드 안의 서브 뷰 (사이드바 "PE폼")
// 별도 스프레드시트(PE폼 발주 Main/doGet 스크립트)를 쓴다. GAS_URL은 PE폼
// 앱(PE폼발주_대시보드.html)과 같은 localStorage 키(sheet_pub_url_pe)를 써서
// 설정을 공유한다 — 앱에서 한 번 설정해두면 여기서도 바로 연결된다.
// 발주서(품목 선택→저장)만 이 웹 전용 신규 기능이고, 나머지(대시보드·발주이력·
// 재고현황·품목마스터)는 PE폼 앱의 로직을 그대로 옮겨왔다(같은 기준이어야
// 양쪽이 어긋나지 않는다 — 특히 PE_LOWSTOCK_BASELINE/peSpecNums/peNumsContain은
// 앱(PE폼발주_대시보드.html)의 PE_LOWSTOCK_BASELINE/_peSpecNums/_peNumsContain과
// 완전히 같은 기준이어야 하므로, 둘 중 하나를 고치면 다른 쪽도 같이 고칠 것).
// ═══════════════════════════════════════════════════════════════════════
const PE_GAS_URL_DEFAULT = 'https://script.google.com/macros/s/AKfycbyg-Vo-ArIJ7qc7OhvQynmI0XmhXqjXjsgPrDEcE1fwVK4XyDzhGIhcNrdiudo7qYQ/exec';
function peGasUrl() {
    return safeLocalStorage.getItem('sheet_pub_url_pe') || PE_GAS_URL_DEFAULT;
}
// 설정 탭(요청, 2026-10-27: "연동 url입력하는거랑 데이터시트 바로가기버튼좀 넣어줘") —
// 앱(PE폼발주_대시보드.html)과 같은 localStorage 키를 쓰므로, 한쪽에서 바꾸면 다른
// 쪽도 다음에 열 때 그대로 이어받는다.
function peLoadSettingsTab() {
    const saved = safeLocalStorage.getItem('sheet_pub_url_pe') || '';
    document.getElementById('peGasUrlInput').value = saved;
    document.getElementById('peGasUrlStatus').textContent = saved ? '' : '지금은 기본 주소를 쓰고 있습니다.';
}
function peSaveGasUrl() {
    const v = (document.getElementById('peGasUrlInput').value || '').trim();
    // safeLocalStorage엔 removeItem이 없어서(getItem/setItem만 있음), 빈 문자열을
    // 저장하는 방식으로 "기본값 사용"을 표현한다 — peGasUrl()의 `|| PE_GAS_URL_DEFAULT`가
    // 빈 문자열도 falsy로 보고 기본값으로 돌아가므로 그대로 동작한다.
    try { safeLocalStorage.setItem('sheet_pub_url_pe', v); } catch (e) {}
    document.getElementById('peGasUrlStatus').textContent = '저장했습니다. 다시 불러오는 중...';
    peLoadAll();
    setTimeout(() => { document.getElementById('peGasUrlStatus').textContent = '저장 완료'; }, 400);
}
function peResetGasUrl() {
    document.getElementById('peGasUrlInput').value = '';
    peSaveGasUrl();
}
function peOpenDataSheet() {
    window.open('https://docs.google.com/spreadsheets/d/19y40Q2Dznx5E6Jzsh57u8YKECTGA9-seC86BZjZjWXk/edit?gid=1744450987#gid=1744450987', '_blank', 'noopener,noreferrer');
}

// ── PE폼 사용 설명서(요청, 2026-10-27) — 포장강화 공용 설명서(USAGE_GUIDE_PKG_WEB)에
// 섞여있던 PE폼 항목을 분리해서 PE폼 자신의 설정 탭 전용으로 새로 만들었다. 데이터
// 구조·동작은 USAGE_GUIDE_PKG_WEB/_ugRender()와 완전히 같은 방식(카테고리 칩+검색+
// 펼침형 목록)이고, 탭 이름(대시보드/발주서/발주이력/재고현황/품목마스터/설정)
// 기준으로 카테고리를 나눴다.
const USAGE_GUIDE_PE_WEB = {
    categories: ['대시보드', '발주서', '발주이력', '재고현황', '품목마스터', '설정'],
    features: [
        { cat: '대시보드', icon: 'fa-solid fa-chart-pie', name: '대시보드 홈 화면',
          when: '지금 PE폼 재고·발주 상황을 숫자와 차트로 한눈에 보고 싶을 때 사용합니다.',
          body: ['상단 KPI 카드와 유형별(일자형/코너형/패드형/롤형) 소요량·누적 발주량·재고 보유 현황 막대차트가 보입니다.'],
          steps: ['KPI 카드나 차트의 막대를 누르면 그 조건(유형 등)으로 상세 목록이 모달로 뜹니다.', '상세 목록 안에서 다시 규격별로 눌러 더 좁혀볼 수 있습니다.'] },
        { cat: '발주서', icon: 'fa-solid fa-file-invoice', name: '발주서 작성',
          when: '새로 PE폼 자재를 발주해야 할 때 사용합니다.',
          steps: ['사이드바의 "발주서"를 엽니다.', '품목마스터에 등록된 자재 중 필요한 것을 선택하고 수량을 입력합니다(여러 품목을 한 발주서에 같이 담을 수 있습니다).', '저장하면 발주번호가 자동으로 매겨지고 "발주이력"에 남습니다.', '등록 완료 후 PDF 또는 엑셀 파일로 저장할 수 있습니다.'],
          tip: '발주서 "작성"은 PC 웹에서만 가능합니다 — 조회(대시보드·이력·재고·품목마스터)는 어디서든 됩니다.' },
        { cat: '발주이력', icon: 'fa-solid fa-clock-rotate-left', name: '발주이력 조회',
          when: '예전에 넣은 발주가 지금 어떤 상태인지(발주/부분입고/입고완료/취소) 확인하고 싶을 때 사용합니다.',
          steps: ['사이드바의 "발주이력"을 엽니다.', '상태 칩(발주/부분입고/입고완료/취소)을 눌러 그 상태만 골라볼 수 있습니다.', '행을 누르면 발주번호·수량·입고일·발주자 등 상세 내용이 뜹니다.'],
          tip: '입고완료로 상태가 바뀌는 순간 "재고현황"에 그 분량이 자동으로 한 줄 추가됩니다.' },
        { cat: '재고현황', icon: 'fa-solid fa-boxes-stacked', name: '재고 조회·필터',
          when: '지금 남아있는 PE폼 재고를 유형·자재명·코드로 찾아보고 싶을 때 사용합니다.',
          steps: ['사이드바의 "재고현황"을 엽니다.', '유형 칩으로 거르거나, 검색창에 자재명·코드·규격을 입력합니다.', '"소진된 재고 숨기기"를 체크하면 수량이 "소진"으로 남은 행은 안 보입니다.', '행을 누르면 상세 정보와 함께 "소요" 버튼으로 바로 수량을 차감(소요 등록)할 수 있습니다 — 다 쓰면 자동으로 수량이 "소진"으로 바뀝니다.'] },
        { cat: '재고현황', icon: 'fa-solid fa-file-export', name: '재고 데이터 출력(엑셀/PDF)',
          when: '재고소진 파악용으로 지금 조회된 재고를 파일로 받아야 할 때 사용합니다.',
          steps: ['재고현황 화면 우측 상단의 "데이터 출력"을 누릅니다.', '엑셀(.xlsx, 수정·저장 가능) 또는 PDF를 고릅니다.', 'PDF는 용지 방향(세로/가로)도 고릅니다 — 칼럼이 엑셀과 달리 간추려져 있고, 맨 끝에 현장에서 직접 확인한 수량이나 "소진" 여부를 손으로 적을 수 있는 빈 "재고확인" 칸이 붙어 나옵니다.'],
          tip: '지금 화면에 걸린 필터(유형/검색/소진 숨기기) 그대로 출력됩니다.' },
        { cat: '재고현황', icon: 'fa-solid fa-broom', name: '소진제거',
          when: '수량이 "소진"으로 남아 더 이상 의미 없는 재고 행을 시트에서 정리하고 싶을 때 사용합니다.',
          body: ['"데이터 출력" 왼쪽의 "소진제거" 버튼을 누르면 지금 "소진"인 재고만 모아 보여줍니다.'],
          steps: ['"선택"을 누르면 체크박스가 나타나 원하는 항목만 고를 수 있습니다.', '"삭제"를 누릅니다 — 아무것도 선택하지 않은 채로 누르면 "소진"인 재고 전부가 대상이 됩니다.', '"정말로 지우시겠습니까?" 확인창이 한 번 더 뜨고, 확인하면 구글시트에서 그 행들이 완전히 지워집니다.'],
          tip: '시트에서 완전히 삭제되는 되돌릴 수 없는 작업입니다 — 실수로 누르는 걸 막기 위해 확인창이 항상 한 번 더 뜹니다.' },
        { cat: '품목마스터', icon: 'fa-solid fa-tag', name: '품목마스터 등록·조회',
          when: '새로운 PE폼 자재를 발주서에서 고를 수 있도록 미리 등록해둬야 할 때 사용합니다.',
          steps: ['사이드바의 "품목마스터"를 엽니다.', '자재 코드·색상·자재명·규격상세·두께·단위·유형·사업장을 입력해 등록합니다(이미 있는 코드는 중복 등록되지 않습니다).', '등록된 목록에서 기존 자재를 검색·확인할 수 있습니다.'] },
        { cat: '설정', icon: 'fa-solid fa-ruler-combined', name: '포장강화 쪽 PE폼 유형·높이와의 연동',
          when: '포장강화 품목이 어떤 PE폼을 쓰는지 기록해두고, 그 정보가 PE폼 쪽과도 맞게 유지되길 원할 때 알아두면 좋습니다.',
          body: ['포장강화 품목 수정창의 "PE폼 유형" 영역에서 유형(일자형/코너형/패드형/롤형)을 고르고 PE폼 높이를 입력하면, 이 값은 상세스펙 조회 패널의 "PE폼 높이"와 완전히 같은 값(코드 하나당 한 값)으로 구글시트 상세스펙 탭에 저장됩니다.', '어느 컴퓨터에서 고치든 똑같이 보입니다 — PE폼 쪽에서 직접 입력하는 화면은 따로 없고, 포장강화 품목 수정창에서만 관리합니다.'] },
        { cat: '설정', icon: 'fa-solid fa-link', name: '연동 URL / 데이터시트 바로가기',
          when: 'PE폼 데이터를 불러오는 구글 앱스스크립트 주소가 바뀌었거나, 원본 시트를 직접 열어보고 싶을 때 사용합니다.',
          steps: ['설정 탭의 "연동 URL"에 새 주소를 입력하고 저장합니다 — 비워두고 저장하면 기본 주소로 돌아갑니다.', '"데이터시트 바로가기"를 누르면 PE폼 발주이력·재고·품목마스터가 들어있는 구글 스프레드시트가 새 탭으로 열립니다.'] },
    ]
};
let _peUgState = { cat: null, openKey: null, q: '' };
function openPeUsageGuideModal() {
    _peUgState = { cat: null, openKey: null, q: '' };
    const m = document.getElementById('peUsageGuideModal');
    m.style.display = 'flex';
    _peUgRender();
}
function closePeUsageGuide() {
    document.getElementById('peUsageGuideModal').style.display = 'none';
}
function _peUgPickCat(c) { _peUgState.cat = (_peUgState.cat === c) ? null : c; _peUgRender(); }
function _peUgToggle(key) { _peUgState.openKey = (_peUgState.openKey === key) ? null : key; _peUgRender(); }
function _peUgOnSearch(v) { _peUgState.q = v; _peUgRender(); }
function _peUgRender() {
    const data = USAGE_GUIDE_PE_WEB;
    const q = (_peUgState.q || '').trim().toLowerCase();
    let features = data.features;
    if (_peUgState.cat) features = features.filter(f => f.cat === _peUgState.cat);
    if (q) features = features.filter(f => f.name.toLowerCase().includes(q) || f.when.toLowerCase().includes(q));
    document.getElementById('peUgCatRow').innerHTML = data.categories.map(c => {
        const n = data.features.filter(f => f.cat === c).length;
        const on = _peUgState.cat === c;
        const style = on
            ? 'border:1px solid var(--pe-brand);background:var(--pe-brand-soft,rgba(232,89,12,.1));color:var(--pe-brand);'
            : 'border:1px solid var(--pe-border);background:var(--pe-bg);color:var(--pe-label);';
        return `<button type="button" style="flex-shrink:0;padding:6px 12px;border-radius:999px;font-size:11.5px;font-weight:700;white-space:nowrap;cursor:pointer;${style}" onclick="_peUgPickCat('${c}')">${c} <span style="opacity:.7;font-size:10px;">${n}</span></button>`;
    }).join('');
    let body = '';
    if (!features.length) {
        body = '<div style="text-align:center;padding:40px 0;color:var(--pe-label);font-size:12.5px;"><i class="fa-solid fa-magnifying-glass" style="font-size:20px;margin-bottom:8px;display:block;"></i>일치하는 기능이 없습니다</div>';
    } else {
        let lastCat = null;
        features.forEach(f => {
            if (!_peUgState.cat && !q && f.cat !== lastCat) { body += `<div style="font-size:10px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--pe-label);margin-top:6px;padding:0 2px;">${f.cat}</div>`; lastCat = f.cat; }
            const key = (f.cat + '|' + f.name).replace(/'/g, "\\'");
            const open = _peUgState.openKey === (f.cat + '|' + f.name);
            body += `<div style="background:var(--pe-bg);border:1px solid var(--pe-border);border-radius:12px;">
                <div style="display:flex;align-items:center;gap:10px;padding:12px;cursor:pointer;" onclick="_peUgToggle('${key}')">
                    <div style="width:30px;height:30px;border-radius:9px;background:var(--pe-brand-soft,rgba(232,89,12,.1));color:var(--pe-brand);display:flex;align-items:center;justify-content:center;flex-shrink:0;font-size:12.5px;"><i class="${f.icon}"></i></div>
                    <div style="flex:1;min-width:0;">
                        <div style="font-size:13px;font-weight:700;color:var(--pe-ink);">${f.name}</div>
                        <div style="font-size:10.5px;color:var(--pe-label);margin-top:2px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap;">${f.when}</div>
                    </div>
                    <i class="fa-solid fa-chevron-down" style="font-size:10.5px;color:var(--pe-label);flex-shrink:0;transition:transform .15s;${open ? 'transform:rotate(180deg);' : ''}"></i>
                </div>
                ${open ? `<div style="padding:0 14px 14px 52px;display:flex;flex-direction:column;gap:10px;">
                    <div><div style="font-size:9.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--pe-brand);margin-bottom:4px;">언제 사용하나요</div><p style="font-size:12px;line-height:1.5;color:var(--pe-ink-sub);margin:0;">${f.when}</p></div>
                    ${f.body ? `<div><div style="font-size:9.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--pe-brand);margin-bottom:4px;">알아두면 좋은 점</div>${f.body.map(p => `<p style="font-size:12px;line-height:1.5;color:var(--pe-ink-sub);margin:4px 0 0;">${p}</p>`).join('')}</div>` : ''}
                    <div><div style="font-size:9.5px;font-weight:800;letter-spacing:.06em;text-transform:uppercase;color:var(--pe-brand);margin-bottom:4px;">사용 방법</div><ol style="margin:0;padding:0;list-style:none;display:flex;flex-direction:column;gap:6px;">${f.steps.map((s, i) => `<li style="display:flex;gap:8px;font-size:12px;line-height:1.4;color:var(--pe-ink);"><span style="flex-shrink:0;width:16px;height:16px;border-radius:50%;background:var(--pe-border);color:var(--pe-ink-sub);font-size:9px;font-weight:800;display:flex;align-items:center;justify-content:center;margin-top:1px;">${i + 1}</span><span>${s}</span></li>`).join('')}</ol></div>
                    ${f.tip ? `<div style="border-radius:8px;padding:10px;display:flex;gap:8px;background:${f.tip.includes('되돌릴 수 없') ? 'rgba(220,38,38,.08)' : 'var(--pe-brand-soft,rgba(232,89,12,.08))'};"><i class="fa-solid fa-circle-info" style="font-size:11px;margin-top:2px;flex-shrink:0;color:${f.tip.includes('되돌릴 수 없') ? '#dc2626' : 'var(--pe-brand)'};"></i><p style="font-size:11.5px;line-height:1.4;color:var(--pe-ink-sub);margin:0;">${f.tip}</p></div>` : ''}
                </div>` : ''}
            </div>`;
        });
    }
    document.getElementById('peUgBody').innerHTML = body;
}

const PE_SHEET_LOG = 'PE폼 발주이력';
const PE_SHEET_STK = 'PE폼 재고';
const PE_SHEET_MST = 'PE폼 품목마스터';
const PE_SHEET_USE = 'PE폼 소요';

let peOrderRows = [], peStockRows = [], peMasterRows = [], peUsageRows = [];
let peSheetForm = null; // 구글시트 "PE폼 발주서" 고정 템플릿의 현재 내용(크로스 수정용)
let pePnInited = false;
let _peDataLoaded = false; // 대시보드 진입 시 이미 백그라운드로 받아놨으면 openPkgPeFoamView()가 또 안 기다린다(2026-12-01).

function peFi(headers, ...aliases) {
    for (const a of aliases) {
        const i = headers.findIndex(h => (h || '').toString().trim() === a);
        if (i !== -1) return i;
    }
    return -1;
}

async function peLoadAll() {
    document.getElementById('peSub').textContent = '불러오는 중...';
    try {
        const res = await fetch(peGasUrl(), { signal: AbortSignal.timeout(15000) });
        const json = await res.json();

        const logTable = json[PE_SHEET_LOG] || [];
        if (logTable.length > 1) {
            const h = logTable[0];
            const iOrd = peFi(h, '발주번호'), iDate = peFi(h, '발주일자'), iCode = peFi(h, '코드'),
                  iName = peFi(h, '명칭'), iSpec = peFi(h, '규격상세'), iQty = peFi(h, '수량'),
                  iUnit = peFi(h, '단위'), iType = peFi(h, '유형'), iStat = peFi(h, '상태'),
                  iIn = peFi(h, '입고일'), iUser = peFi(h, '발주자'), iSite = peFi(h, '사업장'),
                  iWh = peFi(h, '반입창고'), iNote = peFi(h, '비고'), iLead = peFi(h, '리드타임(일)');
            // _row(실제 시트 행 번호, 1-based)를 같이 들고 다닌다(요청, 2026-10-30:
            // 발주이력 행별 상태 변경 기능 추가) — 같은 발주번호 아래 품목(코드)이
            // 여러 줄로 있을 수 있어서, 상태를 바꿀 때 발주번호만으로는 어느 줄인지
            // 정확히 집을 수 없다. filter보다 먼저 map해서 원래 행 번호를 보존한다.
            peOrderRows = logTable.slice(1).map((r, idx) => ({
                ordNo: r[iOrd] || '', date: r[iDate] || '', code: r[iCode] || '', name: r[iName] || '',
                spec: r[iSpec] || '', qty: r[iQty] || 0, unit: r[iUnit] || '', type: r[iType] || '',
                stat: r[iStat] || '', in: r[iIn] || '', user: r[iUser] || '', site: r[iSite] || '',
                wh: r[iWh] || '', note: r[iNote] || '', lead: r[iLead] || '', _row: idx + 2
            })).filter(r => r.ordNo);
        } else peOrderRows = [];

        const stkTable = json[PE_SHEET_STK] || [];
        if (stkTable.length > 1) {
            const h = stkTable[0];
            const iOrd = peFi(h, '발주번호'), iDate = peFi(h, '발주일자'), iCode = peFi(h, '자재 코드'), iName = peFi(h, '자재명'),
                  iSpec = peFi(h, '규격상세'), iQty = peFi(h, '수량'), iUnit = peFi(h, '단위'), iColor = peFi(h, '색상'),
                  iType = peFi(h, '유형'), iSite = peFi(h, '사업장'), iNote = peFi(h, '비고');
            peStockRows = stkTable.slice(1).filter(r => r[iCode] || r[iName]).map(r => ({
                row: r[0], ord: r[iOrd] || '', date: r[iDate] || '', code: r[iCode] || '', color: r[iColor] || '', name: r[iName] || '',
                spec: r[iSpec] || '', qty: r[iQty], unit: r[iUnit] || '', type: r[iType] || '',
                site: r[iSite] || '', note: (r[iNote] || '').toString().trim()
            }));
        } else peStockRows = [];

        const mstTable = json[PE_SHEET_MST] || [];
        if (mstTable.length > 1) {
            const h = mstTable[0];
            const iCode = peFi(h, '자재 코드'), iName = peFi(h, '자재명'), iSpec = peFi(h, '규격상세'),
                  iThick = peFi(h, '두께(T)'), iUnit = peFi(h, '단위'), iType = peFi(h, '유형'),
                  iSite = peFi(h, '사업장'), iColor = peFi(h, '색상'), iNote = peFi(h, '비고');
            peMasterRows = mstTable.slice(1).filter(r => r[iCode]).map(r => {
                const row = {
                    code: r[iCode] || '', color: r[iColor] || '', name: r[iName] || '', spec: r[iSpec] || '',
                    thick: r[iThick] || '', unit: r[iUnit] || '', type: r[iType] || '', site: r[iSite] || '', note: r[iNote] || ''
                };
                // 두께(T) 칼럼이 비어있어도 자재명/규격상세 글자로 두께를 알아내 채운다
                // (요청, 2026-12-03) — 필터·표시엔 이 값을 쓰고, 원본 thick은 수정창 등에서
                // 그대로 쓸 수 있게 건드리지 않는다.
                row.effThick = peEffectiveThick(row);
                return row;
            });
        } else peMasterRows = [];

        const useTable = json[PE_SHEET_USE] || [];
        if (useTable.length > 1) {
            const h = useTable[0];
            const iDate = peFi(h, '일자'), iName = peFi(h, '자재명'), iSpec = peFi(h, '규격상세'),
                  iQty = peFi(h, '수량'), iUnit = peFi(h, '단위'), iType = peFi(h, '유형'), iUse = peFi(h, '사용처');
            peUsageRows = useTable.slice(1).filter(r => r[iName]).map(r => ({
                date: r[iDate] || '', name: r[iName] || '', spec: r[iSpec] || '',
                qty: parseFloat(r[iQty]) || 0, unit: r[iUnit] || '', type: r[iType] || '', use: r[iUse] || ''
            }));
        } else peUsageRows = [];

        // 구글시트 "PE폼 발주서" 고정 템플릿과 크로스 수정(요청, 2026-11-12) — 열거나
        // 새로고침할 때마다 시트 쪽 최신 내용을 받아둔다. peInitOrderForm()이 이걸
        // 우선 쓰고(없으면 예전처럼 로컬 임시저장분으로 대체).
        peSheetForm = json._peForm || null;

        document.getElementById('peSub').textContent = '발주 ' + peOrderRows.length + '건 · 품목마스터 ' + peMasterRows.length + '종';
        peRenderDashboard();
        peRenderHistory();
        peRenderStock();
        peRenderMaster();
        _peDataLoaded = true; // 한 번 성공하면 openPkgPeFoamView()가 또 안 기다리게(2026-12-01).
        return true;
    } catch (e) {
        document.getElementById('peSub').textContent = '데이터를 불러오지 못했습니다: ' + e.message + ' (다시 열면 재시도합니다)';
        console.error('[PE폼] peLoadAll 실패', e);
        return false;
    } finally {
        const ov = document.getElementById('peInitLoadingOverlay');
        if (ov) ov.style.display = 'none';
    }
}

// "종합 리포트" 기능(다른 <script> 블록, 1890~12632줄)에서 PE폼 발주이력을 읽을 수 있게 —
// peOrderRows는 let으로 선언돼 있어 다른 <script> 블록에서는 안 보인다(함수 선언만 전역
// window에 올라간다). 이 접근자 함수 하나만 추가해서 건드리지 않고 빌려 쓴다.
function _rptGetPeOrderRows() { return peOrderRows; }

async function openPkgPeFoamView() {
    document.getElementById('pkgPeFoamView').classList.remove('hidden');
    // 포장강화 대시보드에 들어오는 순간 이미 백그라운드로 받아뒀으면(DOMContentLoaded의
    // peLoadAll() 선로딩) 또 "불러오는 중..." 화면을 띄우며 기다리지 않고 바로 보여준다
    // (버그 수정, 2026-12-01: "포장강화를 들어가서 로딩 후 PE폼을 들어가면 또 따로
    // 로딩을 하는 에러가있으니").
    if (_peDataLoaded) {
        if (!pePnInited) { pePnInited = true; peInitOrderForm(); }
        return;
    }
    const ov = document.getElementById('peInitLoadingOverlay');
    if (ov) ov.style.display = 'flex';
    const loaded = await peLoadAll();
    // 데이터를 못 불러온 채로 발주서 폼을 초기화해버리면 품목마스터가 비어있는
    // 상태로 "초기화 완료" 처리가 되어, 이후 다시 열어도 영영 채워지지 않는
    // 문제가 있었다 — 실제로 불러오기에 성공했을 때만 초기화를 1회 진행한다.
    if (loaded && !pePnInited) { pePnInited = true; peInitOrderForm(); }
}
function closePkgPeFoamView() {
    document.getElementById('pkgPeFoamView').classList.add('hidden');
}
function peSwitchTab(name) {
    ['dash', 'order', 'history', 'stock', 'master', 'settings'].forEach(t => {
        document.getElementById('peTab-' + t).classList.toggle('hidden', t !== name);
    });
    document.querySelectorAll('.pe-side-nav-btn').forEach(b => b.classList.toggle('on', b.dataset.peTab === name));
    if (name === 'settings') peLoadSettingsTab();
}
function peShowToast(msg) {
    const t = document.getElementById('peToast');
    document.getElementById('peToastTxt').textContent = msg;
    t.classList.add('show');
    clearTimeout(t._timer);
    t._timer = setTimeout(() => t.classList.remove('show'), 1800);
}

// ── 공용 판정 로직 (PE폼 앱과 동일 기준) ──
function peIsUsedUp(qty) {
    if (typeof qty === 'number') return qty <= 0;
    return String(qty == null ? '' : qty).trim() === '소진';
}
function peStkQtyNum(qty) { const n = parseFloat(qty); return isNaN(n) ? 0 : n; }
function peGroupStock(rows) {
    const g = {};
    rows.forEach(r => {
        const key = (r.code || r.name) + '|' + r.spec;
        if (!g[key]) g[key] = { code: r.code, name: r.name, spec: r.spec, type: r.type, unit: r.unit, batches: [] };
        g[key].batches.push(r);
    });
    return g;
}
const PE_TYPE_COLOR = { '일자형': '#2563EB', '코너형': '#7C3AED', '패드형': '#D97706', '롤형': '#16A34A' };
function peTypeColor(t) { return PE_TYPE_COLOR[t] || '#94a3b8'; }
// 실제 PE폼 앱의 유형 픽토그램(typeShapeSvg)과 똑같은 모양 — 일자형=막대, 코너형=ㄱ자,
// 패드형=사각판, 롤형=롤. 일반 큐브 아이콘 대신 이 모양으로 유형을 구분한다.
function peTypeShapeSvg(t, s) {
    if (t === '일자형') return `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><rect x="3" y="9" width="18" height="6" rx="3" fill="currentColor"/></svg>`;
    if (t === '코너형') return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none"><path d="M6 4v11a3 3 0 0 0 3 3h11" stroke="currentColor" stroke-width="4.5" stroke-linecap="round"/></svg>`;
    if (t === '패드형') return `<svg viewBox="0 0 24 24" width="${s}" height="${s}"><rect x="4" y="4" width="16" height="16" rx="4" fill="currentColor"/></svg>`;
    if (t === '롤형') return `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none"><circle cx="12" cy="12" r="9" stroke="currentColor" stroke-width="2.4"/><circle cx="12" cy="12" r="4.3" stroke="currentColor" stroke-width="2.4"/></svg>`;
    return `<i class="fa-solid fa-cube" style="font-size:${Math.round(s * 0.75)}px;"></i>`;
}
function peTypeIconHtml(t, size) {
    size = size || 34;
    const color = peTypeColor(t);
    const radius = size >= 34 ? 10 : 9;
    return `<span style="width:${size}px;height:${size}px;border-radius:${radius}px;background:${color}1a;color:${color};display:flex;align-items:center;justify-content:center;flex-shrink:0;">${peTypeShapeSvg(t, Math.round(size * 0.53))}</span>`;
}
function pePillClass(stat) {
    if (stat === '발주') return 'pe-pill-order';
    if (stat === '부분입고') return 'pe-pill-part';
    if (stat === '입고완료') return 'pe-pill-done';
    return 'pe-pill-cancel';
}
function peBarRowsHtml(entries, maxN) {
    const top = entries.slice(0, maxN);
    if (!top.length) return '<div class="pe-empty">데이터가 없습니다</div>';
    const max = Math.max(1, ...top.map(e => e.value));
    return top.map(e => `
      <div class="bar-row">
        <div class="bar-row-top"><span class="bl">${e.label}</span><span class="bv">${e.value.toLocaleString()} ${e.unit || ''}</span></div>
        <div class="bar-track"><div class="bar-fill" style="width:${Math.max(4, e.value / max * 100)}%;background:${peTypeColor(e.label)};"></div></div>
      </div>`).join('');
}
function peInPeriod(dateStr, period) {
    if (!dateStr) return false;
    const now = new Date();
    if (period === 'month') return dateStr.slice(0, 7) === now.toISOString().slice(0, 7);
    return true;
}

// ── 재고 부족·발주 대상 (앱의 PE_LOWSTOCK_BASELINE과 완전히 같은 기준) ──
const PE_LOW_STOCK_MAX = 100;
const PE_LOWSTOCK_BASELINE = (function () {
    const heights = [20, 30, 40, 50, 60, 70, 80, 90, 100];
    const list = [];
    heights.forEach(h => list.push({ type: '일자형', dims: [2000, h], label: `일자형 2000×${h} (15T)` }));
    heights.forEach(h => list.push({ type: '코너형', dims: [150, 150, h], label: `코너형 150×150×${h} (15T)` }));
    list.push({ type: '코너형', dims: [100, 100, 500], label: '코너형 100×100×500 (15T)' });
    list.push({ type: '패드형', dims: [500, 500], label: '패드형 500×500 (20T)' });
    return list;
})();
function peSpecNums(spec) {
    // 쉼표(천단위 구분)를 먼저 지운다 — 안 지우면 "1,000"이 "1"과 "000"(=0) 두 숫자로
    // 쪼개져서 완전히 엉뚱한 값이 나온다(버그 수정, 2026-12-03: "1,000*90*15t" 같은
    // 자재명/규격상세에서 길이 추출이 깨지던 원인).
    return (spec || '').toString().replace(/,/g, '').split(/[^0-9.]+/).map(s => parseFloat(s)).filter(n => !isNaN(n));
}
// 자재명/규격상세 글자 안에서 숫자만 순서대로 뽑되, "NNt"/"NNT"(두께 표시, 요청
// 2026-12-03: "15T라는부분 T가 두께이기때문에...")로 붙은 숫자는 길이/가로/세로가
// 아니므로 먼저 지우고 나머지 숫자만 남긴다. 예) "보호대, PE폼 (15T) 2000 × 100"
// → "15T" 제거 후 [2000, 100], "1,000*90*15t" → 쉼표+"15t" 제거 후 [1000, 90].
function _peDimNumbers(text) {
    const cleaned = (text || '').toString().replace(/,/g, '').replace(/\d+(?:\.\d+)?\s*[tT](?![a-zA-Z])/g, ' ');
    return cleaned.split(/[^0-9.]+/).map(s => parseFloat(s)).filter(n => !isNaN(n));
}
// 두께(T) 칼럼이 비어있는 자재가 많아서(요청, 2026-12-03) 자재명/규격상세 글자에서
// 직접 두께를 찾아내는 보강 로직. 우선순위: ①두께(T) 칼럼 값 ②자재명·규격상세 안의
// "NNt"/"NNT"(숫자 바로 뒤에 T) ③그것도 없고 규격상세가 숫자 3개짜리("가로*세로*두께"
// 형식, 예: "500*500*20")면 3번째 숫자를 두께로 본다.
function peEffectiveThick(r) {
    if (r.thick) return r.thick.toString().trim();
    const fromText = (text) => {
        const m = (text || '').toString().replace(/,/g, '').match(/(\d+(?:\.\d+)?)\s*[tT](?![a-zA-Z])/);
        return m ? (m[1] + 'T') : '';
    };
    const found = fromText(r.name) || fromText(r.spec);
    if (found) return found;
    const specNums = (r.spec || '').toString().replace(/,/g, '').split(/[^0-9.]+/).map(s => parseFloat(s)).filter(n => !isNaN(n));
    return specNums.length >= 3 ? (specNums[2] + 'T') : '';
}
function peNumsContain(nums, want) {
    if (nums.length < want.length) return false;
    for (let i = 0; i < want.length; i++) if (nums[i] !== want[i]) return false;
    return true;
}
function peLowStockDeficitList() {
    const entries = Object.entries(peGroupStock(peStockRows));
    return PE_LOWSTOCK_BASELINE.map(b => {
        const matched = entries.filter(([, g]) => g.type === b.type && peNumsContain(peSpecNums(g.spec), b.dims));
        const total = matched.reduce((s, [, g]) => s + g.batches.reduce((ss, bt) => ss + peStkQtyNum(bt.qty), 0), 0);
        let repKey = '', repCode = '', repName = b.label, repSpec = '', repUnit = 'EA';
        if (matched.length) {
            const [key0, g0] = matched[0];
            repKey = key0; repCode = g0.code; repName = g0.name || b.label; repSpec = g0.spec; repUnit = g0.unit || 'EA';
        } else {
            const mst = peMasterRows.find(r => r.type === b.type && peNumsContain(peSpecNums(r.spec), b.dims));
            if (mst) { repCode = mst.code; repName = mst.name; repSpec = mst.spec; repUnit = mst.unit || 'EA'; }
        }
        return { key: repKey, code: repCode, name: repName, spec: repSpec, type: b.type, unit: repUnit, total, clickable: !!repKey };
    }).filter(g => g.total <= PE_LOW_STOCK_MAX).sort((a, b) => a.total - b.total);
}

// ── 대시보드 ──
function peRenderDashboard() {
    const ongoing = peOrderRows.filter(r => r.stat === '발주' || r.stat === '부분입고');
    document.getElementById('peKpiOngoing').textContent = ongoing.length + '건';
    const thisMonth = new Date().toISOString().slice(0, 7);
    document.getElementById('peKpiMonth').textContent = peOrderRows.filter(r => (r.date || '').slice(0, 7) === thisMonth).length + '건';
    const totalStock = Object.values(peGroupStock(peStockRows.filter(r => !peIsUsedUp(r.qty))))
        .reduce((s, g) => s + g.batches.reduce((ss, b) => ss + peStkQtyNum(b.qty), 0), 0);
    document.getElementById('peKpiTotalStock').textContent = totalStock.toLocaleString() + 'EA';

    const deficits = peLowStockDeficitList();
    document.getElementById('peKpiLowStock').textContent = deficits.length + '종';
    document.getElementById('peLowStockList').innerHTML = deficits.length
        ? deficits.slice(0, 6).map(peDeficitCardHtml).join('')
        : '<div class="pe-empty">부족한 자재가 없습니다</div>';

    const byType = {};
    Object.values(peGroupStock(peStockRows)).forEach(g => {
        const total = g.batches.reduce((s, b) => s + peStkQtyNum(b.qty), 0);
        const key = g.type || '기타';
        if (!byType[key]) byType[key] = { label: key, value: 0, unit: g.unit };
        byType[key].value += total;
    });
    document.getElementById('peStockTypeBars').innerHTML = peBarRowsHtml(Object.values(byType).sort((a, b) => b.value - a.value), 10);

    const byTypeUse = {};
    peUsageRows.filter(u => peInPeriod(u.date, 'month')).forEach(u => {
        const key = u.type || '기타';
        if (!byTypeUse[key]) byTypeUse[key] = { label: key, value: 0, unit: u.unit };
        byTypeUse[key].value += u.qty;
    });
    document.getElementById('peUsageTypeBars').innerHTML = peBarRowsHtml(Object.values(byTypeUse).sort((a, b) => b.value - a.value), 10);

    const recent = [...peOrderRows].sort((a, b) => (b.date || '').localeCompare(a.date || '')).slice(0, 5);
    document.getElementById('peRecentOrdersBody').innerHTML = recent.length ? recent.map(r => `
      <tr>
        <td style="padding:8px;" class="pe-mono">${r.ordNo}</td>
        <td style="padding:8px;" class="pe-mono">${r.code}</td>
        <td style="padding:8px;"><span class="pe-pill" style="background:${peTypeColor(r.type)}1a;color:${peTypeColor(r.type)};">${r.type || '—'}</span></td>
        <td style="padding:8px;">${(r.qty || 0).toLocaleString()} ${r.unit || ''}</td>
        <td style="padding:8px;"><span class="pe-pill ${pePillClass(r.stat)}">${r.stat || '—'}</span></td>
      </tr>`).join('') : '<tr><td colspan="5" style="padding:16px;text-align:center;color:var(--pe-label);">발주 이력이 없습니다</td></tr>';

    peRenderDashSearchChips();
    peRenderDashSearchField();
}
function peDeficitCardHtml(g) {
    const click = g.clickable ? ` onclick="peOpenStockDetailByKey('${g.key.replace(/'/g, "\\'")}')"` : '';
    return `<div class="pe-stk-card" style="margin-bottom:10px;">
      <div class="pe-stk-head"${click} style="${g.clickable ? '' : 'cursor:default;'}">
        ${peTypeIconHtml(g.type, 34)}
        <div class="pe-stk-mid">
          <div class="pe-stk-name">${g.name || '(자재명 없음)'} <span class="spec">${g.spec || ''}</span></div>
          <div class="pe-stk-sub">${g.total <= 0 ? '재고 없음 · 기준 품목' : '재고부족 · 기준 품목'}</div>
        </div>
        <div class="pe-stk-total"><b style="color:#d97706;">${g.total.toLocaleString()}</b><span>${g.unit} 남음</span></div>
      </div>
    </div>`;
}
function peOpenStockDetailByKey(key) {
    peSwitchTab('stock');
    document.getElementById('peStockSearch').value = '';
    peStockTypeFilter = '';
    document.querySelectorAll('#peTab-stock .stock-type-chip').forEach(b => b.classList.toggle('on', b.textContent === '전체 유형'));
    document.getElementById('peStockHideUsed').checked = true;
    peRenderStock();
    const i = _peStockFiltered.findIndex(r => !peIsUsedUp(r.qty) && (r.code || r.name) + '|' + r.spec === key);
    if (i !== -1) peOpenStockDetail(i);
}

// ── 대시보드: 유형·규격별 재고 현황 검색 (실제 재고 데이터에서 검색) ──
let peDashType = '', peDashCorner = '';
function peRenderDashSearchChips() {
    const wrap = document.getElementById('peDashSearchChips');
    if (!wrap) return;
    wrap.innerHTML = ['일자형', '코너형', '패드형', '롤형'].map(t => {
        const on = t === peDashType;
        return `<div class="pe-type-chip${on ? ' on' : ''}" style="--pe-chip-color:${peTypeColor(t)};--pe-chip-soft:${peTypeColor(t)}1a;" onclick="peDashPickType('${t}')">
          <div class="ic">${peTypeShapeSvg(t, 16)}</div><div class="lbl">${t}</div>
        </div>`;
    }).join('');
}
function peDashPickType(t) {
    peDashType = peDashType === t ? '' : t;
    peDashCorner = '';
    peRenderDashSearchChips();
    document.getElementById('peDashSearchResult').innerHTML = '';
    peRenderDashSearchField();
}
function peDashCornerDims() {
    const dims = new Set();
    peStockRows.filter(r => r.type === '코너형').forEach(r => {
        const nums = peSpecNums(r.spec);
        if (nums.length >= 2) dims.add(nums[0] + '×' + nums[1]);
    });
    return [...dims].sort();
}
function peRenderDashSearchField() {
    const wrap = document.getElementById('peDashSearchWrap');
    if (!peDashType) { wrap.innerHTML = '<div style="font-size:11.5px;color:var(--pe-label);">유형을 먼저 선택해주세요</div>'; return; }
    let cornerHtml = '';
    if (peDashType === '코너형') {
        const dims = peDashCornerDims();
        cornerHtml = `<div class="pe-corner-sub" style="margin-bottom:12px;">` + dims.map(d =>
            `<button class="${peDashCorner === d ? 'on' : ''}" onclick="peDashPickCorner('${d}')">${d}</button>`
        ).join('') + `</div>`;
    }
    wrap.innerHTML = cornerHtml + `<div class="pe-search-field">
      <input type="text" id="peDashSearchInput" placeholder="${peDashType === '패드형' ? '예: 500×500' : '예: 50'}" oninput="peDashOnSearchInput()" onfocus="peDashOnSearchInput()" onblur="setTimeout(peDashCloseDropdown,150)">
      <i class="fa-solid fa-magnifying-glass ic-search"></i>
      <div class="pe-search-dropdown" id="peDashSearchDropdown" hidden></div>
    </div>`;
}
function peDashPickCorner(dim) {
    peDashCorner = peDashCorner === dim ? '' : dim;
    document.getElementById('peDashSearchResult').innerHTML = '';
    peRenderDashSearchField();
}
function peDashCandidates() {
    let rows = peStockRows.filter(r => r.type === peDashType && !peIsUsedUp(r.qty));
    if (peDashType === '코너형' && peDashCorner) {
        rows = rows.filter(r => { const n = peSpecNums(r.spec); return n.length >= 2 && (n[0] + '×' + n[1]) === peDashCorner; });
    }
    return Object.values(peGroupStock(rows)).map(g => ({
        code: g.code, name: g.name, spec: g.spec, unit: g.unit,
        total: g.batches.reduce((s, b) => s + peStkQtyNum(b.qty), 0)
    }));
}
function peDashOnSearchInput() {
    const q = (document.getElementById('peDashSearchInput').value || '').trim();
    const all = peDashCandidates();
    const filtered = q ? all.filter(c => c.spec.includes(q) || c.name.includes(q)) : all;
    const dd = document.getElementById('peDashSearchDropdown');
    dd.innerHTML = filtered.length ? filtered.slice(0, 30).map(c =>
        `<div class="pe-search-opt" onmousedown="peDashSelect('${c.code.replace(/'/g, "\\'")}')"><span class="h">${c.spec}</span><span class="c pe-mono">${c.code} · ${c.total.toLocaleString()}${c.unit}</span></div>`
    ).join('') : `<div class="pe-search-empty">일치하는 재고가 없습니다.</div>`;
    dd.hidden = false;
}
function peDashCloseDropdown() { const dd = document.getElementById('peDashSearchDropdown'); if (dd) dd.hidden = true; }
function peDashSelect(code) {
    const c = peDashCandidates().find(x => x.code === code);
    if (!c) return;
    document.getElementById('peDashSearchInput').value = c.spec;
    peDashCloseDropdown();
    const badge = c.total <= 0 ? { bg: '#FEE2E2', fg: '#DC2626', label: c.total + ' EA (품절)' }
        : c.total <= 100 ? { bg: '#FDF3E3', fg: '#D97706', label: c.total.toLocaleString() + ' EA (부족)' }
        : { bg: '#E8F8EE', fg: '#16A34A', label: c.total.toLocaleString() + ' EA' };
    document.getElementById('peDashSearchResult').innerHTML = `<div class="pe-selected-chip" style="border-color:${badge.fg};">
      <div><span class="code">${c.code}</span><span class="spec">${c.spec}</span></div>
      <span class="pe-pill" style="background:${badge.bg};color:${badge.fg};">${badge.label}</span>
    </div>`;
}

// ── 발주이력 ──
let peHistTypeFilter = '', peHistStatusFilter = '';
function peHistTypePick(v, btn) { peHistTypeFilter = v; document.querySelectorAll('#peTab-history .hist-type-chip').forEach(b => b.classList.remove('on')); btn.classList.add('on'); peRenderHistory(); }
function peHistStatusPick(v, btn) { peHistStatusFilter = v; document.querySelectorAll('#peTab-history .hist-status-chip').forEach(b => b.classList.remove('on')); btn.classList.add('on'); peRenderHistory(); }
const PE_HIST_STATUS_OPTIONS = ['발주', '부분입고', '입고완료', '취소'];
function peRenderHistory() {
    const headEl = document.getElementById('peHistHeadRow');
    if (headEl) {
        const fieldThs = PKG_MODAL_FIELD_DEFS.peHistory.map(([k, label]) => `<th style="padding:8px;">${_pkgColFilterBtnHtml('peHistory', k, label)}</th>`).join('');
        headEl.innerHTML = `
            <th style="padding:8px;">${_peHistSimpleSortHtml('ordNo', '발주번호')}</th>
            <th style="padding:8px;">${_peHistSimpleSortHtml('date', '발주일자')}</th>
            ${fieldThs}`;
    }
    let rows = peOrderRows;
    if (peHistTypeFilter) rows = rows.filter(r => r.type === peHistTypeFilter);
    if (peHistStatusFilter) rows = rows.filter(r => r.stat === peHistStatusFilter);
    const q = (document.getElementById('peHistSearch').value || '').trim().toLowerCase();
    if (q) rows = rows.filter(r => (r.ordNo + ' ' + r.code + ' ' + r.name).toLowerCase().includes(q));
    // 코드~상태 칼럼 구글시트 필터(요청, 2026-10-30).
    rows = _pkgModalApplyColFilters(rows, 'peHistory');
    const st = PKG_MODAL_SORT_STATE.peHistory;
    if (st.key) {
        rows = _pkgModalSortItems(rows, st.key, st.asc);
    } else {
        // 아무 칼럼도 정렬을 안 걸었으면 기존처럼 최신 발주일자 우선.
        rows = [...rows].sort((a, b) => (b.date || '').localeCompare(a.date || ''));
    }
    document.getElementById('peHistCount').textContent = rows.length + '건';
    document.getElementById('peHistBody').innerHTML = rows.length ? rows.map(r => `
      <tr>
        <td style="padding:8px;" class="pe-mono">${r.ordNo}</td>
        <td style="padding:8px;">${r.date}</td>
        <td style="padding:8px;" class="pe-mono">${r.code}</td>
        <td style="padding:8px;"><span class="pe-pill" style="background:${peTypeColor(r.type)}1a;color:${peTypeColor(r.type)};">${r.type || '—'}</span></td>
        <td style="padding:8px;">${r.spec}</td>
        <td style="padding:8px;">${(r.qty || 0).toLocaleString()} ${r.unit || ''}</td>
        <td style="padding:8px;">${r.user || '—'}</td>
        <td style="padding:8px;">${r.wh || '—'}</td>
        <td style="padding:8px;">
            <select onchange="_peHistChangeStatus('${_jsAttr(r.ordNo)}', ${r._row}, this.value)" class="pe-pill ${pePillClass(r.stat)}" style="border:none;cursor:pointer;font:inherit;-webkit-appearance:none;appearance:none;padding:3px 8px;">
                ${PE_HIST_STATUS_OPTIONS.map(s => `<option value="${s}" ${r.stat === s ? 'selected' : ''}>${s}</option>`).join('')}
            </select>
        </td>
      </tr>`).join('') : '<tr><td colspan="9" style="padding:20px;text-align:center;color:var(--pe-label);">해당하는 발주 내역이 없습니다</td></tr>';
}
// 발주이력 행별 상태 변경(요청, 2026-10-30) — 같은 발주번호 아래 여러 품목(코드)이
// 줄줄이 있을 수 있어서, 발주번호만으로는 어느 줄인지 정확히 못 집는다. 실제 시트
// 행 번호(row)까지 같이 보내서 GAS가 정확히 그 줄만 바꾸게 한다(GAS doGet 스크립트의
// updateOrderStatus 액션도 같이 고쳐야 함 — row 우선, 없으면 예전처럼 발주번호로 찾음).
async function _peHistChangeStatus(ordNo, row, newStatus) {
    const target = peOrderRows.find(r => r._row === row);
    const prevStat = target ? target.stat : '';
    if (prevStat === newStatus) return;
    const params = { action: 'updateOrderStatus', ordNo: ordNo, status: newStatus, row: row };
    if (newStatus === '입고완료' || newStatus === '부분입고') {
        const d = new Date();
        params.date = d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
    }
    try {
        const res = await fetch(peGasUrl() + '?' + new URLSearchParams(params), { signal: AbortSignal.timeout(20000) }).then(r => r.json());
        if (res.status !== 'success') throw new Error(res.message || '상태 변경 실패');
        if (target) { target.stat = newStatus; if (params.date) target.in = params.date; }
        peRenderHistory();
        peShowToast('상태를 "' + newStatus + '"(으)로 변경했습니다' + (res.stockRegistered ? ' · 재고에도 자동 등록됨' : ''));
    } catch (e) {
        alert('상태 변경 실패: ' + e.message);
        peRenderHistory(); // select가 바뀐 채로 남지 않도록 원래 값으로 되돌려 다시 그린다.
    }
}
function peOpenOrderDetail(ordNo) {
    const r = peOrderRows.find(x => x.ordNo === ordNo);
    if (!r) return;
    const rows = [
        ['발주번호', r.ordNo], ['발주일자', r.date], ['자재코드', r.code], ['명칭', r.name],
        ['규격상세', r.spec], ['수량', (r.qty || 0).toLocaleString() + ' ' + r.unit], ['유형', r.type],
        ['상태', r.stat], ['입고일', r.in || '—'], ['발주자', r.user || '—'], ['사업장', r.site],
        ['반입창고', r.wh || '—'], ['비고', r.note || '—'], ['리드타임', r.lead ? r.lead + '일' : '—']
    ];
    document.getElementById('peOrderDetailBody').innerHTML = rows.map(([k, v]) => `<div class="kv-row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('');
    document.getElementById('peOrderDetailModal').style.display = 'flex';
}
function peCloseOrderDetail() { document.getElementById('peOrderDetailModal').style.display = 'none'; }

// ── 재고현황 + 소요 등록 (행 클릭 → 그 배치 상세 + 소요 등록, 실제 PE폼 앱과 같은 흐름) ──
let peStockTypeFilter = '';
let _peStockFiltered = [];
function peStockTypePick(v, btn) { peStockTypeFilter = v; document.querySelectorAll('#peTab-stock .stock-type-chip').forEach(b => b.classList.remove('on')); btn.classList.add('on'); peRenderStock(); }
function peRenderStock() {
    const hideUsed = document.getElementById('peStockHideUsed').checked;
    const q = (document.getElementById('peStockSearch').value || '').trim().toLowerCase();
    let rows = peStockRows;
    if (peStockTypeFilter) rows = rows.filter(r => r.type === peStockTypeFilter);
    if (hideUsed) rows = rows.filter(r => !peIsUsedUp(r.qty));
    if (q) rows = rows.filter(r => (r.name + ' ' + r.spec + ' ' + r.code).toLowerCase().includes(q));
    _peStockFiltered = rows;
    document.getElementById('peStockCount').textContent = rows.length + '건';
    document.getElementById('peStockBody').innerHTML = rows.length ? rows.map((r, i) => {
        const used = peIsUsedUp(r.qty);
        return `<tr class="stock-row" onclick="peOpenStockDetail(${i})"${used ? ' style="color:#DC2626;font-weight:800;"' : ''}>
          <td style="padding:8px;" class="pe-mono">${r.ord !== undefined ? r.ord : ''}</td>
          <td style="padding:8px;">${r.date}</td>
          <td style="padding:8px;" class="pe-mono">${r.code}</td>
          <td style="padding:8px;">${r.color || '-'}</td>
          <td style="padding:8px;">${r.name}</td>
          <td style="padding:8px;">${r.spec}</td>
          <td style="padding:8px;">${used ? '소진' : peStkQtyNum(r.qty).toLocaleString()} ${r.unit}</td>
          <td style="padding:8px;">${r.unit}</td>
          <td style="padding:8px;">${r.type}</td>
          <td style="padding:8px;">${r.site}</td>
          <td style="padding:8px;cursor:text;" onclick="event.stopPropagation();_peEditNoteCell(this,${r.row})" title="클릭해서 비고 수정">${_pkgEscHtml(r.note)}</td>
        </tr>`;
    }).join('') : '<tr><td colspan="11" style="padding:20px;text-align:center;color:var(--pe-label);">해당하는 재고가 없습니다</td></tr>';
}
// 비고 칸 바로 수정(요청, 2026-12-01: "비고 칼럼 클릭 시 비고란 수정가능하게해줘") —
// 행 전체를 누르면 상세 팝업이 열리는 기존 동작과 겹치지 않게, 비고 칸만 stopPropagation
// 해서 그 자리에서 입력창으로 바꾼다. row는 시트 실제 행 번호(PE_STK 시트 K열).
function _peEditNoteCell(td, row) {
    if (td.querySelector('input')) return; // 이미 수정 중
    const current = (peStockRows.find(r => r.row === row) || {}).note || '';
    td.innerHTML = '';
    const input = document.createElement('input');
    input.type = 'text';
    input.value = current;
    input.className = 'pe-select';
    input.style.cssText = 'width:100%;box-sizing:border-box;padding:4px 6px;font-size:12.5px;';
    td.appendChild(input);
    input.focus();
    input.select();
    input.addEventListener('click', e => e.stopPropagation());
    input.addEventListener('keydown', e => {
        if (e.key === 'Enter') input.blur();
        else if (e.key === 'Escape') { input.dataset.cancel = '1'; input.blur(); }
    });
    input.addEventListener('blur', () => _peSaveNoteCell(td, row, input));
}
async function _peSaveNoteCell(td, row, input) {
    if (input.dataset.cancel === '1') { peRenderStock(); return; }
    const newNote = input.value.trim();
    const r = peStockRows.find(x => x.row === row);
    if (r && r.note === newNote) { peRenderStock(); return; } // 변경 없으면 저장 호출 생략
    td.textContent = newNote;
    try {
        const qs = new URLSearchParams({ action: 'updateStockNote', row, note: newNote });
        const res = await fetch(peGasUrl() + '?' + qs.toString(), { signal: AbortSignal.timeout(15000) });
        const json = await res.json().catch(() => null);
        if (json && json.status === 'success') {
            if (r) r.note = newNote;
            peShowToast('비고 저장됨');
        } else {
            peShowToast('저장 실패: ' + (json && json.message || '알 수 없는 오류'));
            peRenderStock();
        }
    } catch (e) {
        peShowToast('네트워크 오류로 저장 실패');
        peRenderStock();
    }
}
function peOpenStockDetail(i) {
    const r = _peStockFiltered[i];
    if (!r) return;
    document.getElementById('peStockDetailTitle').textContent = r.name + ' ' + r.spec;
    document.getElementById('peStockDetailCode').textContent = r.code;
    const modal = document.getElementById('peStockDetailModal');
    modal.dataset.name = r.name; modal.dataset.unit = r.unit;
    modal.dataset.row = r.row; // "추가" 버튼용(요청, 2026-12-01) — 이 재고 행(시트 실제 행 번호)에 수량을 더한다.
    modal.dataset.qty = peIsUsedUp(r.qty) ? '0' : String(peStkQtyNum(r.qty)); // "전수량 소진" 버튼용(요청, 2026-12-01)
    document.getElementById('peUsageForm').style.display = 'none';
    document.getElementById('peAddForm').style.display = 'none';
    document.getElementById('peUsageQty').value = ''; document.getElementById('peUsageUse').value = '';
    document.getElementById('peAddQty').value = '';
    document.getElementById('peStockDetailBody').innerHTML = [
        ['발주번호', r.ord || '—'], ['발주일자', r.date || '—'], ['사업장', r.site || '—'],
        ['수량', peIsUsedUp(r.qty) ? '소진' : peStkQtyNum(r.qty).toLocaleString() + ' ' + r.unit], ['비고', r.note || '—']
    ].map(([k, v]) => `<div class="kv-row"><span class="k">${k}</span><span class="v">${v}</span></div>`).join('');
    modal.style.display = 'flex';
}
function peCloseStockDetail() { document.getElementById('peStockDetailModal').style.display = 'none'; }

// ── 재고현황 데이터 출력(요청, 2026-10-27) — 지금 화면에 걸린 필터 그대로, 표에 보이는
// 칼럼 그대로 내보낸다. 엑셀/PDF 렌더러는 포장강화 쪽 제품검색 데이터 출력과 완전히
// 같은 공용 함수(_pkgRenderGenericXls/_pkgRenderGenericPrintPdf)를 그대로 쓴다.
const PE_STOCK_EXPORT_COLS = [
    { label: '발주번호', get: r => r.ord || '' },
    { label: '발주일자', get: r => r.date || '' },
    { label: '코드', get: r => r.code || '' },
    { label: '색상', get: r => r.color || '-' },
    { label: '자재명', get: r => r.name || '' },
    { label: '규격상세', get: r => r.spec || '' },
    { label: '수량', get: r => peIsUsedUp(r.qty) ? '소진' : peStkQtyNum(r.qty).toLocaleString() },
    { label: '단위', get: r => r.unit || '' },
    { label: '유형', get: r => r.type || '' },
    { label: '사업장', get: r => r.site || '' },
    { label: '비고', get: r => r.note || '' },
];
// PDF는 현장에서 들고 다니며 직접 재고를 확인·기록하는 용도(요청, 2026-10-27)라
// 엑셀과 칼럼 구성을 다르게 둔다 — 핵심 정보만 간추리고, 맨 끝에 현장에서 수량/소진
// 등을 손으로 적을 "재고확인" 빈 칸을 추가한다.
const PE_STOCK_EXPORT_PDF_COLS = [
    { label: '발주일자', width: '11%', get: r => r.date || '' },
    { label: '자재명', width: '21%', get: r => r.name || '' },
    { label: '규격상세', width: '19%', get: r => r.spec || '' },
    { label: '수량', width: '9%', get: r => peIsUsedUp(r.qty) ? '소진' : peStkQtyNum(r.qty).toLocaleString() },
    { label: '단위', width: '7%', get: r => r.unit || '' },
    { label: '유형', width: '10%', get: r => r.type || '' },
    { label: '비고', width: '11%', get: r => r.note || '' },
    { label: '재고확인', width: '12%', get: () => '' },
];
function peOpenExportModal() {
    document.getElementById('peExportStatus').textContent = '';
    document.getElementById('peExportCount').textContent = _peStockFiltered.length;
    document.getElementById('peExportOrientStep').style.display = 'none';
    document.getElementById('peExportFormatStep').style.display = 'block';
    document.getElementById('peExportModal').style.display = 'flex';
}
function peCloseExportModal() { document.getElementById('peExportModal').style.display = 'none'; }
function peShowExportOrientStep() {
    document.getElementById('peExportFormatStep').style.display = 'none';
    document.getElementById('peExportOrientStep').style.display = 'block';
}
function peBackToExportFormat() {
    document.getElementById('peExportOrientStep').style.display = 'none';
    document.getElementById('peExportFormatStep').style.display = 'block';
}

// 재고현황 새로고침(요청, 2026-10-27) — 구글시트에서 PE폼 데이터 전체를 다시
// 받아와서 지금 보이는 재고 목록을 갱신한다. 아이콘을 돌려서 "지금 받는 중"을 보여준다.
async function peRefreshStock(btn) {
    const icon = btn && btn.querySelector('i');
    if (icon) icon.classList.add('fa-spin');
    try {
        await peLoadAll();
        peRenderStock();
        peShowToast('새로고침 완료');
    } catch (e) {
        peShowToast('새로고침 실패');
    } finally {
        if (icon) icon.classList.remove('fa-spin');
    }
}

// ── 재고현황 "소진제거"(요청, 2026-10-27) ──────────────────────────
let _peUsedUpSelectMode = false;
let _peUsedUpSelected = new Set(); // 시트 실제 행 번호(r.row)
function _peUsedUpList() { return peStockRows.filter(r => peIsUsedUp(r.qty)); }
function peOpenPurgeModal() {
    _peUsedUpSelectMode = false;
    _peUsedUpSelected = new Set();
    renderPeUsedUpList();
    document.getElementById('peUsedUpModal').style.display = 'flex';
}
function peClosePurgeModal() { document.getElementById('peUsedUpModal').style.display = 'none'; }
function renderPeUsedUpList() {
    const list = _peUsedUpList();
    document.getElementById('peUsedUpCount').textContent = list.length ? list.length + '건' : '';
    const body = document.getElementById('peUsedUpBody');
    if (!list.length) {
        body.innerHTML = '<div style="padding:34px 10px;text-align:center;font-size:13px;color:var(--pe-label);">소진된 재고가 없습니다.</div>';
    } else {
        body.innerHTML = list.map(r => {
            const checked = _peUsedUpSelected.has(r.row) ? 'checked' : '';
            return `<div style="display:flex;align-items:center;gap:10px;padding:9px 4px;border-bottom:1px solid var(--pe-divider,#eef1f5);">
                ${_peUsedUpSelectMode ? `<input type="checkbox" ${checked} onchange="_peUsedUpToggle(${r.row},this.checked)" style="width:16px;height:16px;cursor:pointer;flex-shrink:0;">` : ''}
                <div style="flex:1;min-width:0;display:flex;flex-direction:column;gap:2px;">
                    <span style="font-size:13px;font-weight:700;color:var(--pe-ink);">${r.name || '-'} <span style="color:var(--pe-ink-sub);font-weight:500;">${r.spec || ''}</span></span>
                    <div style="font-size:11px;color:var(--pe-label);">${r.code || '-'} · ${r.color || '-'} · ${r.site || '-'} · 발주 ${r.ord || '-'} (${r.date || '-'})</div>
                </div>
            </div>`;
        }).join('');
    }
    document.getElementById('peUsedUpSelectBtn').textContent = _peUsedUpSelectMode ? '선택취소' : '선택';
    document.getElementById('peUsedUpDeleteBtn').textContent = (_peUsedUpSelectMode && _peUsedUpSelected.size) ? `삭제(${_peUsedUpSelected.size})` : '삭제';
}
function peUsedUpToggleSelectMode() {
    _peUsedUpSelectMode = !_peUsedUpSelectMode;
    if (!_peUsedUpSelectMode) _peUsedUpSelected = new Set();
    renderPeUsedUpList();
}
function _peUsedUpToggle(row, checked) {
    if (checked) _peUsedUpSelected.add(row); else _peUsedUpSelected.delete(row);
    renderPeUsedUpList();
}
// 실수로 누르는 걸 막기 위해(요청) 삭제 직전 항상 한 번 더 확인창을 띄운다.
async function peUsedUpDelete() {
    const list = _peUsedUpList();
    if (!list.length) return;
    const useSelection = _peUsedUpSelectMode && _peUsedUpSelected.size > 0;
    const targetRows = useSelection ? list.filter(r => _peUsedUpSelected.has(r.row)).map(r => r.row) : list.map(r => r.row);
    if (!targetRows.length) return;
    const msg = useSelection
        ? `선택한 ${targetRows.length}건을 구글시트에서 완전히 삭제합니다.\n정말로 지우시겠습니까?`
        : `소진된 재고 ${targetRows.length}건을 전부 구글시트에서 완전히 삭제합니다.\n정말로 지우시겠습니까?`;
    if (!confirm(msg)) return;
    const btn = document.getElementById('peUsedUpDeleteBtn');
    const orig = btn.textContent;
    btn.disabled = true; btn.textContent = '삭제 중...';
    try {
        const res = await fetch(peGasUrl(), {
            method: 'POST',
            body: JSON.stringify({ action: 'deleteStockRows', rows: targetRows }),
            signal: AbortSignal.timeout(30000)
        }).then(r => r.json());
        if (res.status !== 'success') throw new Error(res.message || '삭제 실패');
        peShowToast('✓ ' + (res.deletedCount || 0) + '건 삭제했습니다.');
        _peUsedUpSelected = new Set();
        _peUsedUpSelectMode = false;
        await peLoadAll();
        peRenderStock();
        renderPeUsedUpList();
    } catch (e) {
        alert('삭제 중 오류: ' + e.message);
    } finally {
        btn.disabled = false;
    }
}
async function peRunExport(format, orientation) {
    const statusEl = document.getElementById('peExportStatus');
    const rows = _peStockFiltered;
    if (!rows.length) { statusEl.textContent = '출력할 재고가 없습니다.'; return; }
    const today = new Date().toISOString().slice(0, 10);
    try {
        if (format === 'xlsx') {
            await _pkgRenderGenericXls({ title: 'PE폼 재고현황', columns: PE_STOCK_EXPORT_COLS, rows, filename: `PE폼_재고현황_${today}.xls` });
            peCloseExportModal();
        } else {
            statusEl.textContent = 'PDF 만드는 중...';
            await _pkgRenderGenericPrintPdf({ title: 'PE폼 재고현황', columns: PE_STOCK_EXPORT_PDF_COLS, rows, filename: `PE폼_재고현황_${today}.pdf`, orientation: orientation || 'portrait', footer: true });
            peCloseExportModal();
        }
    } catch (e) {
        statusEl.textContent = '출력 실패: ' + ((e && e.message) || '오류');
    }
}
function peToggleUsageForm() {
    const f = document.getElementById('peUsageForm');
    const addF = document.getElementById('peAddForm');
    if (addF) addF.style.display = 'none'; // 소요/추가 폼은 동시에 안 열림(요청, 2026-12-01)
    f.style.display = f.style.display === 'flex' ? 'none' : 'flex';
    if (f.style.display === 'flex') document.getElementById('peUsageQty').focus();
}
// "추가" — "소요"(차감)의 반대로, 지금 이 재고 행에 수량을 더한다(요청, 2026-12-01:
// "PE폼 수량 창에서 추가버튼도 만들어서 추가클릭 시 해당 자재의 수량을 추가시키게도 해줘").
function peToggleAddForm() {
    const f = document.getElementById('peAddForm');
    const useF = document.getElementById('peUsageForm');
    if (useF) useF.style.display = 'none';
    f.style.display = f.style.display === 'flex' ? 'none' : 'flex';
    if (f.style.display === 'flex') document.getElementById('peAddQty').focus();
}
async function peSubmitStockAdd() {
    const modal = document.getElementById('peStockDetailModal');
    const row = modal.dataset.row;
    const unit = modal.dataset.unit || '';
    const qty = parseFloat(document.getElementById('peAddQty').value);
    if (!qty || qty <= 0) { peShowToast('추가할 수량을 입력하세요'); return; }
    const btn = document.getElementById('peAddSubmitBtn');
    if (btn.disabled) return;
    const orig = btn.textContent; btn.disabled = true; btn.textContent = '반영 중...';
    try {
        const qs = new URLSearchParams({ action: 'addStockQty', row, qty });
        const res = await fetch(peGasUrl() + '?' + qs.toString(), { signal: AbortSignal.timeout(15000) });
        const json = await res.json().catch(() => null);
        if (json && json.status === 'success') {
            peShowToast('재고 ' + qty.toLocaleString() + unit + ' 추가 완료 (현재 ' + (json.newQty || 0).toLocaleString() + unit + ')');
            peCloseStockDetail();
            await peLoadAll();
        } else {
            peShowToast('저장 실패: ' + (json && json.message || '알 수 없는 오류'));
        }
    } catch (e) { peShowToast('네트워크 오류로 저장 실패'); }
    finally { btn.disabled = false; btn.textContent = orig; }
}
// "전수량 소진" — 소요 수량을 일일이 입력하지 않고, 지금 이 발주 행에 남아있는 수량
// 전부를 한 번에 소요 등록한다(요청, 2026-12-01: "소요버튼 오른쪽에 전수량 소진버튼도
// 따로만들어서 클릭 시 해당 총수량 소진으로 되게해줘").
function peConsumeFullQty() {
    const modal = document.getElementById('peStockDetailModal');
    const qty = parseFloat(modal.dataset.qty);
    if (!qty || qty <= 0) { peShowToast('이미 소진된 재고입니다'); return; }
    if (!confirm(`남은 수량 ${qty.toLocaleString()} ${modal.dataset.unit || ''}을 전부 소진 처리할까요?`)) return;
    const f = document.getElementById('peUsageForm');
    f.style.display = 'flex';
    document.getElementById('peUsageQty').value = qty;
    peSubmitUsage();
}
async function peSubmitUsage() {
    const modal = document.getElementById('peStockDetailModal');
    const name = modal.dataset.name, unit = modal.dataset.unit;
    const qty = parseFloat(document.getElementById('peUsageQty').value);
    const use = document.getElementById('peUsageUse').value.trim();
    if (!qty || qty <= 0) { peShowToast('소요 수량을 입력하세요'); return; }
    const btn = document.getElementById('peUsageSubmitBtn');
    if (btn.disabled) return;
    const orig = btn.textContent; btn.disabled = true; btn.textContent = '반영 중...';
    try {
        const qs = new URLSearchParams({ action: 'addUsage', name, qty, use });
        const res = await fetch(peGasUrl() + '?' + qs.toString(), { signal: AbortSignal.timeout(15000) });
        const json = await res.json().catch(() => null);
        if (json && json.status === 'success') {
            if (json.stockApplied && json.stockShortfall > 0) peShowToast('소요 등록 · 재고 ' + (json.stockTaken || 0).toLocaleString() + unit + ' 차감 (부족 ' + json.stockShortfall.toLocaleString() + unit + ')');
            else if (json.stockApplied) peShowToast('소요 등록 및 재고 ' + (json.stockTaken || 0).toLocaleString() + unit + ' 차감 완료');
            else peShowToast('소요는 기록됐지만 재고 차감에는 실패했습니다');
            peCloseStockDetail();
            await peLoadAll();
        } else {
            peShowToast('저장 실패: ' + (json && json.message || '알 수 없는 오류'));
        }
    } catch (e) { peShowToast('네트워크 오류로 저장 실패'); }
    finally { btn.disabled = false; btn.textContent = orig; }
}

// ── 품목마스터 (조회 전용) ──
// 유형 칩은 칼럼 헤더의 "유형" 필터로 대체돼서 없앴다(요청, 2026-12-03: "품목마스터
// 제목 하단의 유형필터는 없애도 될거 같아").
let peMstPage = 1;
const PE_MST_PAGE_SIZE = 50; // 요청, 2026-12-03: "행자체는 50행정도로 나누고 페이지화"
let _peMstPreColFilterList = []; // 검색까지만 적용한 목록(칼럼 필터 체크리스트 후보용)
function peRenderMaster() {
    const q = (document.getElementById('peMstSearch').value || '').trim().toLowerCase();
    let rows = peMasterRows;
    if (q) rows = rows.filter(r => (r.code + ' ' + r.name).toLowerCase().includes(q));
    _peMstPreColFilterList = rows;
    rows = _pkgModalApplyColFilters(rows, 'peMaster');
    rows = _peMstSortRows(rows);

    document.getElementById('peMstCount').textContent = rows.length + '개 품목';

    const totalPages = Math.max(1, Math.ceil(rows.length / PE_MST_PAGE_SIZE));
    if (peMstPage > totalPages) peMstPage = totalPages;
    if (peMstPage < 1) peMstPage = 1;
    const start = (peMstPage - 1) * PE_MST_PAGE_SIZE;
    const pageRows = rows.slice(start, start + PE_MST_PAGE_SIZE);

    document.getElementById('peMstBody').innerHTML = pageRows.length ? pageRows.map(r => `
      <tr>
        <td style="padding:8px;" class="pe-mono">${r.code}</td>
        <td style="padding:8px;">${r.color || '-'}</td>
        <td style="padding:8px;">${r.name}</td>
        <td style="padding:8px;">${r.spec}</td>
        <td style="padding:8px;" class="pe-mono">${r.effThick || r.thick || '-'}</td>
        <td style="padding:8px;">${r.unit}</td>
        <td style="padding:8px;"><span class="pe-tag" style="background:${peTypeColor(r.type)}1a;color:${peTypeColor(r.type)};">${r.type}</span></td>
        <td style="padding:8px;">${r.site}</td>
      </tr>`).join('') : '<tr><td colspan="8" style="padding:20px;text-align:center;color:var(--pe-label);">품목마스터 데이터가 없습니다</td></tr>';

    _peRenderMstColButtons();
    _peRenderMstPager(rows.length, totalPages);
}
// 검색창은 글자를 칠 때마다 다시 그리지만, 그때마다 1페이지로 돌아간다(필터링 결과
// 자체가 바뀌니까) — 페이지 버튼 클릭(peMstGoPage)과는 분리해서 페이지 유지/이동을
// 각자 책임지게 한다.
function peMstOnSearchInput() { peMstPage = 1; peRenderMaster(); }
function _peMstSortRows(rows) {
    const st = PKG_MODAL_SORT_STATE.peMaster;
    if (!st.key) return rows;
    const key = st.key, asc = st.asc;
    return rows.slice().sort((a, b) => {
        const cmp = (a[key] || '').toString().localeCompare((b[key] || '').toString(), 'ko', { numeric: true });
        return asc ? cmp : -cmp;
    });
}
function _peRenderMstColButtons() {
    PKG_MODAL_FIELD_DEFS.peMaster.forEach(([k, label]) => {
        const th = document.getElementById('peMstColTh-' + k);
        if (th) th.innerHTML = _pkgColFilterBtnHtml('peMaster', k, label);
    });
}
// 페이지네이션(요청, 2026-12-03: "처음,이전, 1,2,3,4'‘','다음, 끝 이런식으로") —
// 현재 페이지를 가운데 둔 숫자 버튼 최대 5개 + 처음/이전/다음/끝.
function _peMstPagerButtons(totalPages, cur) {
    const btns = [
        { label: '처음', page: 1, disabled: cur === 1 },
        { label: '이전', page: Math.max(1, cur - 1), disabled: cur === 1 }
    ];
    let from = Math.max(1, cur - 2), to = Math.min(totalPages, cur + 2);
    if (to - from < 4) { if (from === 1) to = Math.min(totalPages, from + 4); else if (to === totalPages) from = Math.max(1, to - 4); }
    for (let p = from; p <= to; p++) btns.push({ label: String(p), page: p, active: p === cur });
    btns.push({ label: '다음', page: Math.min(totalPages, cur + 1), disabled: cur === totalPages });
    btns.push({ label: '끝', page: totalPages, disabled: cur === totalPages });
    return btns;
}
function _peRenderMstPager(totalRows, totalPages) {
    const el = document.getElementById('peMstPager');
    if (!el) return;
    if (!totalRows) { el.innerHTML = ''; return; }
    const btns = _peMstPagerButtons(totalPages, peMstPage);
    el.innerHTML = `<span style="font-size:11px;color:var(--pe-label);font-weight:600;margin-right:4px;">${peMstPage} / ${totalPages} 페이지</span>` +
        btns.map(b => `<button ${b.disabled ? 'disabled' : ''} onclick="peMstGoPage(${b.page})" style="min-width:26px;padding:4px 8px;border-radius:6px;border:1px solid ${b.active ? 'var(--pe-brand)' : 'var(--pe-border)'};background:${b.active ? 'var(--pe-brand)' : 'var(--pe-panel,#fff)'};color:${b.active ? '#fff' : 'var(--pe-ink)'};font-size:11.5px;font-weight:700;cursor:${b.disabled ? 'default' : 'pointer'};opacity:${b.disabled ? '.4' : '1'};">${b.label}</button>`).join('');
}
function peMstGoPage(p) { peMstPage = p; peRenderMaster(); }
}
function peOpenAddMasterModal() {
    ['peAmName', 'peAmCode', 'peAmColor', 'peAmThick', 'peAmSpec', 'peAmPack', 'peAmNote'].forEach(id => document.getElementById(id).value = '');
    document.getElementById('peAmUnit').value = 'EA';
    document.getElementById('peAmType').value = '일자형';
    document.getElementById('peAmSite').value = '1공장';
    document.getElementById('peAddMasterModal').style.display = 'flex';
}
function peCloseAddMasterModal() { document.getElementById('peAddMasterModal').style.display = 'none'; }
async function peSubmitAddMaster() {
    const item = {
        name: document.getElementById('peAmName').value.trim(),
        code: document.getElementById('peAmCode').value.trim(),
        color: document.getElementById('peAmColor').value.trim(),
        type: document.getElementById('peAmType').value,
        thick: document.getElementById('peAmThick').value.trim(),
        spec: document.getElementById('peAmSpec').value.trim(),
        unit: document.getElementById('peAmUnit').value.trim() || 'EA',
        pack: document.getElementById('peAmPack').value.trim(),
        site: document.getElementById('peAmSite').value,
        note: document.getElementById('peAmNote').value.trim()
    };
    if (!item.name || !item.code) { peShowToast('자재명과 자재 코드는 필수입니다'); return; }
    const btn = document.getElementById('peAmSubmitBtn');
    if (btn.disabled) return;
    const orig = btn.innerHTML;
    btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 등록 중...';
    try {
        const res = await fetch(peGasUrl(), { method: 'POST', body: JSON.stringify({ action: 'addMasterItem', item }), signal: AbortSignal.timeout(15000) });
        const json = await res.json().catch(() => null);
        if (json && json.status === 'success') {
            peShowToast('품목마스터에 등록되었습니다');
            peCloseAddMasterModal();
            await peLoadAll();
        } else {
            peShowToast('등록 실패: ' + (json && json.message || '알 수 없는 오류'));
        }
    } catch (e) {
        peShowToast('네트워크 오류로 등록 실패');
    } finally {
        btn.disabled = false; btn.innerHTML = orig;
    }
}

// ── 발주서 (신규 기능) — 구글시트 발주서 폼과 같은 "표 형태": 자재명 칸에서
//    고르면 코드·색상·유형·규격·단위·사업장이 자동으로 채워진다. 작성 중 내용은
//    로컬에 자동 저장되어, 탭을 닫거나 PC를 꺼도 다음에 열면 그대로 남아있다.
let peGridSeq = 0;
let peGridSelections = {}; // id -> 품목마스터 행
let peLastSavedOrder = null;
let peGridActiveId = null;
const PE_DRAFT_KEY = 'peOrderDraftV1';
function peOnWhChange() {
    const sel = document.getElementById('peOrdWhSel');
    const inp = document.getElementById('peOrdWh');
    if (sel.value === '__custom__') { inp.hidden = false; inp.focus(); }
    else { inp.hidden = true; inp.value = ''; }
}
function peGetWhValue() {
    const sel = document.getElementById('peOrdWhSel');
    return sel.value === '__custom__' ? document.getElementById('peOrdWh').value.trim() : sel.value;
}

// ── 초안 자동 저장/복원 ──
let _peDraftTimer = null;
function _peDoSaveDraft() {
    const rows = [];
    document.querySelectorAll('#peGridBody .pe-grid-row').forEach(tr => {
        const sel = peGridSelections[tr.dataset.id];
        if (!sel) return;
        rows.push({ code: sel.code, qty: tr.querySelector('.pe-sheet-qty-input').value, note: tr.querySelector('.pe-sheet-note-input').value });
    });
    const draft = {
        date: document.getElementById('peOrdDate').value,
        user: document.getElementById('peOrdUser').value,
        due: document.getElementById('peOrdDue').value,
        whSel: document.getElementById('peOrdWhSel').value,
        whCustom: document.getElementById('peOrdWh').value,
        rows
    };
    try { safeLocalStorage.setItem(PE_DRAFT_KEY, JSON.stringify(draft)); } catch (e) {}
    return rows.length;
}
function peSaveDraft() {
    clearTimeout(_peDraftTimer);
    _peDraftTimer = setTimeout(_peDoSaveDraft, 250);
}
// 구글시트 "PE폼 발주서" 크로스 수정(요청, 2026-11-12) — 지금 그리드에 선택돼 있는
// 품목만 {자재명,사업장,수량,비고}로 추려서 보낸다. 코드/색상/유형/규격상세/단위는
// 전부 시트 쪽 수식이 자재명+사업장으로 다시 계산하므로 보내지 않는다.
function _peBuildFormRowsForSheet() {
    const rows = [];
    document.querySelectorAll('#peGridBody .pe-grid-row').forEach(tr => {
        const sel = peGridSelections[tr.dataset.id];
        if (!sel) return;
        rows.push({
            name: sel.name, site: sel.site,
            qty: tr.querySelector('.pe-sheet-qty-input').value,
            note: tr.querySelector('.pe-sheet-note-input').value
        });
    });
    return rows;
}
async function _pePushFormToSheet() {
    try {
        const body = {
            action: 'saveOrderForm',
            date: document.getElementById('peOrdDate').value,
            user: document.getElementById('peOrdUser').value,
            due: document.getElementById('peOrdDue').value,
            wh: peGetWhValue(),
            rows: _peBuildFormRowsForSheet()
        };
        const res = await fetch(peGasUrl(), { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
        const json = await res.json().catch(() => null);
        return !!(json && json.status === 'success');
    } catch (e) { return false; }
}
// "임시저장" 버튼(요청, 2026-11-12: "등록버튼이지금보면 엄청길잖아 작게만들고 왼쪽에
// 임시저장이라는 버튼을 따로만들고 임시저장클릭 시... 그대로 항상 유지시키게해줘", 이어서
// "구글시트 발주서랑 서로 연동 크로스 수정가능 했으면 좋겠어") — 로컬(PE_DRAFT_KEY)엔
// 그 자리에서 바로 저장해 토스트로 확인해주고, 구글시트의 "PE폼 발주서"에도 같은
// 내용을 밀어넣어 둘이 어긋나지 않게 한다(새로고침/재진입하면 시트 쪽이 기준이 됨).
async function peManualSaveDraft() {
    clearTimeout(_peDraftTimer);
    const n = _peDoSaveDraft();
    peShowToast(n > 0 ? '임시저장 완료 (품목 ' + n + '종)' : '임시저장 완료 (입력된 품목 없음)');
    const ok = await _pePushFormToSheet();
    if (!ok) peShowToast('⚠ 구글시트 동기화는 실패했지만 로컬엔 저장됨');
}
function peLoadDraft() {
    try {
        const raw = safeLocalStorage.getItem(PE_DRAFT_KEY);
        return raw ? JSON.parse(raw) : null;
    } catch (e) { return null; }
}
function peClearDraft() {
    try { safeLocalStorage.setItem(PE_DRAFT_KEY, ''); } catch (e) {}
}

// ── 품목 표(그리드) — 실제 "PE폼 발주서" 구글시트와 같은 모양의 격자. 자재명
//    칸만 커스텀 검색 드롭다운(공용 1개, position:fixed로 스크롤에 안 잘리게)이고,
//    코드·색상·유형·규격·단위·사업장은 그 자리에서 자동 입력되는 셀이다. ──
function peGridRowHtml(id) {
    return `<tr class="pe-grid-row" data-id="${id}">
      <td class="pe-sc-num" id="peGridNum-${id}"></td>
      <td class="pe-sc-text pe-mono" id="peGridCode-${id}"></td>
      <td class="pe-sc-text" style="text-align:center;" id="peGridColor-${id}"></td>
      <td class="pe-sc-text" style="text-align:center;" id="peGridType-${id}"></td>
      <td style="position:relative;">
        <input type="text" class="pe-sheet-name-input" autocomplete="off" placeholder="자재명 선택"
          oninput="peGridSearchInput('${id}')" onfocus="peGridSearchInput('${id}')" onblur="setTimeout(()=>peGridCloseDropdown('${id}'),150)">
        <i class="fa-solid fa-caret-down" style="position:absolute;right:7px;top:50%;transform:translateY(-50%);font-size:11px;color:#9AA5B8;pointer-events:none;"></i>
      </td>
      <td class="pe-sc-text" id="peGridSpec-${id}"></td>
      <td><input type="number" class="pe-sheet-qty-input" oninput="peUpdateSum();peSaveDraft();"></td>
      <td class="pe-sc-text" style="text-align:center;" id="peGridUnit-${id}"></td>
      <td class="pe-sc-text" style="text-align:center;" id="peGridSite-${id}"></td>
      <td><input type="text" class="pe-sheet-note-input" oninput="peSaveDraft()"></td>
    </tr>`;
}
function peAddGridRow() {
    const id = 'r' + (peGridSeq++);
    document.getElementById('peGridBody').insertAdjacentHTML('beforeend', peGridRowHtml(id));
    peRenumberGrid();
    return id;
}
function peAddGridRows(n) { for (let i = 0; i < n; i++) peAddGridRow(); }
function peRenumberGrid() {
    document.querySelectorAll('#peGridBody .pe-grid-row').forEach((tr, i) => {
        const cell = tr.querySelector('[id^="peGridNum-"]');
        if (cell) cell.textContent = i + 1;
    });
}
function peGridFillRow(id, r) {
    document.getElementById('peGridCode-' + id).textContent = r ? r.code : '';
    document.getElementById('peGridColor-' + id).textContent = r ? (r.color || '') : '';
    document.getElementById('peGridType-' + id).textContent = r ? r.type : '';
    document.getElementById('peGridSpec-' + id).textContent = r ? r.spec : '';
    document.getElementById('peGridUnit-' + id).textContent = r ? (r.unit || 'EA') : '';
    document.getElementById('peGridSite-' + id).textContent = r ? (r.site || '') : '';
}
// ── 품목 표 상단 "유형·길이·두께" 필터 — 미리 골라두면 자재명 칸에 남은 숫자만
//    입력해도 그 안에서 찾을 수 있다. 일자형/롤형은 숫자 하나(길이), 코너형/패드형은
//    숫자 둘(가로×세로)을 "길이"로 보고, 나머지(대개 높이)를 자재명 칸에 입력해 찾는다. ──
let peGridFilterType = '', peGridFilterLen = '', peGridFilterThick = '';
// 규격상세에 숫자가 모자라면(가로×세로가 자재명에만 적혀있는 품목도 있음 — 요청,
// 2026-12-03: "패드형의 길이기준은 가로/세로... 자재명이나 규격상세칼럼을 보면...")
// 자재명 글자에서도 찾아본다. _peDimNumbers가 "NNt/NNT"(두께) 숫자는 먼저 제거하고
// 남은 숫자만 순서대로 주므로, n[0]/n[1]이 항상 가로/세로(또는 길이) 값이 된다.
function peGridLenKey(type, r) {
    let n = _peDimNumbers(r.spec);
    if (type === '일자형' || type === '롤형') {
        if (!n.length) n = _peDimNumbers(r.name);
        return n.length >= 1 ? String(n[0]) : '';
    }
    if (type === '코너형' || type === '패드형') {
        if (n.length < 2) n = _peDimNumbers(r.name);
        return n.length >= 2 ? (n[0] + '×' + n[1]) : '';
    }
    return '';
}
function peRenderGridFilterOptions() {
    const type = peGridFilterType;
    const lenSel = document.getElementById('peGridFilterLen');
    const thickSel = document.getElementById('peGridFilterThick');
    if (!type) {
        lenSel.innerHTML = '<option value="">길이 전체</option>'; lenSel.disabled = true; lenSel.value = '';
        thickSel.innerHTML = '<option value="">두께 전체</option>'; thickSel.disabled = true; thickSel.value = '';
        peGridFilterLen = ''; peGridFilterThick = '';
        return;
    }
    lenSel.disabled = false; thickSel.disabled = false;
    const lens = new Set(), thicks = new Set();
    peMasterRows.filter(r => r.type === type).forEach(r => {
        const lk = peGridLenKey(type, r);
        if (lk) lens.add(lk);
        // 두께(T) 칼럼이 비어있어도 자재명/규격상세에서 찾아낸 두께를 쓴다(요청,
        // 2026-12-03) — 안 그러면 두께를 고르는 순간 그 칸이 빈 품목들이 전부 검색에서
        // 빠져버린다("선택을 하면 검색이 안되는" 버그의 원인).
        const eff = r.effThick || peEffectiveThick(r);
        if (eff) thicks.add(eff);
    });
    const lensArr = [...lens].sort((a, b) => parseFloat(a) - parseFloat(b));
    const thicksArr = [...thicks].sort();
    if (!lensArr.includes(peGridFilterLen)) peGridFilterLen = '';
    if (!thicksArr.includes(peGridFilterThick)) peGridFilterThick = '';
    lenSel.innerHTML = '<option value="">길이 전체</option>' + lensArr.map(l => `<option value="${l}">${l}</option>`).join('');
    thickSel.innerHTML = '<option value="">두께 전체</option>' + thicksArr.map(t => `<option value="${t}">${t}</option>`).join('');
    lenSel.value = peGridFilterLen;
    thickSel.value = peGridFilterThick;
}
function peGridFilterTypeChange() {
    peGridFilterType = document.getElementById('peGridFilterType').value;
    peRenderGridFilterOptions();
}
function peGridFilterLenChange() { peGridFilterLen = document.getElementById('peGridFilterLen').value; }
function peGridFilterThickChange() { peGridFilterThick = document.getElementById('peGridFilterThick').value; }
function peGridFilteredMasterRows() {
    let base = peMasterRows;
    if (peGridFilterType) base = base.filter(r => r.type === peGridFilterType);
    if (peGridFilterLen) base = base.filter(r => peGridLenKey(peGridFilterType, r) === peGridFilterLen);
    if (peGridFilterThick) base = base.filter(r => (r.effThick || peEffectiveThick(r)) === peGridFilterThick);
    return base;
}
function peGridSearchInput(id) {
    peGridActiveId = id;
    const tr = document.querySelector('#peGridBody .pe-grid-row[data-id="' + id + '"]');
    const input = tr.querySelector('.pe-sheet-name-input');
    const val = input.value.trim();
    if (!val && peGridSelections[id]) {
        peGridSelections[id] = null;
        peGridFillRow(id, null);
        peUpdateSum();
        peSaveDraft();
    }
    const rect = input.getBoundingClientRect();
    const dd = document.getElementById('peGridSharedDropdown');
    dd.style.left = Math.round(rect.left) + 'px';
    dd.style.top = Math.round(rect.bottom + 5) + 'px';
    dd.style.width = Math.round(Math.max(rect.width, 280)) + 'px';
    const q = val.toLowerCase();
    const base = peGridFilteredMasterRows();
    const filtered = q ? base.filter(r => (r.name + ' ' + r.spec + ' ' + r.code).toLowerCase().includes(q)) : base;
    dd.innerHTML = filtered.length ? filtered.slice(0, 60).map(r =>
        `<div class="pe-search-opt" onmousedown="peGridSelectName('${id}','${r.code.replace(/'/g, "\\'")}')"><span>${r.name} <span style="color:var(--pe-ink-sub);">${r.spec}</span></span><span style="font-family:'JetBrains Mono',monospace;color:var(--pe-ink-sub);">${r.code} · ${r.site || '-'}</span></div>`
    ).join('') : `<div class="pe-search-empty">일치하는 품목이 없습니다.<br>품목마스터에 먼저 등록하면 목록에 나옵니다.</div>`;
    dd.hidden = false;
}
function peGridCloseDropdown(id) {
    if (peGridActiveId !== id) return;
    document.getElementById('peGridSharedDropdown').hidden = true;
    peGridActiveId = null;
}
function peGridSelectName(id, code) {
    const r = peMasterRows.find(x => x.code === code);
    if (!r) return;
    const tr = document.querySelector('#peGridBody .pe-grid-row[data-id="' + id + '"]');
    tr.querySelector('.pe-sheet-name-input').value = r.name;
    peGridSelections[id] = r;
    peGridFillRow(id, r);
    document.getElementById('peGridSharedDropdown').hidden = true;
    peUpdateSum();
    peSaveDraft();
}
function peUpdateSum() {
    let totalQty = 0, filled = 0;
    document.querySelectorAll('#peGridBody .pe-grid-row').forEach(tr => {
        const id = tr.dataset.id;
        if (!peGridSelections[id]) return;
        filled++;
        totalQty += parseFloat(tr.querySelector('.pe-sheet-qty-input').value) || 0;
    });
    document.getElementById('peItemCount').textContent = filled + '개 품목';
    document.getElementById('peSumLabel').textContent = '합계 (품목 ' + filled + '종)';
    document.getElementById('peSumQty').textContent = totalQty.toLocaleString();
}
// 구글시트 "PE폼 발주서" 읽기 결과({date,user,due,wh,rows:[{code,name,site,qty,note}]})를
// 기존 로컬 임시저장(draft) 모양으로 바꾼다 — peInitOrderForm()의 복원 로직을 그대로
// 재사용하기 위함(요청, 2026-11-12: 크로스 수정).
function _peSheetFormToDraft(sf) {
    if (!sf) return null;
    const whPresets = ['충주 1공장', '충주 2공장'];
    const wh = (sf.wh || '').trim();
    const whSel = whPresets.includes(wh) ? wh : (wh ? '__custom__' : '충주 1공장');
    return {
        date: sf.date || '',
        user: sf.user || '',
        due: /^\d{4}-\d{2}-\d{2}$/.test(sf.due || '') ? sf.due : '', // "최단 시일 내" 같은 문구는 날짜칸에 못 넣으니 비워둠
        whSel: whSel,
        whCustom: whSel === '__custom__' ? wh : '',
        rows: (sf.rows || []).map(r => ({ code: r.code || '', name: r.name || '', site: r.site || '', qty: r.qty, note: r.note || '' }))
    };
}
function peInitOrderForm() {
    // 시트 쪽에 실제로 적힌 품목이 있으면 그걸 우선 보여준다(크로스 수정의 핵심) —
    // 없으면 예전처럼 이 브라우저의 로컬 임시저장분을 쓴다.
    const sheetDraft = _peSheetFormToDraft(peSheetForm);
    const draft = (sheetDraft && sheetDraft.rows.length) ? sheetDraft : peLoadDraft();
    document.getElementById('peOrdDate').value = (draft && draft.date) || new Date().toISOString().slice(0, 10);
    document.getElementById('peOrdUser').value = (draft && draft.user) || '';
    document.getElementById('peOrdDue').value = (draft && draft.due) || '';
    document.getElementById('peOrdWhSel').value = (draft && draft.whSel) || '충주 1공장';
    peOnWhChange();
    if (draft && draft.whSel === '__custom__') document.getElementById('peOrdWh').value = draft.whCustom || '';

    document.getElementById('peGridBody').innerHTML = '';
    peGridSeq = 0; peGridSelections = {};
    const draftRows = (draft && draft.rows) || [];
    draftRows.forEach(dr => {
        // 시트 쪽 발주서에서 읽어온 줄은 code가 비었을 수 있다(자재명+사업장 조합이
        // 품목마스터에 없어 수식이 못 찾은 경우) — 그럴 땐 이름+사업장으로 한 번 더
        // 찾아본다.
        const r = peMasterRows.find(x => x.code === dr.code) ||
                  (dr.name ? peMasterRows.find(x => x.name === dr.name && (!dr.site || x.site === dr.site)) : null);
        const id = peAddGridRow();
        const tr = document.querySelector('#peGridBody .pe-grid-row[data-id="' + id + '"]');
        tr.querySelector('.pe-sheet-qty-input').value = dr.qty || '';
        tr.querySelector('.pe-sheet-note-input').value = dr.note || '';
        if (r) {
            tr.querySelector('.pe-sheet-name-input').value = r.name;
            peGridSelections[id] = r;
            peGridFillRow(id, r);
        } else {
            // 품목마스터에서 코드가 사라졌어도(개명·삭제 등) 입력해둔 수량/비고까지 조용히
            // 날리지 않는다(요청 버그 수정, 2026-11-12: "자꾸 초기화 되어있는데") — 자재명
            // 선택만 다시 해달라고 표시해두고, 코드는 비고에 남겨 무슨 품목이었는지 알 수
            // 있게 한다.
            tr.querySelector('.pe-sheet-name-input').value = '';
            tr.querySelector('.pe-sheet-name-input').placeholder = '(' + (dr.name || ('코드 ' + dr.code)) + ') 자재명 다시 선택';
            peGridFillRow(id, null);
        }
    });
    while (document.querySelectorAll('#peGridBody .pe-grid-row').length < 15) peAddGridRow();
    peUpdateSum();
}
async function peRegisterOrder() {
    const items = [];
    document.querySelectorAll('#peGridBody .pe-grid-row').forEach(tr => {
        const id = tr.dataset.id;
        const sel = peGridSelections[id];
        if (!sel) return;
        items.push({
            code: sel.code, name: sel.name, spec: sel.spec, unit: sel.unit, type: sel.type, site: sel.site, color: sel.color,
            qty: tr.querySelector('.pe-sheet-qty-input').value.trim(), note: tr.querySelector('.pe-sheet-note-input').value.trim()
        });
    });
    if (!items.length) { peShowToast('품목을 1개 이상 입력해주세요'); return; }
    if (items.some(it => !it.qty || parseFloat(it.qty) <= 0)) { peShowToast('수량이 비어있거나 0인 품목이 있습니다'); return; }
    const btn = document.getElementById('peRegisterBtn');
    if (btn.disabled) return;
    const orig = btn.innerHTML;
    btn.disabled = true;
    btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i> 등록 중...';
    try {
        const meta = {
            ordDate: document.getElementById('peOrdDate').value,
            user: document.getElementById('peOrdUser').value.trim(),
            due: document.getElementById('peOrdDue').value,
            wh: peGetWhValue()
        };
        const body = {
            action: 'addOrder', date: meta.ordDate, user: meta.user, due: meta.due, wh: meta.wh,
            items: items.map(it => ({ code: it.code, qty: it.qty, note: it.note }))
        };
        const res = await fetch(peGasUrl(), { method: 'POST', body: JSON.stringify(body), signal: AbortSignal.timeout(20000) });
        const json = await res.json().catch(() => null);
        if (json && json.status === 'success') {
            peLastSavedOrder = { ordNo: json.ordNo, meta, items };
            document.getElementById('peSaveFormatOrdNo').textContent = '발주번호 ' + json.ordNo + ' · 품목 ' + items.length + '종';
            document.getElementById('peSaveFormatModal').style.display = 'flex';
            peClearDraft();
            // 서버가 addOrder 성공 시 "PE폼 발주서" 시트도 같이 비우므로, 먼저 최신
            // (비워진) 시트 내용을 받아온 뒤 폼을 다시 그려야 빈 상태가 정확히 반영된다.
            await peLoadAll();
            peInitOrderForm();
        } else {
            peShowToast('저장 실패: ' + (json && json.message || '알 수 없는 오류'));
        }
    } catch (e) {
        peShowToast('네트워크 오류로 저장 실패');
    } finally {
        btn.disabled = false;
        btn.innerHTML = orig;
    }
}
function peCloseSaveFormatModal() { document.getElementById('peSaveFormatModal').style.display = 'none'; peLastSavedOrder = null; }
async function peDownloadSaved(format) {
    if (!peLastSavedOrder) return;
    const btn = document.getElementById(format === 'pdf' ? 'peDownloadPdfBtn' : 'peDownloadXlsxBtn');
    const orig = btn.innerHTML; btn.disabled = true; btn.innerHTML = '<i class="fa-solid fa-spinner fa-spin"></i>';
    try {
        if (format === 'pdf') await peExportOrderPdf(peLastSavedOrder.ordNo, peLastSavedOrder.meta, peLastSavedOrder.items);
        else await peExportOrderXlsx(peLastSavedOrder.ordNo, peLastSavedOrder.meta, peLastSavedOrder.items);
    } finally { btn.disabled = false; btn.innerHTML = orig; }
}

// ── 발주서 저장 파일(PDF/Excel) — 실제 구글시트 발주서 양식 느낌으로 ──
function _peDueDisplay(meta) { return meta.due || '최단 시일내'; }
const PE_DOC_NAVY = '#1F3864', PE_DOC_LIGHT = '#DCE6F5';
async function peExportOrderPdf(ordNo, meta, items) {
    await new Promise(resolve => _pkgLoadPdfLibs(resolve));
    if (!window.jspdf || !window.html2canvas) { peShowToast('PDF 라이브러리를 불러오지 못했습니다'); return; }
    const host = document.createElement('div');
    host.style.cssText = 'position:fixed;left:-99999px;top:0;width:900px;background:#fff;padding:26px;font-family:"맑은 고딕",sans-serif;color:#1A2233;';
    const rows = items.map((it, i) => `<tr>
      <td style="padding:6px;border:1px solid #B7C4D9;text-align:center;">${i + 1}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;font-family:monospace;text-align:center;">${it.code}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;text-align:center;">${it.color || '-'}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;text-align:center;">${it.type || '-'}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;">${it.name}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;">${it.spec}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;text-align:center;">${it.qty}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;text-align:center;">${it.unit}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;text-align:center;">${it.site || '-'}</td>
      <td style="padding:6px;border:1px solid #B7C4D9;">${it.note || ''}</td>
    </tr>`).join('');
    const totalQty = items.reduce((s, it) => s + (parseFloat(it.qty) || 0), 0);
    const infoCell = (label, value) => `<td style="padding:7px 4px;border:1px solid #B7C4D9;background:${PE_DOC_NAVY};color:#fff;font-weight:700;font-size:10.5px;text-align:center;">${label}</td><td style="padding:7px 4px;border:1px solid #B7C4D9;background:${PE_DOC_LIGHT};font-weight:700;font-size:11.5px;text-align:center;">${value}</td>`;
    host.innerHTML = `
      <div style="font-size:21px;font-weight:800;margin-bottom:14px;">PE폼 발주서</div>
      <table style="width:100%;border-collapse:collapse;margin-bottom:16px;table-layout:fixed;">
        <tr>${infoCell('발주일자', meta.ordDate)}${infoCell('발주번호', ordNo)}${infoCell('발주자', meta.user || '-')}${infoCell('납품희망일', _peDueDisplay(meta))}${infoCell('반입창고', meta.wh || '-')}</tr>
      </table>
      <table style="width:100%;border-collapse:collapse;font-size:11px;">
        <thead><tr style="background:${PE_DOC_NAVY};color:#fff;">
          <th style="padding:7px 5px;border:1px solid #B7C4D9;">번호</th><th style="padding:7px 5px;border:1px solid #B7C4D9;">코드</th>
          <th style="padding:7px 5px;border:1px solid #B7C4D9;">색상</th><th style="padding:7px 5px;border:1px solid #B7C4D9;">유형</th>
          <th style="padding:7px 5px;border:1px solid #B7C4D9;">자재명</th><th style="padding:7px 5px;border:1px solid #B7C4D9;">규격상세</th>
          <th style="padding:7px 5px;border:1px solid #B7C4D9;">수량</th><th style="padding:7px 5px;border:1px solid #B7C4D9;">단위</th>
          <th style="padding:7px 5px;border:1px solid #B7C4D9;">사업장</th><th style="padding:7px 5px;border:1px solid #B7C4D9;">비고</th>
        </tr></thead>
        <tbody>${rows}</tbody>
        <tfoot><tr style="background:${PE_DOC_LIGHT};font-weight:800;"><td colspan="6" style="padding:7px 5px;border:1px solid #B7C4D9;text-align:right;">합계 (품목 ${items.length}종)</td><td style="padding:7px 5px;border:1px solid #B7C4D9;text-align:center;">${totalQty.toLocaleString()}</td><td colspan="3" style="padding:7px 5px;border:1px solid #B7C4D9;"></td></tr></tfoot>
      </table>`;
    document.body.appendChild(host);
    const canvas = await window.html2canvas(host, { scale: 2, backgroundColor: '#ffffff' });
    document.body.removeChild(host);
    const jsPDFCtor = window.jspdf.jsPDF;
    const pdf = new jsPDFCtor({ unit: 'mm', format: 'a4', orientation: 'landscape' });
    const pageWmm = 277, pageHmm = 190;
    const pxPerMm = canvas.width / pageWmm;
    const pageHpx = pageHmm * pxPerMm;
    let y = 0, first = true;
    while (y < canvas.height) {
        const sliceH = Math.min(pageHpx, canvas.height - y);
        const pc = document.createElement('canvas');
        pc.width = canvas.width; pc.height = sliceH;
        pc.getContext('2d').drawImage(canvas, 0, y, canvas.width, sliceH, 0, 0, canvas.width, sliceH);
        if (!first) pdf.addPage();
        first = false;
        pdf.addImage(pc.toDataURL('image/png'), 'PNG', 10, 10, pageWmm, sliceH / pxPerMm);
        y += sliceH;
    }
    pdf.save('PE폼 발주서_' + ordNo + '.pdf');
}
async function peExportOrderXlsx(ordNo, meta, items) {
    await new Promise(resolve => _pkgLoadExcelJsLib(resolve));
    if (!window.ExcelJS) { peShowToast('Excel 라이브러리를 불러오지 못했습니다'); return; }
    const NAVY = 'FF1F3864', LIGHT = 'FFDCE6F5', STRIPE = 'FFF6F9FD', WHITE = 'FFFFFFFF', INK = 'FF1A2233', BORDERC = 'FFB7C4D9';
    const thin = { style: 'thin', color: { argb: BORDERC } };
    const boxBorder = { top: thin, bottom: thin, left: thin, right: thin };
    const wb = new ExcelJS.Workbook();
    const ws = wb.addWorksheet('발주서', { views: [{ showGridLines: false }] });
    ws.columns = [{ width: 6 }, { width: 14 }, { width: 7 }, { width: 8 }, { width: 26 }, { width: 16 }, { width: 9 }, { width: 7 }, { width: 10 }, { width: 18 }];

    ws.mergeCells('A1:J1');
    const title = ws.getCell('A1');
    title.value = 'PE폼 발주서';
    title.font = { bold: true, size: 18, color: { argb: INK } };
    ws.getRow(1).height = 26;
    ws.getRow(2).height = 6;

    const infoLabels = ['발주일자', '발주번호', '발주자', '납품희망일', '반입창고'];
    const infoValues = [meta.ordDate, ordNo, meta.user || '-', _peDueDisplay(meta), meta.wh || '-'];
    const spans = [[1, 2], [3, 3], [4, 5], [6, 7], [8, 10]];
    infoLabels.forEach((lbl, i) => {
        const [c1, c2] = spans[i];
        ws.mergeCells(3, c1, 3, c2);
        ws.mergeCells(4, c1, 4, c2);
        const lc = ws.getCell(3, c1);
        lc.value = lbl; lc.font = { bold: true, size: 10, color: { argb: WHITE } };
        lc.alignment = { horizontal: 'center', vertical: 'middle' };
        lc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
        const vc = ws.getCell(4, c1);
        vc.value = infoValues[i]; vc.font = { bold: true, size: 11, color: { argb: INK } };
        vc.alignment = { horizontal: 'center', vertical: 'middle' };
        vc.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: LIGHT } };
        for (let c = c1; c <= c2; c++) { ws.getCell(3, c).border = boxBorder; ws.getCell(4, c).border = boxBorder; }
    });
    ws.getRow(3).height = 18; ws.getRow(4).height = 20; ws.getRow(5).height = 8;

    const headRowNum = 6;
    const headers = ['번호', '코드', '색상', '유형', '자재명', '규격상세', '수량', '단위', '사업장', '비고'];
    const headRow = ws.getRow(headRowNum);
    headers.forEach((h, i) => {
        const c = headRow.getCell(i + 1);
        c.value = h;
        c.font = { bold: true, size: 10.5, color: { argb: WHITE } };
        c.alignment = { horizontal: 'center', vertical: 'middle' };
        c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: NAVY } };
        c.border = boxBorder;
    });
    headRow.height = 20;

    items.forEach((it, i) => {
        const r = ws.getRow(headRowNum + 1 + i);
        const vals = [i + 1, it.code, it.color || '-', it.type || '-', it.name, it.spec, parseFloat(it.qty) || 0, it.unit || 'EA', it.site || '-', it.note || ''];
        vals.forEach((v, ci) => {
            const c = r.getCell(ci + 1);
            c.value = v;
            c.font = { size: 10.5, color: { argb: INK } };
            c.alignment = { horizontal: (ci === 4 || ci === 9) ? 'left' : 'center', vertical: 'middle' };
            c.border = boxBorder;
            if (i % 2 === 1) c.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: STRIPE } };
        });
        r.height = 18;
    });

    const totalRowNum = headRowNum + 1 + items.length;
    const totalQty = items.reduce((s, it) => s + (parseFloat(it.qty) || 0), 0);
    ws.mergeCells(totalRowNum, 1, totalRowNum, 6);
    const tlabel = ws.getCell(totalRowNum, 1);
    tlabel.value = '합계 (품목 ' + items.length + '종)';
    tlabel.font = { bold: true, size: 11, color: { argb: INK } };
    tlabel.alignment = { horizontal: 'right', vertical: 'middle' };
    const tval = ws.getCell(totalRowNum, 7);
    tval.value = totalQty;
    tval.font = { bold: true, size: 11, color: { argb: INK } };
    tval.alignment = { horizontal: 'center', vertical: 'middle' };
    for (let c = 1; c <= 10; c++) {
        const cell = ws.getCell(totalRowNum, c);
        cell.border = boxBorder;
        cell.fill = { type: 'pattern', pattern: 'solid', fgColor: { argb: LIGHT } };
    }
    ws.getRow(totalRowNum).height = 20;

    const buf = await wb.xlsx.writeBuffer();
    const blob = new Blob([buf], { type: 'application/octet-stream' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'PE폼 발주서_' + ordNo + '.xlsx';
    document.body.appendChild(a); a.click(); document.body.removeChild(a);
    URL.revokeObjectURL(url);
}
