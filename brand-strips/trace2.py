# marks2/*.png (white on transparent) -> marks/*.svg (editable white vector paths)
import glob, potrace, numpy as np
from PIL import Image
for f in sorted(glob.glob('marks2/*.png')):
    im = Image.open(f).split()[-1]
    w, h = im.size
    bm = potrace.Bitmap(np.array(im) <= 128)
    path = bm.trace(turdsize=4, alphamax=1.0, opticurve=True, opttolerance=0.2)
    d = []
    for c in path:
        s = c.start_point; d.append(f'M{s.x:.2f} {s.y:.2f}')
        for seg in c.segments:
            if seg.is_corner: d.append(f'L{seg.c.x:.2f} {seg.c.y:.2f}L{seg.end_point.x:.2f} {seg.end_point.y:.2f}')
            else: d.append(f'C{seg.c1.x:.2f} {seg.c1.y:.2f} {seg.c2.x:.2f} {seg.c2.y:.2f} {seg.end_point.x:.2f} {seg.end_point.y:.2f}')
        d.append('Z')
    svg = f'<svg xmlns="http://www.w3.org/2000/svg" width="{w}" height="{h}" viewBox="0 0 {w} {h}"><path fill="#FFFFFF" fill-rule="evenodd" d="{"".join(d)}"/></svg>'
    open(f[:-4] + '.svg', 'w').write(svg); print(f, len(svg))
