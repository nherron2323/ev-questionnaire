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
  // ---------- photo store: photos live in IndexedDB (lots of room); localStorage keeps only small references ----------
  // (localStorage holds about 5 MB; a test with photos used to overflow it, so the saved test lost its photos and
  //  could come back broken after the phone slept and the browser reloaded the page)
  var PDB = (function(){
    var ok = !!window.indexedDB, dbp = null;
    function db(){ return dbp || (dbp = new Promise(function(res, rej){ var r = indexedDB.open('ea-photos', 1); r.onupgradeneeded = function(){ r.result.createObjectStore('p'); }; r.onsuccess = function(){ res(r.result); }; r.onerror = function(){ ok = false; rej(r.error); }; })); }
    function tx(mode, fn){ return db().then(function(d){ return new Promise(function(res){ var t = d.transaction('p', mode), st = t.objectStore('p'), out = fn(st); t.oncomplete = function(){ res(out && out.result); }; t.onerror = t.onabort = function(){ res(null); }; }); }).catch(function(){ return null; }); }
    return {
      ok: function(){ return ok; },
      put: function(k, v){ return tx('readwrite', function(st){ st.put({v: v, t: Date.now()}, k); }); },
      get: function(k){ return tx('readonly', function(st){ return st.get(k); }).then(function(r){ return r ? r.v : null; }); },
      prune: function(days){ var cut = Date.now() - days * 864e5; return tx('readwrite', function(st){ var c = st.openCursor(); c.onsuccess = function(){ var cur = c.result; if(!cur) return; if(!cur.value || cur.value.t < cut) cur.delete(); cur.continue(); }; }); }
    };
  })();
  var REF = new Map();
  function pack(obj){
    if(!PDB.ok()) return JSON.stringify(obj);
    return JSON.stringify(obj, function(k, v){
      if(typeof v === 'string' && v.length > 1500 && v.indexOf('data:image') === 0){
        var id = REF.get(v);
        if(!id){ id = 'p' + Date.now().toString(36) + Math.random().toString(36).slice(2, 8); REF.set(v, id); PDB.put(id, v); }
        return 'idb:' + id;
      }
      return v;
    });
  }
  function unpack(o){   // swap 'idb:' references back to the photos
    var jobs = [];
    (function walk(x){
      if(Array.isArray(x)){ for(var i = 0; i < x.length; i++){ if(typeof x[i] === 'string' && x[i].indexOf('idb:') === 0){ (function(arr, j, id){ jobs.push(PDB.get(id).then(function(v){ arr[j] = v; if(v) REF.set(v, id); })); })(x, i, x[i].slice(4)); } else walk(x[i]); } }
      else if(x && typeof x === 'object'){ Object.keys(x).forEach(function(k){ var v = x[k]; if(typeof v === 'string' && v.indexOf('idb:') === 0) jobs.push(PDB.get(v.slice(4)).then(function(d){ x[k] = d; if(d) REF.set(d, v.slice(4)); })); else walk(v); }); }
    })(o);
    return Promise.all(jobs).then(function(){
      (function clean(x){ if(Array.isArray(x)){ for(var i = x.length - 1; i >= 0; i--){ if(x[i] === null && typeof x[i] !== 'number') x.splice(i, 1); else clean(x[i]); } } else if(x && typeof x === 'object') Object.keys(x).forEach(function(k){ clean(x[k]); }); })(o);
      return o;
    });
  }
  function save(){
    if(!S) { try{ localStorage.removeItem(SKEY); }catch(e){} return; }
    S.savedAt = Date.now();
    try{ localStorage.setItem(SKEY, pack(S)); }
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
    } else if(P.unit){   // a plate sent here from Scan a data plate: use it for this visit only
      S.unit = JSON.parse(JSON.stringify(P.unit)); S.intake = JSON.parse(JSON.stringify(P.intake)); syncEquip(S);
      P.unit = null; P.intake = {plate:[], equip:[], issue:[]}; saveP();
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
      if(INTAKE && !S.intakeDone) intakeScreen(); else go(enterBook());
    };
    showGuide(true);
  }

  // ---------- data plate: read brand / series / model ----------
  var PL = window.EA_PLATES ? (/generator/i.test(PAGE) ? EA_PLATES.gen : EA_PLATES.hvac) : null;
  var OCRX = window.EAPlateOCR ? EAPlateOCR(PL) : null;
  var identify = function(t, h){ return OCRX.identify(t, h); }, readImage = function(a, b, c, d){ return OCRX.readImage(a, b, c, d); };
  var RAW = {file: null, at: 0}, BUSY = false;
  // ---------- unit for this page (photos + data plate), shared by every test started here ----------
  var PKEY = 'ea-unit-' + location.pathname.split('/').pop();
  var P = (function(){ try{ return JSON.parse(localStorage.getItem(PKEY) || 'null'); }catch(e){ return null; } })() || {};
  P.intake = P.intake || {plate:[], equip:[], issue:[]}; P.unit = P.unit || null;
  var PREADY = unpack(P).then(function(){ var box = document.querySelector('.tg-unitsec'); if(box && box.parentNode && window.__eaUnitRefresh) window.__eaUnitRefresh(); });
  if(P.unit && P.unit.reidentify && P.unit.ocrText && OCRX){   // plate handed over from another page: read its text with this page's brands
    var ri = identify(P.unit.ocrText), pu = P.unit; delete pu.reidentify;
    pu.brand = ri.brand || pu.brand || ''; pu.series = ri.series || '';
    ['model', 'serial', 'refrigerant', 'volts', 'mca', 'mocp', 'charge', 'kw', 'fuel', 'dual', 'kwLP', 'kwNG', 'kwDiesel', 'ampsLP', 'ampsNG', 'amps'].forEach(function(k){ if(ri[k] && !pu[k]) pu[k] = ri[k]; });
    pu.other = null; pu.status = (pu.brand ? 'Plate brought over: ' + pu.brand + '. ' : 'Plate brought over. Pick the brand below. ') + 'Check the model and serial, or tap Read again.';
  }
  function saveP(){
    try{ localStorage.setItem(PKEY, pack(P)); }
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
      (GENP ? '<div><label class="f" for="tgFuel">Fuel</label><select id="tgFuel"><option value="">Pick the fuel</option>' + ['LP', 'NG', 'Diesel'].map(function(f){ return '<option value="' + f + '"' + (u.fuel === f ? ' selected' : '') + '>' + {LP:'LP (propane)', NG:'NG (natural gas)', Diesel:'Diesel'}[f] + '</option>'; }).join('') + '</select>' + (u.dual && !u.fuel ? '<p class="hint">Plate lists both LP and NG ratings. Pick what it\u2019s running on.</p>' : '') + '</div>'
        : '<div><label class="f" for="tgRef">Refrigerant</label><input id="tgRef" type="text" value="' + esc(u.refrigerant) + '" autocapitalize="characters"></div>') +
      '<div><label class="f" for="tgVolts">Voltage / phase</label><input id="tgVolts" type="text" value="' + esc(u.volts) + '"></div>' +
      '<div><label class="f" for="tgMca">' + (GENP ? 'Rated amps' : 'MCA (min. circuit amps)') + '</label><input id="tgMca" type="text" value="' + esc(GENP ? genAmps(u) : u.mca) + '"></div>' +
      '<div><label class="f" for="tgMocp">' + (GENP ? 'Generator main breaker' : 'Max breaker (MOCP)') + '</label><input id="tgMocp" type="text" value="' + esc(u.mocp) + '"></div>' +
      '<div class="full"><label class="f" for="tgCharge">' + (/generator/i.test(PAGE) ? 'Rated kW' : 'Factory charge') + '</label><input id="tgCharge" type="text" value="' + esc(/generator/i.test(PAGE) ? u.kw : u.charge) + '"></div>' +
      (window.EA_CODES && EA_CODES.controllers && EA_CODES.controllers[u.brand] ?
        '<div class="full"><label class="f" for="tgSeries">Controller <span class="hint">(look at the panel)</span></label><select id="tgSeries"><option value="">Pick the controller</option>' + EA_CODES.controllers[u.brand].map(function(x){ return '<option' + (x === u.series ? ' selected' : '') + '>' + esc(x) + '</option>'; }).join('') + '</select>' + (EA_CODES.hints && EA_CODES.hints[u.brand] ? '<p class="hint">' + esc(EA_CODES.hints[u.brand]) + '</p>' : '') + '</div>' :
        '<div class="full"><label class="f" for="tgSeries">Series / controller</label><input id="tgSeries" type="text" value="' + esc(u.series) + '" list="tgSeriesList"><datalist id="tgSeriesList">' + seriesFor(u.brand).map(function(x){ return '<option value="' + esc(x) + '">'; }).join('') + '</datalist></div></div>') +
      (u.brand ? '<p class="tg-uok">✓ Steps will include ' + esc(u.brand) + ' details and its error codes for each test.</p>' : '') +
      (st.intake && st.intake.plate.length && !BUSY ? '<div class="tg-ocrbar"><button type="button" class="btn quiet" data-crop>\u2702 Box in the label and read again</button><button type="button" class="btn quiet" data-reread>\u21bb Read again</button></div><div class="tg-crop" hidden></div>' : '') +
      (u.other ? '<p class="tg-wrong">This looks like a <b>' + esc(u.other.label.toLowerCase()) + '</b> plate, not this page\u2019s equipment. <button type="button" class="btn quiet" data-move>Open the right page with this plate \u2192</button></p>' : '') +
      (u.ocrText ? '<details class="tg-ocrtext"><summary>What the camera read</summary><pre>' + esc(u.ocrText) + '</pre></details>' : '') + '</div>';
    var b = $('#tgBrand', box), mo = $('#tgModel', box), se = $('#tgSeries', box), sn = $('#tgSerial', box), rf = $('#tgRef', box);
    sn.oninput = function(){ u.serial = sn.value.trim(); done(); };
    if(rf) rf.oninput = function(){ u.refrigerant = rf.value.trim(); done(); };
    var fu = $('#tgFuel', box); if(fu) fu.onchange = function(){ u.fuel = fu.value; if(u['kw' + u.fuel]) u.kw = u['kw' + u.fuel]; if(u.ampsLP || u.ampsNG || u.ampsDiesel) u.amps = u['amps' + u.fuel] || ''; done(); plateUi(box, st, persist); };
    [['tgVolts', 'volts'], ['tgMca', GENP ? 'amps' : 'mca'], ['tgMocp', 'mocp'], ['tgCharge', GENP ? 'kw' : 'charge']].forEach(function(x){ var el = $('#' + x[0], box); el.oninput = function(){ u[x[1]] = el.value.trim(); done(); }; });
    var done = function(){ syncEquip(st); persist(); if(st === P) unitChanged(); };
    b.onchange = function(){ u.brand = b.value; var ss = seriesFor(u.brand); u.series = ss.indexOf(u.series) >= 0 ? u.series : (ss.length === 1 || !(window.EA_CODES && EA_CODES.controllers && EA_CODES.controllers[u.brand]) ? (ss[0] || '') : ''); u.status = u.brand ? 'Brand set by hand.' : ''; done(); plateUi(box, st, persist); EA.sendH(); };
    mo.oninput = function(){ u.model = mo.value.trim(); done(); };
    box.querySelectorAll('[data-chip]').forEach(function(c){ c.onclick = function(){ var k = c.getAttribute('data-chip'); u[k] = c.getAttribute('data-v'); if(k === 'model' && u.brand){ var r = PL && PL.rules.filter(function(x){ return x.brand === u.brand; })[0]; if(r) u.series = r.series(u.model) || u.series; } done(); plateUi(box, st, persist); }; });
    var mv = $('[data-move]', box); if(mv) mv.onclick = function(){ var nu = JSON.parse(JSON.stringify(u)); var o = nu.other; nu.other = null; nu.reidentify = true; EAPlateHandoff(o.page, nu, st.intake.plate[st.intake.plate.length - 1]); };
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
  var GENP = /generator/i.test(PAGE);
  function genAmps(u){ return u.fuel && (u.ampsLP || u.ampsNG || u.ampsDiesel) ? (u['amps' + u.fuel] || '') : (u.amps || ''); }
  function syncEquip(st){
    st = st || S; var u = st.unit; if(!u || !st.job) return;
    var auto = [u.brand, u.model, u.series && '(' + u.series + ')', u.serial && 'S/N ' + u.serial, u.kw && u.fuel ? '\u00b7 ' + u.kw + ' ' + u.fuel : ''].filter(Boolean).join(' ');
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
      ['model', 'serial', 'refrigerant', 'volts', 'mca', 'mocp', 'charge', 'kw', 'fuel', 'dual', 'kwLP', 'kwNG', 'kwDiesel', 'ampsLP', 'ampsNG', 'amps'].forEach(function(k){ if(found[k]) u[k] = found[k]; else if(!crop) u[k] = ''; });   // a fresh read replaces the last plate's values
      if(found.brand){ u.brand = found.brand; if(found.series || !u.series) u.series = found.series; }
      u.cand = {model: found.cand.model.slice(0, 4).map(function(x){ return x.v; }), serial: found.cand.serial.slice(0, 4).map(function(x){ return x.v; })};
      u.ocrText = String(found.text || '').trim().slice(0, 2500);
      var kind = OCRX.classify(found.text || ''), here = location.pathname.split('/').pop();
      u.other = kind.type && kind.page && kind.page !== here && !(found.brand && kind.type !== 'transfer' && kind.page.indexOf(/generator/i.test(PAGE) ? 'generator' : 'hvac') < 0 && kind.score < 4) ? {label: kind.label, page: kind.page} : null;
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
      go(enterBook());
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
    var br = S.unit && S.unit.brand, fu = S.unit && S.unit.fuel;
    return list.filter(function(t){ return !t.only || t.only === br; }).map(function(t){ var o = {}; for(var k in t) if(k !== 'brand' && k !== 'fuel' && k !== 'only') o[k] = t[k]; if(br && t.brand && t.brand[br]) for(var k2 in t.brand[br]) o[k2] = t.brand[br][k2]; if(fu && t.fuel && t.fuel[fu]) for(var k3 in t.fuel[fu]) o[k3] = t.fuel[fu][k3]; delete o.gs; if(t.gs && window.EA_GENSPEC){ var g = EA_GENSPEC.value(t.gs, S.unit); if(g){ if(g.min != null || g.max != null){ delete o.min; delete o.max; if(o.type === 'info') delete o.type; } for(var k4 in g) o[k4] = g[k4]; } } return o; });
  }
  function grade(t, v){
    v = String(v == null ? '' : v).trim(); if(!v) return '';
    if(t.type === 'check') return v === 'PASS' || v === 'FAIL' ? v : '';
    if(t.type === 'info') return 'Recorded';
    var x = /^OL\b|^O\.L|open/i.test(v) ? Infinity : parseFloat(v.replace(/[^0-9.\-]/g, ''));
    if(isNaN(x)) return '';
    if(t.min == null && t.max == null) return 'Recorded';
    return (t.min == null || x >= t.min) && (t.max == null || x <= t.max) ? 'PASS' : 'FAIL';
  }
  function testsHtml(list, vals){
    if(!list.length) return '';
    return '<div class="tg-tests"><h3>Test points</h3>' + list.map(function(t){
      var v = vals[t.k] || '', g = grade(t, v);
      return '<div class="tp" data-k="' + esc(t.k) + '"><div class="tp-h"><b>' + esc(t.l) + '</b><span class="tp-badge ' + (g ? g.toLowerCase() : '') + '">' + (g || '') + '</span></div>' +
        (t.at ? '<div class="tp-at">' + esc(t.at) + '</div>' : '') +
        ((t.type === 'info' || (t.type !== 'check' && t.min == null && t.max == null)) && !t.spec ? '' : '<div class="tp-spec">' + (t.type === 'info' ? '' : 'Expected: ') + esc(t.spec || ((t.min != null ? t.min : '') + (t.max != null ? '\u2013' + t.max : '+') + ' ' + (t.u || ''))) + '</div>') +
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
      (/^glc/.test(S.flow) ? '<p class="tg-codebar">Generac <b>liquid-cooled</b> book: ' + esc(FLOWS[S.flow].title) + '</p>' : '') +
      (S.code ? '<p class="tg-codebar">Chasing <b>' + esc(S.code.brand) + ' code ' + esc(S.code.code) + '</b>: ' + esc(S.code.name) + '</p>' : '') +
      (S.code && S.code.detail && window.EA_codeDetail ? EA_codeDetail.html(S.code.detail, false) : '') +
      '<div class="tg-step"><h2 class="tg-h">' + esc(n.t) + '</h2>' + (n.d ? '<p class="tg-d">' + n.d + '</p>' : '') +
      (function(){ var nt = noteFor(id), w = nt && nt.warn ? nt.warn : n.warn;
        return (w ? '<div class="callout stop">' + w + '</div>' : '') + (nt && nt.add ? '<p class="tg-bnote">' + esc(nt.add) + '</p>' : ''); })() +
      unitCodes() + (window.EA_GENSPEC ? EA_GENSPEC.card(S.unit) : '') +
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
    var gsc = host.querySelector('.gs-cool'); if(gsc) gsc.onchange = function(){ keepDraft(); if(gsc.value) S.unit.cool = gsc.value; else delete S.unit.cool; save(); go(id); var d = host.querySelector('.gs-card'); if(d) d.open = true; };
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
        if(n.need){ var tv0 = tpVals(), miss = TL.filter(function(t){ return t.type !== 'info' && !tv0[t.k]; });
          host.querySelectorAll('.tp').forEach(function(r){ r.classList.toggle('need', miss.some(function(t){ return t.k === r.getAttribute('data-k'); })); });
          if(miss.length){ $('#tgErr', host).textContent = 'Enter every reading before you go on (' + miss.length + ' missing): ' + miss.map(function(t){ return t.l; }).join(', ') + '. Type OL for open.'; EA.sendH(); var r0 = host.querySelector('.tp.need'); if(r0) r0.scrollIntoView({block:'center'}); return; } }
        var tv = tpVals(), tests = TL.map(function(t){ var v = tv[t.k] || ''; return {k: t.k, raw: v, l: t.l, at: t.at || '', reading: v ? (t.type === 'check' ? '' : v + (t.u && !/[a-z]/i.test(v) ? ' ' + t.u : '')) : '', spec: t.spec || ((t.min != null ? t.min : '') + (t.max != null ? '\u2013' + t.max : '+') + ' ' + (t.u || '')), result: grade(t, v) || (v ? '' : 'Not tested')}; });
        S.log.push({id: id, flow: S.flow, step: n.t, result: o[0], reading: $('#tgRead', host) ? $('#tgRead', host).value.trim() : '', note: $('#tgNote', host).value.trim(), tests: tests, photos: S.pending.slice(), photoLabel: n.photo || '', time: now()});
        S.pending = []; S.draft = null; jump(o[1]);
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
      partsHtml(S.cur) + supportHtml() +
      (procFor(S.cur).length ? '<h3>Repair &amp; verification procedure</h3><ol class="tg-proc">' + procFor(S.cur).map(function(x){ return '<li>' + esc(x) + '</li>'; }).join('') + '</ol>' : '') +
      (n.next ? '<button type="button" class="btn quiet tg-next" data-next>Continue with: ' + esc(FLOWS[n.next].title) + ' →</button>' : '') +
      '</div>' +
      '<details class="tg-gap"' + (S.gap ? ' open' : '') + '><summary>This didn\u2019t find the real problem</summary><label class="f" for="tgGap">What\u2019s actually wrong, or what you\u2019d test next</label><textarea id="tgGap" rows="3" placeholder="e.g. Fan motor tested good, found the board fuse blown"></textarea><p class="hint">It goes on the report and marks the email \u201cGuide gap\u201d so the test can be extended. You can still go back and try other answers.</p></details>' +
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
    var gp = $('#tgGap', host); if(gp){ gp.value = S.gap || ''; gp.oninput = function(){ S.gap = gp.value; save(); }; }
    cc.oninput = function(){ S.conclusion = cc.value; S.concEdited = true; save(); };
    pt.oninput = function(){ S.parts = pt.value; save(); };
    host.querySelectorAll('[data-copy]').forEach(function(b){ b.onclick = function(){ var v = b.getAttribute('data-copy'); try{ navigator.clipboard.writeText(v).then(function(){ b.textContent = '\u2713 Serial copied'; }, function(){ b.textContent = v; }); }catch(e){ b.textContent = v; } }; });
    host.querySelectorAll('[data-usepart]').forEach(function(b){ b.onclick = function(){
      var v = b.getAttribute('data-usepart'); if((pt.value || '').indexOf(v) < 0) pt.value = pt.value ? pt.value + '; ' + v : v;
      S.parts = pt.value; save(); b.textContent = '\u2713 Added to the part numbers'; pt.scrollIntoView({block: 'center'}); };
    });
    var auto = partsFor(S.cur).filter(function(p){ return p.fit === 'model'; })[0];
    if(auto && !S.parts){ pt.value = auto.part + ' \u2014 ' + auto.desc; S.parts = pt.value; save(); }
    w.oninput = function(){ S.work = w.value; save(); }; st.onchange = function(){ S.status = st.value; save(); };
    save();
    $('[data-back]', host).onclick = back;
    if(n.next) $('[data-next]', host).onclick = function(){
      S.log.push({id: S.cur, flow: S.flow, step: 'Finding', result: n.t, reading:'', note:'', photos: [], time: now()});
      S.flow = n.next; S.chain.push(n.next); S.finding = null; go(enterBook());
    };
    $('#tgSend', host).onclick = submit;
    EA.sendH(); EA.toTop();
  }

  // replacement part suggestions for the component the test found bad
  // the maker's tech support line for this unit
  function supportFor(){ var b = S && S.unit && S.unit.brand; return b && window.EA_SUPPORT ? (EA_SUPPORT[b] ? {b: b, s: EA_SUPPORT[b]} : null) : null; }
  function supportHtml(){
    var x = supportFor(), u = S.unit || {};
    if(!x) return '';
    var s = x.s;
    return '<div class="tg-support"><h3>' + esc(x.b) + ' tech support</h3>' +
      (s.line ? '<a class="btn go tg-call" href="tel:' + s.tel + '" target="_top">\ud83d\udcde Call ' + esc(s.line) + '</a>' : '') +
      (s.hours ? '<p class="hint">' + esc(s.hours) + '</p>' : '') + (s.note ? '<p class="hint">' + esc(s.note) + '</p>' : '') +
      '<p class="hint">Have ready: model ' + esc(u.model || '(from the plate)') + ', serial ' + esc(u.serial || '(from the plate)') + ', the error code, and the readings on this screen.</p>' +
      (s.web ? '<p class="hint"><a href="' + s.web + '" target="_blank" rel="noopener">' + esc(x.b) + ' support website \u2197</a></p>' : '') + '</div>';
  }
  function partsFor(id){
    var u = S.unit || {}, model = String(u.model || '').toUpperCase().replace(/\s+/g, '');
    return (window.EA_PARTS || []).filter(function(p){
      if(p.ends.indexOf(id) < 0) return false;
      if(p.brand !== '*' && p.brand !== u.brand) return false;
      return !p.model || p.model.test(model);
    }).sort(function(a, b){ var o = {model: 0, common: 1, spec: 2}; return o[a.fit] - o[b.fit]; });
  }
  function partsHtml(id){
    var list = partsFor(id), words = window.EA_PART_WORDS && EA_PART_WORDS[id], u = S.unit || {};
    if(!list.length && !words) return '';
    var q = [u.brand, u.model, words || (FLOWS._ends[id] || {}).t, 'part number'].filter(Boolean).join(' ');
    var badge = {model: 'Matches this model', common: 'Common fit: confirm', spec: 'Buy to this spec'};
    return '<div class="tg-parts"><h3>Suggested replacement part</h3>' +
      (list.length ? list.map(function(p){
        return '<div class="tg-part"><span class="tg-pfit ' + p.fit + '">' + badge[p.fit] + '</span><b>' + esc(p.part) + '</b><p>' + esc(p.desc) + '</p>' + (p.note ? '<p class="hint">' + esc(p.note) + '</p>' : '') +
          (p.fit !== 'spec' ? '<button type="button" class="btn quiet" data-usepart="' + esc(p.part + ' \u2014 ' + p.desc) + '">+ Use this part number</button>' : '<button type="button" class="btn quiet" data-usepart="' + esc(p.part + ': ' + p.desc) + '">+ Add to the report</button>') + '</div>';
      }).join('') : '<p class="hint">No part number on file for ' + esc(u.brand ? u.brand + (u.model ? ' ' + u.model : '') : 'this unit') + '. Read the label on the old part, or look it up below.</p>') +
      lookHtml(u, words || (FLOWS._ends[id] || {}).t || '') +
      '<p class="hint">Always check the part number on the old part and the unit\u2019s parts list before ordering; numbers get superseded.</p></div>';
  }
  // look-up links built from the model and serial: OEM lookups, parts dealers that list parts by model, and web searches
  function lookHtml(u, comp){
    var brand = u.brand || '', model = String(u.model || '').trim(), serial = String(u.serial || '').trim();
    if(!model && !brand) return '<p class="hint">Add the model number above (Scan the plate or type it) to get part look-ups for this unit.</p>';
    var g = function(q){ return 'https://www.google.com/search?q=' + encodeURIComponent(q); };
    var L = [];
    if(model) L.push(['Search: ' + [brand, model, comp, 'part number'].filter(Boolean).join(' '), g([brand, model, comp, 'part number'].filter(Boolean).join(' ')), 'web']);
    if(model) L.push(['OEM parts dealers listing ' + model, g('"' + model + '" ' + comp + ' (site:partstown.com OR site:searspartsdirect.com OR site:appliancepartspros.com OR site:repairclinic.com OR site:partselect.com)'), 'dealers']);
    if(model) L.push(['AppliancePartsPros: parts for model ' + model, 'https://www.appliancepartspros.com/search.aspx?model=' + encodeURIComponent(model.replace(/\s+/g, '')), 'dealers']);
    if(/Fujitsu|Mitsubishi/.test(brand) && model) L.push(['Parts Town: ' + brand + ' ' + model + ' parts & manuals', 'https://www.partstown.com/m/' + brand.toLowerCase() + '/' + encodeURIComponent(model.toLowerCase().replace(/\s+/g, '')), 'oem']);
    if(brand === 'Generac'){
      L.push(['Generac product lookup (parts list by model or serial' + (serial ? ': ' + serial : '') + ')', 'https://www.generac.com/service-support', 'oem']);
      L.push(['Generac parts store (order by part number)', 'https://generac.ordertree.com', 'oem']);
    }
    if(brand === 'Briggs & Stratton' || /^GE/.test(brand)) L.push(['Briggs & Stratton manuals & parts lists (by model number)', 'https://www.briggsandstratton.com/en-us/support/manuals', 'oem']);
    if(serial && model) L.push(['Search with the serial: ' + [brand, model, serial, comp].filter(Boolean).join(' '), g([brand, model, '"' + serial + '"', comp].filter(Boolean).join(' ')), 'web']);
    return '<div class="tg-look"><b>Find the part for this unit</b>' + (serial ? '<button type="button" class="btn quiet tg-copy" data-copy="' + esc(serial) + '">Copy serial ' + esc(serial) + '</button>' : '') +
      '<ul>' + L.map(function(x){ return '<li><a href="' + x[1] + '" target="_blank" rel="noopener">' + esc(x[0]) + ' \u2197</a></li>'; }).join('') + '</ul>' +
      (brand === 'Generac' ? '<p class="hint">Generac parts change by serial range: put the serial into the product lookup to get the parts list for this exact unit.</p>' : '<p class="hint">Parts can change by serial (production revision): check it on the parts list.</p>') + '</div>';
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
  // a unit-specific service book can replace a flow (Generac liquid-cooled -> its own tests)
  function book(fl){ var b = window.EA_FLOW_BOOK && EA_FLOW_BOOK(fl, S && S.unit); return b && FLOWS[b] && b !== fl ? b : null; }
  function enterBook(){ var b = book(S.flow); if(b){ S.flow = b; if(S.chain[S.chain.length - 1] !== b) S.chain.push(b); } return FLOWS[S.flow].start; }
  // an option can point into another flow as 'flow:step'
  function jump(t){
    var i = String(t).indexOf(':');
    if(i > 0){ var fl = t.slice(0, i), st = t.slice(i + 1); if(FLOWS[fl]){ var b = book(fl); if(b){ fl = b; st = FLOWS[b].start; } S.flow = fl; if(S.chain[S.chain.length - 1] !== fl) S.chain.push(fl); return go(st); } }
    go(t);
  }
  function back(){
    var last = S.log.pop(); S.finding = null; S.concEdited = false;
    if(last.flow) S.flow = last.flow;
    if(last.step !== 'Finding') while(S.chain.length > 1 && S.chain[S.chain.length - 1] !== S.flow && S.chain.indexOf(S.flow) > -1) S.chain.pop();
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
    if(S.intake) SHOTS.forEach(function(sh){ (S.intake[sh[0]] || []).forEach(function(p){ addFig(p, sh[1] + (sh[0] === 'plate' && u.model ? ': model ' + u.model + (u.serial ? ', serial ' + u.serial : '') : '')); }); });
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
      '<div class="sec keep"><h2>2. Equipment &amp; nameplate specifications</h2>' + kv([['Manufacturer &amp; series'.replace('&amp;', '&'), [u.brand, u.series].filter(Boolean).join(' — ')], ['Model No.', u.model], ['Serial No.', u.serial], ['Electrical', u.volts], ['MCA / rated amps', u.mca], ['Max breaker (MOCP)', u.mocp], ['Fuel', GENP ? u.fuel || u.dual : ''], ['Rated amps', GENP ? genAmps(u) : ''], ['Refrigerant / charge', [u.refrigerant, u.charge].filter(Boolean).join(' • ')], ['Rated output', u.kw], ['Equipment / location', j.equip]]) + '</div>' +
      '<div class="sec"><h2>3. Fault symptom &amp; diagnostic test sequence</h2>' + (S.code ? '<p>' + esc(S.code.brand + ' code ' + S.code.code + ': ' + S.code.name + (S.code.check ? ' — ' + S.code.check : '')) + '</p>' : '') +
        '<table class="tt"><tr><th>Inspection / test point</th><th>Measured reading / observation</th><th>Expected spec</th><th>Result</th></tr>' + trows + '</table></div>' +
      (S.gap ? '<div class="sec keep"><h2>Guide gap flagged by the technician</h2><p style="background:#fff1ea;border-left:4px solid #c2410c;padding:8px 10px">' + esc(S.gap) + '</p></div>' : '') +
      '<div class="sec keep"><h2>4. Repair, parts &amp; work done</h2>' + kv([['Finding', f.t], ['Part number(s)', S.parts], ['Work done', S.work], ['Status', S.status], ['Manufacturer support', (function(){ var x = supportFor(); return x ? x.b + ': ' + (x.s.line || 'see ' + x.s.web) + (x.s.hours ? ' (' + x.s.hours + ')' : '') : ''; })()]]) + (f.fix.length ? '<ul>' + f.fix.map(function(x){ return '<li>' + x + '</li>'; }).join('') + '</ul>' : '') + '</div>' +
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
    return (S.gap ? ['GUIDE GAP (tech says the guide didn\u2019t find it): ' + S.gap, ''] : []).concat(['DIAGNOSTIC CONCLUSION: ' + (S.conclusion || autoConclusion()), S.parts ? 'Part(s): ' + S.parts : '', '', 'TEST POINTS'].concat(tl).concat(['', 'TROUBLESHOOTING VISIT', 'Customer: ' + (j.customer || '—'), 'Address: ' + j.address + (j.gps ? ' (GPS ' + j.gps + ')' : ''), 'Technician: ' + j.tech, 'Equipment: ' + (j.equip || '—'), (S.unit && S.unit.brand ? 'Unit: ' + [S.unit.brand, S.unit.series, S.unit.model, S.unit.serial, S.unit.refrigerant].filter(Boolean).join(' / ') : ''), 'Complaint: ' + (j.complaint || '—'), '',
      (INTAKE && S.intake ? 'Equipment photos: data plate ' + S.intake.plate.length + ', equipment ' + S.intake.equip.length + ', problem ' + S.intake.issue.length : ''), '',
      'RESULT: ' + f.t, 'Status: ' + (S.status || '—'), 'Work done: ' + (S.work || '—'), '', 'TEST LOG'].concat(
      S.log.map(function(l, i){ return (i + 1) + '. ' + l.step + ' [' + l.time + ']\n   → ' + l.result + (l.reading ? '\n   Reading: ' + l.reading : '') + (l.note ? '\n   Note: ' + l.note : '') + (l.photos && l.photos.length ? '\n   Photos: ' + l.photos.length : ''); })
    ))).concat(['', 'The full report with photos is attached as a PDF.']).join('\n');
  }
  function sleep(ms){ return new Promise(function(r){ setTimeout(r, ms); }); }
  function reencode(src, w, q){
    return new Promise(function(res){ var im = new Image(); im.onload = function(){ var k = Math.min(1, w / Math.max(im.width, im.height)); var c = document.createElement('canvas'); c.width = Math.round(im.width * k); c.height = Math.round(im.height * k); c.getContext('2d').drawImage(im, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }; im.onerror = function(){ res(src); }; im.src = src; });
  }
  /* ---------- PDF page breaks: keep each heading with the first lines under it ----------
     Run on the report page just before html2pdf. Long sections that were marked "keep" used to jump
     whole to the next page (leaving a big blank gap) or leave their heading stranded at the bottom of
     the page above. Now long sections flow across pages, and every heading is boxed together with its
     first few rows / items (the box is in html2pdf's "avoid" list, so it never splits). */
  function eaGluePdf(doc, pageH){
    var MIN = 3, BIG = pageH * 0.3, slice = [].slice;
    function ht(el){ return el.getBoundingClientRect().height; }
    function isHead(el){ return /^H[1-4]$/.test(el.tagName); }
    function noId(c){ c.removeAttribute('id'); return c; }
    function intro(el){ return isHead(el) || (ht(el) < 70 && !el.querySelector('tr,li,figure,img,svg,table')); }
    function splitTable(t){
      var rows = slice.call(t.rows).filter(function(r){ return !(r.parentNode && r.parentNode.tagName === 'THEAD'); });
      var hdr = [];
      while(rows.length && rows[0].cells.length && slice.call(rows[0].cells).every(function(c){ return c.tagName === 'TH'; })){ hdr.push(rows.shift()); }
      if(rows.length <= MIN) return t;
      // lock column widths so the two halves of the table still line up
      var probe = rows[0], widths = slice.call(probe.cells).map(function(c){ return c.getBoundingClientRect().width; });
      var t1 = noId(t.cloneNode(false)), cg = doc.createElement('colgroup');
      if(probe.cells.length && slice.call(probe.cells).every(function(c){ return (c.colSpan || 1) === 1; })){
        widths.forEach(function(w){ var col = doc.createElement('col'); col.style.width = w + 'px'; cg.appendChild(col); });
        slice.call(t.querySelectorAll('colgroup')).forEach(function(x){ x.remove(); });
        t.insertBefore(cg.cloneNode(true), t.firstChild); t1.appendChild(cg);
        t.style.tableLayout = t1.style.tableLayout = 'fixed';
      }
      var th = t.tHead; if(th) t1.appendChild(th);           // the header row goes with the heading
      var tb = doc.createElement('tbody'); t1.appendChild(tb);
      hdr.forEach(function(r){ tb.appendChild(r); });
      var n = 0;
      while(rows.length && n < MIN){ var r = rows.shift(); if(!/\bcat\b/.test(r.className)) n++; tb.appendChild(r); }
      while(rows.length && /\bcat\b/.test(tb.lastElementChild.className)){ tb.insertBefore(rows.shift(), null); } // never end on a category line
      t.style.marginTop = '0';
      return t1;
    }
    function lead(el, d){
      if(ht(el) <= BIG * 0.6) return el;                       // small enough: move it whole
      if(/^(svg|img|figure|canvas|picture|video|p|pre|blockquote)$/i.test(el.tagName) || !el.children.length) return ht(el) <= pageH * 0.85 ? el : null; // drawings, photos, paragraphs never split
      if(d > 3) return null;
      if(el.tagName === 'TABLE'){ var tt = splitTable(el); return tt === el ? null : tt; }
      var kids = slice.call(el.children); if(!kids.length) return null;
      var c = noId(el.cloneNode(false));
      if(ht(kids[0]) > BIG * 0.6){                              // first child is itself big: split inside it
        var inner = lead(kids[0], d + 1); if(!inner) return null;
        if(inner === kids[0]) c.appendChild(kids[0]); else c.appendChild(inner);
        return c;
      }
      var h = 0, n = 0;
      while(kids.length && n < MIN && (n === 0 || h + ht(kids[0]) < BIG)){ var k = kids.shift(); h += ht(k); n++; c.appendChild(k); }
      if(!kids.length){ while(c.firstChild) el.appendChild(c.firstChild); return el; }
      el.style.marginTop = '0'; el.style.paddingTop = '0';
      return c;
    }
    // 1) long sections may break across pages; short ones still move as one piece
    slice.call(doc.querySelectorAll('.keep')).forEach(function(el){ if(ht(el) > BIG){ el.classList.remove('keep'); el.classList.add('ea-flow'); } });
    // 2) box every heading with what follows it
    slice.call(doc.querySelectorAll('h1,h2,h3,h4')).forEach(function(h){
      var p = h.parentNode; if(!p || !p.closest) return;
      if(p.closest('.keep') && ht(p.closest('.keep')) <= BIG) return;   // already inside a short unit
      var run = [h], n = h.nextElementSibling;
      while(n && run.length < 5 && intro(n)){ run.push(n); n = n.nextElementSibling; }
      if(n){ var f = lead(n, 0); if(f) run.push(f); }
      if(run.length === 1 && !n) return;
      var box = doc.createElement('div'); box.className = 'keep ea-glue';
      p.insertBefore(box, h);
      run.forEach(function(x){ box.appendChild(x); });
    });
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
      eaGluePdf(doc, (738) * (doc.body.getBoundingClientRect().width || 768) / (572));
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
      fd.append('subject', (S.gap ? '[Guide gap] ' : '') + 'Troubleshooting: ' + (S.finding ? S.finding.t : '') + ' · ' + (S.job.customer || S.job.address));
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

  window.EATrouble = {start: start, unit: function(){ return P.unit; }, identify: identify, readImage: readImage, lastPasses: function(){ return OCRX.lastPasses(); }, classify: function(t){ return OCRX.classify(t); }};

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
      window.__eaUnitRefresh = function(){ var o = $('.tg-unitsec'); if(o) o.replaceWith(unitSection()); EA.sendH(); };
      var sh2 = card0.querySelector('.symptoms h2'); if(sh2) sh2.textContent = '3. What are you seeing?';
    }
    try{ PDB.prune(21); }catch(e){}
    var saved = load();
    if(saved && saved.flow && FLOWS[saved.flow] && (saved.log.length || saved.job.customer)){
      var bar = document.createElement('div'); bar.className = 'callout warn tg-resume';
      bar.innerHTML = '<b>Test in progress:</b> ' + esc(FLOWS[saved.flow].title) + (saved.job.address ? ' at ' + esc(saved.job.address) : '') + ' (' + saved.log.length + ' steps logged). ' +
        '<button type="button" class="btn go" data-r>Resume</button> <button type="button" class="btn quiet" data-d>Discard</button>';
      var card = $('main .card'); card.insertBefore(bar, host.nextSibling); refEls.push(bar);
      var resume = function(){
        bar.remove();
        unpack(saved).then(function(h){
          S = h;
          if(S.finding && S.cur && node(S.flow, S.cur) && node(S.flow, S.cur).end) endScreen(node(S.flow, S.cur));
          else if(S.cur) go(S.cur);
          else if(INTAKE && S.job.address && S.intake) intakeScreen();
          else jobScreen();
          showGuide(true);
        });
      };
      $('[data-r]', bar).onclick = resume;
      // the phone slept and the browser reloaded the page: put the tech straight back where they were
      if(saved.savedAt && Date.now() - saved.savedAt < 12 * 3600e3) resume();
      $('[data-d]', bar).onclick = function(){ try{ localStorage.removeItem(SKEY); }catch(e){} bar.remove(); EA.sendH(); };
    }
  });
})();
