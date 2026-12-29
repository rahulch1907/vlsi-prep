# Independent checks on earlier device, layout and PDK cases.
def install(checks,add):
    def key(id):
        return 'b0-2-'+str(id)+'-0' if id.isdigit() else id
    for line in """3 1.2-0.4 V
4 160/log10(100/1) mV/decade
5 0.5*200*10*0.2**2 µA
8 1.2/2 V
9 0.01/20e-6 Ω
10 (460-400)/(1.05-0.05) mV/V
14 (0.9-0.6)/6e-6/1000 kΩ
15 1*80 mV
19 60-2*5 nm
20 2*5*8 fF
21 1/(1/60+1/30) pF
23 36/0.6 fF
25 4*(1-(-9)) fF
26 40/sqrt(1+2.4/0.8) fF
27 0.8*10/(30+10) V
28 20*1**2 fJ
29 6.283e-6/(2*pi*1e6)*1e12 pF
30 120/(25.852*ln(10)) _
31 0.025852/0.001 Ω
33 (16-12)/(60-40) pA/µm
34 24/2*50 Ω
35 2*(1+800e-6*(100-25)) kΩ
37 25.852*ln(8) mV
38 1+60/1000 pF
39 (2/2000)**2*1000*1000 mW
40 (102-98)/(1-(-1)) mS
42 4/(1+0.004*500) mS
43 2/(2+0.4) V/V
45 1/(2*pi*20000*2e-12)/1e6 MHz
46 1e-3/50e-6 V⁻¹
47 40/2 V/µs
48 (2*20000+0.002*20000**2)/1000 kΩ
49 6.28e-3/(2*pi*(80+20)*1e-15)/1e9 GHz
50 sqrt(4*1.380649e-23*300*10000)*1e9 nV/√Hz
51 10*sqrt(10000)/1000 µV
52 sqrt(1+1) _
53 sqrt(2*1.602e-19*100e-6)*1e12 pA/√Hz
54 sqrt(1.380649e-23*300/1e-12)*1e6 µV
55 3/sqrt(2*0.5) mV
56 sqrt(100+100-2*0.8*100) mV
58 200/40 nV/√Hz
61 1.3*ln(10)*25.852 mV/decade
63 10*1.2*0.9 ns
66 0.020*500 K
67 1000*(0.95-0.72-0.18) mV
70 1e-3 Ω
b0-0-10-0 800*0.001/0.0005 _
b0-0-10-1 800*0.0005 µm
b1-0-33-2 5-1 _
b0-2-4-1 80*log10(8) mV
b0-2-5-1 0.5*200*10*0.15**2 µA
b0-2-31-1 25.852+10 Ω
b0-2-34-1 24/2*50+30 Ω
b0-2-41-1 1500/(15+15) V/V
b0-2-43-1 2/(2+0.4+0.2) V/V
b0-2-45-1 1/(2*pi*20000*5e-12)/1e6 MHz
b0-2-56-1 sqrt(10**2+10**2) mV
b1-2-15-2 0.001**2*80*1e6 µW
b1-2-19-2 80-2*5 nm
b1-2-20-2 80*0.5 fC
b1-2-26-2 40/sqrt(1+0.8/0.8) fF
b1-2-27-2 10*0.8 fC
b1-2-28-2 20e-15*50e6*1e6 µA
b1-2-29-2 2*0.1 µA
b1-2-31-2 1/0.025852 mS
b1-2-34-2 24*50/1000 kΩ
b1-2-35-2 2000*800e-6 Ω/°C
b1-2-40-2 2*0.1 µA
b1-2-41-2 1000/15 kΩ
b1-2-43-2 100*0.4/2 %
b1-2-45-2 2.2*40 ns
b1-2-46-2 2000/20 µA
b1-2-48-2 840000*10e-9*1000 mV
b1-2-51-2 20*1 µV
b1-2-54-2 1.380649e-23*300/1e-12 V²
b1-2-55-2 3/sqrt(2) mV
b1-2-56-2 sqrt((100+100+160)/4) mV
b1-2-57-2 200-2 mV
b1-2-65-2 85-27 °C
b1-2-66-2 85+0.020*500 °C
b1-2-67-2 0.72+0.18 V
b1-2-69-2 100*(118-105)/105 %
b1-2-74-2 0.002*1000 nm
b1-2-76-2 100*(26-22)/26 %
b0-3-18-0 10000*30e-15*1e12 ps
b0-3-18-1 0.3*ln(100) ns
b0-3-24-0 50*0.08 Ω
b0-3-28-0 200*50e-15*1e12 ps
b0-3-56-0 1-0.05*0.6 V
b0-3-56-1 0.02/0.05 Ω
b0-3-57-0 1.8-0.065 V
b1-3-49-5 ceil(10/3) _
b1-3-50-2 20*0.25 nC
b1-3-56-2 100*0.6 mV
b1-3-0-5 3*4 mV
b1-3-3-5 0.001/100e-6 Ω
b1-3-20-5 3*1 fC
b1-3-24-5 200/2 _
b1-3-26-5 100+100 fF
b1-3-28-5 100+100 Ω
b1-3-48-5 2*2 mA
b2-2-1-3 1.8-0.25 V
b2-2-14-3 1/(1/50+1/50) kΩ
b2-2-31-3 25.852/2 Ω
b2-2-42-3 1/(1+0.004*500) _
b2-2-48-3 1/(1/840+1/100) kΩ
b2-2-67-3 100*50/950 %
pdk25-0-2 4*8 µm
pdk25-0-10 2000*0.001 µm
pdk25-0-35 120-1 _""".splitlines():
        id,e,u=line.split()
        add(key(id),e,'' if u=='_' else u)
    for id,v in {
        '0':'Vov = 0.85 − 0.45 = 0.40 V. VDS = 0.25 V is positive and below Vov by 0.15 V.',
        '1':'VSG = 1.8 − 1.1 = 0.7 V. VSD = 1.8 − 0.8 = 1.0 V exceeds 0.7 − 0.45 = 0.25 V.',
        '36':'β = 500/5 = 100. By current conservation, |IE| = 500 + 5 = 505 µA.',
        '41':'gm/gds = 1500/15 = 100 V/V. In decibels 20 log₁₀(100) = 40 dB.',
        '44':'Each input moves 4 mV / 2 = 2 mV in opposite directions. One branch gains 2 µA while the other loses 2 µA.',
        '57':'Iout/Iref = (198/200)² = 0.9801. The fractional loss is 1 − 0.9801 = 0.0199, or 1.99%.',
        '69':'The largest endpoint delay is 110 ps. At 25 °C the delay is 118 ps, 8 ps above that endpoint.',
        'b0-3-26-0':'f = 1/(2πRC). At 1 kΩ the pole changes from 1.59 GHz for 100 fF to 796 MHz for 200 fF.',
        'b0-3-50-0':'For a rectangular pulse, Iavg = 20 mA × 0.25 = 5 mA and Irms = 20 mA × √0.25 = 10 mA.',
        'b0-1-25-0':'ΔW = 0.08 µm. An allowance of 1% of 10 µm is 0.10 µm, so the width lies inside that interval.'
    }.items():checks[key(id)]={'calc':v}
    for i,c in {0:'203 = 40 × 5 + 3. The next legal grid positions are 200 and 205 nm.',2:'4 × 8 µm = 32 µm of total width. For 8 µm total, each of the four fingers needs 2 µm.',3:'Compare requested 153 nm, intended 160 nm and measured 150 nm separately. The generated dimension is 10 nm below the intended result.',4:'2 × 40 + 20 + 2 × 10 = 120 nm. At equality there is no extra enclosure to absorb rounding.',10:'2000 × 0.001 µm = 2 µm. At 0.005 µm per unit, 2 / 0.005 = 400 destination units.',14:'In this SPICE dialect 1M = 10⁻³ Ω. At 1 V, I = 1/0.001 = 1000 A. The intended 1Meg would draw 1 µA.',18:'A strict width < 70 nm check flags 69 nm. Both 70 and 71 nm clear this particular check.',21:'Upper limit = 1000 + 5 = 1005 Ω. The 1012 Ω extraction misses the upper limit by 7 Ω.',24:'(610 − 210) Ω / 4 squares = 100 Ω per square. Subtract the sheet term to find the constant series contribution.',35:'120 expected completions minus one missing completion leaves at most 119 current results.'}.items():
        for m in range(4):checks.setdefault(f'pdk25-{m}-{i}',{})['calc']=c

