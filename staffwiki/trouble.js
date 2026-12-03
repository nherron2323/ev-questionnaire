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
  function prep(src){   // grayscale and stretch contrast so plate text reads better
    return new Promise(function(res){
      var im = new Image();
      im.onload = function(){
        var k = Math.min(2, 1800 / Math.max(im.width, im.height)), c = document.createElement('canvas');
        c.width = Math.round(im.width * k); c.height = Math.round(im.height * k);
        var g = c.getContext('2d'); g.drawImage(im, 0, 0, c.width, c.height);
        try{
          var d = g.getImageData(0, 0, c.width, c.height), a = d.data, lo = 255, hi = 0, i, v;
          for(i = 0; i < a.length; i += 4){ v = a[i] * .3 + a[i + 1] * .59 + a[i + 2] * .11; a[i] = v; if(v < lo) lo = v; if(v > hi) hi = v; }
          var span = Math.max(1, hi - lo);
          for(i = 0; i < a.length; i += 4){ v = (a[i] - lo) * 255 / span; a[i] = a[i + 1] = a[i + 2] = v; }
          g.putImageData(d, 0, 0);
        }catch(e){}
        res(c.toDataURL('image/jpeg', .9));
      };
      im.onerror = function(){ res(src); };
      im.src = src;
    });
  }
  // label words plates use for model and serial; the value can follow on the same line or sit on the next line
  var MODEL_LBL = /\b(?:MODEL|MOD)\s*(?:NO\.?|NUMBER|NUM|#)?\s*[:.\-]?|\bM\/N\s*[:.]?/;
  var SERIAL_LBL = /\b(?:SERIAL|SER)\s*(?:NO\.?|NUMBER|NUM|#)?\s*[:.\-]?|\bS\/N\s*[:.]?|\bSN\s*[:#.]/;
  var VAL = /([A-Z0-9][A-Z0-9\-\/\.]{3,})/;
  function cleanVal(v, serial){
    v = String(v || '').replace(/^[\-\/\.]+|[\-\/\.]+$/g, '');
    if(/^(NO|NUMBER|MODEL|SERIAL|TYPE|VOLTS?|AMPS?|HZ|PHASE|KW|MFG|DATE)$/.test(v)) return '';
    if(serial) v = v.replace(/O(?=\d)/g, '0').replace(/(\d)O/g, '$10');   // OCR reads 0 as O inside serials
    return v.length >= 4 ? v : '';
  }
  function labeled(lines, lbl, serial){
    for(var i = 0; i < lines.length; i++){
      var m = lines[i].match(lbl); if(!m) continue;
      var rest = lines[i].slice(m.index + m[0].length).trim();
      var v = (rest.match(VAL) || [])[1];
      if(!v && lines[i + 1]) v = (lines[i + 1].trim().match(VAL) || [])[1];
      v = cleanVal(v, serial); if(v) return v;
    }
    return '';
  }
  function identify(text){
    var t = String(text || '').toUpperCase().replace(/[‐-―]/g, '-').replace(/[|]/g, 'I');
    var lines = t.split(/\r?\n/).map(function(l){ return l.trim(); }).filter(Boolean);
    var out = {brand:'', series:'', model:'', serial:'', refrigerant:''};
    var rule = null;
    if(PL) for(var i = 0; i < PL.rules.length; i++){ if(PL.rules[i].test.test(t)){ rule = PL.rules[i]; break; } }
    out.model = labeled(lines, MODEL_LBL, false);
    out.serial = labeled(lines, SERIAL_LBL, true);
    if(!out.model && rule && rule.model){ var mm = t.match(rule.model); if(mm) out.model = mm[0]; }   // brand model pattern, no label
    if(out.serial && out.serial === out.model) out.serial = '';
    var rf = t.match(/R-?(410A|454B|32|22)\b/); if(rf) out.refrigerant = 'R-' + rf[1];
    if(rule){ out.brand = rule.brand; out.series = rule.series(t + ' ' + out.model); }
    return out;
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
  function seriesFor(brand){ var s = []; if(window.EA_CODES) EA_CODES.rows.forEach(function(r){ if(r[0] === brand && s.indexOf(r[1]) < 0) s.push(r[1]); }); return s; }
  function plateUi(box, st, persist){
    st = st || S; persist = persist || save;
    var u = st.unit || (st.unit = {brand:'', series:'', model:'', serial:'', refrigerant:'', status:''});
    var bl = brands();
    box.innerHTML = '<div class="tg-unit">' +
      '<p class="tg-ustat">' + (u.status ? esc(u.status) : 'Take the data plate photo and the brand and model are read automatically. You can also pick them yourself.') + '</p>' +
      '<div class="grid"><div class="full"><label class="f" for="tgBrand">Brand</label><select id="tgBrand"><option value="">Not sure / other</option>' + bl.map(function(b){ return '<option' + (b === u.brand ? ' selected' : '') + '>' + esc(b) + '</option>'; }).join('') + '</select></div>' +
      '<div><label class="f" for="tgModel">Model number</label><input id="tgModel" type="text" value="' + esc(u.model) + '" autocapitalize="characters"></div>' +
      '<div><label class="f" for="tgSerial">Serial number</label><input id="tgSerial" type="text" value="' + esc(u.serial) + '" autocapitalize="characters"></div>' +
      '<div class="full"><label class="f" for="tgRef">Refrigerant / fuel <span class="hint">(if shown)</span></label><input id="tgRef" type="text" value="' + esc(u.refrigerant) + '" autocapitalize="characters"></div>' +
      '<div class="full"><label class="f" for="tgSeries">Series / controller</label><input id="tgSeries" type="text" value="' + esc(u.series) + '" list="tgSeriesList"><datalist id="tgSeriesList">' + seriesFor(u.brand).map(function(x){ return '<option value="' + esc(x) + '">'; }).join('') + '</datalist></div></div>' +
      (u.brand ? '<p class="tg-uok">✓ Steps will include ' + esc(u.brand) + ' details and its error codes for each test.</p>' : '') + '</div>';
    var b = $('#tgBrand', box), mo = $('#tgModel', box), se = $('#tgSeries', box), sn = $('#tgSerial', box), rf = $('#tgRef', box);
    sn.oninput = function(){ u.serial = sn.value.trim(); done(); };
    rf.oninput = function(){ u.refrigerant = rf.value.trim(); done(); };
    var done = function(){ syncEquip(st); persist(); if(st === P) unitChanged(); };
    b.onchange = function(){ u.brand = b.value; var ss = seriesFor(u.brand); u.series = (ss.length === 1 || !u.series || ss.indexOf(u.series) < 0) ? (ss[0] || '') : u.series; u.status = u.brand ? 'Brand set by hand.' : ''; done(); plateUi(box, st, persist); EA.sendH(); };
    mo.oninput = function(){ u.model = mo.value.trim(); done(); };
    se.oninput = function(){ u.series = se.value.trim(); done(); };
  }
  function syncEquip(st){
    st = st || S; var u = st.unit; if(!u || !st.job) return;
    var auto = [u.brand, u.model, u.series && '(' + u.series + ')', u.serial && 'S/N ' + u.serial].filter(Boolean).join(' ');
    if(!st.job.equip || st.job.equipAuto === st.job.equip){ st.job.equip = auto; st.job.equipAuto = auto; }
  }
  async function readPlate(box, st, persist){
    st = st || S; persist = persist || save;
    var src = st.intake.plate[st.intake.plate.length - 1]; if(!src) return;
    var u = st.unit || (st.unit = {brand:'', series:'', model:'', serial:'', refrigerant:'', status:''});
    u.status = 'Reading the data plate…'; plateUi(box, st, persist); EA.sendH();
    try{
      var T = await loadOcr(), img = await prep(src);
      var r = await T.recognize(img, 'eng');
      var found = identify(r && r.data ? r.data.text : '');
      ['model', 'serial', 'refrigerant'].forEach(function(k){ if(found[k]) u[k] = found[k]; });
      if(found.brand){ u.brand = found.brand; u.series = found.series; }
      if(found.brand === 'Briggs & Stratton') found.hint = ' Check the display: FC_# codes = Home Generator System, named alarms = GC-1030. Set the series below.';
      var got = [found.model && 'model ' + found.model, found.serial && 'serial ' + found.serial].filter(Boolean).join(', ');
      u.status = found.brand ? 'Read from the plate: ' + found.brand + (got ? ', ' + got : '') + '. Check it’s right.' + (!found.serial ? ' Serial not read; type it in.' : '') + (found.hint || '') :
        (got ? 'Read ' + got + ' but not the brand. Pick the brand below.' : 'Couldn’t read the plate. Pick the brand below and type the model and serial, or retake the photo closer and without glare.');
    }catch(e){ u.status = 'Couldn’t read the plate here (' + e.message + '). Pick the brand below.'; }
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
        (l.photos && l.photos.length ? '<div class="tg-mini">' + l.photos.map(function(p){ return '<img alt="" src="' + p + '">'; }).join('') + '</div>' : '') + '</li>';
    }).join('') + '</ol></div>';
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
      '<div class="tg-ph"></div>' +
      (n.read ? '<label class="f" for="tgRead">' + esc(n.read) + '</label><input id="tgRead" type="text" inputmode="decimal" class="tg-in">' : '') +
      '<label class="f" for="tgNote">Notes <span class="hint">(optional)</span></label><input id="tgNote" type="text" class="tg-in">' +
      '<p class="tg-q">' + esc(n.q || 'Result') + '</p><div class="tg-opts"></div><div class="err" id="tgErr"></div></div>' + logHtml();
    if(n.photo) $('.tg-ph', host).appendChild(photoBox(n.photo, S.pending, save));
    if(S.draft && S.draft.id === id){ if($('#tgRead', host)) $('#tgRead', host).value = S.draft.read || ''; $('#tgNote', host).value = S.draft.note || ''; }
    var keepDraft = function(){ S.draft = {id: id, read: $('#tgRead', host) ? $('#tgRead', host).value : '', note: $('#tgNote', host).value}; save(); };
    host.querySelectorAll('.tg-in').forEach(function(el){ el.oninput = keepDraft; });
    var box = $('.tg-opts', host);
    n.opts.forEach(function(o){
      var b = document.createElement('button'); b.type = 'button'; b.className = 'tg-opt'; b.textContent = o[0];
      b.onclick = function(){
        if(n.photo && !S.pending.length && !warned){ warned = true; $('#tgErr', host).textContent = 'No photo yet. Take the photo, or tap your answer again to go on without it.'; EA.sendH(); return; }
        S.log.push({id: id, flow: S.flow, step: n.t, result: o[0], reading: $('#tgRead', host) ? $('#tgRead', host).value.trim() : '', note: $('#tgNote', host).value.trim(), photos: S.pending.slice(), photoLabel: n.photo || '', time: now()});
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
      (n.next ? '<button type="button" class="btn quiet tg-next" data-next>Continue with: ' + esc(FLOWS[n.next].title) + ' →</button>' : '') +
      '</div>' +
      '<div class="tg-close"><h3>Close out the visit</h3>' +
      '<label class="f" for="tgWork">Work done</label><textarea id="tgWork" placeholder="What you repaired, replaced or adjusted"></textarea>' +
      '<label class="f" for="tgStat">Status</label><select id="tgStat"><option value="">Choose…</option><option>Fixed on this visit</option><option>Made safe, needs return visit</option><option>Needs a quote</option><option>Referred to utility</option><option>Referred to HVAC tech</option><option>Referred to manufacturer</option><option>Customer declined repair</option><option>No fault found</option></select>' +
      '<div class="tg-ph"></div>' +
      '<button type="button" class="btn go tg-wide tg-send" id="tgSend">Submit PDF of this visit to the office</button>' +
      '<p class="hint tg-to">Emails the report with all photos to ' + TO + '.</p><div class="err" id="tgErr" role="alert"></div><div id="tgDone"></div></div>' + logHtml();
    $('.tg-ph', host).appendChild(photoBox('Photo of the finished repair or the condition you’re leaving', S.endPhotos, save));
    var w = $('#tgWork', host), st = $('#tgStat', host);
    w.value = S.work || ''; st.value = S.status || '';
    w.oninput = function(){ S.work = w.value; save(); }; st.onchange = function(){ S.status = st.value; save(); };
    S.finding = {t: n.t, fix: n.fix || []}; save();
    $('[data-back]', host).onclick = back;
    if(n.next) $('[data-next]', host).onclick = function(){
      S.log.push({id: S.cur, flow: S.flow, step: 'Finding', result: n.t, reading:'', note:'', photos: [], time: now()});
      S.flow = n.next; S.chain.push(n.next); S.finding = null; go(FLOWS[n.next].start);
    };
    $('#tgSend', host).onclick = submit;
    EA.sendH(); EA.toTop();
  }

  function back(){
    var last = S.log.pop(); S.finding = null;
    if(last.flow) S.flow = last.flow;
    if(last.step === 'Finding'){ S.chain.pop(); S.pending = []; S.draft = null; }
    else { S.pending = last.photos || []; S.draft = {id: last.id, read: last.reading, note: last.note}; }
    go(last.id);
  }
  function quit(){
    if(S && S.log.length && !confirmQuit()) return;
    S = null; save(); showGuide(false);
  }
  function confirmQuit(){ return window.confirm('Leave this test? The steps you logged will be cleared.'); }

  // ---------- report ----------
  function reportHtml(){
    var j = S.job, d = new Date(S.started);
    var titles = S.chain.map(function(c){ return FLOWS[c].title; }).join(' → ');
    var rows = S.log.map(function(l, i){
      var head = i === 0 ? '<div class="keep"><h2>Test log</h2>' : '', tail = i === 0 ? '</div>' : '';
      return head + '<div class="it"><div class="ih"><span class="n">' + (i + 1) + '</span><b>' + esc(l.step) + '</b><span class="t">' + esc(l.time) + '</span></div>' +
        '<div class="ir">Result: <b>' + esc(l.result) + '</b></div>' + (l.reading ? '<div>Reading: ' + esc(l.reading) + '</div>' : '') + (l.note ? '<div>Note: ' + esc(l.note) + '</div>' : '') +
        (l.photos && l.photos.length ? '<div class="photos">' + l.photos.map(function(p){ return '<figure><img src="' + p + '"><figcaption>' + esc(l.photoLabel) + '</figcaption></figure>'; }).join('') + '</div>' : '') + '</div>' + tail;
    }).join('');
    var f = S.finding || {t:'—', fix:[]};
    return '<!DOCTYPE html><html><head><meta charset="utf-8"><style>' +
      'body{font-family:Helvetica,Arial,sans-serif;color:#1b2430;font-size:12.5px;line-height:1.45;margin:0}' +
      '.hd{background:#0f1f33;color:#fff;padding:16px 20px;border-bottom:5px solid #eeb500}.hd h1{margin:0;font-size:20px}.hd p{margin:3px 0 0;color:#c9d5e3}' +
      '.sec{padding:12px 20px}.sec h2{page-break-after:avoid;break-after:avoid}.sec h2{font-size:14px;text-transform:uppercase;letter-spacing:.05em;color:#17304f;border-bottom:1px solid #dde3ea;padding-bottom:4px;margin:6px 0 10px}' +
      'table.kv{border-collapse:collapse;width:100%}table.kv td{padding:4px 6px;border-bottom:1px solid #eef2f6;vertical-align:top}table.kv td:first-child{color:#5d6b7c;width:150px}' +
      '.find{background:#fff8ea;border-left:4px solid #eeb500;padding:10px 12px}.find b{font-size:15px}' +
      '.it{border:1px solid #dde3ea;border-radius:8px;padding:8px 10px;margin-bottom:8px}.ih{display:flex;gap:8px;align-items:baseline}.ih .t{margin-left:auto;color:#5d6b7c}' +
      '.n{display:inline-block;background:#0f1f33;color:#fff;border-radius:99px;min-width:20px;text-align:center;font-size:11px;padding:1px 6px}' +
      '.photos{margin-top:6px}.photos figure{display:inline-block;width:48%;margin:0 1% 6px;vertical-align:top}.photos img{width:100%;max-height:300px;object-fit:contain;background:#f6f8fb;border-radius:4px}.photos figcaption{font-size:10.5px;color:#5d6b7c}' +
      'ul{margin:4px 0 0;padding-left:18px}</style></head><body>' +
      '<div class="hd"><h1>ElectricAce troubleshooting visit</h1><p>' + esc(PAGE) + ' · ' + esc(titles) + '</p></div>' +
      '<div class="sec"><h2>Job</h2><table class="kv">' +
      [['Customer', j.customer], ['Service address', j.address + (j.gps ? ' (GPS ' + j.gps + ')' : '')], ['Technician', j.tech], ['Date', d.toLocaleDateString('en-US', {weekday:'short', month:'short', day:'numeric', year:'numeric'}) + ', started ' + d.toLocaleTimeString('en-US', {hour:'numeric', minute:'2-digit'})], ['Equipment / location', j.equip], ['Unit (from data plate)', S.unit && S.unit.brand ? [S.unit.brand, S.unit.series, S.unit.model && 'model ' + S.unit.model, S.unit.serial && 'serial ' + S.unit.serial, S.unit.refrigerant].filter(Boolean).join(' \u00b7 ') : ''], ['Error code', S.code ? S.code.brand + ' ' + S.code.code + ': ' + S.code.name : ''], ['Complaint', j.complaint]]
        .map(function(r){ return '<tr><td>' + r[0] + '</td><td>' + esc(r[1] || '—') + '</td></tr>'; }).join('') + '</table></div>' +
      equipHtml() +
      '<div class="sec"><h2>Result</h2><div class="find"><b>' + esc(f.t) + '</b>' + (f.fix.length ? '<ul>' + f.fix.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
      '<table class="kv" style="margin-top:8px"><tr><td>Status</td><td><b>' + esc(S.status || '—') + '</b></td></tr><tr><td>Work done</td><td>' + esc(S.work || '—').replace(/\n/g, '<br>') + '</td></tr></table>' +
      (S.endPhotos.length ? '<div class="photos">' + S.endPhotos.map(function(p){ return '<figure><img src="' + p + '"><figcaption>Finished repair / condition left</figcaption></figure>'; }).join('') + '</div>' : '') + '</div>' +
      '<div class="sec">' + rows + '</div>' +
      '<div class="sec" style="color:#5d6b7c;font-size:11px">ElectricAce · 845.232.2135 · electricace.com · Sent from the Staff Wiki</div></body></html>';
  }
  function equipHtml(){
    if(!INTAKE || !S.intake) return '';
    var figs = [];
    SHOTS.forEach(function(sh){ (S.intake[sh[0]] || []).forEach(function(p){ figs.push('<figure><img src="' + p + '"><figcaption>' + esc(sh[1]) + '</figcaption></figure>'); }); });
    return figs.length ? '<div class="sec keep"><h2>Equipment</h2><div class="photos">' + figs.join('') + '</div></div>' : '';
  }
  function reportText(){
    var j = S.job, f = S.finding || {t:'—'};
    return ['TROUBLESHOOTING VISIT', 'Customer: ' + (j.customer || '—'), 'Address: ' + j.address + (j.gps ? ' (GPS ' + j.gps + ')' : ''), 'Technician: ' + j.tech, 'Equipment: ' + (j.equip || '—'), (S.unit && S.unit.brand ? 'Unit: ' + [S.unit.brand, S.unit.series, S.unit.model, S.unit.serial, S.unit.refrigerant].filter(Boolean).join(' / ') : ''), 'Complaint: ' + (j.complaint || '—'), '',
      (INTAKE && S.intake ? 'Equipment photos: data plate ' + S.intake.plate.length + ', equipment ' + S.intake.equip.length + ', problem ' + S.intake.issue.length : ''), '',
      'RESULT: ' + f.t, 'Status: ' + (S.status || '—'), 'Work done: ' + (S.work || '—'), '', 'TEST LOG'].concat(
      S.log.map(function(l, i){ return (i + 1) + '. ' + l.step + ' [' + l.time + ']\n   → ' + l.result + (l.reading ? '\n   Reading: ' + l.reading : '') + (l.note ? '\n   Note: ' + l.note : '') + (l.photos && l.photos.length ? '\n   Photos: ' + l.photos.length : ''); })
    ).concat(['', 'The full report with photos is attached as a PDF.']).join('\n');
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

  window.EATrouble = {start: start, unit: function(){ return P.unit; }, identify: identify};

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
