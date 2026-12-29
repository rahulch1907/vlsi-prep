"""Independent arithmetic replay and prompt audit for the simulation cases.
Run beside unmodified base.json. All formula operands use the engineering
units in the displayed work, with explicit factors when units change.
"""
import json, math, os, re
from math import pi, log, log10, sqrt, ceil
from pathlib import Path
root=Path(__file__).resolve().parent
original=[dict(id=f'sc43-{i}-{k}',family=f'sc43-{i}',slot=k,q=row[0]+' '+row[k*2+1],a=row[k*2+2]) for i,row in enumerate(json.loads((root/'setups.json').read_text())) for k in range(10)]
bank={r["id"]:r for r in original}
out={}
def key(i,j):
    return f"sc43-{i}-{j}"
def entry(i,j):
    return out.setdefault(key(i,j),{})
def orig(i,j,prop):
    return bank[key(i,j)][prop]
def amend(i,j,q=None,a=None):
    if q:
        entry(i,j)["q"]=context[i]+q
    if a:
        entry(i,j)["a"]=a
def story(i,before,after):
    assert before in context[i]
    context[i]=context[i].replace(before,after)
    for j in range(10):
        r=entry(i,j)
        r["q"]=r.get("q",orig(i,j,"q")).replace(before,after)
def calc(i,j,work):
    r=entry(i,j)
    assert "calc" not in r
    r["calc"]=work
def db(r):
    return 20*log10(r)
def pole(r,c):
    return 1/(2*pi*r*c)
def agrees(i,j,x,eps):
    a=entry(i,j).get("a",orig(i,j,"a")).replace("−","-").replace(",","")
    for word,number in [("three",3),("zero",0),("one billion",1e9),("nine",9),("ten",10),("seventeen",17)]:
        a=re.sub(r'\b'+word+r'\b',str(number),a)
    values=[float(s) for s in re.findall(r"[-+]?\d+(?:\.\d+)?",a)]
    assert any(abs(v-x)<=eps+1e-10 for v in values),(i,j,x,eps,a)
def n(i,j,x,u,expr,t=None,q=None,a=None):
    # Default half a part per thousand. Loosen only for rounded results.
    amend(i,j,q,a)
    x=float(f"{x:.12g}")
    if t is None: t=abs(x)*.0005 if x else 1e-6
    agrees(i,j,x,t)
    suffix=(" "+u) if u and u not in ("°","%") else u
    result=f"{x:.7g}".replace("-","−")
    relation=" ≈ " if float(f"{x:.7g}")!=x else " = "
    calc(i,j,expr+relation+result+suffix+".")
    entry(i,j).update(value=x,unit=u,tol=float(f"{t:.8g}"))
def more(i,j,x,work,t=.00001):
    agrees(i,j,x,t)
    calc(i,j,work)
context=[]
for i in range(110):
    rows=[bank[key(i,j)] for j in range(10)]
    assert all(r["slot"]==j and r["family"]==f"sc43-{i}" for j,r in enumerate(rows))
    ctx=os.path.commonprefix([r["q"] for r in rows])
    assert ctx.endswith(" ")
    context.append(ctx)

# DC and AC
n(0,1,100/2,"kΩ","Rth = 100 kΩ ∥ 100 kΩ")
n(0,2,(900-855)/(100/2),"µA","I = (900 − 855) mV / (100 kΩ ∥ 100 kΩ)")
more(0,5,2*4.5/.9,"Rth ≤ 4.5 mV / 0.9 µA = 5 kΩ. Two equal 10 kΩ arms have that parallel resistance.")
amend(0,6,"How does replacing both 100 kΩ arms with 10 kΩ arms affect unloaded supply current?")
more(0,6,1800/(10+10),"Iold = 1.8 V / 200 kΩ = 9 µA. Inew = 1.8 V / 20 kΩ = 90 µA.")
amend(0,7,"When could adding a buffer still miss a 4.5 mV error budget?")
n(1,1,1000*(.7-.3)/(102-100),"kΩ","ΔV / ΔI = (0.70 − 0.30) V / (102 − 100) µA")
n(1,2,100+(.5-.3)/(.7-.3)*(102-100),"µA","I = 100 µA + (0.50 − 0.30)/(0.70 − 0.30) × 2 µA",.02)
more(1,3,100*.99,"Lower current limit = 100 µA × (1 − 0.01) = 99 µA.")
more(1,8,100*1.01,"Upper limit = 100 µA × 1.01 = 101 µA. The measured 102 µA is 1 µA high.")
# Preserve the exercise's unusually high inferred gm by explicitly describing a behavioral model.
story(2,"A matched NMOS differential pair","An idealized behavioral model of a matched NMOS differential pair")
more(2,0,120/2,"At balance, each branch carries 120 µA / 2 = 60 µA.")
n(2,1,(84-36)/4,"mS","Δ(Ileft − Iright) / ΔVin = [(84 − 36) − 0] µA / 4 mV",
  q="What average differential transconductance magnitude does the interval from 0 to +4 mV imply?")
