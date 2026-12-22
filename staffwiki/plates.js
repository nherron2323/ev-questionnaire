/* Data plate reading for the Staff Wiki tests.
   rules: how to recognize brand, series and model from the text read off the data plate photo.
   notes: brand-specific additions to test steps, keyed 'test.step'. {warn: replaces the safety line, add: extra line under the step}.
   Sources for brand facts are listed in codes-generator.js / codes-hvac.js. */
window.EA_PLATES = {
  gen: {
    rules: [
      {brand:'Generac', model:/\bG?\d{7}\b|\b\d{4}-\d\b/, test:/GENERAC|GUARDIAN|POWERPACT|PROTECTOR\s*SERIES/, series: function(){ return ''; }},
      {brand:'Kohler', model:/\b\d{1,2}RC[AL]{1,2}[A-C]?\b|\b\d{1,2}RES[AV]?L?\b/, test:/KOHLER|\b\d{1,2}RC[AL]{1,2}[A-C]?\b|\b\d{1,2}RES[AV]?L?\b/, series: function(){ return 'RDC2'; }},
      {brand:'Cummins', model:/\bRS\d{2}A[A-Z]?\b/, test:/CUMMINS|ONAN|QUIET\s*CONNECT|\bRS\d{2}A/, series: function(){ return 'Quiet Connect RS'; }},
      {brand:'GE (built by Briggs & Stratton)', test:/GENERAL\s*ELECTRIC|\bGE\s+HOME\s+GENERATOR/, series: function(){ return 'Home Generator System (FC codes)'; }},
      {brand:'Briggs & Stratton', test:/BRIGGS|STRATTON/, series: function(){ return ''; }}
    ],
    notes: {
      'overcrank.s1': {
        'Generac': {warn:'Controller to OFF and pull the 7.5 A fuse before working on the unit.'},
        'Briggs & Stratton': {warn:'Controller to OFF and pull the control fuse (15 A on GC-1030 units) before working on the unit.'},
        'GE (built by Briggs & Stratton)': {warn:'Switch to OFF and remove the fuses in the transfer switch before working on the control panel.'},
        'Kohler': {warn:'Press OFF on the RDC2 and disconnect the battery (negative first) before working on the engine.'},
        'Cummins': {warn:'Set the unit to OFF and disconnect the battery (negative first) before working on the engine.'}
      },
      'overcrank.s2': {
        'Briggs & Stratton': {add:'Briggs inlet spec: LP 11–14 in. w.c., natural gas 3.5–7 in. w.c.'},
        '*': {add:'Compare to the inlet pressure range on this model’s spec sheet.'}
      },
      'overcrank.s5': {
        'Briggs & Stratton': {add:'Briggs: the starter relay signal on Wire 56A should be at least 9.6 VDC while cranking.'}
      },
      'oil.s2': {
        'Briggs & Stratton': {add:'Briggs: also check Wire 85 for a short to ground and the switch for continuity.'},
        'Kohler': {add:'Kohler RDC2 shuts down after 5 seconds of low pressure once it’s 30 seconds past crank disconnect.'},
        'Cummins': {add:'Cummins code 2 causes: oil level too low or too high, switch, relief valve or pump.'}
      },
      'temp.s1': {
        'Briggs & Stratton': {add:'Briggs: look at the engine cooling fan foam seals and check Wire 95 for a short to ground.'},
        'Cummins': {add:'Cummins code 76 is alternator over-temperature: also check the DC fan and the temperature sensor.'}
      },
      'battery.s1': {
        'Generac': {add:'Generac air-cooled units take a group 26R, 12 V battery.'},
        'Kohler': {add:'Kohler RDC2 warns under 11 V for 10 seconds, under 12.5 V for 90 seconds while stopped, and over 16 V.'},
        'Briggs & Stratton': {add:'Briggs warns under about 10 V and shuts down over about 15 V.'}
      },
      'battery.s2': {
        'Generac': {add:'Generac: the 120 V charger supply is T1 to neutral, fed from the transfer switch.'},
        'Briggs & Stratton': {add:'Briggs: with the charger on, the controller should see about 13.5 VDC. Check the 15 A fuse.'},
        '*': {add:'Find the 120 V charger supply on this model’s wiring diagram.'}
      },
      'nostart.s1b': {
        'Generac': {add:'Generac: 7.5 A control fuse.'},
        'Briggs & Stratton': {add:'Briggs: 15 A ATO fuse; without it the controller stays in MANUAL/off.'}
      },
      'nostart.s2': {
        'Generac': {add:'Generac: utility sense is N1/N2 from the transfer switch.'},
        'Kohler': {add:'Kohler RDC2 talks to the transfer switch through its interface board. An ATS ComError points to that wiring.'},
        '*': {add:'Find the utility sense or ATS control wiring on this model’s wiring diagram.'}
      },
      'transfer.s3': {
        'Generac': {add:'Generac: transfer signal on wires 23 and 194.'},
        'Kohler': {add:'Kohler: look for ATS ComError or ATS PhaseRot on the controller.'},
        'Cummins': {add:'Cummins code 79 is failure to transfer: confirm the generator main breaker is on first.'}
      },
      'rpm.s4': {
        'Generac': {add:'Generac: a stepper problem can also show as code 2399 (stepper overcurrent).'},
        'Briggs & Stratton': {add:'Briggs: voltage alarms after an AVR replacement can mean the wrong AVR firmware; check the service bulletin.'}
      }
    }
  },

  hvac: {
    rules: [
      {brand:'Mitsubishi', model:/\b(?:M[SUX]Z|[SM]VZ|PU[ZY]|PUMY|SLZ|SEZ|PKA|PEA)-[A-Z0-9]{4,}(?:-U\d)?\b/, test:/MITSUBISHI|\bM[SUX]Z-|\b[SM]VZ-|\bPU[ZY]-|\bPUMY|\bSLZ-|\bSEZ-|\bPKA-|\bPEA-/, series: function(t){
        if(/\bMSZ-/.test(t)) return 'M-Series wall indoor (MSZ)';
        if(/\bM[UX]Z-/.test(t)) return 'M-Series outdoor (MUZ/MXZ)';
        if(/\b[SM]VZ-/.test(t)) return 'Multi-position air handler (SVZ/MVZ)';
        if(/\bSLZ-/.test(t)) return 'Ceiling cassette (SLZ)';
        if(/\bSEZ-/.test(t)) return 'Ducted (SEZ)';
        if(/\bPU[ZY]-|\bPUMY|\bPKA-|\bPEA-/.test(t)) return 'P-Series / Mr. Slim';
        return 'M-Series';
      }},
      {brand:'Fujitsu', model:/\bA[SORUG]UH?(?:7|9|0?9|12|14|15|18|22|24|30|36|45|48|54|60)[A-Z][A-Z0-9]{1,}\b/, test:/FUJITSU|HALCYON|AIRSTAGE|\bA[SORU]U\d{1,2}/, series: function(t){
        if(/AIRSTAGE/.test(t)) return 'Airstage';
        if(/\bAOU/.test(t)) return 'Halcyon outdoor (AOU)';
        if(/\bASU/.test(t)) return 'Halcyon wall indoor (ASU)';
        if(/\bARU/.test(t)) return 'Halcyon ducted (ARU)';
        return 'Halcyon';
      }},
      {brand:'Bosch', model:/\bBMS500-[A-Z0-9]+\b/, test:/BOSCH|CLIMATE\s*5000|\bBMS500/, series: function(t){ return /R-?454B/.test(t) ? 'Climate 5000 Gen 4 (R-454B)' : 'Climate 5000'; }},
      {brand:'Tosot', test:/TOSOT|\bGREE\b/, series: function(){ return 'GREE platform'; }},
      {brand:'Haier / GE', model:/\b(?:AUH\d{4}ZGD[A-Z]|UUY\d{2}ZGD[A-Z]{2}|(?:AS|AW|AD|AB|AF|1U|2U|3U|4U|5U)\d{2,3}[A-Z0-9]{3,}(?:-[A-Z0-9]+)?)\b/, test:/HAIER|\bARCTIC\b|FLEXFIT|\bTEMPO\b|\bAUH\d{4}ZGD|\bUUY\d{2}ZGD|CONNECT SERIES/, series: function(t){ return /\bAUH\d{4}|\bUUY\d{2}|CONNECT SERIES/.test(t) ? 'GE Connect Series ducted (AUH outdoor / UUY air handler)' : 'Wall / ductless (Arctic, Tempo, FlexFit)'; }},
      {brand:'Cooper & Hunter', model:/\bCH-?[A-Z0-9]{2,}-?\d{2,}[A-Z0-9\-]*\b/, test:/COOPER|HUNTER|\bCH-?\d{2}|\bCH-HYP|SOPHIA|OLIVIA|ASTORIA/, series: function(t){
        if(/SOPHIA|SPH/.test(t)) return 'Sophia';
        if(/OLIVIA/.test(t)) return 'Olivia (codes not loaded)';
        if(/ASTORIA/.test(t)) return 'Astoria (codes not loaded)';
        return 'Series not recognized';
      }}
    ],
    notes: {
      'comms.s2': {
        'Mitsubishi': {add:'Mitsubishi: S1 and S2 carry 240 V AC, S3 is the signal. Swapped S2/S3 is the usual cause after an install.'},
        'Tosot': {add:'GREE-platform units: 14-gauge, 4-conductor stranded 600 V wire, no splices. Most E6 calls are a wrong wire or a splice.'},
        'Cooper & Hunter': {add:'Cooper & Hunter Sophia shows E1 for a communication error. Match every terminal at both ends.'},
        'Bosch': {add:'Bosch Climate 5000 shows EL 01 for a communication error. Follow the terminal labels on both units.'},
        'Fujitsu': {add:'Fujitsu shows code 11 (Operation 1 / Timer 1 blinks) for a serial communication error.'},
        'Haier / GE': {add:'Haier wall units show E7 (outdoor board LED 15 flashes). Wires 1, 2 and 3 must match at both ends with no splice; a splice anywhere in the run is the usual cause.'}
      },
      'comms.s3': {
        'Mitsubishi': {add:'Mitsubishi: S2–S3 reads a DC voltage that moves around while the units talk. Steady or zero means no communication.'},
        'Haier / GE': {add:'Haier wall units, outdoor: about 230 V AC between 1 (N) and 2 (L), about 120 V from each to ground. Terminal 3 carries a pulsing signal: about 0–80 V AC to terminal 1 and 0–140 V AC to terminal 2. Steady or zero = no communication.'},
        '*': {add:'Use the terminal voltages in this model’s service manual.'}
      },
      'ofan.s4': {
        'Fujitsu': {add:'Fujitsu (code 97): check the main PCB output at the fan connector against the outdoor wiring diagram; the control supply should be 15 V \u00b1 1.5 V. If it isn\u2019t, Fujitsu says replace the main PCB.'}
      },
      'sensor.s3': {
        'Haier / GE': {add:'Haier wall units: room, coil, ambient, defrost and suction sensors are about 10 kΩ at 77 °F; the discharge sensor reads much higher. Use the manual’s chart at other temperatures.'}
      },
      'valve4.s2': {
        'Haier / GE': {add:'Haier wall units: reversing valve coil: about 1.2–1.8 kΩ. EEV coil about 46 Ω between its pin pairs; base pan heater 100–500 Ω.'}
      },
      'ipm.s4': {
        'Haier / GE': {add:'Haier wall units: DC bus about 310 V DC (264–373 V) at the module P / N terminals; module supply and COM about 5–15 V DC. U–V, U–W and V–W should read equal.'}
      },
      'ofan.s1': {
        'Fujitsu': {add:'Fujitsu (code 97): with the unit off, check the fan isn\u2019t caught, dropped off the shaft or locked. A bad fan or bearing gets replaced.'}
      },
      'comms.s4': {
        'Tosot': {add:'Inspect the whole run, not just the ends.'}
      }
    }
  }
};
