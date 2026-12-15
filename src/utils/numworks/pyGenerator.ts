export function getPythonScriptSource(): string {
  return `# STI2D & SCIENCES PACK (NumSolve + Physique-Chimie + Spe STI2D)
# Pour NumWorks Python (kandinsky + ion + math)

from kandinsky import fill_rect, draw_string
from ion import keydown, KEY_UP, KEY_DOWN, KEY_LEFT, KEY_RIGHT, KEY_OK, KEY_BACK, KEY_EXE, KEY_PLUS, KEY_TOOLBOX
from math import pi, sin, cos, atan, atan2, sqrt, exp, log10, fabs, ceil
from time import sleep

AMBER=(255,183,52); WHITE=(255,255,255); BLACK=(15,23,42); BG=(241,245,249)
SEL=(254,240,199); DARK=(30,41,59); MUTED=(100,116,139); BLUE=(29,78,216)
RED=(220,38,38); GREEN=(5,150,105); TEAL=(15,118,110); PURPLE=(109,40,217)
INDIGO=(67,56,202); BORDER=(203,213,225)
LBG=(34,54,50); LSTR=(41,64,59); TBG=(26,43,40); GOLD=(246,207,78); LBAR=(21,35,32)

HOME_CATS = [
  ("1. Mathematiques (NumSolve)", "Maths"),
  ("2. Physique-Chimie (1/T)", "Physique"),
  ("3. Specialites STI2D (ITEC/SIN/AC/EE)", "Specialite"),
  ("4. Solveur Univ. & TP", "Solveur"),
]

SPEC_CATS = [
  ("ITEC : BAME, Potence, Liaisons, RDM", "ITEC"),
  ("SIN : Ondes FM, CAN & IPv4 (ET)", "SIN"),
  ("AC : Paroi Rth, Poutres & RE2020", "AC"),
  ("EE : Chaine En., MCC & Thermo", "EE"),
]

CATS = [
  ("1. Mathematiques (NumSolve)", "Maths", (0,1,2,3)),
  ("2. Physique-Chimie (1/T)", "Physique", (4,5,6)),
  ("ITEC : BAME, Potence, Liaisons, RDM", "ITEC", (7,8,9,10,11)),
  ("SIN : Ondes FM, CAN & IPv4 (ET)", "SIN", (12,13,14)),
  ("AC : Paroi Rth, Poutres & RE2020", "AC", (15,16)),
  ("EE : Chaine En., MCC & TP 08-14", "EE", (17,18,19)),
  ("4. Solveur Univ. & TP", "Solveur", (20,21,22,23)),
]

MODS = [
  "1.1 2nd Degre & Tang. (NumSolve)", "1.2 Complexes z=a+ib & Trigo",
  "1.3 Derivees, Primitives, Exp/Ln", "1.4 Suites Arith./Geom. & Somme",
  "2.1 Meca, Energie Ec/Ep & Debit", "2.2 Elec U=RI, Diviseur & RC",
  "2.3 Son dB, Optique & Chimie", "3.1 BAME & PFS (Pont / 3F)",
  "3.2 Potence + Verin (F = p.S)", "3.3 11 Liaisons F6 & MacPherson",
  "3.4 RDM Flexion & Traction", "3.5 Frottement & ACV (10 Unites)",
  "4.1 Chaine Info & Ondes FM", "4.2 Codage, CAN & Shannon",
  "4.3 IPv4 (ET), Binaire & Bus", "5.1 Thermique Paroi Rth, U, Flux",
  "5.2 Poutres, Acoust. & RE2020", "5.3 Chaine En., MCC & Batteries",
  "5.4 Thermodynamique Q=mc.dT", "5.5 TP Energie (TP08 a TP14 bis)",
  "6.1 Solveur Equations + Unites", "6.2 TD Voiture F-City & SysML",
  "6.3 Definitions du cours (DS)", "6.4 Conversions & Constantes SI",
]

MOD_SHORT = [
  "2nd Deg.","Complex.","Deriv/Pr","Suites","Meca Ec","Elec RC","Son/Chim",
  "BAME/PFS","Potence","Liaisons","RDM","Frot/ACV","Ondes FM","CAN/Shan",
  "IPv4 ET","Paroi Rth","Pout/RE","MCC/Batt","Thermo Q","TP 08-14",
  "Eq+Unit","F-City","Cours DS","Unit.SI"
]

DERIVS = [
  "f(x)=k -> f'(x)=0", "f(x)=ax+b -> f'(x)=a", "f(x)=x^n -> n.x^(n-1)",
  "f(x)=1/x -> -1/x^2", "f(x)=sqrt(x) -> 1/(2sqrt(x))",
  "f(x)=e^(ax) -> a.e^(ax)", "f(x)=ln(x) -> 1/x", "f(x)=cos(ax+b) -> -a.sin(ax+b)"
]
PRIMS = [
  "k -> kx", "x^n -> x^(n+1)/(n+1)", "1/x -> ln(x)", "e^(ax) -> e^(ax)/a",
  "u'.e^u -> e^u", "u'/u -> ln|u|", "Int[a,b]f = F(b)-F(a)"
]
LIAISONS = [
  ("Encastrement","0 DDL",("X","Y","Z"),("L","M","N"),"2D:{X,Y|N}"),
  ("Pivot axe x","1 DDL",("X","Y","Z"),("0","M","N"),"2D:{X,Y|0}"),
  ("Glissiere x","1 DDL",("0","Y","Z"),("L","M","N"),"2D:{0,Y|N}"),
  ("Helicoidale","1 DDL",("X","Y","Z"),("L*","M","N"),"L*=+-p/(2pi)X"),
  ("Pivot gliss.","2 DDL",("0","Y","Z"),("0","M","N"),"2D:{0,Y|0}"),
  ("Spher.doigt","2 DDL",("X","Y","Z"),("0","0","N"),"2D:{X,Y|N}"),
  ("Appui plan","3 DDL",("X","0","0"),("0","M","N"),"2D:{0,Y|N}"),
  ("Rotule","3 DDL",("X","Y","Z"),("0","0","0"),"2D:{X,Y|0}"),
  ("Lin.rect.","4 DDL",("X","0","0"),("0","0","N"),"2D:{0,Y|0}"),
  ("Lin.annul.","4 DDL",("0","Y","Z"),("0","0","0"),"2D:{0,Y|0}"),
  ("Ponctuelle","5 DDL",("X","0","0"),("0","0","0"),"2D:{0,Y|0}"),
]
ACV = [
  "Energie prim. -> MJ","Ress. non ren -> kg Sb eq","Eau -> m3",
  "Effet serre -> kg CO2 eq","Acidification -> kg SO2 eq","Eutroph. -> kg PO4 3-",
  "Ozone -> kg CFC-11 eq","Oxyd. photo -> kg C2H4 eq","Tox hum. -> kg 1,4DCB","Ecotox -> kg 1,4DCB"
]

EQS = [
  ("Traction RDM","s=N/S",(("s",(("MPa",1e6),("Pa",1),("GPa",1e9))),("N",(("N",1),("kN",1000))),("S",(("mm2",1e-6),("cm2",1e-4),("m2",1)))),[120.0,24000.0,200.0]),
  ("Verin F=p.S","F=p*S",(("F",(("N",1),("kN",1000))),("p",(("bar",1e5),("MPa",1e6),("Pa",1))),("S",(("mm2",1e-6),("cm2",1e-4),("m2",1)))),[3015.9,6.0,5026.5]),
  ("Loi d'Ohm","U=R*I",(("U",(("V",1),("mV",1e-3))),("R",(("Ohm",1),("kOhm",1000))),("I",(("A",1),("mA",1e-3)))),[12.0,470.0,0.0255]),
  ("Puissance Elec","P=U*I",(("P",(("W",1),("kW",1000))),("U",(("V",1),("mV",1e-3))),("I",(("A",1),("mA",1e-3)))),[360.0,24.0,15.0]),
  ("Constante RC","tau=R*C",(("tau",(("s",1),("ms",1e-3))),("R",(("kOhm",1000),("Ohm",1))),("C",(("uF",1e-6),("mF",1e-3),("F",1)))),[0.47,10.0,47.0]),
  ("Energie Cinet.","Ec=0.5mv^2",(("Ec",(("kJ",1000),("J",1))),("m",(("kg",1),("g",1e-3),("t",1000))),("v",(("km/h",1/3.6),("m/s",1)))),[100.0,800.0,50.0]),
  ("Energie Potent.","Ep=mgh",(("Ep",(("kJ",1000),("J",1))),("m",(("kg",1),("g",1e-3))),("h",(("m",1),("cm",0.01)))),[9.81,100.0,10.0]),
  ("Thermique Paroi","Rth=e/lam",(("Rth",(("m2K/W",1),)),("e",(("cm",0.01),("m",1),("mm",0.001))),("lam",(("W/mK",1),))),[5.71,20.0,0.035]),
  ("Chaleur Q=mcdT","Q=m*c*dT",(("Q",(("kJ",1000),("J",1),("kWh",3.6e6))),("m",(("kg",1),("g",1e-3))),("c",(("J/kgK",1),)),("dT",(("K",1),))),[4185.0,50.0,4185.0,20.0]),
  ("Moles n=m/M","n=m/M",(("n",(("mol",1),("mmol",1e-3))),("m",(("g",1),("kg",1000))),("M",(("g/mol",1),))),[0.5,29.2,58.44]),
]

TP_EE = [
  ("1.TP08 Moteurs tri","Bobine A1-A2 | Puiss 1-2,3-4,5-6","NO 13-14|NF 21-22|F1 95-96/97-98","KM1=Q2./F1./S0.(S1+KM1)./KM2"),
  ("2.TP09 PAC R410A","Pu=0.34.Qv(m3/h).dT (x60 min->h)","COP=Pu/Pa=(H1-H4)/(H2-H1)","1-2Comp|2-3Cond|3-4Det|4-1Evap"),
  ("3.TP10 Eclairage","N=(E.a.b.d)/(eta.F.u) -> ceil()","500lx EN12464 | d:1.2/1.4/1.6","Oval Deb|Rect Inf|Losange 2 out"),
  ("4.TP11 Pompage","Phyd=P(Pa).Q(m3/s) 1bar=1e5Pa","Q(m3/s)=Q(L/h)/3600000 | H:10mCE","Crep/Clapet/Vessie/Pres 2-2.5b"),
  ("5.TP12 Volet/Hab.","KM1=/F1./haut.(sol.auto+I6./auto)","V=d/t=R.w >= 3cm/s | NF C18-510","B<=1000V: B0,B1,B2,B2V,BR"),
  ("6.TP13 Eolien/MAS","230/400V=>Etoile Y | g=(ns-n)/ns","P=v3.U.I.cosphi | Q=v3.U.I.sin","Pv=0.5.rho.S.V^3 | Betz 16/27"),
  ("7.TP14&14b PID/Pn","P:rapid|I:prec es=0|D:amortit A1","A1%=(Pic-Fin)/Fin.100|TM90|TPR","DE:4/2,5/2|SE:3/2|RDU echapp."),
]
TP_PRESETS = [
  [0.0,17.0,12.0,2500.0,165.0],
  [1.0,500.0,40.0,3600.0,0.80],
  [2.0,2.5,3600.0,650.0,25.0],
  [3.0,1.8,45.0,0.04,1.0],
  [4.0,36.0,2.0,1440.0,1500.0],
]

def draw_line(x0,y0,x1,y1,th,c):
  dx,sx = abs(x1-x0), 1 if x0<x1 else -1
  dy,sy = -abs(y1-y0), 1 if y0<y1 else -1
  err = dx+dy
  for _ in range(700):
    fill_rect(int(x0),int(y0),th,th,c)
    if x0==x1 and y0==y1: break
    e2=2*err
    if e2>=dy: err+=dy; x0+=sx
    if e2<=dx: err+=dx; y0+=sy

def draw_circle(cx,cy,r,th,c):
  x,y,err = r,0,1-r
  while x>=y:
    for px,py in ((cx+x,cy+y),(cx+y,cy+x),(cx-y,cy+x),(cx-x,cy+y),(cx-x,cy-y),(cx-y,cy-x),(cx+y,cy-x),(cx+x,cy-y)):
      fill_rect(px,py,th,th,c)
    y+=1
    if err<0: err+=2*y+1
    else: x-=1; err+=2*(y-x+1)

def wait_release():
  keys=(KEY_UP,KEY_DOWN,KEY_LEFT,KEY_RIGHT,KEY_OK,KEY_BACK,KEY_EXE,KEY_PLUS,KEY_TOOLBOX)
  while any(keydown(k) for k in keys): sleep(0.02)

def header(t,r=""):
  fill_rect(0,0,320,20,AMBER); draw_string(t,6,2,BLACK,AMBER)
  if r: draw_string(r,242,2,DARK,AMBER)

def ask_float(lbl,cur):
  fill_rect(0,195,320,45,DARK); draw_string("Saisie: "+lbl,8,200,AMBER,DARK)
  draw_string("Actuel: "+str(cur),8,218,WHITE,DARK)
  try:
    v = input(lbl+" ["+str(cur)+"] = ")
    return float(v) if v.strip()!="" else cur
  except Exception: return cur

def bin8(v):
  s=""
  for b in range(7,-1,-1): s += "1" if ((int(v)>>b)&1) else "0"
  return s

def solve_eq(eq_i, unk, si):
  if eq_i in (0,9):
    if unk==0: return si[1]/si[2] if si[2]!=0 else 0, "s=N/S"
    elif unk==1: return si[0]*si[2], "N=s*S"
    else: return si[1]/si[0] if si[0]!=0 else 0, "S=N/s"
  elif eq_i in (1,2,3,4):
    if unk==0: return si[1]*si[2], "y=a*b"
    elif unk==1: return si[0]/si[2] if si[2]!=0 else 0, "a=y/b"
    else: return si[0]/si[1] if si[1]!=0 else 0, "b=y/a"
  elif eq_i==5:
    if unk==0: return 0.5*si[1]*si[2]*si[2], "Ec=0.5mv^2"
    elif unk==1: return 2*si[0]/(si[2]*si[2]) if si[2]!=0 else 0, "m=2Ec/v^2"
    else: return sqrt(2*si[0]/si[1]) if si[1]>0 and si[0]>=0 else 0, "v=sqrt(2Ec/m)"
  elif eq_i==6:
    if unk==0: return si[1]*9.81*si[2], "Ep=mgh"
    elif unk==1: return si[0]/(9.81*si[2]) if si[2]!=0 else 0, "m=Ep/(gh)"
    else: return si[0]/(9.81*si[1]) if si[1]!=0 else 0, "h=Ep/(mg)"
  elif eq_i==7:
    if unk==0: return si[1]/si[2] if si[2]!=0 else 0, "Rth=e/lam"
    elif unk==1: return si[0]*si[2], "e=Rth*lam"
    else: return si[1]/si[0] if si[0]!=0 else 0, "lam=e/Rth"
  else:
    if unk==0: return si[1]*si[2]*si[3], "Q=m*c*dT"
    elif unk==1: return si[0]/(si[2]*si[3]) if si[2]*si[3]!=0 else 0, "m=Q/(c*dT)"
    elif unk==2: return si[0]/(si[1]*si[3]) if si[1]*si[3]!=0 else 0, "c=Q/(m*dT)"
    else: return si[0]/(si[1]*si[2]) if si[1]*si[2]!=0 else 0, "dT=Q/(m*c)"

def draw_home_glyph(tx, ty, idx, c):
  if idx==0:
    fill_rect(tx+11,ty+40,36,1,MUTED); fill_rect(tx+29,ty+11,1,34,MUTED)
    for i in range(16):
      u1=(i-8)/8.0; u2=(i-7)/8.0
      draw_line(tx+13+i*2,ty+39-int(24*u1*u1),tx+15+i*2,ty+39-int(24*u2*u2),2,c)
  elif idx==1:
    fill_rect(tx+11,ty+42,36,2,MUTED); fill_rect(tx+11,ty+13,2,31,MUTED)
    for i in range(16):
      draw_line(tx+13+i*2,ty+41-int(24*(1-exp(-4.0*i/16))),tx+15+i*2,ty+41-int(24*(1-exp(-4.0*(i+1)/16))),2,c)
  elif idx==2:
    fill_rect(tx+13,ty+13,13,13,c); fill_rect(tx+32,ty+13,13,13,GOLD)
    fill_rect(tx+13,ty+32,13,13,GOLD); fill_rect(tx+32,ty+32,13,13,c)
  else:
    draw_string("x=",tx+12,ty+20,c,TBG); fill_rect(tx+33,ty+22,10,12,c)

def draw_spec_glyph(tx, ty, idx, c):
  if idx==0:
    fill_rect(tx+11,ty+30,36,4,c)
    draw_line(tx+15,ty+34,tx+11,ty+43,2,c); draw_line(tx+15,ty+34,tx+19,ty+43,2,c)
    draw_line(tx+43,ty+34,tx+39,ty+43,2,c); draw_line(tx+43,ty+34,tx+47,ty+43,2,c)
    draw_line(tx+29,ty+12,tx+29,ty+29,2,GOLD)
  elif idx==1:
    fill_rect(tx+11,ty+26,8,2,c); fill_rect(tx+19,ty+16,2,12,c); fill_rect(tx+19,ty+16,10,2,c)
    fill_rect(tx+29,ty+16,2,12,c); fill_rect(tx+29,ty+26,10,2,c); fill_rect(tx+39,ty+16,2,12,c)
    draw_string("0101",tx+15,ty+34,GOLD,TBG)
  elif idx==2:
    fill_rect(tx+12,ty+14,8,28,MUTED); fill_rect(tx+22,ty+14,12,28,c); fill_rect(tx+36,ty+14,10,28,MUTED)
    draw_line(tx+14,ty+28,tx+44,ty+28,2,GOLD)
  else:
    draw_circle(tx+29,ty+26,11,2,c); draw_string("M",tx+24,ty+18,GOLD,TBG)
    fill_rect(tx+15,ty+42,28,4,GOLD)

def draw_tile(slot, total, lbl, glyph, sel, kind=2, gid=-1):
  if total==4: col,row = slot%2, slot//2; tx,ty = 66+col*130, 32+row*90
  elif total<=2: tx,ty = 66+slot*130, 76
  elif total==3: tx,ty = 34+slot*97, 76
  else: col,row = slot%3, slot//3; tx,ty = 34+col*97, 32+row*90
  bc = GOLD if sel else WHITE
  fill_rect(tx, ty, 58, 58, bc)
  fill_rect(tx+2, ty+2, 54, 54, TBG)
  if sel:
    draw_line(tx+57, ty-5, tx+59, ty-2, 2, GOLD)
    draw_line(tx+60, ty-3, tx+63, ty-5, 2, GOLD)
    draw_line(tx+60, ty+1, tx+63, ty+1, 2, GOLD)
  if kind==0: draw_home_glyph(tx, ty, gid, bc)
  elif kind==1: draw_spec_glyph(tx, ty, gid, bc)
  else: draw_string(glyph, tx+29-(len(glyph)*10)//2, ty+20, bc, TBG)
  draw_string(lbl, tx+29-(len(lbl)*7)//2, ty+62, bc, LBG)

def show_rows(rows, scr, edit_mode=False):
  for i,(k,v) in enumerate(rows[:5]):
    bg=SEL if (edit_mode and scr%len(rows)==i) else BG
    fill_rect(8,46+i*22,304,19,bg); draw_string(k+": "+str(v),12,48+i*22,BLACK,bg)

def run():
  lvl,home_i,spec_i,cat_i,sub_i,mod,tab,scr = 0,0,0,0,0,0,0,0
  force_full = True
  quad_v=[1.0,-3.0,2.0,2.0]; cpx_v=[1.0,1.732]; sui_v=[1.0,100.0,1.05,10.0]
  mec_v=[10.0,5.0,4.0]; el_v=[12.0,10.0,10.0,47.0]; pc_v=[5.84,58.44,0.5,3.0]
  bame_v=[0.0,15000.0,10500.0,10.0,3.0]; ver_v=[0.0,6.0,80.0,25.0,3015.9]
  pot_v=[0.0,2.4,1.2,30.0,1000.0]; rdm_v=[8.0,2.1,1200.0,50.0,120.0,210.0]
  frot_v=[10.0,19.0,0.35]; fm_v=[5000.0,3000.0,500.0]; can_v=[5.0,10.0,3.2,1000.0]
  ip_v=[192.0,168.0,1.0,45.0,24.0]; bin_v=[192.0,255.0]; th_v=[20.0,0.035,12.0,20.0]
  mcc_v=[2400.0,0.17,1.5,40.52,0.316]; bat_v=[72.0,200.0,80.0,3410.0]
  q_v=[150.0,4185.0,35.0,3600.0]; fc_v=[870.0,10.0,10.0,0.95]; cv_v=[10.0,2400.0,210.0,10.0]
  tp_v=[0.0,17.0,12.0,2500.0,165.0]
  eq_i, eq_unk = 0, 0
  eq_vals = list(EQS[0][3]); eq_uidx = [0,0,0,0]

  while True:
    if force_full:
      if lvl < 3: fill_rect(0,0,320,240,LBG)
      else: fill_rect(0,0,320,240,WHITE)
      if lvl==0:
        draw_string("Applications",16,4,GOLD,LBG); fill_rect(16,20,88,2,GOLD)
        draw_string("STI2D & Sciences",184,5,WHITE,LBG)
        for i,hc in enumerate(HOME_CATS): draw_tile(i,4,hc[1],"",i==home_i,0,i)
        fill_rect(0,214,320,26,LBAR); draw_string(HOME_CATS[home_i][0],10,219,GOLD,LBAR)
      elif lvl==1:
        draw_string("Specialite STI2D",16,4,GOLD,LBG); fill_rect(16,20,114,2,GOLD)
        draw_string("BACK: Menu",232,5,WHITE,LBG)
        for i,sc in enumerate(SPEC_CATS): draw_tile(i,4,sc[1],"",i==spec_i,1,i)
        fill_rect(0,214,320,26,LBAR); draw_string(SPEC_CATS[spec_i][0],10,219,GOLD,LBAR)
      elif lvl==2:
        subs = CATS[cat_i][2]
        draw_string(CATS[cat_i][1],16,4,GOLD,LBG); fill_rect(16,20,96,2,GOLD)
        draw_string("BACK: Spe." if 2<=cat_i<=5 else "BACK: Menu",230,5,WHITE,LBG)
        for i,m_id in enumerate(subs): draw_tile(i,len(subs),MOD_SHORT[m_id],MOD_SHORT[m_id][:3],i==sub_i,2,-1)
        fill_rect(0,214,320,26,LBAR); draw_string(MODS[subs[sub_i]],10,219,GOLD,LBAR)
      else:
        header(MODS[mod],"BACK")
        tabs = ["Cours","Formules","Calcul"]
        if mod==0: tabs=["Etapes","Graphe","Regler"]
        elif mod==1: tabs=["Etapes","Argand","Regler"]
        elif mod==2: tabs=["Derivees","Primit.","Exp/Ln"]
        elif mod==3: tabs=["Formules","Calcul","Etapes"]
        elif mod==4: tabs=["Formules","Calc.Ec","Fluides"]
        elif mod==5: tabs=["Lois","Courbe RC","Calc.RC"]
        elif mod==6: tabs=["Son/Opt","Chimie","Calc.PC"]
        elif mod==7: tabs=["Methode","Ex.BAME","Calc.AB"]
        elif mod==8: tabs=["Schemas","Verin","Potence"]
        elif mod==9: tabs=["Schema","Torseur","Cas 2D"]
        elif mod==10: tabs=["Formules","Young E","Calc.RDM"]
        elif mod==11: tabs=["Coulomb","10 ACV","Calc.Fr"]
        elif mod==12: tabs=["Ondes FM","Formules","Calc.FM"]
        elif mod==13: tabs=["Codage","Escalier","Calc.CAN"]
        elif mod==14: tabs=["Log/Bus","IPv4 ET","Bin/Hex"]
        elif mod==15: tabs=["Rth/Prof","Isolants","Calc.Th"]
        elif mod==16: tabs=["Poutres","Acoust.","RE2020"]
        elif mod==17: tabs=["Chaine","Batt/PV","Calc.MCC"]
        elif mod==18: tabs=["Chaleur","Carnot","Calc.Q"]
        elif mod==19: tabs=["TP 08-14","Normes","Schemas","Calc.TP"]
        elif mod==20: tabs=["Solveur","Catalog.","Etapes"]
        elif mod==21: tabs=["F-City","SysML","Calc.TP"]
        elif mod==22: tabs=["Ondes","Meca","En/PC"]
        elif mod==23: tabs=["Tab.SI","Const.","Convert"]
        tw = 320//len(tabs)
        for ti,tl in enumerate(tabs):
          bg = WHITE if ti==tab else BG
          fill_rect(ti*tw,20,tw,20,bg); draw_string(tl,ti*tw+6,23,BLACK if ti==tab else MUTED,bg)
        fill_rect(0,40,320,1,BORDER)
        if mod==0:
          a,b,c,x0 = quad_v; D = b*b-4*a*c
          if tab==0:
            fill_rect(8,46,304,22,SEL); draw_string("%.2gx^2+%.2gx+%.2g=0"%(a,b,c),12,50,INDIGO,SEL)
            draw_string("1) Delta = b^2-4ac = %.4g"%D,12,76,BLACK,WHITE)
            if a!=0 and D>=0:
              r1,r2 = (-b-sqrt(D))/(2*a), (-b+sqrt(D))/(2*a)
              draw_string("2) x1=%.3g | x2=%.3g"%(r1,r2),12,102,BLUE,WHITE)
            elif a!=0:
              draw_string("2) z=%.2g+-i.%.2g"%(-b/(2*a),sqrt(-D)/abs(2*a)),12,102,RED,WHITE)
            al = -b/(2*a) if a!=0 else 0; be = a*al*al+b*al+c
            fill_rect(8,150,304,60,DARK); draw_string("3) Sommet S(%.2g ; %.2g)"%(al,be),12,162,AMBER,DARK)
            draw_string("Tang. x0=%.1f: y'=%.2g"%(x0,2*a*x0+b),12,184,WHITE,DARK)
          elif tab==1:
            fill_rect(8,44,304,132,BG); al=-b/(2*a) if a!=0 else 0
            xm,xM = al-4,al+4
            ys=[a*(xm+(xM-xm)*i/60)**2+b*(xm+(xM-xm)*i/60)+c for i in range(61)]+[0]
            ym,yM=min(ys),max(ys)
            if yM-ym<2: yM=ym+2
            px0=py0=None
            for i in range(81):
              x=xm+(xM-xm)*i/80; y=a*x*x+b*x+c
              px=int(12+296*i/80); py=int(172-124*(y-ym)/(yM-ym))
              if px0 is not None: draw_line(px0,py0,px,py,2,INDIGO)
              px0,py0=px,py
            fill_rect(8,180,304,36,DARK); draw_string("Delta=%.3g | S_x=%.2g"%(D,al),14,190,AMBER,DARK)
          else: show_rows(list(zip(("a","b","c","x0"),quad_v)),scr,True)
        elif mod==1:
          re,im = cpx_v; r=sqrt(re*re+im*im); th=atan2(im,re)
          if tab==0:
            draw_string("z = %.3g + i.%.3g"%(re,im),12,50,INDIGO,WHITE)
            draw_string("1) |z| = %.4g"%r,12,78,BLACK,WHITE)
            draw_string("2) arg = %.3g rad (%.1f deg)"%(th,th*180/pi),12,106,BLUE,WHITE)
            fill_rect(8,148,304,54,DARK); draw_string("3) z = %.3g.e^(i.%.2g)"%(r,th),14,166,AMBER,DARK)
          elif tab==1:
            fill_rect(8,44,148,132,BG); cx,cy=82,110; draw_circle(cx,cy,44,1,BORDER)
            if r>1e-9: draw_line(cx,cy,int(cx+re/r*44),int(cy-im/r*44),2,RED)
            draw_string("0  : c=1  s=0",164,56,DARK,WHITE); draw_string("pi/6:v3/2 1/2",164,80,DARK,WHITE)
            draw_string("pi/4:v2/2 v2/2",164,104,DARK,WHITE); draw_string("pi/3:1/2 v3/2",164,128,DARK,WHITE)
          else: show_rows(list(zip(("Re(z) a","Im(z) b"),cpx_v)),scr,True)
        elif mod==2:
          lst = DERIVS if tab==0 else PRIMS if tab==1 else ["e^(a+b)=e^a.e^b","ln(ab)=lna+lnb","y=e^x <=> x=lny","Tang: f'(a)(x-a)+f(a)"]
          for i in range(min(6,len(lst))):
            bg=SEL if scr%len(lst)==i else BG; fill_rect(8,46+i*26,304,23,bg); draw_string(lst[i],12,49+i*26,BLACK,bg)
        elif mod==3:
          is_g,u0,rq,n = int(sui_v[0]),sui_v[1],sui_v[2],int(sui_v[3])
          if tab==0:
            draw_string("Arith: un = u0 + n.r",12,56,BLUE,WHITE); draw_string("Som: S = (n+1)(u0+un)/2",12,86,DARK,WHITE)
            draw_string("Geom: un = u0 . q^n",12,124,RED,WHITE); draw_string("Som: S = u0(1-q^(n+1))/(1-q)",12,154,DARK,WHITE)
          elif tab==1:
            show_rows(list(zip(("Type(0Ar/1Ge)","u0","Raison r/q","Rang n"),sui_v)),scr,True)
            un=(u0*(rq**n)) if is_g else (u0+n*rq)
            sn=(u0*(1-rq**(n+1))/(1-rq) if is_g and abs(1-rq)>1e-9 else (n+1)*(u0+un)/2)
            fill_rect(8,162,304,50,DARK); draw_string("u%d = %.4g"%(n,un),12,168,AMBER,DARK); draw_string("Somme = %.5g"%sn,12,188,WHITE,DARK)
          else:
            draw_string("1) %s | u0=%.3g, rq=%.3g"%("Geom" if is_g else "Arith",u0,rq),12,56,BLUE,WHITE)
            draw_string("2) Calcul au rang n=%d"%n,12,92,BLACK,WHITE)
        elif mod==4:
          if tab==0:
            draw_string("Ec = 0.5.m.v^2 | Ep = m.g.h",12,56,BLUE,WHITE); draw_string("Em = Ec + Ep | W = F.d.cos(a)",12,92,DARK,WHITE)
          elif tab==1:
            show_rows(list(zip(("m(kg)","v(m/s)","h(m)"),mec_v)),scr,True)
            ec=0.5*mec_v[0]*mec_v[1]**2; ep=mec_v[0]*9.81*mec_v[2]
            fill_rect(8,158,304,52,DARK); draw_string("Ec=%.1fJ Ep=%.1fJ"%(ec,ep),12,168,AMBER,DARK); draw_string("Em=%.1fJ"%(ec+ep),12,188,WHITE,DARK)
          else: draw_string("Qv = S.v | p_tot = p0 + rho.g.h",12,68,BLUE,WHITE); draw_string("Eau: rho=1000 kg/m3",12,104,DARK,WHITE)
        elif mod==5:
          if tab==0: draw_string("U=R.I | Us=Ue.R2/(R1+R2)",12,60,BLUE,WHITE); draw_string("tau = R.C | 5*tau -> 99%",12,96,RED,WHITE)
          elif tab==1:
            tau = el_v[1]*1000*el_v[3]*1e-6*1000
            fill_rect(8,44,304,124,BG); px0,py0=28,154
            for i in range(1,61):
              px=28+int(260*i/60); py=154-int(96*(1-exp(-5*i/60)))
              draw_line(px0,py0,px,py,2,BLUE); px0,py0=px,py
            fill_rect(8,174,304,40,DARK); draw_string("tau=R1.C=%.1fms | 5tau=%.1fms"%(tau,5*tau),14,186,AMBER,DARK)
          else:
            show_rows(list(zip(("Ue(V)","R1(kOhm)","R2(kOhm)","C(uF)"),el_v)),scr,True)
            us=el_v[0]*el_v[2]/(el_v[1]+el_v[2]) if el_v[1]+el_v[2]>0 else 0
            fill_rect(8,162,304,50,DARK); draw_string("Us=%.3fV | tau=%.1fms"%(us,el_v[1]*el_v[3]),12,174,AMBER,DARK)
        elif mod==6:
          if tab==0: draw_string("L=10.log(I/I0) | n1.sin(i1)=n2.sin(i2)",12,60,BLUE,WHITE); draw_string("v=lambda.f | E=h.nu",12,96,DARK,WHITE)
          elif tab==1: draw_string("n=m/M | C=n/V | pH=-log([H3O+])",12,60,TEAL,WHITE); draw_string("C1.V1 = C2.V2 (dilution)",12,96,DARK,WHITE)
          else:
            show_rows(list(zip(("m(g)","M(g/mol)","V(L)","pH"),pc_v)),scr,True)
            n=pc_v[0]/pc_v[1] if pc_v[1]>0 else 0; c=n/pc_v[2] if pc_v[2]>0 else 0
            fill_rect(8,162,304,50,DARK); draw_string("n=%.3fmol | C=%.3fmol/L"%(n,c),12,168,AMBER,DARK); draw_string("[H3O+]=%.2e mol/L"%(10**(-pc_v[3])),12,188,WHITE,DARK)
        elif mod==7:
          if tab==0: draw_string("1.Isoler | 2.Dist P | 3.Contact",12,56,BLUE,WHITE); draw_string("4.Tab BAME | 5.PFS SumF=0 SumM=0",12,88,DARK,WHITE)
          elif tab==1:
            fill_rect(12,50,296,4,DARK); draw_line(40,54,40,70,2,BLUE); draw_line(280,54,280,70,2,BLUE); draw_line(110,44,110,70,2,RED)
            draw_string("P=15000N a=3m L=10m",12,86,DARK,WHITE); draw_string("A(0)=10500N | B(1)=4500N",12,114,BLUE,WHITE)
          else:
            show_rows(list(zip(("Inc(0AB/1P)","P(N)","A(N)","L(m)","a(m)"),bame_v)),scr,True)
            B=bame_v[1]*bame_v[4]/bame_v[3] if bame_v[3]>0 else 0; A=bame_v[1]-B
            fill_rect(8,166,304,46,DARK); draw_string("A=%.1fN | B=%.1fN"%(A,B),12,178,AMBER,DARK)
        elif mod==8:
          if tab==0:
            fill_rect(20,50,8,94,PURPLE); draw_string("0",8,52,PURPLE,WHITE)
            fill_rect(28,84,180,6,TEAL); draw_line(28,54,116,84,3,RED)
            draw_line(116,84,208,114,1,RED); draw_line(208,90,208,124,2,BLACK)
            draw_line(28,87,208,114,1,BLUE); draw_line(28,87,74,94,2,BLUE)
            draw_string("Fv(DB) | A(AI) | I concour.",12,140,RED,WHITE)
            draw_string("P=1kN en C | Tri P+Fv+A=0",12,166,BLUE,WHITE)
          elif tab==1:
            show_rows(list(zip(("Inc(0F/1p)","p(bar)","D(mm)","d(mm)","F(N)"),ver_v)),scr,True)
            S=pi*(ver_v[2]/2)**2; F=ver_v[1]*0.1*S
            fill_rect(8,166,304,46,DARK); draw_string("S=%.0fmm2 | F=%.1fN"%(S,F),12,178,AMBER,DARK)
          else:
            show_rows(list(zip(("Inc","L_AC(m)","d_AB(m)","alp(deg)","P(N)"),pot_v)),scr,True)
            Fv=(pot_v[4]*pot_v[1])/(pot_v[2]*sin(pot_v[3]*pi/180)) if pot_v[2]*sin(pot_v[3]*pi/180)>0 else 0
            fill_rect(8,166,304,46,DARK); draw_string("F_verin = %.1f N"%Fv,12,178,AMBER,DARK)
        elif mod==9:
          l=LIAISONS[scr%11]
          draw_string("%d/11 %s (%s)"%(scr%11+1,l[0],l[1]),12,50,BLUE,WHITE)
          draw_string("Forces: "+",".join(l[2])+" | Mom: "+",".join(l[3]),12,86,BLACK,WHITE)
          draw_string(l[4],12,122,RED,WHITE)
        elif mod==10:
          if tab==0: draw_string("Traction: sig=N/S <= Re/s",12,56,BLUE,WHITE); draw_string("Flexion: sig=Mfz/IGz*y | IGz=bh^3/12",12,92,DARK,WHITE)
          elif tab==1: draw_string("Acier E=210 GPa | Alu E=70 GPa",12,56,BLUE,WHITE); draw_string("Bois E=12 GPa | Beton E=30 GPa",12,92,DARK,WHITE)
          else:
            show_rows(list(zip(("L(m)","a(m)","P(N)","b(mm)","h(mm)"),rdm_v)),scr,True)
            igz=(rdm_v[3]*(rdm_v[4]**3))/12.0; mmax=rdm_v[2]*rdm_v[1]*(rdm_v[0]-rdm_v[1])/rdm_v[0] if rdm_v[0]>0 else 0
            sig=(mmax*1000.0*(rdm_v[4]/2.0))/igz if igz>0 else 0
            fill_rect(8,166,304,46,DARK); draw_string("Mmax=%.1fNm | sig=%.2fMPa"%(mmax,sig),12,178,AMBER,DARK)
        elif mod==11:
          if tab==0: draw_string("Adherence: T/N <= mu = tan(phi0)",12,60,BLUE,WHITE)
          elif tab==1:
            for i in range(6): bg=SEL if scr%6==i else BG; fill_rect(8,46+i*25,304,22,bg); draw_string(ACV[(scr+i)%10],12,48+i*25,BLACK,bg)
          else:
            show_rows(list(zip(("Masse(kg)","Angle(deg)","Mu"),frot_v)),scr,True)
            P=frot_v[0]*9.81; N=P*cos(frot_v[1]*pi/180); T=P*sin(frot_v[1]*pi/180)
            fill_rect(8,158,304,52,DARK); draw_string("T=%.1fN Tmax=%.1fN -> %s"%(T,frot_v[2]*N,"OK" if T<=frot_v[2]*N else "GLISSE"),12,174,AMBER,DARK)
        elif mod==12:
          if tab==0:
            for i in range(180):
              draw_line(20+i,100-int(20*sin(i*0.1)),21+i,100-int(20*sin((i+1)*0.1)),2,BLUE)
            draw_string("ACQUERIR -> TRAITER -> COMM.",12,150,DARK,WHITE)
          elif tab==1: draw_string("fp=(f1+f2)/2 | df=(f1-f2)/2 | m=df/fm",12,68,BLUE,WHITE)
          else:
            show_rows(list(zip(("f1(Hz)","f2(Hz)","fm(Hz)"),fm_v)),scr,True)
            fp=(fm_v[0]+fm_v[1])/2; df=abs(fm_v[0]-fm_v[1])/2
            fill_rect(8,158,304,52,DARK); draw_string("fp=%.0fHz df=%.0fHz m=%.2f"%(fp,df,df/fm_v[2] if fm_v[2]>0 else 0),12,174,AMBER,DARK)
        elif mod==13:
          if tab==0: draw_string("q = Umax/2^n | Shannon fe >= 2.fmax",12,64,BLUE,WHITE)
          elif tab==1:
            for s in range(6): fill_rect(30+s*40,160-s*18,40,3,RED)
            draw_string("Quantification +- q/2",12,184,DARK,WHITE)
          else:
            show_rows(list(zip(("Umax(V)","Bits n","Umes(V)","fmax(Hz)"),can_v)),scr,True)
            lv=2**can_v[1]; q=can_v[0]/lv
            fill_rect(8,162,304,50,DARK); draw_string("q=%.2fmV Code=%d fe>=%.0fHz"%(q*1000,int(can_v[2]/q+0.5),2*can_v[3]),12,174,AMBER,DARK)
        elif mod==14:
          if tab==1:
            lbls=["Oct1","Oct2","Oct3","Oct4","CIDR /n"]
            for i in range(5):
              bg=SEL if scr%5==i else BG; fill_rect(8,44+i*20,304,18,bg); draw_string("%s: %d"%(lbls[i],int(ip_v[i])),12,45+i*20,BLACK,bg)
            c=max(1,min(30,int(ip_v[4]))); ip=((int(ip_v[0])&255)<<24)|((int(ip_v[1])&255)<<16)|((int(ip_v[2])&255)<<8)|(int(ip_v[3])&255)
            msk=(0xFFFFFFFF<<(32-c))&0xFFFFFFFF; net=ip&msk
            fill_rect(8,148,304,68,DARK)
            draw_string("Net:%d.%d.%d.%d/%d H=%d"%(net>>24,(net>>16)&255,(net>>8)&255,net&255,c,(1<<(32-c))-2),10,152,AMBER,DARK)
            draw_string("IP :"+bin8(ip>>24)+"."+bin8(ip>>16)+"."+bin8(ip>>8)+"."+bin8(ip),10,174,WHITE,DARK)
            draw_string("ET :"+bin8(net>>24)+"."+bin8(net>>16)+"."+bin8(net>>8)+"."+bin8(net),10,195,SEL,DARK)
          elif tab==2:
            for i,l in enumerate(("Val A","Val B")):
              bg=SEL if scr%2==i else BG; fill_rect(8,48+i*24,304,21,bg); draw_string("%s: %d"%(l,int(bin_v[i])),14,50+i*24,BLACK,bg)
            va,vb=int(bin_v[0])&255,int(bin_v[1])&255
            fill_rect(8,104,304,108,DARK)
            draw_string("A: "+bin8(va)+" 0x%02X (%d)"%(va,va),12,110,WHITE,DARK)
            draw_string("B: "+bin8(vb)+" 0x%02X (%d)"%(vb,vb),12,134,WHITE,DARK)
            draw_string("ET : "+bin8(va&vb)+" (%d)"%(va&vb),12,160,AMBER,DARK)
            draw_string("OU : "+bin8(va|vb)+" XOR:"+bin8(va^vb),12,184,SEL,DARK)
          else:
            draw_string("I2C: SDA/SCL | SPI: 4 fils | UART",12,62,BLUE,WHITE)
            draw_string("PWM: Umoy = alpha.Umax",12,96,RED,WHITE)
        elif mod in (15,16,17,18):
          if mod==15:
            if tab<2: draw_string("Rth=e/lam | U=1/Rtot | Phi=U.S.dT",12,68,BLUE,WHITE)
            else:
              show_rows(list(zip(("e(cm)","lam(W/mK)","S(m2)","dT(K)"),th_v)),scr,True)
              r=(th_v[0]/100.0)/th_v[1]+0.17; phi=(th_v[2]*th_v[3])/r
              fill_rect(8,162,304,50,DARK); draw_string("R=%.2f U=%.2f Phi=%.1fW"%(r,1/r,phi),12,174,AMBER,DARK)
          elif mod==16: draw_string("RE2020: Bbio / Cep | Acoust: +3dB = x2",12,68,BLUE,WHITE)
          elif mod==17:
            if tab<2: draw_string("ALIMENTER-DISTRIBUER-CONVERTIR-TRANS.",12,68,BLUE,WHITE)
            else:
              show_rows(list(zip(("N(tr/m)","C(Nm)","R(Ohm)","K(mNm/A)","k"),mcc_v)),scr,True)
              w=2*pi*mcc_v[0]/60; i=mcc_v[1]/(mcc_v[3]/1000.0); u=(mcc_v[3]/1000.0)*w+mcc_v[2]*i
              fill_rect(8,166,304,46,DARK); draw_string("U=%.1fV I=%.2fA Pu=%.0fW"%(u,i,mcc_v[1]*w),12,178,AMBER,DARK)
          else:
            if tab<2: draw_string("Q = m.c.dT | Carnot: eta = 1 - Tf/Tc",12,68,BLUE,WHITE)
            else:
              show_rows(list(zip(("m(kg)","c(J/kgK)","dT(K)","dt(s)"),q_v)),scr,True)
              q=q_v[0]*q_v[1]*q_v[2]
              fill_rect(8,162,304,50,DARK); draw_string("Q=%.1fkJ P=%.2fkW"%(q/1000,q/q_v[3]/1000),12,174,AMBER,DARK)
        elif mod==19:
          if tab==0:
            t=TP_EE[scr%7]
            fill_rect(8,46,304,20,SEL); draw_string(t[0]+" (%d/7)"%(scr%7+1),12,48,BLACK,SEL)
            fill_rect(8,72,304,32,BG); draw_string(t[1],12,78,BLACK,BG)
            fill_rect(8,108,304,32,BG); draw_string(t[2],12,114,BLUE,BG)
            fill_rect(8,144,304,32,SEL); draw_string(t[3],12,150,DARK,SEL)
          elif tab==1:
            draw_string("TP08:Q1/Q2 a vide,T1 230->24V",12,52,BLUE,WHITE)
            draw_string("TP09:230V->Pont->Ondul. Inv.",12,82,DARK,WHITE)
            draw_string("TP12:NF C18-510 B0,B1,B2,B2V,BR",12,112,RED,WHITE)
            draw_string("TP14b:RDU sur echapp. | 4-20mA",12,142,TEAL,WHITE)
          elif tab==2:
            draw_string("R410A:1-2Cp|2-3Cd|3-4Det|4-1Ev",12,56,TEAL,WHITE)
            draw_string("PID:P(rap)|I(es=0)|D(amort A1)",12,92,BLUE,WHITE)
            draw_string("2sens:inv 2ph + meca + 21-22NF",12,128,RED,WHITE)
          else:
            tm=int(tp_v[0])%5
            lbls=[("Mode 0..4",tp_v[0]),("P1",tp_v[1]),("P2",tp_v[2]),("P3",tp_v[3]),("P4",tp_v[4])]
            show_rows(lbls,scr,True)
            fill_rect(8,162,304,50,DARK)
            if tm==0:
              qvh=tp_v[1]*60; pu=0.34*qvh*tp_v[2]
              draw_string("TP09 Qv=%.0fm3/h Pu=%.0fW"%(qvh,pu),12,168,AMBER,DARK)
              draw_string("COP=%.2f (+:TP)"%(pu/tp_v[3] if tp_v[3]>0 else 0),12,188,WHITE,DARK)
            elif tm==1:
              den=tp_v[4]*tp_v[3]*0.98; nx=(tp_v[1]*tp_v[2]*1.4)/den if den>0 else 0
              draw_string("TP10 Nex=%.2f -> N=%d"%(nx,ceil(nx)),12,168,AMBER,DARK)
              draw_string("Ptot(36W)=%dW (+:TP)"%(ceil(nx)*36),12,188,WHITE,DARK)
            elif tm==2:
              ph=(tp_v[1]*1e5)*(tp_v[2]/3600000.0)
              draw_string("TP11 Phyd=%.1fW eta=%.1f%%"%(ph,100*ph/tp_v[3] if tp_v[3]>0 else 0),12,168,AMBER,DARK)
              draw_string("Hmax=%.1f mCE (+:TP)"%(tp_v[1]*10),12,188,WHITE,DARK)
            elif tm==3:
              vc=(tp_v[1]/tp_v[2])*100 if tp_v[2]>0 else 0
              draw_string("TP12 V=%.2fcm/s %s"%(vc,"OK" if vc>=3 else "<3"),12,168,AMBER,DARK)
              draw_string("Vrot=%.1fcm/s (+:TP)"%(tp_v[3]*tp_v[4]*100),12,188,WHITE,DARK)
            else:
              vms=tp_v[1]/3.6; pv=0.5*1.225*pi*tp_v[2]*tp_v[2]*(vms**3)
              g=((tp_v[4]-tp_v[3])/tp_v[4]*100) if tp_v[4]>0 else 0
              draw_string("TP13 Pv=%.0fW Betz=%.0fW"%(pv,pv*16/27),12,168,AMBER,DARK)
              draw_string("g=%.1f%% %s (+:TP)"%(g,"Gen" if g<0 else "Mot"),12,188,WHITE,DARK)
        elif mod==20:
          eq=EQS[eq_i]; nv=len(eq[2]); unk=eq_unk%nv
          si=[eq_vals[i]*eq[2][i][1][eq_uidx[i]%len(eq[2][i][1])][1] for i in range(nv)]
          res_si,iso = solve_eq(eq_i,unk,si)
          u_out = eq[2][unk][1][eq_uidx[unk]%len(eq[2][unk][1])]
          res_d = res_si/u_out[1]
          if tab==0:
            nr=nv+1; sel=scr%nr
            bg=SEL if sel==0 else BG; fill_rect(8,44,304,19,bg); draw_string("Inconnue: "+eq[2][unk][0]+" (OK=chg)",12,46,INDIGO,bg)
            ri=1
            for v in range(nv):
              if v==unk: continue
              bg=SEL if sel==ri else BG; uo=eq[2][v][1][eq_uidx[v]%len(eq[2][v][1])]
              fill_rect(8,44+ri*21,304,19,bg); draw_string("%s=%.4g [%s]"%(eq[2][v][0],eq_vals[v],uo[0]),12,46+ri*21,BLACK,bg); ri+=1
            bg=SEL if sel==nv else BG; fill_rect(8,44+nv*21,304,19,bg); draw_string("Unite rep: [%s] (+ chg)"%u_out[0],12,46+nv*21,BLUE,bg)
            fill_rect(8,156,304,60,DARK); draw_string(iso,12,162,AMBER,DARK); draw_string("%s = %.5g %s"%(eq[2][unk][0],res_d,u_out[0]),12,184,WHITE,DARK)
          elif tab==1:
            st=max(0,(scr%len(EQS))-5)
            for i in range(6):
              idx=st+i
              if idx<len(EQS):
                bg=SEL if idx==scr%len(EQS) else BG; fill_rect(8,46+i*25,304,22,bg); draw_string(EQS[idx][0]+": "+EQS[idx][1],12,49+i*25,BLACK,bg)
          else:
            draw_string("1) Loi: "+eq[1],12,56,BLACK,WHITE); draw_string("2) Isoler: "+iso,12,86,BLUE,WHITE)
            draw_string("3) Res = %.5g %s"%(res_d,u_out[0]),12,118,RED,WHITE)
        elif mod==21:
          if tab<2: draw_string("F-City k=0.1005 | SysML req/bdd/ibd",12,68,BLUE,WHITE)
          else:
            show_rows(list(zip(("m(kg)","Pente(%)","V(km/h)","etaT"),fc_v)),scr,True)
            kr=0.1005; R=0.278; al=atan(fc_v[1]/100); v=fc_v[2]/3.6; fa=0.5*1.2*v*v*0.37*2.1
            tr=0.0104*fc_v[0]*9.81*cos(al)+R*fc_v[0]*9.81*sin(al)+R*fa
            fill_rect(8,162,304,50,DARK); draw_string("Tr=%.1fNm Tm=%.2fNm"%(tr,tr*kr/fc_v[3]),12,174,AMBER,DARK)
        elif mod==22: draw_string("Ondes | BAME/PFS | RDM | ACV | RC",12,68,BLUE,WHITE)
        else:
          if tab<2: draw_string("1m/s=3.6km/h | 1GPa=1000MPa | 1kWh=3.6MJ",12,68,BLUE,WHITE)
          else:
            show_rows(list(zip(("km/h","tr/min","GPa","Pente%"),cv_v)),scr,True)
            fill_rect(8,162,304,50,DARK); draw_string("%.2fm/s | %.1frd/s | %.0fMPa"%(cv_v[0]/3.6,2*pi*cv_v[1]/60,cv_v[2]*1000),12,174,AMBER,DARK)
      force_full=False

    while True:
      if keydown(KEY_DOWN):
        if lvl==0: home_i=(home_i+2)%4
        elif lvl==1: spec_i=(spec_i+2)%4
        elif lvl==2:
          cnt=len(CATS[cat_i][2]); cols=2 if cnt==4 else (cnt if cnt<=3 else 3)
          if cnt>cols:
            sub_i=(sub_i+cols) if sub_i+cols<cnt else (sub_i%cols)
            if sub_i>=cnt: sub_i=cnt-1
        else: scr+=1
        force_full=True; wait_release(); break
      if keydown(KEY_UP):
        if lvl==0: home_i=(home_i+2)%4
        elif lvl==1: spec_i=(spec_i+2)%4
        elif lvl==2:
          cnt=len(CATS[cat_i][2]); cols=2 if cnt==4 else (cnt if cnt<=3 else 3)
          if cnt>cols:
            sub_i=(sub_i-cols) if sub_i>=cols else (sub_i+cols if sub_i+cols<cnt else sub_i)
        elif scr>0: scr-=1
        force_full=True; wait_release(); break
      if keydown(KEY_LEFT):
        if lvl==0: home_i=(home_i-1)%4
        elif lvl==1: spec_i=(spec_i-1)%4
        elif lvl==2: sub_i=(sub_i-1)%len(CATS[cat_i][2])
        else: tab=(tab-1)%(4 if mod==19 else 3); scr=0
        force_full=True; wait_release(); break
      if keydown(KEY_RIGHT):
        if lvl==0: home_i=(home_i+1)%4
        elif lvl==1: spec_i=(spec_i+1)%4
        elif lvl==2: sub_i=(sub_i+1)%len(CATS[cat_i][2])
        else: tab=(tab+1)%(4 if mod==19 else 3); scr=0
        force_full=True; wait_release(); break
      if keydown(KEY_BACK) and lvl>0:
        if lvl==2: lvl=1 if 2<=cat_i<=5 else 0
        else: lvl-=1
        scr=0; force_full=True; wait_release(); break
      if lvl==3 and mod==19 and tab==3 and (keydown(KEY_PLUS) or keydown(KEY_TOOLBOX)):
        nm=(int(tp_v[0])+1)%5; tp_v=list(TP_PRESETS[nm]); force_full=True; wait_release(); break
      if lvl==3 and mod==20 and tab==0 and (keydown(KEY_PLUS) or keydown(KEY_TOOLBOX)):
        eq=EQS[eq_i]; nv=len(eq[2]); sel=scr%(nv+1); unk=eq_unk%nv
        if sel==nv: eq_uidx[unk]=(eq_uidx[unk]+1)%len(eq[2][unk][1])
        elif sel>=1:
          ri=1
          for v in range(nv):
            if v==unk: continue
            if ri==sel: eq_uidx[v]=(eq_uidx[v]+1)%len(eq[2][v][1]); break
            ri+=1
        force_full=True; wait_release(); break
      if keydown(KEY_OK) or keydown(KEY_EXE):
        wait_release()
        if lvl==0:
          if home_i==2: lvl=1; spec_i=0
          else: cat_i=0 if home_i==0 else (1 if home_i==1 else 6); lvl=2; sub_i=0
          force_full=True; break
        elif lvl==1: cat_i=2+spec_i; sub_i=0; lvl=2; force_full=True; break
        elif lvl==2: mod=CATS[cat_i][2][sub_i]; lvl=3; tab=0; scr=0; force_full=True; break
        elif mod==0 and tab==2: quad_v[scr%4]=ask_float("Coeff",quad_v[scr%4]); force_full=True; break
        elif mod==1 and tab==2: cpx_v[scr%2]=ask_float("Val",cpx_v[scr%2]); force_full=True; break
        elif mod==3 and tab==1: sui_v[scr%4]=ask_float("Suite",sui_v[scr%4]); force_full=True; break
        elif mod==4 and tab==1: mec_v[scr%3]=ask_float("Meca",mec_v[scr%3]); force_full=True; break
        elif mod==5 and tab==2: el_v[scr%4]=ask_float("Elec",el_v[scr%4]); force_full=True; break
        elif mod==6 and tab==2: pc_v[scr%4]=ask_float("Chimie",pc_v[scr%4]); force_full=True; break
        elif mod==7 and tab==2: bame_v[scr%5]=ask_float("BAME",bame_v[scr%5]); force_full=True; break
        elif mod==8 and tab==1: ver_v[scr%5]=ask_float("Verin",ver_v[scr%5]); force_full=True; break
        elif mod==8 and tab==2: pot_v[scr%5]=ask_float("Potence",pot_v[scr%5]); force_full=True; break
        elif mod==10 and tab==2: rdm_v[scr%5]=ask_float("RDM",rdm_v[scr%5]); force_full=True; break
        elif mod==11 and tab==2: frot_v[scr%3]=ask_float("Frot",frot_v[scr%3]); force_full=True; break
        elif mod==12 and tab==2: fm_v[scr%3]=ask_float("FM",fm_v[scr%3]); force_full=True; break
        elif mod==13 and tab==2: can_v[scr%4]=ask_float("CAN",can_v[scr%4]); force_full=True; break
        elif mod==14 and tab==1: ip_v[scr%5]=ask_float("Oct/CIDR",ip_v[scr%5]); force_full=True; break
        elif mod==14 and tab==2: bin_v[scr%2]=ask_float("Val(0-255)",bin_v[scr%2]); force_full=True; break
        elif mod==15 and tab==2: th_v[scr%4]=ask_float("Therm",th_v[scr%4]); force_full=True; break
        elif mod==17 and tab==2: mcc_v[scr%5]=ask_float("MCC",mcc_v[scr%5]); force_full=True; break
        elif mod==18 and tab==2: q_v[scr%4]=ask_float("Q",q_v[scr%4]); force_full=True; break
        elif mod==19 and tab==3:
          fi=scr%5; tp_v[fi]=ask_float("TP",tp_v[fi])
          if fi==0: tp_v=list(TP_PRESETS[int(tp_v[0])%5])
          force_full=True; break
        elif mod==20 and tab==1:
          eq_i=scr%len(EQS); eq_vals=list(EQS[eq_i][3]); eq_uidx=[0,0,0,0]; eq_unk=0; tab=0; scr=0; force_full=True; break
        elif mod==20 and tab==0:
          eq=EQS[eq_i]; nv=len(eq[2]); sel=scr%(nv+1); unk=eq_unk%nv
          if sel==0: eq_unk=(eq_unk+1)%nv
          elif sel==nv: eq_uidx[unk]=(eq_uidx[unk]+1)%len(eq[2][unk][1])
          else:
            ri=1
            for v in range(nv):
              if v==unk: continue
              if ri==sel: eq_vals[v]=ask_float(eq[2][v][0],eq_vals[v]); break
              ri+=1
          force_full=True; break
        elif mod==21 and tab==2: fc_v[scr%4]=ask_float("F-City",fc_v[scr%4]); force_full=True; break
        elif mod==23 and tab==2: cv_v[scr%4]=ask_float("Conv",cv_v[scr%4]); force_full=True; break
      sleep(0.02)

run()
`;
}
