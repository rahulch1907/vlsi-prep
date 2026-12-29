'use strict';
let round43=null;
const exerciseList43=[
 ['Step response','Read overshoot and settling time',2],
 ['Loop stability','Read the Bode plots at unity gain',3],
 ['Transistor I–V','Extract threshold from samples',30],
 ['MOS C–V','Separate oxide and depletion effects',29],
 ['Mirror bias','Predict current from a schematic',11],
 ['RC timing','Predict a transient before a sweep',1],
 ['Repair a netlist','Fix a single SPICE line',8],
 ['Statistical offset','Compare Monte Carlo results',6],
 ['Model release','Reconcile a model against silicon',21],
 ['Pre-layout vs extracted','Locate an additional load',18]
];
function state43(){return (data.silicon43??={})[data.mode]??={}}
function launch43(){
 const num=siliconRows43(6).length+siliconRows43(2).length;
 return action('scMenu',tile('wave','cyan',23)+'<span><b>Analog simulation &amp; device physics</b><small>'+num+' case questions across all job profiles · 10 practical rounds</small></span>'+icon('right',17),'card pv-launch');
}
function menu43(){
 voice41.reset('modal');round43=null;
 const done=state43(),cleared=Object.values(done).filter(x=>x.passed).length;
 show(modalHead('Analog simulation &amp; device physics')+'<div class="v41-prompt sc43"><div class="desk-top"><span class="tag purple">'+roles[data.mode]+'</span><small>'+cleared+' / 10 challenges passed</small></div>'+
 '<p class="v42-muted">These cases cover all job profiles in your career level. Browse questions to filter by subtopic.</p><div class="domains43">'+[6,2].map(t=>{
  const qs=siliconRows43(t);
  return '<section class="v42-block">'+topicTile(t,22)+'<h3>'+domain43(t)+'</h3><small>'+many(qs.length)+' · '+new Set(qs.map(q=>q.sub)).size+' subtopics</small>'+
   '<div class="actions">'+action('scBank','Browse questions','btn primary small',t)+action('scMock','5-question mock','btn secondary small',t)+'</div></section>';
 }).join('')+'</div><h3>Practical rounds</h3><p class="v42-muted">Work from synthetic measurements. Calculate a result, choose a decision and defend it aloud. Each career has its own tasks.</p>'+
 '<div class="domains43">'+exerciseList43.map(([title,sub],i)=>action('scOpen','<span><b>'+title+'</b><small>'+(done[i]?.passed?'Passed · ':done[i]?'Retry · ':'')+sub+'</small></span>'+icon(done[i]?.passed?'check':'right',16),'card pv-launch',i)).join('')+'</div></div>','guide-modal');
}
function action43(el){
 const op=el.dataset.do,n=Number(el.dataset.v);
 switch(op){
  case 'scMenu':menu43();break;
  case 'scBank':go('bank',n);formatFilter='silicon';$('#page').innerHTML=catalog();break;
  case 'scMock':voice41.reset('modal');start(practicePicks(siliconRows43(n),5),'Mock interview',10,{style:'sc43',name:domain43(n)+' · 5 questions'});break;
  case 'scOpen':open43(n);break;
  case 'scJudge':judge43();break;
  case 'scDrill':{
   const options=bank().filter(q=>q.sc43&&q.sub===subjects43[n]);
   const q=practicePicks(options.filter(q=>!hasSeen(q)),1)[0]||practicePicks(options,1)[0];
   voice41.reset('modal');begin42(q.id);break;
  }
 }
}
function readings43(labels,rows){
 return '<div class="v42-table"><table><thead><tr>'+labels.map(l=>'<th scope="col">'+html(l)+'</th>').join('')+'</tr></thead><tbody>'+
 rows.map(row=>'<tr>'+row.map(n=>'<td>'+html(n)+'</td>').join('')+'</tr>').join('')+'</tbody></table></div>';
}
function graph43(title,xlabel,ylabel,xx,yy,limit=null,log=false){
 const ymax=Math.max(...yy,limit??0),ymin=Math.min(0,...yy,limit??0);
 const x=n=>58+419*(log?Math.log(n/xx[0])/Math.log(xx.at(-1)/xx[0]):(n-xx[0])/(xx.at(-1)-xx[0]));
 const y=n=>183-(n-ymin)*142/(ymax-ymin);
 const pts=xx.map((n,i)=>[x(n),y(yy[i])]);
 const grid=Array.from({length:5},(_,k)=>ymin+k*(ymax-ymin)/4);
 const chart='<svg class="curve43" viewBox="0 0 510 232" role="img" aria-label="'+html(title)+'">'+
  '<text x="14" y="20" class="bright43">'+html(ylabel)+'</text>'+
  grid.map(n=>'<path d="M58 '+y(n)+' H477" stroke="#2c3a55"/><text text-anchor="end" x="51" y="'+(y(n)+4)+'">'+Number(n.toFixed(2))+'</text>').join('')+
  xx.map((n,i)=>'<text x="'+x(n)+'" text-anchor="middle" y="202">'+n+'</text>').join('')+
  (limit==null?'':'<path d="M58 '+y(limit)+'H477" stroke="#ffbc61" stroke-dasharray="5 4"/>')+
  '<polyline fill="none" stroke="#6ce3d1" stroke-width="2.6" stroke-linejoin="round" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>'+
  pts.map(([a,b],i)=>'<circle cx="'+a+'" cy="'+b+'" r="4.5" fill="#142034" stroke="#6ce3d1" stroke-width="2"><title>'+xx[i]+' → '+yy[i]+'</title></circle>').join('')+
  '<text class="bright43" x="268" text-anchor="middle" y="223">'+html(xlabel)+'</text></svg>';
 return chart+fold('Read exact samples · '+html(ylabel),readings43([xlabel,ylabel],xx.map((n,i)=>[n,yy[i]])));
}
function diagram43(mirror){
 const drawing=mirror?
 '<path d="M105 38v36H58v41m0 32v38h336v-38m0-32V38M105 74v56h-24m24 0h266M58 115h17v32H58m336-32h-17v32h17M81 113v36m290-36v36M226 185v10m-16 0h32m-25 6h18m-12 6h6"/><circle cx="105" cy="74" r="3" fill="#74e9dc"/><path d="M99 53l6 7 6-7m277 0 6 7 6-7"/><circle cx="394" cy="38" r="3"/><circle cx="105" cy="38" r="3"/><text x="105" y="23">Iref</text><text x="394" y="23">Iout</text><text x="137" y="162">M1 · 1 unit</text><text x="320" y="162">M2 · N units</text><text x="223" y="117">VGS</text>':
 '<path d="M57 90h68l10-14 20 28 20-28 20 28 20-28 20 28 10-14h195M337 90v43m-30 0h60m-60 8h60m-30 0v46m-18 0h36m-29 7h22m-16 7h10"/><circle cx="57" cy="90" r="4"/><circle cx="440" cy="90" r="4"/><circle cx="337" cy="90" r="4" fill="#74e9dc"/><text x="55" y="67">VIN</text><text x="440" y="67">VOUT</text><text x="184" y="55">R</text><text x="388" y="142">C</text><path d="M33 160h32v-32h45"/>';
 return '<svg class="curve43 diagram43" viewBox="0 0 490 222" role="img" aria-label="'+(mirror?'Diode-connected NMOS M1 shares gate and ground with M2.':'Vin drives Vout through R. C connects Vout to ground.')+'"><g stroke="#74e9dc" stroke-width="2.4" stroke-linecap="round" fill="none" text-anchor="middle">'+drawing+'</g></svg>';
}
function problem43(i,m){
 const v=(...items)=>items[m];
 const task=(story,visual,ask,key,unit,decision,correct,wrong,other,why,defend,tolerance=0.001)=>({story,visual,ask,key,unit,decision,correct,wrong,other,why,defend,tolerance});
 if(i===0){
  const samples=v([0,0.55,1.2,1.08,1.02,1,1,1],[0,0.6,1.15,1.06,0.97,1.01,1,1],[0,0.4,1.12,1.04,0.98,1.01,1,1],[0,0.8,1.18,1.09,1.04,1.03,1,1]);
  const axis=[0,1,2,3,4,5,6,7],idx=samples.findLastIndex(x=>Math.abs(x-1)>.020001)+1;
  return task('A buffer steps from 0 to 1 V. The dashed line is the final value. Use only the samples shown. The settling band is 0.98–1.02 V inclusive.',
   graph43('Sampled step response','Time (µs)','Output (V)',axis,samples,1),
   v('What is the peak overshoot in percent?','At which sample time does the output enter the band and stay there?','At 4 µs, how many mV below the target is the sample?','How late is sampled settling relative to a 4 µs deadline?'),
   v(20,idx,20,idx-4),v('%','µs','mV','µs'),
   v('What can you infer from the peak?','Which rerun tests the settling estimate?','Can you certify continuous settling from 4 µs?','The deadline is mandatory. What is your call?'),
   v('The output temporarily exceeds the target','Tighten the maximum step and resample the tail','No. Check between samples with denser output','Hold the release and retest the tail'),
   v('The final DC gain is 1.2','Increase the error band','Yes. One boundary point proves it','Approve using the last voltage'),
   v('The buffer never settles','Measure just the first 1 V crossing','No. A value of 0.98 V is outside the band','Ignore the 5 µs point as an outlier'),
   v('The peak is 1.20 V. The 0.20 V excess is 20% of the 1 V step.','The 4 µs value of 0.97 V is outside. All samples from 5 µs are inside.','The 0.98 V sample is 20 mV below target and exactly on the lower boundary.','The 5 µs value is still 1.03 V. Settling at 6 µs misses the deadline by 2 µs.')+' A sampled trace can miss narrow excursions.',
   'What measurement rule distinguishes first crossing from final settling?');
 }
 if(i===1){
  const ph=v(-120,-135,-128,-140),req=v(50,55,60,50);
  return task('The return ratio has one 0 dB crossing. The phase is unwrapped using the negative-feedback convention. Minimum phase margin is '+req+'°. Dashed lines mark 0 dB and −180°. Both frequency axes are logarithmic.',
   graph43('Bode magnitude','Frequency (MHz)','Gain (dB)',[1,2,3,4,5,6],[21,11,5,0,-5,-10],0,true)+
   graph43('Bode phase','Frequency (MHz)','Phase (degrees)',[1,2,3,4,5,6],[-70,-88,-105,ph,-153,-171],-180,true),
   v('Find the phase margin.','How much additional phase margin is needed?','What is the largest allowable extra phase lag at crossover after adding 15° of lead, at fixed crossover?','What phase margin must the review record for this run?'),
   v(60,10,7,40),'degrees',v('Where is phase margin evaluated?','What should the next simulation check?','What could invalidate that lead budget?','Which disposition follows the specification?'),
   v('At the 4 MHz unity-gain crossing','Compensation and load sweeps at the failing corner','A shift in unity-gain frequency','Block this corner until it meets 50°'),
   v('At the largest gain sample','Only the DC offset','Writing hertz instead of megahertz with correct conversion','Average with a 70° run'),
   v('At the first negative phase sample','Only a frequency above 6 MHz','Displaying the magnitude in decibels','Accept because phase stays above −180°'),
   'Gain reaches 0 dB at 4 MHz. Phase margin is 180° + ('+ph+'°) = '+(180+ph)+'°. '+v('The requirement is met.','The gap to 55° is 10°.','At unchanged crossover, 52° + 15° − 60° leaves 7°.','The result misses the 50° requirement by 10°.'),
   'How could a different output load change this decision?');
 }
 if(i===2){
  const y=v([2,4,8,12,20,32],[1,3,6,10,16,24],[1,4,7,11,18,31],[1,3,5,9,17,29]);
  return task('Extract NMOS threshold at ID = 10 µA by linear interpolation. Body and temperature are fixed. Compare against a low-drain threshold of 480 mV. The plotted drain bias is 1 V higher.',
   graph43('Transfer characteristic','Gate voltage (mV)','Drain current (µA)',[340,380,420,460,500,540],y,10),
   v('Estimate threshold in mV.','What is the magnitude of the threshold shift?','Estimate DIBL magnitude in mV/V.','What threshold should be reported to the nearest mV?'),
   v(440,20,30,465),v('mV','mV','mV/V','mV'),
   v('Which method matches the specified criterion?','Which control isolates drain dependence?','Why repeat this test at several gate lengths?','The DIBL ceiling is 20 mV/V. What follows?'),
   v('Interpolate between 8 and 12 µA','Keep the current criterion identical for both biases','Test short-channel scaling of the shift','This sample meets the ceiling. Retain the remaining checks'),
   v('Select the maximum drain current','Use a new criterion at each bias','Replace the body-bias sweep permanently','Reject based on absolute threshold alone'),
   v('Extrapolate from the last two points','Change channel length with drain voltage','Use only the shortest device as a universal reference','Certify all model bins from this sample'),
   v('10 µA sits halfway between 8 and 12 µA, so VT = 440 mV.','The sample reaches 10 µA at 460 mV. The shift from 480 mV is 20 mV.','The crossing is 420 + 40 × 3/4 = 450 mV. A 30 mV drop per volt gives 30 mV/V.','The crossing is 460 + 40 × 1/8 = 465 mV. The 15 mV/V shift is within the ceiling.'),
   'Why must the extraction method stay fixed across the two sweeps?');
 }

 if(i===3){
  const co=v(60,48,36,50),low=co/3;
  return task('A p-type MOS capacitor is measured at high frequency with negligible series resistance and no stray capacitance. Treat accumulation as Cox. At the minimum, Cox and maximum-depletion capacitance act in series.',
   graph43('High-frequency MOS capacitance','Gate voltage (V)','Capacitance (pF)',[-2,-1.5,-1,-0.5,0,0.5,1,1.5],[co,co,co*0.9,co*0.8,co*0.6,+low.toFixed(3),+low.toFixed(3),+low.toFixed(3)]),
   v('Estimate Cox.','Find the maximum-depletion capacitance.','What would the new minimum be with twice Cox and unchanged depletion capacitance?','Estimate the accumulation error relative to a 40 pF reference, in percent.'),
   v(60,24,14.4,25),v('pF','pF','pF','%'),
   v('Which charge accumulates near the surface at negative gate bias?','Why does the inversion side stay low?','Which assumption weakens if the dielectric process also changes interface quality?','The allowed error is ±10%. What is the next step?'),
   v('Majority holes','Minority carriers cannot track the fast AC signal','The unchanged depletion and ideal interface approximation','Hold this comparison and verify area and calibration'),
   v('Minority electrons','The oxide capacitance disappears','The existence of a gate electrode','Approve because the curve has the right shape'),
   v('Mobile positive donor ions','The gate becomes a DC short','The conversion between pF and F','Use the minimum as the oxide value'),
   v('The negative-gate plateau gives Cox ≈ 60 pF. Negative gate bias attracts holes.','1/Cdep = 1/16 − 1/48 gives Cdep = 24 pF. At high frequency inversion charge cannot follow the AC test signal.','The measured 12 pF gives Cdep = 18 pF. Putting 72 pF in series with 18 pF gives 14.4 pF.','The 50 pF plateau is 10 pF above 40 pF, a 25% difference. Confirm equivalent test structures before blaming the oxide.'),
   'Which comparison would separate a frequency effect from a geometry error?');
 }
 if(i===4){
  const n=v(3,4,2,5),ref=v(20,15,50,20);
  return task('An ideal matched NMOS mirror uses a diode-connected reference and '+n+' parallel units at the output. Iref = '+ref+' µA. Assume saturation and equal internal VGS. Ignore channel-length modulation except where a measured result is quoted.',diagram43(true),
   v('How much output current do you predict?','The measured output is 51 µA. Find the percent shortfall relative to ideal.','Two unit devices each need 120 mV overdrive. What minimum VDS does this simple output branch need under the long-channel model?','Only 3 of 5 output units are connected. Calculate the missing current.'),
   v(60,15,120,40),v('µA','%','mV','µA'),
   v('Which connection fixes the reference gate bias?','What measurement would test output compliance?','Why might increasing length help at adequate headroom?','Which evidence would clear the fix?'),
   v('M1 drain tied to the shared gate','Sweep output voltage and plot current','It can raise output resistance','Verified unit count and current versus output voltage'),
   v('Both drains shorted together','Sweep only the plot window','It removes the saturation headroom requirement','Reference branch current alone'),
   v('Grounding both gates','Disable the reference current','It eliminates random mismatch','A screenshot of the schematic'),
   v('Three units times 20 µA gives 60 µA. The diode connection sets the common gate voltage.','Four times 15 µA gives 60 µA. The 9 µA shortfall is 15%. A low output voltage may take M2 out of saturation.','Parallel devices share voltage. At the ideal long-channel boundary VDS equals VGS − VT, or 120 mV.','The two missing units account for 40 µA of a nominal 100 µA. Both connectivity and bias range need checking.'),
   'When could a correct device count still produce the wrong mirror ratio?');
 }
 if(i===5){
  const r=v(10,4,5,8),c=v(2,10,4,5);
  return task('An ideal 0 to 1 V step drives an initially discharged capacitor through R = '+r+' kΩ. C = '+c+' pF. The output follows 1 − exp(−t/RC) volts. No other load is present.',diagram43(false),
   v('Calculate the time constant.','When will VOUT first reach 50% of its final value?','How long is needed to settle to 1% after adding 1 pF of probe capacitance?','An acceptance test requires 99% settling by 150 ns. By how many ns is the circuit late?'),
   v(20,40*Math.log(2),25*Math.log(100),40*Math.log(100)-150),'ns',
   v('What fraction of the final voltage is reached after one time constant?','What changes if you double R?','How can you check probe loading?','What action is justified?'),
   v('About 63%','The half-rise time doubles','Repeat with calibrated lower input capacitance','Hold timing approval pending a faster verified result'),
   v('Exactly 50%','The final voltage doubles','Add more series resistance without documenting it','Approve based on one time constant'),
   v('Exactly 100%','The half-rise time halves','Treat the probe as an ideal open at all frequencies','Change the target to 63% after testing'),
   v('10 kΩ × 2 pF = 20 ns. After one time constant the voltage is about 0.632 V.','The time constant is 40 ns. The midpoint occurs at 40 ln(2) ≈ 27.73 ns.','The probe raises C to 5 pF. Settling takes 25 ln(100) ≈ 115.13 ns.','99% settling takes 40 ln(100) ≈ 184.21 ns. This exceeds the 150 ns limit by 34.21 ns.'),
   'What bench condition could explain slower settling than this ideal estimate?',0.06);
 }
 if(i===6){
  const line=v('R1 in out 1M','V1 in 0 SIN(0 1 1k)','M1 d s g 0 ncore W=1u L=0.1u','.tran 1n 100n 0 20n');
  const target=v('R1 in out 1Meg','V1 in 0 AC 1','M1 d g s 0 ncore W=1u L=0.1u','.tran 1n 100n 0 100p');
  const note=v('The divider requires 1 MΩ for R1 in ngspice. Correct the suffix using Meg. Keep its nodes unchanged.','This AC-only bench requires a unit small-signal source. Replace SIN with AC 1 and retain both nodes.','The device must use gate g, source s, drain d and bulk 0. Preserve the geometry, names and model.','The test plan requires an explicit 100 ps maximum internal step. Use 100p and preserve the first three arguments.');
  const env=v(['Vin in 0 1',line,'R2 out 0 1Meg','.op'],[line,'R1 in out 10k','C1 out 0 1p','.ac dec 20 1 1G'],['Vd d 0 1','Vg g 0 0.6','Vs s 0 0',line],['Vin in 0 PULSE(0 1 1n 1n 1n 10n 30n)','R1 in out 1k','C1 out 0 1p',line]);
  return task(note,codeText(env.join('\n')),'Replace this line using the requested notation.',target,'SPICE',
   v('What should the fixed divider produce?','What do you expect at low frequency?','What confirms more than parser acceptance?','Which review check is still needed?'),
   v('Approximately 0.5 V','Output magnitude near one','A gate sweep at fixed drain and source','Compare the measured metric after halving the maximum step'),
   v('Exactly 1 V','A transient sine waveform on the AC axis','Successful text parsing alone','Accept all results because the run completed'),
   v('Zero current and zero volts','Zero response because DC bias is zero','A comparison of device names alone','Only decrease the number of output points'),
   v('In ngspice M means milli. Meg denotes mega. Equal resistors divide 1 V in half.','A sinusoidal transient specification does not set AC amplitude. This low-pass network approaches unity at low frequency.','MOS order is drain, gate, source, bulk. Swapping gate and source can produce legal syntax but wrong bias.','The fourth argument sets the maximum internal timestep for this transient statement. Check metric convergence independently.'),
   'What regression assertion would catch the same error on a different circuit?',line);
 }
 if(i===7){
  const bins=v([1,4,10,4,1],[2,8,20,8,2],[4,16,60,16,4],[5,15,50,25,5]);
  const n=bins.reduce((a,b)=>a+b,0);
  return task('A synthetic Monte Carlo run reports '+n+' input offsets rounded to whole mV. Apply an inclusive ±1 mV limit to the recorded values. Each trial has one outcome.',
   readings43(['Offset (mV)','Trials'],bins.map((b,k)=>[k-2,b])),
   v('How many trials exceed the limit in either direction?','What percent of trials pass?','What is the sample mean of the absolute offset?','A target requires 95% observed yield. How many percentage points short is this sample?'),
   v(2,90,0.48,5),v('trials','%','mV','points'),
   v('Which bins count as failures?','What checks repeatability of the same draws?','Could zero signed mean imply zero mismatch?','What should be reported?'),
   v('Only −2 and +2 mV','Replay with the same seed and configuration','No. Opposite offsets cancel in a signed mean','Observed yield, trial count, uncertainty and failed seeds'),
   v('Both ±1 mV bins','Change the process corner and seed','Yes. The absolute spread must vanish','Population yield is exactly the sample fraction'),
   v('Only +2 mV','Delete the failed seeds','Yes. Symmetry means every device is matched','Exclude failures outside ±1 mV'),
   v('There is one trial in each outside bin, so two fail.','36 of 40 trials lie inside the inclusive limits. The sample yield is 90%.','Absolute values sum to 2 × 8 + 32 = 48 mV over 100 trials. The mean absolute offset is 0.48 mV.','90 of 100 trials pass. This misses the 95% target by five points. Sample yield alone cannot prove population yield.'),
   'How would you separate global process spread from local mismatch?');
 }
 if(i===8){
  const y=v([98,101,105],[103,94,108],[93,100,107],[94,100,111]);
  return task('A model is compared with independent silicon measurements. Every bias must have absolute relative error ≤5%. Compute signed error as 100 × (model − measured) / measured.',
   readings43(['Bias','Measured (µA)','Model (µA)'],y.map((n,j)=>['ABC'[j],100,n])),
   v('Find the signed error at A.','What is the largest absolute error?','What is the mean signed error?','How many bias points block release?'),
   v(-2,8,0,2),v('%','%','%','points'),
   v('Does point C meet the inclusive criterion?','Where would you investigate first by largest absolute error?','Does the signed average establish compliance?','Which release decision fits the stated rule?'),
   v('Yes, exactly at the boundary','C, then B','No. A and C both miss','Hold and require new evidence at A and C'),
   v('No, equality fails','A only','Yes, cancellation proves accuracy','Approve on average'),
   v('Only a negative error can pass','B only because its error is negative','Ignore negative residuals','Drop the highest residual and approve'),
   v('A is 2% low. C is exactly 5% high and passes an inclusive limit.','Errors are +3%, −6% and +8%. Absolute error peaks at C.','−7%, 0% and +7% cancel. Two failures are hidden by the mean.','A misses by 6% and C by 11% in absolute terms. Each exceeds the 5% cap.'),
   'What would you verify in the measurement setup before requesting a model refit?');
 }
 const before=v(10,20,25,40),after=v(15,28,35,52);
 return task('A single-pole output has effective resistance 10 kΩ before and after extraction. The measured time constants are shown below. Use τ = RC.',
  readings43(['View','Time constant (ns)'],[['Schematic',before],['Extracted',after]]),
  v('How much capacitance was added?','Compute the percentage increase in time constant.','The routing report explains 0.6 pF of the increase. How many pF remain unexplained?','The allowable increase is 20%. How many ns over the maximum is the extracted result?'),
  v(0.5,40,0.4,4),v('pF','%','pF','ns'),
  v('What does the extra capacitance do to bandwidth?','Which run isolates added capacitance?','Which check looks for double counting?','What evidence supports a scoped hold?'),
  v('It lowers the pole frequency','Compare schematic with a capacitance-only extraction','Trace overlapping device and interconnect capacitance ownership','Identify failing routes and verify unaffected variants independently'),
  v('It doubles the bandwidth','Change supply and extraction together','Only compare net names','Consider all variants passing'),
  v('It changes only DC gain','Measure DC leakage only','Delete all coupling terms','Waive the limit because the schematic passes'),
  v('A 5 ns increase across 10 kΩ implies 0.5 pF of additional loading.','8 ns divided by the original 20 ns gives a 40% increase.','10 ns across 10 kΩ implies 1 pF added. After 0.6 pF of routing, 0.4 pF remains.','The 20% limit allows 48 ns. The extracted 52 ns exceeds it by 4 ns.'),
  'How would you verify that a single pole still describes the extracted circuit?');
}
function open43(i){
 voice41.reset('modal');
 const p=problem43(i,data.mode),[title]=exerciseList43[i];
 round43={i,p,finished:false};const code=p.unit==='SPICE';
 const options=shuffled([p.correct,p.wrong,p.other]);
 show(modalHead(title)+'<div class="v41-prompt sc43"><div class="desk-top"><span class="tag purple">'+roles[data.mode]+'</span><small>Challenge '+(i+1)+' / 10</small></div>'+
 '<p>'+html(p.story)+'</p>'+p.visual+
 '<label class="field43">'+html(p.ask)+(code?'<textarea class="code-input" id="input43" aria-label="SPICE line" rows="2" maxlength="160" spellcheck="false">'+html(p.tolerance)+'</textarea>':
 '<div><input autocomplete="off" aria-label="Numerical answer" type="text" id="input43" inputmode="text" maxlength="24" placeholder="Enter a number"><span>'+html(p.unit)+'</span></div>')+'</label>'+
 (i===5?'<small>Round to the nearest 0.1 ns or give more precision.</small>':'')+
 '<fieldset class="choice43"><legend>'+html(p.decision)+'</legend>'+options.map((o,k)=>'<label><input type="radio" value="'+html(o)+'" name="pick43"><span>'+html(o)+'</span></label>').join('')+'</fieldset>'+
 '<p id="hint43" role="alert"></p><div class="actions">'+action('scJudge','Check answer','btn primary small')+action('scMenu','All challenges','btn secondary small')+'</div></div>','guide-modal');
}
function score43(p,raw,pick){
 const code=p.unit==='SPICE';
 const clean=s=>s.toLowerCase().replace(/\s*=\s*/g,'=').replace(/\s+/g,' ').trim();
 const str=raw.trim().replace(/−/g,'-').replace(/%$/,p.unit==='%'?'':'%');
 const valid=code?!!raw.trim():/^[+-]?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?$/i.test(str)&&Number.isFinite(Number(str));
 const correct=valid&&(code?clean(raw)===clean(p.key):Math.abs(Number(str)-p.key)<=p.tolerance);
 return {valid,correct,decision:pick===p.correct,passed:correct&&pick===p.correct};
}
function judge43(){
 const s=round43;if(!s||s.finished)return;
 const {p,i}=s,raw=$('#input43').value,pick=$('input[name="pick43"]:checked')?.value;
 const r=score43(p,raw,pick);
 if(!r.valid||!pick){$('#hint43').textContent=!r.valid?(p.unit==='SPICE'?'Enter the replacement line.':'Enter a number in the unit shown.'):'Choose one decision.';return}
 const db=state43(),old=db[i];s.finished=true;
 db[i]={attempts:(old?.attempts||0)+1,passed:!!(old?.passed||r.passed),last:r.passed};
 save();
 const answer=p.unit==='SPICE'?p.key:Number(p.key.toFixed(3))+' '+p.unit;
 const next=exerciseList43.findIndex((_,k)=>!db[k]?.passed);
 show(modalHead(exerciseList43[i][0])+'<div class="v41-prompt sc43"><div class="desk-top"><h2>'+(r.passed?'Challenge passed':'Review your result')+'</h2><span class="tag '+(r.passed?'mint':'peach')+'">'+(+r.correct+ +r.decision)+' / 2</span></div>'+
 feedback64('Measurement and decision',(Number(r.correct)+Number(r.decision))+' / 2 checks',!r.correct?'Recalculate the result using the units shown.':!r.decision?'Explain which limit changes the decision.':'Defend the result using a different operating condition.')+
 '<section class="v42-block"><b>'+(r.correct?'✓ ':'')+(p.unit==='SPICE'?'Netlist repair':'Calculation')+'</b><p>Your answer · '+html(raw)+'</p><p>Expected · '+html(answer)+'</p>'+
 '<b>'+(r.decision?'✓ ':'')+'Decision</b><p>'+html(p.correct)+'</p>'+(!r.decision?'<small>You chose '+html(pick)+'</small>':'')+'<p>'+html(p.why)+'</p></section>'+
 fold('Review the evidence','<p>'+html(p.story)+'</p>'+p.visual)+
 '<h3>Defend your answer</h3><p>'+html(p.defend)+'</p>'+voice41.box(s,0,p.defend,45,'modal',exerciseList43[i][0])+
 '<div class="actions">'+(!r.passed?action('scOpen','Retry','btn primary small',i):next>=0?action('scOpen','Next challenge','btn primary small',next):'')+
 action('scDrill','Adaptive follow-up','btn secondary small',exerciseList43[i][2])+action('scMenu','All challenges','btn secondary small')+'</div></div>','guide-modal');
}
