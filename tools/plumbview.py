"""Photos from near one spot looking at another, set plumb by their own house edges: python tools/plumbview.py out.jpg x,z,tx,tz ... (from, to; at most 6 a call). Two photos of different series each. Yellow: eye level (1.8 m); pink ticks: -4, -2, 2 m and red: ground, all at the distance of the target. FOV=90 for a wide view."""
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import cv2,numpy as np,math,os,crops as C,plumb,facades as F,concurrent.futures as cf
ids=[i for i in C.V if C.V[i][3]>=.9];J=[];W,H=800,380;FOV=float(os.environ.get('FOV',50));H=520 if FOV>70 else H;f=W/2/math.tan(math.radians(FOV/2))
def view(i,tx,tz,g,W=W,H=H,f=f,hy=.5):
    v=C.V[i];M=F.meta(i);im=F.image(i);R=cv2.Rodrigues(np.array(M['computed_rotation'],float))[0];hh,ww=im.shape[:2];az=math.atan2(tx-v[0],v[1]-tz)-v[2];u=np.array([g[0],g[1],1.]);u/=np.linalg.norm(u);a=np.array([math.sin(az),math.cos(az),0]);a-=u*(a@u);a/=np.linalg.norm(a);r=np.cross(a,u)
    X,Y=np.meshgrid((np.arange(W)-W/2)/f,(np.arange(H)-H*hy)/f);P=(a+X[...,None]*r-Y[...,None]*u)@R.T;p=(np.arctan2(P[...,0],P[...,2])/2/np.pi+.5)*ww;t=(np.arctan2(P[...,1],np.hypot(P[...,0],P[...,2]))/np.pi+.5)*hh;return cv2.remap(im,p.astype(np.float32),t.astype(np.float32),1,borderMode=cv2.BORDER_WRAP)
def one(a):
    x,z,tx,tz=map(float,a.split(','));o=sorted(ids,key=lambda k:math.hypot(C.V[k][0]-x,C.V[k][1]-z))[:30];out=[];used=set()
    for i in o:
        try:
            c=(F.meta(i).get('sfm_cluster')or{}).get('id')
            if c in used or C.F.crosses(np.array(C.V[i][:2]),np.array([tx,tz]),-1,0) and False:continue
            g=plumb.zenith(i)
            if not g or g[2]<.35 or g[3]<40:continue
            used.add(c);v=C.V[i];d=math.hypot(tx-v[0],tz-v[1]);q=view(i,tx,tz,g).copy();cv2.line(q,(0,H//2),(W,H//2),(0,255,255),1)
            for h in(-4,-2,0,2):y=int(H/2-(h-1.8)/d*f);cv2.line(q,(W//2-60,y),(W//2-35,y),(255,0,255) if h else (0,0,255),2)
            s=f'{v[0]:.0f},{v[1]:.0f} -> {tx:.0f},{tz:.0f} {d:.0f}m lean {math.degrees(g[0]):.1f} {math.degrees(g[1]):.1f}';cv2.putText(q,s,(5,18),0,.5,(0,0,0),3);cv2.putText(q,s,(5,18),0,.5,(0,255,255),1);out.append(q)
        except Exception as e:pass
        if len(out)==2:break
    while len(out)<2:out.append(np.zeros((H,W,3),np.uint8))
    return np.hstack(out)
if __name__=='__main__':
    with cf.ThreadPoolExecutor(6) as e:I=list(e.map(one,sys.argv[2:]))
    cv2.imwrite(sys.argv[1],np.vstack(I));sys.stdout.flush();os._exit(0)
