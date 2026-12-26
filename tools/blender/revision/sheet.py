import bpy, sys, numpy as np
a = sys.argv[sys.argv.index("--")+1:]
out, files, cols = a[0], a[1].split(","), int(a[2])
ims = []
for f in files:
    im = bpy.data.images.load(f); w, h = im.size
    ims.append(np.array(im.pixels[:], dtype=np.float32).reshape(h, w, 4))
h, w = ims[0].shape[:2]; rows = (len(ims)+cols-1)//cols
sheet = np.ones((rows*h, cols*w, 4), np.float32)
for i, im in enumerate(ims):
    r, c = divmod(i, cols); rr = rows-1-r
    sheet[rr*h:(rr+1)*h, c*w:(c+1)*w] = im
o = bpy.data.images.new("s", cols*w, rows*h); o.pixels.foreach_set(sheet.ravel())
o.filepath_raw = out; o.file_format = "JPEG"; o.save()
