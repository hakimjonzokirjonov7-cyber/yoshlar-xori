"""Xonandalar suratini toʻplamga yigʻadi: python3 -I sinov/xonandalar.py
sahna3d/xonandalar/*.webp + olchov.json -> web/rasm/xonandalar{,-kichik}.webp va sahna3d/xonandalar.js. Keyin: cd sahna3d && npm run yig"""
import json, sys, cv2, numpy as np
from pathlib import Path
from PIL import Image
R=str(Path(__file__).resolve().parent.parent)+'/'; S=R+'sahna3d/xonandalar/'; O_=(sys.argv[1]+'/') if len(sys.argv)>1 else R
Q=json.load(open(S+'olchov.json')); L=Image.LANCZOS
def toldir(im): # shaffof joylarga chetdagi rang yoyiladi: kichraytirilganda qora hoshiya chiqmaydi
    c=im[...,:3].astype(np.float32); a=im[...,3:].astype(np.float32)/255; n=c*a; w=a.copy(); out=c.copy(); toʻl=a.copy()
    P=[(n,w)]
    while min(P[-1][0].shape[:2])>2: x,y=P[-1]; P.append((cv2.resize(x,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA),cv2.resize(y,None,fx=.5,fy=.5,interpolation=cv2.INTER_AREA)[...,None]))
    f=P[-1][0]/np.maximum(P[-1][1],1e-4)
    for x,y in P[-2::-1]: f=cv2.resize(f,(x.shape[1],x.shape[0]),interpolation=cv2.INTER_LINEAR); k=np.clip(y*1.0,0,1); f=f*(1-k)+x/np.maximum(y,1e-4)*k
    m=np.clip(a*1.02,0,1); return np.dstack([(c*(a>.5)+f*(a<=.5)).clip(0,255),im[...,3]]).astype(np.uint8)
rasm=[]
for q in Q:
    im=np.array(Image.open(S+q['nom']+'.webp').convert('RGBA'))
    rasm.append(Image.fromarray(toldir(im)))
def atlas(H,nom,sifat):
    k=H/1260; O=8; qator=[range(9),range(9,17)]; en=max(sum(round(rasm[i].width*k)+O for i in r) for r in qator)+O; en+=(-en)%4; B=H*2+O*3; B+=(-B)%4; A=np.zeros((B,en,4),np.uint8); A[...,:3]=60; joy=[]
    for j,r in enumerate(qator):
        x=O; y=O+j*(H+O)
        for i in r:
            w=round(rasm[i].width*k); z=np.array(rasm[i].convert('RGBA')); c=np.array(Image.fromarray(z[...,:3]).resize((w,H),L)); al=np.array(Image.fromarray(z[...,3]).resize((w,H),L)); A[y:y+H,x:x+w]=np.dstack([c,al]); joy.append((x/en,y/B,w/en,H/B)); x+=w+O
    Image.fromarray(A).save(O_+f'web/rasm/{nom}.webp',quality=sifat,alpha_quality=88,method=6,exact=True); print(nom,(en,B)); return joy
J=atlas(1000,'xonandalar',80); K=atlas(500,'xonandalar-kichik',78)
o=lambda v,n=5:[round(float(x),n) for x in v]; qat=[]
for q,j,kk in zip(Q,J,K):
    h=1260.; m=q['m']; sz=q['olcham'][0]/h
    qat.append('  '+json.dumps(dict(ovoz=q['nom'].split('-')[0],joy=o(j),kichik=o(kk),en=round(sz,5),ogʻiz=o([m[0]/h,m[1]/h,q['hw']/h,q['ang']]),lab=o([*q['s'],q['iyak']],4),burun=o([q['burun'],q['ust']],4),koʻz=[o([*(v/h for v in q[k][:3]),*(v/h for v in q[k][3:])]) for k in('kozL','kozR')],yuz=o([(q['peshona'][0]+q['iyakP'][0])/2/h,(q['peshona'][1]+q['iyakP'][1])/2/h,q['yuzK']/h,q['iyakP'][1]/h])),ensure_ascii=False).replace('"ovoz"','ovoz').replace('"joy"','joy').replace('"kichik"','kichik').replace('"en"','en').replace('"ogʻiz"','ogʻiz').replace('"lab"','lab').replace('"burun"','burun').replace('"koʻz"','koʻz').replace('"yuz"','yuz').replace('"',"'"))
open(O_+'sahna3d/xonandalar.js','w').write("""// Xonandalar suratining oʻlchovlari (sinov/xonandalar.py yozadi, qoʻlda oʻzgartirilmaydi). Uzunlik birligi — surat balandligi, y pastga.
// joy, kichik — katta va kichik toʻplamdagi oʻrni [x, y, en, boʻy]; ogʻiz — [x, y, yarim eni, qiyaligi]; lab — yopiq lab chizigʻi (s0, s1, s2) va iyak; koʻz — [x, y, yarim eni, ust, past, qosh]; yuz — [x, y, eni, iyak osti]
export const XONANDALAR = [
"""+',\n'.join(qat)+',\n];\n')
