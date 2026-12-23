"""Photos along a street, set plumb, with its grid laid on the ground (s, v: src/grid.js). python tools/gridview.py out.jpg <way index in src/map.json> 20+ 45- ...   + looks along the way, - back; at most 6 a call. SKIP=1 takes the next best photos."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2,numpy as np,math,os,json,crops as C,plumb,facades as F,concurrent.futures as cf
r=json.load(open(C.A.R+'src/map.json'))['roads'][int(sys.argv[2])];P=np.array(r['p'],float).reshape(-1,2);L=np.r_[0,np.cumsum(np.hypot(*np.diff(P,axis=0).T))]
def dirn(s):
    k=int(np.clip(np.searchsorted(L,s)-1,0,len(P)-2));e=P[k+1]-P[k];return e/np.hypot(*e)
def on(s,v):
    e=dirn(s);return np.array([np.interp(s,L,P[:,0]),np.interp(s,L,P[:,1])])+np.array([-e[1],e[0]])*v
def foot(q):
    b=(1e9,0)
    for k in range(len(P)-1):
        e=P[k+1]-P[k];l=np.hypot(*e);t=float(np.clip((q-P[k])@e/l/l,0,1));b=min(b,(float(np.hypot(*(q-P[k]-e*t))),float(L[k]+l*t)))
    return b[1]
W,H=1000,560;f=W/2/math.tan(math.radians(42));CAM=C.A.CAM
def one(a):
    s,di=a;c=on(s,0);best=None
    for i in sorted([i for i in C.V if C.V[i][3]>=.9],key=lambda k:math.hypot(C.V[k][0]-c[0],C.V[k][1]-c[1]))[skip:skip+8]:
        g=plumb.zenith(i)
        if g and g[2]>=.35 and g[3]>=40: best=(i,g);break
    if not best:return np.zeros((H,W,3),np.uint8)
    i,g=best;v=C.V[i];M=F.meta(i);im=F.image(i);R=cv2.Rodrigues(np.array(M['computed_rotation'],float))[0];hh,ww=im.shape[:2]
    s0=foot(np.array(v[:2]));t=dirn(s0+di*3)*di;az=math.atan2(t[0],-t[1])-v[2];u=np.array([g[0],g[1],1.]);u/=np.linalg.norm(u);a=np.array([math.sin(az),math.cos(az),0]);a-=u*(a@u);a/=np.linalg.norm(a);rr=np.cross(a,u)
    X,Y=np.meshgrid((np.arange(W)-W/2)/f,(np.arange(H)-H*.42)/f);Q=(a+X[...,None]*rr-Y[...,None]*u)@R.T;p=(np.arctan2(Q[...,0],Q[...,2])/2/np.pi+.5)*ww;q=(np.arctan2(Q[...,1],np.hypot(Q[...,0],Q[...,2]))/np.pi+.5)*hh;o=cv2.remap(im,p.astype(np.float32),q.astype(np.float32),1,borderMode=cv2.BORDER_WRAP)
    side=np.array([-t[1],t[0]])
    def px(S,V):
        w=on(S,V)-np.array(v[:2]);z=w@t;x=w@side
        return None if z<1.5 or not 0<=S<=L[-1] else (int(W/2+x/z*f),int(H*.42+CAM/z*f))
    for S in range(int(s0)-24,int(s0)+25):
        if S%2: continue
        A,B=px(S,-6),px(S,8)
        if A and B:
            cv2.line(o,A,B,(0,255,255),1,cv2.LINE_AA);m=px(S,6)
            if S%4==0 and m and 0<m[0]<W:cv2.putText(o,str(S),m,0,.45,(0,0,0),3);cv2.putText(o,str(S),m,0,.45,(0,255,255),1)
    for V in range(-6,9,2):
        A,B=px(s0+di*2.4,V),px(s0+di*26,V)
        if A and B:cv2.line(o,A,B,(0,0,255) if V==0 else (0,255,255),1,cv2.LINE_AA)
    cv2.putText(o,f's {s0:.0f} at {v[0]:.1f},{v[1]:.1f} dir {"+" if di>0 else "-"} {i}',(8,20),0,.55,(0,0,0),3);cv2.putText(o,f's {s0:.0f} at {v[0]:.1f},{v[1]:.1f} dir {"+" if di>0 else "-"} {i}',(8,20),0,.55,(255,255,255),1);return o
skip=int(os.environ.get('SKIP',0))
J=[(float(s.rstrip('+-')),-1 if s.endswith('-') else 1) for s in sys.argv[3:]]
with cf.ThreadPoolExecutor(6) as e:I=list(e.map(one,J))
if len(I)%2:I.append(np.zeros_like(I[0]))
cv2.imwrite(sys.argv[1],np.vstack([np.hstack(I[k:k+2]) for k in range(0,len(I),2)]));sys.stdout.flush();os._exit(0)
