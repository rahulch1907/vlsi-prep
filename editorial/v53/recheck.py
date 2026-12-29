"""Regenerate the existing keys and the V53 additions. Run with --write to update."""
from pathlib import Path
import math, sys, json
here=Path(__file__).resolve().parent
root=here.parents[1]
sys.dont_write_bytecode=True
sys.path.insert(0,str(here.parent/'v46'))
from calculate import checks,data
keys={k:{field:v for field,v in d.items() if field not in ('q','a')} for k,d in checks.items() if d.get('calc')}
assert len(keys)==580
# Supply the stimulus and constraints inside the prompt. Cases can appear in any order.
def edit(i,j,prompt,reply):
 data[i][j*2+1:j*2+3]=prompt,reply
edit(15,6,'What performance might suffer if compensation lowers crossover frequency?', 'Lower crossover can reduce closed-loop bandwidth and lengthen small-signal settling. Check peaking and the step response at the same load.')
edit(28,6,'If PMOS width is increased to shorten the rise time, what cost can the preceding stage see?', 'The wider PMOS can increase input capacitance. Check the preceding stage’s slew and total path delay under the same load and corner.')
edit(46,5,'For a 100 ns deadline at 10 pF, is refinement inside the tested bias range enough?', 'No. With constant charging current, 10 pF × 0.5 V / 100 ns requires 50 µA. First check whether the circuit permits extending the sweep past 40 µA, then bracket 50 µA and add intermediate loads.')
edit(46,6,'What is the benefit of adapting bias to load for a 100 ns deadline?', 'At fixed swing the required current scales with load. A larger bias at heavy load can meet the deadline while a lower light-load bias saves power. Verify the available range.')
edit(17,7,'If the intended feedback capacitor is 2 pF, what would an extra 1 pF directly across it do?', 'The feedback capacitance becomes 3 pF, a 50% increase. Check the shifted feedback pole, noise gain and stability at the specified detector capacitance.')
edit(32,6,'If the range doubles at the same code count, what is the worst in-range rounding error?', 'The new step is 2 mV. Nearest-code rounding leaves at most 1 mV of error inside the range. A clipped input can have a larger residual.')
edit(53,8,'Does the sinusoidal ripple meet the allocation after DC removal? What RMS margin remains?', 'Yes. The ripple alone is 20/√2 ≈ 14.14 mV RMS. This leaves about 0.86 mV of margin. The total RMS includes DC and answers a different question.')
edit(68,7,'At 0.30 V output, how much combined VDS would both devices need at minimum?', 'They require at least 0.36 V combined. With 0.30 V available, shifting the intermediate voltage cannot satisfy both constraints.')
edit(88,8,'What minimum ideal capacitance is needed for at most 50 µV RMS sampling noise?', 'At 300 K, the ideal kT/C limit requires at least 1.656 pF. Allow margin for additional noise and capacitance variation.')
edit(91,2,'What signed step does a fast 1.2 V falling clock edge induce in the same floating node?', 'With negligible discharge during the edge, the capacitive divider transfers −60 mV. The polarity follows the clock change.')
edit(112,9,'Which team should approve a change from Boltzmann to Fermi–Dirac statistics in this source model?', 'Device modeling should document the statistics and affected bias range. Verify the predicted carrier concentrations and check circuit impact before release.')
edit(127,2,'For uniform excess density and identical surface recombination velocity on both faces, what bulk lifetime follows from the two measurements?', 'Extrapolate 1/τ_eff against inverse thickness. The intercept is 5000 s⁻¹, so the bulk lifetime is 200 µs.')
edit(142,8,'A second wafer adds a −40 mV shift. What margin remains under a 50 mV drift limit?', 'There is 10 mV left before allowing for measurement uncertainty and other drift sources. Use the magnitude of the added shift.')
edit(144,3,'With 1 V across the planar stack and no free charge at the internal interface, what field magnitude does the SiO₂ see?', 'Equal electrical thickness gives each film 0.5 V. Across 1 nm of SiO₂ this gives 5 MV/cm, five times the field in the thicker film.')
edit(165,8,'Which length requires review against the stated limit, and why?', 'Hold the short-device split for review. Its DIBL magnitude is 60 mV/V, above the 50 mV/V limit. The long device gives 10 mV/V. Confirm the criterion and uncertainty.')
edit(178,2,'What signed gate-voltage change restores the earlier weak-inversion current?', 'Apply −90 mV to the gate relative to its old value. Tracking the threshold shift keeps VGS − VT fixed under the given assumptions.')
edit(185,7,'If the top is inactive, what effective conducting width remains per fin?', 'Only the two sidewalls conduct. The width per fin becomes 80 nm under this ideal perimeter model.')
edit(201,3,'What standard deviation of the threshold difference would independent draws predict?', 'For independent draws the covariance vanishes. The standard deviation becomes √(100 + 100) mV, or about 14.14 mV.')
edit(213,3,'What is the mean absolute percentage error relative to measurement?', 'The magnitudes of the three relative errors are 5%, 0% and 11%. Averaging them gives about 5.33%.')
def add(id,val,unit,reason,tolerance=None):
 if isinstance(id,int):id=f'sc43-{id//10}-{id%10}'
 assert id not in keys and math.isfinite(val)
 keys[id]=dict(value=val,unit=unit,tol=tolerance or abs(val)*.006,calc=reason+f' ≈ {val:.6g} {unit}.')
