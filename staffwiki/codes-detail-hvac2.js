/* Full detail for Mitsubishi, Fujitsu and Bosch codes (format: codes-detail-hvac.js).
   Mitsubishi values: MUZ-FH service manual; Fujitsu: Fujitsu General America mini-split troubleshooting guide;
   Bosch: Climate 5000 Gen 4 service manual. "(typical)" = platform value where those manuals give none. */
(function(){
  var T = ' (typical)';
  var MIT10 = 'About 10 k\u03a9 at 77 \u00b0F' + T + '; warmer reads lower. Warm the sensor in your hand: the reading should drop smoothly.';
  var MITDIS = 'Discharge (RT62): about 50 k\u03a9 at 77 \u00b0F' + T + '; warm it in your hand and it should drop';
  var FUJ = 'Room / outdoor air: about 33.6 k\u03a9 at 32 \u00b0F, 10 k\u03a9 at 77 \u00b0F, 3.5 k\u03a9 at 122 \u00b0F';
  var FUJDIS = 'Discharge / compressor: about 176 k\u03a9 at 32 \u00b0F, 51 k\u03a9 at 77 \u00b0F, 18 k\u03a9 at 122 \u00b0F';
  var FUJPIPE = 'Pipe sensors use a different curve by model: compare to the chart on the unit\u2019s wiring diagram or service manual (indoor pipe about 50 k\u03a9 at 77 \u00b0F on many models)';
  var BOS10 = 'T1 / T2 / T3 / T4: about 35 k\u03a9 at 32 \u00b0F, 10 k\u03a9 at 77 \u00b0F, 3.5 k\u03a9 at 122 \u00b0F' + T;
  var BOSTP = 'TP (discharge): about 180 k\u03a9 at 32 \u00b0F, 55 k\u03a9 at 77 \u00b0F, 20 k\u03a9 at 122 \u00b0F' + T;
  var SENSOR = function(name, table, extra){ return {c:['Plug loose / corroded / on the wrong header', 'Wire pinched or chewed', 'Sensor open or shorted', 'Board input'], m:[['Sensor resistance', 'Unplugged, two pins, note the temperature', table], ['Open / short', 'Same', 'Not OL, not near 0 \u03a9'], ['Wiggle test', 'Flex the wire while reading', 'Steady']].concat(extra || []), p:[name + ' thermistor', 'Board (rare)']}; };
  var MEM = function(w){ return {c:['Power glitch / surge', w + ' board memory'], m:[['Power cycle', 'Breaker off 1 minute', 'Clears = monitor'], ['Supply', 'L1\u2013L2', 'Within 10%']], p:[w + ' board']}; };
  var M = 'Mitsubishi', F = 'Fujitsu', B = 'Bosch';
  var R = [
    // ---------- Mitsubishi M-Series ----------
    [M,'','P1',SENSOR('Intake (room)', MIT10)],
    [M,'','P2',SENSOR('Indoor pipe', MIT10)],
    [M,'','E6',{c:['S1 / S2 / S3 not terminal-for-terminal (S2 / S3 swapped after an install is the usual one)', 'Splice or damaged cable', 'Indoor and outdoor not a compatible pair', 'Outdoor board', 'Indoor board'], m:[['Power', 'S1\u2013S2 at the outdoor unit', '208 / 230 V AC'], ['Signal', 'S2\u2013S3, running', 'DC that moves around (about 10\u201320 V swing); steady or 0 = no talk'], ['Wire', 'Each conductor end to end, ends lifted', 'Under 1 \u03a9, no shorts between them'], ['Outdoor LED', 'Count blinks', '1 blink = serial communication (no signal 3 minutes)']], p:['Interconnect cable', 'Outdoor board', 'Indoor board'], n:'S1 and S2 carry 240 V; S3 is the signal. Never splice it.'}],
    [M,'','P4',{c:['Drain sensor / float plug', 'Float stuck high (clogged drain)', 'Sensor'], m:[['Drain', 'Pan and line', 'Flowing'], ['Float switch', 'Ohm, float down / up', 'Changes state']], p:['Drain cleaning', 'Float / sensor']}],
    [M,'','P5',{c:['Drain line clogged / trap', 'Pump failed', 'Pump wiring'], m:[['Drain', 'Pour water in the pan', 'Pump runs and empties it'], ['Pump supply', 'At the pump plug when called', 'Voltage present']], p:['Drain pump', 'Line cleaning']}],
    [M,'','P6',{c:['Filters / coil dirty, fan slow (freezing in cool)', 'Indoor coil over about 158 \u00b0F in heat (airflow, overcharge)', 'Low charge / restriction'], m:[['Filters and coil', 'Visual', 'Clean'], ['Indoor fan', 'High speed', 'Runs at speed'], ['Pipe thermistor', 'Unplugged', MIT10]], p:['Filters', 'Fan motor', 'Refrigerant repair (HVAC tech)']}],
    [M,'','EE',{c:['Interconnect wiring', 'Indoor and outdoor not compatible / wrong model'], m:[['Model numbers', 'Both plates', 'Approved combination'], ['S2\u2013S3', 'Running', 'Moving DC signal']], p:['Interconnect', 'Correct unit']}],
    [M,'','P8',{c:['Low charge / restriction / LEV', 'Pipe sensor off the pipe or reading wrong', 'Airflow'], m:[['Pipe sensor', 'Seated on the pipe; unplugged reading', MIT10], ['LEV coil', 'Red to orange / white / blue / yellow', '37\u201354 \u03a9 each']], p:['Refrigerant repair', 'LEV coil', 'Sensor']}],
    [M,'','E4',{c:['Wired remote cable', 'Remote', 'Indoor board'], m:[['Remote wire', 'End to end', 'Continuity'], ['Power cycle', 'Breaker off 1 minute', 'Clears']], p:['Remote', 'Cable']}],
    [M,'','Fb',MEM('Indoor')],
    [M,'','E1',{c:['Remote controller board / remote'], m:[['Power cycle', '1 minute', 'Returns = remote']], p:['Wired remote']}],
    [M,'','E9',{c:['Interconnect (outdoor sending, no reply)', 'Indoor board'], m:[['S1\u2013S2', 'Outdoor', '208 / 230 V AC'], ['S2\u2013S3', 'Running', 'Moving DC (about 10\u201320 V)']], p:['Interconnect', 'Indoor board']}],
    [M,'','UP',{c:['Stop valve closed', 'Compressor connector loose', 'Low supply voltage', 'Compressor / power module'], m:[['Stop valves', 'Hex key', 'Fully open'], ['Compressor windings', 'U\u2013V, U\u2013W, V\u2013W', 'MUZ-FH06/09 about 1.6\u20132.2 \u03a9; FH12 1.7\u20132.3; FH15/18 0.9\u20131.2 \u03a9; all equal'], ['DC bus', 'Inverter board test points', 'About 260\u2013370 V DC']], p:['Inverter board', 'Compressor'], n:'Outdoor LED 2 blinks: overcurrent 3 times within a minute of start.'}],
    [M,'','U3',SENSOR('Outdoor (discharge / ambient / defrost / fin)', MITDIS + '; others about 10 k\u03a9 at 77 \u00b0F' + T, [['Which one', 'Outdoor LED blinks', '1 discharge, 2 ambient, 3 defrost or fin, 4 heat exchanger / board']])],
    [M,'','UF',{c:['Compressor locked', 'Compressor connector', 'Stop valve closed'], m:[['Windings', 'U\u2013V, U\u2013W, V\u2013W', 'Equal (see UP)'], ['To ground', 'Megger', '2 M\u03a9 or more' + T]], p:['Compressor (HVAC tech)']}],
    [M,'','U2',{c:['Low charge / leak', 'LEV not opening', 'Stop valve', 'Discharge thermistor'], m:[['Discharge temp', 'Pipe thermometer', 'Trips above about 241 \u00b0F (116 \u00b0C)'], ['LEV coil', 'Red to each color', '37\u201354 \u03a9'], ['Discharge thermistor', 'Unplugged', MITDIS]], p:['Refrigerant repair', 'LEV coil']}],
    [M,'','U1',{c:['Outdoor airflow (cool) / indoor airflow (heat)', 'Stop valve', 'Overcharge'], m:[['Coils and fans', 'Visual running', 'Clean, running'], ['Trip point', 'Thermistors', 'Indoor coil over about 158 \u00b0F in heat, or defrost thermistor over 158 \u00b0F in cool']], p:['Cleaning', 'Fan motor', 'Refrigerant repair']}],
    [M,'','U5',{c:['Outdoor air recirculating / blocked', 'Fan', 'Fin thermistor'], m:[['Surroundings', 'Clearances', 'Per install manual'], ['Fan', 'Running', 'At speed']], p:['Fin thermistor (on the board: replace the inverter board)']}],
    [M,'','U8',{c:['Fan blade blocked / iced', 'Fan motor', 'Inverter board'], m:[['Motor windings', 'Red\u2013black, black\u2013white, white\u2013red', 'MUZ-FH06/09/12: 29\u201340 \u03a9; FH15/18: 12\u201316 \u03a9'], ['Position signal', 'CN931, turn the fan by hand', 'Alternates 5 V / 0 V DC']], p:['Outdoor fan motor', 'Inverter board'], n:'Fan stopped 3 times within 30 seconds of start.'}],
    [M,'','U6',{c:['Compressor connector', 'Stop valve', 'Power module / IGBT', 'Compressor'], m:[['Windings', 'U\u2013V, U\u2013W, V\u2013W', 'Equal'], ['DC bus', 'Test points', '260\u2013370 V DC']], p:['Inverter board', 'Compressor'], n:'Outdoor LED 11 blinks.'}],
    [M,'','U7',{c:['LEV stuck open / coil off', 'Overcharge', 'Discharge thermistor off the pipe'], m:[['Discharge temp', 'Thermometer', 'At or below 122 \u00b0F for 20 minutes trips it'], ['LEV coil', 'Seated, resistance', '37\u201354 \u03a9']], p:['LEV coil', 'Refrigerant repair']}],
    [M,'','U9',{c:['Supply voltage', 'Loose connections', 'Inverter board'], m:[['Supply', 'S1\u2013S2 / L1\u2013L2', '208 / 230 V \u00b110%'], ['DC bus', 'Test points', '260\u2013370 V DC']], p:['Supply repair', 'Inverter board']}],
    // ---------- Fujitsu ----------
    [F,'','11',{c:['Wire nut or splice in the interconnect', 'Loose terminal (panel, condenser or evaporator)', 'Wrong cable', 'Boards'], m:[['Power', 'Outdoor 1\u20132', 'Line voltage'], ['Wire', 'Each conductor end to end', 'Under 1 \u03a9, no shorts']], p:['Interconnect cable', 'Boards'], n:'No communication at startup. Fujitsu: no wire nuts or splices.'}],
    [F,'','12',{c:['Wired remote cable / terminals', 'Remote'], m:[['Remote cable', 'End to end', 'Continuity']], p:['Remote', 'Cable'], n:'No signal from the remote for over a minute.'}],
    [F,'','15',{c:['Fan doesn\u2019t turn freely / motor locked', 'Ambient out of range', 'Fan motor'], m:[['Fan', 'Unit off, by hand', 'Turns freely']], p:['Fan motor']}],
    [F,'','18',{c:['Controller PCB to external I/O PCB connection'], m:[['Connectors', 'Both boards', 'Seated']], p:['I/O board', 'Controller PCB']}],
    [F,'','22',{c:['Connected indoor capacity outside the allowed range (multi)', 'Field wiring'], m:[['Indoor sizes', 'Add them up', 'Within the outdoor unit\u2019s range']], p:['Correct indoor combination']}],
    [F,'','23',{c:['Indoor type not compatible with the outdoor', 'Wiring', 'Outdoor main PCB'], m:[['Model numbers', 'Plates', 'Approved combination']], p:['Matching indoor unit', 'Outdoor main PCB']}],
    [F,'','26',{c:['Duplicate or wrong remote address', 'RC group wiring'], m:[['Address', 'Auto (00) vs manual settings', 'No duplicates']], p:['Settings', 'Controller PCB']}],
    [F,'','29',{c:['Wrong number of connected indoor units', 'Wiring'], m:[['Units', 'Count / wiring', 'Matches the setting']], p:['Wiring', 'Controller PCB']}],
    [F,'','32',{c:['Poor ground', 'Electrical noise (neon lights, VFDs nearby)', 'Indoor PCB'], m:[['Ground', 'Unit to panel', 'Solid'], ['Power cycle', '1 minute', 'Clears = noise']], p:['Indoor PCB']}],
    [F,'','33',{c:['Fan rotation', 'Ambient', 'Fan motor'], m:[['Fan', 'By hand', 'Free']], p:['Fan motor']}],
    [F,'','35',{c:['MANUAL AUTO button stuck (held 60 s+)'], m:[['Button', 'Meter across it', 'Open when not pressed']], p:['Display / switch board']}],
    [F,'','39',{c:['Voltage drop / big loads on the circuit', 'Noise', 'Bad contact / open cable'], m:[['Supply', 'At the indoor unit, with loads running', 'Steady']], p:['Wiring repair'], n:'Reset power after the fix.'}],
    [F,'','3A',{c:['Wired remote terminals / cable', 'Remote', 'Controller PCB'], m:[['Remote supply', 'CNC01, DC volts', '12 V DC = remote faulty; 0 V = controller PCB faulty']], p:['Remote', 'Controller PCB']}],
    [F,'','41',SENSOR('Room', FUJ)],
    [F,'','42',SENSOR('Indoor heat exchanger', FUJPIPE)],
    [F,'','45',{c:['Refrigerant leak sensor', 'Real leak'], m:[['Leak check', 'Flares, coil', 'No leak']], p:['Leak sensor', 'Refrigerant repair']}],
    [F,'','51',{c:['Fan blocked / locked', 'Ambient', 'Motor windings', 'Controller PCB (multi)'], m:[['Fan', 'By hand', 'Free'], ['Fan speed', 'Trip condition', 'Under 1/3 of target for 56 s']], p:['Fan motor', 'Controller PCB']}],
    [F,'','53',{c:['Float switch up 3+ minutes (clog)', 'Drain hose', 'Float / CN9 connector', 'Pump'], m:[['Drain', 'Pour water', 'Pumps out']], p:['Drain pump', 'Float', 'Line cleaning']}],
    [F,'','62',{c:['Voltage drop / poor ground', 'Outdoor main PCB (EEPROM)'], m:[['Power cycle', '1 minute', 'Returns = PCB']], p:['Outdoor main PCB']}],
    [F,'','63',{c:['Molex plugs on the inverter PCB', 'Power wiring to filter / transistor PCBs', 'Transistor, main or filter PCB'], m:[['Plugs', 'Reseat', 'Clears']], p:['Inverter PCB', 'Filter PCB']}],
    [F,'','64',{c:['Supply voltage', 'Connectors', 'Active filter (ACTPM) / PFC'], m:[['DC bus', 'Main board', 'Trips above 425 V or below 80 V DC'], ['Supply', 'L1\u2013L2', 'Within 10%']], p:['Active filter module', 'Main PCB']}],
    [F,'','65',{c:['Outdoor connections', 'Outdoor fan / dirty heat exchanger', 'Compressor windings', 'IPM'], m:[['Compressor', 'U\u2013V, U\u2013W, V\u2013W', 'Equal'], ['Airflow', 'Visual', 'Clean, fan running']], p:['Inverter / main PCB', 'Compressor']}],
    [F,'','71',SENSOR('Discharge', FUJDIS, [['Board voltage', 'At the sensor header', 'About 5 V DC' + T]])],
    [F,'','72',SENSOR('Compressor', FUJDIS)],
    [F,'','73',SENSOR('Outdoor heat exchanger', FUJPIPE)],
    [F,'','74',SENSOR('Outdoor temperature', FUJ)],
    [F,'','76',SENSOR('2-way / 3-way valve', FUJPIPE)],
    [F,'','77',SENSOR('Heat sink', 'On many wall models it\u2019s on the inverter PCB: replace the PCB')],
    [F,'','84',{c:['Current sensor connector / terminal'], m:[['Connections', 'Reseat', 'Clears']], p:['Current sensor', 'Main PCB'], n:'Reads 0 A with the compressor running.'}],
    [F,'','86',{c:['Real high pressure (airflow, charge)', 'Switch open / wiring'], m:[['Switch', 'Ohm, unit off', 'Closed'], ['Power reset', 'Off 3\u20135 minutes', 'Clears']], p:['HP switch', 'Refrigerant repair']}],
    [F,'','94',{c:['Clogged outdoor coil', 'Condenser fan motor', 'Discharge air recirculating'], m:[['Coil and fan', 'Visual', 'Clean, running, clearances ok']], p:['Cleaning', 'Fan motor'], n:'Ten overcurrent trips in a row.'}],
    [F,'','95',{c:['Compressor connector / wiring open', 'Compressor'], m:[['Windings', 'U\u2013V, U\u2013W, V\u2013W', 'Equal']], p:['Compressor', 'Inverter PCB']}],
    [F,'','97',{c:['Fan caught, dropped off the shaft or locked', 'Motor windings', 'Main PCB output'], m:[['DC supply', 'Board fan connector, red\u2013black', '150\u2013380 V DC'], ['Logic supply', 'Black\u2013white', 'About 15 V DC (\u00b11.5 V)'], ['Fan', 'By hand', 'Free']], p:['Fan motor', 'Main PCB'], n:'Under 100 rpm for 20 seconds.'}],
    [F,'','99',{c:['Valve coil / plug', 'Thermistors (indoor coil vs room)', 'Valve stuck'], m:[['Coil voltage', 'In heat', 'Line voltage when called'], ['Coil', 'Unplugged', 'Not open / shorted']], p:['4-way coil', 'Valve']}],
    [F,'','A1',{c:['3-way valve not fully open', 'EEV / strainer restricted', 'Outdoor fan / coil', 'Low charge / leak', 'Discharge thermistor'], m:[['Discharge temp', 'Thermometer', 'Trips at about 230 \u00b0F (110 \u00b0C) twice in 24 h'], ['Discharge thermistor', 'Unplugged', FUJDIS]], p:['EEV', 'Refrigerant repair']}],
    // ---------- Bosch Climate 5000 Gen 4 ----------
    [B,'','EL 01',{c:['Control wiring (terminals, splice, cable)', 'Interference', 'Outdoor board', 'Indoor board'], m:[['Signal', 'DC volts, black on N(L2), red on S', 'Normal swing about \u221225 to +25 V DC (30K / 36K: 24 V DC pulse)'], ['Fixed near 0', 'Same', 'Wiring'], ['Always positive', 'Same', 'Outdoor fault']], p:['Interconnect', 'Outdoor PCB', 'Indoor PCB'], n:'No reply for 110 s, four times in a row.'}],
    [B,'','EH 00',MEM('Indoor main')],[B,'','EC 51',MEM('Outdoor main')],
    [B,'','EH 03',{c:['Fan blocked', 'Fan wiring', 'Motor', 'Main PCB'], m:[['Fan', 'By hand', 'Free'], ['DC fan supply', 'Main PCB, motor plug', 'Vs 192\u2013380 V (115 V units 140\u2013190), Vcc 14\u201317.5 V, Vsp 0\u20135.6 V, FG 14\u201317.5 V']], p:['Indoor fan motor', 'Indoor PCB']}],
    [B,'','EH 0b',{c:['Display board cable', 'Display board', 'Indoor main PCB'], m:[['Cable', 'Reseat', 'Seated']], p:['Display board', 'Indoor PCB']}],
    [B,'','EH 30',{c:['Indoor fan motor (current, voltage, phase, stall)', 'Fan drive on the indoor PCB'], m:[['DC fan supply', 'Motor plug', 'Vs 192\u2013380 V, Vcc 14\u201317.5 V']], p:['Indoor fan motor', 'Indoor PCB']}],
    [B,'','EH 60',SENSOR('Room (T1)', BOS10, [['Board check', 'Fault sets when the signal is', 'Below 0.06 V or above 4.94 V DC']])],
    [B,'','EH 61',SENSOR('Indoor coil (T2)', BOS10)],
    [B,'','EC 52',SENSOR('Condenser (T3)', BOS10)],[B,'','EC 53',SENSOR('Outdoor ambient (T4)', BOS10)],[B,'','EC 54',SENSOR('Discharge (TP)', BOSTP)],
    [B,'','EC 55',SENSOR('IPM temperature', 'On the outdoor board: replace the board if the code stays')],
    [B,'','EC 07',{c:['Fan blocked', 'Fan wiring', 'Motor', 'Outdoor PCB'], m:[['Motor windings', 'U\u2013V, U\u2013W, V\u2013W, unplugged', 'Equal (unequal = motor; equal = PCB)']], p:['Outdoor fan motor', 'Outdoor PCB']}],
    [B,'','EC 0d',{c:['Outdoor unit fault: read its code'], m:[['Outdoor board', 'Code / LEDs', 'Specific fault']], p:[]}],
    [B,'','EC 71',{c:['Outdoor fan motor / drive'], m:[['Windings', 'U\u2013V, U\u2013W, V\u2013W', 'Equal']], p:['Outdoor fan motor', 'Outdoor PCB']}],
    [B,'','EL 0C',{c:['T1 or T2 sensor fault / T2 off the coil', 'Indoor PCB', 'Leak or blockage'], m:[['T2', 'Seated, resistance', BOS10], ['Leak check', 'Flares', 'No leak']], p:['Refrigerant repair', 'Sensor']}],
    [B,'','PC 00',{c:['Wiring', 'IPM', 'Outdoor fan', 'Compressor', 'Outdoor PCB'], m:[['IPM diodes', 'P to U / V / W / N and U / V / W to N, both directions', 'Reverse direction open (several M\u03a9)'], ['Windings', 'U\u2013V, V\u2013W, U\u2013W', 'Equal'], ['Compressor wrap', 'Visual', 'Brown discoloration = failing compressor']], p:['IPM / outdoor PCB', 'Compressor']}],
    [B,'','PC 02',{c:['Low charge', 'Airflow', 'OLP'], m:[['OLP', 'Ohm', 'About 0 \u03a9 (closed)' + T]], p:['Refrigerant repair', 'OLP']}],
    [B,'','PC 03',{c:['HP / LP switch', 'Charge', 'Airflow'], m:[['Switches', 'Ohm, unit off', 'Closed']], p:['Pressure switch', 'Refrigerant repair']}],
    [B,'','PC 06',{c:['Low charge / restriction', 'TP sensor'], m:[['TP', 'Unplugged', BOSTP]], p:['Refrigerant repair', 'TP sensor']}],
    [B,'','PC 08',{c:['Supply voltage', 'Compressor current high (airflow, charge)'], m:[['Supply', 'L1\u2013L2', 'Within 10%']], p:['Outdoor PCB']}],
    [B,'','PC 0A',{c:['Outdoor coil dirty / fan', 'T3 sensor'], m:[['Coil', 'Visual', 'Clean'], ['T3', 'Unplugged', BOS10]], p:['Cleaning', 'Fan', 'T3']}],
    [B,'','PC 0F',{c:['Reactor', 'PFC / IPM board'], m:[['Reactor', 'Ohm, bus discharged', 'Near 0 \u03a9']], p:['Reactor', 'Outdoor PCB']}],
    [B,'','PC 0L',{c:['Outdoor below the unit\u2019s heating range'], m:[['Outdoor temp', 'Thermometer', 'Compare to the spec']], p:[], n:'Protection; resumes when it warms.'}],
    [B,'','PC 10',{c:['Supply low', 'Wiring', 'Reactor', 'IPM / PCB'], m:[['Supply', 'L1\u2013L2', 'Within 10%'], ['DC bus', 'P\u2013N', 'About 1.4 \u00d7 supply' + T]], p:['Supply repair', 'Outdoor PCB']}],
    [B,'','PC 11',{c:['Supply high', 'PCB'], m:[['Supply', 'L1\u2013L2', 'Within 10%']], p:['Supply repair', 'Outdoor PCB']}],
    [B,'','PC 12',{c:['Supply', 'Reactor', 'PCB'], m:[['DC bus', 'P\u2013N', 'About 1.4 \u00d7 supply' + T]], p:['Outdoor PCB']}],
    [B,'','PC 30',{c:['Overcharge / airflow (high)', 'Leak / undercharge (low)', 'Pressure sensor'], m:[['Pressures', 'Gauges (HVAC tech)', 'Match the chart']], p:['Pressure sensor', 'Refrigerant repair']}],
    [B,'','PC 40',{c:['Outdoor main chip to compressor drive communication'], m:[['Power cycle', '1 minute', 'Returns = outdoor PCB']], p:['Outdoor PCB']}],
    [B,'','PC 41',{c:['Compressor wiring', 'Compressor start / phase', 'Drive'], m:[['Windings', 'U\u2013V, V\u2013W, U\u2013W', 'Equal'], ['Wrap', 'Visual', 'No brown discoloration']], p:['Outdoor PCB', 'Compressor']}],
    [B,'','',{c:['Heads set to conflicting modes'], m:[['Modes', 'Each head', 'All the same']], p:[], n:'Not a fault.'},'Indoor mode conflict (multi-zone)'],
    [B,'','PH 09',{c:['Normal while the coil warms in heat'], m:[['Wait', 'A few minutes', 'Fan starts']], p:[]}],
    [B,'','PH 90',{c:['Filters / airflow', 'T2 sensor', 'Charge'], m:[['Filters', 'Visual', 'Clean'], ['T2', 'Unplugged', BOS10]], p:['Filters', 'Sensor', 'Refrigerant repair']}],
    [B,'','LC',{c:['Airflow / dirty coils', 'Supply voltage', 'Charge'], m:[['Coils', 'Visual', 'Clean'], ['Supply', 'L1\u2013L2', 'Within 10%']], p:[], n:'Frequency limit: the unit is protecting itself and running slower.'}]
  ];
  window.EA_CODEDETAIL = (window.EA_CODEDETAIL || []).concat(R.map(function(r){ return [r[0], r[1], r[2], r[3], r[4]]; }));
})();
