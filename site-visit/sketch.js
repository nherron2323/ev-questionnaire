/* Site sketch for the step-by-step worksheets: the same top-view sketch as the generator worksheet
   (tap to place, drag to move, resize structures, compass, street and property line), set up for an
   underground service: pole / pad-mount transformer / pedestal, trench route to the meter, main panel.
   EASketch.mount(el, {get, set, label}) draws it live; EASketch.svg(markers, label) gives the picture for reports. */
(function(){
  const MK = {
    meter:{c:'#1f9d6b',t:'M',name:'Utility meter',tc:'#fff'},
    mp:{c:'#7a3fc1',t:'MP',name:'Main panel',tc:'#fff'},
    trench:{c:'#8a6542',t:'TR',name:'Trenching',tc:'#fff',pin:true},
    gas:{c:'#d9480f',t:'GAS',name:'Gas line / meter',tc:'#fff'},
    well:{c:'#2b7bbf',t:'W',name:'Well',tc:'#fff'},
    septic:{c:'#6b7a3a',t:'SEP',name:'Septic',tc:'#fff'},
    pole:{c:'#6b4f2a',t:'POLE',name:'Utility pole',tc:'#fff',icon:'pole'},
    xfmr:{c:'#3f6e4f',t:'XFMR',name:'Pad-mount transformer',tc:'#fff',icon:'xfmr'},
    ped:{c:'#8a96a5',t:'PED',name:'Pedestal',tc:'#fff',icon:'ped'},
    drive:{bld:true,w:46,h:120,name:'Driveway',c:'#c9cdd3'},
    house:{bld:true,w:130,h:110,name:'House',c:'#ffffff'},
    garage:{bld:true,w:78,h:56,name:'Garage',c:'#f3efe6'},
    shed:{bld:true,w:42,h:34,name:'Shed',c:'#efe7da'}
  };
  const PL = {x:10,y:10,w:380,h:272};
  const CROW = 'Trench route is shown "as the crow flies." The real route is in the photos; use the trench length for the footage.';
  const CSS = `.sk-chips{display:flex;flex-wrap:wrap;gap:8px;margin-bottom:10px}.sk-lbl{font-size:11.5px;font-weight:700;text-transform:uppercase;letter-spacing:.6px;color:var(--muted,#5d6b7c);align-self:center;min-width:86px}
.sk-chips button{display:flex;align-items:center;gap:7px;padding:8px 12px;font:600 13px Inter,system-ui,sans-serif;background:#fff;border:1.5px solid var(--line,#dde3ea);color:var(--ink,#1b2430);border-radius:99px;cursor:pointer}
.sk-chips button i{width:12px;height:12px;border-radius:50%;display:inline-block}.sk-chips button i.sq{border-radius:3px;border:1.5px solid #8b7f6a}
.sk-chips button.on{border-color:var(--amber,#eeb500);background:#fff8ea;box-shadow:inset 0 0 0 1px var(--amber,#eeb500)}.sk-chips button.placed:not(.on){opacity:.75}.sk-chips button.placed::after{content:"✓";color:#1f9d6b;font-weight:800}
.sk-chips .clear{margin-left:auto;background:#eef2f6;border-color:#eef2f6;color:var(--muted,#5d6b7c)}
svg.sk-site{width:100%;height:auto;display:block;border-radius:12px;border:1px solid var(--line,#dde3ea);touch-action:none;cursor:crosshair;user-select:none;-webkit-user-select:none}
.sk-note{font-size:12.5px;color:var(--muted,#5d6b7c);margin:6px 0 0}`;

  function dims(m, k){ const p = m[k]; return {w:(p&&p.w)||MK[k].w, h:(p&&p.h)||MK[k].h}; }
  function src(m){ return m.xfmr || m.pole || m.ped; }
  function srcKey(m){ return m.xfmr ? 'xfmr' : m.pole ? 'pole' : m.ped ? 'ped' : null; }

  function draw(m, o){
    o = o || {}; m = m || {};
    let s = `<style>text{font-family:Inter,Helvetica,Arial,sans-serif}</style>`;
    s += `<rect x="0" y="0" width="400" height="330" fill="#e9f3e3"/>`;
    s += `<rect x="0" y="290" width="400" height="40" fill="#d5d9de"/><text x="200" y="314" text-anchor="middle" font-size="12" font-weight="700" fill="#5d6b7c">STREET · FRONT</text>`;
    s += `<rect x="${PL.x}" y="${PL.y}" width="${PL.w}" height="${PL.h}" fill="none" stroke="#7b8796" stroke-width="1.2" stroke-dasharray="6 5"/>`;
    s += `<text x="${PL.x+6}" y="${PL.y+14}" font-size="10" fill="#7b8796">property line (approx.)</text>`;
    // compass
    const cx = 352, cy = 58, n = +(m._north || 0);
    s += `<g data-rose="1" style="cursor:pointer"><circle cx="${cx}" cy="${cy}" r="27" fill="#fff" opacity=".92" stroke="#9aa6b4"/>`;
    s += `<g transform="rotate(${n} ${cx} ${cy})"><path d="M${cx} ${cy-22} L${cx+5} ${cy} L${cx} ${cy+22} L${cx-5} ${cy} Z" fill="#c9d1db"/><path d="M${cx} ${cy-22} L${cx+5} ${cy} L${cx-5} ${cy} Z" fill="#c2410c"/></g>`;
    [['N',0,'#c2410c',10,800],['E',90,'#5d6b7c',9,700],['S',180,'#5d6b7c',9,700],['W',270,'#5d6b7c',9,700]].forEach(([L,a,c,fs,fw])=>{ const r=(a+n)*Math.PI/180, x=cx+34*Math.sin(r), y=cy-34*Math.cos(r)+3.5; s += `<text x="${x.toFixed(1)}" y="${y.toFixed(1)}" text-anchor="middle" font-size="${fs}" font-weight="${fw}" fill="${c}">${L}</text>`; });
    if(o.live) s += `<text x="${cx}" y="${cy+49}" text-anchor="middle" font-size="8.5" fill="#5d6b7c">tap to turn</text>`;
    s += `</g>`;
    // structures
    ['drive','house','garage','shed'].forEach(k=>{
      const p = m[k]; if(!p) return; const d = Object.assign({}, MK[k], dims(m, k));
      const RS = o.live && o.sel===k ? `<rect data-rs="${k}" x="${p.x+d.w/2-8}" y="${p.y+d.h/2-8}" width="16" height="16" rx="3" fill="#eeb500" stroke="#fff" stroke-width="2" style="cursor:nwse-resize"/><rect x="${p.x-d.w/2-2}" y="${p.y-d.h/2-2}" width="${d.w+4}" height="${d.h+4}" rx="5" fill="none" stroke="#eeb500" stroke-width="1.5" stroke-dasharray="4 3" pointer-events="none"/>` : '';
      if(k==='drive'){ s += `<g data-mk="drive" style="cursor:grab"><rect x="${p.x-d.w/2}" y="${p.y-d.h/2}" width="${d.w}" height="${d.h}" rx="3" fill="${d.c}" stroke="#9aa1aa" stroke-width="1.2"/><line x1="${p.x}" y1="${p.y-d.h/2+6}" x2="${p.x}" y2="${p.y+d.h/2-6}" stroke="#fff" stroke-width="1.5" stroke-dasharray="6 6"/><text transform="translate(${p.x+4} ${p.y}) rotate(-90)" text-anchor="middle" font-size="9" font-weight="700" letter-spacing=".6" fill="#4b525c">DRIVEWAY</text></g>${RS}`; return; }
      s += `<g data-mk="${k}" style="cursor:grab"><rect x="${p.x-d.w/2}" y="${p.y-d.h/2}" width="${d.w}" height="${d.h}" rx="4" fill="${d.c}" stroke="${k==='house'?'#9aa6b4':'#8b7f6a'}" stroke-width="1.5"/>`;
      const AD = `<text x="${p.x}" y="${p.y+d.h/2+15}" text-anchor="middle" font-size="12" font-weight="800" fill="#17304f">A</text><text x="${p.x-d.w/2-11}" y="${p.y+4}" text-anchor="middle" font-size="12" font-weight="800" fill="#17304f">B</text><text x="${p.x}" y="${p.y-d.h/2-6}" text-anchor="middle" font-size="12" font-weight="800" fill="#17304f">C</text><text x="${p.x+d.w/2+11}" y="${p.y+4}" text-anchor="middle" font-size="12" font-weight="800" fill="#17304f">D</text>`;
      s += (k==='house' ? `<text x="${p.x}" y="${p.y+4}" text-anchor="middle" font-size="13" font-weight="700" fill="#0f1f33">HOUSE</text>${AD}` : `<text x="${p.x}" y="${p.y-d.h/2+12}" text-anchor="middle" font-size="9" font-weight="700" letter-spacing=".4" fill="#4a4235">${d.name.toUpperCase()}</text>`) + '</g>' + RS;
    });
    // runs: utility source -> meter (trench, dashed brown) and meter -> main panel
    const line = (a,b,col,dash,label)=>{
      if(!a||!b) return '';
      let t = `<line x1="${a.x}" y1="${a.y}" x2="${b.x}" y2="${b.y}" stroke="${col}" stroke-width="3" ${dash?'stroke-dasharray="8 5"':''} stroke-linecap="round"/>`;
      if(label && Math.hypot(b.x-a.x,b.y-a.y) > 70){ const mx=a.x+(b.x-a.x)*.5, my=a.y+(b.y-a.y)*.5, w=Math.max(52, label.length*6+12); t += `<rect x="${mx-w/2}" y="${my-8}" width="${w}" height="16" rx="4" fill="${col}"/><text x="${mx}" y="${my+4}" text-anchor="middle" font-size="10" font-weight="700" fill="#fff">${label}</text>`; }
      return t;
    };
    s += line(src(m), m.meter, '#8a6542', true, o.label || 'trench');
    s += line(m.meter, m.mp, '#7a3fc1', false, '');
    // equipment markers (icons drawn first so round markers sit on top)
    Object.keys(MK).sort((a,b)=>(MK[b].icon?1:0)-(MK[a].icon?1:0)).forEach(k=>{
      const p = m[k]; if(!p || MK[k].bld) return;
      const d = MK[k];
      if(d.icon==='pole'){ s += `<g data-mk="${k}" style="cursor:grab"><circle cx="${p.x}" cy="${p.y}" r="15" fill="#fff" opacity=".9"/><circle cx="${p.x}" cy="${p.y}" r="7" fill="${d.c}"/><rect x="${p.x-14}" y="${p.y-2}" width="28" height="4" rx="2" fill="${d.c}"/><circle cx="${p.x-12}" cy="${p.y-4}" r="2" fill="#5d6b7c"/><circle cx="${p.x+12}" cy="${p.y-4}" r="2" fill="#5d6b7c"/><text x="${p.x}" y="${p.y+26}" text-anchor="middle" font-size="9" font-weight="800" fill="#4a3720">POLE</text></g>`; return; }
      if(d.icon==='ped'){ s += `<g data-mk="${k}" style="cursor:grab"><rect x="${p.x-12}" y="${p.y-15}" width="24" height="30" rx="3" fill="${d.c}" stroke="#fff" stroke-width="2.5"/><circle cx="${p.x}" cy="${p.y-5}" r="5.5" fill="#fff"/><circle cx="${p.x}" cy="${p.y-5}" r="2" fill="${d.c}"/><rect x="${p.x-7}" y="${p.y+4}" width="14" height="6" rx="1" fill="#fff" opacity=".8"/><text x="${p.x}" y="${p.y+27}" text-anchor="middle" font-size="9" font-weight="800" fill="#3d4652">PEDESTAL</text></g>`; return; }
      if(d.icon==='xfmr'){ s += `<g data-mk="${k}" style="cursor:grab"><rect x="${p.x-17}" y="${p.y-14}" width="34" height="28" rx="3" fill="${d.c}" stroke="#fff" stroke-width="2.5"/><path d="M${p.x+2} ${p.y-9} l-7 10 h6 l-3 9 l9 -12 h-6 l3 -7 z" fill="#eeb500"/><text x="${p.x}" y="${p.y+26}" text-anchor="middle" font-size="9" font-weight="800" fill="#2d4f39">TRANSFORMER</text></g>`; return; }
      if(d.pin){ s += `<g data-mk="${k}" style="cursor:grab"><path d="M${p.x} ${p.y} l-11 -15 a13 13 0 1 1 22 0 z" fill="${d.c}" stroke="#fff" stroke-width="2.5"/><text x="${p.x}" y="${p.y-20}" text-anchor="middle" font-size="10" font-weight="800" fill="#fff">${d.t}</text></g>`; return; }
      s += `<g data-mk="${k}" style="cursor:grab"><circle cx="${p.x}" cy="${p.y}" r="16" fill="#fff" opacity=".9"/><circle cx="${p.x}" cy="${p.y}" r="13" fill="${d.c}"/><text x="${p.x}" y="${p.y+4}" text-anchor="middle" font-size="${d.t.length>1?10:12}" font-weight="800" fill="${d.tc}">${d.t}</text></g>`;
    });
    const placed = Object.keys(m).filter(k=>MK[k]);
    if(!placed.length) s += `<text x="200" y="250" text-anchor="middle" font-size="12" fill="#5d6b7c">${o.live ? 'Pick an item, then tap here to place it' : 'Nothing placed on the sketch'}</text>`;
    return s;
  }

  function houseSide(m, p){
    const q = m.house; if(!q) return null; const d = dims(m, 'house');
    const L=q.x-d.w/2, R=q.x+d.w/2, T=q.y-d.h/2, B=q.y+d.h/2;
    const ox = p.x<L ? L-p.x : p.x>R ? p.x-R : 0, oy = p.y<T ? T-p.y : p.y>B ? p.y-B : 0;
    if(!ox && !oy){ const dd = {A:B-p.y, B:p.x-L, C:p.y-T, D:R-p.x}; return 'inside, near side ' + Object.keys(dd).sort((a,b)=>dd[a]-dd[b])[0]; }
    return 'side ' + (oy>=ox ? (p.y>B?'A':'C') : (p.x<L?'B':'D'));
  }
  function describe(m){
    m = m || {}; const out = [];
    ['xfmr','pole','ped','meter','mp','trench','gas','well','septic'].forEach(k=>{ if(m[k]) out.push(MK[k].name + (m.house && !MK[k].icon ? ' (' + houseSide(m, m[k]) + ')' : '')); });
    if(src(m) && m.meter) out.push('trench route drawn from the ' + MK[srcKey(m)].name.toLowerCase() + ' to the meter');
    return out.join(', ');
  }
  function svg(m, label){ return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 330" style="width:100%;max-width:560px;border:1px solid #dde3ea;border-radius:10px">${draw(m, {label})}</svg>`; }

  function mount(el, opt){
    if(!document.getElementById('sk-css')){ const st = document.createElement('style'); st.id = 'sk-css'; st.textContent = CSS; document.head.appendChild(st); }
    const chip = (k, sq) => `<button type="button" data-m="${k}"><i class="${sq ? 'sq' : ''}" style="background:${MK[k].c}"></i>${MK[k].name}</button>`;
    el.innerHTML = `<div class="sk-chips"><span class="sk-lbl">Structures</span>${chip('house',1)}${chip('garage',1)}${chip('shed',1)}${chip('drive',1)}</div>` +
      `<div class="sk-chips"><span class="sk-lbl">Utility</span>${chip('pole')}${chip('xfmr',1)}${chip('ped',1)}${chip('meter')}${chip('mp')}</div>` +
      `<div class="sk-chips"><span class="sk-lbl">In the way</span>${chip('trench')}${chip('gas')}${chip('well')}${chip('septic')}<button type="button" class="clear">Clear</button></div>` +
      `<p class="sk-note" style="margin:-2px 0 8px">Pick an item, then tap the sketch to place it. Drag to move. Tap a structure, then drag the yellow corner to resize. Tap a checked button to remove it. The trench line runs from the pole / transformer / pedestal to the meter.</p>` +
      `<svg viewBox="0 0 400 330" class="sk-site" role="img" aria-label="Site sketch"></svg><p class="sk-note">${CROW}</p>`;
    const svgEl = el.querySelector('svg');
    let active = 'meter', sel = null, dragging = null, resizing = null, off = {dx:0, dy:0};
    const M = () => { const m = opt.get() || {}; return m; };
    const commit = m => opt.set(m);
    function redraw(){
      const m = M();
      svgEl.innerHTML = draw(m, {live:true, sel, label: opt.label ? opt.label() : ''});
      el.querySelectorAll('[data-m]').forEach(b=>{ b.classList.toggle('placed', !!m[b.dataset.m]); b.classList.toggle('on', b.dataset.m === active); });
    }
    function setActive(k){ active = k; redraw(); }
    el.querySelectorAll('[data-m]').forEach(b => b.onclick = e => {
      e.preventDefault(); e.stopPropagation();
      const k = b.dataset.m, m = M();
      if(m[k]){ delete m[k]; if(sel===k) sel = null; commit(m); setActive('meter'); return; }
      sel = null; setActive(k);
    });
    el.querySelector('.clear').onclick = e => { e.preventDefault(); e.stopPropagation(); const n = M()._north; commit(n ? {_north:n} : {}); sel = null; redraw(); };
    function pt(e){
      const p = svgEl.createSVGPoint(); p.x = e.clientX; p.y = e.clientY;
      const ctm = svgEl.getScreenCTM(); const q = ctm ? p.matrixTransform(ctm.inverse()) : {x:200,y:250};
      return {x:Math.round(Math.min(392,Math.max(8,q.x))), y:Math.round(Math.min(322,Math.max(8,q.y)))};
    }
    function place(k, p){ const m = M(); m[k] = Object.assign({}, m[k] || {}, p); commit(m); redraw(); }
    svgEl.addEventListener('pointerdown', e => {
      const m = M();
      if(e.target.closest('[data-rose]')){ m._north = ((+m._north || 0) + 45) % 360; commit(m); redraw(); e.preventDefault(); return; }
      const rs = e.target.closest('[data-rs]');
      if(rs){ resizing = rs.dataset.rs; try{ svgEl.setPointerCapture(e.pointerId); }catch(_){} e.preventDefault(); return; }
      let hit = e.target.closest('[data-mk]');
      // tapping a structure with equipment picked (and not yet placed) puts the equipment there instead of grabbing the structure
      if(hit && MK[hit.dataset.mk].bld && hit.dataset.mk !== active && !MK[active].bld && !m[active]) hit = null;
      dragging = hit ? hit.dataset.mk : active;
      sel = MK[dragging].bld ? dragging : null;
      if(hit) active = dragging;
      const q = pt(e);
      if(hit && m[dragging]){ off = {dx:m[dragging].x-q.x, dy:m[dragging].y-q.y}; redraw(); }
      else { off = {dx:0, dy:0}; place(dragging, q); }
      try{ svgEl.setPointerCapture(e.pointerId); }catch(_){}
      e.preventDefault();
    });
    svgEl.addEventListener('pointermove', e => {
      if(resizing){ const m = M(), p = m[resizing], q = pt(e); if(p){ p.w = Math.round(Math.min(380, Math.max(20, 2*Math.abs(q.x-p.x)))); p.h = Math.round(Math.min(300, Math.max(20, 2*Math.abs(q.y-p.y)))); commit(m); redraw(); } return; }
      if(dragging){ const q = pt(e); place(dragging, {x:Math.round(Math.min(392,Math.max(8,q.x+off.dx))), y:Math.round(Math.min(322,Math.max(8,q.y+off.dy)))}); }
    });
    const end = () => { dragging = null; resizing = null; };
    svgEl.addEventListener('pointerup', end); svgEl.addEventListener('pointercancel', end);
    redraw();
    return {redraw};
  }
  window.EASketch = {mount, svg, describe, CROW};
})();
