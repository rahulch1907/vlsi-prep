"""Recalculate numerical interview keys from the operands of each setup.
The first three columns are setup + prompt, expression, and result unit.
Only scalar targets are machine scored. Multi-output work stays in the guide.
"""
import json,math,re
from pathlib import Path
from bench import out as a
from physics import out as p
root=Path(__file__).resolve().parent
data=json.loads((root/'setups.json').read_text())
checks={**a,**p}
def change(idx,prompt='',answer=''):
 i,k=divmod(idx,10)
 d=checks.setdefault(f'sc43-{i}-{k}',{})
 if prompt:d['q']=data[i][0]+' '+prompt
 if answer:d['a']=answer
change(36,'How would widening the PMOS to raise the trip point affect the preceding stage?')
change(246,'What burden does increasing the sampling capacitor to about 10.4 pF place on the driver?')
change(452,'How much bandwidth headroom remains at the sampled capacitance that meets both limits?')
change(1332,'When depletion first spans the 3 µm epitaxial layer, what external reverse bias is required if the built-in potential is 0.7 V?')
change(1291,answer='The rate ratio is 8 because doubling the density multiplies its cube by eight.')
change(1292,answer='The lifetime ratio is 0.25 because the density doubles while the recombination rate increases eightfold.')
change(682,'What intermediate node voltage gives both transistors equal VDS?')
change(691,'What is the largest symmetric peak swing before clipping, ignoring distortion within the allowed range?', 'At 1.8 V − (120 µA)(10 kΩ) = 0.60 V, the downward limit is closer. The symmetric swing is 0.40 V peak, or 0.80 V peak to peak.')
change(941,'Assume the substrate should be grounded. What level reaches enable after the pin swap?')
change(1322,'Starting at zero bias, what happens to capacitance and ideal LC frequency at 2.4 V reverse bias if this varactor supplies all the tank capacitance?','The capacitance falls from 12 to 6 pF. With fixed inductance the frequency rises by a factor of √2.')
change(1736,'With gm = 0.8 mS, what voltage gain magnitude remains with a 50 kΩ external load?')
# Short evaluation strings below contain constants and math functions only.
def add(idx,e,u='',desc='',tol=None):
 id=idx if isinstance(idx,str) else f'sc43-{idx//10}-{idx%10}'
 d=checks.setdefault(id,{})
 val=eval(e,{'__builtins__':{}},vars46)
 assert math.isfinite(val)
 mathtext=e.replace('sqrt','√').replace('**','^').replace('*',' × ').replace('pi','π').replace('ln','ln').replace('e-','e−').replace('-', '−')
 suffix=(' '+u) if u else ''
 d.update(calc=(desc+' = ' if desc else '')+mathtext+' ≈ '+f'{val:.6g}'+suffix+'.',value=float(f'{val:.10g}'),unit=u,tol=tol if tol is not None else abs(val)*.008 or 1e-9)
def work(idx,text):
 i,k=divmod(idx,10)
 checks.setdefault(f'sc43-{i}-{k}',{})['calc']=text
vars46=dict(pi=math.pi,sqrt=math.sqrt,log10=math.log10,ln=math.log,exp=math.exp,ceil=math.ceil)
def rows(s):
 for line in s.strip().splitlines():
    id,e,*rest=line.split(' ',2)
    fields=rest[0].split('|') if rest else []
    add(int(id),e,'' if not fields or fields[0]=='_' else fields[0],fields[1] if len(fields)>1 else '',float(fields[2]) if len(fields)>2 else None)
