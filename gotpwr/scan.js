/* Thorough data plate scan for the customer page. Everything runs on the customer's phone.
   1 photo check (blur / dark / small)  2 barcodes and QR codes  3 shared text reader (staffwiki/plate-ocr.js), all passes plus its close-ups
   4 enlarged overlapping crops and turned photos when anything is still missing  5 the customer's other photos
   6 every reading is checked against models.js, the amps on the plate and the other readings, then voted on.
   GPScan.run({plate:File, more:[File], onStep:fn, onResult:fn}) -> result; onResult also gets interim results. */
window.GPScan = (function(){
  var M = window.GP_MODELS, ZX = 'https://cdn.jsdelivr.net/npm/zxing-wasm@2.2.4/dist/';
  function script(src){ return new Promise(function(r, j){ var s = document.createElement('script'); s.src = src; s.onload = r; s.onerror = function(){ j(new Error('load ' + src)); }; document.head.appendChild(s); }); }
  function image(file){ return new Promise(function(r, j){ var u = URL.createObjectURL(file), im = new Image(); im.onload = function(){ r(im); }; im.onerror = j; im.src = u; }); }
  function canvas(im, max, crop, rot){
    var W = im.naturalWidth, H = im.naturalHeight, c = crop || {x:0, y:0, w:1, h:1}, sw = c.w*W, sh = c.h*H, k = Math.min(3, max/Math.max(sw, sh)), w = Math.round(sw*k), h = Math.round(sh*k);
    var cv = document.createElement('canvas'), t = rot % 180; cv.width = t ? h : w; cv.height = t ? w : h;
    var g = cv.getContext('2d', {willReadFrequently:true}); g.translate(cv.width/2, cv.height/2); g.rotate((rot || 0)*Math.PI/180); g.drawImage(im, c.x*W, c.y*H, sw, sh, -w/2, -h/2, w, h); return cv;
  }

  /* ---------- 1. is the photo good enough? ---------- */
  function quality(im){
    var cv = canvas(im, 900), w = cv.width, h = cv.height, d = cv.getContext('2d').getImageData(0, 0, w, h).data, g = new Float32Array(w*h), sum = 0, hot = 0, i, x, y;
    for(i = 0; i < g.length; i++){ g[i] = d[i*4]*.299 + d[i*4+1]*.587 + d[i*4+2]*.114; sum += g[i]; if(g[i] > 251) hot++; }
    // sharpest tenth of the picture, so a plain background doesn't count as blur
    var B = 30, tiles = [];
    for(y = 1; y + B < h; y += B) for(x = 1; x + B < w; x += B){ var s = 0, s2 = 0, n = 0; for(var yy = y; yy < y + B; yy += 2) for(var xx = x; xx < x + B; xx += 2){ i = yy*w + xx; var v = 4*g[i] - g[i-1] - g[i+1] - g[i-w] - g[i+w]; s += v; s2 += v*v; n++; } tiles.push(s2/n - (s/n)*(s/n)); }
    tiles.sort(function(a, b){ return b - a; });
    var top = tiles.slice(0, Math.max(3, Math.round(tiles.length*.1))), sharp = top.reduce(function(a, b){ return a + b; }, 0)/top.length, mean = sum/g.length;
    var px = Math.max(im.naturalWidth, im.naturalHeight), tip = '';
    if(px < 900) tip = 'This photo is small. A closer, full-size photo will read better.';
    else if(mean < 45) tip = 'This photo is dark. Try again with more light.';
    else if(sharp < 160) tip = 'This photo looks blurry. Hold still, tap the label to focus, and try again.';
    return {sharp:Math.round(sharp), grain:Math.round(tiles[Math.floor(tiles.length*.6)]), mean:Math.round(mean), glare:hot/g.length, px:px, tip:tip};
  }

  // dark or grainy photo: shrink (averages the grain out) and stretch the brightness before reading
  function clean(im){
    var cv = canvas(im, 1700), g = cv.getContext('2d'), d = g.getImageData(0, 0, cv.width, cv.height), a = d.data, hist = new Uint32Array(256), n = a.length/4, i, lo = 0, hi = 255, c = 0;
    for(i = 0; i < a.length; i += 4) hist[(a[i]*.299 + a[i+1]*.587 + a[i+2]*.114) | 0]++;
    while(lo < 250 && (c += hist[lo]) < n*.01) lo++; c = 0; while(hi > lo + 5 && (c += hist[hi]) < n*.01) hi--;
    var w = cv.width, h = cv.height, v = new Float32Array(n), x, y;
    for(i = 0; i < n; i++) v[i] = (a[i*4]*.299 + a[i*4+1]*.587 + a[i*4+2]*.114 - lo)*255/(hi - lo);
    for(y = 1; y < h - 1; y++) for(x = 1; x < w - 1; x++){ i = y*w + x; a[i*4] = a[i*4+1] = a[i*4+2] = (v[i-w-1] + v[i-w] + v[i-w+1] + v[i-1] + v[i] + v[i+1] + v[i+w-1] + v[i+w] + v[i+w+1])/9; }
    g.putImageData(d, 0, 0); return new Promise(function(r){ cv.toBlob(r, 'image/jpeg', .95); });
  }

  /* ---------- 2. barcodes and QR codes ---------- */
  async function barcodes(file){
    try {
      if(!window.ZXingWASM){ await script(ZX + 'iife/reader/index.js'); window.ZXingWASM.prepareZXingModule({overrides:{locateFile:function(f, pre){ return /\.wasm$/.test(f) ? ZX + 'reader/' + f : pre + f; }}}); }
      var r = await window.ZXingWASM.readBarcodes(file, {tryHarder:true, tryRotate:true, tryInvert:true, tryDownscale:true, maxNumberOfSymbols:10});
      return r.map(function(x){ return String(x.text || '').trim(); }).filter(function(v, i, all){ return v && all.indexOf(v) === i; });
    } catch(e) { return []; }
  }
  function within(p, ms){ return Promise.race([p, new Promise(function(_, j){ setTimeout(function(){ j(new Error('slow')); }, Math.max(1000, ms)); })]); }

  /* ---------- 3. pull every field out of one block of text ---------- */
  var BAD_SERIAL = /^(?:20[0-3]\d[01]\d[0-3]\d|696471\d+|1?888\d{7}|1?262\d{7}|0+|(\d)\1{5,})$/;   // dates, UPCs, Generac phone numbers, filler
  function parse(text, E){
    var t = E.normText(text), lines = t.split(/\r?\n/).map(function(s){ return s.trim(); }).filter(Boolean), r = {models:[], serials:[], amps:{}, kw:0, date:'', text:t};
    lines.forEach(function(l, i){
      var lab = /\bM[O0]D[EF3]?L?\b|\bM\/N\b/.test(l), prevLab = i && /\bMODEL\s*(?:NO\.?|#)?\s*:?$/.test(lines[i-1]);
      (l.match(/[A-Z0-9][A-Z0-9.\-]{3,}/g) || []).forEach(function(tok){
        tok = tok.replace(/^[.\-]+|[.\-]+$/g, '').replace(/^MODEL/, ''); var hit = M.lookup(tok), c = M.core(tok);
        if(hit) r.models.push({v:hit.model, hit:hit, w:lab || prevLab ? 3 : 2});
        else if(c && c.g && (lab || prevLab)) r.models.push({v:'G00' + c.core + c.rev, core:c, w:1.5});
      });
      var m = l.match(/(?:\bSERIAL\b|\bSER\b|\bS\/N\b|\bSN\b)\s*(?:NO\.?|NUMBER|NUM|#)?\s*[:.#\-]?\s*([A-Z0-9][A-Z0-9 \-]{4,18})?/);
      if(m){
        var raw = (m[1] || lines[i+1] || '').split(/\s{2,}| (?=[A-Z]{3,})/)[0].trim(), v = raw.replace(/[ \-]+/g, '');
        if((v.match(/[0-9OQDILSBZ]/g) || []).length/(v.length || 1) > .85) v = M.digits(v);
        if(/^[A-Z0-9]{6,14}$/.test(v) && /\d{4}/.test(v) && !BAD_SERIAL.test(v) && !M.lookup(v)) r.serials.push({v:v, w:3});
      }
    });
    (t.match(/\b3\d{9}\b/g) || []).forEach(function(v){ if(!BAD_SERIAL.test(v)) r.serials.push({v:v, w:1}); });   // current Generac serials: 10 digits starting with 3
    var m, flat = t.replace(/\n/g, ' ');
    if((m = flat.match(/\bL\.?P\.?V?\.?\s*AMPS?\s*[:.]?\s*(\d{2,3}(?:\.\d)?)\b/))) r.amps.LP = +m[1];
    if((m = flat.match(/\bN\.?G\.?\s*AMPS?\s*[:.]?\s*(\d{2,3}(?:\.\d)?)\b/))) r.amps.NG = +m[1];
    if((m = flat.match(/\b(\d{1,3}(?:\.\d)?)\s*K\s?W\b/))) r.kw = +m[1];
    if((m = flat.match(/(?:PROD(?:UCTION)?|MANUF\w*|MFG)\.?\s*DATE\D{0,12}(20[0-3]\d)[\-\/ ]?([01]\d)[\-\/ ]?([0-3]\d)?/)) && +m[2] >= 1 && +m[2] <= 12) r.date = m[1] + '-' + m[2];
    if(/DIESEL/.test(t)) r.diesel = true;
    r.brand = /GENERAC|GUARDIAN|HONEYWELL/.test(t) ? 'Generac' : /KOHLER|REHLKO/.test(t) ? 'Kohler' : /CUMMINS|ONAN/.test(t) ? 'Cummins' : /GENERAL\s*ELECTRIC/.test(t) ? 'GE (built by Briggs & Stratton)' : /BRIGGS|STRATTON|VANGUARD/.test(t) ? 'Briggs & Stratton' : '';
    r.fuelTag = /INLET\s*PRESSURE|FUEL\s*PRESSURE|FLOW\s*RATE/.test(t); r.switchTag = /TRANSFER\s*SWITCH/.test(t);
    return r;
  }

  /* ---------- 6. vote ---------- */
  function tally(list, key){ var o = {}; list.forEach(function(x){ var e = o[x.v] = o[x.v] || {v:x.v, w:0, n:0, x:x}; e.w += x.w; e.n++; if(x.hit) e.x = x; }); return Object.keys(o).map(function(k){ return o[k]; }).sort(function(a, b){ return b.w - a.w; }); }
  function top(vals){ var o = {}, best = '', n = 0; vals.filter(Boolean).forEach(function(v){ o[v] = (o[v] || 0) + 1; if(o[v] > n){ n = o[v]; best = v; } }); return best; }
  function kwFromAmps(a){ var k = a.LP ? a.LP*.24 : 0; return k >= 5 ? Math.round(k) : 0; }
  function decide(S){
    var P = S.parsed, models = [], serials = [], LP = +top(P.map(function(p){ return p.amps.LP; })) || 0, NG = +top(P.map(function(p){ return p.amps.NG; })) || 0, aKw = kwFromAmps({LP:LP});
    P.forEach(function(p){ p.models.forEach(function(x){ models.push(Object.assign({}, x, {w:x.w*p.w})); }); p.serials.forEach(function(x){ serials.push({v:x.v, w:x.w*p.w}); }); });
    S.codes.forEach(function(c){
      (c.toUpperCase().match(/[A-Z0-9\-]{5,}/g) || []).forEach(function(tok){ var h = M.lookup(tok); if(h) models.push({v:h.model, hit:h, w:40}); else if(/^\d{7,10}$/.test(tok) && !BAD_SERIAL.test(tok)) serials.push({v:tok, w:40, code:true}); });
    });
    // amps on the plate back up, or cast doubt on, a model reading
    models.forEach(function(x){ if(x.hit && x.hit.brand === 'Generac' && x.hit.kw && aKw) x.w *= Math.abs(x.hit.kw - aKw) <= 1 ? 2 : .4; });
    var mt = tally(models), known = mt.filter(function(e){ return e.x.hit; }), best = known[0] || mt[0] || null, hit = best && best.x.hit;
    var st = tally(serials).filter(function(e){ return !best || e.v !== best.v.replace(/\D/g, ''); });
    var R = {brand:'', model:'', serial:'', kw:0, cool:'', fuel:'', type:'', line:'', made:top(P.map(function(p){ return p.date; })), amps:{LP:LP, NG:NG}, matched:false, sureModel:false, sureSerial:false, altSerials:[], codes:S.codes, readings:P.length, quality:S.quality, note:''};
    R.brand = hit ? hit.brand : top(P.map(function(p){ return p.brand; }));
    if(best) R.model = best.v;
    if(hit){ R.kw = hit.kw || aKw; R.cool = hit.cool; R.fuel = hit.fuel; R.line = hit.line; R.matched = true; }
    else {
      var pk = +top(P.map(function(p){ return p.kw; })) || 0, k = pk >= 6 && pk <= 600 ? pk : aKw;
      if(k){ R.kw = k; R.fuel = P.some(function(p){ return p.diesel; }) ? 'Diesel' : ''; R.cool = R.fuel === 'Diesel' || k > 28 ? 'liquid' : best && best.x.core || k <= 20 ? 'air' : ''; }
    }
    if(hit || R.kw && (R.cool || R.kw > 60)) R.type = M.type(R.kw, R.cool, R.fuel);
    var second = known[1]; R.sureModel = !!hit && (best.n >= 2 || best.w >= 40) && (!second || best.w >= second.w*2);
    R.ampsAgree = !!(hit && hit.kw && aKw && Math.abs(hit.kw - aKw) <= 1);
    if(st[0]){ R.serial = st[0].v; R.sureSerial = st[0].w >= 40 || st[0].n >= 2 && (!st[1] || st[0].w >= st[1].w*2); R.altSerials = st.slice(1, 3).filter(function(e){ return e.w >= st[0].w*.25; }).map(function(e){ return e.v; }); }
    if(!R.model && P.some(function(p){ return p.switchTag; })) { R.note = 'switch'; R.serial = ''; R.altSerials = []; } else if(!R.model && P.some(function(p){ return p.fuelTag; })) R.note = 'fuel';
    R.text = (P.slice().sort(function(a, b){ return b.text.length - a.text.length; })[0] || {text:''}).text.slice(0, 900);
    return R;
  }
  function complete(R){ return R.sureModel && R.sureSerial; }

  async function run(o){
    var t0 = Date.now(), LIMIT = 150000, S = {parsed:[], codes:[], quality:null}, step = o.onStep || function(){}, left = function(){ return LIMIT - (Date.now() - t0); };
    var publish = function(){ var r = decide(S); r.ms = Date.now() - t0; if(o.onResult) o.onResult(r, false); return r; };
    var im = await image(o.plate); S.quality = quality(im); if(o.onQuality) o.onQuality(S.quality);
    step('Looking for barcodes'); S.codes = await within(barcodes(o.plate), 15000).catch(function(){ return []; }); var R = publish();
    if(!window.EA_PLATES) await script(o.base + 'plates.js'); if(!window.EAPlateOCR) await script(o.base + 'plate-ocr.js');
    var E = window.EAPlateOCR(window.EA_PLATES.gen), stuck = false;   // stuck: the text reader is bogged down (very noisy photo); use what we have
    var read = async function(file, crop, w, label){
      var before = E.lastPasses(); if(stuck) return;
      try { await within(E.readImage(file, crop, function(){ if(!stuck) step(label); }, R.brand), Math.min(left(), 80000)); } catch(e) { if(e.message === 'slow') stuck = true; if(!S.parsed.length && /load/i.test(e.message)) throw e; return; }
      if(E.lastPasses() === before) return;
      E.lastPasses().forEach(function(p){ var q = parse(p.text, E); q.w = (.5 + Math.max(0, p.conf)/100)*w; S.parsed.push(q); }); R = publish();
    };
    var src = S.quality.mean < 85 || S.quality.grain > 75 && S.quality.grain < 250 ? await clean(im) : o.plate;
    await read(src, null, 1, 'Reading the text');
    if(stuck && src === o.plate && left() > 30000){ stuck = false; src = await clean(im); await read(src, null, 1, 'Cleaning up the photo'); }
    if(!complete(R) && left() > 40000){   // still unsure: go in close on overlapping strips
      var strips = im.naturalWidth >= im.naturalHeight ? [{x:0,y:0,w:.58,h:.6}, {x:.42,y:0,w:.58,h:.6}, {x:0,y:.4,w:.58,h:.6}, {x:.42,y:.4,w:.58,h:.6}] : [{x:0,y:0,w:1,h:.42}, {x:0,y:.29,w:1,h:.42}, {x:0,y:.58,w:1,h:.42}];
      for(var i = 0; i < strips.length && !complete(R) && left() > 25000; i++) await read(src, strips[i], 1.2, 'Looking closer (' + (i + 1) + ' of ' + strips.length + ')');
    }
    if(!R.model && !R.serial && left() > 25000){   // upside down
      var cv = canvas(im, 2400, null, 180), flip = await new Promise(function(r){ cv.toBlob(r, 'image/jpeg', .92); }); if(flip) await read(flip, null, 1, 'Turning the photo around');
    }
    for(var n = 0; n < (o.more || []).length && !R.matched && left() > 30000; n++){ var im2 = await image(o.more[n]); S.codes = S.codes.concat(await within(barcodes(o.more[n]), 10000).catch(function(){ return []; })); await read(o.more[n], null, .8, 'Checking your other photos'); }
    R = decide(S); R.ms = Date.now() - t0; return R;
  }
  return {run:run, parse:parse, decide:decide, quality:quality};
})();
