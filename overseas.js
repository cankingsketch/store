// 海外購買（2026-12-24，取代想買清單）：商品的「海外購買」按鈕 → 選地區、款式、數量 → 海外購物車（overseas-v3.html）。
// 要在 shared.js 之前載入（buyBox 會來問這個商品有沒有賣海外）。
// 購物車只存在客人自己的瀏覽器（localStorage）；收件資料不存。
// ★ 付款還沒接：LIVE 是 false 的時候，正式網域上的「海外購買」照舊連到 Google 表單，不會出現假的結帳。接好 PayPal 再改 true。
(function () {
  'use strict';
  var LIVE = false;
  var FORM = 'https://forms.gle/o2wVLt5KcqxdsSKd6';
  var OFF = !LIVE && /^(www\.)?cankingstore\.com$/.test(location.hostname);

  // 有賣海外的商品（2026-12-24 他要全部放上）。沒放的：絕版品；小燈箱（郵局禁寄磁鐵與鋰電池，問過 0800-700-365 可以寄再加回 lightbox: { w: 18, v: 60, k: 'G027' }）
  // w＝重量（公克；「估」的等助手量完再換）、v＝裝箱體積（cm³，全部是暫估）、k＝庫存編號、o＝要選的款式 [名稱, 庫存編號]、
  // p＝網頁上沒寫價格的才要填、n＝不在海外訂購表單上（付款沒接好以前，正式網域不放按鈕）、f＝有自己的表單
  var ITEMS = {
    anim1: { w: 135, v: 430, k: 'G001' }, anim2: { w: 135, v: 430, k: 'G002' },
    blind1: { w: 60, v: 350, o: [['單抽', 'G003']] }, blind2: { w: 75, v: 350, o: [['單抽', 'G004']] },
    album: { w: 225, v: 960, k: 'G024' }, socks: { w: 55, v: 400, k: 'G020' }, bag: { w: 158, v: 4320, k: 'G025' }, charm: { w: 20, v: 60, k: 'G006' },
    coaster: { w: 106, v: 200, k: 'G028' }, omamori: { w: 13, v: 40, k: 'G030' }, badge: { w: 11, v: 40, k: 'G029' },
    mousepad: { w: 118, v: 500, k: 'G026' }, doll: { w: 225, v: 2600, k: 'G010' },
    stamp: { w: 35, v: 150, o: [['好會畫畫', 'G007'], ['100分', 'G008'], ['算你厲害', 'G032'], ['你是天才', 'G033'], ['神', 'G031']] },
    stand: { w: 111, v: 400, o: [['春裝', 'G012'], ['夏裝', 'G013'], ['秋裝', 'G014'], ['冬裝', 'G015']] },
    movie: { w: 30, v: 170, k: 'G023' }, label: { w: 5, v: 20, k: 'G021' },
    vol6: { w: 257, v: 500, p: 440, k: 'B6' },
    vol5: { w: 185, v: 380, p: 330, k: 'B5' }, vol4: { w: 220, v: 450, p: 440, k: 'B4' }, vol3: { w: 185, v: 400, p: 330, k: 'B3' },   // 估
    vol2: { w: 165, v: 350, p: 330, k: 'B2' }, fgo1: { w: 165, v: 350, p: 330, k: 'B1' },                                          // 估
    // 以下 2026-12-24 新加，重量全部是估的
    memo: { w: 40, v: 60, k: 'G009', n: 1 }, couplet: { w: 30, v: 120, k: 'G018', n: 1 }, doufang: { w: 25, v: 60, k: 'G017', n: 1 },
    faces: { w: 8, v: 20, k: 'SL01', n: 1 }, walk: { w: 8, v: 20, k: 'SL02', n: 1 },
    sticker: { w: 4, v: 10, n: 1, o: [['最喜歡工作', 'SS11'], ['請你吃雞腿', 'SS10'], ['飯糰', 'SS05'], ['早餐', 'SS06'], ['不會畫畫', 'SS09'], ['好會畫畫', 'SS07'], ['破防了', 'SS01'], ['拉麵是健康食品', 'SS04'], ['被迫工作中', 'SS02'], ['今天不加班', 'SS03'], ['明天再減肥', 'SS08']] },
    post: { w: 5, v: 8, n: 1, o: [['手繪女僕', 'P001'], ['手繪二姊', 'P002'], ['封面女僕', 'P003'], ['睡覺罐妹', 'P004'], ['吃冰棒', 'P005'], ['吃西瓜', 'P006'], ['大姊吃拉麵', 'P007'], ['大哥吃拉麵', 'P008'], ['南瓜', 'P009'], ['水手服', 'P010'], ['動畫機', 'P011'], ['情人節', 'P012'], ['捧花', 'P013'], ['馬尾女孩', 'P014'], ['橘子蘇打', 'P015'], ['龍年', 'P016'], ['盔甲', 'P017'], ['騎機車', 'P018'], ['黃花', 'P019'], ['黑絲OL', 'P020'], ['小魔女', 'P021'], ['月餅罐罐', 'P022'], ['白花罐罐', 'P023'], ['街頭風罐罐', 'P024'], ['泳裝罐罐', 'P025'], ['草莓吐司', 'P026'], ['大姊沙發', 'P027'], ['封面泳裝', 'P028'], ['帝雉', 'P029'], ['破防拉麵', 'P031']] },
    fan: { w: 5, v: 8, n: 1, o: [['小霞|寶可夢', 'A6'], ['莉佳|寶可夢', 'A7'], ['娜姿|寶可夢', 'A8'], ['戀雪|鬼滅之刃', 'A9'], ['林克|薩爾達傳說', 'A10'], ['露西|電馭叛客', 'A11'], ['D.VA|鬥陣特工', 'A12']] },
    fgoset: { w: 28, v: 40, k: 'A1+A2+A3+A4+A5', n: 1 },
    'tee-nowork': tee('T01'), 'tee-noot': tee('T02'), 'tee-ramen': tee('T03'), 'tee-pofang': tee('T04')
  };
  function tee(k) { return { w: 230, v: 1500, f: 'https://forms.gle/zkzFUKQJnLB1xqSWA', o: ['S', 'M', 'L', 'XL', '2XL'].map(function (s, i) { return [s, k + '-' + (i + 1)]; }) }; }
  // 沒貨的庫存編號（倉庫＋現場都沒有）：overseas_stock.py 從庫存總表抓來改這一行，不要手改
  var OUT = ['G032', 'T02-5', 'T03-1', 'T04-1', 'T04-2', 'T04-5'];
  function gone(k) { return k.split('+').some(function (c) { return OUT.indexOf(c) >= 0; }); }
  // 這個商品（v＝某一款）是不是補貨中；有款式的要全部都沒貨才算
  function out(id, v) {
    var i = ITEMS[id];
    if (!i.o) return gone(i.k);
    return i.o.filter(function (x) { return !v || x[0] === v; }).every(function (x) { return gone(x[1]); });
  }
  // 地區：[名稱, 首 0.5kg, 每續 0.5kg, 電話國碼]；沒寫運費的是順豐到付。郵局航空包裹費率（2026-12 對過官網）
  var TO = {
    HK: ['香港', 0, 0, '+852'], MO: ['澳門', 0, 0, '+853'], CN: ['中國', 0, 0, '+86'],
    MY: ['馬來西亞', 170, 55, '+60'], SG: ['新加坡', 220, 55, '+65'], US: ['美國', 500, 105, '+1'], JP: ['日本', 425, 55, '+81'],
    KR: ['韓國', 220, 40, '+82'], CA: ['加拿大', 230, 155, '+1'], AU: ['澳洲', 310, 105, '+61'], NZ: ['紐西蘭', 340, 100, '+64'],
    TH: ['泰國', 240, 55, '+66'], VN: ['越南', 360, 100, '+84']
  };
  var MAX = 20;       // 同一款最多幾個

  function esc(s) { return String(s).replace(/[&<>"]/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]; }); }
  function nt(n) { return 'NT$' + n.toLocaleString('en-US'); }

  // ---------- 購物車 ----------
  // 一樣東西：id＝商品、v＝款式、n＝名稱、p＝單價、img、q＝數量
  var KEY = 'ck-overseas', st = { to: '', cart: [] };
  function load() {
    var d = null;
    try { d = JSON.parse(localStorage.getItem(KEY)); } catch (e) {}
    d = d || {};
    st.to = TO[d.to] ? d.to : '';
    st.cart = (st.to && Array.isArray(d.cart) ? d.cart : []).filter(function (x) { return x && ITEMS[x.id] && x.q > 0 && x.p > 0 && !out(x.id, x.v); });
  }
  function save() { try { localStorage.setItem(KEY, JSON.stringify(st)); } catch (e) {} paint(); }
  function sf() { return !!st.to && !TO[st.to][1]; }
  // 運費：實重（商品＋箱子）和材積重（體積／6000）取大的，每 0.5kg 一級
  function calc() {
    var sum = 0, w = 0, v = 0, n = 0;
    st.cart.forEach(function (x) { var i = ITEMS[x.id]; sum += x.p * x.q; w += i.w * x.q; v += i.v * x.q; n += x.q; });
    v *= 1.22; w += v > 4000 ? 150 : 100;
    var steps = Math.max(1, Math.ceil(Math.max(w, v / 6) / 500)), t = TO[st.to];
    var fee = n && t && t[1] ? t[1] + (steps - 1) * t[2] : 0;
    return { sum: sum, n: n, fee: fee, total: sum + fee };
  }
  function put(it, v, q) {
    var x = st.cart.filter(function (c) { return c.id === it.id && c.v === v; })[0];
    if (x) { x.q = Math.min(MAX, x.q + q); x.p = it.p; x.n = it.n; x.img = it.img; }
    else st.cart.push({ id: it.id, v: v, n: it.n, p: it.p, img: it.img, q: q });
    save();
  }
  function options() { return Object.keys(TO).map(function (k) { return '<option value="' + k + '"' + (k === st.to ? ' selected' : '') + '>' + TO[k][0] + '</option>'; }).join(''); }

  // ---------- 商品的「海外購買」按鈕 ----------
  // it：{ id, n, p, img, v＝已經選好的款式 }；cls＝按鈕樣式。沒賣海外的商品回傳空字串
  function btn(it, cls) {
    var i = ITEMS[it.id], p = (i && i.p) || it.p;
    if (!i || !p) return '';
    if (OFF) return i.n ? '' : '<a class="' + cls + '" href="' + (i.f || FORM) + '" target="_blank" rel="noopener">' + (i.f ? '海外預購' : '海外購買') + '</a>';
    if (out(it.id, it.v)) return '<button type="button" class="' + cls + ' ov-btn ov-out" disabled>海外購買　補貨中</button>';
    return '<button type="button" class="' + cls + ' ov-btn" data-ov="' + esc(JSON.stringify({ id: it.id, n: it.n, p: p, img: it.img || '', v: it.v || '' })) + '">海外購買</button>';
  }

  // ---------- 選地區、款式、數量 ----------
  var dlg, cur;
  function step(q) { return '<span class="ov-step"><button type="button" data-q="-1" aria-label="減少">−</button><output>' + q + '</output><button type="button" data-q="1" aria-label="增加">＋</button></span>'; }
  function openDlg(it) {
    var o = it.v ? [] : ITEMS[it.id].o || [], ok = o.filter(function (x) { return !gone(x[1]); });
    cur = { it: it, v: it.v || (ok.length ? ok[0][0] : ''), q: 1 };
    dlg.innerHTML = '<button type="button" class="ov-x" aria-label="關閉">✕</button>' +
      '<div class="ov-hd">' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : '') + '<div><b>' + esc(it.n) + (it.v ? '　' + esc(it.v) : '') + '</b>' + nt(it.p) + '</div></div>' +
      (st.to ? '' : '<label class="ov-f">寄到哪裡？<select class="ov-to"><option value="" disabled selected>請選擇</option>' + options() + '</select></label>') +
      (o.length > 8 ? '<label class="ov-f">款式<select class="ov-v">' + o.map(function (x) { return '<option value="' + esc(x[0]) + '"' + (gone(x[1]) ? ' disabled' : x[0] === cur.v ? ' selected' : '') + '>' + esc(x[0]) + (gone(x[1]) ? '（補貨中）' : '') + '</option>'; }).join('') + '</select></label>'
        : o.length > 1 ? '<div class="ov-f">款式<div class="ov-vars">' + o.map(function (x) { return '<button type="button" data-v="' + esc(x[0]) + '" aria-pressed="' + (x[0] === cur.v) + '"' + (gone(x[1]) ? ' disabled' : '') + '>' + esc(x[0]) + (gone(x[1]) ? '<small>補貨中</small>' : '') + '</button>'; }).join('') + '</div></div>' : '') +
      '<div class="ov-row ov-f"><span>數量</span>' + step(1) + '</div>' +
      '<button type="button" class="ov-go"' + (st.to ? '' : ' disabled') + '>加入海外購物車</button>';
    dlg.showModal();
  }
  function dlgClick(e) {
    var t = e.target.closest('button');
    if (e.target === dlg && window.CK_bgClick && window.CK_bgClick(dlg, e)) return dlg.close();
    if (!t) return;
    if (t.classList.contains('ov-x')) return dlg.close();
    if (t.hasAttribute('data-v')) {
      cur.v = t.getAttribute('data-v');
      Array.prototype.forEach.call(dlg.querySelectorAll('[data-v]'), function (b) { b.setAttribute('aria-pressed', b === t); });
    } else if (t.hasAttribute('data-q')) {
      cur.q = Math.max(1, Math.min(MAX, cur.q + +t.getAttribute('data-q')));
      dlg.querySelector('output').textContent = cur.q;
    } else if (t.classList.contains('ov-go')) { put(cur.it, cur.v, cur.q); dlg.close(); }
  }

  // ---------- 畫面下方的購物車列 ----------
  var bar, listeners = [];
  function paint() {
    var c = calc();
    if (bar) {
      bar.hidden = !c.n;
      document.documentElement.classList.toggle('ov-has', !!c.n);
      if (c.n) bar.innerHTML = '<div><b>' + nt(c.total) + '</b><small>' + TO[st.to][0] + '　' + (sf() ? '運費 順豐到付' : '含運費 ' + nt(c.fee)) + '</small></div>' +
        '<a class="ov-go" href="overseas.html">海外購物車　' + c.n + '</a>';
    }
    listeners.forEach(function (f) { f(); });
  }

  function init() {
    if (OFF) return;
    load();
    dlg = document.createElement('dialog'); dlg.className = 'ov-dlg'; dlg.setAttribute('aria-label', '海外購買');
    document.body.appendChild(dlg);
    dlg.addEventListener('click', dlgClick);
    dlg.addEventListener('change', function (e) {
      if (e.target.classList.contains('ov-v')) cur.v = e.target.value;
      if (!e.target.classList.contains('ov-to')) return;
      st.to = e.target.value; save(); dlg.querySelector('.ov-go').disabled = false;
    });
    dlg.addEventListener('keydown', function (e) { e.stopPropagation(); });     // 後面的商品燈箱也在聽 Esc、左右鍵
    if (!document.querySelector('[data-ov-page]')) {                             // 購物車頁自己有下方那列
      bar = document.createElement('div'); bar.className = 'ov-bar'; bar.hidden = true;
      document.body.appendChild(bar);
    }
    document.addEventListener('click', function (e) {
      var b = e.target.closest && e.target.closest('.ov-btn'); if (!b) return;
      openDlg(JSON.parse(b.getAttribute('data-ov')));
    });
    window.addEventListener('storage', function (e) { if (e.key === KEY) { load(); paint(); } });
    window.addEventListener('pageshow', function (e) { if (e.persisted) { load(); paint(); } });   // 按上一頁回來
    paint();
  }
  window.CK_OV = { LIVE: LIVE, OFF: OFF, FORM: FORM, TO: TO, MAX: MAX, st: st, btn: btn, calc: calc, save: save, sf: sf, options: options, nt: nt, esc: esc,
    onChange: function (f) { listeners.push(f); } };
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init); else init();
})();
