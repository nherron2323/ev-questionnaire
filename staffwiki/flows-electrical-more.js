/* Deeper electrical tests: where the first pass used to stop at "fault hidden in the wall", "appliance", "shared
   neutral", "AFCI" or "no fault found", these keep going to the exact box, cable, appliance or circuit.
   An option target of 'flow:step' jumps into another flow. Load after flows-electrical.js. */
(function(F){
  var E = F._ends;
  Object.assign(E, {
    e_missedbox: {end:true, t:'Hidden or buried junction box', fix:['Open the box you traced (behind a fixture, in the attic, basement ceiling or behind drywall) and repair the splice.','Make it accessible (cover plate), then retest every outlet on the circuit.']},
    e_cablespot: {end:true, t:'Cable damage located', fix:['Open the wall at the marked spot, replace the damaged section with a junction box made accessible, or rerun the segment between boxes.','Megger the whole circuit after the repair.']},
    e_applianceid: {end:true, t:'Faulty appliance identified', fix:['Tag the appliance and tell the customer; don’t leave it plugged into the circuit.','Record its leakage or megger reading on the report.']},
    e_cordplug: {end:true, t:'Damaged cord, plug or power strip', fix:['Remove the cord / strip from service and show the customer.','Retest the circuit with it removed.']},
    e_neutralfound: {end:true, t:'Shared neutral found between circuits', fix:['Give each circuit its own neutral, or make it a proper MWBC (2-pole or handle-tied, on opposite legs).','On AFCI/GFCI breakers, each circuit’s neutral must land on its own breaker.']},
    e_neutralground: {end:true, t:'Neutral touching ground at a specific box', fix:['Separate and re-terminate the neutral and ground at the box you found (often a device side-screw touching the box).','Megger neutral to ground after the repair.']},
    e_afcibreaker: {end:true, t:'Failed AFCI breaker', fix:['Replace with the same brand and type; retest with the customer’s loads.']},
    e_afciload: {end:true, t:'Load causing AFCI trips', fix:['Identify the appliance (motor, vacuum, treadmill, old dimmer) and check the breaker maker’s compatibility notes.','Replace the device or move the load; record which load trips it.']},
    e_logger: {end:true, t:'Intermittent: logger set and return scheduled', fix:['Leave a power quality logger or a recording meter on the circuit / service for a few days.','Schedule the return with the customer; ask them to note the time when it happens.']}
  });

  Object.assign(F, {
    locate: {title:'Find a fault in the wall run (deeper)', equip:'Circuit and rooms', start:'l1', steps:{
      l1: {t:'Map every outlet on the circuit', d:'Breaker off. Walk the house and mark every outlet, switch and light that goes dead, including ones in other rooms, the basement, garage and outside.', photo:'Panel label / circuit map', opts:[['Found an outlet or box I hadn’t opened','l2'],['All boxes opened and checked','l3']]},
      l2: {t:'Open the missed box', d:'Verify dead, then open it. Look for backstabs, wire nuts and burned splices.', photo:'Inside the box', opts:[['Bad connection found','e_conn'],['Box is fine','l3']]},
      l3: {t:'Tone or trace the cable', d:'Put a circuit tracer or toner on the dead section and follow it. Look for a box behind a fixture, in the attic, in a basement ceiling or covered by drywall.', photo:'Where the trace leads', opts:[['Found a hidden or buried box','e_missedbox'],['Trace stops in the middle of a wall','l4']]},
      l4: {t:'Split and test the cable', d:'Disconnect the run at both ends. Megger and continuity-test each conductor. Where the trace stops, look for a nail, screw or crushed spot (a recent picture, shelf or trim job is a clue).', read:'Megger / continuity results', photo:'The spot', opts:[['Damage at the spot','e_cablespot'],['Can’t reach it: run is bad end to end','e_hidden']]}
    }},
    appl: {title:'Which appliance or cord is it? (deeper)', equip:'Circuit and what’s plugged in', start:'a1', steps:{
      a1: {t:'Check cords, plugs and power strips', d:'Look at every cord, plug and strip on the circuit for heat, damage or a bent ground pin.', photo:'Cords and strips', opts:[['Damaged cord, plug or strip','e_cordplug'],['All look good','a2']]},
      a2: {t:'Leakage on each appliance', d:'Plug in one appliance at a time and clamp hot and neutral together (leakage clamp) while it runs.', read:'mA per appliance', opts:[['One reads several mA or trips it','e_applianceid'],['All under 1 mA','a3']]},
      a3: {t:'Megger the suspect appliance', d:'Unplugged: 500 V megger from the plug’s hot and neutral (tied) to the ground pin or metal case.', read:'MΩ', opts:[['Low reading','e_applianceid'],['Good: none of them','e_logger']]}
    }},
    neutral: {title:'Find the shared or grounded neutral (deeper)', equip:'Circuits involved', start:'n1', steps:{
      n1: {t:'Clamp the neutral with the circuit off', d:'Turn this breaker off. Clamp the circuit’s neutral at the panel bar while other circuits run.', read:'Amps on the neutral with its breaker off', opts:[['Current flows: another circuit uses this neutral','n2'],['Zero','n3']]},
      n2: {t:'Find the other circuit', d:'Turn other breakers off one at a time until the neutral current stops.', read:'Breaker # that shares it', opts:[['Found it','e_neutralfound']]},
      n3: {t:'Neutral to ground, box by box', d:'Breaker off. Lift the neutral at the bar and megger neutral to ground. Then open boxes in order, disconnecting the neutral at each, until the reading clears.', read:'Megger N–G as you go', photo:'The box where it cleared', opts:[['Cleared at a box','e_neutralground'],['Never clears: it’s in the cable','locate:l3']]}
    }},
    afci: {title:'AFCI trips with no damage found (deeper)', equip:'Breaker brand and type', start:'f1', steps:{
      f1: {t:'Read the breaker’s trip code', d:'Square D, Eaton, Siemens and others store the last trip cause (LED code or push-to-test sequence). Look up the code in the breaker’s instructions.', read:'Trip code', photo:'Breaker label and code', opts:[['Arc fault','f2'],['Ground fault','neutral:n1'],['Overload / other','trips:s4']]},
      f2: {t:'Run with no loads', d:'Unplug everything and leave the switches off for a day, or reset and run the lights only.', opts:[['Still trips with nothing on','f3'],['Only trips with a certain load on','e_afciload']]},
      f3: {t:'Swap the breaker', d:'Swap in a known-good breaker of the same type (or move the circuit to a tested spare).', opts:[['Stops tripping','e_afcibreaker'],['Still trips','locate:l1']]}
    }}
  });

  function repoint(flow, step, label, target){ var s = F[flow] && F[flow].steps[step]; if(!s) return; s.opts.forEach(function(o){ if(o[0] === label) o[1] = target; }); }
  repoint('dead', 's4b', '120 V at the breaker', 'locate:l1');
  repoint('trips', 's2b', 'Trips with one appliance', 'appl:a1');
  repoint('trips', 's6', 'Shared or borrowed neutral', 'neutral:n1');
  repoint('trips', 's6', 'Neutral touching ground', 'neutral:n3');
  repoint('trips', 's6', 'One appliance leaks', 'appl:a2');
  repoint('trips', 's7', 'Nothing found', 'afci:f1');
  repoint('gfci', 's4', 'Neutral problem', 'neutral:n1');
  repoint('gfci', 's4', 'An appliance leaks', 'appl:a2');
  repoint('trips', 's3b', 'Damaged cable', 'locate:l3');
  E.e_monitor = {end:true, t:'No fault found today', fix:['Leave a logger or recording meter if it’s intermittent, and schedule a return.','Ask the customer to note the time, what was running, and the weather when it happens.']};
})(window.EA_FLOWS);
