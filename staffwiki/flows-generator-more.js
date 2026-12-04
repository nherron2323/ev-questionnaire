/* Deeper generator tests: where the first pass used to stop ("needs further diagnosis", "control fault", "no spark",
   "transfer switch problem", alternator), these keep going to one part or one connection.
   An option target of 'flow:step' jumps into another flow. Load after flows-generator.js. */
(function(F){
  var E = F._ends;
  Object.assign(E, {
    e_plugs: {end:true, t:'Spark plugs fouled, wet or worn', fix:['Replace the plugs with the type and gap in the manual.','If they were wet with fuel, check the choke / throttle and fuel regulator before you leave.','Start and run under load.']},
    e_valvelash: {end:true, t:'Valve lash out of adjustment', fix:['Set valve lash to the manual spec with the engine cold (tight valves are a common hard-start cause on air-cooled units).','Replace the rocker cover gaskets.','Start and run under load; record compression.']},
    e_compression: {end:true, t:'Low compression on a cylinder', fix:['Record compression on each cylinder and the leak-down result.','Engine repair or short block: quote it, or call manufacturer support with the readings.']},
    e_flywheelkey: {end:true, t:'Sheared flywheel key / ignition timing off', fix:['Pull the flywheel and replace the key; check the coil air gap.','Find why it sheared (kickback, loose flywheel nut) and torque the nut to spec.']},
    e_regulator: {end:true, t:'Fuel regulator or second fuel solenoid not passing gas', fix:['Check for a second solenoid or a demand regulator on the unit; test it the same way as the main solenoid.','Replace or adjust the regulator per the manual. Leak-test every joint you touched.']},
    e_choke: {end:true, t:'Choke / throttle not opening during crank', fix:['Free or replace the choke or throttle linkage, or the stepper motor.','Watch it move through a full start cycle before you leave.']},
    e_killwire: {end:true, t:'Ignition kill (shutdown) circuit grounding the coils', fix:['Find the chafed shutdown wire or failed controller output that grounds the coils.','Repair the wire (protect it in loom) or replace the controller; confirm spark returns with everything connected.']},
    e_coil: {end:true, t:'Ignition coil failed', fix:['Replace the coil and set the air gap to spec with a feeler gauge.','Confirm strong spark, then start and run.']},
    e_solwire: {end:true, t:'Open or chafed fuel solenoid wire', fix:['Repair the wire between the controller and the solenoid (Generac wire 14 on most air-cooled units).','Protect it in loom away from the exhaust; retest a start.']},
    e_controllerout: {end:true, t:'Controller not putting out the run / fuel signal', fix:['Confirm the controller has battery voltage and a good ground at its connector.','Update firmware if the manufacturer has a fix; otherwise replace the controller and set it up (model, fuel, exercise, activation).']},
    e_brushes: {end:true, t:'Worn brushes or dirty slip rings', fix:['Replace the brush assembly; clean the slip rings with a fine pad (no emery cloth).','Run no-load and loaded; record volts and Hz.']},
    e_rotor: {end:true, t:'Rotor winding open or shorted', fix:['Rotor resistance or insulation is out of spec: replace the rotor (or alternator).','Record the readings for warranty.']},
    e_stator: {end:true, t:'Stator winding open, shorted or grounded', fix:['Record each winding’s resistance and insulation result.','Replace the stator (or alternator); check for overload or water as the cause.']},
    e_excitation: {end:true, t:'No field excitation from the controller / regulator', fix:['Windings, brushes and rotor test good but there’s no field voltage: the controller’s regulator section (or external AVR) has failed.','Replace the controller or AVR and set it up; run and record volts and Hz.']},
    e_atscoil: {end:true, t:'Transfer solenoid / coil failed', fix:['Replace the solenoid coil (and its rectifier or limit switch if fitted).','Run a full transfer and retransfer test.']},
    e_atslimit: {end:true, t:'Transfer limit switch or linkage stuck', fix:['Free, adjust or replace the limit switch / linkage.','Run a full transfer and retransfer test.']},
    e_atscontacts: {end:true, t:'Burned or pitted transfer switch contacts', fix:['Replace the contact kit or the transfer switch; check the load wasn’t over the switch rating.','IR-scan the lugs under load after the repair.']},
    e_tempsensor: {end:true, t:'Temperature sensor or switch failed', fix:['Replace the sensor / switch; check its wiring for chafing.','Run 30 minutes under load and confirm no alarm.']},
    e_lowoilcool: {end:true, t:'Overheating from low oil or wrong oil', fix:['Change to the oil grade in the manual and fill to full.','Run under load and recheck temperature.']},
    e_baffles: {end:true, t:'Cooling shrouds / baffles missing or damaged', fix:['Reinstall or replace the cooling shrouds and seal enclosure gaps.','Run under load and recheck temperature.']},
    e_poscable: {end:true, t:'High resistance on the positive side of the cranking circuit', fix:['Clean and tighten the battery positive terminal and the starter / contactor lugs; replace a corroded or undersized cable.','Re-run the drop test: 0.5 V or less while cranking.']},
    e_groundpath: {end:true, t:'Bad ground return path to the battery', fix:['Clean to bare metal and tighten the battery negative, the engine ground strap and the frame / controller ground; replace a corroded cable or strap.','Re-run the drop test: 0.3 V or less from battery negative to the engine block while cranking. A bad ground also upsets the RPM signal.']},
    e_starterrelay: {end:true, t:'Starter contactor / relay not passing power', fix:['12 V reaches the relay coil but not the starter: replace the starter contactor / relay.','Retest a crank and record cranking volts.']},
    e_crankwire: {end:true, t:'Open or chafed crank signal wire', fix:['Repair the wire from the controller to the starter relay (Generac wire 56 on most air-cooled units); protect it in loom.','Retest a crank.']},
    e_starter: {end:true, t:'Starter motor or starter solenoid failed', fix:['Full voltage and good drop tests at the starter but it won\u2019t spin (or draws very high current): replace the starter.','Record cranking amps and volts after the repair.']},
    e_enginedrag: {end:true, t:'Engine is hard to turn over (mechanical drag)', fix:['Check for oil overfill or fuel in the oil, hydrolock, or a seized engine. Turn it by hand with the plugs out.','Mechanical repair or engine replacement: call manufacturer support with the readings.']},
    e_rpmsignal: {end:true, t:'Speed (RPM) signal not reaching the controller', fix:['Engine cranks normally: check the speed signal wire from the ignition coil / sensor to the controller (Generac wire 18 on most air-cooled units) for chafing or a loose pin, and the controller ground.','Repair the wire or connector; replace the coil if its signal is missing with good wiring. Retest a start.']},
    e_govok: {end:true, t:'Engine and governor test good; problem is the load', fix:['A large motor start (A/C, well pump) is dragging it down: add a soft starter or load management.','Record the inrush amps on the report.']}
  });

  Object.assign(F, {
    crank: {title:'Won\u2019t crank, cranks slowly, or RPM sense loss while cranking', equip:'Model, serial, battery date', start:'c1', steps:{
      c1: {t:'What does the engine do when it tries to start?', d:'Set to MANUAL (or start from the controller) and watch and listen at the engine.', opts:[['Nothing, or just a click','c2'],['Turns over slowly','c2'],['Turns over at normal speed, then RPM alarm','c9'],['Starts, then loses RPM while running','rpm:s1']]},
      c2: {t:'Battery resting voltage and load test', d:'Charger off 10 minutes. Measure at the posts, then load test.', read:'Resting volts / load test', photo:'Battery label and date code', opts:[['Fails the load test or 3+ years old','e_battery'],['Was low, passes after a charge','battery:s2'],['Passes','c3']]},
      c3: {t:'Battery voltage while cranking', d:'Meter on the battery posts while it tries to crank.', read:'Volts at the posts while cranking', opts:[['Drops below about 9.6 V','c8'],['Stays above about 10 V','c4']]},
      c4: {t:'Voltage drop: positive side', d:'Meter + on the battery positive POST, \u2013 on the starter B+ stud. Crank and read.', read:'Volts drop, positive side', opts:[['More than 0.5 V','e_poscable'],['0.5 V or less','c5']]},
      c5: {t:'Voltage drop: ground return path', d:'Meter on the battery negative POST and on bare metal of the engine block. Crank and read. Then repeat from the battery negative to the controller ground.', read:'Volts drop, battery \u2013 to block / to controller ground', opts:[['More than 0.3 V','e_groundpath'],['0.3 V or less','c6']]},
      c6: {t:'Crank signal at the starter relay', d:'Back-probe the starter contactor / relay coil wire (Generac wire 56) while it tries to crank.', read:'Volts at the relay coil while cranking', opts:[['About 12 V, relay clicks, starter gets nothing','e_starterrelay'],['About 12 V and 12 V reaches the starter','c8'],['No voltage at the relay','c7']]},
      c7: {t:'Crank output at the controller', d:'Back-probe the crank output at the controller connector while it tries to crank.', read:'Volts at the controller pin', opts:[['12 V at the controller, none at the relay','e_crankwire'],['No output at the controller','solsig:q3']]},
      c8: {t:'Starter current and engine drag', d:'Clamp the starter cable while cranking. Then, plugs out, try turning the engine by hand.', read:'Starter amps', opts:[['Very high amps and the engine is hard to turn','e_enginedrag'],['High amps, engine turns freely','e_starter'],['Normal amps, battery still drops','e_battery']]},
      c9: {t:'Speed signal path', d:'Cranks at normal speed but the controller sees no RPM. Check the speed-signal wire from the ignition coil / sensor to the controller (Generac wire 18) and its connector, and recheck the ground drop test.', photo:'Signal wire and connector', opts:[['Loose, chafed or corroded','e_rpmsignal'],['Ground drop over 0.3 V','e_groundpath'],['Wiring and grounds good','spark:k2']]}
    }},
    hardstart: {title:'Cranks with fuel and spark but won’t start (deeper)', equip:'Model, serial, run hours, fuel', start:'h1', steps:{
      h1: {t:'Watch the choke / throttle during crank', d:'Cover off, watch the choke plate or throttle while it cranks. On units with a stepper motor, it should drive to the start position as cranking begins.', photo:'Choke / throttle during crank', opts:[['Doesn’t move, sticks or is the wrong way','e_choke'],['Moves normally','h2']]},
      h2: {t:'Is gas reaching the mixer?', d:'With the solenoid energized, check for gas at the regulator outlet or mixer: outlet pressure on the regulator test port while cranking, or a short sniff of the throat on LP. Look for a second solenoid on the regulator.', read:'Regulator outlet pressure while cranking (in. w.c.)', opts:[['No gas past the regulator','e_regulator'],['Gas reaches the mixer','h3']]},
      h3: {t:'Pull and read the spark plugs', d:'Wet with fuel means it’s getting gas but not firing; dry means no fuel; black or worn means replace.', photo:'Spark plugs', opts:[['Wet, black, cracked or worn','e_plugs'],['Look normal','h4']]},
      h4: {t:'Kickback, backfire or popping?', d:'While cranking, does it kick back, pop or backfire through the intake?', opts:[['Yes','e_flywheelkey'],['No','h5']]},
      h5: {t:'Check valve lash', d:'Engine cold, rockers off. Set each cylinder to TDC compression and measure intake and exhaust lash with a feeler gauge.', read:'Lash readings (in. or mm)', photo:'Feeler gauge on the valves', opts:[['Out of spec (tight is common)','e_valvelash'],['In spec','h6']]},
      h6: {t:'Compression test', d:'Plugs out, throttle open, crank until the gauge stops rising. Compare cylinders and to the manual.', read:'Compression psi, cylinder 1 / 2', opts:[['Low or more than 10% apart','e_compression'],['Good and even','e_escalate']]}
    }},
    roughdeep: {title:'Runs rough or surges with fuel and load OK (deeper)', equip:'Model, serial, run hours', start:'r1', steps:{
      r1: {t:'Is one cylinder dead?', d:'Run under load. IR-thermometer each exhaust port / header, or pull one plug wire at a time with an insulated tool.', read:'Exhaust temps cylinder 1 / 2', opts:[['One cylinder much cooler / no change when pulled','r2'],['Both firing','r3']]},
      r2: {t:'Spark and plug on the weak cylinder', d:'Spark-test that cylinder and look at its plug.', photo:'Plug from the weak cylinder', opts:[['Weak or no spark','spark:k2'],['Fouled or worn plug','e_plugs'],['Spark and plug good','hardstart:h5']]},
      r3: {t:'Watch the governor / stepper', d:'Apply and remove a large load. The throttle should move smoothly and settle; Hz should recover within a few seconds.', read:'Hz no-load / loaded', opts:[['Hunts, sticks or jerks','e_stepper'],['Smooth and recovers','r4']]},
      r4: {t:'Motor-start test', d:'Start the largest motor load (A/C, well pump) while watching volts and Hz.', read:'Lowest volts / Hz on the start', opts:[['Dips hard and stalls on the motor start','e_govok'],['Handles it; problem doesn’t show','e_escalate']]}
    }},
    spark: {title:'No spark (deeper)', equip:'Model, serial', start:'k1', steps:{
      k1: {t:'Disconnect the shutdown (kill) wire', d:'Controller OFF. Unplug the ignition shutdown lead at the coil(s) (Generac wire 18 on most air-cooled units), then crank and spark-test again.', warn:'With the kill wire off the engine can’t be shut down from the controller: be ready to close the fuel valve.', photo:'Kill wire unplugged', opts:[['Spark comes back','e_killwire'],['Still no spark','k2']]},
      k2: {t:'Coil air gap and resistance', d:'Check the coil to flywheel gap with a feeler gauge, and the coil secondary resistance against the manual.', read:'Air gap / coil ohms', opts:[['Gap wrong: set it and retest','k3'],['Coil out of spec','e_coil'],['Both in spec','k3']]},
      k3: {t:'Flywheel and magnets', d:'Look for a sheared key (flywheel turned on the shaft) and damaged magnets.', photo:'Flywheel key', opts:[['Key sheared or flywheel moved','e_flywheelkey'],['Good: spark after the gap fix','e_plugs'],['Good, still no spark','e_coil']]}
    }},
    solsig: {title:'No 12 V at the fuel solenoid (deeper)', equip:'Model, serial', start:'q1', steps:{
      q1: {t:'Voltage at the controller output', d:'Back-probe the fuel / run output at the controller connector while it cranks (Generac wire 14).', read:'Volts at the controller pin while cranking', opts:[['Battery voltage at the controller','q2'],['No voltage at the controller','q3']]},
      q2: {t:'Wire between controller and solenoid', d:'Power off. Continuity of the solenoid wire end to end, and the solenoid ground.', read:'Ohms end to end', opts:[['Open or chafed','e_solwire'],['Good: retest the solenoid','e_solenoid']]},
      q3: {t:'Controller power and ground', d:'Measure battery voltage at the controller’s power and ground pins while cranking.', read:'Volts at controller supply', opts:[['Low or missing','e_wire'],['Good supply, still no output','e_controllerout']]}
    }},
    alt: {title:'Wrong voltage with no load (alternator)', equip:'Model, serial', start:'a1', steps:{
      a1: {t:'Brushes and slip rings', d:'Power off and battery disconnected. Pull the brush holder; check brush length and the slip ring surface.', photo:'Brushes and slip rings', opts:[['Worn, stuck or burned','e_brushes'],['Good','a2']]},
      a2: {t:'Rotor resistance', d:'Measure across the slip rings and from each ring to the rotor shaft (insulation).', read:'Rotor ohms / to shaft', opts:[['Open, shorted or grounded (vs manual)','e_rotor'],['In spec','a3']]},
      a3: {t:'Stator windings', d:'Unplug the stator leads. Measure each power and excitation winding and megger each to ground.', read:'Winding ohms / megger', opts:[['A winding open, shorted or grounded','e_stator'],['All in spec','a4']]},
      a4: {t:'Field (excitation) voltage', d:'Brushes back in. Run the unit and measure DC at the brushes.', read:'DC volts at the brushes', opts:[['No or very low field voltage','e_excitation'],['Field voltage present, output still wrong','e_escalate']]}
    }},
    atsdeep: {title:'Transfer switch won’t move or pass power (deeper)', equip:'Transfer switch model', start:'t1', steps:{
      t1: {t:'Voltage at the transfer coil', d:'Command a transfer. Measure at the solenoid / coil terminals (through the limit switch).', warn:'Utility and generator voltage are both inside the switch.', read:'Volts at the coil when commanded', opts:[['No voltage at the coil','t2'],['Voltage, but it doesn’t pull in','t3'],['Pulls in, no voltage on the load side','e_atscontacts']]},
      t2: {t:'Limit switch and relay', d:'Check the limit switch position and continuity, and the transfer relay output feeding the coil.', opts:[['Limit switch stuck or open','e_atslimit'],['No relay output','e_signal']]},
      t3: {t:'Coil resistance', d:'Power off. Measure the coil (and its rectifier if fitted).', read:'Coil ohms', opts:[['Open or shorted','e_atscoil'],['Good: linkage binding','e_atslimit']]}
    }},
    tempdeep: {title:'High temperature with clear airflow (deeper)', equip:'Model, run hours', start:'p1', steps:{
      p1: {t:'Oil level and grade', d:'Check the oil level and that the grade matches the manual for the season.', opts:[['Low or wrong oil','e_lowoilcool'],['Correct','p2']]},
      p2: {t:'Cooling shrouds and fan', d:'Look for missing or cracked shrouds, a damaged cooling fan and gaps in the enclosure.', photo:'Shrouds and fan', opts:[['Missing, cracked or damaged','e_baffles'],['All in place','p3']]},
      p3: {t:'Compare actual temperature to the alarm', d:'Run under load. IR-thermometer the head near the sensor and compare with the controller reading or alarm point.', read:'IR temp / controller temp', opts:[['Engine is cool but it alarms','e_tempsensor'],['Engine really is hot','e_escalate']]}
    }}
  });

  // point the old stopping places at the deeper tests
  function repoint(flow, step, label, target){ var s = F[flow] && F[flow].steps[step]; if(!s) return; s.opts.forEach(function(o){ if(o[0] === label) o[1] = target; }); }
  repoint('overcrank', 's5', 'Fuel and spark are good', 'hardstart:h1');
  repoint('overcrank', 's4', 'Below about 10 V or slow cranking', 'crank:c2');
  repoint('rpm', 's1', 'Weak battery or loose terminals', 'crank:c2');
  repoint('nostart', 's1b', 'Battery dead', 'crank:c2');
  repoint('overcrank', 's5', 'No spark', 'spark:k1');
  repoint('overcrank', 's5', 'No 12 V at the solenoid', 'solsig:q1');
  repoint('rpm', 's4', 'All look good', 'roughdeep:r1');
  repoint('temp', 's2', 'Normal', 'tempdeep:p1');
  repoint('volts', 's3', 'Both good', 'alt:a1');
  repoint('transfer', 's3', 'Signal, but the switch doesn’t move', 'atsdeep:t1');
  repoint('transfer', 's4', 'No voltage at load lugs', 'atsdeep:t1');
  repoint('retransfer', 's3', 'Stuck on generator', 'atsdeep:t1');
  // the last resort now says what's been ruled out
  E.e_escalate = {end:true, t:'Everything on the test list checks out', fix:['Every reading so far is on this report: send it with the alarm log and run hours.','Call manufacturer tech support with the report open, or schedule a return with the parts they name.']};
})(window.EA_FLOWS);
