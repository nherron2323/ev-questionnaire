/* Deeper HVAC tests: the places that used to end with "refer to the HVAC tech" or "likely board fault" now keep
   testing until they name one part or one connection. Refrigerant work still goes to an EPA 608 tech, but with the
   exact finding and readings on the report. An option target of 'flow:step' jumps into another flow.
   Load after flows-hvac.js. */
(function(F){
  var E = F._ends;
  Object.assign(E, {
    e_compground: {end:true, t:'Compressor winding grounded', fix:['Megger reading is low at the compressor terminals with the leads off: the compressor is grounded.','Replacement is refrigerant work: EPA 608 tech. Put the readings and photos on the report.']},
    e_linefault: {end:true, t:'Insulation fault in the line to the unit', fix:['The compressor tests good; the fault is in the whip or feeder. Megger each section to find it.','Replace the damaged section and retest.']},
    e_compwinding: {end:true, t:'Compressor winding open or shorted', fix:['Record C–S, C–R and S–R readings. An open or unequal winding means the compressor has failed.','Compressor replacement: EPA 608 tech, with these readings.']},
    e_thermalopen: {end:true, t:'Compressor internal overload open (hot)', fix:['Windings read open but the shell is hot: let it cool (can take an hour or more) and retest before condemning it.','Then find why it overheated: airflow, charge, capacitor, voltage.']},
    e_lockedrotor: {end:true, t:'Compressor locked rotor', fix:['Draws about LRA and doesn’t start with a good capacitor and voltage: try a hard-start kit once.','If it still locks, the compressor has failed: EPA 608 tech.']},
    e_lowcharge: {end:true, t:'Low refrigerant charge suspected', fix:['Readings point to low charge (see the line temperatures and frost location on this report).','Leak search and charging are EPA 608 work: send the report to the HVAC tech.']},
    e_dirtycoil: {end:true, t:'Dirty or blocked coil', fix:['Clean the coil (indoor with a no-rinse cleaner, outdoor with water from the inside out).','Rerun and record supply/return temperatures.']},
    e_lowairflow: {end:true, t:'Low indoor airflow', fix:['Check filter, blower wheel and fan speed setting; raise the fan speed if it was set low.','Rerun the temperature split.']},
    e_eev: {end:true, t:'Expansion valve (EEV) not controlling', fix:['Check the EEV coil plug and resistance against the manual (coils are often replaceable without opening the system).','If the coil is good, the valve body is stuck: EPA 608 tech.']},
    e_leak: {end:true, t:'Refrigerant leak found', fix:['Mark and photograph the leak location.','Leak repair, pressure test, vacuum and charge are EPA 608 work: send the report to the HVAC tech.']},
    e_pressensor: {end:true, t:'Pressure sensor or switch fault', fix:['Replace the pressure sensor / switch or repair its wiring (sensors on Schrader fittings can often be changed without recovering).','Clear the code and run 15 minutes.']},
    e_valvestuck: {end:true, t:'Reversing valve stuck', fix:['Coil and board are good but the valve doesn’t shift: tap test with the coil energized, then refer replacement (EPA 608).']},
    e_indoorboard: {end:true, t:'Indoor board not communicating', fix:['The outdoor unit is sending on S2–S3 but the indoor board doesn’t answer: replace the indoor control board.','Move any address or capacity settings to the new board.']},
    e_outdoorboard: {end:true, t:'Outdoor board not communicating', fix:['No signal from the outdoor unit with the indoor disconnected: replace the outdoor control board (check its fuse first).']},
    e_boardfuse: {end:true, t:'Blown fuse on the control board', fix:['Replace the board fuse with the same rating.','Find what blew it (shorted fan motor, louver motor or interconnect) before you power it up again.']},
    e_startparts: {end:true, t:'Starts now: weak start components', fix:['Recheck the capacitor under load (\u00b5F with a clamp-on method or swap a known-good cap) and look at the contactor contacts for pitting.','Add a hard-start kit if voltage dips on start; record start amps.']},
    e_codelookup: {end:true, t:'Follow the code-specific test', fix:['Use the error code lookup at the top of this page: it opens the test for that code.']}
  });

  Object.assign(F, {
    comp: {title:'Compressor won’t start (deeper)', equip:'Make, model, compressor RLA / LRA', start:'c1', steps:{
      c1: {t:'Amp draw on start', d:'Clamp the common lead and call for cooling.', read:'Amps on start / running', opts:[['Near LRA and it hums, doesn’t run','e_lockedrotor'],['Zero amps','c2'],['Starts and runs now','e_startparts']]},
      c2: {t:'Compressor windings', d:'Power off, discharge the capacitor. Leads off. Measure C–S, C–R and S–R (S–R should equal C–S + C–R).', read:'C–S / C–R / S–R ohms', photo:'Compressor terminals', opts:[['Open, but the shell is hot','e_thermalopen'],['Open or shorted, shell cool','e_compwinding'],['Windings good','c3']]},
      c3: {t:'Megger the compressor', d:'Leads off, megger each terminal to the copper line.', read:'Lowest megger (MΩ)', opts:[['Low','e_compground'],['Good','e_lockedrotor']]}
    }},
    perf: {title:'Poor heating/cooling or icing with clean filters (deeper)', equip:'Make, model, mode', start:'f1', steps:{
      f1: {t:'Temperature split across the indoor coil', d:'Run 15 minutes. Measure return air and supply air at the indoor unit.', read:'Return °F / supply °F', opts:[['Small split (under ~15 °F cool / ~20 °F heat)','f2'],['Normal split, room still off','e_lowairflow']]},
      f2: {t:'Indoor coil and blower', d:'Look at the coil face and blower wheel with a flashlight.', photo:'Indoor coil and wheel', opts:[['Dirty coil or wheel','e_dirtycoil'],['Fan slow or not changing speed','ifan:s1'],['Clean and fan normal','f3']]},
      f3: {t:'Outdoor coil and fan', d:'Outdoor coil clean, fan running at speed, nothing recirculating air?', photo:'Outdoor coil', opts:[['Dirty or blocked','e_dirtycoil'],['Fan not running right','ofan:s1'],['Good','f4']]},
      f4: {t:'Where does frost form / line temperatures', d:'Feel or IR the suction and liquid lines at the outdoor unit. Note where frost starts.', read:'Suction / liquid line °F, frost location', photo:'Line set at the outdoor unit', opts:[['Frost at the outdoor valve or warm suction line','e_lowcharge'],['Frost only on the first part of the indoor coil','f5'],['Lines look normal','e_codelookup']]},
      f5: {t:'Expansion valve (EEV) coil', d:'Power off. Unplug the EEV coil and measure each winding; listen for the valve clicking at power-up.', read:'EEV coil ohms', opts:[['Coil open or no click','e_eev'],['Coil good','e_lowcharge']]}
    }},
    pressdeep: {title:'Pressure fault returns with no leak found (deeper)', equip:'Make, model, error code', start:'d1', steps:{
      d1: {t:'Sensor or switch wiring', d:'Find the pressure sensor / switch for the code. Check its plug and wire to the board.', photo:'Pressure sensor and plug', opts:[['Damaged or loose','e_pressensor'],['Good','d2']]},
      d2: {t:'Sensor output', d:'Measure the sensor output (or switch continuity) against the manual’s chart for the current pressure.', read:'Volts or ohms / gauge pressure', opts:[['Doesn’t match the chart','e_pressensor'],['Matches','d3']]},
      d3: {t:'Discharge temperature and EEV', d:'Check the discharge temperature sensor and EEV coil (high discharge temps can trip pressure codes).', read:'Discharge °F / EEV ohms', opts:[['Discharge sensor bad','sensor:s3'],['EEV coil bad','e_eev'],['Both good','e_lowcharge']]}
    }},
    commsdeep: {title:'Wiring good but still no communication (deeper)', equip:'Make, model, error code', start:'m1', steps:{
      m1: {t:'Indoor board fuse and LEDs', d:'Power off and discharge. Check the fuse on the indoor board and whether the board LED lights at power-up.', photo:'Indoor board fuse and LED', opts:[['Fuse blown','e_boardfuse'],['Fuse good, LED dead with 240 V on S1–S2','e_indoorboard'],['Fuse good, LED on','m2']]},
      m2: {t:'Which side is talking?', d:'Disconnect S3 at the indoor unit. Measure S2–S3 at the outdoor terminal block. A signal that moves around means the outdoor board is sending (check the brand’s service manual for the exact signal).', read:'S2–S3 DC at outdoor, indoor S3 off', opts:[['Moving signal: outdoor is sending','e_indoorboard'],['Steady or zero','m3']]},
      m3: {t:'Outdoor board fuse', d:'Power off and discharge. Check the fuse(s) on the outdoor board.', photo:'Outdoor board fuse', opts:[['Fuse blown','e_boardfuse'],['Fuse good','e_outdoorboard']]}
    }},
    leaveproblem: {title:'Problem on the final run test', equip:'Make, model', start:'x1', steps:{
      x1: {t:'What’s wrong on the run test?', opts:[['Error code showing','e_codelookup'],['Indoor and outdoor won’t talk','comms:s2'],['Doesn’t run at all','power:s1'],['Runs but weak, or ices','perf:f1'],['Breaker trips','gfci:s1'],['Water from the head','water:s1']]}
    }}
  });

  function repoint(flow, step, label, target){ var s = F[flow] && F[flow].steps[step]; if(!s) return; s.opts.forEach(function(o){ if(o[0] === label) o[1] = target; }); }
  repoint('nostart', 's4', 'In tolerance', 'comp:c1');
  repoint('normal', 's3', 'Ice or poor output with clean filters', 'perf:f1');
  repoint('water', 's1', 'Coil icing', 'perf:f1');
  repoint('leave', 'l3', 'Problem', 'leaveproblem:x1');
  repoint('press', 's3', 'Oil stain or suspected leak', 'e_leak');
  repoint('press', 's4', 'Code returns', 'pressdeep:d1');
  repoint('valve4', 's2', 'Coil good', 'e_valvestuck');
  repoint('comms', 's3', 'Both look normal', 'commsdeep:m1');
  repoint('comms', 's4', 'Cable is good', 'commsdeep:m1');
  repoint('comms', 's1', 'Other code', 'e_codelookup');
  repoint('power', 's4', 'About 240 V', 'commsdeep:m1');
  repoint('gfci', 's2', 'Low reading', 'gfcideep:g1');
  F.gfcideep = {title:'Low megger reading: compressor or line? (deeper)', equip:'Make, model', start:'g1', steps:{
    g1: {t:'Split the test', d:'Lift the leads at the compressor terminals. Megger the compressor terminals to copper, then the line from the disconnect to the unit.', read:'Compressor MΩ / line MΩ', opts:[['Compressor reads low','e_compground'],['Line reads low','e_linefault']]}
  }};
})(window.EA_FLOWS);
/* Test / service modes that show a code but aren't faults (e.g. Tosot Fo, P0–P3). */
(function(F){
  F._ends.e_modeexit = {end:true, t:'Service or test mode: exited', fix:['The unit was in a service mode (pump-down / refrigerant recovery or a compressor test frequency), not a fault. It\u2019s back in normal operation.','Ask whoever was last on the unit; note it on the report. Run a normal cycle before you leave.']};
  F.hvmode = {title:'Service or test mode code (not a fault)', equip:'Model, remote', start:'m1', steps:{
    m1: {t:'Leave the mode', d:'Turn the unit off with the remote, then power-cycle at the disconnect for a minute. Pump-down / recovery and test-frequency modes end on a power cycle (or by repeating the button sequence that started them: see the manual).', opts:[['Normal operation, code gone','e_modeexit'],['Code stays after a power cycle','m2']]},
    m2: {t:'Remote and board', d:'Swap the remote batteries / try another remote, and check the indoor board\u2019s display connector. A mode code that won\u2019t clear points to the board.', opts:[['Cleared with another remote','e_modeexit'],['Still showing','e_boardreplace']]}
  }};
})(window.EA_FLOWS);
