"""Semiconductor-device corrections and worked checks for the sc43 bank."""
from pathlib import Path
from math import exp,log,log10,pi,sqrt,ceil,isfinite
from os.path import commonprefix
import json

root=Path(__file__).resolve().parent
original=[dict(id=f'sc43-{i}-{k}',family=f'sc43-{i}',slot=k,q=row[0]+' '+row[k*2+1],a=row[k*2+2]) for i,row in enumerate(json.loads((root/'setups.json').read_text())) for k in range(10)]
rows={r['id']:r for r in original}
out={}
def key(i): return f'sc43-{i//10}-{i%10}'
def q(i): return rows[key(i)]['q']
def a(i): return rows[key(i)]['a']
assert len({key(i) for i in range(1100,2150) if q(i) and a(i)})==1050
def setfields(i,**kw):
    d=out.setdefault(key(i),{})
    assert all(k not in d for k in kw)
    d.update(kw)
def stem(i):
    b=i//10*10
    return commonprefix([q(j) for j in range(b,b+10)]).rsplit(' ',1)[0]+' '
def ask(i,part): setfields(i,q=stem(i)+part)
def ans(i,answer): setfields(i,a=answer)
def worked(i,calc): setfields(i,calc=calc)
def number(v):
    if abs(v)>=1e5 or abs(v)<1e-4:
        m,e=f'{v:.4e}'.split('e')
        return m.rstrip('0').rstrip('.')+'×10'+str(int(e)).translate(str.maketrans('-0123456789','⁻⁰¹²³⁴⁵⁶⁷⁸⁹'))
    return f'{v:.5g}'.replace('-','−')
def n(i,v,expected,u,expr,tol=None):
    """'expected' is the manually transcribed answer key after repairs, independent of v."""
    assert isfinite(v) and v!=0
    if tol is None: tol=abs(expected)*.002
    assert 0<tol<abs(v)*.05 and abs(v-expected)<=tol,(i,v,expected,tol)
    v=float(f'{v:.12g}')
    end=' ≈ ' if float(f'{v:.5g}')!=v else ' = '
    setfields(i,value=v,unit=u,tol=float(f'{tol:.6g}'),calc=expr+end+number(v)+(' '+u if u else '')+'.')
    return v
