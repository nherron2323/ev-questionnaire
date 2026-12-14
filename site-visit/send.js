/* "Finish this visit": sends the worksheet to the office through Web3Forms.
   Meant to run on electricace.com, where the page can reach api.web3forms.com. */
window.EASend = (function(){
  const OFFICE = 'QuoteThis@electricace.com';
  const W3F_KEY = '5e8544fe-40e5-45e6-966a-85664e37e55b';
  const SUP_KEY = 'dd364768-4c59-43b7-ada9-f1e2e96adc83';   // supplier quote requests only
  const esc = s => String(s == null ? '' : s).replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const CSS = `
  .eas{margin-top:26px;background:#f8fafc;border:1px solid #dde3ea;border-radius:14px;padding:20px;font-family:Inter,system-ui,-apple-system,Segoe UI,Roboto,sans-serif;color:#1b2430;text-align:left}
  .eas *{box-sizing:border-box;min-width:0}
  .eas h3{margin:0 0 4px;font-size:18px}.eas .lead{color:#5d6b7c;font-size:14px;margin:0 0 14px}
  .eas label.l{display:block;font-size:13px;font-weight:600;margin-bottom:6px}
  .eas textarea{width:100%;min-height:80px;padding:10px 12px;border:1.5px solid #dde3ea;border-radius:10px;font:inherit;font-size:16px;resize:vertical;background:#fff;color:#1b2430}
  .eas textarea:focus{outline:none;border-color:#eeb500;box-shadow:0 0 0 3px rgba(238,181,0,.2)}
  .eas .go{font:inherit;font-weight:700;border:0;border-radius:10px;padding:14px 22px;cursor:pointer;background:#eeb500;color:#1b1404;min-height:48px;width:100%;font-size:16px;margin-top:12px}
  .eas .go:hover{background:#d39f00}.eas .go:disabled{opacity:.6;cursor:default}
  .eas .go:focus-visible{outline:3px solid rgba(238,181,0,.55);outline-offset:2px}
  .eas .msg{display:none;margin-top:12px;font-size:14px;border-radius:10px;padding:10px 12px;background:#e9f8f1;color:#145c40}
  .eas .msg.err{background:#fdecea;color:#9a2a1a}.eas .msg a{color:inherit;font-weight:700}
  .eas .hint{color:#5d6b7c;font-size:12.5px}
  .eas .spin{display:inline-block;width:14px;height:14px;border:2px solid currentColor;border-right-color:transparent;border-radius:50%;animation:easr .8s linear infinite;vertical-align:-2px;margin-right:8px}
  @keyframes easr{to{transform:rotate(360deg)}}@media (prefers-reduced-motion:reduce){.eas .spin{animation:none}}`;

  async function post(body, isForm){
    const ctrl = new AbortController(); const t = setTimeout(() => ctrl.abort(), isForm ? 45000 : 15000);
    const res = await fetch('https://api.web3forms.com/submit', {method:'POST', ...(isForm ? {} : {headers:{'Content-Type':'application/json', Accept:'application/json'}}), body, signal: ctrl.signal});
    clearTimeout(t);
    const j = await res.json().catch(() => ({}));
    if(!res.ok || j.success === false) throw new Error(j.message || 'HTTP ' + res.status);
    return j;
  }
  function blobOf(dataUrl){
    try{ const [h, b] = dataUrl.split(','); const bin = atob(b); const u = new Uint8Array(bin.length); for(let i = 0; i < bin.length; i++) u[i] = bin.charCodeAt(i); return new Blob([u], {type: (h.match(/data:([^;]+)/) || [])[1] || 'image/jpeg'}); }catch(e){ return null; }
  }

  const LIMIT = 4.2e6;   // report PDF must leave room in the first ~5 MB submission
  function reencode(src, maxW, q){
    return new Promise(res => {
      const img = new Image();
      img.onload = () => { try{ const k = Math.min(1, maxW / Math.max(img.width, img.height)); if(k >= 1 && q >= .8){ res(src); return; } const c = document.createElement('canvas'); c.width = Math.round(img.width * k); c.height = Math.round(img.height * k); c.getContext('2d').drawImage(img, 0, 0, c.width, c.height); res(c.toDataURL('image/jpeg', q)); }catch(e){ res(src); } };
      img.onerror = () => res(src);
      img.src = src;
    });
  }

  /* ---------- PDF: render a report page (styling, sketch, photos) to a letter-size PDF ---------- */
  const H2P = 'https://cdnjs.cloudflare.com/ajax/libs/html2pdf.js/0.10.1/html2pdf.bundle.min.js';
  const sleep = ms => new Promise(r => setTimeout(r, ms));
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

  async function renderPdf(html, q){
    const fr = document.createElement('iframe');
    fr.setAttribute('aria-hidden', 'true'); fr.tabIndex = -1;
    fr.style.cssText = 'position:fixed;left:-12000px;top:0;width:816px;height:1056px;border:0;';
    const css = '<style>html,body{background:#fff!important}body{width:768px!important;max-width:768px!important;margin:0 auto!important;padding:8px 0 0!important;box-sizing:border-box}body>*:last-child{margin-bottom:0!important}' +
      '.card{box-shadow:none!important;border:1px solid #dde3ea}svg.sk{display:block;max-width:520px;margin:0 auto}' +
      '.photos{display:block!important}.photos figure{display:inline-block!important;width:48%!important;vertical-align:top;margin:0 1% 12px!important}' +
      '.photos figure img,.photos img{max-height:340px;object-fit:contain;background:#f6f8fb}' +
      'h1,h2,h3{page-break-after:avoid;break-after:avoid}button,.toolbar,.no-print{display:none!important}</style>';
    fr.srcdoc = /<\/head>/i.test(html) ? html.replace(/<\/head>/i, css + '<script src="' + H2P + '"><\/script></head>') : '<!DOCTYPE html><html><head>' + css + '<script src="' + H2P + '"><\/script></head><body>' + html + '</body></html>';
    document.body.appendChild(fr);
    try{
      await new Promise((res, rej) => { fr.onload = res; setTimeout(() => rej(new Error('Report page timed out')), 30000); });
      const w = fr.contentWindow, doc = fr.contentDocument;
      for(let i = 0; i < 150 && !w.html2pdf; i++) await sleep(100);
      if(!w.html2pdf) throw new Error('PDF tool could not load (no signal?)');
      await Promise.all([...doc.images].map(im => im.complete ? 0 : new Promise(r => { im.onload = im.onerror = r; setTimeout(r, 8000); })));
      // big inline drawings (the site sketch) render badly in the PDF tool, so turn each into a picture first
      for(const sv of [...doc.querySelectorAll('svg')]){
        const r = sv.getBoundingClientRect(); if(r.width < 120 || r.height < 80) continue;
        try{
          const c0 = sv.cloneNode(true); c0.setAttribute('xmlns', 'http://www.w3.org/2000/svg'); c0.setAttribute('width', r.width); c0.setAttribute('height', r.height);
          const url = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(new XMLSerializer().serializeToString(c0));
          const im = await new Promise((res, rej) => { const i = new Image(); i.onload = () => res(i); i.onerror = rej; i.src = url; });
          const cv = document.createElement('canvas'); cv.width = Math.round(r.width * 2); cv.height = Math.round(r.height * 2);
          const g = cv.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, cv.width, cv.height); g.drawImage(im, 0, 0, cv.width, cv.height);
          const out = doc.createElement('img'); out.src = cv.toDataURL('image/png'); out.className = sv.getAttribute('class') || '';
          out.style.cssText = `display:block;width:${r.width}px;height:${r.height}px;max-width:100%;margin:0 auto`;
          sv.replaceWith(out);
          await new Promise(res => out.complete ? res() : (out.onload = res));
        }catch(eSvg){}
      }
      if(doc.fonts && doc.fonts.ready) await Promise.race([doc.fonts.ready, sleep(3000)]);
      eaGluePdf(doc, (730) * (doc.body.getBoundingClientRect().width || 768) / (568));
      // build the options inside the frame: html2pdf checks arrays with instanceof, which fails across windows
      const opts = w.JSON.parse(JSON.stringify({
        margin: [28, 22, 34, 22],
        image: {type: 'jpeg', quality: q.jpeg},
        html2canvas: {scale: q.scale, useCORS: true, backgroundColor: '#ffffff', windowWidth: 816, logging: false},
        jsPDF: {unit: 'pt', format: 'letter', orientation: 'portrait', compress: true},
        pagebreak: {mode: ['css', 'legacy'], avoid: ['.keep', 'tr', 'li', 'figure', 'img', '.crew', '.it', '.stat', '.hero', '.quote', 'h2', 'h3']}
      }));
      return await w.html2pdf().set(opts).from(doc.body).outputPdf('blob');
    } finally { fr.remove(); }
  }
  async function shrinkImages(html, w, q){
    const parts = html.split(/(src="data:image\/(?:jpeg|jpg|png|webp);base64,[^"]+")/);
    for(let i = 1; i < parts.length; i += 2){
      const src = parts[i].slice(5, -1);
      if(src.length < 60000) continue;
      parts[i] = 'src="' + await reencode(src, w, q) + '"';
    }
    return parts.join('');
  }
  /* Build a PDF that fits Web3Forms' 5 MB attachment limit. Returns {blob, shrunk} or throws. */
  async function fitPdf(html){
    let b = await renderPdf(html, {scale: 2, jpeg: .85});
    if(b.size <= LIMIT) return {blob: b, shrunk: false};
    for(const [w, iq, sc, jq] of [[1200, .7, 1.6, .75], [900, .6, 1.4, .65], [700, .5, 1.2, .55]]){
      b = await renderPdf(await shrinkImages(html, w, iq), {scale: sc, jpeg: jq});
      if(b.size <= LIMIT) return {blob: b, shrunk: true};
    }
    throw new Error('Report is too large to attach');
  }
  async function fitFile(html, name){
    const mk = h => new Blob([h], {type:'text/html'});
    let b = mk(html);
    if(b.size <= LIMIT) return {blob: b, name, shrunk: false};
    for(const [w, q] of [[1200, .7], [900, .6], [700, .5], [500, .45]]){
      const parts = html.split(/(src="data:image\/(?:jpeg|jpg|png|webp);base64,[^"]+")/);
      for(let i = 1; i < parts.length; i += 2){
        const src = parts[i].slice(5, -1);
        if(src.length < 60000) continue; // leave logos and small images alone
        parts[i] = 'src="' + await reencode(src, w, q) + '"';
      }
      const h2 = parts.join(''); b = mk(h2);
      if(b.size <= LIMIT) return {blob: b, name, shrunk: true};
    }
    return null;
  }

  const mailto = (to, subj, body) => 'mailto:' + to + '?subject=' + encodeURIComponent(subj) + '&body=' + encodeURIComponent(body.length > 1800 ? body.slice(0, 1800) + '\n\n(Report continues; full copy attached or pasted.)' : body);
  /* Send one site visit to the office. d = {title, path, text, visit:{...}, file?:{html,name,what} | Promise}. Throws if the form can't be reached. */
  async function office(d){
    const v = d.visit || {};
    const fields = {
      access_key: W3F_KEY, subject: d.title, from_name: 'ElectricAce site visit · ' + d.path,
      name: v.customer || '—', email: v.email || OFFICE, replyto: v.email || OFFICE, phone: v.phone || '—',
      'Project': d.path, 'Worksheet version': (window.EAVisit && EAVisit.VERSION) || '—', 'Service address': v.address || '—', 'Visit date': v.date || '—', 'Prepared by': v.prepby || '—',
      message: d.text, botcheck: ''
    };
    if(d.file && typeof d.file.then === 'function') d.file = await d.file;
    let file = null, how = '';
    if(d.file){
      const base = (d.file.name || 'site-visit').replace(/\.(html?|pdf)$/i, '');
      try{
        if(d.file.pdf){
          const r = typeof d.file.pdf === 'function' ? await d.file.pdf() : await d.file.pdf;
          if(r.blob.size > LIMIT) throw new Error('PDF too large');
          file = {blob: r.blob, name: r.name || base + '.pdf'}; how = 'PDF';
        } else if(d.file.html){
          const r = await fitPdf(d.file.html);
          file = {blob: r.blob, name: base + '.pdf', shrunk: r.shrunk}; how = 'PDF';
        }
      }catch(ePdf){
        if(d.file.html){ const h = await fitFile(d.file.html, base + '.html'); if(h){ file = h; how = 'HTML'; } }
      }
    }
    // photos as their own attachments, packed into as many ~5 MB submissions as needed
    let photosF = [];
    try{ photosF = await gatherFiles(d); }catch(eP){ photosF = []; }
    const first = file ? file.blob.size : 0;
    for(const f of photosF){ let q = 0.72, m = 1400; while(f.blob.size > BUDGET - first && m >= 600){ f.blob = await shrinkBlob(f.blob, m, q); m -= 200; q -= 0.06; } }
    if(!file && !photosF.length){
      await post(JSON.stringify(fields), false);
      return d.file ? {extra: ' The full report couldn\'t be attached. Download it and email it to the office.', warn: true} : {extra: '', warn: false};
    }
    const batches = [file ? [file] : []]; let room = BUDGET - first;
    for(const f of photosF){
      if(f.blob.size <= room){ batches[batches.length - 1].push(f); room -= f.blob.size; }
      else { batches.push([f]); room = BUDGET - f.blob.size; }
    }
    const N = batches.length, nP = photosF.length;
    // too big for one form email: offer to send everything as ONE email from the phone's mail app instead
    if(N > 1 && d.chooserAnchor !== false){
      const files = (file ? [file] : []).concat(photosF).map(f => { try{ return new File([f.blob], f.name, {type: f.blob.type || (/\.pdf$/i.test(f.name) ? 'application/pdf' : /\.html?$/i.test(f.name) ? 'text/html' : 'image/jpeg')}); }catch(e){ return null; } }).filter(Boolean);
      let ok = false; try{ ok = !!(navigator.canShare && navigator.share && files.length && navigator.canShare({files})); }catch(e){}
      if(ok){
        const mb = files.reduce((a, f) => a + f.size, 0) / 1e6;
        const choice = await chooser({anchor: d.chooserAnchor, N, nP, mb, files, subject: d.title, body: d.text, hasReport: !!file});
        if(choice === 'mail'){
          // the files went from the mail app; still get the words to the office through the form, in case the email is slow or stuck
          try{ await post(JSON.stringify(Object.assign({}, fields, {'Attachments': `Report${file ? ' PDF' : ''} + ${nP} photo${nP === 1 ? '' : 's'} sent separately as one email from the installer's mail app (${mb.toFixed(1)} MB).`})), false); }catch(e){}
          return {extra: ` ${file ? 'The report and ' : 'The '}${nP} photo${nP === 1 ? '' : 's'} went as one email from your mail app, and the office got the details through the form too. Check your Sent folder to make sure it went.`, warn: false};
        }
      }
    }
    let pn = 0;
    for(let k = 0; k < N; k++){
      const fd = new FormData();
      const f2 = k === 0
        ? Object.assign({}, fields, {'Attachments': (file ? (how === 'PDF' ? 'Report PDF' : 'Report file') : 'No report file') + ` + ${nP} photo${nP === 1 ? '' : 's'}` + (N > 1 ? ` across ${N} emails` : '')}, N > 1 ? {subject: `${d.title} (1 of ${N})`} : {})
        : Object.assign({}, fields, {subject: `${d.title} (photos ${k + 1} of ${N})`, message: `More photos for ${d.title}. The report is attached to email 1 of ${N}.`});
      Object.entries(f2).forEach(([key, x]) => fd.append(key, x));
      batches[k].forEach(f => fd.append(f === file ? 'report' : 'photo_' + (++pn), f.blob, f.name));
      let tries = 0;
      for(;;){
        try{ await post(fd, true); break; }
        catch(err){
          if(++tries < 2 && navigator.onLine !== false){ await sleep(2500); continue; }
          if(k === 0){
            // the attachments never went: still get the words to the office
            await post(JSON.stringify(Object.assign({}, fields, {'Attachments': 'The report and photos could not be attached. Download the report from the worksheet and email it with the photos.'})), false);
            return {extra: ' The report and photos couldn\'t be attached. Download the report and email it with the photos to the office.', warn: true};
          }
          return {extra: ` Email 1${k > 1 ? '–' + k : ''} of ${N} went through with the report, but the rest of the photos didn't. Send again when you have signal (the office may get the first part twice), or text the remaining photos to 845.232.2135.`, warn: true};
        }
      }
    }
    const what = (file ? `full report${how === 'PDF' ? ' (PDF)' : ''}` : 'report text only') + (nP ? ` and ${nP} photo${nP > 1 ? 's' : ''}` : '');
    return {extra: ` Attached: ${what}${N > 1 ? ` (${N} emails, so every photo fits)` : ''}.${file && file.shrunk ? ' Photos in the PDF were shrunk to fit; the separate photos are full size.' : ''}${how === 'HTML' ? ' The PDF couldn\'t be made on this phone, so the report went as a web page file.' : ''}`, warn: how === 'HTML'};
  }

  /* Choice card: one email from the mail app (share sheet) or several form emails. Resolves 'mail' or 'form'. */
  function chooser(o){
    return new Promise(resolve => {
      if(!document.getElementById('easCss')){ const st = document.createElement('style'); st.id = 'easCss'; st.textContent = CSS; document.head.appendChild(st); }
      const card = document.createElement('div'); card.className = 'eas easc';
      card.innerHTML = `<h3>Send it as one email?</h3>
        <p class="lead">${o.hasReport ? 'The report and ' : 'The '}${o.nP} photo${o.nP === 1 ? '' : 's'} come to ${o.mb.toFixed(1)} MB. That's too big for one form email, so the form would split it into <b>${o.N} separate emails</b>.</p>
        <button type="button" class="go" data-mail>📧 Send as one email from my mail app</button>
        <p class="hint" style="margin:8px 0 0">Your phone's share menu opens with ${o.hasReport ? 'the report PDF and ' : ''}every photo attached: pick <b>Mail</b> (or Outlook / Gmail), and send it to <b>${esc(OFFICE)}</b>. iPhone Mail sends big attachments with Mail Drop.</p>
        <button type="button" class="go" data-copy style="background:#fff;border:1.5px solid #dde3ea;color:#1b2430;margin-top:10px">Copy the office address</button>
        <button type="button" class="go" data-form style="background:#fff;border:1.5px solid #dde3ea;color:#1b2430;margin-top:10px">Send as ${o.N} form emails instead</button>
        <div class="msg" role="status"></div>`;
      const at = o.anchor && o.anchor.nodeType === 1 ? o.anchor : null;
      if(at) at.appendChild(card); else document.body.appendChild(card);
      try{ card.scrollIntoView({behavior: 'smooth', block: 'center'}); }catch(e){}
      const msg = card.querySelector('.msg');
      const say = (t, err) => { msg.style.display = 'block'; msg.className = 'msg' + (err ? ' err' : ''); msg.innerHTML = t; };
      const done = v => { card.remove(); resolve(v); };
      card.querySelector('[data-copy]').onclick = e => {
        const b = e.currentTarget;
        try{ navigator.clipboard.writeText(OFFICE).then(() => { b.textContent = '✓ Copied ' + OFFICE; }, () => { b.textContent = OFFICE; }); }catch(x){ b.textContent = OFFICE; }
      };
      card.querySelector('[data-form]').onclick = () => done('form');
      card.querySelector('[data-mail]').onclick = () => {
        // share() has to start right here in the tap, so nothing is awaited before it
        const text = 'To: ' + OFFICE + '\nSubject: ' + o.subject + '\n\n' + o.body;
        navigator.share({files: o.files, title: o.subject, text}).then(() => done('mail'), err => {
          if(err && err.name === 'AbortError') say('Nothing was sent. Tap a button to try again.');
          else say('The share menu didn\'t open here (' + esc(err && err.message || 'not supported') + '). Use the form emails instead.', true);
        });
      };
    });
  }

  /* Quote list to the supplier on the supplier key (its recipient is set in Web3Forms). Replies come back to the office. */
  async function supplier(d){
    await post(JSON.stringify({access_key: SUP_KEY, subject: d.title, from_name: 'ElectricAce', name: 'ElectricAce', email: OFFICE, replyto: OFFICE, message: d.text, botcheck: ''}), false);
  }
  /* ---------- photos: every photo also goes as its own attachment (full size, never dropped) ---------- */
  // Web3Forms takes about 5 MB per submission, so photos are packed into as many submissions as needed.
  const BUDGET = 4.4e6;
  const safeName = x => (String(x || 'file').replace(/[^\w\- ]+/g, '').trim().replace(/\s+/g, '-').slice(0, 60)) || 'file';
  async function toBlob(p){
    if(p.blob) return p.blob;
    if(p.d) return blobOf(p.d);
    if(p.url){ try{ const r = await fetch(p.url); if(r.ok) return await r.blob(); }catch(e){} }
    return null;
  }
  function shrinkBlob(blob, max, q){
    return new Promise(res => {
      const u = URL.createObjectURL(blob), img = new Image();
      img.onload = () => {
        const sc = Math.min(1, max / Math.max(img.naturalWidth, img.naturalHeight));
        const c = document.createElement('canvas'); c.width = Math.round(img.naturalWidth * sc); c.height = Math.round(img.naturalHeight * sc);
        const g = c.getContext('2d'); g.fillStyle = '#fff'; g.fillRect(0, 0, c.width, c.height); g.drawImage(img, 0, 0, c.width, c.height);
        URL.revokeObjectURL(u); c.toBlob(b => res(b && b.size < blob.size ? b : blob), 'image/jpeg', q);
      };
      img.onerror = () => { URL.revokeObjectURL(u); res(blob); };
      img.src = u;
    });
  }
  async function gatherFiles(d){
    const out = [], list = (typeof d.photos === 'function' ? await d.photos() : d.photos) || [];
    let i = 0;
    for(const p of list){
      let b = await toBlob(p); if(!b) continue;
      const png = (p.type || b.type) === 'image/png';
      if(!png && b.size > 900e3) b = await shrinkBlob(b, 1600, 0.8);
      i++; out.push({blob: b, name: String(i).padStart(2, '0') + '-' + safeName(p.c || p.name || 'photo') + (png ? '.png' : '.jpg')});
    }
    return out;
  }

  let n = 0;
  function mount(anchor, getData, opts){
    opts = opts || {};
    if(!document.getElementById('easCss')){ const st = document.createElement('style'); st.id = 'easCss'; st.textContent = CSS; document.head.appendChild(st); }
    const id = 'easNote' + (++n);
    const box = document.createElement('div'); box.className = 'eas';
    box.innerHTML = `<h3>Finish this visit</h3><p class="lead">Sends everything on this worksheet to the office (${esc(OFFICE)}), with the full report attached.</p>
      <label class="l" for="${id}">Note for the office <span class="hint">(optional)</span></label>
      <textarea id="${id}" placeholder="Anything the estimator should know first"></textarea>
      <button type="button" class="go">Send to the office</button>
      <div class="msg" role="status"></div>`;
    if(opts.before) anchor.parentNode.insertBefore(box, anchor); else if(opts.after) anchor.insertAdjacentElement('afterend', box); else anchor.appendChild(box);
    const btn = box.querySelector('.go'), msg = box.querySelector('.msg'), note = box.querySelector('textarea');
    const say = (h, err) => { msg.style.display = h ? 'block' : 'none'; msg.className = 'msg' + (err ? ' err' : ''); msg.innerHTML = h || ''; };
    let sending = false;
    btn.addEventListener('click', async () => {
      if(sending) return;
      sending = true; btn.disabled = true; btn.innerHTML = '<span class="spin"></span>Building the report…'; say('');
      let d, text = '';
      try{
        d = await getData();
        if(note.value.trim()) d.text = 'NOTE FROM THE INSTALLER\n' + note.value.trim() + '\n\n' + d.text;
        text = d.text;
        btn.innerHTML = '<span class="spin"></span>Sending…';
        d.chooserAnchor = box;
        btn.innerHTML = '<span class="spin"></span>Sending…';
        const r = await office(d);
        say('✅ Sent to the office.' + esc(r.extra), r.warn);
        btn.textContent = 'Sent'; sending = false; return;
      }catch(e){
        say(`Couldn't reach the office form${navigator.onLine === false ? ' (no signal)' : ''}. Try again when you have signal, or <a href="${esc(mailto(OFFICE, d ? d.title : 'Site visit', text))}">email it instead</a> to ${esc(OFFICE)}. Use <b>Download report</b> to include the diagram and photos.`, true);
      }
      sending = false; btn.disabled = false; btn.textContent = 'Send to the office';
    });
    return box;
  }
  return {mount, office, supplier, mailto, OFFICE, fitPdf};
})();
