// 海外購買（2026-12-24，取代想買清單）：商品的「海外購買」按鈕 → 選地區、款式、數量 → 海外購物車（overseas-v3.html）。
// 要在 shared.js 之前載入（buyBox 會來問這個商品有沒有賣海外）。
// 購物車只存在客人自己的瀏覽器（localStorage）；收件資料不存。
// ★ 付款還沒接：LIVE 是 false 的時候，正式網域上的「海外購買」照舊連到 Google 表單，不會出現假的結帳。接好 PayPal 再改 true。
(function () {
  'use strict';
  var LIVE = false;
  var FORM = 'https://forms.gle/o2wVLt5KcqxdsSKd6';
  var OFF = !LIVE && /^(www\.)?cankingstore\.com$/.test(location.hostname);

  // 有賣海外的商品＝海外訂購表單上的品項（2026-12-24 對過）。不在這裡的商品就沒有「海外購買」按鈕。
  // w＝重量（公克，海外訂單試算表；標「估」的是照頁數推的）、v＝裝箱體積（cm³，全部是暫估，要量過箱子再改）、o＝要選的款式、p＝網頁上沒寫價格的才要填
  var ITEMS = {
    anim1: { w: 135, v: 430 }, anim2: { w: 135, v: 430 },
    blind1: { w: 60, v: 350, o: ['單抽'] }, blind2: { w: 75, v: 350, o: ['單抽'] },
    album: { w: 225, v: 960 }, socks: { w: 55, v: 400 }, bag: { w: 158, v: 4320 }, charm: { w: 20, v: 60 },
    coaster: { w: 106, v: 200 }, omamori: { w: 13, v: 40 }, badge: { w: 11, v: 40 }, lightbox: { w: 18, v: 60 },
    mousepad: { w: 118, v: 500 }, doll: { w: 225, v: 2600 },
    stamp: { w: 35, v: 150, o: ['好會畫畫', '100分', '算你厲害', '你是天才', '神'] },
    stand: { w: 111, v: 400, o: ['春裝', '秋裝'] },
    movie: { w: 30, v: 170 }, label: { w: 5, v: 20 },
    vol6: { w: 257, v: 500, p: 440 },
    vol5: { w: 185, v: 380, p: 330 }, vol4: { w: 220, v: 450, p: 440 }, vol3: { w: 185, v: 400, p: 330 },   // 估
    vol2: { w: 165, v: 350, p: 330 }, fgo1: { w: 165, v: 350, p: 330 }                                       // 估
  };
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
    st.cart = (st.to && Array.isArray(d.cart) ? d.cart : []).filter(function (x) { return x && ITEMS[x.id] && x.q > 0 && x.p > 0; });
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
  // it：{ id, n, p, img }；cls＝按鈕樣式。沒賣海外的商品回傳空字串
  function btn(it, cls) {
    var i = ITEMS[it.id], p = (i && i.p) || it.p;
    if (!i || !p) return '';
    if (OFF) return '<a class="' + cls + '" href="' + FORM + '" target="_blank" rel="noopener">海外購買</a>';
    return '<button type="button" class="' + cls + ' ov-btn" data-ov="' + esc(JSON.stringify({ id: it.id, n: it.n, p: p, img: it.img || '' })) + '">海外購買</button>';
  }

  // ---------- 選地區、款式、數量 ----------
  var dlg, cur;
  function step(q) { return '<span class="ov-step"><button type="button" data-q="-1" aria-label="減少">−</button><output>' + q + '</output><button type="button" data-q="1" aria-label="增加">＋</button></span>'; }
  function openDlg(it) {
    var o = ITEMS[it.id].o || [];
    cur = { it: it, v: o[0] || '', q: 1 };
    dlg.innerHTML = '<button type="button" class="ov-x" aria-label="關閉">✕</button>' +
      '<div class="ov-hd">' + (it.img ? '<img src="' + esc(it.img) + '" alt="">' : '') + '<div><b>' + esc(it.n) + '</b>' + nt(it.p) + '</div></div>' +
      (st.to ? '' : '<label class="ov-f">寄到哪裡？<select class="ov-to"><option value="" disabled selected>請選擇</option>' + options() + '</select></label>') +
      (o.length > 1 ? '<div class="ov-f">款式<div class="ov-vars">' + o.map(function (x, k) { return '<button type="button" data-v="' + esc(x) + '" aria-pressed="' + (k === 0) + '">' + esc(x) + '</button>'; }).join('') + '</div></div>' : '') +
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
