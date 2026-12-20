"""Portable, geometry-only glTF writer. Source units are preserved, +Z becomes +Y."""
import json, struct, re
from pathlib import Path
import numpy as np

# Display swatches for material separation, in linear RGB.
SWATCHES = [
    ('Slate', [.21,.22,.23], .02, .83),
    ('Basalt', [.105,.102,.092], .01, .91),
    ('Flagstone', [.47,.375,.26], .04, .76),
    ('Bronze', [.37,.155,.057], .74, .39),
    ('Brass', [.65,.388,.143], .82, .29),
    ('Oxide', [.095,.071,.055], .63, .51),
    ('Glacier', [.38,.59,.69], .07, .32),
    ('Copper', [.49,.19,.074], .72, .37),
    ('Inlay', [.82,.638,.351], .78, .26),
    ('Patina', [.073,.176,.16], .47, .66)
]

class Scene:
    def __init__(self):
        self.data = bytearray()
        self.views, self.access, self.meshes, self.nodes = [], [], [], []
        self.nv = self.nf = 0

    def accessor(self, array, position=False):
        is_index = array.ndim == 1
        arr = np.ascontiguousarray(array, dtype='<u4' if is_index else '<f4')
        view = dict(buffer=0, byteOffset=len(self.data), byteLength=arr.nbytes,
                    target=34963 if is_index else 34962)
        acc = dict(bufferView=len(self.views), count=len(arr),
                   componentType=5125 if is_index else 5126,
                   type='SCALAR' if is_index else 'VEC3')
        if position:
            acc.update(min=arr.min(0).tolist(), max=arr.max(0).tolist())
        self.views.append(view)
        self.access.append(acc)
        self.data.extend(memoryview(arr).cast('B'))
        return len(self.access)-1

    def add(self, label, points, triangles, material=0, normals=None):
        assert re.fullmatch('[A-Za-z0-9_-]{1,60}', label)
        assert points.shape[1] == 3 and triangles.shape[1] == 3
        assert np.isfinite(points).all() and triangles.dtype.kind in 'ui'
        assert triangles.min() >= 0 and triangles.max() < len(points)
        attrs = dict(POSITION=self.accessor(points[:,[0,2,1]]*[1,1,-1],True))
        if normals is not None:
            n = normals[:,[0,2,1]].copy()
            n[:,2] *= -1
            mag = np.linalg.norm(n,axis=1)
            n[mag < 1e-8] = [0,1,0]
            n /= np.linalg.norm(n,axis=1)[:,None]
            assert np.isfinite(n).all()
            attrs['NORMAL'] = self.accessor(n)
        prims=[]
        for slot in np.unique(material) if np.ndim(material) else [material]:
            ix = triangles[material == slot] if np.ndim(material) else triangles
            prims.append(dict(attributes=attrs,indices=self.accessor(ix.ravel()),
                              material=int(slot)%len(SWATCHES)))
        self.nodes.append(dict(name=label,mesh=len(self.meshes)))
        self.meshes.append(dict(primitives=prims))
        self.nv += len(points)
        self.nf += len(triangles)

    def save(self, path):
        assert self.nf and len(self.data)%4==0
        mats = [dict(name=name,doubleSided=True,pbrMetallicRoughness={
            'baseColorFactor':[*rgb,1.], 'metallicFactor':m,'roughnessFactor':r})
            for name,rgb,m,r in SWATCHES]
        desc=dict(asset=dict(version='2.0',generator='Flying Stars'),
            scene=0,scenes=[dict(nodes=list(range(len(self.nodes))))],
            nodes=self.nodes,meshes=self.meshes,materials=mats,accessors=self.access,
            bufferViews=self.views,buffers=[dict(byteLength=len(self.data))])
        raw=json.dumps(desc,allow_nan=False,separators=(',',':')).encode('ascii')
        raw += b' '*(-len(raw)%4)
        path=Path(path)
        with path.open('xb') as f:
            f.write(struct.pack('<4sIII4s',b'glTF',2,28+len(raw)+len(self.data),len(raw),b'JSON'))
            f.write(raw)
            f.write(struct.pack('<I4s',len(self.data),b'BIN\0'))
            f.write(self.data)
        print(path.name, len(self.meshes),self.nv,self.nf,flush=True)

def model(name, v, f, path, slot=None):
    scene=Scene()
    if slot is None:
        slot = np.rint(v[f[:,0],6]).astype('i') % 10
    scene.add(name,v[:,:3],f,slot,v[:,3:6])
    scene.save(path)
