# quant.py <in.glb> <out.glb>   lossless-looking size cut without any decoder: normals int8, uvs uint16, weights and colours uint8
# (KHR_mesh_quantization, which three.js GLTFLoader reads natively). Positions, indices, images and morph targets stay.
import json, struct, sys
import numpy as np
src, out = sys.argv[1], sys.argv[2]
d = open(src, "rb").read()
n = struct.unpack("<I", d[12:16])[0]
j = json.loads(d[20:20 + n]); bin_ = d[20 + n + 8:]
CT = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NC = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}
def read(a):
    bv = j["bufferViews"][a["bufferView"]]; t = np.dtype(CT[a["componentType"]]); k = NC[a["type"]]
    off = bv.get("byteOffset", 0) + a.get("byteOffset", 0); st = bv.get("byteStride") or t.itemsize * k
    raw = np.frombuffer(bin_, np.uint8, offset=off, count=st * (a["count"] - 1) + t.itemsize * k)
    if st == t.itemsize * k: return raw.view(t).reshape(a["count"], k).copy()
    return np.stack([raw[i * st:i * st + t.itemsize * k].view(t) for i in range(a["count"])])
role, idx = {}, set()
for m in j["meshes"]:
    for p in m["primitives"]:
        for k, v in p["attributes"].items(): role.setdefault(v, k)
        if "indices" in p: idx.add(p["indices"])
views, blob, used = [], bytearray(), False
def put(b, **kw):
    while len(blob) % 4: blob.append(0)
    views.append(dict(buffer=0, byteOffset=len(blob), byteLength=len(b), **kw)); blob.extend(b); return len(views) - 1
for ai, a in enumerate(j["accessors"]):
    if "sparse" in a or "bufferView" not in a: sys.exit("sparse accessor, not handled")
    x = read(a); r = role.get(ai, ""); kw = {}
    if ai in idx: kw = dict(target=34963)
    elif r: kw = dict(target=34962)
    if a["componentType"] == 5126 and r == "NORMAL":
        x = np.round(np.clip(x, -1, 1) * 127).astype(np.int8); x = np.concatenate([x, np.zeros((len(x), 1), np.int8)], 1)
        a["componentType"], a["normalized"] = 5120, True; kw["byteStride"] = 4; used = True; a.pop("min", None); a.pop("max", None)
    elif a["componentType"] == 5126 and r.startswith("TEXCOORD") and x.min() >= 0 and x.max() <= 1:
        x = np.round(x * 65535).astype(np.uint16); a["componentType"], a["normalized"] = 5123, True; used = True; a.pop("min", None); a.pop("max", None)
    elif a["componentType"] == 5126 and r.startswith("WEIGHTS"):
        q = np.floor(x * 255).astype(np.int32)
        rem = 255 - q.sum(1)                                   # hand the rounding loss to the largest weights so each row adds up to 255
        order = np.argsort(-(x * 255 - q), 1)
        for c in range(4): q[np.arange(len(q)), order[:, c]] += (rem > c)
        x = q.astype(np.uint8); a["componentType"], a["normalized"] = 5121, True
    elif a["componentType"] == 5123 and r.startswith("COLOR") and a["type"] == "VEC4" and a.get("normalized"):
        x = np.round(x / 257).astype(np.uint8); a["componentType"] = 5121; a.pop("min", None); a.pop("max", None)
    elif a["componentType"] == 5123 and r.startswith("JOINTS") and x.max() < 256:
        x = x.astype(np.uint8); a["componentType"] = 5121
    a["bufferView"] = put(x.tobytes(), **kw); a.pop("byteOffset", None)
for im in j.get("images", []):
    if "bufferView" in im:
        bv = j["bufferViews"][im["bufferView"]]; o = bv.get("byteOffset", 0)
        im["bufferView"] = put(bin_[o:o + bv["byteLength"]])
for s in j.get("skins", []): pass
j["bufferViews"] = views
while len(blob) % 4: blob.append(0)
j["buffers"] = [dict(byteLength=len(blob))]
if used:
    for k in ("extensionsUsed", "extensionsRequired"):
        j[k] = sorted(set(j.get(k, [])) | {"KHR_mesh_quantization"})
js = json.dumps(j, separators=(",", ":")).encode("utf-8"); js += b" " * (-len(js) % 4)
open(out, "wb").write(b"glTF" + struct.pack("<II", 2, 12 + 8 + len(js) + 8 + len(blob)) + struct.pack("<I4s", len(js), b"JSON") + js + struct.pack("<I4s", len(blob), b"BIN\0") + bytes(blob))
print("QUANT", len(d), "->", 28 + len(js) + len(blob))