calc(2,4,"The single-branch slope is (84 − 60) µA / 4 mV = 6 mS. The other branch contributes an equal and opposite slope.")
more(2,7,20*(84-36)/4,"Extrapolation gives 20 mV × 12 mS = 240 µA, but the available tail current is only 120 µA.")
n(3,1,(.4-.05)*1000,"mV","NML = VIL − VOL = 0.40 V − 0.05 V")
more(3,2,(1.14-.68)*1000,"NMH = 1.14 − 0.68 = 0.46 V. Its advantage over NML is 460 − 350 = 110 mV.")
more(3,8,400-(400-50),"Low-level shortfall = 400 mV − (400 − 50) mV = 50 mV.")
n(4,1,(1-.6)/2*1000,"µA","I = (1.00 − 0.60) V / 2 kΩ")
n(4,2,2.13/(2+.13),"µA","ΔI ≈ 2.13 mV / (2 kΩ + 130 Ω)")
calc(4,4,"V / I = 0.60 V / 200 µA = 3 kΩ. The incremental resistance dV/dI is only 130 Ω.")
n(5,1,10*1,"µs","τ = 10 kΩ × 1 nF")
n(5,2,pole(10e3,2e-9)/1e3,"kHz","fc = 1 / (2π × 10 kΩ × 2 nF)",.015)
n(5,3,-math.degrees(math.atan(1)),"°","Phase at ωRC = 1 is −arctan(1)",.1)
more(5,4,10/2,"10 kΩ ∥ 10 kΩ = 5 kΩ. The new time constant is 5 µs, so the relative corner doubles.")
more(5,8,10*log10(1+(2*pi*1e5*1e-5)**2),"Loss = 10 log₁₀[1 + (2π × 100 kHz × 10 µs)²] ≈ 16.07 dB, below 20 dB.",.05)
n(6,1,pole(1e3+9e3,100e-9),"Hz","fc = 1 / [2π × (1 + 9) kΩ × 100 nF]",.3)
n(6,2,.9/sqrt(2),"V/V","|H(fc)| = 0.90 / √2",.001)
n(6,5,1e6/(2*pi*16*10000),"µF","C = 1 / (2π × 10 kΩ × 16 Hz)",.01)
amend(6,6,"What startup penalty follows from replacing the 100 nF capacitor with 1 µF?")
more(6,6,(1+9)*1,"τ rises from 10 kΩ × 0.1 µF = 1 ms to 10 kΩ × 1 µF = 10 ms.")
more(6,8,10*log10(1+(pole(1e4,1e-7)/100)**2),"Loss relative to midband = 10 log₁₀[1 + (159.15 / 100)²] ≈ 5.48 dB.",.05)
n(7,1,2/(.01+.01),"V/V","|Ad| = 2 V / [10 mV − (−10 mV)]")
n(7,2,db((2/.02)/(20e-6/.01)),"dB","CMRR = 20 log₁₀[(2 V / 20 mV) / (20 µV / 10 mV)]",.1,
  q="What common-mode rejection ratio in dB follows from these two tests?")
amend(7,6,a="A cascode can reduce common-mode branch-current changes and their conversion through mismatch, at a cost in tail headroom.")
n(8,1,db(10000/2),"dB","PSRR = 20 log₁₀(10,000 µV / 2 µV)",.1,q="What positive supply rejection in dB applies at 1 kHz?")
n(8,2,db(10000/100),"dB","PSRR = 20 log₁₀(10,000 µV / 100 µV)",.1,q="How much positive supply rejection in dB remains at 1 MHz?")
calc(8,8,"100 µV / 50 µV = 2. The output is twice the limit.")
n(9,1,abs(-12)*1,"mV","|Vout| ≈ |−12| × 1 mV")
n(9,2,math.degrees(pi),"°","For a negative real midband gain, the phase separation is π radians",.1,q="What unsigned midband phase separation should the driven drain and gate show?")

