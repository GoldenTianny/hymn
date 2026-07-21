// ============================================================
//  찬송가 앱 로직
// ============================================================
(function () {
  'use strict';

  var CFG = window.HYMN_CONFIG || {};
  var TOTAL = Math.max(1, parseInt(CFG.total, 10) || 1);
  var TITLES = CFG.titles || {};
  var USE_PLACEHOLDER = CFG.usePlaceholder !== false;

  // ---- 요소 참조 ----
  var $ = function (id) { return document.getElementById(id); };
  var appTitle = $('appTitle');
  var numInput = $('numInput');
  var pageInfo = $('pageInfo');
  var img = $('hymnImg');
  var pan = $('pan');
  var stage = $('stage');
  var viewer = $('viewer');
  var btnPrev = $('btnPrev');
  var btnNext = $('btnNext');
  var listOverlay = $('listOverlay');
  var thumbGrid = $('thumbGrid');
  var listSearch = $('listSearch');
  var toastEl = $('toast');
  var zoomLabel = $('btnZoomReset');

  document.title = CFG.title || '찬송가';
  if (appTitle) appTitle.textContent = CFG.title || '찬송가';
  if (numInput) numInput.max = TOTAL;

  // ---- 상태 ----
  var current = 1;
  var scale = 1;
  var tx = 0;
  var ty = 0;
  var MIN_SCALE = 1;
  var MAX_SCALE = 5;

  // ============================================================
  //  이미지 경로 & 플레이스홀더
  // ============================================================
  function pad3(n) { return String(n).padStart(3, '0'); }

  function imagePath(n) {
    var tpl = CFG.imagePath || 'images/{n}.jpg';
    return tpl.replace('{n3}', pad3(n)).replace('{n}', String(n));
  }

  function titleOf(n) { return TITLES[n] || ''; }

  // SVG 플레이스홀더(악보 느낌의 샘플 페이지)를 data URI 로 생성
  function placeholder(n) {
    var t = titleOf(n);
    var title = t
      ? '<text x="300" y="150" font-size="30" font-weight="700" text-anchor="middle" fill="#2b2f3a">' +
        escapeXml(t) + '</text>'
      : '';
    var lines = '';
    for (var i = 0; i < 6; i++) {
      var y = 230 + i * 78;
      // 오선
      for (var s = 0; s < 5; s++) {
        var ly = y + s * 9;
        lines += '<line x1="70" y1="' + ly + '" x2="530" y2="' + ly +
          '" stroke="#c9ced8" stroke-width="1.4"/>';
      }
      // 음표 흉내
      for (var k = 0; k < 5; k++) {
        var cx = 110 + k * 90 + (i % 2) * 20;
        var cy = y + 18 + (k % 3) * 6;
        lines += '<circle cx="' + cx + '" cy="' + cy + '" r="5.5" fill="#5b6472"/>' +
          '<line x1="' + (cx + 5) + '" y1="' + cy + '" x2="' + (cx + 5) +
          '" y2="' + (cy - 34) + '" stroke="#5b6472" stroke-width="1.6"/>';
      }
    }
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="600" height="800" viewBox="0 0 600 800">' +
      '<rect width="600" height="800" fill="#ffffff"/>' +
      '<rect x="16" y="16" width="568" height="768" fill="none" stroke="#e5e8ee" stroke-width="2" rx="10"/>' +
      '<text x="300" y="90" font-size="64" font-weight="800" text-anchor="middle" fill="#2b2f3a">' +
      n + '장</text>' +
      title +
      lines +
      '<text x="300" y="770" font-size="18" text-anchor="middle" fill="#9aa1af">' +
      '샘플 페이지 · images/ 폴더에 ' + escapeXml(imagePath(n).split('/').pop()) +
      ' 를 넣으면 교체됩니다</text>' +
      '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  function escapeXml(s) {
    return String(s).replace(/[<>&"']/g, function (c) {
      return { '<': '&lt;', '>': '&gt;', '&': '&amp;', '"': '&quot;', "'": '&apos;' }[c];
    });
  }

  // 가사 데이터가 있으면 가사 페이지(SVG)를, 없으면 악보 샘플을 반환
  function hasLyrics(n) {
    return !!(window.HYMN_LYRICS && window.HYMN_LYRICS[n]);
  }

  function fallbackPage(n) {
    return hasLyrics(n) ? lyricsPage(n) : placeholder(n);
  }

  function lyricsPage(n) {
    var d = window.HYMN_LYRICS[n];
    if (!d) return placeholder(n);
    var W = 600, padX = 54, y = 0, parts = [];
    function t(str, o) {
      o = o || {};
      var size = o.size || 22,
        w = o.weight || 400,
        fill = o.fill || '#333a47',
        anc = o.anchor || 'middle',
        x = o.x != null ? o.x : W / 2,
        it = o.italic ? ' font-style="italic"' : '';
      parts.push('<text x="' + x + '" y="' + y + '" font-size="' + size +
        '" font-weight="' + w + '" fill="' + fill + '" text-anchor="' + anc + '"' + it +
        ' font-family="Georgia,&apos;Times New Roman&apos;,serif">' + escapeXml(str) + '</text>');
    }
    y = 72; t(n + '장', { size: 28, weight: 700, fill: '#6a7180' });
    y += 50; t(d.title, { size: 34, weight: 800, fill: '#2b2f3a' });
    if (d.author) {
      y += 30;
      t(d.author + (d.year ? ' · ' + d.year : ''), { size: 15, fill: '#9aa1af' });
    }
    y += 14;
    parts.push('<line x1="' + (W / 2 - 40) + '" y1="' + y + '" x2="' + (W / 2 + 40) +
      '" y2="' + y + '" stroke="#d7dae2" stroke-width="2"/>');
    (d.stanzas || []).forEach(function (st, i) {
      y += 46;
      t(String(i + 1) + '.', { x: padX, anchor: 'start', size: 20, weight: 700, fill: '#c2c8d2' });
      st.forEach(function (ln, j) {
        if (j > 0) y += 32;
        t(ln, { size: 22, fill: '#333a47' });
      });
      if (d.refrain && i === 0) {
        y += 40; t('후렴', { size: 15, weight: 700, fill: '#6aa0ff' });
        d.refrain.forEach(function (ln) {
          y += 32; t(ln, { size: 22, italic: true, fill: '#4a5262' });
        });
      }
    });
    y += 52; t('퍼블릭 도메인 원문 가사 · 데모', { size: 14, fill: '#aab0bd' });
    var H = y + 44;
    var svg =
      '<svg xmlns="http://www.w3.org/2000/svg" width="' + W + '" height="' + H +
      '" viewBox="0 0 ' + W + ' ' + H + '">' +
      '<rect width="' + W + '" height="' + H + '" fill="#ffffff"/>' +
      '<rect x="14" y="14" width="' + (W - 28) + '" height="' + (H - 28) +
      '" fill="none" stroke="#e5e8ee" stroke-width="2" rx="10"/>' +
      parts.join('') + '</svg>';
    return 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svg);
  }

  // img 요소에 실제 이미지를 시도하고, 실패하면 플레이스홀더로 대체
  function loadInto(imageEl, n, onFail) {
    imageEl.onerror = function () {
      imageEl.onerror = null;
      if (USE_PLACEHOLDER || hasLyrics(n)) imageEl.src = fallbackPage(n);
      if (onFail) onFail();
    };
    imageEl.src = imagePath(n);
  }

  // ============================================================
  //  페이지 이동
  // ============================================================
  function clampNum(n) {
    n = parseInt(n, 10);
    if (isNaN(n)) return current;
    if (n < 1) return 1;
    if (n > TOTAL) return TOTAL;
    return n;
  }

  function goTo(n, opts) {
    n = clampNum(n);
    current = n;
    resetZoom(true);
    var t = titleOf(n);
    img.alt = t ? (n + '장 ' + t) : (n + '장');
    loadInto(img, n);
    pageInfo.textContent = n + ' / ' + TOTAL + (t ? '  ·  ' + t : '');
    if (numInput && document.activeElement !== numInput) numInput.value = n;
    btnPrev.disabled = n <= 1;
    btnNext.disabled = n >= TOTAL;
    markCurrentThumb();
    if (!opts || !opts.silent) location.hash = '#' + n;
  }

  function next() { if (current < TOTAL) goTo(current + 1); }
  function prev() { if (current > 1) goTo(current - 1); }

  // ============================================================
  //  확대 / 축소 / 이동
  // ============================================================
  function applyTransform() {
    pan.style.transform = 'translate(' + tx + 'px,' + ty + 'px) scale(' + scale + ')';
    zoomLabel.textContent = Math.round(scale * 100) + '%';
  }

  function resetZoom(noApplyLabel) {
    scale = 1; tx = 0; ty = 0;
    applyTransform();
    if (noApplyLabel) zoomLabel.textContent = '100%';
  }

  // (clientX, clientY) 지점을 기준으로 newScale 로 확대
  function zoomAt(clientX, clientY, newScale) {
    newScale = Math.min(MAX_SCALE, Math.max(MIN_SCALE, newScale));
    var rect = stage.getBoundingClientRect();
    var cx = rect.left + rect.width / 2;
    var cy = rect.top + rect.height / 2;
    var sx = clientX - cx;
    var sy = clientY - cy;
    // 현재 콘텐츠 좌표(중심 기준)
    var vx = (sx - tx) / scale;
    var vy = (sy - ty) / scale;
    scale = newScale;
    tx = sx - vx * scale;
    ty = sy - vy * scale;
    if (scale === 1) { tx = 0; ty = 0; }
    constrainPan();
    applyTransform();
  }

  function zoomByCenter(factor) {
    var rect = stage.getBoundingClientRect();
    zoomAt(rect.left + rect.width / 2, rect.top + rect.height / 2, scale * factor);
  }

  // 확대 시 이미지가 화면 밖으로 과하게 빠지지 않도록 제한
  function constrainPan() {
    if (scale <= 1) { tx = 0; ty = 0; return; }
    var rect = stage.getBoundingClientRect();
    var maxX = (rect.width * (scale - 1)) / 2 + rect.width * 0.15;
    var maxY = (rect.height * (scale - 1)) / 2 + rect.height * 0.15;
    tx = Math.max(-maxX, Math.min(maxX, tx));
    ty = Math.max(-maxY, Math.min(maxY, ty));
  }

  // ============================================================
  //  포인터 제스처 (드래그 이동 / 스와이프 넘김 / 핀치 줌)
  // ============================================================
  var pointers = new Map();
  var startTx = 0, startTy = 0;
  var startX = 0, startY = 0;
  var moved = false;
  var pinchStartDist = 0;
  var pinchStartScale = 1;

  function dist(a, b) {
    return Math.hypot(a.x - b.x, a.y - b.y);
  }
  function midpoint(a, b) {
    return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 };
  }

  stage.addEventListener('pointerdown', function (e) {
    stage.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (pointers.size === 1) {
      startX = e.clientX; startY = e.clientY;
      startTx = tx; startTy = ty;
      moved = false;
    } else if (pointers.size === 2) {
      var pts = Array.from(pointers.values());
      pinchStartDist = dist(pts[0], pts[1]);
      pinchStartScale = scale;
    }
  });

  stage.addEventListener('pointermove', function (e) {
    if (!pointers.has(e.pointerId)) return;
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    var pts = Array.from(pointers.values());

    if (pts.length === 2) {
      // 핀치 줌
      var d = dist(pts[0], pts[1]);
      if (pinchStartDist > 0) {
        var mid = midpoint(pts[0], pts[1]);
        zoomAt(mid.x, mid.y, pinchStartScale * (d / pinchStartDist));
      }
      moved = true;
      return;
    }

    var dx = e.clientX - startX;
    var dy = e.clientY - startY;
    if (Math.abs(dx) > 6 || Math.abs(dy) > 6) moved = true;

    if (scale > 1) {
      // 확대 상태 -> 이동(팬)
      tx = startTx + dx;
      ty = startTy + dy;
      constrainPan();
      applyTransform();
    }
  });

  function endPointer(e) {
    if (!pointers.has(e.pointerId)) return;
    var wasSingle = pointers.size === 1;
    var upX = e.clientX, upY = e.clientY;
    pointers.delete(e.pointerId);

    if (wasSingle && scale <= 1 && moved) {
      // 스와이프로 페이지 넘김
      var dx = upX - startX;
      var dy = upY - startY;
      if (Math.abs(dx) > 55 && Math.abs(dx) > Math.abs(dy) * 1.3) {
        if (dx < 0) next(); else prev();
      }
    }
    if (pointers.size < 2) { pinchStartDist = 0; }
  }
  stage.addEventListener('pointerup', endPointer);
  stage.addEventListener('pointercancel', endPointer);

  // 더블클릭/더블탭 -> 확대 토글
  stage.addEventListener('dblclick', function (e) {
    e.preventDefault();
    if (scale > 1) resetZoom();
    else zoomAt(e.clientX, e.clientY, 2.4);
  });

  // 휠로 줌 (Ctrl 여부 무관, 뷰어 위에서)
  stage.addEventListener('wheel', function (e) {
    e.preventDefault();
    var factor = e.deltaY < 0 ? 1.12 : 1 / 1.12;
    zoomAt(e.clientX, e.clientY, scale * factor);
  }, { passive: false });

  // ============================================================
  //  목록 / 썸네일
  // ============================================================
  var thumbBuilt = false;

  function buildThumbs() {
    if (thumbBuilt) return;
    thumbBuilt = true;
    var frag = document.createDocumentFragment();
    for (var n = 1; n <= TOTAL; n++) {
      frag.appendChild(makeThumb(n));
    }
    thumbGrid.appendChild(frag);
  }

  function makeThumb(n) {
    var t = titleOf(n);
    var el = document.createElement('div');
    el.className = 'thumb';
    el.dataset.n = n;
    el.dataset.t = t;
    el.setAttribute('role', 'option');
    el.tabIndex = 0;

    var im = document.createElement('img');
    im.className = 'thumb-img';
    im.loading = 'lazy';
    im.alt = n + '장';
    loadInto(im, n);

    var cap = document.createElement('div');
    cap.className = 'thumb-cap';
    var b = document.createElement('b');
    b.textContent = n + '장';
    cap.appendChild(b);
    if (t) {
      var ts = document.createElement('span');
      ts.className = 't';
      ts.textContent = t;
      cap.appendChild(ts);
    }

    el.appendChild(im);
    el.appendChild(cap);
    el.addEventListener('click', function () { goTo(n); closeList(); });
    el.addEventListener('keydown', function (ev) {
      if (ev.key === 'Enter' || ev.key === ' ') { ev.preventDefault(); goTo(n); closeList(); }
    });
    return el;
  }

  function markCurrentThumb() {
    if (!thumbBuilt) return;
    var prevCur = thumbGrid.querySelector('.thumb.current');
    if (prevCur) prevCur.classList.remove('current');
    var cur = thumbGrid.querySelector('.thumb[data-n="' + current + '"]');
    if (cur) cur.classList.add('current');
  }

  function filterThumbs(q) {
    q = (q || '').trim().toLowerCase();
    var items = thumbGrid.children;
    for (var i = 0; i < items.length; i++) {
      var el = items[i];
      var n = el.dataset.n;
      var t = (el.dataset.t || '').toLowerCase();
      var show = !q || n.indexOf(q) === 0 || n === q || t.indexOf(q) !== -1;
      el.style.display = show ? '' : 'none';
    }
  }

  function openList() {
    buildThumbs();
    markCurrentThumb();
    listOverlay.hidden = false;
    listSearch.value = '';
    filterThumbs('');
    var cur = thumbGrid.querySelector('.thumb.current');
    if (cur) cur.scrollIntoView({ block: 'center' });
    setTimeout(function () { listSearch.focus(); }, 30);
  }
  function closeList() { listOverlay.hidden = true; }

  // ============================================================
  //  토스트
  // ============================================================
  var toastTimer;
  function toast(msg) {
    toastEl.textContent = msg;
    toastEl.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { toastEl.hidden = true; }, 1600);
  }

  // ============================================================
  //  이벤트 연결
  // ============================================================
  function submitNumber() {
    var n = clampNum(numInput.value);
    if (String(numInput.value).trim() === '') return;
    goTo(n);
    toast(n + '장');
    numInput.blur();
  }

  $('btnGo').addEventListener('click', submitNumber);
  numInput.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') submitNumber();
  });

  $('btnPrev').addEventListener('click', prev);
  $('btnNext').addEventListener('click', next);
  $('btnZoomIn').addEventListener('click', function () { zoomByCenter(1.25); });
  $('btnZoomOut').addEventListener('click', function () { zoomByCenter(1 / 1.25); });
  $('btnZoomReset').addEventListener('click', function () { resetZoom(); });

  $('btnList').addEventListener('click', openList);
  $('btnCloseList').addEventListener('click', closeList);
  listSearch.addEventListener('input', function () { filterThumbs(listSearch.value); });
  listSearch.addEventListener('keydown', function (e) {
    if (e.key === 'Enter') {
      var q = listSearch.value.trim();
      if (/^\d+$/.test(q)) { goTo(parseInt(q, 10)); closeList(); }
    } else if (e.key === 'Escape') { closeList(); }
  });

  // 키보드 단축키
  document.addEventListener('keydown', function (e) {
    if (!listOverlay.hidden) return;
    var tag = (e.target.tagName || '').toLowerCase();
    if (tag === 'input' || tag === 'textarea') return;
    switch (e.key) {
      case 'ArrowLeft': prev(); break;
      case 'ArrowRight': next(); break;
      case '+': case '=': zoomByCenter(1.25); break;
      case '-': case '_': zoomByCenter(1 / 1.25); break;
      case '0': resetZoom(); break;
      case 'l': case 'L': openList(); break;
      case 'Escape': resetZoom(); break;
    }
  });

  // 해시(#번호)로 초기 페이지 결정 + 뒤로가기 지원
  window.addEventListener('hashchange', function () {
    var n = parseInt(location.hash.replace('#', ''), 10);
    if (!isNaN(n) && n !== current) goTo(n, { silent: true });
  });

  window.addEventListener('resize', function () { constrainPan(); applyTransform(); });

  // ---- 시작 ----
  var startN = parseInt(location.hash.replace('#', ''), 10);
  goTo(!isNaN(startN) ? startN : 1, { silent: true });

  // 서비스워커(오프라인) 등록 — 있으면 사용
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function () {
      navigator.serviceWorker.register('sw.js').catch(function () {});
    });
  }
})();
