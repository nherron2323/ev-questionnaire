/* Full detail for Kohler RDC2, Briggs & Stratton / GE and Cummins codes (format: codes-detail-hvac.js).
   Trip conditions are from each maker's operator manual (source on the code); measurements marked "(typical)"
   are general air-cooled standby values where the operator manual gives none. */
(function(){
  var T = '(typical)';
  var C = {
    crank: {c:['Fuel valve closed / low pressure / LP tank low', 'Spark plug or ignition', 'Battery or cable connections (slow crank)', 'Air filter / intake blocked', 'Starter'], m:[['Gas at the regulator port', 'Manometer, cranking', 'NG about 5\u20137 in. w.c., LP about 11\u201314 ' + T + '; use the data plate'], ['Battery cranking', 'At the battery', 'Above about 10 V ' + T], ['Spark', 'Spark tester', 'Strong spark each cylinder'], ['Plug', 'Visual / gap', 'Clean, gap per the engine decal']], p:['Spark plugs', 'Battery', 'Fuel supply repair', 'Air filter']},
    oil: {c:['Oil level low', 'Oil leak', 'Oil pressure switch or its wire', 'Real low pressure (pump / relief valve)'], m:[['Oil level', 'Dipstick, level', 'Between ADD and FULL'], ['Switch', 'Ohm, engine off', 'Closed stopped (normally-closed switch) ' + T], ['Pressure', 'Gauge in place of the switch, running', 'Well above the trip point (about 8 psi on Briggs) ' + T]], p:['Oil', 'Oil pressure switch', 'Engine repair'], n:'Don\u2019t keep running it if a gauge confirms low pressure.'},
    batlow: {c:['Battery old / weak', 'Charger not charging (no utility to the unit, fuse)', 'Loose / corroded cables'], m:[['Rest voltage', 'Battery terminals', '12.6 V+ charged'], ['Load test', 'Battery tester', 'Passes at rated CCA'], ['Charging', 'Battery, utility on', 'About 13\u201314 V DC ' + T], ['Cables', 'Voltage drop cranking', 'Under 0.3 V per cable ' + T]], p:['Battery', 'Cables', 'Charger fuse']},
    bathigh: {c:['Wrong battery (voltage / type)', 'Charger overcharging', 'Wiring damage'], m:[['Battery voltage', 'Utility on, engine off', 'Under 15 V ' + T]], p:['Charger', 'Battery']},
    speedhi: {c:['Governor / throttle linkage sticking', 'Governor actuator', 'Speed sensor reading wrong'], m:[['Linkage', 'Unit off, by hand', 'Moves freely'], ['Frequency no load', 'Meter at the output', '60 Hz (about 59\u201361)']], p:['Governor parts', 'Actuator']},
    speedlo: {c:['Overload (large motor starting)', 'Fuel pressure drops under load', 'Air filter', 'Governor / actuator', 'Engine wear'], m:[['Load', 'Clamp both legs', 'Under rated amps'], ['Gas under load', 'Regulator port', 'Stays within the data plate range']], p:['Load management', 'Gas supply', 'Air filter']},
    volthi: {c:['Voltage regulator / adjustment', 'Sense wiring', 'Overspeed'], m:[['Output', 'Meter L1\u2013L2, no load', 'About 240 V (Cummins: adjustable 240 \u00b17%)'], ['Frequency', 'Meter', '60 Hz']], p:['Regulator / controller', 'Wiring']},
    voltlo: {c:['Overload', 'Fuel restriction (engine bogging)', 'Sense lead broken / disconnected', 'Alternator winding', 'Control breaker open'], m:[['Load', 'Clamp', 'Under rated amps'], ['Output', 'L1\u2013L2', 'About 240 V no load'], ['Breaker', 'Generator breaker', 'ON']], p:['Sense wiring', 'Alternator', 'Load management']},
    sense: {c:['Sense lead / connector', 'Speed sensor or its gap', 'Alternator'], m:[['Connectors', 'Controller and alternator', 'Seated, clean'], ['Output', 'Meter', 'Voltage present when running']], p:['Sensor', 'Harness']},
    temp: {c:['Access panels removed (breaks cooling airflow)', 'Blocked air inlet or exhaust', 'Debris in the cooling fins', 'Low oil', 'Overload'], m:[['Airflow', 'Visual', 'Panels on, inlet and outlet clear'], ['Oil', 'Dipstick', 'Full'], ['Load', 'Clamp', 'Under the rating']], p:['Cleaning', 'Panels'], n:'Let it cool before restarting.'},
    ats: {c:['Fuse in the transfer switch', 'Control wiring to the ATS', 'ATS mechanism / position switch', 'Generator breaker off'], m:[['Generator breaker', 'At the unit', 'ON'], ['ATS fuses', 'Pulled, ohm', 'Continuity'], ['Control wiring', 'End to end', 'Continuity, no shorts']], p:['ATS fuse', 'ATS parts', 'Wiring']},
    ctrl: {c:['Controller program / board', 'Power glitch'], m:[['Power cycle', 'OFF 5 s+, battery off a minute if needed', 'Clears = monitor']], p:['Controller'], n:'Dealer-level repair if it returns.'},
    cfg: {c:['Controller set up for the wrong model / configuration', 'Replacement board not configured'], m:[['Configuration', 'Dealer tool', 'Matches the data plate']], p:['Configuration', 'Controller']},
    overload: {c:['Too much connected load (A/C, well pump starting)', 'Air filter / fuel (engine can\u2019t carry it)', 'Load shed not working'], m:[['Load', 'Clamp both legs', 'Under rated amps (kW \u00d7 1000 \u00f7 240)']], p:['Load management', 'Air filter']},
    fuel: {c:['Fuel valve closed', 'Low supply pressure / LP tank', 'Fuel pressure switch or wiring'], m:[['Gas', 'Regulator service port', 'Cummins RS: NG 5\u20137 (some specs 5\u201311), LP 12\u201314 (some 7\u201311) in. w.c.: check the data plate spec letter']], p:['Gas supply', 'Pressure switch']},
    gov: {c:['Governor actuator wiring', 'Actuator', 'Overload / fuel / air filter'], m:[['Actuator wiring', 'End to end', 'Continuity'], ['Linkage', 'By hand', 'Free']], p:['Actuator', 'Wiring', 'Air filter']},
    alttemp: {c:['Blocked intake / exhaust openings', 'DC cooling fan', 'Temperature sensor or wiring'], m:[['Openings', 'Visual', 'Clear'], ['Fan', 'Running', 'Turns']], p:['Fan', 'Sensor']},
    lowcrank: {c:['Battery weak / cables loose', 'Oil too thick for the temperature', 'Starter', 'Engine drag'], m:[['Battery', 'Group 26R, 545 CCA min', 'Passes load test; cranking volts above 8 V'], ['Oil', 'Viscosity', '5W-30 synthetic']], p:['Battery', 'Cables', 'Starter']},
    stopnofault: {c:['Ran out of fuel / valve closed', 'Air filter / spark plugs', 'Ignition', 'Mechanical'], m:[['Gas', 'Regulator port running', 'In spec'], ['Plugs', 'Gap', '0.020 in (Cummins RS), 15 ft-lb']], p:['Spark plugs', 'Air filter', 'Fuel supply']},
    xfer: {c:['Generator main breaker off', 'Position switch / ATS parts', 'Wiring'], m:[['Main breaker', 'Unit', 'ON'], ['ATS', 'Manual operation', 'Moves freely']], p:['ATS parts', 'Wiring']}
  };
  var K = 'Kohler', B = 'Briggs & Stratton', GE = 'GE (built by Briggs & Stratton)', CU = 'Cummins';
  var R = [
    [K,'','',{c:['Fuel valve closed / low pressure', 'Spark plug', 'Battery and connections', 'Air intake'], m:C.crank.m, p:C.crank.p, n:'Three failed start attempts (20 / 26 kW on newer firmware: two sets of three, 45 s apart).'},'Over Crank'],
    [K,'','',{c:['Battery too weak to turn the engine', 'Cable / connection', 'Starter', 'Engine seized'], m:[['Cranking voltage', 'Battery', 'Above about 10 V ' + T], ['Engine turns by hand', 'Plugs out', 'Turns freely']], p:['Battery', 'Starter'], n:'No rotation sensed while cranking; shuts down 3 s after detection.'},'Locked Rotor'],
    [K,'','',{c:['Battery weak or discharged', 'Cable / connection'], m:C.batlow.m, p:C.batlow.p, n:'Battery fell below 3.5 V while cranking.'},'Lo Crank Vlt'],
    [K,'','',{c:C.batlow.c, m:C.batlow.m, p:C.batlow.p, n:'Below 12.5 V for over 90 seconds, engine stopped.'},'Battery Voltage Low'],
    [K,'','',{c:C.batlow.c, m:C.batlow.m, p:C.batlow.p, n:'Below 11 V for over 10 seconds.'},'Battery CrLo'],
    [K,'','',{c:C.bathigh.c, m:C.bathigh.m, p:C.bathigh.p, n:'Above 16 V for over 10 seconds.'},'Battery Voltage High'],
    [K,'','',{c:C.oil.c, m:C.oil.m, p:C.oil.p, n:'Low pressure over 5 seconds (ignored for 30 s after start). 26 kW also has an oil level switch.'},'Oil Press Low'],
    [K,'','',{c:C.speedhi.c, m:C.speedhi.m, p:C.speedhi.p, n:'Above 115% of rated speed for 0.3 seconds.'},'Engine Speed High'],
    [K,'','',{c:C.speedlo.c.concat(['Enclosure thermostat / cold weather']), m:C.speedlo.m, p:C.speedlo.p, n:'Below 85% of rated speed for 3 seconds.'},'Engine Speed Low'],
    [K,'','',{c:C.speedhi.c, m:C.speedhi.m, p:C.speedhi.p, n:'Above 110% of setpoint for 10 seconds.'},'Frequency High'],
    [K,'','',{c:C.speedlo.c, m:C.speedlo.m, p:C.speedlo.p, n:'Below 90% for 10 s, or 1 Hz low for 60 s.'},'Frequency Low'],
    [K,'','',{c:C.sense.c.concat(['Engine stalled']), m:C.sense.m, p:C.sense.p},'Spd Sens Flt'],
    [K,'','',{c:C.volthi.c, m:C.volthi.m, p:C.volthi.p, n:'Above 120% of nominal for 2 seconds.'},'Volts L1-L2 High'],
    [K,'','',{c:C.voltlo.c, m:C.voltlo.m, p:C.voltlo.p, n:'Below 80% of nominal for 10 seconds.'},'Volts L1-L2 Low'],
    [K,'','',{c:['AC sense leads / connector', 'Alternator not producing'], m:C.voltlo.m, p:['Sense wiring', 'Alternator'], n:'No output 1 s after start (warning), or output lost for 3 s (shutdown).'},'AC Sens Loss'],
    [K,'','',{c:['Short on the controller\u2019s main power output', 'Accessory on that output'], m:[['Output wiring to ground', 'Controller end unplugged', 'No short']], p:['Wiring', 'Accessory']},'MainPwrOverL'],
    [K,'','',{c:['Accessory on the accessory output drawing too much / shorted (load-shed module, OnCue, relays)'], m:[['Accessories', 'Unplug one at a time', 'Fault clears with the bad one off']], p:['Accessory']},'Accy PwrOver'],
    [K,'','',{c:['Wiring between the ATS interface board and the generator', 'Interface board'], m:[['Wiring', 'End to end', 'Continuity, terminals tight']], p:['Wiring', 'Interface board']},'ATS ComError'],
    [K,'','',{c:['ATS phase connections don\u2019t match the generator'], m:[['Phase rotation', 'Meter / labels at the ATS', 'Same rotation both sources']], p:['ATS wiring correction']},'ATS PhaseRot'],
    [K,'','',{c:['Customer device on a PIM input closed (fire panel, remote stop)'], m:[['Input', 'At the PIM', 'Open when normal']], p:[]},'Aux Input'],
    [K,'','',{c:['External battery charger reporting a fault'], m:[['Charger', 'Its own indicator / output', 'Charging normally']], p:['External charger']},'Batt Chg Flt'],
    [K,'','',{c:['Controller left out of AUTO'], m:[['Mode', 'Controller', 'AUTO']], p:[], n:'Remote start won\u2019t work until it\u2019s back in AUTO.'},'Not in Auto'],
    [K,'','',{c:['No exercise scheduled'], m:[['Exerciser', 'Controller', 'Day / time set']], p:[]},'Exer Not Sch'],
    [K,'','',{c:['Shut down during the reduced-speed part of an exercise'], m:[['Watch the next exercise', 'It restarts and runs 2 minutes at full speed', 'Returns to AUTO']], p:[], n:'If it doesn\u2019t restart, look for other faults.'},'Advanced Diagnostic'],
    // Briggs / GE FC codes
    [B,'','FC_1',{c:C.batlow.c, m:C.batlow.m.concat([['Battery test', 'Pull the 15 A fuse, disconnect, test the battery', 'Passes']]), p:C.batlow.p}],
    [B,'','FC_2',{c:C.oil.c, m:C.oil.m, p:C.oil.p, n:'Shuts down below about 8 psi.'}],
    [B,'','FC_3',{c:['Fuel flow restriction', 'Broken / disconnected sense lead', 'Alternator winding', 'Control panel breaker open', 'Overload'], m:C.voltlo.m, p:C.voltlo.p}],
    [B,'','FC_4',{c:['No fuel: internal or external valve closed, LP empty', 'Generator breaker', 'Spark plugs / ignition', 'Air filter'], m:C.crank.m, p:C.crank.p, n:'Cranks 10 s, rests 10 s, gives up after about 2 minutes.'}],
    [B,'','FC_5',{c:C.speedlo.c, m:C.speedlo.m, p:C.speedlo.p, n:'Below 55 Hz for 3 seconds.'}],
    [B,'','FC_6',{c:C.speedhi.c, m:C.speedhi.m, p:C.speedhi.p, n:'65\u201370 Hz for 3 s, or above 70 Hz at once.'}],
    [B,'','FC_7',{c:C.temp.c, m:C.temp.m, p:C.temp.p, n:'Engine over about 300 \u00b0F.'}],
    [B,'','FC_8',{c:C.ats.c, m:C.ats.m, p:C.ats.p}],
    [B,'Standby','9',{c:C.volthi.c, m:C.volthi.m, p:C.volthi.p}],[B,'Standby','12',{c:['Charger circuit', 'Battery', 'Fuse'], m:C.batlow.m, p:['Charger fuse', 'Battery']}],
    [B,'Standby','14',{c:['Wireless module / signal', 'Power to the module'], m:[['Module', 'LED / pairing', 'Connected']], p:['Module']}],[B,'Standby','16',{c:C.sense.c, m:C.sense.m, p:C.sense.p}],
    [B,'GC-1030','',{c:C.crank.c, m:C.crank.m, p:C.crank.p},'Fail to start'],[B,'GC-1030','',{c:C.oil.c, m:C.oil.m, p:C.oil.p},'Low oil pressure switch'],
    [B,'GC-1030','',{c:C.temp.c, m:C.temp.m, p:C.temp.p},'High engine temperature switch'],[B,'GC-1030','',{c:C.temp.c, m:C.temp.m, p:C.temp.p},'High engine temperature'],
    [B,'GC-1030','',{c:C.batlow.c, m:C.batlow.m, p:C.batlow.p},'Battery under voltage'],[B,'GC-1030','',{c:C.bathigh.c, m:C.bathigh.m, p:C.bathigh.p},'Battery over voltage'],
    [B,'GC-1030','',{c:['E-stop pressed', 'E-stop wiring'], m:[['Switch', 'Visual', 'Released'], ['Circuit', 'Ohm', 'Normal per diagram']], p:['Switch']},'Emergency stop'],
    [B,'GC-1030','',{c:C.sense.c, m:C.sense.m, p:C.sense.p},'Speed sensor I/P lost'],[B,'GC-1030','',{c:C.speedhi.c, m:C.speedhi.m, p:C.speedhi.p},'Over speed / Gross over speed'],
    [B,'GC-1030','',{c:C.speedlo.c, m:C.speedlo.m, p:C.speedlo.p},'Under speed'],[B,'GC-1030','',{c:C.speedlo.c.concat(C.speedhi.c), m:C.speedlo.m, p:C.speedlo.p},'Over frequency / Under frequency'],
    [B,'GC-1030','',{c:C.overload.c, m:C.overload.m, p:C.overload.p},'Over load / Over current / Extended over load trip'],[B,'GC-1030','',{c:['Loads unevenly split between L1 and L2'], m:[['Load per leg', 'Clamp L1 and L2', 'Within about 20% of each other ' + T]], p:['Load rebalancing']},'Unbalanced load'],
    [B,'GC-1030','',{c:['AVR', 'AVR wiring / sense'], m:[['Output', 'Meter', 'About 240 V']], p:['AVR']},'AVR fault'],[B,'GC-1030','',{c:C.voltlo.c, m:C.voltlo.m, p:C.voltlo.p},'Low voltage warning / failure'],
    [B,'GC-1030','',{c:C.volthi.c, m:C.volthi.m, p:C.volthi.p},'High voltage failure'],[B,'GC-1030','',{c:['One leg high or low: sense lead, winding, unbalanced load'], m:[['Each leg to neutral', 'Meter', 'About 120 V each']], p:['Sense wiring', 'Alternator']},'R/L1 or Y/L2 phase over / under voltage'],
    [B,'GC-1030','',{c:C.sense.c, m:C.sense.m, p:C.sense.p},'Alternator input lost'],[B,'GC-1030','',{c:['Ambient sensor or its wire / pin 24 open'], m:[['Sensor', 'Ohm at its leads', 'Not open'], ['Wire', 'Pin 24 to sensor', 'Continuity']], p:['Sensor', 'Wire']},'Amb temp (pin 24) ckt open'],
    [B,'GC-1030','',{c:['Exercise skipped (not in auto, utility out, setting)'], m:[['Mode / schedule', 'Controller', 'AUTO, schedule set']], p:[]},'Auto exercise skipped'],
    [B,'GC-1030','',{c:['Fuel solenoid still powered (run relay stuck)', 'Solenoid stuck open', 'Ignition kill open'], m:[['Solenoid voltage after OFF', 'Back-probe', '0 V']], p:['Run relay', 'Fuel solenoid']},'Fail to stop'],
    [B,'GC-1030','',{c:['Maintenance interval reached'], m:[['Service', 'Oil, filters, plugs', 'Done and logged']], p:['Maintenance kit']},'Maintenance due'],
    // Cummins RS
    [CU,'','2',{c:['Oil level too low or too high', 'Oil pressure switch', 'Relief valve / oil pump'], m:[['Oil level', 'Dipstick', 'Between ADD and FULL (capacity about 80 oz / 2.3 L; about 67 oz at change, 5W-30 synthetic)']], p:['Oil', 'Switch', 'Engine repair']}],
    [CU,'','4',{c:['Fuel valve closed / supply', 'Spark plug leads / plugs', 'Air filter', 'Start switch / wiring', 'Starter', 'Ignition'], m:[['Gas', 'Genset regulator service port', 'Per the spec letter: NG 5\u20137 (or 5\u201311), LP 12\u201314 (or 7\u201311) in. w.c.'], ['Plugs', 'Gap / torque', '0.020 in, 15 ft-lb']], p:['Spark plugs', 'Air filter', 'Fuel supply']}],
    [CU,'','12',C.volthi],[CU,'','13',C.voltlo],[CU,'','14',C.speedhi],[CU,'','15',{c:C.speedlo.c, m:C.speedlo.m, p:C.speedlo.p, n:'Reduce loads, especially air conditioning starting.'}],
    [CU,'','19',C.gov],[CU,'','22',C.gov],[CU,'','27',C.sense],[CU,'','29',C.bathigh],[CU,'','32',C.lowcrank],[CU,'','35',C.ctrl],[CU,'','36',C.stopnofault],[CU,'','37',C.cfg],[CU,'','43',C.ctrl],
    [CU,'','45',C.sense],[CU,'','46',{c:C.overload.c, m:C.overload.m, p:C.overload.p, n:'Load management sheds above 95% of capacity.'}],[CU,'','76',C.alttemp],[CU,'','78',C.fuel],[CU,'','79',C.xfer],
    [CU,'','1 blink',C.temp],[CU,'','2 blinks',{c:C.oil.c, m:C.oil.m, p:C.oil.p}],[CU,'','3 blinks',{c:['Service fault: press Stop once to show the two-digit code'], m:[['Code', 'Status light / display', 'Two-digit number']], p:[], n:'Look up the two-digit code here.'}]
  ];
  window.EA_CODEDETAIL = (window.EA_CODEDETAIL || []).concat(R.map(function(r){ return [r[0], r[1], r[2], r[3], r[4]]; }));
  // GE units are the same Briggs system
  window.EA_CODEDETAIL = window.EA_CODEDETAIL.concat(R.filter(function(r){ return r[0] === B && /^FC_/.test(r[2]); }).map(function(r){ return [GE, '', r[2], r[3]]; }));
})();