rows("""
201 10*sqrt(10100-100)/1000 µV|Input RMS
202 20*10*sqrt(10000)/1000 µV|Output RMS
205 10000/4 Hz|Bandwidth at half RMS
211 1e-12*100000*1e9 nV/√Hz|iₙR
212 sqrt(4*1.380649e-23*300*1e5)*1e9 nV/√Hz|Johnson density|0.5
221 8*sqrt(1+100/100) nV/√Hz
222 8*sqrt(1+100/1) nV/√Hz
231 pi*10/2 kHz|Equivalent noise bandwidth
232 20*sqrt(10000)/1000 µV
235 10*2/pi kHz
241 sqrt(1.380649e-23*300/1e-12)*1e6 µV|σ = √(kT/C)
242 sqrt(1.380649e-23*300/4e-12)*1e6 µV
245 1.380649e-23*300/(20e-6)**2*1e12 pF|C = kT/σ²
251 (1.30-1.20)*1000 mV
252 (1.30-1.16)/0.05 Ω
255 (1.30-1.20)/0.05 Ω
261 10*0.6/1 µs|CΔV/I
262 12*0.6/0.8 µs
264 1.2/0.8
265 12*0.6/8 µA
271 (1.006-1)*100 %
281 5*1.8*0.8/9 mA|Average rising current
282 5*1.8*0.8/3 mA
291 1.98*90 µW
292 90/4
301 3/sqrt(4) mV
311 100*3/300 %
312 100*0.999**300 %
315 ceil(ln(0.05)/ln(0.999)) trials|Minimum integer sample size|0
318 100*0.05**(1/300) %|One-sided lower bound|0.005
321 10.4-8 mV
331 sqrt(2**2+2**2-2*0.9*2*2) µA|Spread of the difference
332 sqrt(2**2+2**2) µA
341 3-(-3) mV
351 1e9*5e-12*1000 ms|RC
352 0.6/1e9*1e9 nA
361 (1.8-1.75)*1000 mV
371 0.6-0.6 V
381 0.5*10*0.5**2 µJ|Stored energy
382 10e-6*0.5/10e-9 V|Magnitude of LΔI/Δt
391 1-0.002*500 V
392 (1-0.5)/500*1000 mA
401 1/1e-6/1e6 MΩ
411 1.8-0 V
431 1.2**2/600*1000 mW|Power absorbed by R
441 100*(0.62-0.60) V
442 100*(-0.01) V
451 2 pF|Only setting with 58° ≥ 55° and 11 MHz ≥ 10 MHz. C
452 11-10 MHz
461 4*0.5/20*1000 ns
462 10*0.5/100*1000 µA
471 800*2/6 Ω
472 1/2*6 mV
481 (0.74-0.46)*1000 mV
501 12.8-10 ns
502 (12.3-12)*1000 ps
512 (1.003-1.001)*1000 mV
521 1.024e6/1024/1000 kHz
522 10500*1024/1.024e6 cycles
531 20/sqrt(2) mV
532 20*2 mV
541 100*200/10000 %
542 1000*200/10000 mV
546 1000/40
551 25*4 µA
552 25*3 µA
561 180-90 mV
562 90-70 mV
571 (0.9-0.5)/4e-6/1000 kΩ
572 (100+104)/2 µA
581 (195/200)**2
582 100*(1-(395/400)**2) %
591 4*0.5/10*1000 ns
611 0.65+0.2 V
612 0.75-0.65 V
621 20*log10(100/(2/100)) dB
622 20*log10(2) dB
631 3*1000 µV
641 2/(1+0.002*500) mS
642 2/(1+0.002*1000) mS
651 -2/(1/20+1/40+1/20) V/V|−gm(RD ∥ ro ∥ RL)
652 -2/(1/20+1/40) V/V
661 100+20*(1-(-19)) fF
662 1/(2*pi*1e4*500e-15)/1e6 MHz
671 (2*50000+0.002*50000**2)/1e6 MΩ
672 0.051/5.1e6*1e9 nA
681 0.60-0.12 V
682 0.60/2 V
691 1.8-120e-6*1e4-0.20 V
695 (1.8-(1.8+0.20)/2)/1e4*1e6 µA
701 10000/(1+10000*0.1) V/V
702 100/(1+1000*0.1) %
711 180-155 °
721 20/2 V/µs
722 1.2/10*1000 ns
732 20/(1+90/10) MHz
741 2.5/100*1000 mA
742 2.5/200*1000 mA
751 1/(2*5*100e-12)/1e9 GHz
752 1/(2*7*100e-12)/1e6 MHz
761 1/(2*pi*sqrt(4e-9*1e-12))/1e9 GHz
762 1/(2*pi*sqrt(4e-9*1.21e-12))/1e9 GHz
771 2-2.4 mS
772 2*1.25-2.4 mS
781 2*10*(1.4-0.4)/5 µs
782 1000/(10/5+10/10) kHz
791 100/16 MHz
792 sqrt(16)*3 ps
801 1.8/0.18
802 9*0.18-1.8 mV/°C
811 12-0 µA
821 100*1.5 mV
822 1.30-0.1*1.5 V
825 (1.30-1.20)/0.1 Ω
831 50*0.1 mV
832 50*0.1+50*2/2 mV|ESR step + ΔIt/C
835 50*2/25 µF
841 20*log10(20000/200) dB
842 20/10 mV
851 (300+200)*20e-12*1e9 ns
852 10*ln(1000) ns
861 0.8+6e-15/2e-12 V
862 6/4 mV
871 2*10/5 mV
872 5*1/2 µs
881 sqrt(1.38e-23*300/1e-12)*1e6 µV
882 1*2**2 pF
891 (3*1+1*0)/(3+1) V
892 (3*1+1*0.4)/(3+1) V
901 1/(2*pi*10000*1.5e-12)/1e6 MHz
902 100*(1-1/1.5) %
911 1200*5/(95+5) mV
921 1.2-0.002*(30+10) V
922 2*10 mV
935 240-200 fF
951 0.5*100*10*(0.65-0.45)**2 µA
952 0.5*100*10*(0.75-0.45)**2 µA
961 0.4+0.5*(sqrt(0.64+0.36)-sqrt(0.64)) V
962 0.4+0.5*(sqrt(0.64)-sqrt(0.64)) V
971 100*20/2 Ω
972 1000*(1+0.001*(125-25)) Ω
981 4*30 µA
982 4*8 µm
991 2/sqrt(1+0.8/0.8) pF
992 2/sqrt(1+2.4/0.8) pF
1001 1.40-1.02 Ω
1002 (1.02-1)*10 mV
1011 100*(10-8.8)/10 %
1012 100*(9.9-8.8)/10 percentage points
1021 1/(2*pi*1e4*10e-12)/1e6 MHz
1022 1/(2*pi*1e4*2e-12)/1e6 MHz
1031 (1.205-1.201)/(105-25)*1e6 µV/°C
1032 ((1.205-1.201)-(1.202-1.200))/80*1e6 µV/°C
1041 (-2+0+2)/3 mV
1042 (2-(-2))/0.5
1051 100*(108-100)/100 %
1052 100*(1.001-0.999)/0.999 %
1061 2.1-1.8 V
1071 sqrt(20**2+20**2) mV
1081 10**((58-62)/20)
1082 100*(1-10**((58-62)/20)) %
1091 2*pi*2e9*2e-9 Ω
""")
work(216,'Add independent noise powers. √(41² + 100² + 5²) ≈ 108 nV/√Hz. With the alternative, √(41² + 10² + 10²) ≈ 43 nV/√Hz.')
work(234,'20 nV/√Hz × √(π × 10000 Hz / 2) ≈ 2.51 µV RMS.')
work(367,'Circulating current = 50 mV / (1 Ω + 1 Ω) = 25 mA.')
work(491,'For negative feedback, −Rf/Rin gives −10/10, −20/10 and −40/10 respectively.')
work(511,'1 V × 0.001 = 1 mV. Subtract and add that amount to obtain 0.999 V and 1.001 V.')
work(601,'ΔI = ±gm × vid/2 = ±5 µA. Start from 200 µA/2, then add and subtract to obtain 105 and 95 µA.')
work(731,'Signal gain = −90/10 = −9 V/V. Noise gain = 1 + 90/10 = 10 V/V.')
work(931,'τ = RC gives 5 kΩ × 200 fF = 1 ns and 5 kΩ × 240 fF = 1.2 ns. The resulting difference is 200 ps.')
work(1092,'For the series equivalent, R = ωL/Q. Compare 25.13/16 ≈ 1.57 Ω with 25.13/10 ≈ 2.51 Ω.')

