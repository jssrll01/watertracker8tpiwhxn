import math, os, struct, zlib

ACCENT = (14, 165, 183)
WHITE = (255, 255, 255)
HERE = os.path.dirname(os.path.abspath(__file__))
PUB = os.path.join(HERE, "..", "public")
os.makedirs(os.path.join(PUB, "icons"), exist_ok=True)

R, CY, APEX = 0.17, 0.60, 0.20
D = CY - APEX
SINA = R / D
TAN = SINA / math.sqrt(1 - SINA * SINA)
CHORD = R * R / D

def in_drop(x, y, scale):
    x = (x - 0.5) / scale + 0.5
    y = (y - 0.5) / scale + 0.5
    dx, dy = x - 0.5, y - CY
    if dx * dx + dy * dy <= R * R:
        return True
    return -D <= dy <= -CHORD and abs(dx) <= (dy + D) * TAN

def in_round(x, y, rad):
    cx = min(max(x, rad), 1 - rad)
    cy = min(max(y, rad), 1 - rad)
    return (x - cx) ** 2 + (y - cy) ** 2 <= rad * rad

def render(size, rounded, scale):
    ss = 3 if size <= 256 else 2
    total = ss * ss
    rows = []
    for py in range(size):
        row = bytearray([0])
        for px in range(size):
            bg = fg = 0
            for sy in range(ss):
                for sx in range(ss):
                    x = (px + (sx + 0.5) / ss) / size
                    y = (py + (sy + 0.5) / ss) / size
                    if (not rounded) or in_round(x, y, 0.22):
                        bg += 1
                        if in_drop(x, y, scale):
                            fg += 1
            if bg == 0:
                row += bytes((0, 0, 0, 0))
            else:
                f = fg / bg
                c = [int(round(ACCENT[i] * (1 - f) + WHITE[i] * f)) for i in range(3)]
                row += bytes((c[0], c[1], c[2], int(round(255 * bg / total))))
        rows.append(bytes(row))
    return rows

def write_png(path, size, rows):
    def chunk(t, d):
        return struct.pack(">I", len(d)) + t + d + struct.pack(">I", zlib.crc32(t + d) & 0xFFFFFFFF)
    data = (b"\x89PNG\r\n\x1a\n"
            + chunk(b"IHDR", struct.pack(">IIBBBBB", size, size, 8, 6, 0, 0, 0))
            + chunk(b"IDAT", zlib.compress(b"".join(rows), 9))
            + chunk(b"IEND", b""))
    with open(path, "wb") as fh:
        fh.write(data)
    print("wrote", os.path.normpath(path))

targets = [
    ("icons/icon-192.png", 192, True, 1.0),
    ("icons/icon-512.png", 512, True, 1.0),
    ("icons/maskable-512.png", 512, False, 0.8),
    ("apple-touch-icon.png", 180, False, 0.9),
    ("favicon.png", 32, True, 1.0),
]
for rel, size, rounded, scale in targets:
    write_png(os.path.join(PUB, rel), size, render(size, rounded, scale))
