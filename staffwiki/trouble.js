/* Staff Wiki guided troubleshooter.
   Each troubleshooting page defines window.EA_FLOWS (the step-by-step tests) and loads this file.
   A test asks for the job, walks the tech through steps, logs every result with readings, notes and photos,
   and at the finding builds a PDF of the visit and emails it to the office. */
(function(){
  // ---------- where reports go ----------
  var TO = 'troubleshooting@electricace.com';
  // Best: a Web3Forms access key made for troubleshooting@electricace.com (web3forms.com, free, emailed instantly).
  // Paste it here and reports go only to that inbox.
  var TROUBLE_KEY = '329e7e75-6a74-45b8-9c66-98058b1017c5';   // Web3Forms form "Staff Wiki Troubleshooting Reports" -> troubleshooting@electricace.com
  // Until then: the office key (sends to QuoteThis@) with troubleshooting@ added as a CC (Web3Forms Pro feature).
  var OFFICE_KEY = '5e8544fe-40e5-45e6-966a-85664e37e55b';
  var H2P = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
  var LIMIT = 4.3e6;

  var FLOWS = window.EA_FLOWS || {}, COMMON = FLOWS._ends || {};
  // general test for a symptom the tech typed in under "Something else"
  (function(){
    var ids = Object.keys(FLOWS).filter(function(k){ return k !== '_ends'; });
    var opts = ids.map(function(k){ COMMON['gx_' + k] = {end:true, t:'Points to: ' + FLOWS[k].title, fix:['Continue with that test to narrow it down.'], next:k}; return [FLOWS[k].title, 'gx_' + k]; });
    opts.push(['None of these: record my findings', 'g_end']);
    COMMON.g_end = {end:true, t:'Findings recorded', fix:['Describe what you found and what you did under Work done.','Add photos of anything the office should see.']};
    FLOWS.general = {title:'General test', equip:'Equipment / location', start:'g1', steps:{
      g1: {t:'Look, listen and smell', d:'Walk the problem with the customer. Note what you see, hear and smell, and when it happens.', photo:'Overall view of the problem area', opts:[['Recorded','g2']]},
      g2: {t:'Take readings', d:'Measure what applies: voltage, current, insulation resistance, temperature or pressure.', read:'Readings', photo:'Meter or gauge', opts:[['Recorded','g3']]},
      g3: {t:'Which guide does it point to?', d:'Pick the closest match to keep testing, or record your findings and close out.', q:'Closest match', opts:opts}
    }};
  })();
  var PAGE = document.body.getAttribute('data-guide') || 'Troubleshooting';
  var INTAKE = document.body.hasAttribute('data-intake');   // HVAC and generator: equipment photos before the steps
  var SHOTS = [['plate', 'Data plate', 'Model and serial must be readable. Get close, avoid glare.', true],
               ['equip', 'The equipment', 'The whole unit and where it sits.', true],
               ['issue', 'The problem', 'If you can see it: damage, a burned part, an error code, a leak. Skip if you can’t.', false]];
  var SKEY = 'ea-trouble-' + location.pathname.split('/').pop();
  var $ = function(s, r){ return (r || document).querySelector(s); };
  var esc = function(t){ return String(t == null ? '' : t).replace(/[&<>"']/g, function(c){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]; }); };
  var now = function(){ return new Date().toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'}); };
  var S = null;   // the test in progress

  function node(flow, id){ var f = FLOWS[flow]; return (f && f.steps[id]) || COMMON[id]; }
  function save(){
    if(!S) { try{ localStorage.removeItem(SKEY); }catch(e){} return; }
    try{ localStorage.setItem(SKEY, JSON.stringify(S)); }
    catch(e){ try{ var lite = JSON.parse(JSON.stringify(S)); lite.log.forEach(function(l){ l.photos = []; }); lite.pending = []; lite.endPhotos = []; lite.intake = {plate:[], equip:[], issue:[]}; lite.intakeDone = false; localStorage.setItem(SKEY, JSON.stringify(lite)); }catch(e2){} }
  }
  function load(){ try{ return JSON.parse(localStorage.getItem(SKEY) || 'null'); }catch(e){ return null; } }

  // ---------- photos: shrink on the phone so the report stays small ----------
  function shrink(file){
    return new Promise(function(res){
      var r = new FileReader();
      r.onload = function(){
        var img = new Image();
        img.onload = function(){
          var k = Math.min(1, 1280 / Math.max(img.width, img.height));
          var c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k);
          c.getContext('2d').drawImage(img, 0, 0, c.width, c.height);
          res(c.toDataURL('image/jpeg', 0.72));
        };
        img.onerror = function(){ res(null); };
        img.src = r.result;
      };
      r.onerror = function(){ res(null); };
      r.readAsDataURL(file);
    });
  }
  function photoBox(label, list, onChange){
    var w = document.createElement('div'); w.className = 'tg-photo';
    function draw(){
      w.innerHTML = '<div class="tg-ph-h"><b>📷 ' + esc(label) + '</b></div><div class="tg-thumbs"></div>' +
        '<div class="tg-addrow"><label class="btn quiet tg-add"><input type="file" accept="image/*" capture="environment" hidden>\ud83d\udcf7 ' + (list.length ? 'Take another' : 'Take photo') + '</label>' +
        '<label class="btn quiet tg-add"><input type="file" accept="image/*" multiple hidden>\u2b06 Upload photo</label></div>';
      var th = $('.tg-thumbs', w);
      list.forEach(function(src, i){
        var f = document.createElement('figure'); f.innerHTML = '<img alt="Photo ' + (i + 1) + '" src="' + src + '"><button type="button" aria-label="Remove photo">×</button>';
        $('button', f).onclick = function(){ list.splice(i, 1); draw(); onChange(); };
        th.appendChild(f);
      });
      w.querySelectorAll('input[type=file]').forEach(function(inp){ inp.onchange = async function(e){
        var files = Array.prototype.slice.call(e.target.files || []);
        if(/data plate/i.test(label) && files.length) RAW = {file: files[files.length - 1], at: Date.now(), crop: null};
        for(var i = 0; i < files.length; i++){ var d = await shrink(files[i]); if(d) list.push(d); }
        draw(); onChange();
      }; });
      EA.sendH();
    }
    draw();
    return w;
  }

  // ---------- screens ----------
  var host, refEls;
  function mount(){
    host = document.createElement('div'); host.id = 'tg'; host.hidden = true;
    var card = $('main .card'); card.insertBefore(host, card.firstChild);
    refEls = Array.prototype.slice.call(card.children).filter(function(x){ return x !== host; });
  }
  function showGuide(on){
    host.hidden = !on;
    Array.prototype.forEach.call(host.parentNode.children, function(x){ if(x !== host) x.style.display = on ? 'none' : ''; });
    EA.sendH(); EA.toTop(); if(!on || !document.documentElement.classList.contains('embedded')) window.scrollTo(0, 0);
  }

  function start(flowId, symptom, code){
    var tech = ''; try{ tech = localStorage.getItem('ea-staff-name') || ''; }catch(e){}
    S = {flow: flowId, job: {tech: tech, customer:'', address:'', equip:'', complaint: symptom || ''},
         code: code || null, started: new Date().toISOString(), cur: null, log: [], pending: [], endPhotos: [], intake: {plate:[], equip:[], issue:[]}, intakeDone: false, work:'', status:'', chain: [flowId]};
    if(INTAKE){
      S.intake = JSON.parse(JSON.stringify(P.intake));
      if(P.unit) S.unit = JSON.parse(JSON.stringify(P.unit));
      S.intakeDone = SHOTS.every(function(sh){ return !sh[3] || S.intake[sh[0]].length; });
      syncEquip(S);
    }
    jobScreen();
  }

  function jobScreen(){
    var f = FLOWS[S.flow];
    host.innerHTML =
      '<div class="tg-top"><button type="button" class="btn quiet" data-x>← Back to guide</button><span class="tg-tag">' + esc(PAGE) + '</span></div>' +
      '<h2 class="tg-h">' + esc(f.title) + '</h2><p class="tg-lead">Step-by-step test. Every result, reading and photo is logged, and the finished visit goes to the office as a PDF.</p>' +
      '<div class="grid">' +
      '<div><label class="f" for="tgTech">Technician</label><input id="tgTech" type="text" autocomplete="name"></div>' +
      '<div><label class="f" for="tgCust">Customer</label><input id="tgCust" type="text"></div>' +
      '<div class="full"><label class="f" for="tgAddr">Service address</label><input id="tgAddr" type="text" autocomplete="street-address"></div>' +
      '<div class="full"><label class="f" for="tgEquip">' + esc(f.equip || 'Equipment / location') + '</label><input id="tgEquip" type="text"></div>' +
      '<div class="full"><label class="f" for="tgComp">Customer’s complaint</label><textarea id="tgComp"></textarea></div>' +
      '</div><button type="button" class="btn go tg-wide" id="tgGo">Start the test</button><div class="err" id="tgErr"></div>';
    var map = {tgTech:'tech', tgCust:'customer', tgAddr:'address', tgEquip:'equip', tgComp:'complaint'};
    Object.keys(map).forEach(function(id){ var el = $('#' + id, host); el.value = S.job[map[id]] || ''; el.oninput = function(){ S.job[map[id]] = el.value; save(); }; });
    EA.staffPicker($('#tgTech', host));
    if(window.EAGps) EAGps.attach($('#tgAddr', host), {onFound: function(addr, info){ S.job.gps = info.lat.toFixed(6) + ', ' + info.lon.toFixed(6); save(); EA.sendH(); }});
    $('[data-x]', host).onclick = quit;
    $('#tgGo', host).onclick = function(){
      if(!S.job.tech.trim() || !S.job.address.trim()){ $('#tgErr', host).textContent = 'Add your name and the service address.'; return; }
      try{ localStorage.setItem('ea-staff-name', S.job.tech.trim()); }catch(e){}
      if(INTAKE && !S.intakeDone) intakeScreen(); else go(FLOWS[S.flow].start);
    };
    showGuide(true);
  }

  // ---------- data plate: read brand / series / model ----------
  var PL = window.EA_PLATES ? (/generator/i.test(PAGE) ? EA_PLATES.gen : EA_PLATES.hvac) : null;
  var OCR = 'https://cdn.jsdelivr.net/npm/tesseract.js@5/dist/tesseract.min.js';
  function loadOcr(){
    return new Promise(function(res, rej){
      if(window.Tesseract) return res(window.Tesseract);
      var sc = document.createElement('script'); sc.src = OCR; sc.onload = function(){ window.Tesseract ? res(window.Tesseract) : rej(new Error('no OCR')); }; sc.onerror = function(){ rej(new Error('OCR tool could not load (no signal?)')); };
      document.head.appendChild(sc);
    });
  }
  // Plate photos are read from the full-size original (kept in memory only), not the small copy stored for the report.
  var RAW = {file: null, at: 0}, BUSY = false, LASTP = [];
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
      ['brand', 'refrigerant', 'volts', 'mca', 'mocp', 'charge', 'kw'].forEach(function(k){ var v = r.id[k]; if(v){ votes[k] = votes[k] || {}; votes[k][v] = (votes[k][v] || 0) + w; } });
      texts.push(r.text);
    });
    var out = {cand: m};
    Object.keys(votes).forEach(function(k){ out[k] = Object.keys(votes[k]).sort(function(a, b){ return votes[k][b] - votes[k][a]; })[0]; });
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
  // ---------- unit for this page (photos + data plate), shared by every test started here ----------
  var PKEY = 'ea-unit-' + location.pathname.split('/').pop();
  var P = (function(){ try{ return JSON.parse(localStorage.getItem(PKEY) || 'null'); }catch(e){ return null; } })() || {};
  P.intake = P.intake || {plate:[], equip:[], issue:[]}; P.unit = P.unit || null;
  function saveP(){
    try{ localStorage.setItem(PKEY, JSON.stringify(P)); }
    catch(e){ try{ localStorage.setItem(PKEY, JSON.stringify({intake:{plate:[], equip:[], issue:[]}, unit:P.unit})); }catch(e2){} }
  }
  function clearP(){ P.intake = {plate:[], equip:[], issue:[]}; P.unit = null; saveP(); unitChanged(); }
  function unitChanged(){
    try{ window.dispatchEvent(new CustomEvent('ea-unit', {detail: P.unit || {}})); }catch(e){}
    var t = document.querySelector('.tg-unitsec .tg-uline');
    if(t) t.innerHTML = P.unit && P.unit.brand ? '✓ <b>' + esc(P.unit.brand) + (P.unit.model ? ' ' + esc(P.unit.model) : '') + '</b>' + (P.unit.series ? ' · ' + esc(P.unit.series) : '') + (P.unit.serial ? ' · S/N ' + esc(P.unit.serial) : '') + '. Codes below and every test on this page use this unit.' : '';
  }
  function unitSection(){
    var sec = document.createElement('section'); sec.className = 'tg-unitsec';
    sec.innerHTML = '<div class="tg-sechead"><h2>1. Your unit</h2><button type="button" class="btn quiet" data-new>New unit</button></div>' +
      '<p class="hint">Start here. The data plate sets the brand and model, so the error codes and test steps match this unit.</p><div class="tg-shots"></div><p class="tg-uline"></p>';
    var box = $('.tg-shots', sec);
    SHOTS.forEach(function(sh, i){
      var w = document.createElement('div'); w.className = 'tg-shot';
      w.innerHTML = '<p class="tg-shot-n"><span>' + (i + 1) + '</span>' + esc(sh[1]) + (sh[3] ? '' : ' <em>(if visible)</em>') + '</p><p class="hint">' + esc(sh[2]) + '</p>';
      if(sh[0] === 'plate'){
        var ub = document.createElement('div'), before = P.intake.plate.length; ub.className = 'tg-ubox';
        w.appendChild(photoBox('Photo of the data plate', P.intake.plate, function(){ saveP(); if(P.intake.plate.length > before) readPlate(ub, P, saveP); before = P.intake.plate.length; }));
        w.appendChild(ub); plateUi(ub, P, saveP);
      } else w.appendChild(photoBox('Photo of ' + sh[1].toLowerCase(), P.intake[sh[0]], saveP));
      box.appendChild(w);
    });
    $('[data-new]', sec).onclick = function(){
      if((P.intake.plate.length || P.intake.equip.length || P.unit) && !window.confirm('Clear these photos and the unit to start on a different one?')) return;
      clearP(); var n = unitSection(); sec.replaceWith(n); EA.sendH();
    };
    setTimeout(unitChanged, 0);
    return sec;
  }

  function brands(){ var b = []; if(window.EA_CODES) EA_CODES.rows.forEach(function(r){ if(b.indexOf(r[0]) < 0) b.push(r[0]); }); return b; }
  function seriesFor(brand){ if(window.EA_CODES && EA_CODES.controllers && EA_CODES.controllers[brand]) return EA_CODES.controllers[brand].slice(); var s = []; if(window.EA_CODES) EA_CODES.rows.forEach(function(r){ if(r[0] === brand && s.indexOf(r[1]) < 0) s.push(r[1]); }); return s; }
  function plateUi(box, st, persist){
    st = st || S; persist = persist || save;
    var u = st.unit || (st.unit = {brand:'', series:'', model:'', serial:'', refrigerant:'', status:''});
    var bl = brands();
    box.innerHTML = '<div class="tg-unit">' +
      '<p class="tg-ustat">' + (u.status ? esc(u.status) : 'Take the data plate photo and the brand, model and serial are read automatically. Tips: fill the frame with the label, hold steady, and tilt the phone so there\u2019s no glare. You can also pick them yourself.') + '</p>' +
      '<div class="grid"><div class="full"><label class="f" for="tgBrand">Brand</label><select id="tgBrand"><option value="">Not sure / other</option>' + bl.map(function(b){ return '<option' + (b === u.brand ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="f" for="tgModel">Model number</label><input id="tgModel" type="text" value="' + esc(u.model) + '" autocapitalize="characters">' + chips(u, 'model') + '</div>' +
      '<div><label class="f" for="tgSerial">Serial number</label><input id="tgSerial" type="text" value="' + esc(u.serial) + '" autocapitalize="characters">' + chips(u, 'serial') + '</div>' +
      '<div><label class="f" for="tgRef">Refrigerant / fuel</label><input id="tgRef" type="text" value="' + esc(u.refrigerant) + '" autocapitalize="characters"></div>' +
      '<div><label class="f" for="tgVolts">Voltage / phase</label><input id="tgVolts" type="text" value="' + esc(u.volts) + '"></div>' +
      '<div><label class="f" for="tgMca">MCA / rated amps</label><input id="tgMca" type="text" value="' + esc(u.mca) + '"></div>' +
      '<div><label class="f" for="tgMocp">Max breaker (MOCP)</label><input id="tgMocp" type="text" value="' + esc(u.mocp) + '"></div>' +
      '<div class="full"><label class="f" for="tgCharge">' + (/generator/i.test(PAGE) ? 'Rated kW' : 'Factory charge') + '</label><input id="tgCharge" type="text" value="' + esc(/generator/i.test(PAGE) ? u.kw : u.charge) + '"></div>' +
      (window.EA_CODES && EA_CODES.controllers && EA_CODES.controllers[u.brand] ?
        '<div class="full"><label class="f" for="tgSeries">Controller <span class="hint">(look at the panel)</span></label><select id="tgSeries"><option value="">Pick the controller</option>' + EA_CODES.controllers[u.brand].map(function(x){ return '<option' + (x === u.series ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' + (EA_CODES.hints && EA_CODES.hints[u.brand] ? '<p class="hint">' + esc(EA_CODES.hints[u.brand]) + '</p>' : '') + '</div>' :
        '<div class="full"><label class="f" for="tgSeries">Series / controller</label><input id="tgSeries" type="text" value="' + esc(u.series) + '" list="tgSeriesList"><datalist id="tgSeriesList">' + seriesFor(u.brand).map(function(x){ return '<option value="' + esc(x) + '">'; }).join('') + '</datalist></div></div>') +
      (u.brand ? '<p class="tg-uok">✓ Steps will include ' + esc(u.brand) + ' details and its error codes for each test.</p>' : '') +
      (st.intake && st.intake.plate.length && !BUSY ? '<div class="tg-ocrbar"><button type="button" class="btn quiet" data-crop>\u2702 Box in the label and read again</button><button type="button" class="btn quiet" data-reread>\u21bb Read again</button></div><div class="tg-crop" hidden></div>' : '') +
      (u.ocrText ? '<details class="tg-ocrtext"><summary>What the camera read</summary><pre>' + esc(u.ocrText) + '</pre></details>' : '') + '</div>';
    var b = $('#tgBrand', box), mo = $('#tgModel', box), se = $('#tgSeries', box), sn = $('#tgSerial', box), rf = $('#tgRef', box);
    sn.oninput = function(){ u.serial = sn.value.trim(); done(); };
    rf.oninput = function(){ u.refrigerant = rf.value.trim(); done(); };
    [['tgVolts', 'volts'], ['tgMca', 'mca'], ['tgMocp', 'mocp'], ['tgCharge', /generator/i.test(PAGE) ? 'kw' : 'charge']].forEach(function(x){ var el = $('#' + x[0], box); el.oninput = function(){ u[x[1]] = el.value.trim(); done(); }; });
    var done = function(){ syncEquip(st); persist(); if(st === P) unitChanged(); };
    b.onchange = function(){ u.brand = b.value; var ss = seriesFor(u.brand); u.series = ss.indexOf(u.series) >= 0 ? u.series : (ss.length === 1 || !(window.EA_CODES && EA_CODES.controllers && EA_CODES.controllers[u.brand]) ? (ss[0] || '') : ''); u.status = u.brand ? 'Brand set by hand.' : ''; done(); plateUi(box, st, persist); EA.sendH(); };
    mo.oninput = function(){ u.model = mo.value.trim(); done(); };
    box.querySelectorAll('[data-chip]').forEach(function(c){ c.onclick = function(){ var k = c.getAttribute('data-chip'); u[k] = c.getAttribute('data-v'); if(k === 'model' && u.brand){ var r = PL && PL.rules.filter(function(x){ return x.brand === u.brand; })[0]; if(r) u.series = r.series(u.model) || u.series; } done(); plateUi(box, st, persist); }; });
    var rr = $('[data-reread]', box); if(rr) rr.onclick = function(){ readPlate(box, st, persist, RAW.crop); };
    var cb = $('[data-crop]', box); if(cb) cb.onclick = function(){ cropUi($('.tg-crop', box), st, function(crop){ RAW.crop = crop; readPlate(box, st, persist, crop); }); };
    se.oninput = se.onchange = function(){ u.series = se.value.trim(); done(); };
  }
  function chips(u, k){
    var c = (u.cand && u.cand[k] || []).filter(function(v){ return v && v !== u[k]; }).slice(0, 3);
    return c.length ? '<div class="tg-chips"><span>Also read:</span>' + c.map(function(v){ return '<button type="button" data-chip="' + k + '" data-v="' + esc(v) + '">' + esc(v) + '</button>'; }).join('') + '</div>' : '';
  }
  // drag a box around the label so only that part is read
  function cropUi(el, st, go){
    var stored = st.intake.plate[st.intake.plate.length - 1], src = RAW.file || stored;
    var url = src instanceof Blob ? URL.createObjectURL(src) : src;
    el.hidden = false;
    el.innerHTML = '<p class="hint">Drag your finger across the label (corner to corner) to box in the model and serial lines, then tap Read this area.</p>' +
      '<div class="tg-cropwrap"><img alt="Data plate" src="' + url + '"><div class="tg-cropbox" hidden></div></div>' +
      '<div class="tg-ocrbar"><button type="button" class="btn go" data-go disabled>Read this area</button><button type="button" class="btn quiet" data-cancel>Cancel</button></div>';
    var wrap = $('.tg-cropwrap', el), bx = $('.tg-cropbox', el), btn = $('[data-go]', el), a = null, rect = null;
    var pt = function(e){ var r = wrap.getBoundingClientRect(); return {x: Math.min(1, Math.max(0, (e.clientX - r.left) / r.width)), y: Math.min(1, Math.max(0, (e.clientY - r.top) / r.height))}; };
    var draw = function(p){ rect = {x: Math.min(a.x, p.x), y: Math.min(a.y, p.y), w: Math.abs(p.x - a.x), h: Math.abs(p.y - a.y)};
      bx.hidden = false; bx.style.left = rect.x * 100 + '%'; bx.style.top = rect.y * 100 + '%'; bx.style.width = rect.w * 100 + '%'; bx.style.height = rect.h * 100 + '%';
      btn.disabled = rect.w < .05 || rect.h < .03; };
    wrap.onpointerdown = function(e){ e.preventDefault(); a = pt(e); try{ wrap.setPointerCapture(e.pointerId); }catch(x){} draw(a); };
    wrap.onpointermove = function(e){ if(a) draw(pt(e)); };
    wrap.onpointerup = wrap.onpointercancel = function(e){ if(a) draw(pt(e)); a = null; };
    $('img', el).onload = EA.sendH;
    btn.onclick = function(){ if(!rect) return; var c = {x: rect.x, y: rect.y, w: rect.w, h: rect.h}; el.hidden = true; el.innerHTML = ''; go(c); };
    $('[data-cancel]', el).onclick = function(){ el.hidden = true; el.innerHTML = ''; EA.sendH(); };
    EA.sendH();
  }
  function syncEquip(st){
    st = st || S; var u = st.unit; if(!u || !st.job) return;
    var auto = [u.brand, u.model, u.series && '(' + u.series + ')', u.serial && 'S/N ' + u.serial].filter(Boolean).join(' ');
    if(!st.job.equip || st.job.equipAuto === st.job.equip){ st.job.equip = auto; st.job.equipAuto = auto; }
  }
  async function readPlate(box, st, persist, crop){
    st = st || S; persist = persist || save;
    var stored = st.intake.plate[st.intake.plate.length - 1]; if(!stored) return;
    var src = RAW.file || stored;
    var u = st.unit || (st.unit = {brand:'', series:'', model:'', serial:'', refrigerant:'', status:''});
    if(BUSY) return; BUSY = true; u.status = 'Reading the data plate. This takes 20–60 seconds; it reads the photo several different ways and compares them.'; plateUi(box, st, persist); EA.sendH();
    try{
      var found = await readImage(src, crop || null, function(msg){ var el = $('.tg-ustat', box); if(el) el.innerHTML = '<span class="spin dark"></span>Reading the data plate (20–60 s): ' + esc(msg) + '…'; }, crop ? u.brand : '');
      ['model', 'serial', 'refrigerant', 'volts', 'mca', 'mocp', 'charge', 'kw'].forEach(function(k){ if(found[k]) u[k] = found[k]; });
      if(found.brand){ u.brand = found.brand; if(found.series || !u.series) u.series = found.series; }
      u.cand = {model: found.cand.model.slice(0, 4).map(function(x){ return x.v; }), serial: found.cand.serial.slice(0, 4).map(function(x){ return x.v; })};
      u.ocrText = String(found.text || '').trim().slice(0, 2500);
      var hint = found.brand === 'Generac' ? ' The plate doesn’t say which controller is fitted; pick it below.' :
        found.brand === 'Briggs & Stratton' ? ' Check the display: FC_# codes = Home Generator System, named alarms = GC-1030. Set the series below.' : '';
      var got = [found.model && 'model ' + found.model, found.serial && 'serial ' + found.serial].filter(Boolean).join(', ');
      var miss = (!found.model || !found.serial) ? ' Didn’t get the ' + [!found.model && 'model', !found.serial && 'serial'].filter(Boolean).join(' or ') + ': tap “Box in the label” and drag around those lines, or type it in.' : '';
      u.status = found.brand ? 'Read from the plate: ' + found.brand + (got ? ', ' + got : '') + '. Check it against the plate.' + miss + hint :
        (got ? 'Read ' + got + ' but not the brand. Pick the brand below.' + miss : 'Couldn’t read the plate. Tap “Box in the label” and drag around the model and serial lines, or retake the photo closer and without glare.');
    }catch(e){ u.status = 'Couldn’t read the plate here (' + e.message + '). Pick the brand below and type the model and serial.'; }
    BUSY = false;
    syncEquip(st); persist(); plateUi(box, st, persist); if(st === P) unitChanged(); EA.sendH();
  }
  function noteFor(id){
    if(!PL || !S.unit || !S.unit.brand) return null;
    var set = PL.notes[S.flow + '.' + id]; if(!set) return null;
    return set[S.unit.brand] || set['*'] || null;
  }
  function unitCodes(){
    if(!window.EA_CODES || !S.unit || !S.unit.brand) return '';
    var rows = EA_CODES.rows.filter(function(r){ return r[0] === S.unit.brand && r[5] === S.flow; });
    if(!rows.length) return '';
    return '<details class="tg-codes"><summary>' + esc(S.unit.brand) + ' codes that point to this test (' + rows.length + ')</summary><ul>' +
      rows.map(function(r){ return '<li><b>' + esc(r[2] || r[3]) + '</b>' + (r[2] ? ' ' + esc(r[3]) : '') + ' – ' + esc(r[4]) + '</li>'; }).join('') + '</ul></details>';
  }

  function intakeScreen(){
    S.cur = null; save();
    host.innerHTML =
      '<div class="tg-top"><button type="button" class="btn quiet" data-back>← Job details</button><span class="tg-tag">Equipment photos</span></div>' +
      '<h2 class="tg-h">Photograph the equipment</h2><p class="tg-lead">Three photos before you start testing. They go at the top of the report.</p>' +
      '<div class="tg-shots"></div><button type="button" class="btn go tg-wide" id="tgGo">Start troubleshooting</button><div class="err" id="tgErr"></div>';
    var box = $('.tg-shots', host);
    SHOTS.forEach(function(sh, i){
      var w = document.createElement('div'); w.className = 'tg-shot';
      w.innerHTML = '<p class="tg-shot-n"><span>' + (i + 1) + '</span>' + esc(sh[1]) + (sh[3] ? '' : ' <em>(if visible)</em>') + '</p><p class="hint">' + esc(sh[2]) + '</p>';
      if(sh[0] === 'plate'){
        var ub = document.createElement('div'); ub.className = 'tg-ubox';
        var before = S.intake.plate.length;
        w.appendChild(photoBox('Photo of ' + sh[1].toLowerCase(), S.intake.plate, function(){ save(); if(S.intake.plate.length > before) readPlate(ub); before = S.intake.plate.length; }));
        w.appendChild(ub); plateUi(ub);
        if(S.intake.plate.length && !(S.unit && (S.unit.brand || S.unit.status))) setTimeout(function(){ readPlate(ub); }, 50);
      } else w.appendChild(photoBox('Photo of ' + sh[1].toLowerCase(), S.intake[sh[0]], save));
      box.appendChild(w);
    });
    $('[data-back]', host).onclick = jobScreen;
    $('#tgGo', host).onclick = function(){
      var miss = SHOTS.filter(function(sh){ return sh[3] && !S.intake[sh[0]].length; }).map(function(sh){ return sh[1].toLowerCase().replace(/^the /, ''); });
      if(miss.length){ $('#tgErr', host).textContent = 'Add the ' + miss.join(' and ') + ' photo' + (miss.length > 1 ? 's' : '') + ' first.'; EA.sendH(); return; }
      S.intakeDone = true;
      P.intake = JSON.parse(JSON.stringify(S.intake)); P.unit = S.unit ? JSON.parse(JSON.stringify(S.unit)) : P.unit; saveP();
      var us = document.querySelector('.tg-unitsec'); if(us) us.replaceWith(unitSection());
      go(FLOWS[S.flow].start);
    };
    EA.sendH(); EA.toTop();
  }

  function logHtml(){
    if(!S.log.length) return '';
    return '<div class="tg-log"><h3>Test log</h3><ol>' + S.log.map(function(l){
      return '<li><div class="tg-l1"><b>' + esc(l.step) + '</b><span>' + esc(l.time) + '</span></div><div class="tg-res">→ ' + esc(l.result) + '</div>' +
        (l.reading ? '<div>Reading: ' + esc(l.reading) + '</div>' : '') + (l.note ? '<div>Note: ' + esc(l.note) + '</div>' : '') +
        (l.tests && l.tests.length ? '<div class="tg-ltests">' + l.tests.filter(function(x){ return x.result !== 'Not tested'; }).map(function(x){ return '<span class="' + (x.result || '').toLowerCase() + '">' + esc(x.l) + (x.reading ? ': ' + esc(x.reading) : '') + ' ' + esc(x.result) + '</span>'; }).join('') + '</div>' : '') +
        (l.photos && l.photos.length ? '<div class="tg-mini">' + l.photos.map(function(p){ return '<img alt="" src="' + p + '">'; }).join('') + '</div>' : '') + '</li>';
    }).join('') + '</ol></div>';
  }

  // ---------- measured test points ----------
  // A step can list test points: {k, l: label, at: where/how, u: unit, min, max, spec: expected text, type:'check'}
  // from the step itself or from window.EA_TESTS['flow.step']. A row can carry brand:{Name:{...}} overrides.
  function testsFor(id){
    var n = node(S.flow, id), list = (n && n.tests) || (window.EA_TESTS && EA_TESTS[S.flow + '.' + id]) || [];
    var br = S.unit && S.unit.brand;
    return list.map(function(t){ var o = {}; for(var k in t) if(k !== 'brand') o[k] = t[k]; if(br && t.brand && t.brand[br]) for(var k2 in t.brand[br]) o[k2] = t.brand[br][k2]; return o; });
  }
  function grade(t, v){
    v = String(v == null ? '' : v).trim(); if(!v) return '';
    if(t.type === 'check') return v === 'PASS' || v === 'FAIL' ? v : '';
    if(t.type === 'info') return 'Recorded';
    var x = /^OL\b|^O\.L|open/i.test(v) ? Infinity : parseFloat(v.replace(/[^0-9.\-]/g, ''));
    if(isNaN(x)) return '';
    return (t.min == null || x >= t.min) && (t.max == null || x <= t.max) ? 'PASS' : 'FAIL';
  }
  function testsHtml(list, vals){
    if(!list.length) return '';
    return '<div class="tg-tests"><h3>Test points</h3>' + list.map(function(t){
      var v = vals[t.k] || '', g = grade(t, v);
      return '<div class="tp" data-k="' + esc(t.k) + '"><div class="tp-h"><b>' + esc(t.l) + '</b><span class="tp-badge ' + (g ? g.toLowerCase() : '') + '">' + (g || '') + '</span></div>' +
        (t.at ? '<div class="tp-at">' + esc(t.at) + '</div>' : '') +
        (t.type === 'info' && !t.spec ? '' : '<div class="tp-spec">' + (t.type === 'info' ? '' : 'Expected: ') + esc(t.spec || ((t.min != null ? t.min : '') + (t.max != null ? '\u2013' + t.max : '+') + ' ' + (t.u || ''))) + '</div>') +
        (t.type === 'check' ? '<div class="tp-pf"><button type="button" data-pf="PASS" class="' + (v === 'PASS' ? 'on' : '') + '">Pass</button><button type="button" data-pf="FAIL" class="' + (v === 'FAIL' ? 'on' : '') + '">Fail</button></div>' :
          '<div class="tp-in"><input type="text" inputmode="decimal" value="' + esc(v) + '" placeholder="Reading"><span>' + esc(t.u || '') + '</span></div>') + '</div>';
    }).join('') + '<p class="hint">Type OL for an open reading.</p></div>';
  }

  function go(id){
    S.cur = id; save();
    var n = node(S.flow, id);
    if(!n){ alert('Missing step ' + id); return; }
    if(n.end) return endScreen(n);
    var num = S.log.length + 1, warned = false;
    host.innerHTML =
      '<div class="tg-top"><button type="button" class="btn quiet" data-back>' + (S.log.length ? '← Previous step' : INTAKE ? '← Equipment photos' : '← Job details') + '</button><span class="tg-tag">Step ' + num + '</span></div>' +
      (S.code ? '<p class="tg-codebar">Chasing <b>' + esc(S.code.brand) + ' code ' + esc(S.code.code) + '</b>: ' + esc(S.code.name) + '</p>' : '') +
      '<div class="tg-step"><h2 class="tg-h">' + esc(n.t) + '</h2>' + (n.d ? '<p class="tg-d">' + n.d + '</p>' : '') +
      (function(){ var nt = noteFor(id), w = nt && nt.warn ? nt.warn : n.warn;
        return (w ? '<div class="callout stop">' + w + '</div>' : '') + (nt && nt.add ? '<p class="tg-bnote">' + esc(nt.add) + '</p>' : ''); })() +
      unitCodes() +
      testsHtml(testsFor(id), (S.draft && S.draft.id === id && S.draft.tp) || {}) +
      '<div class="tg-ph"></div>' +
      (n.read ? '<label class="f" for="tgRead">' + esc(n.read) + '</label><input id="tgRead" type="text" inputmode="decimal" class="tg-in">' : '') +
      '<label class="f" for="tgNote">Notes <span class="hint">(optional)</span></label><input id="tgNote" type="text" class="tg-in">' +
      '<p class="tg-q">' + esc(n.q || 'Result') + '</p><div class="tg-opts"></div><div class="err" id="tgErr"></div></div>' + logHtml();
    if(n.photo) $('.tg-ph', host).appendChild(photoBox(n.photo, S.pending, save));
    if(S.draft && S.draft.id === id){ if($('#tgRead', host)) $('#tgRead', host).value = S.draft.read || ''; $('#tgNote', host).value = S.draft.note || ''; }
    var TL = testsFor(id);
    function tpVals(){ var o = {}; host.querySelectorAll('.tp').forEach(function(r){ var k = r.getAttribute('data-k'), i = r.querySelector('input'), on = r.querySelector('.tp-pf .on'); o[k] = i ? i.value.trim() : (on ? on.getAttribute('data-pf') : ''); }); return o; }
    var keepDraft = function(){ S.draft = {id: id, read: $('#tgRead', host) ? $('#tgRead', host).value : '', note: $('#tgNote', host).value, tp: tpVals()}; save(); };
    host.querySelectorAll('.tg-in').forEach(function(el){ el.oninput = keepDraft; });
    host.querySelectorAll('.tp').forEach(function(r){
      var t = TL.filter(function(x){ return x.k === r.getAttribute('data-k'); })[0], badge = r.querySelector('.tp-badge');
      var paint = function(v){ var g = grade(t, v); badge.textContent = g; badge.className = 'tp-badge ' + (g ? g.toLowerCase() : ''); if(g === 'Recorded') badge.textContent = ''; };
      var i = r.querySelector('input'); if(i) i.oninput = function(){ paint(i.value); keepDraft(); };
      r.querySelectorAll('[data-pf]').forEach(function(b){ b.onclick = function(){ r.querySelectorAll('[data-pf]').forEach(function(x){ x.classList.remove('on'); }); b.classList.add('on'); paint(b.getAttribute('data-pf')); keepDraft(); }; });
    });
    var box = $('.tg-opts', host);
    n.opts.forEach(function(o){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tg-opt'; b.textContent = o[0];
      b.onclick = function(){
        if(n.photo && !S.pending.length && !warned){ warned = true; $('#tgErr', host).textContent = 'No photo yet. Take the photo, or tap your answer again to go on without it.'; EA.sendH(); return; }
        var tv = tpVals(), tests = TL.map(function(t){ var v = tv[t.k] || ''; return {k: t.k, raw: v, l: t.l, at: t.at || '', reading: v ? (t.type === 'check' ? '' : v + (t.u && !/[a-z]/i.test(v) ? ' ' + t.u : '')) : '', spec: t.spec || ((t.min != null ? t.min : '') + (t.max != null ? '\u2013' + t.max : '+') + ' ' + (t.u || '')), result: grade(t, v) || (v ? '' : 'Not tested')}; });
        S.log.push({id: id, flow: S.flow, step: n.t, result: o[0], reading: $('#tgRead', host) ? $('#tgRead', host).value.trim() : '', note: $('#tgNote', host).value.trim(), tests: tests, photos: S.pending.slice(), photoLabel: n.photo || '', time: now()});
        S.pending = []; S.draft = null; go(o[1]);
      };
      box.appendChild(b);
    });
    $('[data-back]', host).onclick = function(){
      if(!S.log.length){ if(INTAKE){ S.intakeDone = false; intakeScreen(); } else jobScreen(); return; }
      back();
    };
    EA.sendH(); EA.toTop();
  }

  function endScreen(n){
    host.innerHTML =
      '<div class="tg-top"><button type="button" class="btn quiet" data-back>← Previous step</button><span class="tg-tag">Finding</span></div>' +
      '<div class="tg-end"><p class="tg-kick">Result</p><h2 class="tg-h">' + esc(n.t) + '</h2>' +
      (n.fix ? '<h3>What to do</h3><ul>' + n.fix.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') +
      (procFor(S.cur).length ? '<h3>Repair &amp; verification procedure</h3><ol class="tg-proc">' + procFor(S.cur).map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '') +
      (n.next ? '<button type="button" class="btn quiet tg-next" data-next>Continue with: ' + esc(FLOWS[n.next].title) + ' →</button>' : '') +
      '</div>' +
      '<div class="tg-close"><h3>Close out the visit</h3>' +
      '<label class="f" for="tgConc">Diagnostic conclusion <span class="hint">(goes at the top of the report; edit as needed)</span></label><textarea id="tgConc" rows="5"></textarea>' +
      '<label class="f" for="tgParts">Replacement part number(s) <span class="hint">(if any)</span></label><input id="tgParts" type="text" placeholder="OEM part #, supersedes, supplier">' +
      '<label class="f" for="tgWork">Work done</label><textarea id="tgWork" placeholder="What you repaired, replaced or adjusted"></textarea>' +
      '<label class="f" for="tgStat">Status</label><select id="tgStat"><option value="">Choose…</option><option>Fixed on this visit</option><option>Made safe, needs return visit</option><option>Needs a quote</option><option>Referred to utility</option><option>Referred to HVAC tech</option><option>Referred to manufacturer</option><option>Customer declined repair</option><option>No fault found</option></select>' +
      '<div class="tg-ph"></div>' +
      '<button type="button" class="btn go tg-wide tg-send" id="tgSend">Submit PDF of this visit to the office</button>' +
      '<p class="hint tg-to">Emails the report with all photos to ' + TO + '.</p><div class="err" id="tgErr" role="alert"></div><div id="tgDone"></div></div>' + logHtml();
    $('.tg-ph', host).appendChild(photoBox('Photo of the finished repair or the condition you’re leaving', S.endPhotos, save));
    var w = $('#tgWork', host), st = $('#tgStat', host), cc = $('#tgConc', host), pt = $('#tgParts', host);
    w.value = S.work || ''; st.value = S.status || '';
    S.finding = {t: n.t, fix: n.fix || []};
    if(!S.concEdited) S.conclusion = autoConclusion();
    cc.value = S.conclusion || ''; pt.value = S.parts || '';
    cc.oninput = function(){ S.conclusion = cc.value; S.concEdited = true; save(); };
    pt.oninput = function(){ S.parts = pt.value; save(); };
    w.oninput = function(){ S.work = w.value; save(); }; st.onchange = function(){ S.status = st.value; save(); };
    save();
    $('[data-back]', host).onclick = back;
    if(n.next) $('[data-next]', host).onclick = function(){
      S.log.push({id: S.cur, flow: S.flow, step: 'Finding', result: n.t, reading:'', note:'', photos: [], time: now()});
      S.flow = n.next; S.chain.push(n.next); S.finding = null; go(FLOWS[n.next].start);
    };
    $('#tgSend', host).onclick = submit;
    EA.sendH(); EA.toTop();
  }

  function procFor(id){ return (window.EA_PROC && EA_PROC[id]) || []; }
  function allTests(){ var out = []; S.log.forEach(function(l){ (l.tests || []).forEach(function(t){ if(t.result && t.result !== 'Not tested') out.push(t); }); }); return out; }
  function autoConclusion(){
    var u = S.unit || {}, f = S.finding || {t:''}, t = allTests();
    var lead = (S.code ? S.code.brand + ' code ' + S.code.code + ' (' + S.code.name + ')' : (S.job.complaint || 'Reported problem')) + '. ';
    var ev = t.filter(function(x){ return x.result === 'FAIL'; }).concat(t.filter(function(x){ return x.result === 'PASS' && x.reading; })).slice(0, 6)
      .map(function(x){ return x.l + (x.reading ? ' ' + x.reading : '') + ' (' + x.result.toLowerCase() + ')'; });
    return lead + (ev.length ? 'Testing found: ' + ev.join('; ') + '. ' : '') + 'Conclusion: ' + f.t + '.';
  }
  function back(){
    var last = S.log.pop(); S.finding = null; S.concEdited = false;
    if(last.flow) S.flow = last.flow;
    if(last.step === 'Finding'){ S.chain.pop(); S.pending = []; S.draft = null; }
    else { var tp0 = {}; (last.tests || []).forEach(function(x){ if(x.k) tp0[x.k] = x.raw || ''; }); S.pending = last.photos || []; S.draft = {id: last.id, read: last.reading, note: last.note, tp: tp0}; }
    go(last.id);
  }
  function quit(){
    if(S && S.log.length && !confirmQuit()) return;
    S = null; save(); showGuide(false);
  }
  function confirmQuit(){ return window.confirm('Leave this test? The steps you logged will be cleared.'); }

  // ---------- report ----------
  function reportHtml(){
    var j = S.job, d = new Date(S.started), u = S.unit || {}, f = S.finding || {t:'—', fix:[]};
    var titles = S.chain.map(function(c){ return FLOWS[c].title; }).join(' → ');
    var head = (u.brand ? u.brand + (u.series ? ' ' + u.series : '') + ' — ' : '') + (S.code ? 'Error code ' + S.code.code + ' diagnostic report' : 'Troubleshooting diagnostic report');
    var sub = [u.model && 'Model: ' + u.model, u.serial && 'Serial No.: ' + u.serial, j.customer, j.address].filter(Boolean).join(' • ');
    var kv = function(rows){ return '<table class="kv">' + rows.filter(function(r){ return r[1]; }).map(function(r){ return '<tr><td>' + r[0] + '</td><td>' + esc(r[1]) + '</td></tr>'; }).join('') + '</table>'; };
    var fig = 0, figs = [];
    var addFig = function(src, cap){ fig++; figs.push('<figure><img src="' + src + '"><figcaption><b>Fig. ' + fig + '</b> — ' + esc(cap) + '</figcaption></figure>'); };
    if(INTAKE && S.intake) SHOTS.forEach(function(sh){ (S.intake[sh[0]] || []).forEach(function(p){ addFig(p, sh[1] + (sh[0] === 'plate' && u.model ? ': model ' + u.model + (u.serial ? ', serial ' + u.serial : '') : '')); }); });
    S.log.forEach(function(l){ (l.photos || []).forEach(function(p){ addFig(p, l.step + (l.photoLabel ? ' — ' + l.photoLabel : '')); }); });
    S.endPhotos.forEach(function(p){ addFig(p, 'Finished repair / condition left'); });
    // test sequence table
    var trows = '';
    S.log.forEach(function(l, i){
      if(l.step === 'Finding') return;
      trows += '<tr class="grp"><td colspan="4"><span class="n">' + (i + 1) + '</span> ' + esc(l.step) + ' <span class="t">' + esc(l.time) + '</span> → <b>' + esc(l.result) + '</b>' + (l.reading ? ' · Reading: ' + esc(l.reading) : '') + (l.note ? ' · Note: ' + esc(l.note) : '') + '</td></tr>';
      (l.tests || []).forEach(function(t){
        var r = t.result || '';
        trows += '<tr><td>' + esc(t.l) + (t.at ? '<div class="at">' + esc(t.at) + '</div>' : '') + '</td><td>' + esc(t.reading || (r === 'PASS' || r === 'FAIL' ? (r === 'PASS' ? 'OK' : 'Not OK') : '—')) + '</td><td>' + esc(t.spec || '') + '</td><td class="r ' + r.toLowerCase().replace(/\s/g, '') + '">' + esc(r) + '</td></tr>';
      });
    });
    var proc = procFor(S.cur);
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
      'body{font-family:Helvetica,Arial,sans-serif;color:#1b2430;font-size:12px;line-height:1.45;margin:0}' +
      '.hd{background:#0f1f33;color:#fff;padding:14px 20px;border-bottom:5px solid #eeb500}.hd .k{margin:0;font-size:10.5px;letter-spacing:.08em;text-transform:uppercase;color:#eeb500}.hd h1{margin:2px 0 0;font-size:19px}.hd p{margin:3px 0 0;color:#c9d5e3;font-size:11.5px}' +
      '.sec{padding:10px 20px}.sec h2{page-break-after:avoid;break-after:avoid;font-size:13.5px;color:#17304f;border-bottom:1px solid #dde3ea;padding-bottom:4px;margin:6px 0 8px}' +
      '.conc{background:#fff8ea;border-left:5px solid #eeb500;padding:10px 12px;margin:12px 20px 0}.conc b{display:block;margin-bottom:3px}' +
      'table{border-collapse:collapse;width:100%}table.kv td{padding:4px 6px;border-bottom:1px solid #eef2f6;vertical-align:top}table.kv td:first-child{color:#5d6b7c;width:170px}' +
      'table.tt th{background:#0f1f33;color:#fff;text-align:left;padding:5px 6px;font-size:11px}table.tt td{padding:5px 6px;border-bottom:1px solid #e5e9ef;vertical-align:top}' +
      'table.tt tr.grp td{background:#f1f4f8;font-size:11.5px}.at{color:#5d6b7c;font-size:10.5px}.t{color:#5d6b7c}' +
      '.r{font-weight:700;white-space:nowrap}.r.pass{color:#1f7a50}.r.fail{color:#c2410c}.r.nottested{color:#8a96a6;font-weight:400}' +
      '.n{display:inline-block;background:#0f1f33;color:#fff;border-radius:99px;min-width:18px;text-align:center;font-size:10.5px;padding:0 5px}' +
      'ol,ul{margin:4px 0 0;padding-left:18px}li{margin-bottom:3px}' +
      '.photos figure{display:inline-block;width:48%;margin:0 1% 8px;vertical-align:top}.photos img{width:100%;max-height:280px;object-fit:contain;background:#f6f8fb;border-radius:4px}.photos figcaption{font-size:10.5px;color:#5d6b7c}' +
      '</style></head><body>' +
      '<div class="hd"><p class="k">ElectricAce field diagnostic &amp; service notes</p><h1>' + esc(head) + '</h1><p>' + esc(sub || titles) + '</p></div>' +
      '<div class="conc"><b>Diagnostic conclusion &amp; required repair</b>' + esc(S.conclusion || autoConclusion()).replace(/\n/g, '<br>') + (S.parts ? '<br><b style="display:inline">Part(s):</b> ' + esc(S.parts) : '') + '<br><b style="display:inline">Status:</b> ' + esc(S.status || '—') + '</div>' +
      '<div class="sec"><h2>1. Job</h2>' + kv([['Customer', j.customer], ['Service address', j.address + (j.gps ? ' (GPS ' + j.gps + ')' : '')], ['Technician', j.tech], ['Date', d.toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric', year:'numeric'}) + ', started ' + d.toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'})], ['Complaint', j.complaint], ['Error code', S.code ? S.code.brand + ' ' + S.code.code + ': ' + S.code.name : ''], ['Tests run', titles]]) + '</div>' +
      '<div class="sec keep"><h2>2. Equipment &amp; nameplate specifications</h2>' + kv([['Manufacturer &amp; series'.replace('&amp;', '&'), [u.brand, u.series].filter(Boolean).join(' — ')], ['Model No.', u.model], ['Serial No.', u.serial], ['Electrical', u.volts], ['MCA / rated amps', u.mca], ['Max breaker (MOCP)', u.mocp], ['Refrigerant / charge', [u.refrigerant, u.charge].filter(Boolean).join(' • ')], ['Rated output', u.kw], ['Equipment / location', j.equip]]) + '</div>' +
      '<div class="sec"><h2>3. Fault symptom &amp; diagnostic test sequence</h2>' + (S.code ? '<p>' + esc(S.code.brand + ' code ' + S.code.code + ': ' + S.code.name + (S.code.check ? ' — ' + S.code.check : '')) + '</p>' : '') +
        '<table class="tt"><tr><th>Inspection / test point</th><th>Measured reading / observation</th><th>Expected spec</th><th>Result</th></tr>' + trows + '</table></div>' +
      '<div class="sec keep"><h2>4. Repair, parts &amp; work done</h2>' + kv([['Finding', f.t], ['Part number(s)', S.parts], ['Work done', S.work], ['Status', S.status]]) + (f.fix.length ? '<ul>' + f.fix.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
      (proc.length ? '<div class="sec keep"><h2>5. Repair &amp; verification procedure</h2><ol>' + proc.map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ol></div>' : '') +
      (figs.length ? '<div class="sec"><h2>' + (proc.length ? '6' : '5') + '. Field diagnostic documentation</h2><div class="photos">' + figs.join('') + '</div></div>' : '') +
      '<div class="sec" style="color:#5d6b7c;font-size:10.5px">ElectricAce · 845.232.2135 · electricace.com · Sent from the Staff Wiki</div></body></html>';
  }
  function equipHtml(){
    if(!INTAKE || !S.intake) return '';
    var figs = [];
    SHOTS.forEach(function(sh){ (S.intake[sh[0]] || []).forEach(function(p){ figs.push('<figure><img src="' + p + '"><figcaption>' + esc(sh[1]) + '</figcaption></figure>'); }); });
    return figs.length ? '<div class="sec keep"><h2>Equipment</h2><div class="photos">' + figs.join('') + '</div></div>' : '';
  }
  function reportText(){
    var j = S.job, f = S.finding || {t:'—'};
    var tl = allTests().map(function(t){ return '  - ' + t.l + ': ' + (t.reading || '') + ' [' + t.result + '] (expected ' + t.spec + ')'; });
    return ['DIAGNOSTIC CONCLUSION: ' + (S.conclusion || autoConclusion()), S.parts ? 'Part(s): ' + S.parts : '', '', 'TEST POINTS'].concat(tl).concat(['', 'TROUBLESHOOTING VISIT', 'Customer: ' + (j.customer || '—'), 'Address: ' + j.address + (j.gps ? ' (GPS ' + j.gps + ')' : ''), 'Technician: ' + j.tech, 'Equipment: ' + (j.equip || '—'), (S.unit && S.unit.brand ? 'Unit: ' + [S.unit.brand, S.unit.series, S.unit.model, S.unit.serial, S.unit.refrigerant].filter(Boolean).join(' / ') : ''), 'Complaint: ' + (j.complaint || '—'), '',
      (INTAKE && S.intake ? 'Equipment photos: data plate ' + S.intake.plate.length + ', equipment ' + S.intake.equip.length + ', problem ' + S.intake.issue.length : ''), '',
      'RESULT: ' + f.t, 'Status: ' + (S.status || '—'), 'Work done: ' + (S.work || '—'), '', 'TEST LOG'].concat(
      S.log.map(function(l, i){ return (i + 1) + '. ' + l.step + ' [' + l.time + ']\n   → ' + l.result + (l.reading ? '\n   Reading: ' + l.reading : '') + (l.note ? '\n   Note: ' + l.note : '') + (l.photos && l.photos.length ? '\n   Photos: ' + l.photos.length : ''); })
    )).concat(['', 'The full report with photos is attached as a PDF.']).join('\n');
  }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function reencode(src, w, q){
    return new Promise(function(res){ var im = new Image(); im.onload = function(){ var k = Math.min(1, w / Math.max(im.width, im.height)); var c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; im.onerror = function(){ res(src); }; im.src = src; });
  }
  async function renderPdf(html, scale, jq){
    var fr = document.createElement('iframe');
    fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
    fr.style.cssText = 'position:fixed;left:-12000px;top:0;width:816px;height:1056px;border:0;';
    fr.srcdoc = html.replace('</head>', '<script src="' + H2P + '"><\/script></head>');
    document.body.appendChild(fr);
    try{
      await new Promise(function(res, rej){ fr.onload = res; setTimeout(function(){ rej(new Error('Report timed out')); }, 30000); });
      var w = fr.contentWindow, doc = fr.contentDocument;
      for(var i = 0; i < 150 && !w.html2pdf; i++) await sleep(100);
      if(!w.html2pdf) throw new Error('PDF tool could not load (no signal?)');
      await Promise.all(Array.prototype.map.call(doc.images, function(im){ return im.complete ? 0 : new Promise(function(r){ im.onload = im.onerror = r; setTimeout(r, 8000); }); }));
      var opts = w.JSON.parse(JSON.stringify({margin:[24,20,30,20], image:{type:'jpeg', quality:jq}, html2canvas:{scale:scale, backgroundColor:'#ffffff', windowWidth:816, logging:false},
        jsPDF:{unit:'pt', format:'letter', orientation:'portrait', compress:true}, pagebreak:{mode:['css','legacy'], avoid:['.keep','.it','figure','tr','.find','h2']}}));
      return await w.html2pdf().set(opts).from(doc.body).outputPdf('blob');
    } finally { fr.remove(); }
  }
  async function makePdf(){
    var html = reportHtml(), b = await renderPdf(html, 1.6, 0.82);
    var tries = [[900, .6, 1.4, .7], [700, .5, 1.2, .6], [520, .45, 1, .55]];
    for(var i = 0; b.size > LIMIT && i < tries.length; i++){
      var t = tries[i], parts = html.split(/(src="data:image\/jpeg;base64,[^"]+")/);
      for(var k = 1; k < parts.length; k += 2) parts[k] = 'src="' + await reencode(parts[k].slice(5, -1), t[0], t[1]) + '"';
      b = await renderPdf(parts.join(''), t[2], t[3]);
    }
    return b;
  }
  function fileName(){
    var a = (S.job.customer || S.job.address || 'visit').replace(/[^A-Za-z0-9 ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 40);
    return 'Troubleshooting-' + a + '-' + new Date().toISOString().slice(0, 10) + '.pdf';
  }
  async function submit(){
    var err = $('#tgErr', host), done = $('#tgDone', host), btn = $('#tgSend', host);
    err.textContent = ''; done.innerHTML = '';
    if(!S.status){ err.textContent = 'Choose a status before sending.'; $('#tgStat', host).focus(); return; }
    btn.disabled = true; btn.innerHTML = '<span class="spin"></span>Building the PDF…';
    var pdf = null;
    try{
      pdf = await makePdf();
      btn.innerHTML = '<span class="spin"></span>Sending to the office…';
      var fd = new FormData();
      fd.append('access_key', TROUBLE_KEY || OFFICE_KEY);
      if(!TROUBLE_KEY) fd.append('ccemail', TO);
      fd.append('subject', 'Troubleshooting: ' + (S.finding ? S.finding.t : '') + ' · ' + (S.job.customer || S.job.address));
      fd.append('from_name', 'ElectricAce Staff Wiki · ' + PAGE);
      fd.append('name', S.job.tech);
      fd.append('Customer', S.job.customer || '—');
      fd.append('Service address', S.job.address);
      fd.append('Status', S.status);
      fd.append('message', reportText());
      fd.append('botcheck', '');
      if(pdf.size <= LIMIT) fd.append('report', pdf, fileName());
      var ctrl = new AbortController(); var tm = setTimeout(function(){ ctrl.abort(); }, 60000);
      var r = await fetch('https://api.web3forms.com/submit', {method:'POST', body: fd, signal: ctrl.signal});
      clearTimeout(tm);
      var jr = await r.json().catch(function(){ return {}; });
      if(!r.ok || jr.success === false) throw new Error(jr.message || 'HTTP ' + r.status);
      var url = URL.createObjectURL(pdf);
      host.innerHTML = '<div class="tg-sent"><h2 class="tg-h">Sent to the office</h2><p>The report and photos went to ' + TO + '.' + (pdf.size > LIMIT ? ' The PDF was too large to attach, so the office got the written log. Download the PDF and email it.' : '') + '</p>' +
        '<a class="btn quiet" href="' + url + '" download="' + fileName() + '">Download a copy of the PDF</a> <button type="button" class="btn go" data-x>Back to the guide</button></div>';
      S = null; save();
      $('[data-x]', host).onclick = function(){ showGuide(false); };
      if(INTAKE){ clearP(); var old = document.querySelector('.tg-unitsec'); if(old) old.replaceWith(unitSection()); }
      EA.sendH(); EA.toTop();
    }catch(x){
      btn.disabled = false; btn.textContent = 'Try sending again';
      err.textContent = 'It didn’t send (' + x.message + '). Your test is saved on this phone. Check signal and try again.';
      if(pdf){ var u = URL.createObjectURL(pdf); done.innerHTML = '<a class="btn quiet" href="' + u + '" download="' + fileName() + '">Download the PDF instead</a> <span class="hint">and email it to ' + TO + '</span>'; }
      EA.sendH();
    }
  }

  window.EATrouble = {start: start, unit: function(){ return P.unit; }, identify: identify, readImage: readImage, lastPasses: function(){ return LASTP; }};

  // ---------- hook into the page ----------
  document.addEventListener('DOMContentLoaded', function(){
    mount();
    document.querySelectorAll('.ref details').forEach(function(d){
      if(!FLOWS[d.id]) return;
      var b = document.createElement('button'); b.type = 'button'; b.className = 'btn go tg-start'; b.textContent = '▶ Start step-by-step test';
      b.onclick = function(){
        var on = document.querySelector('.symptoms button.on');
        start(d.id, on && on.getAttribute('data-open') === d.id ? on.textContent : '');
      };
      var body = d.querySelector('.body'), sym = body.querySelector('.sym');
      body.insertBefore(b, sym ? sym.nextSibling : body.firstChild);
    });
    var other = document.getElementById('otherSym');
    if(other){
      document.getElementById('otherStart').onclick = function(){
        var t = other.value.trim();
        if(!t){ other.focus(); other.placeholder = 'Type the symptom first'; return; }
        start('general', t);
      };
      document.getElementById('otherFind').onclick = function(){
        var q = document.getElementById('find'), t = other.value.trim(); if(!q || !t) return other.focus();
        var words = t.toLowerCase().split(/\s+/).filter(function(w){ return w.length > 3; });
        var best = null, bestN = 0;
        document.querySelectorAll('.ref details').forEach(function(d){ var tx = d.textContent.toLowerCase(), n = words.filter(function(w){ return tx.indexOf(w) > -1; }).length; if(n > bestN){ bestN = n; best = d; } });
        q.value = ''; q.dispatchEvent(new Event('input'));
        if(best){ best.open = true; EA.sendH(); best.scrollIntoView({behavior:'smooth', block:'start'}); }
        else { other.value = ''; other.placeholder = 'No match. Start a general test instead.'; }
      };
    }
    if(INTAKE){
      var card0 = $('main .card'); card0.insertBefore(unitSection(), host.nextSibling);
      var sh2 = card0.querySelector('.symptoms h2'); if(sh2) sh2.textContent = '3. What are you seeing?';
    }
    var saved = load();
    if(saved && saved.flow && FLOWS[saved.flow] && (saved.log.length || saved.job.customer)){
      var bar = document.createElement('div'); bar.className = 'callout warn tg-resume';
      bar.innerHTML = '<b>Test in progress:</b> ' + esc(FLOWS[saved.flow].title) + (saved.job.address ? ' at ' + esc(saved.job.address) : '') + ' (' + saved.log.length + ' steps logged). ' +
        '<button type="button" class="btn go" data-r>Resume</button> <button type="button" class="btn quiet" data-d>Discard</button>';
      var card = $('main .card'); card.insertBefore(bar, host.nextSibling); refEls.push(bar);
      $('[data-r]', bar).onclick = function(){ S = saved; bar.remove(); if(S.finding && S.cur && node(S.flow, S.cur) && node(S.flow, S.cur).end) endScreen(node(S.flow, S.cur)); else if(S.cur) go(S.cur); else if(INTAKE && S.job.address && S.intake) intakeScreen(); else jobScreen(); showGuide(true); };
      $('[data-d]', bar).onclick = function(){ try{ localStorage.removeItem(SKEY); }catch(e){} bar.remove(); EA.sendH(); };
    }
  });
})();