add(326,32/16/2,'mV','Half a step for 16 intervals over 32 mV')
add(476,4,'µm','Only the middle sample meets both limits. Its resistance is 400 Ω and its error is 2 mV. Selected width',1e-8)
add(538,15-20/math.sqrt(2),'mV','15 mV − 20 mV / √2')
add(687,.18+.18,'V','0.18 V + 0.18 V')
add(765,(1+.21)-1,'pF','At fixed L, restore the original C by removing (1.21 − 1) pF')
add(888,1.38e-23*300/(50e-6)**2*1e12,'pF','C ≥ kT / V²rms. In pF the lower bound is 10¹² × 1.38 × 10⁻²³ × 300 / (50 × 10⁻⁶)²')
add(912,-1200*5/(95+5),'mV','−1200 mV × 5 / (95 + 5)')
add(928,50/2,'Ω','Rmax = 50 mV / 2 mA for the full loop')
add(1413,1/1e-6/1e6,'MV/cm','1 V / (10 × 10⁻⁷ cm), in MV/cm')
add(1428,50-abs(-40),'mV','50 mV − |−40 mV|')
add(1443,(1/3.9)/(1/3.9+5/19.5)/1e-7/1e6,'MV/cm','0.5 V / 10⁻⁷ cm, in MV/cm')
add(1733,.8e-3*.2/4e-6,'V/V','|Av| = gm × ΔVDS / ΔID = 0.8 mS × 0.20 V / 4 µA')
add(1773,2*(2*30-50)+(50-30),'pA','Initial area term = 50 − 30 = 20 pA. Edge term = 10 pA. New current = 20 + 2 × 10 pA')
add(1782,-90,'mV','ΔVGS = ΔVT at unchanged current and swing')
add(1823,1.5*2,'µA','With other biases fixed, ΔID ≈ gm ΔVGS = 1.5 mS × 2 mV')
add(1857,2*40,'nm','Two active sidewalls of 40 nm each')
add(1913,.25*20e-15*.8**2*500e6*1e6,'µW','P = α C V² f = 0.25 × 20 fF × (0.8 V)² × 500 MHz')
add(1948,.75*8+.25*20,'µA','0.75 × 8 µA + 0.25 × 20 µA')
add(2003,(3/1)**2/.5,'µm','W = (A/σ)² / L = (3/1)² / 0.5 µm in the stated units')
add(2013,math.hypot(10,10),'mV','√((10 mV)² + (10 mV)²)')
add(2123,(60-30)/(4-1)*3,'Ω','Sheet resistance = slope × width = (30 Ω / 3 µm) × 3 µm, expressed in Ω per square')
add(2133,(abs(95-100)+abs(100-100)+abs(111-100))/3,'%','(5% + 0% + 11%) / 3')
for k,value,u,s in [
 ('2-44-1',1*4,'µA','Differential output change = gm × differential input = 1 mS × 4 mV'),
 ('3-0-0',4/math.sqrt(4),'mV','For independent area-dependent mismatch, σnew = 4 mV / √4'),
 ('3-3-0',100e-6*20*1e3,'mV','At the stated current, ΔVS = 100 µA × 20 Ω'),
 ('3-27-0',20*(1-(-1)),'fF','Effective capacitance = 20 fF × (1 − opposite slope ratio) with slope ratio −1'),
 ('3-53-0',2+4+5,'mA','Simultaneous branch current = (2 + 4 + 5) mA'),
 ('3-59-0',30*.5,'mV','ΔV = 30 mA × 0.5 Ω'),
 ('3-64-0',1.8-(-.4),'V','VGS = 1.8 V − (−0.4 V)'),
 ('2-58-1',100/10,'nV/√Hz','Input density = output density / |gain| = 100 nV/√Hz / 10'),
 ('2-27-1',.8*10/(30+40+10),'V','For the fast capacitive step, ΔV = 0.8 V × 10 / (30 + 40 + 10)')
]:add('b0-'+k,value,u,s)
def emit(name,contents):
 p=root/'dist'/name
 if '--write' in sys.argv:p.write_text(contents)
 else:assert p.read_text()==contents,name
emit('silicon-data.js',(root/'dist'/'silicon-data.js').read_text().split('=[',1)[0]+'=[\n'+',\n'.join(json.dumps(row,ensure_ascii=False) for row in data)+'\n];\n')
emit('keys46.js','const numerical46='+json.dumps(keys,ensure_ascii=False)+';\n')
print('Rebuilt',len(keys),'worked keys including',sum('value' in d for d in keys.values()),'scalar targets across the bank.')

