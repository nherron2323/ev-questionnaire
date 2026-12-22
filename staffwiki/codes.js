/* Staff Wiki error code lookup. Data: window.EA_CODES from codes-generator.js or codes-hvac.js.
   Pick a brand, type the code (or words from the message), tap a result to start the matching test. */
(function(){
  var D = window.EA_CODES; if(!D) return;
  var esc = function(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var norm = function(s){ return String(s).toUpperCase().replace(/[^A-Z0-9]/g, ''); };

  // full detail for a code row (codes-detail-*.js)
  function detailFor(r){
    var L = window.EA_CODEDETAIL; if(!L) return null;
    var cs = String(r[2]).split(/\s*[\/,\u2013]\s*/).map(norm).filter(Boolean), whole = norm(r[2]);
    for(var i = 0; i < L.length; i++){
      var d = L[i]; if(d[0] !== r[0]) continue;
      if(d[1] && String(r[1]).indexOf(d[1]) < 0) continue;
      var dc = norm(d[2]);
      if(!dc){ if(!whole && norm(d[4] || '') === norm(r[3])) return d[3]; continue; }
      if(cs.indexOf(dc) > -1 || (whole.indexOf(dc) === 0 && !/\d/.test(whole.charAt(dc.length)))) return d[3];
    }
    return null;
  }
  function detailHtml(d, open){
    if(!d) return '';
    var h = '<details class="cdet"' + (open ? ' open' : '') + '><summary>Full details: causes, readings, parts</summary>';
    if(d.c && d.c.length) h += '<h4>Most likely causes, in order</h4><ol>' + d.c.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>';
    if(d.m && d.m.length) h += '<h4>What to measure</h4><ul class="cmeas">' + d.m.map(function(x){ return '<li><b>' + esc(x[0]) + '</b><span>' + esc(x[1]) + '</span><em>Expect: ' + esc(x[2]) + '</em></li>'; }).join('') + '</ul>';
    if(d.p && d.p.length) h += '<h4>Parts that usually fix it</h4><p>' + d.p.map(esc).join(' \u00b7 ') + '</p>';
    if(d.n) h += '<p class="cnote">' + esc(d.n) + '</p>';
    return h + '</details>';
  }
  window.EA_codeDetail = {find: detailFor, html: detailHtml};
  var brands = []; D.rows.forEach(function(r){ if(brands.indexOf(r[0]) < 0) brands.push(r[0]); });

  document.addEventListener('DOMContentLoaded', function(){
    var card = document.querySelector('main .card'), us = card.querySelector('.tg-unitsec'), anchor = us ? us.nextSibling : card.querySelector('.symptoms');
    var box = document.createElement('section'); box.className = 'codes';
    box.innerHTML = '<h2>' + (us ? '2. ' : '') + 'Error code lookup</h2><p class="cunit" hidden></p><p class="hint">Pick the brand and type the code from the display, remote or app. You can also type words from the message.</p>' +
      '<div class="cgrid"><select id="cBrand" aria-label="Brand"><option value="">All brands</option>' + brands.map(function(b){ return '<option>' + esc(b) + '</option>'; }).join('') + '</select>' +
      '<input id="cCode" type="search" placeholder="Code, e.g. 1300 or E6" aria-label="Error code" autocomplete="off" autocapitalize="characters"></div>' +
      '<div id="cOut" aria-live="polite"></div>';
    card.insertBefore(box, anchor);
    var sel = box.querySelector('#cBrand'), inp = box.querySelector('#cCode'), out = box.querySelector('#cOut');

    function codesOf(r){ return String(r[2]).split(/\s*[\/,]\s*/).map(norm).filter(Boolean); }
    function score(r, q, words){
      if(!q && !words.length) return 1;
      var cs = codesOf(r), s = 0;
      cs.forEach(function(c){
        var qq = q;
        if(r[0] === 'Fujitsu' && /^E/.test(qq)) qq = qq.slice(1);   // Fujitsu shows E:11
        if(/^FC\d/.test(c) && !/^FC/.test(qq) && c.slice(2) === qq) s = Math.max(s, 90);   // Briggs/GE FC_4 typed as 4
        if(c === qq || c === q) s = Math.max(s, 100);
        else if(qq && c.indexOf(qq) === 0) s = Math.max(s, 60);
      });
      if(words.length){
        var tx = (r[2] + ' ' + r[3] + ' ' + r[4] + ' ' + r[1]).toLowerCase();
        var hit = words.filter(function(w){ return tx.indexOf(w) > -1; }).length;
        if(hit === words.length) s = Math.max(s, 20 + hit);
      }
      return s;
    }
    function render(){
      var b = sel.value, raw = inp.value.trim(), q = norm(raw);
      var words = raw.toLowerCase().split(/\s+/).filter(function(w){ return w.length > 2 && !/^[a-z]?\d+[a-z]?$/i.test(w); });
      if(!b && !raw){ out.innerHTML = ''; if(window.EA) EA.sendH(); return; }
      var res = D.rows.filter(function(r){ return !b || r[0] === b; })
        .map(function(r){ return {r:r, s:score(r, q, words)}; })
        .filter(function(x){ return x.s > 0; })
        .sort(function(a, z){
          var u = window.EATrouble && EATrouble.unit && EATrouble.unit(), sr = u && u.series;
          var fit = function(r){ if(!sr) return 0; if(r[1] === sr) return 5; var f = EA_CODES.fits && EA_CODES.fits[sr]; var k = f ? f.indexOf(r[1]) : -1; return k === 0 ? 5 : k > 0 ? 3 : 0; };
          var sa = a.s + fit(a.r), sz = z.s + fit(z.r);
          return sz - sa;
        });
      if(!res.length){
        out.innerHTML = '<p class="cnone">No match' + (b ? ' for ' + esc(b) : '') + '. Check the series in the unit’s service manual, or pick the symptom below.</p>';
      } else {
        out.innerHTML = '<p class="hint">' + res.length + ' result' + (res.length > 1 ? 's' : '') + '</p>' + res.slice(0, 60).map(function(x, i){
          var r = x.r, src = D.sources[r[0]];
          return '<div class="crow"><div class="ccode">' + esc(r[2] || '—') + '</div><div class="cbody"><b>' + esc(r[3]) + '</b>' +
            '<span class="cmeta">' + esc(r[0]) + ' · ' + esc(r[1]) + '</span><p>' + esc(r[4]) + '</p>' + detailHtml(detailFor(r), res.length <= 2) +
            (r[5] && window.EATrouble ? '<button type="button" class="btn quiet cgo" data-i="' + i + '">Start step-by-step test →</button>' : '') +
            (src ? '<a class="csrc" href="' + src[1] + '" target="_blank" rel="noopener">Source: ' + esc(src[0]) + '</a>' : '') + '</div></div>';
        }).join('');
        out.querySelectorAll('.cgo').forEach(function(btn){
          btn.onclick = function(){ var r = res[+btn.getAttribute('data-i')].r; EATrouble.start(r[5], r[0] + ' code ' + (r[2] || '') + ': ' + r[3], {brand: r[0], code: r[2] || '\u2014', name: r[3], check: r[4], detail: detailFor(r)}); };
        });
      }
      if(window.EA) EA.sendH();
    }
    sel.onchange = render; inp.oninput = render;
    function follow(u){
      var cu = box.querySelector('.cunit');
      if(u && u.brand && brands.indexOf(u.brand) > -1){
        sel.value = u.brand; cu.hidden = false;
        cu.innerHTML = 'Showing <b>' + esc(u.brand) + '</b> codes' + (u.series ? ' (' + esc(u.series) + ')' : '') + ' for the unit above.';
      } else { cu.hidden = true; }
      render();
    }
    window.addEventListener('ea-unit', function(e){ follow(e.detail); });
    if(window.EATrouble && EATrouble.unit) follow(EATrouble.unit());
  });
})();
