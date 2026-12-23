"""Fits one flat-topped hill to the skyline of the lawn (skyline.py) and to the camera heights of the walks across it (photos/walks.npy), on half of the photo blocks; scores on the other half. House corners must stay level.
RI=15 FT=55 python hills.py iskola -135 -100 90 1   ;   RI=6 FT=55 python hills.py park -385 124 60 1   (last number: which half). Result goes by hand into src/things.json, hills."""
import sys, os, json, time, numpy as np
from scipy.optimize import differential_evolution as DE
R=os.path.dirname(os.path.dirname(os.path.abspath(__file__)))+'/'; name,x0,z0,rad,seed=sys.argv[1],*map(float,sys.argv[2:6]); t0=time.time(); RI=float(os.environ.get('RI','.3')); FT=os.environ.get('FT','65'); rg=np.random.default_rng(int(seed))
o=np.load(R+'photos/skyline.npz'); P,O=o['P'],o['O']; near=np.hypot(P[:,0]-x0,P[:,1]-z0)<rad+45
c=json.load(open(R+'src/things.json'))['terrain']; A=np.array(c['c']).reshape(c['m'],c['k'])
def base(X,Z):
    a=np.stack([np.cos(np.pi*j*np.clip((Z-c['z0'])/c['d'],0,1)) for j in range(c['m'])]); b=np.stack([np.cos(np.pi*j*np.clip((X-c['x0'])/c['w'],0,1)) for j in range(c['k'])]); return np.einsum('jk,j...,k...->...',A,a,b)
