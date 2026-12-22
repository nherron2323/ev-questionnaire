/* Full detail for generator error codes (see codes-detail-hvac.js for the format).
   Entry: [brand, series contains (or ''), code (or '' to match by name), detail, name (when code is '')].
   Generac values are from Generac's diagnostic repair manuals (air-cooled 0H9172 Rev M, liquid-cooled Nexus /
   Evolution 1.0, PowerZone 200 A0004542981 Rev D), in our own words. kW-specific winding values are on the
   "Generac service values" card inside each test. "(typical)" = industry value where the maker's manual we have
   doesn't give one. */
(function(){
  var KW = 'kW-specific value: see the Generac service values card on the test (enter the unit\u2019s kW)';
  // ---------- Generac air-cooled Evolution / Nexus / older ----------
  var A = {
    overcrank: {c:['Fuel: gas valve off, low inlet pressure, LP tank low or freezing up', 'Fuel solenoid not opening (no 12 V on Wire 14, or coil open)', 'No / weak spark (magneto, plug, Wire 18 shorted)', 'Air intake blocked / choke stuck (single-cylinder)', 'Slow cranking (battery, cables)', 'Valve lash tight / low compression'],
      m:[['Gas at the inlet', 'Manometer on the inlet port, cranking', 'NG 3.5\u20137 in. w.c. (Evolution) or 5\u20137 (Nexus); LP 10\u201312'], ['Run output', 'Wire 14 to ground while cranking', 'About 12 V DC'], ['Fuel solenoid', 'Coil unplugged', 'FS1 about 15\u201316 \u03a9, FS2 about 29 \u03a9'], ['Spark', 'Spark tester on each plug, cranking', 'Strong spark every cylinder'], ['Wire 18', 'AC volts while cranking', 'V-twin 3\u20135 V AC; single-cylinder 1.5\u20132 V AC'], ['Cranking battery voltage', 'At the battery while cranking', 'Stays above about 10 V'], ['Valve lash', 'Cold, TDC compression', '0.002\u20130.004 in'], ['Compression', 'Plugs out, throttle open', KW]],
      p:['Fuel solenoid', 'Spark plugs', 'Magneto / ignition module', 'Battery', 'Gas supply repair (utility / LP supplier)'], n:'Most overcranks are fuel: check pressure while cranking before anything else.'},
    overspeed: {c:['Throttle / stepper sticking or binding', 'Stepper motor coil or wiring', 'Wrong fuel type set in the controller', 'Air / fuel mixer', 'Controller not driving the stepper'],
      m:[['Throttle by hand', 'Unit off, cover off', 'Moves freely, no binding'], ['Stepper coils', 'At the controller plug: red to orange, yellow, brown, black', 'About 10\u201311 \u03a9 each; red to ground OL'], ['Power-up sweep', 'Watch the stepper as it enters MANUAL', 'Evolution: full open, closed, then start position; Nexus: opens'], ['Fuel setting', 'Controller menu', 'Matches the fuel actually connected']],
      p:['Stepper motor', 'Stepper harness', 'Controller'], n:'Overspeed trips: 1200 = over about 72 Hz for 3 s; 1205 = over about 75 Hz at once.'},
    os1207: {c:['Missing ignition pulses on Wire 18 (magneto, wire chafed)', 'Wire 18 shorted to ground or open', 'Magneto air gap'],
      m:[['Wire 18 cranking', 'AC volts', 'V-twin 3\u20135 V AC; single 1.5\u20132 V AC'], ['Wire 18 running', 'AC volts at 3600 rpm', 'V-twin 14\u201320 V AC; single 7\u20138.5 V AC'], ['Magneto air gap', 'Feeler gauge', '0.008\u20130.012 in (about 0.010) on V-twins']],
      p:['Magneto / ignition coil', 'Wire 18 harness'], n:'The controller used the alternator\u2019s frequency because ignition pulses went missing.'},
    lowoil: {c:['Oil level low (or wrong viscosity)', 'Real low oil pressure (pump, pickup)', 'Oil pressure switch failed', 'Wire 86 shorted to ground'],
      m:[['Oil level', 'Dipstick, level ground', 'Full mark'], ['Oil pressure', 'Gauge in place of the switch, running', 'About 35\u201340 psi; under about 4.5 psi = stop, engine problem'], ['Switch', 'Ohm across it, engine off / running', 'Closed (continuity) stopped, open running (opens about 10 psi V-twin, 8 psi single)'], ['Wire 86', 'Wire off the switch, controller powered', 'About 3.3 V DC to ground']],
      p:['Oil and filter', 'Oil pressure switch', 'Wire 86 repair'], n:'Never run it to "test" with a real low reading on a gauge.'},
    hightemp: {c:['Blocked airflow: inlet / outlet louvers, leaves, snow, rodent nest', 'Enclosure doors / roof off or misinstalled (breaks the airflow path)', 'Dirty engine cooling fins', 'Overload', 'Oil temperature switch / its wire'],
      m:[['Airflow path', 'Visual, both ends of the enclosure', 'Clear, clearances per install manual'], ['Oil temperature switch', 'Ohm across it cold', 'Open cold; closes at about 293 \u00b0F'], ['Load', 'Clamp both legs', 'Under the rating']],
      p:['Cleaning', 'Oil temperature switch'], n:'Air-cooled units overheat almost always from blocked airflow.'},
    rpmloss: {c:['Wire 18 signal low or missing', 'Magneto / ignition', 'Battery weak under cranking (pulses drop out)', 'Engine stalling from fuel'],
      m:[['Wire 18', 'AC volts cranking / running', 'V-twin 3\u20135 / 14\u201320 V AC; single 1.5\u20132 / 7\u20138.5 V AC'], ['Battery cranking', 'At the battery', 'Above about 10 V'], ['Gas pressure', 'Inlet, cranking and running', 'NG 3.5\u20137 (Nexus 5\u20137); LP 10\u201312 in. w.c.']],
      p:['Magneto', 'Wire 18 harness', 'Battery']},
    underspeed: {c:['Overloaded', 'Gas pressure drops under load (pipe size, service regulator, LP vapor)', 'Stepper / throttle', 'Dirty air filter', 'Engine wear'],
      m:[['Load', 'Clamp both legs', 'Under rated amps (kW \u00d7 1000 \u00f7 240)'], ['Gas under load', 'Manometer, running at load', 'NG 3.5\u20137 (Nexus 5\u20137); LP 10\u201312 in. w.c.'], ['Stepper', 'Coils at controller plug', 'About 10\u201311 \u03a9']],
      p:['Gas supply upgrade', 'Load management', 'Air filter', 'Stepper'], n:'Pressure that\u2019s fine at no load and drops under load = undersized gas supply.'},
    nospeed: {c:['Fuel type set wrong in the controller', 'Low gas supply', 'Stepper / throttle'], m:[['Fuel setting', 'Controller menu', 'Matches the fuel'], ['Gas', 'Inlet, running', 'In range']], p:['Setting', 'Gas supply'], n:'Never got up to 3600 rpm.'},
    overvolt: {c:['Voltage calibration off', 'Sense lead 11S / 44S open or swapped', 'Controller (regulator)', 'Overspeed raising voltage'],
      m:[['Output no load', 'Meter at the MLCB 11\u201344', 'About 240\u2013244 V AC, 59\u201361 Hz'], ['Display vs meter', 'Compare', 'Within about 5 V'], ['Calibration number', 'Dealer menu', 'Factory 1024; keep within 990\u20131040 (higher = lower volts)'], ['Sense leads', '11S / 44S to the MLCB, controller unplugged', 'Under 0.2 \u03a9']],
      p:['Calibration', 'Sense lead repair', 'Controller']},
    undervolt: {c:['Field flash / field boost missing (Wire 4, diode)', 'Brushes, slip rings, Wire 4 / 0', 'Rotor open or shorted', 'Stator winding', 'Excitation winding 2\u20136', 'Sense leads', 'Controller regulator'],
      m:[['Field flash', 'Wire 4 to battery negative, during start', 'About 12 V DC'], ['Fixed excitation', '2\u20136 and 11S\u201344S, MIN/MAX', 'Each over 50 V AC'], ['Rotor amp draw', 'DC amps, Wire 4 to battery +', KW], ['Rotor', 'Across the slip rings', KW + '; ring to ground OL'], ['Stator', '11\u201322, 33\u201344, 2\u20136', KW + '; all to ground OL']],
      p:['Field boost diode / harness', 'Brushes', 'Rotor', 'Stator', 'Controller'], n:'Use the "Generac undervoltage: field boost and fixed excitation" test: it follows Generac\u2019s order.'},
    wiring: {c:['Customer DC wires (194 / 23 / 0) crossed with AC or N1 / N2', 'Wire 23 shorted to ground', 'Wrong terminals at the transfer switch'],
      m:[['Wire 194', 'To Wire 0 at the customer connection', 'About battery voltage DC (typical)'], ['Wire 23 to 0', 'Not transferring', 'About battery voltage DC; near 0 when told to transfer (typical)'], ['AC on DC wires', '194 / 23 to ground, AC volts', 'No AC voltage']],
      p:['Control wiring repair'], n:'Check the whole run to the transfer switch; a nicked wire can couple AC.'},
    overload: {c:['Too much load for the generator', 'One large motor starting (well pump, AC)', 'Load shed not wired or not working', 'Engine not making power (fuel under load)'],
      m:[['Load', 'Clamp both legs with the house on the generator', 'Under rated amps (kW \u00d7 1000 \u00f7 240)'], ['Gas under load', 'Inlet', 'In range at full load']],
      p:['Load management / soft start', 'Gas supply'], n:'Tell the customer which loads not to run together.'},
    stepper: {c:['Stepper wiring chafed or shorted', 'Stepper motor', 'Controller'], m:[['Coils', 'Red to orange / yellow / brown / black', 'About 10\u201311 \u03a9 each'], ['Short to ground', 'Red to ground', 'OL']], p:['Stepper', 'Stepper harness', 'Controller']},
    fuse: {c:['7.5 A controller fuse blown or missing', 'Short on Wire 15 / 15A circuit', 'Something on the DC circuit shorted'], m:[['Fuse', 'Pulled, ohm it', 'Continuity'], ['Wire 15 to ground', 'Fuse out', 'Not near 0 \u03a9']], p:['7.5 A fuse', 'Short repair']},
    lowbatt: {c:['Battery weak / old', 'Charger not charging (no utility to T1, charger)', 'Loose or corroded cables', 'Wrong battery'],
      m:[['Battery at rest', 'Terminals', '12.6 V or more charged'], ['Load / conductance test', 'Battery tester', 'At least 60% of rated CCA'], ['Battery type', 'Label', 'Group 26R 525 CCA minimum (or Group 35 AGM 650 CCA on 2017+)'], ['Cranking drop', 'Across each cable / connection', 'Cable 0.3 V, ground 0.2 V, connection 0.1 V max']],
      p:['Battery', 'Cables'], n:'Low-battery warning sets under 12.1 V for 60 seconds.'},
    charger: {c:['No utility power to the charger (T1 / 00 circuit, fuse, breaker)', 'Battery bad (won\u2019t take a charge)', 'Charger / controller'], m:[['Utility to the charger', 'T1 to 00 at the customer connection', 'About 120 V AC (typical)'], ['Charging voltage', 'Battery, utility on, engine off', 'About 13\u201314 V DC while charging (typical)']], p:['T1 fuse / circuit', 'Battery', 'Controller']},
    auxstop: {c:['E-stop / auxiliary shutdown activated', 'Shutdown wiring'], m:[['Switch', 'Visual', 'Released'], ['Circuit', 'Ohm at the controller', 'Normal per wiring diagram']], p:['Switch / wiring']},
    lowfuel: {c:['Gas supply low: valve partly closed, undersized pipe or regulator, LP tank low or vapor-limited in cold', 'Fuel type setting wrong'], m:[['Inlet pressure', 'Static, cranking, full load', 'NG 3.5\u20137 (Nexus 5\u20137); LP 10\u201312 in. w.c.']], p:['Gas supply repair']},
    ctrl: {c:['Controller internal fault', 'Power glitch'], m:[['Power cycle', 'Battery and utility off 1 minute', 'Clears = monitor'], ['Firmware', 'Dealer tools', 'Current']], p:['Controller'], n:'Call Generac tech support with model, serial and firmware before replacing.'},
    battprob: {c:['Battery won\u2019t hold / take a charge', 'Charger'], m:[['Load test', 'Tester', 'At least 60% of rated CCA']], p:['Battery']},
    maint: {c:['Scheduled maintenance is due (not a fault)'], m:[['Service', 'Oil and filter, air filter, plugs, valve lash per schedule', 'Done and logged']], p:['Maintenance kit'], n:'Clear the reminder in the menu after servicing.'}
  };
  // ---------- Generac PowerZone 200 (Next Gen) ----------
  var Z = {
    sensor: function(nm, extra){ return {c:['Connector loose or pins damaged (sensor or ECM)', 'Harness wire over 5 \u03a9 or open', 'No 5 V reference from the ECM', nm + ' itself', 'ECM'], m:[['Wires end to end', 'ECM to sensor: 820A, 820G and the signal wire', 'Each under 5 \u03a9'], ['Reference', '820A to battery ground, ECM powered', 'About 5 V DC'], ['Ground', '820G', 'No voltage on it'], ['Signal', 'At the sensor, ECM powered', '0.5\u20134.5 V DC']].concat(extra || []), p:[nm, 'Harness', 'ECM'], n:'Pull the 7.5 A controller fuse and the 15 A Wire 13 fuse before unplugging.'}; },
    undervolt: {c:['Field boost on Wire 4 missing (J7 pins, controller diodes)', 'Brushes / slip rings / Wires 4 and 0A', 'Excitation winding 2\u20136', 'Sensing 11S / 44S / Wire 00', 'Rotor', 'Stator', 'Controller (AVR PWM)'],
      m:[['Field Pro vs meter', 'AN + BN in the app vs 11\u201344 at the MLCB', 'Both about 240 V'], ['Field boost', 'Wire 4 to battery negative at start', 'About 14 V DC'], ['AVR PWM', 'Wire 4 to 0A, running', 'About 2000 Hz'], ['Internal diodes', 'Controller unplugged: 0A\u21924, 2\u21924, 6\u21924', 'About 0.5 V each'], ['Rotor', 'Slip rings', '4\u201315 \u03a9; ring to ground none'], ['Excitation 2\u20136', 'Stator terminal block', '0.8\u20131.5 \u03a9'], ['11\u201344', 'Stator terminal block', '0.6\u20131.0 \u03a9'], ['Sensing each leg', 'Field Pro AN / BN', '120 V \u00b15%']],
      p:['Controller', 'Brush assembly', 'Harness', 'Rotor', 'Stator'], n:'Use the "Next Gen (PowerZone 200) undervoltage" test: it follows Generac\u2019s table.'},
    overvolt: {c:['Sensing lead open (one or both)', 'Calibration after a controller swap', 'Controller'], m:[['Field Pro vs meter', 'App AN + BN vs meter 11\u201344', 'Match'], ['11S\u201344S', 'At J5, fuse out', '0.6\u20131.0 \u03a9'], ['Wire 00', 'Neutral bar to J5-4 / J5-5', 'Under 5 \u03a9']], p:['Harness', 'Controller']},
    overcrank: {c:['Gas supply / pressure', 'SOV2 not opening (Wire 610)', 'Ignition coil', 'Throttle / mixer not sweeping', 'Battery / cranking speed', 'Compression'],
      m:[['Gas', 'Port 1 static, Port 2 running, then full load', 'NG 3.5\u20137, LP 10\u201312 in. w.c.; no swings over 2 in.'], ['Sweep', 'Pull and refit the 15 A Wire 13 fuse', 'Throttle and mixer sweep, then park'], ['Spark', '10 kV spark tester', 'Spark each cylinder'], ['Battery', 'BTX20L AGM, 310 CCA min', 'Holds above about 10 V cranking'], ['Compression', 'Plugs out', '459 cc about 125 psi; 817 cc about 161; 997 cc about 187 (\u00b115%)']],
      p:['Gas supply', 'SOV2', 'Ignition coil', 'Battery']},
    speed: {c:['Throttle / mixer binding', 'Throttle motor wiring (770A / 770B / 771A / 771B)', 'Mixer wiring (605A\u2013D)', 'Position sensors', 'Gas pressure', 'ECM'],
      m:[['Throttle and mixer wires', 'ECM to ETMC, each', 'Under 5 \u03a9'], ['Throttle motor', '770A\u2013771A and 770B\u2013771B, mixer side', '35\u201345 \u03a9'], ['Mixer coils', '605A\u2013605B and 605C\u2013605D', '35\u201345 \u03a9'], ['Gas', 'Ports 1 and 2', 'NG 3.5\u20137, LP 10\u201312 in. w.c.']],
      p:['Throttle / mixer assembly', 'Harness', 'ECM'], n:'Use the overspeed / throttle test: it makes you record every reading.'},
    battery: {c:['Battery weak (field-supplied AGM BTX20L, 310 CCA min)', 'Cables / connections', 'Engine stator charger (charges while running)', 'Utility charger (T1 / 00 at J6)'], m:[['Battery rest', 'Terminals', '12.6 V+'], ['Running', 'Battery while running', 'About 13.5 V (stator charger about 10 A at 3600 rpm)'], ['ECM supply', 'Field Pro', '8.5\u201316.5 V; warnings at 10 / 15 V']], p:['Battery', 'Cables', 'Stator charger']},
    oil: {c:['Oil level', 'Real low pressure', 'Oil pressure switch', 'Wires 566 / 14C'], m:[['Oil pressure', 'Gauge in place of the switch', 'Above 10 psi (817 / 997 cc); above 5 psi (459 cc)'], ['Switch wires', 'ECM to switch', 'Under 5 \u03a9']], p:['Oil', 'Switch', 'Harness']},
    cht: {c:['Blocked airflow / debris', 'Overload', 'Head temperature sensor or wire'], m:[['Airflow', 'Visual', 'Clear'], ['Sensor', 'Unplugged', 'Not open (over 1.8 M\u03a9) or shorted (under 15 \u03a9)']], p:['Cleaning', 'CHT sensor']},
    ign: {c:['Coil wire / plug', 'Ignition coil', 'ECM output'], m:[['Spark', '10 kV tester per cylinder', 'Strong spark'], ['Plug', 'Visual', 'Gap 0.020 in; not fouled'], ['Coil wiring', 'ECM to coil', 'Under 5 \u03a9']], p:['Ignition coil', 'Spark plug'], n:'IC1 is the cylinder on the starter side.'},
    sov2: {c:['Wire 610 shorted or open', 'SOV2 coil', 'ECM'], m:[['Wire 610', 'ECM to SOV2', 'Under 5 \u03a9, no short to power']], p:['SOV2', 'Harness']},
    can: {c:['CAN-H / CAN-L wire open or shorted', 'Terminator / module end open', 'ECM not powered'], m:[['CAN-H to CAN-L', 'Fuses out, all connected', 'About 60 \u03a9 (120 \u03a9 = one end open)']], p:['Harness', 'ECM']},
    wiring: {c:['DC transfer wires (194, 23, 395A / 395B) seeing AC', 'Short on 194'], m:[['AC on DC wires', 'Each to ground, AC volts', 'None'], ['194 low', 'DC volts', 'Battery voltage (typical)']], p:['Control wiring repair']},
    transfer: {c:['Transfer switch not moving', 'Wire 23 / transfer control', 'Utility sense wiring'], m:[['Transfer command', 'At the ATS', 'Signal present'], ['ATS', 'Manual operation', 'Moves freely']], p:['ATS parts', 'Wiring']},
    overload: {c:['Too much load', 'Large motor start', 'Load shed'], m:[['Load', 'Clamp 11 and 44', 'Under rated amps (10 kW 42 A, 14 kW 58 A, 18 kW 75 A, 22 kW 92 A, 24 kW 100 A, 26 kW 108 A, 28 kW 116 A on LP)']], p:['Load management']},
    charger: {c:['No AC to the charger (T1 / 00 at J6)', 'Battery'], m:[['T1 to 00', 'J6', 'About 120 V AC (typical)']], p:['T1 circuit', 'Battery']}
  };
  // ---------- Generac liquid-cooled ----------
  var L = {
    overcrank: {c:['Fuel: supply / pressure, valves', 'Fuel solenoid (main about 15 \u03a9, cold-start 6.7 \u03a9)', 'Wire 14 run circuit', 'Ignition', 'Battery / starter', 'Compression'],
      m:[['Gas', 'Regulator inlet, static and cranking', '5\u201314 in. w.c.'], ['Wire 14', 'Cranking', 'About 12 V DC'], ['Fuel solenoid', 'Unplugged', 'About 15 \u03a9'], ['Battery cranking', 'At the battery', 'Above about 10 V'], ['Compression', '350 rpm, plugs out', 'About 160 psi, min 120, within 15 psi']],
      p:['Fuel solenoid', 'Ignition coils / plugs', 'Battery']},
    speed: {c:['Fuel pressure', 'Throttle actuator / mixer', 'Actuator wiring', 'Magnetic pickup'], m:[['Gas', 'Regulator inlet, no load to full load', '5\u201314 in. w.c., under 1 in. change'], ['Actuator coil', 'Unplugged', 'About 2.8 \u03a9 \u00b115%'], ['Actuator supply', 'Powered', 'About 3 V DC \u00b115%'], ['Pickup', 'Unplugged', '700\u20131100 \u03a9']], p:['Actuator', 'Harness', 'Pickup'], n:'Use the liquid-cooled rough running / speed test.'},
    rpm: {c:['Magnetic pickup gap / sensor', 'Wires 79 / 0', 'Battery during crank', 'Fuel (engine stalling)'], m:[['Pickup', 'Unplugged', '700\u20131100 \u03a9'], ['Pickup output', 'AC volts cranking / running', '1.5 / 1.6 L about 7 V; 2.4 L 3 V (1800) or 7 V (3600); 4.2 L 6 V; 4.6 / 6.8 L and diesel 5 V']], p:['Pickup', 'Harness']},
    oil: {c:['Oil level', 'Real low pressure', 'Switch / Wire 86'], m:[['Gauge', 'In place of the switch', 'About 58\u201390 psi running'], ['Switch output', 'Cranking / at speed', '0 V cranking; about 5 V above 10 psi']], p:['Oil', 'Switch', 'Engine repair']},
    temp: {c:['Low coolant / leak', 'Radiator airflow / fan / belt', 'Thermostat / water pump', 'Coolant sensor'], m:[['Coolant', 'Level, cold', 'Full'], ['Actual temp', 'IR at the thermal adapter vs controller', 'Agree; alarm at about 246 \u00b0F']], p:['Coolant', 'Fan belt', 'Sensor']},
    undervolt: {c:['Field flash (DB1 / DB2 / R4 / Wire 4)', 'Excitation breaker / DPE winding', 'Sense leads', 'Regulator output', 'Rotor / brushes (or brushless exciter, rectifier)', 'Stator'],
      m:[['Field flash', 'TB1 terminal 4 to ground, MANUAL', 'About 10 V DC'], ['Diodes', 'DB1 / DB2', '0.4\u20130.5 V forward, OL reverse'], ['R4', 'Ohms', 'Gaseous 1.6 / 2.4 L 15 \u03a9; 4.2 L 25; 4.6 L 50; 6.8 L 25 (150 kW 3-ph 50); diesel 10 (\u00b110%)'], ['Rotor', 'TB1 1\u20134 / slip rings', KW + ' (within about 3 \u03a9)'], ['Stator', '11\u201322, 33\u201344, 2\u20136', KW]],
      p:['Diodes', 'R4', 'Brushes', 'Rotor', 'Stator', 'Controller'], n:'Use the liquid-cooled output / undervoltage test.'},
    ign: {c:['Coil or its wiring', 'Cam / crank sensor', 'Ignition module'], m:[['Spark', '10 kV tester', 'Spark each cylinder'], ['Pickup / cam sensor', 'Unplugged', 'Per the engine manual']], p:['Coil', 'Sensor', 'Ignition module']},
    battery: {c:['Battery', 'Charger (no AC)', 'Cables'], m:[['Rest voltage', 'Battery', '12.6 V+'], ['Cranking', 'Battery', 'Above 10 V'], ['Charge current', 'Clamp the charger lead', '50 mA\u20132.5 A']], p:['Battery', 'Charger']}
  };

  var G = 'Generac', E = 'Evolution 1.0', PZ = 'PowerZone', LC = 'liquid-cooled', NX = 'Nexus', G3 = 'Gen 3', G1 = 'Gen 1';
  var rows = [
    [G,E,'1100',A.overcrank],[G,E,'1101',A.overcrank],[G,E,'1200',A.overspeed],[G,E,'1205',A.overspeed],[G,E,'1207',A.os1207],[G,E,'1603',A.nospeed],[G,E,'2102',A.overload],[G,E,'2103',A.overload],
    [G,E,'1300',A.lowoil],[G,E,'1400',A.hightemp],[G,E,'1401',A.hightemp],[G,E,'1501',A.rpmloss],[G,E,'1505',A.rpmloss],[G,E,'1511',A.rpmloss],[G,E,'1515',A.rpmloss],[G,E,'1600',A.underspeed],
    [G,E,'1800',A.overvolt],[G,E,'1900',A.undervolt],[G,E,'1901',A.undervolt],[G,E,'1902',A.undervolt],[G,E,'1906',A.undervolt],[G,E,'2098',A.wiring],[G,E,'2099',A.wiring],[G,E,'2100',A.overload],[G,E,'2299',A.overload],
    [G,E,'2399',A.stepper],[G,E,'2400',A.fuse],[G,E,'2750',A.lowbatt],[G,E,'2770',A.charger],[G,E,'2780',A.charger],[G,E,'2800',A.auxstop],[G,E,'3217',A.lowfuel],
    [G,E,'',A.ctrl,'Controller fault'],[G,E,'',A.battprob,'Battery problem'],[G,E,'',A.maint,'Schedule A / B / C maintenance'],
    [G,NX,'',A.overcrank,'Overcrank'],[G,NX,'',A.overspeed,'Overspeed'],[G,NX,'',A.lowoil,'Low oil pressure'],[G,NX,'',A.hightemp,'High temperature'],[G,NX,'',A.rpmloss,'RPM sense loss'],[G,NX,'',A.underspeed,'Underspeed'],[G,NX,'',A.undervolt,'Undervoltage'],[G,NX,'',A.overvolt,'Overvoltage'],[G,NX,'',A.overload,'Low volts \u2013 remove load'],[G,NX,'',A.fuse,'Fuse problem'],[G,NX,'',A.lowbatt,'Low battery'],[G,NX,'',A.wiring,'Wiring error'],
    [G,G3,'',A.overcrank,'Overcrank'],[G,G3,'',A.overspeed,'Overspeed'],[G,G3,'',A.lowoil,'Low oil pressure'],[G,G3,'',A.hightemp,'High temperature'],[G,G3,'',A.rpmloss,'RPM sense loss'],[G,G3,'',A.undervolt,'Undervoltage'],[G,G3,'',A.overvolt,'Overvoltage'],[G,G3,'',A.lowbatt,'Low battery'],
    [G,G1,'',A.overcrank,'Overcrank light'],[G,G1,'',A.overspeed,'Overspeed light'],[G,G1,'',A.lowoil,'Low oil pressure light'],[G,G1,'',A.hightemp,'High temperature light'],[G,G1,'',A.rpmloss,'RPM sensor loss light'],
    // PZ200
    [G,PZ,'1100',Z.overcrank],[G,PZ,'1200',Z.speed],[G,PZ,'1205',Z.speed],[G,PZ,'1522',{c:['Battery / cables (crank rpm and DPE both zero after the crank command)', 'Starter circuit', 'Crank sensor'], m:[['Battery cranking', 'At the battery', 'Above about 10 V'], ['Crank sensor', 'Unplugged', 'About 100\u2013200 \u03a9']], p:['Battery', 'Starter', 'Crank sensor']}],
    [G,PZ,'1600',Z.overload],[G,PZ,'1800',Z.overvolt],[G,PZ,'1801',Z.overvolt],[G,PZ,'1900',Z.undervolt],[G,PZ,'1901',Z.undervolt],[G,PZ,'1902',Z.undervolt],[G,PZ,'1906',Z.undervolt],[G,PZ,'1907',Z.overload],
    [G,PZ,'2094',Z.wiring],[G,PZ,'2098',Z.wiring],[G,PZ,'2099',Z.wiring],[G,PZ,'2100',Z.overload],[G,PZ,'2115',Z.overload],[G,PZ,'2670',Z.can],[G,PZ,'2738',Z.transfer],
    [G,PZ,'2750',Z.battery],[G,PZ,'2751',Z.battery],[G,PZ,'2760',Z.battery],[G,PZ,'2770',Z.charger],[G,PZ,'2780',Z.charger],[G,PZ,'3000',Z.speed],
    [G,PZ,'3100',Z.speed],[G,PZ,'3200',Z.sensor('Fuel pressure sensor (FPS, signal Wire 797)', [['Gas', 'Ports 1 and 2', 'NG 3.5\u20137, LP 10\u201312 in. w.c.']])],[G,PZ,'3301',Z.oil],
    [G,PZ,'3400',Z.sensor('MAP sensor (TTMAP)')],[G,PZ,'3500',Z.sensor('MAT sensor', [['MAT resistance', 'Unplugged', 'Code 3503 = under 100 \u03a9 (short); 3504 = over 65 k\u03a9 (open)']])],[G,PZ,'3803',Z.battery],
    [G,PZ,'4101',Z.sensor('Crank position sensor (Wire 79A)', [['Sensor', 'Unplugged', 'About 100\u2013200 \u03a9']])],[G,PZ,'4201',Z.sensor('Engine timing (cam) sensor', [['Sensor', 'Unplugged', 'About 100\u2013200 \u03a9']])],
    [G,PZ,'4300',Z.sensor('O2 sensor')],[G,PZ,'4503',Z.ign],[G,PZ,'4900',Z.speed],[G,PZ,'5100',Z.speed],[G,PZ,'5200',Z.cht],[G,PZ,'5303',Z.sov2],[G,PZ,'5415',Z.sensor('Oil level sensor (Wire 899)')],[G,PZ,'7000',Z.overload],
    // liquid-cooled
    [G,LC,'1100',L.overcrank],[G,LC,'1101',L.overcrank],[G,LC,'1200',L.speed],[G,LC,'1201',L.speed],[G,LC,'1204',L.ign],[G,LC,'1205',L.speed],[G,LC,'1206',L.speed],[G,LC,'1300',L.oil],[G,LC,'1400',L.temp],[G,LC,'1401',L.speed],
    [G,LC,'1500',L.rpm],[G,LC,'1516',L.overcrank],[G,LC,'1517',L.speed],[G,LC,'1518',L.rpm],[G,LC,'1519',L.rpm],[G,LC,'1520',L.rpm],[G,LC,'1521',L.rpm],[G,LC,'1600',L.speed],[G,LC,'1601',L.speed],[G,LC,'1602',L.speed],
    [G,LC,'1800',A.overvolt],[G,LC,'1801',A.overvolt],[G,LC,'1803',L.speed],[G,LC,'1900',L.undervolt],[G,LC,'1901',L.undervolt],[G,LC,'1902',L.undervolt],[G,LC,'1903',L.undervolt],[G,LC,'1904',L.undervolt],[G,LC,'1905',L.speed],[G,LC,'1916',L.undervolt],
    [G,LC,'2099',A.wiring],[G,LC,'2101',A.overload],[G,LC,'2400',A.fuse],[G,LC,'2500',L.speed],[G,LC,'2501',L.speed],[G,LC,'2502',L.speed],[G,LC,'2600',L.ign],[G,LC,'2601',L.ign],[G,LC,'2602',L.ign],[G,LC,'2611',L.ign],[G,LC,'2621',L.ign],[G,LC,'2650',L.ign],[G,LC,'2651',L.ign],[G,LC,'2660',L.rpm],[G,LC,'2661',L.rpm],
    [G,LC,'2671',Z.can],[G,LC,'2672',Z.can],[G,LC,'2720',L.temp],[G,LC,'2751',L.battery],[G,LC,'2750',L.battery],[G,LC,'2760',L.battery],[G,LC,'2770',L.battery],[G,LC,'2780',L.battery],[G,LC,'2690',L.speed],[G,LC,'2910',L.speed]
  ];
  var X = {
    cfg: {c:['Setting never entered or lost (model, kW, fuel, serial, exercise, activation, calibration)', 'Controller memory'], m:[['Setting', 'Controller menu / Field Pro app', 'Matches the data plate'], ['Power cycle', 'Battery and utility off 1 minute', 'Setting holds, code clears']], p:['Setting', 'Controller'], n:'Serial number, sync and activation problems need Generac tech support (888-436-3722).'},
    ctrl: {c:['Loose or corroded plug between boards (display, keypad, main board, ECM)', 'Power glitch', 'Firmware', 'Board failed'], m:[['Connectors', 'Power off: each board plug', 'Seated, clean pins'], ['Power cycle', 'Battery and utility off 1 minute', 'Clears = monitor'], ['Firmware', 'Dealer tools / Field Pro', 'Current release']], p:['Harness', 'Controller / display / keypad'], n:'Call Generac tech support before replacing a controller.'},
    shut: {c:['E-stop or remote / auxiliary shutdown active', 'Shutdown circuit wiring'], m:[['Switches', 'Unit and site', 'Released / reset'], ['Circuit', 'Ohm at the controller', 'Normal per the wiring diagram']], p:['Switch', 'Wiring'], n:'Reset: OFF, hold OFF about 3 seconds.'},
    diesel: {c:['Tank really low', 'Level sender / wiring', 'Fuel in the basin (leak)'], m:[['Level', 'Mechanical gauge or stick vs controller', 'Agree']], p:['Fuel', 'Sender'], n:'Fuel in the basin is a leak: contain it first.'},
    o2: {c:['O2 sensor (clears after three clean runs)', 'Exhaust leak ahead of the sensor', 'Fuel pressure'], m:[['O2 heater', 'Unplugged', 'About 5.4 \u03a9'], ['Exhaust', 'Visual / listen', 'No leaks']], p:['O2 sensor']},
    os1208: {c:['Overspeed seen on the DPE sense wires'], m:[['Codes', 'Field Pro', 'Record all']], p:[], n:'Generac says call technical support for 1208.'}
  };
  rows = rows.concat([
    [G,PZ,'502',X.cfg],[G,PZ,'504',X.cfg],[G,PZ,'505',X.cfg],[G,PZ,'2090',X.cfg],[G,PZ,'2095',X.cfg],[G,PZ,'2120',X.cfg],[G,PZ,'2125',X.cfg],
    [G,PZ,'1000',X.ctrl],[G,PZ,'1005',X.ctrl],[G,PZ,'1006',X.ctrl],[G,PZ,'2070',X.ctrl],[G,PZ,'2075',X.ctrl],[G,PZ,'2790',X.ctrl],[G,PZ,'1208',X.os1208],[G,PZ,'2800',X.shut],[G,PZ,'2801',X.shut],
    [G,LC,'180',X.ctrl],[G,LC,'1001',X.ctrl],[G,LC,'2790',X.ctrl],[G,LC,'2800',X.shut],[G,LC,'2810',X.cfg],[G,LC,'2730',X.cfg],[G,LC,'2700',X.diesel],[G,LC,'2680',X.diesel],[G,LC,'2710',X.diesel],[G,LC,'2900',Z.can],[G,LC,'134',X.o2],
    [G,NX,'',X.cfg,'Not activated'],
    [G,G1,'',{c:['Switch not in AUTO', '7.5 A fuse blown', 'Battery dead / disconnected', 'Controller'], m:[['Switch', 'Controller', 'AUTO'], ['Fuse', 'Pulled, ohm it', 'Continuity'], ['Battery', 'At rest', '12.6 V+']], p:['Fuse', 'Battery', 'Controller']},'System Ready light off']
  ]);
  window.EA_CODEDETAIL = (window.EA_CODEDETAIL || []).concat(rows.map(function(r){ return [r[0], r[1], r[2], r[3], r[4]]; }));
})();
