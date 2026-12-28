"""休息角落（擺飾）：把 Kenney 的 Furniture Kit（CC0，kenney/LICENSE.txt）拼成一組、換成店裡的顏色，輸出 ../rest.js。
用法：python kenney.py。每個面三個點，座標是公釐（Int16）；正面朝 +z，占地寫在 ../decor.js 的 KNICK。"""
import base64, json, os, struct, sys
import numpy as np
HERE = os.path.dirname(os.path.abspath(__file__))
def load(f):
    b=open(f,'rb').read(); n=struct.unpack('<I',b[12:16])[0]; j=json.loads(b[20:20+n]); o=20+n; bl=b[o+8:]
    def acc(i):
        a=j['accessors'][i]; v=j['bufferViews'][a['bufferView']]; t={5126:np.float32,5123:np.uint16,5125:np.uint32,5121:np.uint8}[a['componentType']]; k={'SCALAR':1,'VEC2':2,'VEC3':3,'VEC4':4}[a['type']]
        s=v.get('byteOffset',0)+a.get('byteOffset',0); assert v.get('byteStride') in (None,k*np.dtype(t).itemsize); return np.frombuffer(bl,t,a['count']*k,s).reshape(-1,k)
    P=[];N=[];C=[];I=[]; cnt=0
    def walk(i,M):
        nonlocal cnt; nd=j['nodes'][i]
        if 'matrix' in nd: L=np.array(nd['matrix']).reshape(4,4).T
        else:
            x,y,z,w=nd.get('rotation',[0,0,0,1]); R=np.array([[1-2*(y*y+z*z),2*(x*y-z*w),2*(x*z+y*w)],[2*(x*y+z*w),1-2*(x*x+z*z),2*(y*z-x*w)],[2*(x*z-y*w),2*(y*z+x*w),1-2*(x*x+y*y)]]); L=np.eye(4); L[:3,:3]=R*np.array(nd.get('scale',[1,1,1])); L[:3,3]=nd.get('translation',[0,0,0])
        M=M@L
        if 'mesh' in nd:
            for p in j['meshes'][nd['mesh']]['primitives']:
                v=acc(p['attributes']['POSITION']); q=acc(p['attributes']['NORMAL']); m=j['materials'][p['material']]; c=m.get('pbrMetallicRoughness',{}).get('baseColorFactor',[1,1,1,1])[:3]
                P.append(v@M[:3,:3].T+M[:3,3]); a=q@np.linalg.inv(M[:3,:3]); N.append(a/np.linalg.norm(a,axis=1,keepdims=True)); C.append((m['name'],c,len(v))); I.append(acc(p['indices']).ravel().astype(int)+cnt); cnt+=len(v)
        for k in nd.get('children',[]): walk(k,M)
    for r in j['scenes'][0]['nodes']: walk(r,np.eye(4))
    return np.concatenate(P),np.concatenate(N),C,np.concatenate(I)

WOOD, DARK = '#b98350', '#7a4a2a'
# 檔名、放大、x、y、z、轉的角度、顏色（用 Kenney 的材質名稱）
SET = [('rugRound', 1.25, .06, 0, .1, 0, dict(carpet='#efe0c6', carpetDarker='#c9574a')),
       ('loungeChairRelax', 1.2, .27, 0, -.12, -.5, dict(carpet='#7fa08a', metal=DARK, wood=DARK)),
       ('lampRoundFloor', 1.6, .7, 0, -.55, 0, dict(metal=DARK, lamp='LAMP')),
       ('pottedPlant', 1.25, -.62, 0, -.5, .4, dict(wood='#c8704c', woodDark='#4a2f1e', plant='#5f8f56')),
       ('tableRound', .52, .66, 0, .42, 0, dict(wood=WOOD)),
       ('radio', .8, .66, .194, .42, .1, dict(metalMedium='#5a4a40', wood=WOOD, metal='#e6d3a6')),
       ('books', 1.4, -.22, .013, .36, .5, dict(carpetDarker='#4d83a0', carpetWhite='#fbf3e2', plant='#c9574a', metal='#e8b13c'))]
out = {}
for f, s, x, y, z, r, C in SET:
    p, n, g, i = load(os.path.join(HERE, 'kenney', f + '.glb')); lo, hi = p.min(0), p.max(0); p = (p - [(lo[0] + hi[0]) / 2, lo[1], (lo[2] + hi[2]) / 2]) * s
    c, d = np.cos(r), np.sin(r); p = np.stack([p[:, 0] * c + p[:, 2] * d + x, p[:, 1] + y, -p[:, 0] * d + p[:, 2] * c + z], 1); own = np.concatenate([[C[m]] * k for m, _, k in g])
    for t in i.reshape(-1, 3): out.setdefault(own[t[0]], []).append(p[t])
A = np.concatenate([np.concatenate(v) for v in out.values()]); print('範圍', A.min(0).round(3), A.max(0).round(3), '三角形', len(A) // 3)
L = [[k, base64.b64encode(np.round(np.concatenate(v) * 1000).astype('<i2').tobytes()).decode()] for k, v in out.items()]
open(os.path.join(HERE, '..', 'rest.js'), 'w').write("""/* 休息角落的模型：Kenney 的 Furniture Kit（CC0），由 blender/kenney.py 產生，不要手動改。[顏色, 每個面三個點] */
const RESTM = """ + json.dumps(L) + """;
function restCorner(b) {
  for (const [h, s] of RESTM) {
    const c = h === 'LAMP' ? col('#ffe6b0', 1.5) : col(h), a = new Int16Array(Uint8Array.from(atob(s), q => q.charCodeAt(0)).buffer), W = AT.white;
    for (let i = 0; i < a.length; i += 9) {
      const p = [0, 3, 6].map(k => new T.Vector3(a[i + k], a[i + k + 1], a[i + k + 2]).multiplyScalar(0.001)), n = p[1].clone().sub(p[0]).cross(p[2].clone().sub(p[0])).normalize();
      b.x.push(...p.map(q => b.vert(q.x, q.y, q.z, n.x, n.y, n.z, W[0], W[1], c)));
    }
  }
}
""")