rows("""
1301 0.025852*ln(1e17*1e16/1e20) V|Vbi = VT ln(NA ND/ni²)
1302 25.852*ln(10) mV
1312 100*100/101 %
1321 12/sqrt(1+2.4/0.8) pF
1331 10*(3/2)**2 V
1332 10*(3/2)**2-0.7 V
1341 2*20/2e-4 V/cm
1342 20/2e-4 V/cm
1351 60/(25.852*ln(10))
1352 45e-3/(0.001-0.0001) Ω
1361 (3.24-3.30)*1000/(75-25) mV/°C
1362 3.24-0.0012*25 V
1371 (31.5-30)*1000/(125-25) mV/°C
1372 40*2 W
1381 0.5*2*60 nC
1382 60e-9*500000*1000 mA
1391 2*(200/100)**2 nA
1392 2000/(4*100) pA/µm
1411 3.45e-13*(100e-4)**2/1e-6*1e12 pF|Cox = εA/tox
1412 34.5*10/8 pF
1421 -3e11*1.602e-19/0.4e-6 V
1422 -0.20-3e11*1.602e-19/0.4e-6 V
1431 1/(1/0.5+1/0.25) µF/cm²
1432 30*0.5/(0.5+0.25) mV
1441 1+5*3.9/19.5 nm
1442 1*1/(1+5*3.9/19.5) V
1451 1/(1/12-1/40) pF
1462 100*(18-11)/18 %
1471 sqrt(100/80-1)
1472 0.5/(2*pi*1e6*100e-12) Ω
1492 1/(1/60-1/100)-1/(1/50-1/100) pF
1501 -0.4+2*0.35+0.15/0.5 V
1502 -0.4+2*0.35+0.15/1 V
1511 0.45*(sqrt(0.70+0.90)-sqrt(0.70)) V
1512 0.9+0.4+0.45*(sqrt(1.6)-sqrt(0.7)) V
1521 1000*(0.46-0.38)/(1.05-0.05) mV/V
1522 10**(80/80)
1531 0.525-0.05/2 V
1532 (0.54-0.5)*1000 mV
1541 sqrt(6**2+6**2) mV
1542 sqrt(6**2+6**2)/sqrt(4) mV
1551 2000*((1.2-0.4)*0.10-0.10**2/2) µA
1552 1/(0.002*(1.2-0.4)) Ω
1561 0.5*1600*(0.9-0.4)**2 µA
1562 1600*((0.9-0.4)*0.3-0.3**2/2) µA
1571 (1.2-0.8)/(104-100)*1000 kΩ
1572 0.001*100000 V/V
1581 2*10**(90/90) nA
1582 2*10**(-45/90) nA
1591 1.8-1.0-0.35 V
1601 1000/10
1602 1+10/1000 mA
1611 50/5
1612 0.15*50 mW
1621 (7-2)/0.00005/1000 kΩ
1622 0.001*100000-2 V
1631 25.852*ln(8) mV
1632 25.852*330/300*ln(8) mV
1641 0.52/26*1000 mS
1642 130/20 kΩ
1651 48/0.8 mV/V
1652 8/0.8 mV/V
1661 456-410 mV
1681 (440-200)/log10(1e-6/1e-9) mV/decade
1682 1*10**((360-200)/80) nA
1686 80/60
1691 70 mV|At fixed VGS, loss of overdrive equals the threshold rise
1701 ln(100/50)/ln(2)
1711 1e7/500 V/cm
1712 1e7 cm/s|Velocity at the stated ceiling
1721 100*(400-300)/400 %
1731 (104-100)/(1.0-0.8) µS|gds = ΔID/ΔVDS
1732 1e3/20 kΩ
1736 0.8*(1/(1/50+1/50)) V/V|gm(ro ∥ RL), with gm in mS and resistance in kΩ
1741 0.001*100 V
1742 5/(1+0.005*100) mS
1761 20/2
1771 50-30 pA
1772 30-(50-30) pA
1781 10*10**(90/90) nA
1786 10000*100e-9*1000 mA
1791 -(90+5-70) nA
1801 (5-2)/(0.5-0.4) fF
1811 2*(1-(-9)) fF
1812 2*(1-0) fF
1821 0.0015/0.0001 V⁻¹
1822 1500/15 V/V
1831 0.002/(2*pi*100e-15)/1e9 GHz
1832 0.002/(2*pi*200e-15)/1e9 GHz
1841 1000/25 kΩ
1842 100*(25/20-1) %
1851 2*40+8 nm
1852 4*(2*40+8) nm
1861 5*12 µA
1862 60/24
1871 2*(30+6) nm
1872 3*2*(30+6) nm
1881 2*12 K
1882 12000*0.5e-9*1e6 µs
1891 80*(1-0.05) µA
1901 0.31-0.04 V
1902 0.96-0.65 V
1905 0.31-(0.04+0.06) V
1911 20*1**2 fJ|Energy drawn from the supply per rising transition
1912 0.25*500e6*20e-15*1e6 µW
1921 (18+30)/2 ps
1922 30/18
1935 1*100e-6*20e-12*1e15 fJ
1941 0.9*20 µW
1942 20/8
1951 40-25 mV
1971 100*1/10 %
1981 200/2
1991 100*(44-40)/40 %
1992 40+(44-40)+(46-40) ps
2001 3/sqrt(2*0.5) mV
2002 3/sqrt(2*0.5*4) mV
2011 10**2+10**2-2*0.8*10*10 mV²
2012 sqrt(100+100-2*80) mV
2021 sqrt(100) pA/√Hz
2022 sqrt(10) pA/√Hz
2026 100*10*ln(100/10) pA²
2031 375/300
2032 sqrt(375/300)
2041 (98+102)/2 nA
2042 sqrt(((98-100)**2+(102-100)**2)/2) nA
2051 400*(300/400)**1.5 cm²/(V·s)
2061 450-1.5*(85-25) mV
2062 600-360 mV
2071 (430-400)/5
2072 (400+430)/2 mV
2076 5**2+15**2 mV²
2081 80*(1+0.002*50)+20 Ω
2082 0.002*80/100 K⁻¹
2091 50*(1-0.12) µA/µm
2101 0.40+(10-8)/(12-8)*(0.44-0.40) V
2102 0.40+(11-8)/(12-8)*(0.44-0.40) V
2111 435-30/2 mV
2112 420+30 mV
2121 (60-30)/(4-1) Ω/µm
2122 (30-10*1)/2 Ω
2131 100*(111-100)/100 %
2141 115-99 µA
""")
work(1311,'Charge neutrality gives xn = 100xp. Divide the total 1.01 µm by 101. The p⁺ side takes 0.01 µm and the n side takes 1 µm.')
work(1322,'C = 12 pF / √(1 + 2.4/0.8) = 6 pF. In the ideal LC model, f₂/f₁ = √(C₁/C₂) = √2 ≈ 1.414.')
work(1481,'|ΔQ| = 0.30 µF/cm² × 0.12 V = 36 nC/cm². Dividing by 1.602 × 10⁻¹⁹ C gives 2.25 × 10¹¹ elementary charges/cm².')
work(1491,'Remove the oxide series term with Cs = Cox Cm/(Cox − Cm). The two values are 100 × 60/40 = 150 pF and 100 × 50/50 = 100 pF.')
work(1592,'VSD = 1.8 − 1.4 = 0.40 V. With VSG − |VT| = 0.45 V, the long-channel device lies 50 mV inside triode.')
change(841,answer="At 100 kHz the supply-to-output ripple ratio is 20 mV / 200 µV = 100. Expressed as rejection, this is 20 log₁₀(100) = 40 dB.")
change(772,'If passive loss increases by 25%, what is the net small-signal conductance?','At resonance, loss becomes 2.5 mS. Adding −2.4 mS gives +0.1 mS, so small oscillations decay.')
change(1352,'If all 45 mV beyond 60 mV in the second decade is attributed to series resistance, what estimate follows?','Using a 60 mV intrinsic slope gives 50 Ω. Fitting both decades with a common unknown intrinsic slope instead gives about 55.6 Ω.')
change(1736,answer='The load and the 50 kΩ device resistance give 25 kΩ in parallel. The common-source gain magnitude is 20 V/V, with an inverting sign.')
for idx in [264,318,441,772,811,902,1012,1082,1462,1691,1712,1842,1905]:
 d=checks[f'sc43-{idx//10}-{idx%10}']
 if idx in [264,318,441,811,902,1691,1712,1842,1905]:
    for f in ('value','unit','tol'): d.pop(f,None)
for id,d in checks.items():
 i,k=map(int,id.split('-')[1:])
 row=data[i]
 if i==2: row[0]=a['sc43-2-0']['q'].split(data[i][1])[0].strip()
 if 'q' in d:
    if d['q'].startswith(row[0]+' '):row[2*k+1]=d['q'][len(row[0])+1:]
    else: raise ValueError((id,row[0],d['q']))
 if 'a' in d: row[2*k+2]=d['a']
from legacy import install
install(checks,add)
if __name__=='__main__':
 print('fields', {k:sum(k in c for c in checks.values()) for k in ['q','a','value','calc']})
 f=root.parent.parent/'dist/silicon-data.js'
 f.write_text(f.read_text().split('=[',1)[0]+'=[\n'+',\n'.join(json.dumps(row,ensure_ascii=False) for row in data)+'\n];\n')
 (root.parent.parent/'dist/keys46.js').write_text('const numerical46='+json.dumps({k:{field:v for field,v in d.items() if field not in ('q','a')} for k,d in checks.items() if d.get('calc')},ensure_ascii=False)+';\n')

