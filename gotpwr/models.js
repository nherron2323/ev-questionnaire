/* Home standby model lookup: model number -> brand, kW, cooling, fuel.
   Built 12/16/2026 from the makers' published spec sheets, manuals and price lists (Generac, Kohler, Cummins, Briggs & Stratton).
   Generac data plates list amps, not kW, so the size comes from this table (or from the amps when the model isn't listed).
   Add a model: put its 4 middle digits (G0072100 -> 7210) on the right kW line. */
window.GP_MODELS = (function(){
  var GEN = {   // Generac-built air-cooled units (Guardian, Next Generation, Honeywell, Eaton, Siemens, Centurion). Core digits by kW on propane.
    7:'5240 5280 4758', 8:'5870 5882 6237 6245 6251 6263 6272 6703', 9:'7029 7030 7057 7066 7071', 10:'5241 5281 5871 5883 7171 7172 7257 7321',
    11:'6437 6438 6439 6720 7031 7032 7033 7058 7067 7072 7140 7164', 12:'4759', 13:'5242 5282 7173 7174 7175', 14:'5872 5884 6240 6241 6247 7223 7224 7225 7258 7323',
    15:'4760 6103 6261 6281 7163', 16:'5243 5244 5283 5284 6256 6257 6459 6461 6462 6700 6701 6702 6721 6723 6725 7035 7036 7037 7059 7068 7073 7141 7176 7177 7178',
    17:'6242 6243 6248 6249 6260 6266 6267 6275 6276 6282 7060 7061', 18:'7226 7228 7259 7324', 20:'5875 7038 7039 7062 7063 7064 7069 7074 7077 7165',
    22:'7042 7043 7065 7070 7075 7260 7325', 24:'7209 7210 7213 7237 7261 7326', 26:'7290 7291 7292 7327 7328', 28:'7282 7329'
  };
  // air-cooled for certain (Generac parts lists), but the kW isn't published next to the number: size then comes from the amps
  var AIR = ' 5818 5837 5873 5874 5885 5886 5887 5888 6051 6052 6053 6055 6098 6244 6250 6255 6258 6269 6270 6271 6440 6441 6518 6519 6520 6551 6552 6561 6729 6730 6858 6859 6998 7034 7040 7041 7044 7046 7047 7048 7049 7078 7142 7144 7146 7179 7189 7218 7219 7229 7230 ';
  var NEXT = ' 7257 7321 7258 7323 7259 7324 7260 7325 7261 7326 7327 7328 7282 7329 ';
  var BS = {   // Briggs & Stratton: 6 digits by kW on propane
    7:'040220 040224 040298', 8:'040351 040445 040510', 10:'040243 040325 040375 040449 040450 040451 040481 040511', 12:'040229 040302 040326 040517 040531 040532 040533 040534',
    13:'040740 040746', 15:'040210 040303', 17:'040549 040554 040555 040566 040567 040661', 18:'040228 040304 040756',
    20:'040226 040305 040336 040339 040346 040394 040395 040396 040484 040574 040582 040583 040584 040585 040662', 22:'040780 040786', 26:'040800 040806'
  };
  var BS_LIQ = {25:'076107 076180'};
  function flip(t){ var o = {}; Object.keys(t).forEach(function(k){ t[k].split(' ').forEach(function(m){ o[m] = +k; }); }); return o; }
  var G = flip(GEN), B = flip(BS), BL = flip(BS_LIQ);
  function type(kw, cool, fuel){ return kw > 150 ? 'custom' : fuel === 'Diesel' ? 'diesel' : kw > 60 ? 'large' : cool === 'liquid' ? 'liquid' : 'air'; }
  function out(o){ o.type = type(o.kw, o.cool, o.fuel); o.known = true; return o; }
  var DIG = {O:'0', Q:'0', D:'0', I:'1', L:'1', Z:'2', S:'5', B:'8', T:'7', A:'4'};
  function digits(s){ return s.replace(/[OQDILZSBTA]/g, function(c){ return DIG[c]; }); }
  // Generac core digits out of G0072100, G007210-0, 0058701, 005870-1, 05240
  function core(raw){
    var s = String(raw || '').toUpperCase().replace(/[\s.]/g, ''), m;
    var t = s.replace(/^[G6C](?=[0OQD]{2})/, ''), g = t !== s;
    t = digits(t);
    if((m = t.match(/^00(\d{4})-?(\d{1,2})$/)) || (m = t.match(/^00(\d{4})$/))) return {core:m[1], rev:m[2] || '', g:g};
    if(!g && (m = t.match(/^0([45]\d{3})(?:-?(\d))?$/))) return {core:m[1], rev:m[2] || '', g:false, old:true};
    return null;
  }
  // exact lookup of one model string. Returns null when the string isn't a model this page knows how to read.
  function lookup(raw){
    var s = String(raw || '').toUpperCase().replace(/\s+/g, '').replace(/^MODEL(NO)?[.:#]*/, ''), m, kw;
    if(!s) return null;
    var c = core(s);
    if(c && (G[c.core] || AIR.indexOf(' ' + c.core + ' ') >= 0)) return out({brand:'Generac', model:(c.old ? '0' + c.core + (c.rev ? '-' + c.rev : '') : +c.core < 6000 ? '00' + c.core + (c.rev ? '-' + c.rev : '') : 'G00' + c.core + (c.rev.length === 2 ? '-' : '') + c.rev), kw:G[c.core] || 0, cool:'air', fuel:'NG / LP', line:NEXT.indexOf(' ' + c.core + ' ') >= 0 ? 'Next Generation' : ''});
    if((m = s.match(/^([RQSHMP][GTD])(0\d{2}|1\d{2})(\d{2,3})?[A-Z]{0,6}(?:-\w+)?$/)) && (kw = +m[2]) >= 15) return out({brand:'Generac', model:s, kw:kw, cool:'liquid', fuel:m[1] === 'RD' ? 'Diesel' : 'NG / LP', line:'Protector / liquid-cooled'});
    if((m = s.match(/^(\d{1,3}(?:\.5)?)(RESV|RESCL|RESC|RESAL|RESA|RESL|RES|RCAL|RCA|RCL[A-C]?)(?:-\w+)*$/)) && (kw = +m[1]) >= 6 && kw <= 150) return out({brand:'Kohler', model:s, kw:kw, cool:/RCL/.test(m[2]) || kw > 26 ? 'liquid' : 'air', fuel:'NG / LP', line:''});
    if((m = s.match(/^(?:KG(\d{2,3})R|(\d{2,3})ERESC)\w*$/))) return out({brand:'Kohler', model:s, kw:+(m[1] || m[2]), cool:'liquid', fuel:'NG / LP', line:''});
    if((m = s.match(/^(\d{2,3})(REOZ|ROZ)\w*$/))) return out({brand:'Kohler', model:s, kw:+m[1], cool:'liquid', fuel:'Diesel', line:''});
    if((m = s.match(/^RS(\d{2,3})(A|AC|AE|ACE)?$/)) && (kw = +m[1]) >= 12) return out({brand:'Cummins', model:s, kw:kw, cool:m[2] || kw <= 20 ? 'air' : 'liquid', fuel:'NG / LP', line:'QuietConnect'});
    if((m = s.match(/^C(\d{2,3})N6(H?)C?$/))) return out({brand:'Cummins', model:s, kw:+m[1], cool:m[2] ? 'air' : 'liquid', fuel:'NG / LP', line:'QuietConnect'});
    if((m = s.match(/^C(\d{2,3})D6\w?$/))) return out({brand:'Cummins', model:s, kw:+m[1], cool:'liquid', fuel:'Diesel', line:''});
    if((m = digits(s).match(/^(0(?:40|76)\d{3})(?:[A-C]|CA|-\d{1,2})?$/)) && (B[m[1]] || BL[m[1]])) return out({brand:'Briggs & Stratton', model:m[0], kw:B[m[1]] || BL[m[1]], cool:BL[m[1]] ? 'liquid' : 'air', fuel:'NG / LP', line:''});
    return null;
  }
  return {lookup:lookup, core:core, digits:digits, type:type, known:function(c){ return G[c]; }, count:Object.keys(G).length + Object.keys(B).length + Object.keys(BL).length + AIR.trim().split(' ').length};
})();
