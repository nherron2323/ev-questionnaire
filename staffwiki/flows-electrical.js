/* Step-by-step tests for Electrical troubleshooting.
   Step: {t: title, d: what to do, photo: photo to ask for, read: reading to log, q: question, opts: [[answer, next step or result id]]}
   Result: {end: true, t: finding, fix: [what to do], next: another test to continue with} */
window.EA_FLOWS = {
  _ends: {
    e_conn: {end:true, t:'Loose or burned connection', fix:['Cut back to clean copper and remake the splice with new connectors, or move the wires to screw terminals.','Replace any heat-damaged device.','Check the other boxes on the run for the same problem.']},
    e_cable: {end:true, t:'Damaged cable in the run', fix:['Replace the damaged section box to box. No buried splices.','A modified circuit needs AFCI protection (210.12(D)).']},
    e_breaker: {end:true, t:'Failed breaker', fix:['Replace with a breaker listed for that panel.','Inspect and photograph the bus stab. A damaged stab means a panel repair or replacement.']},
    e_appliance: {end:true, t:'Fault in an appliance or cord', fix:['Show the customer which appliance trips the circuit and recommend repair or replacement.','Test the circuit again with that appliance unplugged.']},
    e_shared: {end:true, t:'Shared or crossed neutral', fix:['Separate the neutrals so each circuit has its own, or convert to a proper multiwire branch circuit with a 2-pole (handle-tied) breaker.','Find and fix any neutral touching ground.']},
    e_monitor: {end:true, t:'No fault found today', fix:['Ask the customer to note the time and what was running when it happens.','Offer a return visit with a power quality logger.']},
    e_overload: {end:true, t:'Circuit overloaded', fix:['Move loads to other circuits, or quote a new dedicated circuit.','Never upsize the breaker on the existing wire.']}
  },

  dead: {title:'Dead outlet or circuit', equip:'Room and outlets affected', start:'s1', steps:{
    s1: {t:'Check the panel', d:'Open the panel door. Look for a breaker in the middle (tripped) position and for trip indicators on AFCI/GFCI breakers.', photo:'Panel with the door open', q:'What did you find?', opts:[['Tripped breaker','s1b'],['All breakers on','s2']]},
    s1b: {t:'Reset the breaker', d:'Turn it fully OFF, then ON. Check the dead outlets.', read:'Breaker size and circuit label', opts:[['Holds, circuit works','e_reset'],['Trips again','e_gotrips']]},
    s2: {t:'Reset every GFCI', d:'Find the GFCIs in bathrooms, kitchen, garage, basement and outdoors. Press TEST, then RESET on each one.', photo:'The GFCI that was tripped (if any)', opts:[['Found a tripped GFCI, power is back','e_gfci'],['Nothing tripped, still dead','s3'],['GFCI won’t reset','e_gogfci']]},
    s3: {t:'Measure at the dead outlet', d:'Measure hot to neutral, hot to ground and neutral to ground.', read:'H–N / H–G / N–G (volts)', photo:'Meter reading at the outlet', opts:[['0 V hot to neutral and hot to ground','s4'],['About 120 V hot to ground, low or 0 V hot to neutral','s5'],['About 120 V everywhere, but it still doesn’t work','e_device']]},
    s4: {t:'Find the break in the hot', d:'Find the last outlet that works and the first one that doesn’t. Turn the breaker off, verify dead, and open both boxes.', warn:'Live-dead-live before you touch anything.', photo:'Inside the box where you found the problem', opts:[['Loose or burned backstab or splice','e_conn'],['Damaged cable','e_cable'],['Nothing in either box','s4b']]},
    s4b: {t:'Check the breaker output', d:'With the panel cover off and PPE on, measure from that breaker’s terminal to neutral.', read:'Volts at the breaker terminal', opts:[['0 V from an ON breaker','e_breaker'],['120 V at the breaker','e_hidden']]},
    s5: {t:'Find the open neutral', d:'Breaker off and verify dead. Check the neutral splices in the last working box and first dead box, then the circuit’s neutral at the panel bar.', photo:'The open or loose neutral', opts:[['Loose neutral in a box','e_conn'],['Loose neutral at the panel bar','e_conn'],['Several circuits or the whole house are affected','e_goflicker']]}
  }},

  flicker: {title:'Lights flicker or voltage swings', equip:'What flickers and when', start:'s1', steps:{
    s1: {t:'How much is affected?', d:'Ask the customer, then watch it yourself if you can.', q:'Affected', opts:[['One light fixture','s2'],['One circuit','s3'],['The whole house, worse when big loads start','s4']]},
    s2: {t:'Check the lamp and dimmer', d:'Try a known-good lamp. If it’s an LED on a dimmer, check that the dimmer is rated for LED loads.', photo:'Fixture and dimmer', opts:[['Lamp or dimmer compatibility problem','e_dimmer'],['Still flickers with a good lamp and switch','s3']]},
    s3: {t:'Scan for a loose connection', d:'Run the circuit under load and IR-scan the breaker and boxes. Then turn it off, verify dead and check the splices.', photo:'IR image or the connection you found', opts:[['Loose connection in a box','e_conn'],['Breaker hot or loose on the bus','e_breaker'],['Nothing found','e_monitor']]},
    s4: {t:'Measure both legs at the main under load', d:'Measure L1–N and L2–N at the main lugs. Turn on a large 120 V load (space heater or hair dryer) and measure again.', warn:'Main lugs are always live. Arc-rated PPE.', read:'L1–N / L2–N, no load then loaded', photo:'Meter at the main lugs', opts:[['Both legs steady, 114–126 V','e_monitor'],['One leg goes up while the other goes down','s5'],['Both legs low together','e_utility']]},
    s5: {t:'Check the service neutral', d:'Check the neutral at the main lug and the meter base where you can (don’t break a utility seal). Look for heat, corrosion or a loose lug.', photo:'Neutral lug and meter base', opts:[['Loose or corroded neutral on our side','e_neutral'],['Our side is good','e_neutral_util']]}
  }},

  trips: {title:'Breaker keeps tripping', equip:'Breaker (size, type) and circuit', start:'s1', steps:{
    s1: {t:'When does it trip?', d:'Ask the customer and reset it yourself.', photo:'The breaker and its label', opts:[['Instantly when reset','s2'],['After running a while','s4'],['Randomly, or it’s an AFCI/GFCI breaker','s5']]},
    s2: {t:'Unplug and isolate', d:'Unplug everything and turn off every switch on the circuit. Reset the breaker.', opts:[['Still trips instantly','s3'],['Holds','s2b']]},
    s2b: {t:'Add loads back one at a time', d:'Plug in and switch on one thing at a time.', opts:[['Trips with one appliance','e_appliance'],['Holds with everything back on','e_monitor']]},
    s3: {t:'Insulation test the circuit', d:'Breaker off, verify dead, lift the hot at the breaker and the neutral at the bar. 500 V test hot–neutral, hot–ground and neutral–ground.', read:'Lowest reading (MΩ)', photo:'Megger reading', opts:[['Short or very low reading','s3b'],['Good readings (megohms)','e_breaker']]},
    s3b: {t:'Find the short', d:'Split the run at a box near the middle and test each half. Look for nails, screws, crushed cable and pinched wires.', photo:'The damage you found', opts:[['Pinched wire or failed device in a box','e_conn'],['Damaged cable','e_cable']]},
    s4: {t:'Clamp the load', d:'Clamp the circuit with the customer’s normal loads running.', read:'Amps', opts:[['Over 80% of the breaker rating','e_overload'],['Well under the rating','s4b']]},
    s4b: {t:'Check the breaker for heat', d:'IR-scan the breaker and its bus connection under load.', photo:'IR image of the breaker', opts:[['Breaker or terminal hot','e_breaker'],['Normal','e_monitor']]},
    s5: {t:'Read the trip indicator', d:'Many AFCI/GFCI breakers show the last trip type. Check the label or manual for the code.', photo:'Trip indicator', opts:[['Ground fault','s6'],['Arc fault','s7'],['No indicator','s6']]},
    s6: {t:'Check the neutral', d:'Clamp hot and neutral together under load. It should read zero. Look for a neutral shared with another circuit or touching ground.', read:'Leakage (mA)', opts:[['Shared or borrowed neutral','e_shared'],['Neutral touching ground','s3b'],['One appliance leaks','e_appliance'],['Nothing found','s7']]},
    s7: {t:'Look for loose connections and damage', d:'Check every box on the circuit for loose splices and backstabs. Look for staples or nails through the cable.', photo:'What you found', opts:[['Loose connection','e_conn'],['Damaged cable','e_cable'],['Nothing found','e_afci']]}
  }},

  gfci: {title:'GFCI won’t reset or keeps tripping', equip:'GFCI location', start:'s1', steps:{
    s1: {t:'Check for power', d:'Pull the GFCI out and measure at the LINE terminals.', read:'Volts at LINE', photo:'GFCI in the box', opts:[['No voltage','e_godead'],['About 120 V','s2']]},
    s2: {t:'Check line and load', d:'Is the feed on the LINE terminals?', opts:[['Feed was on LOAD','e_reversed'],['Wired correctly','s3']]},
    s3: {t:'Disconnect the LOAD side', d:'Remove and cap the LOAD wires, then reset.', opts:[['Holds','s4'],['Still won’t reset','e_badgfci']]},
    s4: {t:'Check downstream', d:'Look downstream for water, a shared neutral, or a neutral touching ground. Insulation test the downstream run.', read:'Insulation reading (MΩ)', photo:'Downstream problem', opts:[['Moisture in a box or outdoor outlet','e_moisture'],['Neutral problem','e_shared'],['An appliance leaks','e_appliance'],['Damaged cable','e_cable']]}
  }},

  hot: {title:'Hot outlet, burning smell, scorched panel', equip:'Where the heat or smell is', start:'s1', steps:{
    s1: {t:'Make it safe', d:'Shut off the affected circuit and tell the customer. Photograph the damage before you touch it.', photo:'Damage before you touch anything', opts:[['Circuit off, customer told','s2']]},
    s2: {t:'Find the source', d:'IR-scan the panel under load (other circuits). Verify dead and open the outlet or box.', photo:'Source of the heat', opts:[['Device or splice','e_conn'],['Breaker or bus','s3'],['Federal Pacific, Zinsco or another problem panel','e_panel']]},
    s3: {t:'Inspect the bus', d:'With the main off and verified dead, pull the breaker and look at the bus stab.', photo:'The bus stab', opts:[['Bus pitted or burned','e_panel'],['Bus is good','e_breaker']]}
  }},

  ghost: {title:'Voltage on a wire that should be dead', equip:'Circuit and wire', start:'s1', steps:{
    s1: {t:'Measure with low impedance', d:'Switch the meter to LoZ, or use a low-impedance tester.', read:'Volts on LoZ', opts:[['Drops to near 0 V','e_ghost'],['Holds voltage','e_backfeed']]}
  }},

  old: {title:'Aluminum or knob-and-tube wiring', equip:'Areas with old wiring', start:'s1', steps:{
    s1: {t:'Identify the wiring', d:'Look for AL on the cable jacket, or porcelain knobs and tubes.', photo:'Cable marking or wiring', opts:[['Aluminum branch wiring','s2'],['Knob-and-tube','e_kt']]},
    s2: {t:'Check the terminations', d:'Open a sample of outlets and switches, including any that are warm or dead.', photo:'Terminations', opts:[['Listed Al/Cu connectors or CO/ALR devices','e_alok'],['Wire nuts, backstabs or heat damage','e_alfix']]}
  }}
};
Object.assign(window.EA_FLOWS._ends, {
  e_reset: {end:true, t:'Breaker had tripped; reset and holding', fix:['Ask what was running when it tripped.','Clamp the circuit with normal loads. Near the breaker rating means a new circuit.']},
  e_gotrips: {end:true, t:'Breaker trips again on reset', fix:['Leave the breaker off.'], next:'trips'},
  e_gfci: {end:true, t:'A tripped GFCI was feeding the dead outlets', fix:['Show the customer where the GFCI is.','Label the downstream outlets "GFCI protected".','If it trips again, run the GFCI test.']},
  e_gogfci: {end:true, t:'GFCI won’t reset', fix:[], next:'gfci'},
  e_device: {end:true, t:'Failed receptacle or switch', fix:['Replace the device: tamper-resistant, with AFCI/GFCI where required.','Move backstabbed wires to screw terminals.']},
  e_hidden: {end:true, t:'Fault hidden in the wall run', fix:['Insulation test the run to confirm.','Quote replacing or rerouting the run.']},
  e_goflicker: {end:true, t:'Neutral problem on several circuits', fix:['Suspect the service neutral.'], next:'flicker'},
  e_dimmer: {end:true, t:'Lamp or dimmer compatibility', fix:['Install an LED-rated dimmer, or lamps listed as dimmable for that dimmer.','Set the dimmer’s low-end trim if it has one.']},
  e_utility: {end:true, t:'Utility voltage low', fix:['Record the readings and times.','Ask the utility for a voltage check (Central Hudson in most of our area).']},
  e_neutral: {end:true, t:'Loose or corroded service neutral (our side)', fix:['Shut down, repair or replace the lug or conductor, and torque to spec.','Check appliances and electronics for damage and tell the customer.']},
  e_neutral_util: {end:true, t:'Neutral problem on the utility side', fix:['Call the utility’s emergency line now.','Have the customer turn off sensitive electronics until it’s fixed.','Tell the customer it’s urgent.']},
  e_afci: {end:true, t:'AFCI tripping from a load or the breaker', fix:['Test with the suspected appliance unplugged.','Check the breaker maker’s service bulletins; replace the AFCI if it’s a known issue.']},
  e_godead: {end:true, t:'No power to the GFCI', fix:[], next:'dead'},
  e_reversed: {end:true, t:'GFCI wired line/load reversed', fix:['Put the feed on LINE and the downstream wires on LOAD.','Test with a GFCI tester at the downstream outlets.']},
  e_badgfci: {end:true, t:'Failed GFCI', fix:['Replace with a new GFCI (weather-resistant outdoors), then test.']},
  e_moisture: {end:true, t:'Moisture in an outlet', fix:['Dry and replace with a weather-resistant (WR) device.','Install an in-use (bubble) cover outdoors.']},
  e_panel: {end:true, t:'Panel damaged or a known problem panel', fix:['Leave affected circuits off and tell the customer.','Quote a panel replacement with photos on the report.']},
  e_ghost: {end:true, t:'Ghost voltage, wire is dead', fix:['No repair needed. Explain it to the customer if they saw the reading.']},
  e_backfeed: {end:true, t:'Wire is really energized from another source', fix:['Look for a multiwire circuit, a backfeed, or a mislabeled breaker.','Fix the labeling or the wiring.']},
  e_kt: {end:true, t:'Knob-and-tube wiring', fix:['Don’t bury it in insulation or extend it.','Quote replacement of the circuits involved; many insurers require it.']},
  e_alok: {end:true, t:'Aluminum branch wiring, properly terminated', fix:['Note it on the report.','Recommend a check of the rest of the house over time.']},
  e_alfix: {end:true, t:'Aluminum wiring with unsafe terminations', fix:['Pigtail with listed Al/Cu connectors (AlumiConn, COPALUM) or use CO/ALR devices.','Quote a whole-house remediation.']}
});
