// Metric oracles work on numbers. The simulator only sees the generated expressions.
function metrics38() {
 const tasks = [], metrics = [];
 let area;
 function define(name, model, expr, defect, measure, columns, question, answer) {
  const fields = [...new Set(expr.match(/[A-Za-z]+/g))];
  const values = columns.split('|').map(c => c.split(' ').map(Number));
  const rows = Array.from({length:8}, (_,i) => {
   const v = values.map(c => c[i]);
   return {base:Object.fromEntries(fields.map((key,j)=>[key,v[j]])), m:measure(...v)};
  });
  metrics.push({area,name,model,expr,bug:expr.replace(...defect),rows,question,answer});
 }

 area = 'Timing and clocks';
 define('Launch arrival','Add launch insertion, clock-to-Q, logic delay and wire delay in ps.',
  'launch + clkQ + logic + wire',[' + wire',''],(a,b,c,d)=>a+b+c+d,
  '42 0 10 8 44 62 15 97|35 12 55 43 21 31 44 49|129 0 1 87 203 178 111 245|18 0 9 25 67 11 44 32',
  'Where is the capture latency?','It belongs on the required-time side of a setup comparison.');
 define('Jitter variance','Combine independent RMS jitter terms from the PLL, buffer and supply. M is the variance in ps².',
  'pll * pll + buf * buf + supply * supply',['buf * buf','buf'],(a,b,c)=>a**2+b**2+c**2,
  '3 0 1 4 5 1 11 0|4 0 0 3 6 7 2 9|2 0 0 0 2 3 3 4',
  'What if two sources track one another?','Include their covariance twice when computing the variance of their sum.');
 define('Burst completion','Find the final falling edge in ps. The first rise is at start. The pulse count is pulses. Rising edges are period ps apart and pulse width is high ps.',
  'start + (pulses - 1) * period + high',['pulses - 1','pulses'],(a,n,p,h)=>a+n*p-(p-h),
  '50 0 10 24 30 88 112 9|4 1 2 7 1 3 8 16|500 100 231 300 400 500 125 245|205 50 110 141 195 190 65 99',
  'Does duty cycle change the rise-to-rise spacing?','At fixed period it shifts the falling edge within each cycle.');
 define('Leaf clock load','Use taps as the branch count and sinks as the pin count per branch. Each branch contributes one buffer input of bufCap plus pinCap per pin. Include trunk once. Capacitances are in fF.',
  'taps * (bufCap + sinks * pinCap) + trunk',['sinks * pinCap','pinCap'],(n,b,s,c,w)=>n*b+n*s*c+w,
  '5 1 1 3 6 8 11 4|3 1 5 4 3 8 2 7|8 1 0 4 2 9 3 12|2 1 2 1 2 2 3 5|17 0 8 22 7 31 45 11',
  'Is this the driver load?','This inventory includes loads behind buffers. Inspect each electrical net separately for driver sizing.');
 define('Elmore endpoint','A two-section RC ladder has near and far shunts. Sum the two series resistances in kΩ weighted by their downstream capacitances in fF to obtain ps.',
  'firstR * (nearC + farC) + lastR * farC',['nearC + farC','nearC'],(a,c,d,b)=>a*c+(a+b)*d,
  '2 1 1 2 3 4 5 2|8 0 7 4 0 9 8 4|9 1 0 3 16 7 11 15|3 1 2 7 1 3 8 9',
  'Why does the far shunt occur twice?','Both resistors carry charge to that node, so both contribute to its RC moment.');
 define('Victim load','Use an ideal switching model in fF. Add ground capacitance, quiet coupling and twice the opposite-switching coupling.',
  'ground + quiet + 2 * opposite',['2 * ',''],(g,q,o)=>g+q+o+o,
  '9 1 7 13 31 9 11 4|2 0 8 0 1 2 7 4|3 0 0 5 7 11 6 2',
  'When could a factor of two overstate coupling?','A late aggressor or a smaller swing changes the differential voltage during the victim transition.');
 define('Clock edge separation','Find the elapsed time in ps from an early edge to a later edge after cycles whole periods and an extra nonnegative phase shift.',
  'cycles * period + phase',[' + phase',' - phase'],(n,p,s)=>s+p*n,
  '3 0 1 2 8 4 7 5|400 100 200 250 400 175 90 750|55 0 0 25 33 75 71 225',
  'How do you handle a phase given in degrees?','Convert the angle to a fraction of the period and preserve the intended cycle index.');
 define('Reconvergent paths','Two paths share the same prefix. Sum their reported delays in ps and remove one copy of the shared prefix to count each segment once.',
  'leftPath + rightPath - prefix',[' - prefix',' + prefix'],(l,r,p)=>(l-p)+r,
  '113 10 15 81 7 60 144 38|95 10 88 120 19 52 164 91|50 10 0 80 7 11 88 20',
  'Does this give the longest path?','The longest delay is the larger path report. A segment inventory combines both branches.');

 area = 'Power and analog';
 define('Resistive heating','Estimate loss in µW for current in mA through forward and return resistances in Ω.',
  'current * current * (feedR + returnR)',['current * current','current'],(i,a,b)=>i**2*a+i**2*b,
  '5 0 1 2 9 3 8 11|3 1 8 9 1 0 7 2|2 3 0 4 6 2 2 3',
  'Which current matters for a varying waveform?','Use RMS current for average heating at constant resistance.');
 define('Branch droop','A common supply trace feeds local and remote loads. Add its voltage drop to the local branch drop. Use mA and Ω to obtain mV.',
  '(localI + remoteI) * commonR + localI * branchR',['localI * branchR','remoteI * branchR'],(a,b,c,d)=>a*(c+d)+b*c,
  '4 0 0 2 8 3 1 5|7 0 6 0 3 2 8 2|2 1 3 4 1 5 2 7|1 3 8 7 4 1 2 3',
  'Why can another load disturb the local voltage?','Both loads draw current through the common resistance before the split.');
 define('Storage capacitor','Use capacitance in fF and voltage in mV to compute twice the stored energy in thousandths of an aJ.',
  'capacitance * voltage * voltage',[' * voltage',''],(c,v)=>v**2*c,
  '16 4 1 2 5 7 11 3|75 0 1 120 32 23 67 55',
  'Why is a scale factor useful?','One fF times one mV squared gives one thousandth of an aJ. Integer scaling preserves those small changes.');
 define('Retention leakage','Sum two currents in nA. Each active bank draws runI and each retained bank draws sleepI. The bank counts are onBanks and sleepBanks.',
  'onBanks * runI + sleepBanks * sleepI',['sleepBanks * sleepI','sleepBanks * runI'],(n,a,k,b)=>a*n+b*k,
  '4 0 8 2 0 5 7 1|25 40 55 32 18 35 41 25|4 8 0 6 4 3 1 7|2 1 4 3 2 4 3 5',
  'What is missing from a wake-up estimate?','The transient charging current and its timing require a separate waveform.');
 define('Pulse train energy','Each event consumes pulsePower mW for width ns and costs an extra pulseCost pJ. Compute total pJ using events as the pulse count.',
  'events * (pulsePower * width + pulseCost)',[' + pulseCost)',') + pulseCost'],(n,p,w,h)=>n*p*w+n*h,
  '6 0 1 2 14 9 8 7|12 55 15 6 5 7 3 15|8 4 7 13 12 8 15 4|3 2 0 6 12 5 1 3',
  'When should overhead appear just once?','A shared bias start-up paid once per burst belongs outside the event count.');
 define('Offset distance','Compute the squared distance in nm² between the two device centroids using their signed x and y coordinates in nm.',
  '(xA - xB) * (xA - xB) + (yA - yB) * (yA - yB)',['yA - yB','yA + yB'],(x,u,y,v)=>(x-u)**2+(y-v)**2,
  '5 0 -4 -6 1 9 3 -5|1 0 -4 2 2 -6 -4 -2|8 0 1 4 2 -5 2 7|5 0 0 4 4 1 7 -1',
  'Why compare squared distances?','Squaring preserves ordering for nonnegative lengths and avoids a square root.');
 define('Cascaded gain','Two unloaded inverting stages have transconductances gmA and gmB in mS and effective loads loadA and loadB in kΩ. Compute midband gain in V/V.',
  'gmA * loadA * gmB * loadB',[' * gmB *',' + gmB *'],(a,b,c,d)=>(-a*b)*(-c*d),
  '2 1 4 2 5 9 3 2|5 1 9 5 3 2 7 9|3 1 1 2 4 2 4 7|7 1 3 1 6 5 4 7',
  'What changes if the second input loads the first output?','Recalculate the first effective load with the second input impedance in parallel.');
 define('Trim DAC output','Compute current in µA. Each coarse code step enables radix unit sources. Each fine step enables one. Each source supplies unitI µA. Add the independent bias in µA.',
  '(coarse * radix + fine) * unitI + bias',[' + fine',' - fine'],(c,r,f,u,b)=>c*r*u+f*u+b,
  '4 0 1 0 9 3 5 11|8 8 4 4 8 16 8 16|1 0 0 3 7 1 0 13|2 3 1 2 3 4 2 1|3 0 0 4 2 7 4 0',
  'What should happen at a coarse-code carry?','In the ideal model a carry increases current by one unit. Mismatch can disturb this step.');

 area = 'Memory and test';
 define('SRAM bit cells','Include spare rows and spare columns in each rectangular bank. Count physical bit cells over all banks.',
  'banks * (rows + spareRows) * (cols + spareCols)',[' + spareCols',''],(b,r,x,c,y)=>b*(r*c+x*c+r*y+x*y),
  '4 1 2 8 1 4 2 4|256 1 64 128 512 32 256 128|2 0 0 1 2 2 1 4|64 1 32 64 32 128 64 16|1 0 2 0 2 4 2 2',
  'Where do spare rows cross spare columns?','Their intersections are physical cells. Include that product once.');
 define('Read mux inventory','Count 2-to-1 muxes. Each bit on each read port uses an independent full binary tree. Its leaf count equals the number of words.',
  '(words - 1) * bits * ports',['words - 1','words'],(w,b,p)=>w*b*p-b*p,
  '8 1 2 16 32 4 64 8|32 1 8 16 8 8 16 64|2 1 1 3 1 2 2 4',
  'Must the tree be balanced for this count?','Every full binary tree with w leaves has w minus one internal nodes. Balance affects depth.');
 define('Cache metadata','For each set, include repl replacement bits plus a tag and two status bits per way. Count metadata bits.',
  'sets * (repl + ways * (tag + 2))',['tag + 2','tag + 1'],(n,r,w,t)=>n*r+n*w*t+2*n*w,
  '64 1 16 32 128 64 32 4|3 0 1 3 7 1 7 3|4 1 2 4 8 2 8 4|22 1 12 11 8 14 16 20',
  'Why is replacement storage outside the way count?','The given policy stores one replacement state for the entire set.');
 define('Scan shift cycles','All chains shift in parallel. Use depth as the shift count per pattern. Add one capture cycle per pattern and a final unload of depth cycles.',
  'patterns * (depth + 1) + depth',[' + depth',''],(n,d)=>(n+1)*d+n,
  '40 1 1 6 52 8 11 4|128 32 1 24 63 97 64 21',
  'What sets depth for unequal chains?','Use the longest active chain when every chain advances on the same shift clock.');
 define('Tester vector bits','Count total bits over frames with one drive bit per drive pin, two bits per sense pin and a per-frame control word of ctrl bits.',
  'frames * (drive + 2 * sense + ctrl)',['2 * sense','sense'],(n,d,s,c)=>n*d+2*n*s+n*c,
  '80 0 1 18 35 128 54 11|14 8 1 23 0 4 7 6|5 7 1 0 4 3 11 2|8 1 0 4 4 8 4 7',
  'Why budget two bits for a sense pin?','This encoding stores the expected value and a comparison mask.');
 define('Unresolved faults','The detected and excluded fault sets can overlap. Count planned faults in neither set using their known intersection overlap.',
  'planned - detected - excluded + overlap',[' + overlap',''],(p,d,e,k)=>p-(d+e-k),
  '100 30 80 11 99 124 330 75|79 30 0 9 99 42 278 7|15 0 0 2 2 64 70 23|6 0 0 1 2 13 23 7',
  'What makes this inclusion-exclusion step valid?','All counts must use one fault universe with unique identities, including the overlap.');
 define('Pattern pair coverage','Count ordered pairs of different patterns within suites. Use groups for the suite count and size for the pattern count per suite.',
  'groups * size * (size - 1)',['size - 1','size'],(g,n)=>g*(n**2-n),
  '4 1 1 3 8 7 2 4|12 1 2 5 9 16 23 21',
  'What changes when direction is irrelevant?','Each unordered pair contributes two ordered pairs, so halve the result.');
 define('SAR conversion time','Compute the total clock count across channels. Each channel costs settle clocks once, then one acquisition clock and one decision clock per bit for every sample. The conversion count per channel is samples.',
  'channels * (settle + samples * (bits + 1))',['bits + 1','bits'],(c,t,n,b)=>c*t+c*n+c*n*b,
  '8 1 1 2 7 4 5 12|4 0 2 5 7 0 5 9|16 1 2 4 7 12 3 8|12 1 8 10 12 14 8 10',
  'What if the converter interleaves channels every sample?','Charge settling on each switch unless an independent front end hides the delay.');

 area = 'Layout geometry';
 define('Pad frame sites','Count distinct sites along four die edges. Use across and tall as the respective site counts on each horizontal and vertical edge, including their shared corners.',
  '2 * (across + tall) - 4',[' - 4',' - 2'],(a,b)=>a+a+(b-2)*2,
  '15 2 2 8 13 11 9 30|12 2 6 8 4 7 15 21',
  'Why subtract four?','Each of four corners enters both a horizontal and a vertical tally.');
 define('Scribe allocation','The repeat pitch adds streetX and streetY to die dimensions dieW and dieH in µm. Count area in µm² outside the die within one pitch rectangle.',
  '(dieW + streetX) * (dieH + streetY) - dieW * dieH',['(dieH + streetY)','dieH'],(w,x,h,y)=>w*y+h*x+x*y,
  '1800 800 400 700 1600 950 850 2100|50 0 15 0 50 43 32 65|2400 500 500 700 900 1200 600 1600|60 0 0 10 50 22 61 75',
  'Are streets shared across adjacent die?','The pitch increment accounts for one full street per axis, aggregating the two half streets.');
 define('Orthogonal strap area','A horizontal strip of length spanX and width thickY crosses a vertical strip of length spanY and width thickX. Count their union in µm² for one full crossing.',
  'spanX * thickY + spanY * thickX - thickX * thickY',[' - thickX * thickY',''],(x,h,y,w)=>x*h+(y-h)*w,
  '17 1 21 14 10 39 8 32|3 1 1 4 3 7 5 6|23 1 3 11 15 10 14 21|5 1 1 14 2 8 4 3',
  'What changes at a clipped crossing?','Subtract the actual overlap rectangle using its clipped dimensions.');
 define('Four-tile windows','Count overlapping 2 by 2 windows wholly inside a grid of nx columns and ny rows, with stride one and no padding.',
  '(nx - 1) * (ny - 1)',['ny - 1','ny'],(x,y)=>x*y-x-y+1,
  '12 1 2 8 3 11 16 13|9 5 2 4 1 11 7 6',
  'How does the count change with padding?','Count possible starting positions again using the padded grid dimensions.');
 define('Notched island','A rectangular metal island of width w and height h loses two disjoint square notches with sides a and b. Compute remaining area in nm².',
  'w * h - a * a - b * b',[' - b * b',' + b * b'],(w,h,a,b)=>w*h-(a**2+b**2),
  '600 8 50 190 240 320 420 189|400 8 70 170 250 170 300 220|50 0 0 60 30 70 20 55|70 0 15 0 30 46 20 34',
  'Can this formula handle overlapping cuts?','An overlap would be removed twice. Add the intersection area back once.');
 define('Shielded bus span','The number of wires is lanes and each has width wireW. Add gap between neighbors, plus a shield of width shieldW and clearance clear on each outer side. Return total nm.',
  'lanes * wireW + (lanes - 1) * gap + 2 * (shieldW + clear)',['lanes - 1','lanes'],(n,w,g,s,c)=>n*(w+g)-g+2*s+2*c,
  '8 1 2 4 16 12 6 3|90 60 50 80 90 80 72 66|60 50 45 67 95 66 72 55|120 60 90 88 113 95 78 72|65 55 50 72 60 72 55 61',
  'Why separate gap from clear?','The shield may have its own spacing requirement independent of signal pitch.');
 define('Jog perimeter','Compute the new perimeter in nm when rectangular notches enter one edge of a rectangle with sides w and h. Use slots as the number of disjoint notches and cut as their common depth.',
  '2 * (w + h + slots * cut)',['slots * cut','cut'],(w,h,s,c)=>2*w+2*h+s*2*c,
  '950 500 400 750 1210 960 255 1500|362 300 200 450 300 800 115 890|6 0 1 2 3 4 2 7|45 30 20 65 90 100 55 70',
  'Why does notch width cancel?','The bottom edge replaces the removed mouth edge. The two sidewalls supply the extra length.');
 define('Matched row moment','In pitch units the first cell center sits at origin and adjacent centers differ by step. Compute twice the sum of the centers for count cells.',
  'count * (2 * origin + (count - 1) * step)',['count - 1','count'],(n,o,p)=>2*n*o+n*(n-1)*p,
  '8 1 2 3 5 4 10 7|3 0 0 1 4 7 2 9|2 1 1 4 3 3 5 8',
  'Why compare cell counts before comparing moment sums?','The centroid divides the moment by count. Equal sums can hide unequal centroids.');

 area = 'Routing and packaging';
 define('Mesh links','Count distinct horizontal and vertical nearest-neighbor links in a rectangular mesh of nx by ny nodes. No wraparound links exist.',
  '(nx - 1) * ny + (ny - 1) * nx',['(ny - 1) * nx','ny * nx'],(x,y)=>2*x*y-x-y,
  '9 1 1 7 8 2 11 18|7 1 8 1 8 2 3 6',
  'How would directed links change this count?','Two independent directions per physical adjacency double the inventory.');
 define('Bump array border','Count bumps in the outer border of a full cols by rows array. Use depth for the border thickness in sites on all sides. The inner dimensions are nonnegative.',
  'cols * rows - (cols - 2 * depth) * (rows - 2 * depth)',['cols - 2 * depth','cols - depth'],(x,y,d)=>2*d*(x+y-2*d),
  '16 10 4 12 17 24 18 8|12 7 8 12 15 24 20 11|2 0 2 1 3 4 5 2',
  'When does the border include every bump?','The interior disappears when either remaining dimension is zero.');
 define('Staggered via rows','Each pair of rows has a full row with cols cuts and a short row with one fewer cut. Add a final full row if tail is 1. Otherwise tail is 0.',
  'pairs * (2 * cols - 1) + tail * cols',['2 * cols - 1','2 * cols'],(p,c,t)=>(p+t)*c+p*(c-1),
  '4 0 1 2 3 8 6 2|7 3 2 9 4 15 6 2|1 1 0 1 0 1 1 0',
  'Why track the last row separately?','An unpaired full row contains one more cut than a short row.');
 define('Route detour','Compute the total length in µm for a bundle of nets. Each net follows length direct plus a count jogs of out-and-back excursions of depth rise. Include escape once for the whole bundle.',
  'nets * (direct + 2 * jogs * rise) + escape',['2 * jogs','jogs'],(n,d,j,r,e)=>d*n+2*j*r*n+e,
  '5 1 1 2 8 3 4 6|75 12 48 63 94 35 47 83|3 0 1 2 0 4 2 6|9 1 5 7 5 4 9 12|18 0 0 14 3 0 27 11',
  'Which jog lengths does this assume?','Every excursion returns to the original track and leaves projected forward travel unchanged.');
 define('Differential lane pins','Every link has lanes differential data pairs and one differential clock pair. Add shared sideband single-ended pins once.',
  '2 * links * (lanes + 1) + sideband',['lanes + 1','lanes'],(n,k,s)=>n*k*2+n*2+s,
  '4 1 1 2 5 3 6 8|8 1 2 4 6 8 4 12|7 0 1 0 9 4 6 8',
  'When could the clock pair be omitted?','A link using embedded clock recovery might have no independent forwarded clock.');
 define('Packet payload','Compute gross bits per frame as beats times lanes times width in bits per lane. The frame count is packets. Remove header and trailer bits per frame to get total payload bits.',
  'packets * (beats * lanes * width - header - trailer)',[' - trailer',' + trailer'],(p,b,l,w,h,t)=>p*b*l*w-p*(h+t),
  '16 1 1 3 6 9 5 7|8 2 4 12 16 7 8 9|4 1 1 4 8 2 2 4|16 16 8 16 32 8 32 16|32 16 0 32 32 8 32 24|16 16 0 8 32 8 16 8',
  'Is payload count sufficient for bandwidth?','A time interval is also needed. Account for idle cycles and retries in that interval.');
 define('Package loop length','The route count is paths. Each route crosses a substrate of thickness thick twice and has a lateral segment of length span. Add the exposed length tip for each of the given pins. Use µm.',
  'paths * (2 * thick + span) + pins * tip',['2 * thick','thick'],(n,h,w,k,t)=>n*h*2+w*n+t*k,
  '3 1 2 5 4 6 9 7|25 16 37 52 66 28 19 64|220 0 180 315 225 260 152 302|6 2 4 10 8 12 18 14|30 0 6 25 18 23 40 19',
  'What about a slanted transition?','Replace the vertical thickness by actual path length through the substrate.');
 define('Crossbar switch count','A rectangular crossbar with inPorts inputs and outPorts outputs reserves loopback connections that need no switch. Count the remaining switches across planes parallel fabrics.',
  'planes * (inPorts * outPorts - loopback)',[' - loopback',' + loopback'],(n,i,o,l)=>n*i*o-n*l,
  '4 1 1 2 3 8 2 4|16 1 2 8 7 4 16 21|8 1 3 8 5 12 24 14|8 1 0 8 3 4 7 6',
  'When would this overcount physical switches?','A staged or sparse fabric can share hardware across logical connections.');

 const followUps = [
  null,
  ['How would you expose a calibration order error?', 'Choose a nonzero tare and a gain other than one. The calibrated reading must be zero at the tare.'],
  ['What breaks if you truncate the midpoint?', 'For references −2 and −1, truncation toward zero gives −1 and can send an exact upper match to the lower reference.'],
  ['What if the observations are unevenly spaced?', 'Subtract slopes over the actual time intervals. Equal increments no longer imply a constant slope.'],
  ['Does passing the ceiling rule out a large decrease?', 'No. A one-sided upper bound deliberately leaves large decreases unflagged.'],
  ['How could many records share one fee?', 'Group records by billing period, sum their usage and apply the fixed fee once before comparing plans.'],
  ['What prevents repeated alerts near the trip point?', 'The separate reset level and retained state keep small fluctuations from toggling the alert.'],
  ['Could this vote miss a real fault?', 'Yes. A single severe reading can lose the vote. Give critical events a separate override if the policy requires it.'],
  ['Can a nonzero correction leave the loss unchanged?', 'Yes. A correction that reflects the reading about the target preserves the magnitude of the error.'],
  ['When can the median be misleading?', 'Two correlated bad readings can outvote the good reading, so check that the sources are independent.'],
  ['How can you test the asymmetric rates?', 'Try equal distances beyond opposite ends with different rates. The two penalties should scale with the two rates.'],
  ['Does a zero reading imply that all tiers fit?', 'Only if the shared overhead fits the budget. Otherwise even the smallest tier is infeasible.'],
  ['What if the intervals touch only at one endpoint?', 'That shared point is allowed. This is partial overlap unless it is the only possible measurement.'],
  ['Why check configuration before record age?', 'An inverted range affects every record. A stale result alone would hide a defect that persists after a refresh.'],
  ['When should you reconsider the cheapest feasible fix?', 'Recheck the choice if the reduction is uncertain or if the fix changes a second constrained metric.']
 ];
 const languages = ['Tcl','Perl','Shell','SKILL'];
 const I='Implementation', D='Debugging', O='Optimization';
 const levels=['Beginner','Intermediate','Advanced','Expert','Production'];
 metrics.forEach(({area,name,model,expr,bug,rows,question,answer},k)=>{
  let j=0;
  const M='('+expr+')';
  function add(label,focus,goal,render,fixture,alternative) {
   const lang=languages[(k+j)%4], stage=levels[Math.floor(j++/3)];
   const choose=(cond,yes,no)=>lang==='SKILL'?'if('+cond+' then '+yes+' else '+no+')':'('+cond+' ? '+yes+' : '+no+')';
   function code(broken) {
    const s=render(broken,choose);
    if(lang==='SKILL') return s;
    if(lang==='Shell') return 'echo "$(('+s+'))"';
    const prefixed=s.replace(/[A-Za-z]+/g,key=>'$'+key);
    return lang==='Tcl'?'expr {'+prefixed+'}':'return '+prefixed+';';
   }
   const tests=rows.map(({base,m},i)=>{
    const [extra,expected]=fixture(m,i);
    return {input:{...base,...extra}, expected};
   });
   // Vary the display order without changing the trial set or relying on randomness.
   for(let p=tests.length-1;p>0;p--){
    const q=((k+3)*(p+5)+j*j+p*k*k)%(p+1);
    [tests[p],tests[q]]=[tests[q],tests[p]];
   }
   const [follow,detail]=followUps[j-1]||['',''];
   tasks.push({lang,title:name+' · '+label,area,stage,focus,
    brief:'Use integer inputs. '+model+' Call the result M. '+goal,
    solution:code(false),starter:code(true),tests,
    probe:(question+' '+follow).trim(),hint:(answer+' '+detail).trim(),alternative,
    complexity:'O(1) time and space per record. Processing n records independently takes O(n) time.'});
  }
  add('compute the metric',I,'Return M.',
   bad=>bad?bug:expr,m=>[{},m],
   'Check the dimensions of every term and trace the smallest fixture by hand.');
  add('repair calibration order',D,'Subtract the zero reading tare before multiplying by gain. Return the signed calibrated value.',
   bad=>bad?M+' * gain - tare':'('+M+' - tare) * gain',
   (m,i)=>{const tare=m+[0,1,-1,2,-3,5,-7,0][i],gain=[3,2,1,4,2,5,6,1][i];return [{tare,gain},m*gain-tare*gain]},
   'Distribute gain over both the measurement and the tare. Equal readings must always yield zero.');
  add('snap to a reference',O,'Return the nearer of two reference values lo and hi, where lo ≤ hi. Break ties toward lo. Avoid division.',
   (bad,c)=>c('2 * '+M+(bad?' < ':' <= ')+'lo + hi','lo','hi'),
   (m,i)=>{const lo=m+[-4,0,-3,1,-8,-1,-2,0][i],hi=m+[4,0,-1,8,2,7,2,4][i];return [{lo,hi},Math.abs(m-lo)<=Math.abs(m-hi)?lo:hi]},
   'Compare the two signed gaps M − lo and hi − M. That comparison works outside the interval too.');

  add('detect curvature',I,'The last three equally spaced readings are oldest, prior and M. Return the latest increment minus the previous increment.',
   bad=>M+(bad?' - prior':' - 2 * prior')+' + oldest',
   (m,i)=>{const prior=m+[3,0,-1,5,-5,1,2,-2][i],oldest=prior+[3,0,2,2,-6,-1,2,-7][i];return [{oldest,prior},(m-prior)-(prior-oldest)]},
   'Compare M plus oldest against twice the middle reading. A linear trend gives zero even with nonzero slope.');
  add('enforce a relative ceiling',D,'Return 1 if M exceeds baseline by strictly more than pct percent of baseline, else 0. Both inputs are nonnegative. Any positive M exceeds a zero baseline.',
   (bad,c)=>c('100 * '+M+(bad?' >= ':' > ')+'baseline * (100 + pct)',1,0),
   (m,i)=>{const baseline=[m,0,0,m+1,Math.floor(m/2),m-1,m,m][i],pct=[0,5,10,20,99,0,5,100][i];return [{baseline,pct},Number((m-baseline)*100>pct*baseline)]},
   'Compare 100 times the signed excess with pct times baseline. This removes rounding and the zero divisor.');
  add('choose a billing plan',O,'Metered cost is fee plus rate per unit of M. A second plan costs flat in total. Return the lower cost.',
   (bad,c)=>{const metered=(bad?'':'fee + ')+'rate * '+M;return c(metered+' < flat',metered,'flat')},
   (m,i)=>{const rate=[2,3,1,0,3,4,5,1][i],fee=[5,0,9,7,0,11,4,1][i],flat=fee+rate*m+[0,1,-1,0,0,3,-2,8][i];return [{fee,rate,flat},Math.min(flat,fee+rate*m)]},
   'Use flat as the default plan and replace it only if the metered savings are positive.');

  add('maintain a latched alert',I,'Return the next alert bit. Set it at or above trip, clear it at or below reset, otherwise preserve held. The reset level is below trip.',
   (bad,c)=>c(M+' >= trip',1,c(M+' <= reset',0,bad?0:'held')),
   (m,i)=>{const reset=m+[-2,0,-3,-1,1,-4,-2,0][i],trip=m+[0,3,1,1,6,-1,2,1][i],held=[0,1,1,0,1,0,0,0][i];return [{reset,trip,held},held?Number(m>reset):Number(m>=trip)]},
   'Branch on the previous bit first. A held alert only needs its reset check, and a clear alert only needs its trip check.');
  add('repair a majority vote',D,'Return 1 if at least two of the readings M, previous and oldest exceed ceiling strictly, else 0.',
   (bad,c)=>c(M+(bad?' >= ':' > ')+'ceiling',c('previous > ceiling || oldest > ceiling',1,0),c('previous > ceiling && oldest > ceiling',1,0)),
   (m,i)=>{const ceiling=m+[0,0,-1,1,-2,-1,3,0][i],previous=ceiling+[1,0,-1,1,2,0,2,3][i],oldest=ceiling+[0,1,-2,2,-1,2,0,4][i];return [{previous,oldest,ceiling},Number([m,previous,oldest].filter(v=>v>ceiling).length>=2)]},
   'Check all three pairs for simultaneous breaches. A majority exists exactly when one pair qualifies.');
  add('update squared error',O,'A signed correction shift changes M to M + shift. Return new squared error versus target minus old squared error. Factor the difference to compute M only once.',
   bad=>'shift * (2 * ('+M+' - target) '+(bad?'-':'+')+' shift)',
   (m,i)=>{const target=m+[3,0,5,0,-5,6,-4,-1][i],shift=[6,1,-1,0,-5,4,2,-3][i];return [{target,shift},(m+shift-target)**2-(m-target)**2]},
   'Write the old residual as r. Expanding (r + shift)² cancels r², leaving the cross term and shift².');

  add('suppress one outlier',I,'Return the median of M and two unordered peer readings peerA and peerB. Preserve repeated readings.',
   (bad,c)=>c('peerA <= peerB',
    c(M+' < peerA','peerA',c(M+' > peerB','peerB',M)),
    c(M+' < peerB','peerB',c(M+' > peerA',bad?'peerB':'peerA',M))),
   (m,i)=>{const peerA=m+[-1,0,2,-4,4,-2,5,0][i],peerB=m+[-3,0,4,3,-3,-1,2,2][i];return [{peerA,peerB},[m,peerA,peerB].sort((a,b)=>a-b)[1]]},
   'The median equals the sum minus the minimum and maximum. Comparing the peers first avoids a potentially large sum.');
  add('fix an asymmetric loss',D,'Within [floorVal, roof] return zero. Below the band charge under per unit of shortfall. Above it charge over per unit of excess. Return the total penalty.',
   (bad,c)=>c(M+' < floorVal','under * (floorVal - '+M+')',c(M+' > roof',(bad?'under':'over')+' * ('+M+' - roof)',0)),
   (m,i)=>{const floorVal=m+[1,0,-1,-4,-5,3,0,-3][i],roof=m+[5,0,0,-1,4,8,3,-2][i],under=1+i,over=8-i;return [{floorVal,roof,under,over},under*Math.max(0,floorVal-m)+over*Math.max(0,m-roof)]},
   'Think of two nonnegative residuals weighted separately. At most one can contribute when the bounds are ordered.');
  add('maximize a replication tier',O,'A synthetic stress test charges overhead once plus M per replica. Return the largest feasible count from 1, 2, 4 or 8 within budget. Return 0 if none fit.',
   (bad,c)=>c('4 * '+M+' <= budget - overhead',c('8 * '+M+(bad?' < ':' <= ')+'budget - overhead',8,4),c('2 * '+M+' <= budget - overhead',2,c(M+' <= budget - overhead',1,0))),
   (m,i)=>{const overhead=i+2,budget=overhead+m*[8,1,2,4,1,8,4,2][i]+[0,1,0,-1,-1,1,0,-1][i];return [{overhead,budget},[8,4,2,1].find(n=>overhead+n*m<=budget)||0]},
   'Start at four replicas. Monotone total cost lets you ignore half the counts after that comparison.');

  add('certify a bounded reading',I,'Measurement error is at most radius in either direction. Return 1 if every possible value lies within [lo, hi], -1 if none can, or 0 for partial overlap. Endpoints count.',
   (bad,c)=>c(M+' - radius >= lo && '+M+' + radius <= hi',1,c(M+' + radius '+(bad?'<=':'<')+' lo || '+M+' - radius > hi',-1,0)),
   (m,i)=>{const radius=[2,0,1,3,4,2,1,2][i],lo=m+[2,0,-2,-8,-3,3,-4,-2][i],hi=m+[5,0,4,-4,1,6,-1,2][i];const l=m-radius,h=m+radius;return [{radius,lo,hi},Math.max(l,lo)>Math.min(h,hi)?-1:Math.min(l,lo)===lo&&Math.max(h,hi)===hi?1:0]},
   'Intersect the uncertainty interval with the allowed range. Test whether the intersection is empty, identical to the original interval or smaller.');
  add('guard a replay cache',D,'Return -2 for an inverted interval lo > hi, even on stale records. Otherwise return -1 if age > maxAge. For fresh data, clamp M to [lo, hi]. Bounds and ages are nonnegative.',
   (bad,c)=>c('lo > hi',-2,c('age '+(bad?'>=':'>')+' maxAge',-1,c(M+' < lo','lo',c(M+' > hi','hi',M)))),
   (m,i)=>{const lo=Math.max(0,m+[2,0,3,2,-4,-1,-3,0][i]),hi=m+[1,0,2,6,-1,4,1,0][i],age=[8,0,0,2,3,6,1,5][i],maxAge=[7,0,1,4,3,5,2,6][i];return [{lo,hi,age,maxAge},lo>hi?-2:age>maxAge?-1:Math.max(lo,Math.min(m,hi))]},
   'Handle invalid metadata before reading the value. Clamp with max(lo, min(M, hi)) after validating both bounds and freshness.');
  add('select a feasible fix',O,'Return 0 if M ≤ cap. Otherwise choose one fix reducing M by cutA or cutB enough to reach cap. Return 1 for A or 2 for B, minimizing costA or costB and preferring A on ties. Return -1 if neither works.',
   (bad,c)=>c(M+' <= cap',0,c('cutA >= '+M+' - cap && (cutB < '+M+' - cap || costA '+(bad?'<':'<=')+' costB)',1,c('cutB >= '+M+' - cap',2,-1))),
   (m,i)=>{const cap=m-[3,0,3,4,5,3,-1,4][i],cutA=[3,1,2,4,5,2,0,5][i],cutB=[4,0,3,3,5,1,0,7][i],costA=[4,2,2,9,7,3,1,3][i],costB=[4,1,9,3,2,3,1,9][i];
    const choices=[[1,cutA,costA],[2,cutB,costB]].filter(a=>m-a[1]<=cap).sort((a,b)=>a[2]-b[2]||a[0]-b[0]);
    return [{cap,cutA,cutB,costA,costB},m<=cap?0:choices.length?choices[0][0]:-1]},
   'Filter the two fixes by feasibility before sorting their costs. An inexpensive fix that misses the cap cannot win.');
 });
 return tasks;
}