blk=((P[:,0]+600)//25).astype(int)*100+((P[:,1]+600)//25).astype(int); ub=np.unique(blk[near]); test=np.isin(blk,ub[rg.random(len(ub))<.5]); ds=np.arange(4,72,3.)
class Set:
    def __init__(s,sel,cap):
        ids=np.where(sel)[0]; ids=rg.permutation(ids)[:cap]; mp=np.full(len(P),-1); mp[ids]=np.arange(len(ids)); k=mp[O[:,0].astype(int)]; q=k>=0; s.p=k[q]; s.n=len(ids); az=O[q,1].astype(float); s.el=np.radians(O[q,2]); X,Z=P[ids,0][s.p],P[ids,1][s.p]
        s.X=X[:,None]+np.sin(az)[:,None]*ds; s.Z=Z[:,None]-np.cos(az)[:,None]*ds; s.ok=ds<=np.clip(O[q,3],5,70)[:,None]; s.g0=base(s.X,s.Z); s.cx,s.cz=P[ids,0],P[ids,1]; s.c0=base(s.cx,s.cz); s.C=np.stack([np.cos(az),np.sin(az),np.ones(len(az))],1)
        s.hit=(s.ok&(np.hypot(s.X-x0,s.Z-z0)<rad*.6)).any(1)
    def res(s,f):
        e=np.where(s.ok,(s.g0+f(s.X,s.Z)-(s.c0+f(s.cx,s.cz))[s.p][:,None]-1.8)/ds,-9).max(1); r=s.el-e; w=np.ones(len(r))
        for _ in range(5):
            M=np.zeros((s.n,3,3)); b=np.zeros((s.n,3))
            for i in range(3):
                b[:,i]=np.bincount(s.p,w*s.C[:,i]*r,s.n)
                for j in range(3): M[:,i,j]=np.bincount(s.p,w*s.C[:,i]*s.C[:,j],s.n)
            t=np.linalg.solve(M+np.eye(3)*RI,b[...,None])[...,0]; q=r-(s.C*t[s.p]).sum(1); w=1/(1+(q/.03)**2)
        return np.degrees(q)
def one(v):
    cx,cz,a,b,th,h,p=v; C_,S_=np.cos(th),np.sin(th)
    return lambda X,Z: h*np.exp(-((((X-cx)*C_+(Z-cz)*S_)/a)**2+((-(X-cx)*S_+(Z-cz)*C_)/b)**2)**(p/2))
def hill(v):
    fs=[one(v[k:k+7]) for k in range(0,len(v),7)]; return lambda X,Z: sum(f(X,Z) for f in fs)
# walks crossing the area: camera heights, each walk with its own offset and slope
a_=np.load(R+'photos/walks.npy'); q_=a_[:,2:].astype(float); ns=dict(x=(q_[:,4]-19.0554418)*75108+q_[:,0],z=(47.5686801-q_[:,3])*111180-q_[:,1],h=q_[:,2]+q_[:,5],ci=np.unique(a_[:,0],return_inverse=True)[1]); al=np.stack([ns['ci'].astype(float),ns['ci']*0.,ns['x'],ns['z'],ns['h']],1); al=al[np.hypot(al[:,2]-x0,al[:,3]-z0)<rad+30]; W=[]
for k in np.unique(al[:,0]):
    q=al[al[:,0]==k]
    if len(q)>=8 and np.hypot(np.ptp(q[:,2]),np.ptp(q[:,3]))>40: W.append((q[:,2],q[:,3],q[:,4],np.linalg.pinv(np.r_[np.c_[np.ones(len(q)),(q[:,2]-q[:,2].mean())/50,(q[:,3]-q[:,3].mean())/50],np.diag([0,.8,.8])]),rg.random()<.5,base(q[:,2],q[:,3])))
def walks(f,t):
    o=[]
    for X,Z,y,Pi,h_,g in W:
        if h_==t: d=y-g-f(X,Z); s=Pi@np.r_[d,0,0,0]; o.append(min(np.median(np.abs(d-s[0]-s[1]*(X-X.mean())/50-s[2]*(Z-Z.mean())/50)),1.))
    return np.mean(o) if o else 0
BC=np.concatenate([np.array(b['p']).reshape(-1,2) for b in json.load(open(R+'src/map.json'))['b']]); BC=BC[np.hypot(BC[:,0]-x0,BC[:,1]-z0)<rad*2]; WW=1.; tr,te=Set(near&~test,260),Set(near&test,700); L=lambda q:np.minimum(np.abs(q),6).mean()
bd=[(x0-rad*.5,x0+rad*.5),(z0-rad*.5,z0+rad*.5),(10,rad),(10,rad),(0,np.pi),(-2,8),(1.5,8)]
if len(sys.argv)>6: bd=bd*int(sys.argv[6])
r=DE(lambda v:L(tr.res(hill(v))[tr.hit])+WW*walks(hill(v),False)+3*np.maximum(np.abs(hill(v)(BC[:,0],BC[:,1]))-.3,0).mean(),bd,popsize=8,maxiter=400,tol=1e-6,seed=int(seed),callback=lambda *a,**k: time.time()-t0>float(FT))
z=lambda X,Z:X*0; a,b=te.res(z)[te.hit],te.res(hill(r.x))[te.hit]; up=a>1.5
print('RI',RI,name,'max at house corners %.1f'%np.abs(hill(r.x)(BC[:,0],BC[:,1])).max(),'split',int(seed),' + '.join('c %.0f,%.0f r %.0f/%.0f t %.2f H %.1f p %.1f'%tuple(r.x[k:k+7]) for k in range(0,len(r.x),7)),'| walks',len(W),'held-out %.2f -> %.2f'%(walks(z,True),walks(hill(r.x),True)),'| test photos',te.n,'sectors',te.hit.sum(),'mean err now %.2f -> %.2f'%(L(a),L(b)),'| raised sectors',up.sum(),'median %.2f -> %.2f'%(np.median(a[up]),np.median(b[up])),'within 1.5 deg %.0f%% -> %.0f%%'%(np.mean(abs(a[up])<1.5)*100,np.mean(abs(b[up])<1.5)*100),'| t %.0f'%(time.time()-t0),flush=True)

