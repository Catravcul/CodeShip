# Makes a glTF binary lighter without changing what it shows (used by personajes.py after Blender exports):
# normals as signed bytes (KHR_mesh_quantization), UVs as normalised 16-bit, vertex colours and skin weights as
# normalised bytes. Positions, indices, joints, inverse bind matrices and images are kept as they are.
# Three.js's GLTFLoader reads all of these (it supports KHR_mesh_quantization).
import json
import struct

import numpy as np

COMP = {5120: np.int8, 5121: np.uint8, 5122: np.int16, 5123: np.uint16, 5125: np.uint32, 5126: np.float32}
NCOMP = {"SCALAR": 1, "VEC2": 2, "VEC3": 3, "VEC4": 4, "MAT4": 16}


def _read(j, binb, ai):
    a = j["accessors"][ai]
    bv = j["bufferViews"][a["bufferView"]]
    dt = np.dtype(COMP[a["componentType"]])
    nc = NCOMP[a["type"]]
    start = bv.get("byteOffset", 0) + a.get("byteOffset", 0)
    stride = bv.get("byteStride", dt.itemsize * nc)
    if stride == dt.itemsize * nc:
        return np.frombuffer(binb, dtype=dt, count=a["count"] * nc, offset=start).reshape(a["count"], nc).copy()
    rows = [np.frombuffer(binb, dtype=dt, count=nc, offset=start + i * stride) for i in range(a["count"])]
    return np.array(rows)


def lighten(path):
    raw = open(path, "rb").read()
    jl = struct.unpack("<I", raw[12:16])[0]
    j = json.loads(raw[20:20 + jl])
    off = 20 + jl
    bl = struct.unpack("<I", raw[off:off + 4])[0]
    binb = raw[off + 8:off + 8 + bl]

    convert = {}
    for m in j["meshes"]:
        for pr in m["primitives"]:
            for name, ai in pr["attributes"].items():
                if name == "NORMAL":
                    convert[ai] = "normal"
                elif name.startswith("TEXCOORD"):
                    convert[ai] = "uv"
                elif name.startswith("COLOR"):
                    convert[ai] = "color"
                elif name.startswith("WEIGHTS"):
                    convert[ai] = "weights"

    out = bytearray()
    views = []

    def put(data, target=None, stride=None):
        while len(out) % 4:
            out.append(0)
        v = {"buffer": 0, "byteOffset": len(out), "byteLength": len(data)}
        if target:
            v["target"] = target
        if stride:
            v["byteStride"] = stride
        out.extend(data)
        views.append(v)
        return len(views) - 1

    used_views = {}
    for ai, a in enumerate(j["accessors"]):
        if "bufferView" not in a:
            continue
        old_bv = j["bufferViews"][a["bufferView"]]
        kind = convert.get(ai)
        arr = _read(j, binb, ai)
        if kind == "normal":
            q = np.clip(np.round(arr * 127), -127, 127).astype(np.int8)
            q = np.concatenate([q, np.zeros((len(q), 1), np.int8)], axis=1)
            a.update(componentType=5120, normalized=True, byteOffset=0)
            a["bufferView"] = put(q.tobytes(), 34962, 4)
            a.pop("min", None), a.pop("max", None)
        elif kind == "uv" and (arr.min() < 0 or arr.max() > 1):
            # repeating UVs (hair strands, prints) do not fit a normalized integer: kept as floats
            a["bufferView"] = put(arr.astype(np.float32).tobytes(), 34962)
            a["byteOffset"] = 0
        elif kind == "uv":
            q = np.clip(np.round(arr * 65535), 0, 65535).astype(np.uint16)
            a.update(componentType=5123, normalized=True, byteOffset=0)
            a["bufferView"] = put(q.tobytes(), 34962, 4)
            a.pop("min", None), a.pop("max", None)
        elif kind == "color":
            c = arr[:, :3]
            q = np.clip(np.round(c * 255), 0, 255).astype(np.uint8)
            q = np.concatenate([q, np.full((len(q), 1), 255, np.uint8)], axis=1)
            a.update(componentType=5121, normalized=True, type="VEC4", byteOffset=0)
            a["bufferView"] = put(q.tobytes(), 34962, 4)
            a.pop("min", None), a.pop("max", None)
        elif kind == "weights":
            w = arr / np.maximum(arr.sum(axis=1, keepdims=True), 1e-9)
            q = np.floor(w * 255).astype(np.int32)
            rest = 255 - q.sum(axis=1)
            q[np.arange(len(q)), np.argmax(w, axis=1)] += rest
            a.update(componentType=5121, normalized=True, byteOffset=0)
            a["bufferView"] = put(q.astype(np.uint8).tobytes(), 34962, 4)
            a.pop("min", None), a.pop("max", None)
        else:
            dt = np.dtype(COMP[a["componentType"]])
            stride = NCOMP[a["type"]] * dt.itemsize
            tgt = old_bv.get("target")
            st = stride if tgt == 34962 and stride % 4 == 0 else None
            if tgt == 34962 and stride % 4:
                # joints as 4 bytes are already aligned; anything else is widened by padding rows
                st = None
            a["byteOffset"] = 0
            a["bufferView"] = put(arr.astype(dt).tobytes(), tgt, st)
    # shape keys that touch few vertices come as sparse accessors: their two lists are kept as they are
    for a in j["accessors"]:
        for lista in (a["sparse"]["indices"], a["sparse"]["values"]) if "sparse" in a else ():
            bv = j["bufferViews"][lista["bufferView"]]
            s0 = bv.get("byteOffset", 0)
            lista["bufferView"] = put(binb[s0:s0 + bv["byteLength"]])
    for img in j.get("images", []):
        bv = j["bufferViews"][img["bufferView"]]
        s0 = bv.get("byteOffset", 0)
        img["bufferView"] = put(binb[s0:s0 + bv["byteLength"]])
    j["bufferViews"] = views
    j["buffers"] = [{"byteLength": len(out)}]
    ext = set(j.get("extensionsUsed", [])) | {"KHR_mesh_quantization"}
    j["extensionsUsed"] = sorted(ext)
    req = set(j.get("extensionsRequired", [])) | {"KHR_mesh_quantization"}
    j["extensionsRequired"] = sorted(req)
    js = json.dumps(j, separators=(",", ":")).encode("utf-8")
    while len(js) % 4:
        js += b" "
    while len(out) % 4:
        out.append(0)
    total = 12 + 8 + len(js) + 8 + len(out)
    with open(path, "wb") as f:
        f.write(struct.pack("<III", 0x46546C67, 2, total))
        f.write(struct.pack("<II", len(js), 0x4E4F534A))
        f.write(js)
        f.write(struct.pack("<II", len(out), 0x004E4942))
        f.write(bytes(out))
    return total
