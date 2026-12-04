/* Data plate reader shared by the Staff Wiki pages: photo clean-up, several OCR passes, voting,
   look-alike character fixes against each brand's model pattern, and equipment-type detection.
   Use: var R = EAPlateOCR({rules: [...]}); R.readImage(src, crop, onStep, brandHint) -> {brand, model, serial, cand, text, ...}. */
window.EAPlateOCR = function(PL){
  var OCR = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  function loadOcr(){
    return new Promise(function(res, rej){
      if(window.Tesseract) return res(window.Tesseract);
      var sc = document.createElement('script'); sc.src = OCR; sc.onload = function(){ window.Tesseract ? res(window.Tesseract) : rej(new Error('no OCR')); }; sc.onerror = function(){ rej(new Error('OCR tool could not load (no signal?)')); };
      document.head.appendChild(sc);
    });
  }
  // Plate photos are read from the full-size original (kept in memory only), not the small copy stored for the report.
  var LASTP = [];
  function loadImg(src){
    return new Promise(function(res, rej){
      var url = src instanceof Blob ? URL.createObjectURL(src) : src, im = new Image();
      im.onload = function(){ res(im); }; im.onerror = function(){ rej(new Error('photo could not be opened')); }; im.src = url;
    });
  }
  // gray canvas of the photo (or a cropped part of it), sized so plate text is big enough for the reader
  function grayCanvas(im, crop, rot){
    var cx = 0, cy = 0, cw = im.naturalWidth || im.width, ch = im.naturalHeight || im.height;
    if(crop){ cx = Math.round(crop.x * cw); cy = Math.round(crop.y * ch); cw = Math.max(20, Math.round(crop.w * cw)); ch = Math.max(20, Math.round(crop.h * ch)); }
    var k = Math.min(crop ? 8 : 4, 2600 / Math.max(cw, ch)); if(Math.min(cw, ch) * k < 1100) k = Math.min(crop ? 8 : 4, 1100 / Math.min(cw, ch), 3200 / Math.max(cw, ch));
    var w = Math.round(cw * k), h = Math.round(ch * k), sw = rot % 180 ? h : w, sh = rot % 180 ? w : h;
    var c = document.createElement('canvas'); c.width = sw; c.height = sh;
    var g = c.getContext('2d'); g.imageSmoothingQuality = 'high';
    g.translate(sw / 2, sh / 2); g.rotate((rot || 0) * Math.PI / 180); g.drawImage(im, cx, cy, cw, ch, -w / 2, -h / 2, w, h);
    var d = g.getImageData(0, 0, sw, sh), a = d.data, n = sw * sh, gray = new Float32Array(n), hist = new Uint32Array(256);
    for(var i = 0, p = 0; i < n; i++, p += 4){ var v = a[p] * .299 + a[p + 1] * .587 + a[p + 2] * .114; gray[i] = v; hist[v | 0]++; }
    // stretch between the 1st and 99th percentile so washed-out or dark photos use the full range
    var lo = 0, hi = 255, acc = 0; for(lo = 0; lo < 255 && (acc += hist[lo]) < n * .01; lo++); acc = 0; for(hi = 255; hi > 0 && (acc += hist[hi]) < n * .01; hi--);
    var span = Math.max(1, hi - lo); for(i = 0; i < n; i++){ var s = (gray[i] - lo) * 255 / span; gray[i] = s < 0 ? 0 : s > 255 ? 255 : s; }
    return {w: sw, h: sh, gray: gray};
  }
  function toCanvas(G, px){
    var c = document.createElement('canvas'); c.width = G.w; c.height = G.h;
    var g = c.getContext('2d'), d = g.createImageData(G.w, G.h), a = d.data;
    for(var i = 0, p = 0; i < px.length; i++, p += 4){ a[p] = a[p + 1] = a[p + 2] = px[i]; a[p + 3] = 255; }
    g.putImageData(d, 0, 0); return c;
  }
  function sharpen(G){   // unsharp mask: brings out etched and stamped letters
    var w = G.w, h = G.h, s = G.gray, o = new Float32Array(s.length);
    for(var y = 0; y < h; y++) for(var x = 0; x < w; x++){
      var i = y * w + x;
      if(x === 0 || y === 0 || x === w - 1 || y === h - 1){ o[i] = s[i]; continue; }
      var v = 5 * s[i] - s[i - 1] - s[i + 1] - s[i - w] - s[i + w]; o[i] = v < 0 ? 0 : v > 255 ? 255 : v;
    }
    return o;
  }
  // local (Bradley) threshold: black and white against the brightness nearby, so glare and shadow don't wipe out text
  function adaptive(G, px, frac, t, invert){
    var w = G.w, h = G.h, I = new Float64Array((w + 1) * (h + 1)), o = new Uint8ClampedArray(w * h), r = Math.max(8, Math.round(Math.max(w, h) * frac / 2));
    for(var y = 0; y < h; y++){ var row = 0; for(var x = 0; x < w; x++){ row += px[y * w + x]; I[(y + 1) * (w + 1) + x + 1] = I[y * (w + 1) + x + 1] + row; } }
    for(y = 0; y < h; y++){
      var y1 = Math.max(0, y - r), y2 = Math.min(h - 1, y + r);
      for(x = 0; x < w; x++){
        var x1 = Math.max(0, x - r), x2 = Math.min(w - 1, x + r), cnt = (x2 - x1 + 1) * (y2 - y1 + 1);
        var sum = I[(y2 + 1) * (w + 1) + x2 + 1] - I[y1 * (w + 1) + x2 + 1] - I[(y2 + 1) * (w + 1) + x1] + I[y1 * (w + 1) + x1];
        var dark = px[y * w + x] * cnt < sum * (1 - t);
        o[y * w + x] = (dark !== !!invert) ? 0 : 255;
      }
    }
    return o;
  }
  // the reading passes, best first; each one is a different clean-up of the same photo
  function passes(G){
    var sh;
    return [
      {name:'high contrast', psm:'3', make: function(){ return toCanvas(G, G.gray); }},
      {name:'local threshold', psm:'3', make: function(){ sh = sh || sharpen(G); return toCanvas(G, adaptive(G, sh, 1 / 10, .14)); }},
      {name:'scattered text', psm:'11', make: function(){ return toCanvas(G, G.gray); }},
      {name:'sharpened', psm:'6', make: function(){ sh = sh || sharpen(G); return toCanvas(G, sh); }},
      {name:'glare filter', psm:'11', make: function(){ sh = sh || sharpen(G); return toCanvas(G, adaptive(G, sh, 1 / 22, .1)); }},
      {name:'light-on-dark', psm:'3', make: function(){ return toCanvas(G, adaptive(G, G.gray, 1 / 10, .14, true)); }}
    ];
  }

  // OCR mix-ups: letters and digits that look alike on a stamped plate
  var CONF = {O:['0','D'], '0':['O','D'], D:['O','0'], Q:['O','0'], I:['1','L'], L:['1','I'], '1':['I','L'], S:['5'], '5':['S'], B:['8'], '8':['B'], Z:['2'], '2':['Z'], G:['6','C'], '6':['G'], C:['G'], T:['7'], '7':['T'], U:['V'], V:['U'], E:['F'], F:['E'], H:['N'], N:['H'], X:['K'], K:['X'], A:['4'], '4':['A']};
  var BRAND_WORDS = ['FUJITSU', 'HALCYON', 'AIRSTAGE', 'MITSUBISHI', 'BOSCH', 'TOSOT', 'COOPER', 'HUNTER', 'GENERAC', 'GUARDIAN', 'POWERPACT', 'KOHLER', 'CUMMINS', 'BRIGGS', 'STRATTON', 'GENERAL', 'ELECTRIC'];
  function lev(a, b){
    var m = a.length, n = b.length, d = []; for(var i = 0; i <= m; i++){ d[i] = [i]; } for(var j = 0; j <= n; j++) d[0][j] = j;
    for(i = 1; i <= m; i++) for(j = 1; j <= n; j++) d[i][j] = Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    return d[m][n];
  }
  function letters(w){ return w.replace(/0/g, 'O').replace(/1/g, 'I').replace(/5/g, 'S').replace(/8/g, 'B').replace(/6/g, 'G'); }
  function normText(text){
    var t = String(text || '').toUpperCase().replace(/[‐-―]/g, '-').replace(/[|\]\[!]/g, 'I').replace(/[‘’`]/g, "'");
    t = t.replace(/(^|[^A-Z0-9])(?:[MN]?[O0QD])D[E3F][L1I]\b(?=\s*(?:N[O0]|#|:|\.|$))/gm, '$1MODEL').replace(/\b[MN][O0Q]D[E3F][L1I]\b/g, 'MODEL').replace(/(^|[^A-Z0-9])[S5]?[EF3]R[I1L][A4][L1I]\b/gm, '$1SERIAL').replace(/\bN[O0][.,]/g, 'NO.').replace(/\b[S5]\s*\/\s*N\b/g, 'S/N').replace(/\bM\s*\/\s*N\b/g, 'M/N');
    return t.replace(/[A-Z0-9]{5,}/g, function(w){   // misread brand names (FUJlTSU, GENERAG) become the brand
      var L = letters(w);
      for(var i = 0; i < BRAND_WORDS.length; i++){ var b = BRAND_WORDS[i]; if(Math.abs(L.length - b.length) <= 1 && lev(L, b) <= (b.length >= 7 ? 2 : 1)) return b; }
      return w;
    });
  }
  function full(re){ return new RegExp('^(?:' + re.source.replace(/\\b/g, '') + ')$'); }
  // nudge a misread model toward the brand's model pattern by swapping look-alike characters
  function fixModel(v, rule){
    if(!rule || !rule.model || !v) return null;
    var re = rule._full || (rule._full = full(rule.model)); if(re.test(v)) return {v: v, ch: 0};
    var c = v.split(''), pos = []; for(var i = 0; i < c.length; i++) if(CONF[c[i]]) pos.push(i);
    var best = null;
    (function walk(start, ch){   // try up to 3 look-alike swaps, fewest first wins
      if(best && best.ch <= ch) return;
      if(ch && re.test(c.join(''))){ best = {v: c.join(''), ch: ch}; return; }
      if(ch === 3) return;
      for(var k = start; k < pos.length; k++){ var p = pos[k], o = c[p]; for(var a = 0; a < CONF[o].length; a++){ c[p] = CONF[o][a]; walk(k + 1, ch + 1); } c[p] = o; }
    })(0, 0);
    return best;
  }
  function fixSerial(v){
    v = v.replace(/^[\-\/\.]+|[\-\/\.]+$/g, '');
    var m = v.match(/^([A-Z]{0,4}[ \-]?)(.*)$/), tail = m[2], digits = (tail.match(/\d/g) || []).length;
    if(tail.length >= 4 && digits / tail.length >= .6) tail = tail.replace(/[OQD]/g, '0').replace(/[IL]/g, '1').replace(/S/g, '5').replace(/B/g, '8');
    return m[1] + tail;
  }
  // label words plates use for model and serial; the value can follow on the same line or sit on the next line
  var MODEL_LBL = /\b(?:MODEL|MOD)\s*(?:NO\.?|NUMBER|NUM|#)?\s*[:.\-]?|\bM\/N\s*[:.]?/g;
  var SERIAL_LBL = /\b(?:SERIAL|SER)\s*(?:NO\.?|NUMBER|NUM|#)?\s*[:.\-]?|\bS\/N\s*[:.]?|\bSN\s*[:#.]/g;
  var VAL = /([A-Z0-9][A-Z0-9\-\/\.]{3,})/, SP = /^([A-Z]{1,4} \d{4,})\b/;
  var STOP = /^(NO|NUMBER|MODEL|SERIAL|TYPE|VOLTS?|AMPS?|HZ|PHASE|KW|MFG|DATE|INDOOR|OUTDOOR|UNIT|USE|SOURCE|RATED)$/;
  function labeledAll(lines, lbl, serial){
    var out = [];
    lines.forEach(function(line, i){
      lbl.lastIndex = 0; var m;
      while((m = lbl.exec(line))){
        if(!m[0].length){ lbl.lastIndex++; continue; }
        var rest = line.slice(m.index + m[0].length).trim(), nx = (lines[i + 1] || '').trim();
        [rest, nx].some(function(s, k){
          var v = serial && SP.test(s) ? s.match(SP)[1] : (s.match(VAL) || [])[1];
          if(v && !serial){ var j2 = s.match(new RegExp(v.replace(/[.\-\/]/g, '\\$&') + ' ([A-Z0-9]{1,3})(?![A-Z0-9])')); if(j2) v += j2[1]; }
          v = String(v || '').replace(/^[\-\/\.]+|[\-\/\.]+$/g, '');
          if(v.length >= 4 && !STOP.test(v) && /\d/.test(v)){ out.push({v: v, next: k === 1}); return true; }
          return false;
        });
      }
    });
    return out;
  }
  function add(list, v, s, lab){ if(!v) return; for(var i = 0; i < list.length; i++) if(list[i].v === v){ list[i].s += s; list[i].lab = list[i].lab || !!lab; return; } list.push({v: v, s: s, lab: !!lab}); }
  function ruleFor(t){ if(PL) for(var i = 0; i < PL.rules.length; i++) if(PL.rules[i].test.test(t)) return PL.rules[i]; return null; }
  function identify(text, hint){
    var t = normText(text);
    var lines = t.split(/\r?\n/).map(function(l){ return l.trim(); }).filter(Boolean);
    var out = {brand:'', series:'', model:'', serial:'', refrigerant:'', cand:{model:[], serial:[]}};
    var rule = ruleFor(t) || (hint && PL ? PL.rules.filter(function(r){ return r.brand === hint; })[0] || null : null);
    labeledAll(lines, MODEL_LBL, false).forEach(function(x){ var f = fixModel(x.v, rule); add(out.cand.model, f ? f.v : x.v, (x.next ? 2.5 : 3) + (f ? 1.5 - f.ch * .2 : 0), true); });
    labeledAll(lines, SERIAL_LBL, true).forEach(function(x){ add(out.cand.serial, fixSerial(x.v), x.next ? 2.5 : 3, true); });
    if(rule && rule.model){   // the brand's model pattern anywhere in the text (also catches unlabeled plates)
      var seen = {}, skip = false;   // skip lists of matching indoor units / combinations, which also look like model numbers
      lines.forEach(function(l){
        if(/APPLICABLE|INDOOR\s*UNIT|COMBINATION|MATCH(?:ED|ING)?\s|USE\s*WITH|COMPATIBLE/.test(l)) skip = true;
        if(skip) return;
        (l.match(/[A-Z0-9][A-Z0-9\-]{4,}/g) || []).forEach(function(tok){ var f = fixModel(tok, rule); if(f && !seen[f.v]){ seen[f.v] = 1; add(out.cand.model, f.v, 1.2 - f.ch * .2); } });
      });
    }
    out.cand.model.sort(function(a, b){ return b.s - a.s; }); out.cand.serial = out.cand.serial.filter(function(x){ return !out.cand.model.some(function(m){ return m.v === x.v; }); }).sort(function(a, b){ return b.s - a.s; });
    out.model = out.cand.model[0] ? out.cand.model[0].v : ''; out.serial = out.cand.serial[0] ? out.cand.serial[0].v : '';
    var rf = t.match(/R-?\s?(410A|454B|32|22)\b/); if(rf) out.refrigerant = 'R-' + rf[1];
    var v = t.match(/\b(1[12]0\/240|208\/230|208-230|230\/208|115|120|208|230|240|277|460)\s*V(?:AC|OLTS?)?\b/);
    var ph = t.match(/\b([13])\s*-?\s*(?:PH|Ø|PHASE)\b|SINGLE\s*PHASE/), hz = t.match(/\b(50|60)\s*HZ\b/);
    if(v) out.volts = v[1] + ' V' + (ph ? ', ' + (ph[1] ? ph[1] : '1') + '-phase' : '') + (hz ? ', ' + hz[1] + ' Hz' : '');
    var mca = t.match(/(?:\bM\.?C\.?A\.?|MIN(?:IMUM|\.)?\s*CIRCUIT\s*AMP(?:ACITY|S)?)\s*[:.]?\s*(\d{1,3}(?:[.,]\d)?)/); if(mca) out.mca = mca[1].replace(',', '.') + ' A';
    var mo = t.match(/(?:\bMOCP|\bMOP|MAX(?:IMUM|\.)?\s*(?:OVERCURRENT|O\.?C\.?P\.?|(?:CKT|CIRCUIT)\.?\s*(?:BKR|BREAKER)\.?|FUSE\s*(?:OR|\/)\s*(?:CKT\.?|CIRCUIT)?\s*BREAKER|FUSE|BREAKER)(?:\s*(?:SIZE|PROTECTION|PROT\.?))?)\s*[:.]?\s*(\d{1,3})/); if(mo) out.mocp = mo[1] + ' A';
    var ch = t.match(/(\d{1,2})\s*[L1I]BS?\.?\s*(\d{1,2})\s*[O0]Z/); if(ch) out.charge = ch[1] + ' lb ' + ch[2] + ' oz'; else { var kg = t.match(/(\d{1,2}\.\d{1,2})\s*KG/); if(kg) out.charge = kg[1] + ' kg'; }
    var kw = t.match(/\b(\d{1,3}(?:\.\d)?)\s*KW\b/); if(kw) out.kw = kw[1] + ' kW';
    // generator fuel: LP, NG or diesel, with the kW / amp rating for each fuel when the plate lists both
    var FU = function(f){ return /DIESEL/.test(f) ? 'Diesel' : /N\.?G|NATURAL/.test(f) ? 'NG' : 'LP'; }, FW = '(LPV?|L\\.P\\.|PROPANE|N\\.?G\\.?|NATURAL\\s*GAS|DIESEL)', m;
    var r1 = new RegExp('(\\d{1,3}(?:\\.\\d)?)\\s*KW\\s*[(\\/:\\-]?\\s*' + FW, 'g'), r2 = new RegExp(FW + '\\s*[):\\-]?\\s*(\\d{1,3}(?:\\.\\d)?)\\s*KW', 'g');
    while((m = r1.exec(t))) out['kw' + FU(m[2])] = m[1] + ' kW';
    while((m = r2.exec(t))) if(!out['kw' + FU(m[1])]) out['kw' + FU(m[1])] = m[2] + ' kW';
    var a1 = new RegExp('(\\d{2,3}(?:\\.\\d)?)\\s*A(?:MPS?)?\\.?\\s*[(\\/:\\-]?\\s*' + FW, 'g');
    while((m = a1.exec(t))) out['amps' + FU(m[2])] = m[1] + ' A';
    var am = t.match(/(?:RATED\s*)?(?:AMPS?|AMPERES?|CURRENT)\s*[:.]?\s*(\d{2,3}(?:\.\d)?)\b|\b(\d{2,3}(?:\.\d)?)\s*AMPS\b/); if(am) out.amps = (am[1] || am[2]) + ' A';
    var hasLP = /PROPANE|\bLPG\b|\bLP\s*(?:GAS|VAPOR)|\bLPV?\b\s*[:\-]?\s*\d|KW\s*[(\/:\-]?\s*LPV?\b|\bLPV?\s*\/\s*N\.?G\b|\bN\.?G\.?\s*\/\s*LPV?\b/.test(t) || !!(out.kwLP || out.ampsLP);
    var hasNG = /NATURAL\s*GAS|\bN\.?G\.?\s*[:\-]?\s*\d|KW\s*[(\/:\-]?\s*N\.?G\b|\bLPV?\s*\/\s*N\.?G\b|\bN\.?G\.?\s*\/\s*LPV?\b/.test(t) || !!(out.kwNG || out.ampsNG);
    if(/DIESEL/.test(t)) out.fuel = 'Diesel'; else if(hasLP && !hasNG) out.fuel = 'LP'; else if(hasNG && !hasLP) out.fuel = 'NG'; else if(hasLP && hasNG) out.dual = 'LP / NG';
    if(out.fuel && out['kw' + out.fuel]) out.kw = out['kw' + out.fuel];
    if(rule){ out.brand = rule.brand; out.series = rule.series(t + ' ' + out.model); }
    return out;
  }
  // combine several passes: model/serial by score, everything else by vote
  function merge(results){
    var m = {model:[], serial:[]}, votes = {}, texts = [];
    results.forEach(function(r){
      var w = (.6 + Math.max(0, Math.min(100, r.conf || 0)) / 250) * (r.w || 1);   // a cleaner pass, or a close-up of the label, counts more
      r.id.cand.model.forEach(function(x){ add(m.model, x.v, x.s * w, x.lab); });
      r.id.cand.serial.forEach(function(x){ add(m.serial, x.v, x.s * w, x.lab); });
      ['brand', 'refrigerant', 'volts', 'mca', 'mocp', 'charge', 'kw', 'fuel', 'dual', 'kwLP', 'kwNG', 'kwDiesel', 'ampsLP', 'ampsNG', 'amps'].forEach(function(k){ var v = r.id[k]; if(v){ votes[k] = votes[k] || {}; votes[k][v] = (votes[k][v] || 0) + w; } });
      texts.push(r.text);
    });
    var out = {cand: m};
    Object.keys(votes).forEach(function(k){ out[k] = Object.keys(votes[k]).sort(function(a, b){ return votes[k][b] - votes[k][a]; })[0]; });
    if(out.fuel === 'LP' && out.kwNG && !out.kwLP || out.fuel === 'NG' && out.kwLP && !out.kwNG){ out.dual = 'LP / NG'; out.fuel = ''; }
    if(out.dual || out.kwLP && out.kwNG){ out.dual = 'LP / NG'; if(!out.fuel || out.fuel === 'Diesel'){ out.fuel = out.fuel === 'Diesel' ? 'Diesel' : ''; } if(!out.fuel){ out.kw = ''; if(out.ampsLP || out.ampsNG) out.amps = ''; } else if(out['kw' + out.fuel]) out.kw = out['kw' + out.fuel]; }
    if(out.brand){   // keep model guesses that fit this brand's pattern ahead of stray text
      var rule = PL && PL.rules.filter(function(r){ return r.brand === out.brand; })[0];
      if(rule && rule.model) m.model.forEach(function(x){ if(full(rule.model).test(x.v)) x.s += 2; });
      out.series = rule ? rule.series(normText(texts.join('\n')) + ' ' + ((m.model.sort(function(a, b){ return b.s - a.s; })[0] || {}).v || '')) : '';
    }
    if(m.model.some(function(x){ return x.lab; })) m.model.forEach(function(x){ if(!x.lab) x.s *= .3; });
    var brule = out.brand && PL ? PL.rules.filter(function(r){ return r.brand === out.brand; })[0] : null;
    m.model.sort(function(a, b){ return b.s - a.s; }); consensus(m.model, brule, true);
    m.serial.sort(function(a, b){ return b.s - a.s; }); consensus(m.serial, null, false);
    m.model.sort(function(a, b){ return b.s - a.s; });
    m.serial = m.serial.filter(function(x){ return !m.model.length || x.v !== m.model[0].v; }).sort(function(a, b){ return b.s - a.s; });
    out.model = m.model[0] ? m.model[0].v : ''; out.serial = m.serial[0] ? m.serial[0].v : '';
    out.text = texts.sort(function(a, b){ return b.length - a.length; })[0] || '';
    return out;
  }
  // letter-by-letter vote across passes that read the same length (fixes one-off misreads)
  function consensus(list, rule, isModel){
    var groups = {}; list.slice(0, 8).forEach(function(x){ var k = x.v.length; (groups[k] = groups[k] || []).push(x); });
    Object.keys(groups).forEach(function(k){
      var g = groups[k]; if(g.length < 2) return;
      var out = '', tot = 0;
      for(var i = 0; i < +k; i++){ var v = {}; g.forEach(function(x){ v[x.v[i]] = (v[x.v[i]] || 0) + x.s; }); out += Object.keys(v).sort(function(a, b){ return v[b] - v[a]; })[0]; }
      g.forEach(function(x){ tot += x.s; });
      if(isModel){ var f = fixModel(out, rule); if(rule && rule.model && !f) return; if(f) out = f.v; } else out = fixSerial(out);
      add(list, out, tot * .5);
    });
  }
  // find where the MODEL / SERIAL lines sit in the photo, so they can be read again close up
  function labelRegion(results, G, spec){
    var boxes = [];
    results.forEach(function(r){ (r.words || []).forEach(function(w){
      var L = letters(String(w.text || '').toUpperCase().replace(/[^A-Z0-9\/]/g, ''));
      if(!L || !w.bbox) return;
      if(spec ? (L.length >= 3 && ['MINIMUM', 'CIRCUIT', 'AMPACITY', 'REFRIGERANT', 'FACTORY', 'CHARGED', 'CHARGE', 'BKR', 'BREAKER', 'FUSE', 'MCA', 'MOCP', 'RATED', 'OUTPUT'].some(function(k){ return lev(L, k) <= (k.length > 5 ? 2 : 0); }))
        : ((L.length >= 4 && L.length <= 6 && (lev(L, 'MODEL') <= 1 || L === 'ODEL')) || (L.length >= 5 && L.length <= 7 && lev(L, 'SERIAL') <= 2) || /^[SM]\/N$/.test(L))) boxes.push(w.bbox);
    }); });
    if(!boxes.length) return null;
    boxes.sort(function(a, b){ return a.y0 - b.y0; });
    var top = boxes[0], h = Math.max(8, top.y1 - top.y0), keep = boxes.filter(function(b){ return b.y0 - top.y0 < h * 8; });
    var x0 = Math.min.apply(null, keep.map(function(b){ return b.x0; })) - h, y0 = Math.min.apply(null, keep.map(function(b){ return b.y0; })) - h * 1.2;
    var y1 = Math.max.apply(null, keep.map(function(b){ return b.y1; })) + h * 2.2, x1 = x0 + Math.max(h * 34, G.w * (spec ? .9 : .55));
    x0 = Math.max(0, x0); y0 = Math.max(0, y0); x1 = Math.min(G.w, x1); y1 = Math.min(G.h, y1);
    if(x1 - x0 < 20 || y1 - y0 < 10) return null;
    return {x: x0 / G.w, y: y0 / G.h, w: (x1 - x0) / G.w, h: (y1 - y0) / G.h};
  }
  async function readImage(src, crop, onStep, hint){
    var T = await loadOcr(), im = await loadImg(src);
    onStep('Loading the text reader');
    var worker = await T.createWorker('eng');
    var results = [], G0 = null;
    try{
      var run = async function(cr, rot, list, psm, w, tag){
        var G = grayCanvas(im, cr, rot), ps = passes(G).filter(function(p, i){ return list.indexOf(i) >= 0; });
        if(!cr && !rot) G0 = G;
        for(var i = 0; i < ps.length; i++){
          onStep('Pass ' + (results.length + 1) + ': ' + ps[i].name + (tag || ''));
          await worker.setParameters({tessedit_pageseg_mode: psm || ps[i].psm, preserve_interword_spaces: '1', user_defined_dpi: '300'});
          var r = await worker.recognize(ps[i].make()), d = (r && r.data) || {}, text = d.text || '';
          results.push({text: text, conf: d.confidence || 0, id: identify(text, hint), pass: ps[i].name + (tag || ''), w: w || 1,
            words: (d.words || []).map(function(x){ return {text: x.text, bbox: x.bbox}; })});
        }
      };
      await run(crop, 0, [0, 1, 2, 3, 4, 5]);
      var got = merge(results);
      // second look: zoom in on the MODEL / SERIAL lines and read them again
      if(!crop && G0){
        var reg = labelRegion(results, G0);
        if(reg){ hint = hint || got.brand; await run(reg, 0, [0, 1, 3, 5], '6', 1.8, ' (close-up of the model and serial lines)'); got = merge(results); got.zoom = reg; }
        var sreg = !(got.mca && got.mocp && (got.charge || got.kw)) && labelRegion(results, G0, true);
        if(sreg){ await run(sreg, 0, [0, 1, 5], '6', 1.5, ' (close-up of the electrical ratings)'); got = merge(results); }
      }
      if(!crop && !got.brand && !got.model && !got.serial){   // nothing useful: the photo may be sideways
        for(var rot of [90, 270]){ await run(null, rot, [0, 1], null, 1, ' (turned ' + rot + '°)'); got = merge(results); if(got.model || got.brand) break; }
      }
      LASTP = results.map(function(r){ return {pass: r.pass, conf: r.conf, text: r.text, model: r.id.model, serial: r.id.serial}; });
      return got;
    } finally { try{ await worker.terminate(); }catch(e){} }
  }

  // what kind of equipment a plate belongs to, from the words on it
  var KINDS = [
    {type:'generator', label:'Standby generator', page:'generator-troubleshooting.html', re:[/GENERATOR/, /ALTERNATOR/, /STANDBY/, /\bENGINE\b/, /\bRPM\b/, /\bKW\b/, /NATURAL\s*GAS|\bNG\b|\bLP\b|PROPANE|\bLPV\b/, /GENERAC|GUARDIAN|KOHLER|CUMMINS|ONAN|BRIGGS|STRATTON|CHAMPION|PREDATOR/]},
    {type:'transfer', label:'Transfer switch', page:'generator-troubleshooting.html', re:[/TRANSFER\s*SWITCH/, /\bATS\b|\bRTS[A-Z0-9]/, /UTILITY/, /EMERGENCY|GENERATOR/, /SERVICE\s*(?:ENTRANCE|RATED)/]},
    {type:'hvac', label:'Heat pump / A/C', page:'hvac-troubleshooting.html', re:[/REFRIGERANT/, /R-?\s?(?:410A|454B|32|22)\b/, /COMPRESSOR/, /HEAT\s*PUMP|AIR\s*CONDITION|CONDITIONER|MINI.?SPLIT|SPLIT\s*TYPE/, /PSIG|DESIGN\s*PRESSURE/, /FACTORY\s*CHARGE|\bOZ\b/, /\bM\.?C\.?A\b|CIRCUIT\s*AMPACITY/, /FAN\s*MOTOR|\bRLA\b|\bLRA\b/, /FUJITSU|MITSUBISHI|BOSCH|TOSOT|GREE|COOPER|HUNTER|DAIKIN|CARRIER|TRANE|LENNOX|RHEEM|RUUD|GOODMAN|AMANA|YORK|SAMSUNG|\bLG\b|MRCOOL|PANASONIC|HALCYON/]},
    {type:'ev', label:'EV charger', page:'electrical-troubleshooting.html', re:[/\bEVSE\b/, /ELECTRIC\s*VEHICLE/, /J1772|NACS/, /CHARG(?:ER|ING)/, /CHARGEPOINT|WALL\s*CONNECTOR|EMPORIA|GRIZZL|JUICEBOX|WALLBOX|SIEMENS\s*VERSICHARGE/]},
    {type:'panel', label:'Panel / load center', page:'electrical-troubleshooting.html', re:[/PANELBOARD/, /LOAD\s*CENTER|LOADCENTER/, /MAIN\s*(?:BREAKER|LUG)/, /SHORT\s*CIRCUIT\s*(?:CURRENT\s*)?RATING|\bSCCR\b|\bAIC\b/, /BUS(?:BAR)?\s*(?:RATING|AMP)/, /SQUARE\s*D|HOMELINE|SIEMENS|EATON|CUTLER|MURRAY|LEVITON|SPAN\b/]},
    {type:'waterheater', label:'Water heater', page:'electrical-troubleshooting.html', re:[/WATER\s*HEATER/, /GALLON|\bGAL\b/, /ELEMENT/, /\bTANK\b/, /RHEEM|BRADFORD|A\.?\s?O\.?\s?SMITH|STATE\s*WATER|RUUD/]},
    {type:'motor', label:'Motor / pump', page:'electrical-troubleshooting.html', re:[/\bHP\b/, /\bF\.?L\.?A\b/, /SERVICE\s*FACTOR|\bS\.?F\.?\b/, /\bFRAME\b/, /PUMP|WELL/, /\bRPM\b/]},
    {type:'transformer', label:'Transformer', page:'electrical-troubleshooting.html', re:[/TRANSFORMER/, /\bKVA\b/, /PRIMARY/, /SECONDARY/, /IMPEDANCE|%\s*Z\b/]},
    {type:'solar', label:'Solar inverter / battery', page:'electrical-troubleshooting.html', re:[/INVERTER/, /PHOTOVOLTAIC|\bPV\b/, /ENPHASE|SOLAREDGE|TESLA|POWERWALL|GENERAC\s*PWRCELL|SMA\b|FRONIUS/, /ENERGY\s*STORAGE|\bKWH\b|BATTERY/, /MPPT|\bVOC\b|\bISC\b/]}
  ];
  function classify(text){
    var t = normText(text), best = null, second = 0;
    KINDS.forEach(function(k){
      var s = 0; k.re.forEach(function(r){ if(r.test(t)) s++; });
      if(/WATER\s*HEATER/.test(t) && k.type === 'hvac') s -= 2;   // heat pump water heaters are water heaters
      if(/TRANSFER\s*SWITCH/.test(t) && k.type === 'generator') s -= 1;
      if(!best || s > best.s){ second = best ? best.s : 0; best = {k: k, s: s}; } else if(s > second) second = s;
    });
    if(!best || best.s < 2) return {type: '', label: '', page: '', sure: false};
    return {type: best.k.type, label: best.k.label, page: best.k.page, sure: best.s - second >= 2, score: best.s};
  }

  return {identify: identify, readImage: readImage, classify: classify, normText: normText, lastPasses: function(){ return LASTP; }};
};
/* Hand a read plate to a troubleshooting page: saves it as that page's unit (with the plate photo) and opens the page. */
window.EAPlateHandoff = function(page, unit, platePhoto){
  var key = 'ea-unit-' + page, st = {};
  try{ st = JSON.parse(localStorage.getItem(key) || 'null') || {}; }catch(e){}
  st.intake = {plate: platePhoto ? [platePhoto] : [], equip: [], issue: []};
  st.unit = unit;
  try{ localStorage.setItem(key, JSON.stringify(st)); }
  catch(e){ st.intake.plate = []; try{ localStorage.setItem(key, JSON.stringify(st)); }catch(e2){} }
  location.href = page;
};
