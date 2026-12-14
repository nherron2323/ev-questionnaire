/* Battery storage (ESS) installation path */
(function(){
/* Typical datasheet numbers; the worksheet tells staff to confirm against the current spec sheet. */
const UNITS = {
  pw3:   {n:'Tesla Powerwall 3', kwh:13.5, kw:11.5, ctl:'Tesla Backup Gateway 2 (whole-home) or Backup Switch', solar:true},
  pw2:   {n:'Tesla Powerwall 2 / 2+', kwh:13.5, kw:5, ctl:'Tesla Backup Gateway 2'},
  enp5:  {n:'Enphase IQ Battery 5P', kwh:5, kw:3.84, ctl:'Enphase IQ System Controller 3 / 3G + IQ Combiner'},
  frank: {n:'FranklinWH aPower 2', kwh:15, kw:10, ctl:'FranklinWH aGate', fwh:true, lra:'Starts up to a 5-ton AC'},
  frankx:{n:'FranklinWH aPower / aPower X', kwh:13.6, kw:5, ctl:'FranklinWH aGate', fwh:true, lra:'118 A LRA (about a 4-ton AC)'},
  se:    {n:'SolarEdge Home Battery', kwh:9.7, kw:5, ctl:'SolarEdge Backup Interface (with a Home Hub inverter)'},
  gen:   {n:'Generac PWRcell 2', kwh:0, kw:0, ctl:'Generac PWRcell inverter + ATS / PWRmanager'},
  other: {n:'Other / customer choice', kwh:0, kw:0, ctl:'Per manufacturer'}
};
const STD = [15,20,25,30,35,40,45,50,60,70,80,90,100,110,125,150,175,200];
const ocpd = a => STD.find(s => s >= a) || 200;
const CU = a => a <= 20 ? '12' : a <= 30 ? '10' : a <= 50 ? '8' : a <= 65 ? '6' : a <= 85 ? '4' : a <= 100 ? '3' : a <= 115 ? '2' : a <= 130 ? '1' : a <= 150 ? '1/0' : '2/0';
const U = v => UNITS[v.brand] || UNITS.other;
const nBatt = v => Math.max(0, num(v.battN) || 0);
const nExp = v => v.brand === 'pw3' ? Math.max(0, num(v.expN) || 0) : 0;
const unitKwh = v => num(v.unitKwh) || U(v).kwh;
const unitKw = v => v.brand === 'frank' && v.fwhOut ? +v.fwhOut : (num(v.unitKw) || U(v).kw);
const FWH = v => !!U(v).fwh;
const totKwh = v => Math.round((nBatt(v) + nExp(v)) * unitKwh(v) * 10) / 10;
const totKw = v => Math.round(nBatt(v) * unitKw(v) * 100) / 100;   // expansion units add energy, not power
const unitBkr = v => unitKw(v) ? ocpd(unitKw(v) * 1000 / 240 * 1.25) : 0;   // each battery inverter gets its own breaker
const backfeed = v => nBatt(v) * unitBkr(v);
const bkrTxt = v => (nBatt(v) > 1 ? nBatt(v) + ' × ' : '') + unitBkr(v) + ' A';
const daily = v => num(v.monthKwh) ? num(v.monthKwh) / 30 : 0;
const share = v => ({whole:1, partial:.55, crit:.35})[v.scope] || 1;
const BIG = [['well','Well pump',1],['sump','Sump pump',0],['fridge','Refrigerator / freezer',0],['heat','Furnace / boiler',0],['hp','Heat pump',1],['ac','Central AC',1],['range','Electric range',0],['wh','Electric water heater',0],['dryer','Electric dryer',0],['ev','EV charger',0],['med','Medical equipment',0],['office','Home office / internet',0]];

/* ---------- NEC 220.82 optional calculation (existing dwelling; 220.83 when adding load) ---------- */
const CALC = v => v.scope === 'whole' || v.scope === 'partial' || v.interc === 'derate';
const WELLVA = {'0.5':1176, '0.75':1656, '1':1920, '1.5':2400, '2':2880};   // NEC Table 430.248 FLC × 240 V
const HL = [['range','Electric range / oven',12000],['cook','Separate cooktop + wall oven',14000],['dryer','Electric dryer',5000],['wh','Electric water heater',4500],['tankless','Electric tankless water heater',24000],
  ['dw','Dishwasher',1200],['disp','Disposal',900],['micro','Built-in microwave',1500],['well','Well pump',0],['sump','Sump pump',1176],['spa','Hot tub / spa',7500],['pool','Pool pump',2300],['ev','EV charger',0],['other','Other fixed load',0]];
const CHG = {pw3:5, pw2:5, enp5:3.84, frank:8, frankx:5, se:5};     // typical grid-charge kW per battery (datasheets)
const chargeKw = v => nBatt(v) * (CHG[v.brand] || unitKw(v) || 0);
function lcItems(v, drop){
  drop = drop || [];
  return HL.filter(h => inc(v.houseLoads, h[0]) && !drop.includes(h[0])).map(h => {
    let va = h[2];
    if(h[0] === 'well') va = WELLVA[v.wellHp] || 1920;
    if(h[0] === 'ev') va = (+v.evA || 40) * 240;
    if(h[0] === 'range' && num(v.rangeKw)) va = num(v.rangeKw) * 1000;
    if(h[0] === 'other') va = num(v.otherKw) * 1000;
    return [h[1], va];
  }).filter(x => x[1] > 0);
}
function loadCalc(v, drop, extraVA){
  drop = drop || [];
  const sq = num(v.lcSqft); if(!sq) return null;
  const items = lcItems(v, drop);
  const general = sq * 3 + 2 * 1500 + 1500, appl = items.reduce((a, x) => a + x[1], 0) + (extraVA || 0);
  const B = general + appl, dB = Math.min(B, 10000) + 0.4 * Math.max(0, B - 10000);
  const t = drop.includes('ac') ? 0 : (+v.lcTons || 0), cool = t * 1400;      // compressor VA ≈ 1,400 per ton (MCA-based)
  const opts = [['220.82(C)(1) A/C 100%', cool]];
  if(v.heatSys === 'hp') opts.push(num(v.auxKw) ? ['220.82(C)(3) heat pump + 65% supplemental heat', cool + 0.65 * num(v.auxKw) * 1000] : ['220.82(C)(2) heat pump 100%', cool]);
  if(v.heatSys === 'elec') opts.push(v.elecZones === '4' ? ['220.82(C)(5) electric heat 40% (4+ units)', 0.4 * num(v.elecKw) * 1000] : ['220.82(C)(4) electric heat 65%', 0.65 * num(v.elecKw) * 1000]);
  if(v.heatSys === 'fossil') opts.push(['Furnace / boiler blower & circulators', 1176]);
  const hv = opts.reduce((m, o) => o[1] > m[1] ? o : m, opts[0]);
  const total = dB + hv[1];
  return {sq, items, general, appl, B, dB, hvac:hv, total, amps: total / 240, kw: total / 1000};
}
const shedList = v => FWH(v) ? (v.fwhSmart || []).map(x => ({ev:'ev', ac:'ac', pool:'pool', wh:'wh'})[x] || x).concat(inc(v.fwhSmart, 'pool') ? ['spa'] : []) : (v.shedLoads || []);
const battLC = v => loadCalc(v, v.scope === 'partial' ? shedList(v) : []);
const STDMAIN = [60,70,80,90,100,110,125,150,175,200,225];

const steps = [
  {title:'Job', h:'Job info', lead:'Who and where. This is shared with every other project you start on this visit.', fields: jobFields()},

  {title:'Project', h:'What does the customer want the battery to do?', fields:[
    {id:'goal', type:'check', label:'Goals', opts:[['backup','Backup power during outages'],['solar','Store solar for the evening'],['tou','Save on time-of-use rates'],['grid','Grid services / utility program'],['offgrid','Off-grid or mostly off-grid']]},
    {id:'scope', type:'radio', label:'What should run on battery?', opts:[['whole','Whole home','Gateway at the service; everything stays on'],['partial','Most of the home','Whole home, big loads managed or shed'],['crit','Essential circuits only','Backup loads panel with the circuits that matter']]},
    {id:'solar', type:'radio', label:'Solar', opts:[['none','No solar'],['exist','Existing solar'],['new','New solar with this job'],['future','Planned later']]},
    {id:'solarKw', label:'Solar size', hint:'kW DC', type:'number', half:true, show:v => v.solar === 'exist' || v.solar === 'new'},
    {id:'solarInv', type:'radio', label:'Solar inverter', show:v => v.solar === 'exist', opts:[['micro','Microinverters','Enphase etc.'],['string','String inverter'],['opt','String + optimizers','SolarEdge etc.'],['unk','Not sure']]},
    {id:'solarBkr', label:'Existing solar backfeed breaker', hint:'amps', type:'number', half:true, show:v => v.solar === 'exist'},
    {id:'solarBrand', label:'Solar inverter brand / model', half:true, show:v => v.solar === 'exist'},
    {id:'gen', type:'radio', label:'Generator on site?', opts:[['none','No'],['standby','Standby generator','Integration or separate ATS'],['portable','Portable + inlet']]},
    {id:'brand', type:'radio', label:'Battery system', opts:Object.keys(UNITS).map(k => [k, UNITS[k].n])},
    {id:'battN', type:'stepper', label:'Batteries', hint:'units with an inverter', half:true, def:1},
    {id:'expN', type:'stepper', label:'Expansion units', hint:'Powerwall 3 Expansion, energy only', half:true, def:0, show:v => v.brand === 'pw3'},
    {type:'h', text:'FranklinWH', show:FWH},
    {id:'fwhOut', type:'radio', label:'aPower 2 output setting', hint:'sets the breaker in the aGate', sm:true, show:v => v.brand === 'frank', opts:[['10','10 kW · 60 A'],['8.4','8.4 kW · 50 A'],['6.7','6.7 kW · 40 A'],['5','5 kW · 30 A']], def:'10'},
    {id:'fwhSmart', type:'check', label:'aGate Smart Circuits', hint:'loads the aGate can shed or schedule', show:FWH, opts:[['ev','EV charger'],['ac','AC / heat pump'],['pool','Pool / spa'],['wh','Water heater'],['other','Other big load']]},
    {id:'fwhGen', type:'radio', label:'Generator into the aGate', show:v => FWH(v) && v.gen === 'standby', opts:[['yes','Yes, aGate generator input','Generator Module'],['no','No, keep the generator ATS separate']]},
    {id:'fwhAgate', type:'radio', label:'aGate role', show:FWH, opts:[['svc','Service entrance (whole home)','Utility → aGate → main panel'],['sub','Feeds a backup loads panel'],['unk','Decide at design']]},
    {id:'unitKwh', label:'Usable kWh per unit', hint:'from the spec sheet', type:'number', half:true, show:v => !U(v).kwh},
    {id:'unitKw', label:'Continuous kW per unit', hint:'from the spec sheet', type:'number', half:true, show:v => !U(v).kw},
    {id:'calcSys', type:'calc', html:v => nBatt(v) ? `<b>${totKwh(v)} kWh usable · ${totKw(v)} kW continuous</b> (${nBatt(v)} × ${U(v).n}${nExp(v) ? ' + ' + nExp(v) + ' expansion' : ''}). Control: ${U(v).ctl}.<br><span class="hint">Typical datasheet numbers. Confirm against the current spec sheet before quoting.</span>` : ''}
  ]},

  {title:'Loads', h:'Energy use & backup loads', lead:'From the utility bill and a walk-through. Used for a rough backup-time estimate.', fields:[
    {id:'monthKwh', label:'Average monthly use', hint:'kWh, from the bill', type:'number', half:true},
    {id:'peakKwh', label:'Highest month', hint:'kWh (winter heat pump / summer AC)', type:'number', half:true},
    {id:'backLoads', type:'check', label:'Loads that must run on battery', opts:BIG.map(b => [b[0], b[1]])},
    {id:'acTons', type:'radio', label:'Largest AC / heat pump', sm:true, show:v => inc(v.backLoads, 'ac') || inc(v.backLoads, 'hp'), opts:[['2','2 ton'],['3','3 ton'],['4','4 ton'],['5','5 ton']]},
    {id:'softStart', type:'radio', label:'Soft starter on the AC / heat pump?', sm:true, show:v => inc(v.backLoads, 'ac') || inc(v.backLoads, 'hp'), opts:[['yes','Yes'],['no','No'],['inv','Inverter unit (not needed)']]},
    {id:'outage', type:'radio', label:'Typical outage length', opts:[['hrs','A few hours'],['day','About a day'],['days','2–3 days'],['week','A week or more']]},
    {type:'h', text:'Load calculation (NEC 220.82)', show:CALC},
    {type:'note', show:CALC, text:'Count everything the battery will carry (whole-home) or everything on the service (derating the main). Use nameplate numbers when you have them.'},
    {id:'lcSqft', label:'Living area', hint:'sq ft, finished', type:'number', half:true, show:CALC},
    {id:'heatSys', type:'radio', label:'Heat', show:CALC, opts:[['fossil','Gas / oil / propane furnace or boiler'],['hp','Heat pump'],['elec','Electric resistance (baseboard, furnace)'],['none','None / wood']]},
    {id:'lcTons', type:'radio', label:'Central AC / heat pump, total tons', sm:true, show:CALC, opts:[['0','None'],['1.5','1.5'],['2','2'],['3','3'],['4','4'],['5','5'],['6','6+']]},
    {id:'auxKw', type:'radio', label:'Heat pump backup strips', sm:true, show:v => CALC(v) && v.heatSys === 'hp', opts:[['0','None'],['5','5 kW'],['10','10 kW'],['15','15 kW'],['20','20 kW']]},
    {id:'elecKw', label:'Electric heat', hint:'kW total', type:'number', half:true, show:v => CALC(v) && v.heatSys === 'elec'},
    {id:'elecZones', type:'radio', label:'Electric heat controls', sm:true, show:v => CALC(v) && v.heatSys === 'elec', opts:[['1','1–3 units / thermostats'],['4','4 or more']]},
    {id:'houseLoads', type:'check', label:'Fixed appliances in the house', show:CALC, opts:HL.map(h => [h[0], h[1] + (h[2] ? ' · ' + (h[2] / 1000) + ' kVA' : '')])},
    {id:'rangeKw', label:'Range nameplate', hint:'kW, if not 12', type:'number', half:true, show:v => CALC(v) && inc(v.houseLoads, 'range')},
    {id:'wellHp', type:'radio', label:'Well pump', sm:true, show:v => (CALC(v) && inc(v.houseLoads, 'well')) || inc(v.backLoads, 'well'), opts:[['0.5','½ HP'],['0.75','¾ HP'],['1','1 HP'],['1.5','1½ HP'],['2','2 HP+']]},
    {id:'evA', type:'radio', label:'EV charger circuit', sm:true, show:v => CALC(v) && inc(v.houseLoads, 'ev'), opts:[['16','16 A'],['32','32 A'],['40','40 A'],['48','48 A']], def:'40'},
    {id:'otherKw', label:'Other fixed load', hint:'kW', type:'number', half:true, show:v => CALC(v) && inc(v.houseLoads, 'other')},
    {id:'shedLoads', type:'check', label:'Loads on load managers / shed during an outage', hint:'left out of the battery check', show:v => v.scope === 'partial' && !FWH(v), opts:[['ev','EV charger'],['ac','Central AC / heat pump'],['range','Range'],['dryer','Dryer'],['wh','Water heater'],['tankless','Tankless water heater'],['spa','Hot tub'],['pool','Pool pump']]},
    {id:'calcLC', type:'calc', html:v => { const c = loadCalc(v); if(!CALC(v) || !c) return ''; const bc = battLC(v), kw = totKw(v);
      let h = `<b>NEC 220.82: ${Math.round(c.total).toLocaleString()} VA · ${Math.round(c.amps)} A at 240 V</b><br>General ${c.sq.toLocaleString()} sq ft × 3 + 3 small-appliance/laundry circuits = ${c.general.toLocaleString()} VA; fixed appliances ${c.appl.toLocaleString()} VA; first 10 kVA at 100%, rest at 40% = ${Math.round(c.dB).toLocaleString()} VA. Heating/cooling (largest): ${c.hvac[0]} = ${Math.round(c.hvac[1]).toLocaleString()} VA.`;
      if((v.scope === 'whole' || v.scope === 'partial') && kw && bc) h += `<br><b>Battery check: ${bc.kw.toFixed(1)} kW calculated${v.scope === 'partial' && shedList(v).length ? ' (managed loads left out)' : ''} vs ${kw} kW continuous</b>: ` + (bc.kw <= kw ? 'the battery can carry it.' : 'over the battery. Add load management, another battery, or back up essential circuits only.');
      return h; }},
    {id:'calcLoads', type:'calc', html:v => { if(!daily(v) || !totKwh(v)) return ''; const use = daily(v) * share(v), h = totKwh(v) / (use / 24); return `<b>About ${h >= 48 ? (h / 24).toFixed(1) + ' days' : Math.round(h) + ' hours'} of backup</b> with no solar recharge (${totKwh(v)} kWh ÷ ~${use.toFixed(1)} kWh/day ${v.scope === 'whole' ? 'whole-home' : 'for the backed-up circuits'}). Heating and cooling days use more.`; }}
  ]},

  {title:'Location', h:'Battery & gateway location', lead:'NY Residential Code ESS rules (IRC R328 / NFPA 855) and the manufacturer\'s manual decide where it can go. Confirm with the inspector.', fields:[
    {id:'loc', type:'radio', label:'Battery location', opts:[['garage','Garage (attached)'],['dgarage','Detached garage / outbuilding'],['outside','Outside wall'],['bsmt','Basement / utility room'],['other','Somewhere else']]},
    {id:'locSide', type:'radio', label:'Side of the house', sm:true, show:v => v.loc === 'outside', opts:[['A','A · Front'],['B','B · Left'],['C','C · Rear'],['D','D · Right']]},
    {id:'mountSurf', type:'radio', label:'Mounting', opts:[['stud','Wall, wood studs'],['masonry','Masonry / concrete wall'],['floor','Floor / ground stand'],['pad','Concrete pad']]},
    {id:'vehicle', type:'radio', label:'In a vehicle path?', sm:true, show:v => v.loc === 'garage' || v.loc === 'dgarage', opts:[['yes','Yes, needs bollards'],['no','No']]},
    {id:'temp', type:'radio', label:'Space temperature', opts:[['cond','Heated / conditioned'],['unheated','Unheated, can freeze'],['sun','Direct sun / hot']]},
    {id:'clear', type:'check', label:'Clearances checked', opts:[['3ft','3 ft from doors & windows (outdoors)'],['vent','Away from gas meter, regulator vents, dryer vent'],['egress','Not blocking egress / not under stairs'],['flood','Above flood / snow line'],['work','Working space in front']]},
    {id:'alarm', type:'radio', label:'Smoke / heat alarm in that space', sm:true, show:v => v.loc !== 'outside', opts:[['yes','Already there'],['no','Add one']]},
    {id:'gwLoc', type:'radio', label:'Gateway / controller', opts:[['next','Next to the meter / main panel'],['inside','Inside by the main panel'],['meter','Meter collar (Backup Switch)','Only where the utility allows it']]},
    {id:'distPanel', label:'Main panel to gateway', hint:'ft', type:'number', half:true},
    {id:'distBatt', label:'Gateway to battery', hint:'ft', type:'number', half:true},
    {id:'wifi', type:'radio', label:'Wi-Fi / internet at the battery', sm:true, opts:[['good','Good'],['weak','Weak'],['none','None, needs cellular / ethernet']]},
    {id:'locPhotos', type:'photos', label:'Battery & gateway locations', btn:'Add location photos'}
  ]},

  {title:'Electrical', h:'Service & interconnection', lead:'Read the panel label for bus rating. The 120% rule (NEC 705.12) is checked below.', fields:[
    {id:'svcSize', type:'radio', label:'Main service', sm:true, opts:[['100','100 A'],['125','125 A'],['150','150 A'],['200','200 A'],['400','320/400 A']], visit:'svcSize'},
    {id:'mainBkr', label:'Main breaker', hint:'amps', type:'number', half:true},
    {id:'busRating', label:'Panel bus rating', hint:'amps, from the label', type:'number', half:true},
    {id:'panelBrand', type:'select', label:'Panel brand', half:true, opts:['Square D Homeline','Square D QO','Eaton BR','Eaton CH','Siemens','GE','Leviton','Murray','Federal Pacific (FPE)','Zinsco','Other']},
    {id:'meterMain', type:'radio', label:'Service disconnect', opts:[['inside','Main breaker in the inside panel'],['mm','Outdoor meter-main'],['disc','Separate outdoor disconnect']]},
    {id:'spaces', type:'radio', label:'Open breaker spaces', sm:true, opts:[['0','None'],['1-2','1–2'],['3-6','3–6'],['7+','7+']]},
    {id:'interc', type:'radio', label:'Interconnection', opts:[['load','Load-side breaker','705.12, 120% rule'],['supply','Supply-side connection','705.11, between meter and main'],['derate','Derate the main breaker','Load calc needed'],['pcs','Power control system','705.13, manufacturer PCS setting']]},
    {id:'calc120', type:'calc', html:v => { const b = num(v.busRating), m = num(v.mainBkr); if(!b || !m || !backfeed(v)) return ''; const src = backfeed(v) + (num(v.solarBkr) || 0), allow = b * 1.2 - m; return `<b>120% rule: ${src} A of backfeed (${bkrTxt(v)}${num(v.solarBkr) ? ' + ' + num(v.solarBkr) + ' A solar' : ''}) vs ${allow} A allowed</b> (${b} A bus × 1.2 − ${m} A main). ` + (src <= allow ? 'Load-side breaker at the opposite end of the bus works.' : 'Too much for a load-side breaker: use a supply-side connection, derate the main, or a power control system.'); }},
    {id:'critCkts', label:'Circuits to move to a backup loads panel', type:'number', half:true, show:v => v.scope === 'crit'},
    {id:'critSpaces', type:'radio', label:'Backup loads panel', sm:true, show:v => v.scope === 'crit', opts:[['12','12 space'],['20','20 space'],['30','30 space']]},
    {id:'rods', type:'radio', label:'Grounding electrodes', sm:true, opts:[['ok','Two rods / Ufer, good'],['one','One rod'],['none','None found']]},
    {id:'runRoute', type:'radio', label:'Conductor route', opts:[['in','Inside, open framing'],['fish','Fish finished space'],['out','Exterior conduit'],['ug','Underground']]},
    {id:'rsd', type:'radio', label:'Rapid shutdown / ESS disconnect', hint:'NEC 690.12 / 706.15', opts:[['inc','Built into the system'],['add','Add an outdoor ESS disconnect'],['unk','Check the manual']]},
    {id:'panelPhotos', type:'photos', label:'Meter, main panel label & inside of the panel', btn:'Add panel photos'}
  ]},

  {title:'Utility', h:'Utility, permits & site', fields:[
    {id:'interApp', type:'radio', label:'Utility interconnection application', hint:'NY SIR for export or parallel operation', opts:[['need','Needed'],['nonexp','Backup only / non-export: notify the utility'],['unk','Office to confirm']]},
    {id:'program', type:'radio', label:'Utility program / incentives', opts:[['ask','Customer asked: office to check current programs'],['none','None']]},
    {id:'permit', type:'radio', label:'Permit & inspection', opts:[['yes','Building + electrical'],['elec','Electrical only'],['unk','Check with town']]},
    {id:'hoa', type:'radio', label:'HOA approval', sm:true, opts:[['no','Not needed'],['yes','Needed']]},
    {id:'access', type:'check', label:'Access', opts:[['tight','Tight space for the battery'],['stairs','Stairs to the location'],['lift','Needs 2+ people / dolly'],['pets','Pets on site']]},
    {id:'sitePhotos', type:'photos', label:'Other photos', btn:'Add photos'},
    {id:'notes', type:'textarea', label:'Notes for the estimate', ph:'Outage history, budget, anything else'}
  ]}
];

function review(v){
  const notes = [], mats = [];
  const it = (cat, key, name, spec, qty, unit) => { if(qty > 0){ let g = mats.find(x => x.cat === cat); if(!g) mats.push(g = {cat, items:[]}); const e = g.items.find(x => x.key === key); if(e) e.qty += qty; else g.items.push({key, name, spec, qty, unit}); } };
  const u = U(v), n = nBatt(v), kwh = totKwh(v), kw = totKw(v), bf = backfeed(v);

  // equipment
  if(n){
    it('Equipment', 'batt', u.n, (u.kwh ? u.kwh + ' kWh / ' + u.kw + ' kW each' : 'Per spec sheet'), n);
    if(nExp(v)) it('Equipment', 'exp', 'Powerwall 3 Expansion', '13.5 kWh, energy only', nExp(v));
    it('Equipment', 'ctl', v.gwLoc === 'meter' ? 'Meter collar backup switch' : 'Gateway / system controller', u.ctl, 1);
    if(FWH(v)){
      if((v.fwhSmart || []).length) it('Equipment', 'fwhsc', 'FranklinWH Smart Circuits module', 'For: ' + v.fwhSmart.map(x => ({ev:'EV charger', ac:'AC / heat pump', pool:'pool / spa', wh:'water heater', other:'other load'})[x]).join(', '), 1);
      if(v.fwhGen === 'yes') it('Equipment', 'fwhgm', 'FranklinWH Generator Module', 'aGate generator input', 1);
    }
    if(v.brand === 'enp5' && n > 1) it('Equipment', 'comb', 'Enphase IQ Combiner (if not already on site)', 'Match the system controller', 1);
  } else notes.push(['info', 'Pick the battery system and how many units.']);

  // electrical
  if(bf){
    it('Electrical', 'bfb', `${unitBkr(v)} A 2-pole backfeed breaker`, (v.panelBrand ? 'Match ' + v.panelBrand : 'Match panel') + ' · one per battery inverter · hold-down kit if required', n);
    const ext = v.runRoute === 'out' || v.runRoute === 'ug', L1 = num(v.distPanel) || 10, L2 = num(v.distBatt) || 15;
    it('Electrical', 'wire', `#${CU(unitBkr(v))} THHN copper, 2 + N + EGC`, `Sized for ${unitBkr(v)} A (75 °C), per battery`, Math.ceil((L1 + L2) * 1.15 + 10) * 4 * n, 'ft');
    it('Electrical', 'conduit', ext ? 'PVC Sch 80 / LFNC + fittings' : 'EMT or ENT + fittings', 'Size per conductor fill', Math.ceil((L1 + L2) * 1.1), 'ft');
  }
  if(v.scope === 'whole' || v.scope === 'partial'){
    it('Electrical', 'svcCond', 'Service-entrance conductors meter → gateway → main', 'Size to the service; ' + (v.svcSize || '?') + ' A', Math.ceil((num(v.distPanel) || 10) * 1.2 + 6) * 3, 'ft');
    if(v.meterMain === 'inside' && v.gwLoc !== 'meter') notes.push(['info', 'Whole-home backup with the main breaker inside: the gateway becomes the service disconnect or sits ahead of the main. Check the utility\'s rules for the meter-to-gateway run.']);
  }
  if(v.scope === 'crit'){
    it('Electrical', 'blp', `Backup loads panel, ${v.critSpaces || 20} space`, 'Main lug or main breaker per design', 1);
    it('Electrical', 'feed', 'Feeder: gateway → backup loads panel', 'Size per backfeed / loads', Math.ceil((num(v.distPanel) || 10) + 10), 'ft');
    if(num(v.critCkts)){ it('Electrical', 'mv', 'Circuit extensions (splice kits / junction boxes)', 'For circuits moved to the backup loads panel', num(v.critCkts)); it('Electrical', 'bkr', '1- and 2-pole breakers for moved circuits', 'Match the backup loads panel', num(v.critCkts)); }
  }
  if(v.rsd === 'add') it('Electrical', 'essd', 'Outdoor ESS / rapid shutdown disconnect', 'Lockable, labeled', 1);
  if(v.rods === 'one' || v.rods === 'none') it('Electrical', 'rod', 'Ground rod 5/8" × 8 ft + clamp + #6 Cu', '', v.rods === 'none' ? 2 : 1);
  it('Electrical', 'labels', 'NEC 705 / 706 labels & placards', 'Source directory at the service', 1, 'set');

  // location
  if(v.vehicle === 'yes') it('Site', 'bollard', 'Steel bollard / impact barrier', 'Vehicle protection in front of the battery', 2);
  if(v.alarm === 'no') it('Site', 'alarm', 'Heat or smoke alarm (interconnected)', 'In the space with the battery', 1);
  if(v.mountSurf === 'masonry') it('Site', 'anch', 'Masonry anchors', 'Per manual', n * 4);
  if(v.mountSurf === 'stud') it('Site', 'ply', 'Backing board / unistrut', 'Span studs per manual', n || 1);
  if(v.mountSurf === 'floor' || v.mountSurf === 'pad') it('Site', 'stand', 'Floor / ground stand', 'Manufacturer kit', n);
  if(v.wifi === 'none') it('Site', 'cell', 'Cellular or hard-wired ethernet kit', '', 1);

  // notes
  if(v.loc === 'bsmt' || v.loc === 'other') notes.push(['warn', 'Batteries are not allowed in sleeping rooms, closets or habitable space. Utility rooms and basements are often allowed with limits; confirm with the manual and the inspector.']);
  if(v.loc === 'garage' && kwh > 40) notes.push(['warn', `${kwh} kWh in an attached garage. Many codes cap aggregate ESS at 40 kWh in garages / utility rooms (80 kWh outdoors). Check NFPA 855 / IRC R328 limits.`]);
  if(v.loc === 'outside' && kwh > 80) notes.push(['warn', `${kwh} kWh outdoors is over the common 80 kWh limit. Check with the AHJ.`]);
  if(v.loc === 'outside' && !inc(v.clear, '3ft')) notes.push(['info', 'Outdoors: keep the battery 3 ft from doors and windows (per the manual and IRC R328).']);
  if(v.temp === 'unheated') notes.push(['info', 'Unheated space: cold cuts charge rate and capacity. Check the battery\'s low-temperature limits.']);
  if(v.temp === 'sun') notes.push(['info', 'Direct sun / hot spot: shade or move it; heat derates and ages batteries.']);
  if(v.gwLoc === 'meter') notes.push(['warn', 'Meter collar backup switch: confirm the utility (' + (v.utility || 'Central Hudson / NYSEG / National Grid') + ') allows it before quoting.']);
  const b = num(v.busRating), m = num(v.mainBkr);
  if(b && m && bf){ const src = bf + (num(v.solarBkr) || 0), allow = b * 1.2 - m; if(v.interc === 'load' && src > allow) notes.push(['warn', `Load-side breaker fails the 120% rule (${src} A on a ${b} A bus with a ${m} A main, ${allow} A allowed). Use a supply-side connection, derate the main, or a PCS.`]); }
  else if(bf) notes.push(['info', 'Enter the bus rating and main breaker to check the 120% rule.']);
  if(v.spaces === '0' && v.interc === 'load') notes.push(['warn', 'No open spaces for the backfeed breaker. Plan a supply-side connection or rework the panel.']);
  if(/FPE|Zinsco|Federal/.test(v.panelBrand || '')) notes.push(['warn', 'Federal Pacific / Zinsco panel. Quote panel replacement with the job.']);
  if(v.solar === 'exist' && (v.solarInv === 'string' || v.solarInv === 'opt') && v.brand !== 'se') notes.push(['info', 'Existing string inverter: the battery AC-couples. Check the inverter can ride through on battery (frequency shift) and the backup panel limits.']);
  if(v.solar === 'exist' && v.solarInv === 'micro' && v.brand === 'enp5') notes.push(['info', 'Existing Enphase micros: confirm the IQ generation (IQ7/IQ8 vs M-series) for battery compatibility.']);
  if(v.gen === 'standby') notes.push(['info', 'Standby generator on site: plan how it works with the battery (gateway generator input, or generator ATS ahead of the gateway). Don\'t let both transfer switches fight.']);
  if(FWH(v)){
    if(n > 1) notes.push(['info', `${n} aPowers: the aGate's aPower input breaker is 100 A max, so check the FranklinWH install manual for how ${n} batteries at ${unitBkr(v)} A each land (aGate input vs an aPower combiner panel).`]);
    if(num(v.solarBkr) > 80) notes.push(['warn', 'Solar breaker over 80 A: the aGate solar input tops out at 80 A. Land the solar elsewhere per the manual.']);
    if(v.fwhAgate === 'svc') notes.push(['info', 'aGate at the service: utility → aGate → main panel. Check that the aGate rating fits the service size, and the utility\'s rules for the meter-to-aGate run.']);
    if(v.gen === 'standby' && v.fwhGen === 'no') notes.push(['info', 'Generator kept separate from the aGate: wire the generator ATS so it and the aGate never both try to island the house.']);
    notes.push(['info', 'FranklinWH: ' + U(v).lra + ' per battery. Specs from the FranklinWH datasheets; confirm on the current sheet.']);
    if(b && m && backfeed(v) && (backfeed(v) + (num(v.solarBkr) || 0)) > b * 1.2 - m) notes.push(['info', 'FranklinWH aGate X has UL 1741 PCS certification, which can avoid a main panel upgrade (NEC 705.13). Check the aGate model and the inspector.']);
  }
  if((inc(v.backLoads, 'ac') || inc(v.backLoads, 'hp')) && v.softStart === 'no' && !FWH(v)) notes.push(['info', 'Central AC / heat pump without a soft starter: add one so the battery can start the compressor.']);
  if(inc(v.backLoads, 'well') && num(v.wellHp) >= 1.5) notes.push(['info', `${v.wellHp} HP well pump: check the battery's surge rating, or add a soft start / VFD pump controller.`]);
  if(!loadCalc(v) && kw && v.scope === 'whole' && (inc(v.backLoads, 'range') || inc(v.backLoads, 'dryer') || inc(v.backLoads, 'ev') || inc(v.backLoads, 'wh')) && kw < 10) notes.push(['warn', `Whole-home on ${kw} kW continuous with big resistive loads (range, dryer, water heater, EV). Add load management or another battery.`]);
  if(daily(v) && kwh){ const h = kwh / (daily(v) * share(v) / 24); if(v.outage === 'days' && h < 36) notes.push(['info', 'Outages run 2–3 days but the battery covers about ' + Math.round(h) + ' hours without solar. Add capacity, solar, or a generator.']); if(v.outage === 'week' && h < 72) notes.push(['info', 'Week-long outages: plan solar recharge or a generator; the battery alone covers about ' + Math.round(h) + ' hours.']); }
  if(v.interApp !== 'nonexp') notes.push(['info', 'File the interconnection application (NY SIR) with ' + (v.utility || 'the utility') + ' before install; allow time for approval.']);
  if(v.program === 'ask') notes.push(['info', 'Customer asked about incentives: office to check current utility and NYSERDA programs before quoting amounts.']);
  notes.push(['info', 'Specs are typical datasheet values. Confirm the model, kWh, kW and breaker size on the current spec sheet.']);

  // load calculation
  const lc = loadCalc(v), blc = battLC(v);
  if(CALC(v) && !lc) notes.push(['info', 'Load calculation: enter the living area and fixed appliances on the Loads step.']);
  if(lc){
    notes.push(['info', `NEC 220.82 load calc: ${Math.round(lc.total).toLocaleString()} VA (${Math.round(lc.amps)} A at 240 V). General + appliances ${lc.B.toLocaleString()} VA → ${Math.round(lc.dB).toLocaleString()} VA after demand; heating/cooling ${Math.round(lc.hvac[1]).toLocaleString()} VA (${lc.hvac[0]}).`]);
    if((v.scope === 'whole' || v.scope === 'partial') && kw && blc){
      if(blc.kw > kw) notes.push(['warn', `Calculated load ${blc.kw.toFixed(1)} kW is more than the ${kw} kW the batteries can deliver (NEC 702.4 / 750.30). ` + (FWH(v) ? 'Put the big loads on aGate Smart Circuits, add an aPower, or back up essential circuits only.' : 'Add load management (load shed modules / smart panel), another battery, or back up essential circuits only.')]);
      else notes.push(['info', `Battery check passes: ${blc.kw.toFixed(1)} kW calculated vs ${kw} kW continuous.`]);
    }
    const svc = +v.svcSize === 400 ? 400 : +v.svcSize;
    if(svc && chargeKw(v)){
      const withChg = loadCalc(v, [], chargeKw(v) * 1000);
      if(withChg.amps > svc) notes.push(['warn', `With grid charging (${chargeKw(v)} kW) the 220.83 calc is ${Math.round(withChg.amps)} A on a ${svc} A service. Limit the charge rate in the app, or plan a service upgrade.`]);
    }
    if(v.interc === 'derate' && b && bf){
      const need = lc.amps, src = bf + (num(v.solarBkr) || 0), maxMain = b * 1.2 - src;
      const pickMain = STDMAIN.filter(a => a <= maxMain && a >= need).pop();
      notes.push(pickMain ? ['info', `Derate the main: a ${pickMain} A main allows ${src} A of backfeed on the ${b} A bus and covers the ${Math.round(need)} A calculated load.`]
                          : ['warn', `Derating doesn't work: the load needs ${Math.round(need)} A but the main can be at most ${Math.floor(maxMain)} A to allow ${src} A of backfeed. Use a supply-side connection or a PCS.`]);
    }
  }
  const days = daily(v) && kwh ? kwh / (daily(v) * share(v) / 24) : 0;
  const hero = [
    ['Storage', kwh ? kwh + '<small> kWh</small>' : '—', n ? n + ' × ' + u.n + (nExp(v) ? ' + ' + nExp(v) + ' exp.' : '') : 'Pick a system'],
    ['Power', kw ? kw + '<small> kW</small>' : '—', bf ? bkrTxt(v) + ' backfeed · #' + CU(unitBkr(v)) + ' Cu' : 'Continuous output'],
    ['Backup time', days ? (days >= 48 ? (days / 24).toFixed(1) + '<small> days</small>' : Math.round(days) + '<small> h</small>') : '—', daily(v) ? 'No solar recharge · ' + ({whole:'whole home', partial:'most of the home', crit:'essential circuits'})[v.scope || 'whole'] : 'Enter monthly kWh']
  ];
  return {hero, notes, mats};
}

Wiz({id:'battery', title:'Battery Storage Installation', store:'ea-batt-v1', steps, review, summary: v => [nBatt(v) ? nBatt(v) + ' × ' + U(v).n : '', totKwh(v) ? totKwh(v) + ' kWh' : '', ({whole:'whole home', partial:'most of the home', crit:'essential circuits'})[v.scope]].filter(Boolean).join(', ')});
})();
