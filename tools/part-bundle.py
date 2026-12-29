"""Bundle adjustment for the bank at z 22..33: the panoramas' positions (GPS, sigma 2.5 m) and headings (sigma 6 deg) and the objects' places solved together from the
bearings; the goal frame also with its feet's distance by dip. All bearings then agree within 1 deg.  python tools/part-bundle.py"""
import sys,math,numpy as np; import os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__))); import partview as V
obs={'14428849':{'A':84,'B':94,'C':111,'H':156,'P':173,'G1':220.5,'G2':224.7},'46103817':{'A':131,'B':140,'C':146},'15724387':{'A':46,'B':50,'C':64,'H':73,'P':115,'G1':255.6,'G2':270.1},
 '18731874':{'A':102.9,'B':114.5,'C':130.5},'11829753':{'H':43,'P':46,'G1':337.3,'G2':342.3},'45040652':{'H':118.9,'P':156,'G1':243.1,'G2':252.8},'17859200':{'H':56.8,'G1':303.5,'G2':316.1},'27682343':{'H':48,'G1':331.3,'G2':338.4}}
start={'A':[701,22],'B':[700,23.5],'C':[700,26],'H':[697,29],'P':[696,33],'G1':[684,31],'G2':[684,29.5]}
K=list(obs); N=list(start); M=[V.L[next(i for i in V.HAVE if i.startswith(q))] for q in K]
skip=set(sys.argv[1:])
def res(p):
    r=[]; o=p[:2*len(N)]
    for k,q in enumerate(K):
        x0,z0,dh=p[2*len(N)+3*k:2*len(N)+3*k+3]
        for n,a in obs[q].items():
            if f'{q}:{n}' in skip: continue
            j=N.index(n); e=((math.degrees(math.atan2(o[2*j]-x0,z0-o[2*j+1]))-a-dh+180)%360-180)/1.5; r.append(e/math.sqrt(1+(e/3)**2))
        D={'27682343':8.2,'11829753':8.8,'17859200':8.0,'15724387':8.2,'14428849':12.8,'45040652':7.2}
        if q in D: r.append((math.hypot((o[10]+o[12])/2-x0,(o[11]+o[13])/2-z0)-D[q])/(.15*D[q]))
        r += [(x0-M[k]['x'])/2.5,(z0-M[k]['z'])/2.5,dh/6]
    r += list((o-np.array([v for n in N for v in start[n]]))/8)
    return np.array(r)
p=np.array([v for n in N for v in start[n]]+[v for m in M for v in (m['x'],m['z'],0)],float)
for it in range(150):
    r=res(p); J=np.array([(res(p+e*1e-4)-r)/1e-4 for e in np.eye(len(p))]).T; p-=.5*np.linalg.lstsq(J.T@J+.02*np.eye(len(p)),J.T@r,rcond=None)[0]
for j,n in enumerate(N):
    off=[]
    for k,q in enumerate(K):
        if n in obs[q] and f'{q}:{n}' not in skip:
            x0,z0,dh=p[2*len(N)+3*k:2*len(N)+3*k+3]; off.append((q[:5], round((math.degrees(math.atan2(p[2*j]-x0,z0-p[2*j+1]))-obs[q][n]-dh+180)%360-180)))
    print(n,p[2*j:2*j+2].round(1),off)
for k,q in enumerate(K):
    x0,z0,dh=p[2*len(N)+3*k:2*len(N)+3*k+3]; print(q,'moved',round(x0-M[k]['x'],1),round(z0-M[k]['z'],1),'dh',round(dh,1),end='; ')