# Transient and feedback
n(10,1,50/20,"V/µs","dV/dt = 50 µA / 20 pF")
n(10,2,50/(2*20),"V/µs","dV/dt = 50 µA / (2 × 20 pF)",q="What slope follows if load capacitance doubles at fixed charging current?")
amend(10,8,"Can this drive complete 1 V in 300 ns if 50 µA is the maximum available charging current?")
more(10,8,20*1/50*1000,"tmin = CΔV / Imax = 20 pF × 1 V / 50 µA = 400 ns.")
n(11,1,2*5/10,"nA","|I| = 2 pF × 5 mV / 10 µs")
n(11,2,2*8,"fC","|ΔQ| = 2 pF × 8 mV",q="What magnitude of lost charge corresponds to the initial jump?")
amend(11,3,a="Compare runs with and without the clock-to-hold coupling capacitance while preserving channel charge and clock timing. Swing changes alone can alter both effects.")
more(11,8,8+5,"Both errors are downward, so the magnitude is 8 + 5 = 13 mV.")
n(12,1,20e3/1,"","tslow / tfast = 20,000 µs / 1 µs",.01,q="What is the ratio of the slow ramp duration to the fast one?",a="The slow ramp lasts 20,000 times as long.")
more(12,2,20e3/1,"For a linear ramp, I = CΔV / t. The slow ramp gives 1 / 20,000 of the fast-ramp current.")
n(13,1,1e3/10,"MHz","f = 1 / 10 ns")
n(13,2,10/(2*5),"ns","tp = T / (2N) = 10 ns / (2 × 5)")
more(13,8,10*.44,"High time = 0.44 × 10 ns = 4.4 ns, short of 4.5 ns by 0.1 ns.")
n(14,1,10/20,"Ω","ESR ≈ 10 mV / 20 mA")
more(14,2,20*2/1,"ΔV = ΔI × Δt / C = 20 mA × 2 µs / 1 µF = 40 mV.")
more(14,5,20*2/(40/2),"For 20 mV allowed loss, C = 20 mA × 2 µs / 20 mV = 2 µF.")
more(14,8,10+40,"Total droop = 10 + 40 = 50 mV, exceeding 45 mV by 5 mV.")
n(15,1,180-154,"°","PM = 180° + (−154°)",.1)
n(15,2,-(-9),"dB","GM = 0 dB − (−9 dB)",.05)
more(15,8,45-(180-154),"PM = 26° versus 45° required, a 19° deficit. GM = 9 dB versus 6 dB required.")
for j,pf in [(1,2000),(2,20)]:
    n(16,j,pole(40,pf*1e-12)/1e6,"MHz",f"fp = 1 / (2π × 40 Ω × {pf} pF)",.005 if j==1 else .5)
amend(16,4,"With an isolation resistor outside the feedback loop, why measure both ends of the resistor?")
amend(16,5,"If an output isolation resistor outside the loop causes excessive DC drop, how could feedback help?")
n(16,6,22*1,"mV","Vdrop = 1 mA × 22 Ω")
n(17,1,pole(1e5,20e-12)/1e3,"kHz","fz = 1 / (2π × 100 kΩ × 20 pF)",.1)
calc(17,2,"If total input capacitance doubles, the break falls from 79.6 kHz to about 39.8 kHz because f scales as 1/C.")
more(17,6,pole(1e5,2e-12)/1e3,"Feedback impedance pole = 1 / (2π × 100 kΩ × 2 pF) ≈ 796 kHz.",1)
amend(17,7,"If the planned feedback capacitor is 2 pF, could layout alone noticeably alter compensation?")
n(18,1,180-168,"°","PM = 180° − 168°",.1)
more(18,2,(30+30)/2,"ΔVcm = (30 + 30) / 2 = 30 mV. ΔVdiff = 30 − 30 = 0 mV.")
for i,rf in [(19,40),(73,90)]:
    sg=-rf/10
    ng=1+rf/10
    agrees(i,1,sg,0)
    more(i,1,ng,f"Signal gain = −{rf}/10 = −{sg*-1:g} V/V. Noise gain = 1 + {rf}/10 = {ng:g} V/V.")
    n(i,2,20/ng,"MHz",f"Bandwidth ≈ GBW / noise gain = 20 MHz / (1 + {rf}/10)")
more(19,4,1+40/(10+10),"Noise gain = 1 + 40 kΩ / (10 + 10) kΩ = 3, below five.")
amend(19,5,"With 10 kΩ source resistance added, how could you restore noise gain to five while preserving the resulting ideal signal gain?",
      "Shunt the summing node to AC ground through 20 kΩ. The ideal virtual ground keeps signal gain at −2.")
calc(19,5,"Noise gain = 1 + 40 kΩ / (20 kΩ ∥ 20 kΩ) = 5. Signal gain from the source remains −40/20 = −2.")
amend(19,6,"What penalty comes with adding a shunt resistor from the summing junction to AC ground?")
more(19,8,1+40*.99/(10*1.01),"Minimum noise gain = 1 + (40 × 0.99) / (10 × 1.01) ≈ 4.921.",.005)