Q=1.602176634e-19
V=1.380649e-23*300/Q
dec=V*log(10)
# Energy bands, statistics and transport
ask(1101,'Taking right as positive, what signed electric field does the slope imply?')
n(1101,.12/2e-4,600,'V/cm','E = (ΔEc/q)/Δx = (+0.12 V)/(2×10⁻⁴ cm)')
r=exp(-.12/V)
assert .009<r<.010
worked(1102,'At 300 K, kT ≈ 0.02585 eV. With EF fixed, n(right)/n(left) = exp(−0.12/0.02585) ≈ 0.00964.')
ans(1107,'A band step alone does not determine the field. A change in electron affinity across an interface can shift the conduction band even without an electrostatic drop.')
n(1111,1240/1.12,1107,'nm','λ = hc/Eg ≈ (1240 eV·nm)/(1.12 eV)',5)
ask(1112,'What is the energy of a 1300 nm photon?')
n(1112,1240/1300,.95,'eV','E = hc/λ ≈ (1240 eV·nm)/(1300 nm)',.005)
n(1121,1/(1+exp(0/V)),.5,'','At E = EF the exponent vanishes. f = 1/(1 + exp(0))')
ask(1122,'What is the occupation probability of a state 26 meV above EF?')
n(1122,1/(1+exp(.026/V)),.27,'','Fermi–Dirac occupancy = 1/[1 + exp(26 meV / 25.852 meV)]',.004)
n(1131,(.62-.55)*1e3,70,'mV','ΔV = 0.62 eV/q − 0.55 V')
ask(1141,'How many meV below midgap should the intrinsic Fermi level sit?')
n(1141,V*500*log(4),18,'meV','Emid − Ei = (kT/2) ln(Nc/Nv) ≈ (25.852 meV/2) ln(4)',.2)
ask(1142,'What electron-to-hole density ratio does exact midgap predict?')
n(1142,4*exp(0),4,'','The Boltzmann factors at midgap cancel, so n/p = Nc/Nv = 4/1')
d=8e16-3e16
n(1151,d,5e16,'cm⁻³','For n ≫ p, charge neutrality gives n ≈ ND − NA = (8 − 3)×10¹⁶ cm⁻³')
assert '200 ' in a(1152)
ans(1152,'About 2,000 holes per cubic centimeter remain at equilibrium.')
n(1152,1e10**2/d,2000,'cm⁻³','With n ≈ 5×10¹⁶ cm⁻³, p = ni²/n = (10¹⁰)²/(5×10¹⁶) cm⁻³')
ans(1160,'The Hall sheet density estimates mobile electrons per unit area. It equals the integrated carrier density for a uniform single-carrier film with unit Hall factor.')
ask(1161,'What electron volume density follows for a uniform film with unit Hall factor?')
n(1161,6e12/(.2e-4),3e17,'cm⁻³','n = ns/t = (6×10¹² cm⁻²)/(2×10⁻⁵ cm)')
n(1162,1/(Q*6e12*2000),520,'cm²/(V·s)','μ = 1/(q ns R□) = 1/[(1.602×10⁻¹⁹)(6×10¹²)(2000)]',3)
ask(1171,'Assuming a single carrier type and constant Hall factor, what is the cold-to-warm resistance ratio if mobility doubles?')
n(1171,1/((1/20)*2),10,'','At fixed geometry R ∝ 1/(nμ), so Rcold/Rwarm = 1/[(1/20) × 2]')
ask(1181,'What percentage of the implant dose appears active for a unit Hall factor?')
n(1181,100*7e12/1e13,70,'%','Apparent activation = 100 × (7×10¹²)/(10¹³)')
ask(1182,'What percentage of the implant dose appears active if annealing raises sheet density to 9×10¹² cm⁻²? Assume a unit Hall factor.')
n(1182,100*9e12/1e13,90,'%','Apparent activation = 100 × (9×10¹²)/(10¹³)')
d=ni=1e15
nn=n(1191,(d+sqrt(d*d+4*ni**2))/2,1.62e15,'cm⁻³','For net donors D, n − p = D and np = ni². Then n = (D + √(D² + 4ni²))/2 = 10¹⁵(1 + √5)/2 cm⁻³',2e13)
n(1192,ni**2/nn,6.18e14,'cm⁻³','p = ni²/n ≈ (10¹⁵)²/(1.618×10¹⁵) cm⁻³',5e12)
speed=n(1201,1200*100,1.2e5,'cm/s','Speed = μE = 1200 × 100')
ask(1202,'What is the magnitude of the electron drift current density?')
n(1202,Q*1e15*speed,19.2,'A/cm²','|Jn| = qnμE ≈ (1.602×10⁻¹⁹)(10¹⁵)(1200)(100)',.1)
ask(1211,'Taking right as positive, what is the hole particle flux?')
flux=n(1211,-10*(1e14-5e14)/1e-3,4e18,'cm⁻²·s⁻¹','Γp = −Dp Δp/Δx = −10 × (1 − 5)×10¹⁴/(10⁻³)')
ask(1212,'Taking right as positive, what is the conventional hole current density?')
n(1212,Q*flux,.64,'A/cm²','Jp = qΓp ≈ (1.602×10⁻¹⁹)(4×10¹⁸)',.005)
ask(1221,'What electron diffusivity follows from the nondegenerate Einstein relation?')
D=n(1221,V*1000,25.9,'cm²/s','Dn = μn kT/q ≈ 1000 × 0.025852',.2)
ask(1222,'For independent electron diffusion, what one-dimensional RMS displacement develops in 1 ns?')
n(1222,sqrt(2*D*1e-9)*1e4,2.28,'µm','σ = √(2Dt) ≈ √(2 × 25.852 × 10⁻⁹) cm',.02)
ask(1231,'For nondegenerate carriers in a homogeneous semiconductor, what is the right-end potential minus the left-end potential?')
n(1231,1000*dec,59.5,'mV','Δφ = (kT/q) ln(nright/nleft) ≈ 25.852 mV × ln(10)',.6)
worked(1232,'E = −Δφ/Δx ≈ −0.05953 V/(10⁻⁴ cm) ≈ −595 V/cm. A negative field points left.')
ask(1241,'What drift speed would low-field extrapolation predict?')
n(1241,1000*30e3,3e7,'cm/s','v = μE = 1000 × 30,000')
n(1242,2e-4/1e7*1e12,20,'ps','t = L/v = (2×10⁻⁴ cm)/(10⁷ cm/s)')
tau=n(1251,4/log(8/2.94),4,'µs','τ = Δt/ln(Δp₀/Δp) = 4 µs/ln(8/2.94)',.04)
ask(1252,'What excess hole density remains 8 µs after the pulse?')
n(1252,8e12*exp(-8/tau),1.08e12,'cm⁻³','Two equal time intervals multiply density by the same ratio twice. Δp = 8×10¹²(2.94/8)² cm⁻³',1e10)
ask(1261,'What is the steady excess electron density under low injection?')
n(1261,5e19*2e-6,1e14,'cm⁻³','At steady state Δn = Gτ = (5×10¹⁹)(2×10⁻⁶) cm⁻³')
ask(1262,'What is the steady excess electron density if the lifetime halves at fixed generation rate?')
n(1262,5e19*2e-6/2,5e13,'cm⁻³','Δn = Gτ/2 = (5×10¹⁹)(10⁻⁶) cm⁻³')
S=n(1271,(1/50e-6-1/80e-6)/(2*(1/.01-1/.02)),75,'cm/s','Subtract the rates to remove bulk loss. S = (20,000 − 12,500)/[2(1/0.01 − 1/0.02)]')
n(1272,1e6/(1/50e-6-2*S/.01),200,'µs','1/τbulk = 20,000 − 2(75)/0.01 = 5000 s⁻¹. Thus τbulk = 1/5000 s')
ask(1281,'Assuming independent loss mechanisms, what additional inverse lifetime explains the change?')
rate=n(1281,1/25e-6-1/100e-6,3e4,'s⁻¹','Δ(1/τ) = 1/(25 µs) − 1/(100 µs)')
ask(1282,'What lifetime would result if the added inverse lifetime from the new defect were halved?')
n(1282,1e6/(1/100e-6+rate/2),40,'µs','The original rate is 10,000 s⁻¹ and half the extra rate is 15,000 s⁻¹. τ = 1/(10,000 + 15,000) s')
ask(1291,'What is the ratio of the new recombination rate to the original rate on doubling excess density?')
n(1291,2**3,8,'','For R ∝ Δn³, R(2Δn)/R(Δn) = 2³')
ask(1292,'What is the ratio of the new effective lifetime to the original lifetime on doubling excess density?')
n(1292,2/2**3,.25,'','τeff = Δn/R, so the lifetime ratio is 2/2³')

