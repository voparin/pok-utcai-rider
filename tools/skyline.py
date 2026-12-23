"""How high the farthest open ground stands in every 6 degrees of the 360 photos. Writes photos/skyline.npz for hills.py."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import numpy as np, place as A, time, cv2
t=time.time(); z=np.load(A.R+'photos/placed.npz'); V={i:v for i,v in zip(z['ids'],z['v'])}; cv=np.load(A.R+'photos/carve.npz'); r=cv['veg']/np.maximum(cv['look'],1e-6); print('carve bands ratio low band pct',np.percentile(r[0][cv['look'][0]>3],[50,80,90,95]))
bl=np.zeros((860,1080),np.uint8)
for b in A.M['b']: cv2.fillPoly(bl,[np.int32(np.array(b['p']).reshape(-1,2)-[A.X0,A.Z0])],1)
occ=bl>0; ds=np.arange(3,80,1.); O=[]; P=[]
for n,q in enumerate(A.load()):
    v=V.get(q[0])
    if v is None or v[3]<.9 or not(-540<v[0]<500 and -450<v[1]<370): continue
    m=q[5]; gr=np.isin(m[:48],(8,9,10)); k=np.where(gr.any(0),47-gr[::-1].argmax(0),-1); a=np.arange(360); cs=np.cumsum(gr,0); ok=(k>15)&(cs[np.maximum(k,0),a]>.6*(k+1)); up=m[np.minimum(k+1,89),a]; ok&=np.isin(up,(1,3,4)); e=np.where(ok,A.EL[np.maximum(k,0)]+.5,np.nan).reshape(60,6)
    good=np.isfinite(e).sum(1)>=4
    if good.sum()<12: continue
    s=np.where(good)[0]; el=np.nanmedian(e[s],1); az=np.radians(s*6+3)+v[2]; X=v[0]+np.sin(az)[:,None]*ds; Z=v[1]-np.cos(az)[:,None]*ds; i=(X-A.X0).astype(int); j=(Z-A.Z0).astype(int); ins=(i>=0)&(j>=0)&(i<1080)&(j<860); hit=~ins|occ[np.clip(j,0,859),np.clip(i,0,1079)]; hit[:,:2]=False
    far=np.where(hit.any(1),ds[hit.argmax(1)],80); pi=len(P); P.append((q[0],q[4],v[0],v[1],v[2],v[3])); O+=[(pi,float(b),float(c),float(d)) for b,c,d in zip(az,el,far)]
np.savez(A.R+'photos/skyline.npz',P=np.array([p[2:] for p in P]),id=np.array([p[0] for p in P]),cl=np.array([p[1] for p in P]),O=np.array(O,np.float32)); print(len(P),'photos',len(O),'sectors',time.time()-t)
