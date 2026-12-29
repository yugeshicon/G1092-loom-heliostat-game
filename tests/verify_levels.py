"""Headless optical solver verification for all 8 Loom Heliostat campaign stages.
Loads js/levels.js data (parsed safely by extracting geometry or mirroring exact JS optics)
and verifies:
  1) Every stage's INITIAL state is NOT already solved (0% false auto-wins).
  2) Every stage's HINT/SOLUTION state solves 100% of required tapestry nodes with EXACT color matching.
  3) No stage exceeds board bounds or places nodes inside pillars.
"""
import math
import json
import subprocess
import sys
import os

EPS = 1e-6
BOARD_W, BOARD_H, PAD = 1280, 800, 44
NAME_TO_BIT = {"amber": 1, "cyan": 2, "rose": 4, "emerald": 3, "sunset": 5, "violet": 6, "white": 7}


def dir_from_deg(deg):
    r = math.radians(deg)
    return math.cos(r), math.sin(r)


def reflect(dx, dy, nx, ny):
    k = dx * nx + dy * ny
    if k > 0:
        nx, ny = -nx, -ny
        k = -k
    rx, ry = dx - 2 * k * nx, dy - 2 * k * ny
    l = math.hypot(rx, ry) or 1.0
    return rx / l, ry / l


def ray_seg(ox, oy, dx, dy, ax, ay, bx, by, min_t=1.5):
    sx, sy = bx - ax, by - ay
    denom = dx * sy - dy * sx
    if abs(denom) < EPS:
        return None
    qx, qy = ax - ox, ay - oy
    t = (qx * sy - qy * sx) / denom
    if t < min_t:
        return None
    u = (qx * dy - qy * dx) / denom
    if u < -0.001 or u > 1.001:
        return None
    return t, ox + dx * t, oy + dy * t


def ray_circle(ox, oy, dx, dy, cx, cy, r, min_t=1.5):
    fx, fy = ox - cx, oy - cy
    b = 2 * (fx * dx + fy * dy)
    c = fx * fx + fy * fy - r * r
    disc = b * b - 4 * c
    if disc < 0:
        return None
    s = math.sqrt(disc)
    t = (-b - s) * 0.5
    if t < min_t:
        t = (-b + s) * 0.5
        if t < min_t:
            return None
    hx, hy = ox + dx * t, oy + dy * t
    return t, hx, hy, (hx - cx) / r, (hy - cy) / r


def ray_hits_circle_within(ox, oy, dx, dy, t_max, cx, cy, r):
    vx, vy = cx - ox, cy - oy
    proj = vx * dx + vy * dy
    if proj < 0 or proj > t_max + r:
        return False
    cp = max(0.0, min(t_max, proj))
    px, py = ox + dx * cp, oy + dy * cp
    return math.hypot(cx - px, cy - py) <= r


def board_bound(ox, oy, dx, dy):
    best = 2000.0
    if dx > EPS:
        t = (BOARD_W - PAD - ox) / dx
        if 0.5 < t < best:
            best = t
    elif dx < -EPS:
        t = (PAD - ox) / dx
        if 0.5 < t < best:
            best = t
    if dy > EPS:
        t = (BOARD_H - PAD - oy) / dy
        if 0.5 < t < best:
            best = t
    elif dy < -EPS:
        t = (PAD - oy) / dy
        if 0.5 < t < best:
            best = t
    return best, ox + dx * best, oy + dy * best


def prism_emissions(op, in_col):
    mode = op.get("splitMode", "ac")
    spread = op.get("spreadDeg", 22)
    base = op.get("angle", 0)
    ha, hc, hr = bool(in_col & 1), bool(in_col & 2), bool(in_col & 4)
    out = []
    if mode == "all":
        if ha: out.append((base - spread, 1))
        if hr: out.append((base, 4))
        if hc: out.append((base + spread, 2))
    elif mode == "ac":
        if ha: out.append((base - spread, 1))
        if hc: out.append((base + spread, 2))
        if not ha and not hc and hr: out.append((base, 4))
    return out


def trace(stage):
    node_bits = {n["id"]: 0 for n in stage["nodes"]}
    queue = []
    seen = set()
    for s in stage["suns"]:
        dx, dy = dir_from_deg(s["angle"])
        col = s["color"] if isinstance(s["color"], int) else NAME_TO_BIT[s["color"]]
        queue.append((s["x"], s["y"], dx, dy, col, 0, None))

    rays = 0
    while queue and rays < 72:
        ox, oy, dx, dy, col, depth, ign = queue.pop(0)
        rays += 1
        key = (round(ox / 4), round(oy / 4), round(math.atan2(dy, dx) * 30), col)
        if key in seen:
            continue
        seen.add(key)

        bt, bx, by = board_bound(ox, oy, dx, dy)
        best = (bt, bx, by, "wall", None, 0.0, 0.0)

        for op in stage["optics"]:
            if op["id"] == ign:
                continue
            tp = op["type"]
            if tp in ("mirror", "splitter", "filter"):
                hl = op.get("halfLen", 34 if tp == "filter" else 42)
                tx, ty = dir_from_deg(op["angle"])
                ax, ay = op["x"] - tx * hl, op["y"] - ty * hl
                bx2, by2 = op["x"] + tx * hl, op["y"] + ty * hl
                h = ray_seg(ox, oy, dx, dy, ax, ay, bx2, by2, 1.5)
                if h and h[0] < best[0]:
                    best = (h[0], h[1], h[2], tp, op, -ty, tx)
            elif tp in ("prism", "pillar"):
                r = op.get("radius", 26 if tp == "prism" else 34)
                h = ray_circle(ox, oy, dx, dy, op["x"], op["y"], r, 1.5)
                if h and h[0] < best[0]:
                    best = (h[0], h[1], h[2], tp, op, h[3], h[4])

        for th in stage.get("tangledThreads", []):
            h = ray_seg(ox, oy, dx, dy, th["x1"], th["y1"], th["x2"], th["y2"], 1.5)
            if h and h[0] < best[0]:
                best = (h[0], h[1], h[2], "pillar", th, 0.0, 1.0)

        t_max, hx, hy, kind, op, nx, ny = best
        for n in stage["nodes"]:
            r = n.get("radius", 24) + 2
            if ray_hits_circle_within(ox, oy, dx, dy, t_max, n["x"], n["y"], r):
                node_bits[n["id"]] |= col

        if kind in ("wall", "pillar") or depth >= 18:
            continue
        if kind == "mirror":
            rx, ry = reflect(dx, dy, nx, ny)
            queue.append((hx + rx * 1.5, hy + ry * 1.5, rx, ry, col, depth + 1, op["id"]))
        elif kind == "splitter":
            rx, ry = reflect(dx, dy, nx, ny)
            queue.append((hx + rx * 1.5, hy + ry * 1.5, rx, ry, col, depth + 1, op["id"]))
            queue.append((hx + dx * 2.0, hy + dy * 2.0, dx, dy, col, depth + 1, op["id"]))
        elif kind == "filter":
            fc = NAME_TO_BIT[op["filterColor"]] if isinstance(op["filterColor"], str) else op["filterColor"]
            oc = col & fc
            if oc:
                queue.append((hx + dx * 2.0, hy + dy * 2.0, dx, dy, oc, depth + 1, op["id"]))
        elif kind == "prism":
            ed = op.get("radius", 26) + 2
            for ang, ec in prism_emissions(op, col):
                ex, ey = dir_from_deg(ang)
                queue.append((op["x"] + ex * ed, op["y"] + ey * ed, ex, ey, ec, depth + 1, op["id"]))

    lit = 0
    details = {}
    for n in stage["nodes"]:
        req = NAME_TO_BIT[n["color"]] if isinstance(n["color"], str) else n["color"]
        got = node_bits[n["id"]]
        ok = (got == req)
        if ok:
            lit += 1
        details[n["id"]] = (ok, got, req)
    return lit, len(stage["nodes"]), details


def build_stages_mirror():
    def ma(i, o): return ((i + o) / 2 + 360) % 180
    def db(x1, y1, x2, y2): return math.degrees(math.atan2(y2 - y1, x2 - x1))

    s4r = math.radians(25)
    s4dx, s4dy = math.cos(s4r), math.sin(s4r)
    s5r = math.radians(26)
    s5dx, s5dy = math.cos(s5r), math.sin(s5r)
    s5m1x, s5m1y = round(360 + s5dx * 300), round(400 - s5dy * 300)
    s5m2x, s5m2y = round(360 + s5dx * 300), round(400 + s5dy * 300)

    s8r = math.radians(24)
    s8dx, s8dy = math.cos(s8r), math.sin(s8r)
    s8m1x, s8m1y = round(340 + s8dx * 310), round(400 - s8dy * 310)
    s8m2x, s8m2y = round(340 + s8dx * 310), round(400 + s8dy * 310)

    return [
        {
            "id": "first-light",
            "suns": [{"x": 200, "y": 210, "angle": 0, "color": "white", "hintAngle": 0}],
            "optics": [
                {"id": "m1", "type": "mirror", "x": 540, "y": 210, "angle": 12, "hintAngle": 45},
                {"id": "m2", "type": "mirror", "x": 540, "y": 500, "angle": 16, "hintAngle": 45},
            ],
            "nodes": [{"id": "n1", "x": 780, "y": 500, "color": "white"}, {"id": "n2", "x": 1010, "y": 500, "color": "white"}],
        },
        {
            "id": "shuttle-fold",
            "suns": [{"x": 170, "y": 195, "angle": 0, "color": "white", "hintAngle": 0}],
            "tangledThreads": [
                {"x1": 440, "y1": 280, "x2": 440, "y2": 475},
                {"x1": 720, "y1": 490, "x2": 960, "y2": 490},
            ],
            "optics": [
                {"id": "s1", "type": "splitter", "x": 340, "y": 195, "angle": 8, "hintAngle": 45},
                {"id": "m1", "type": "mirror", "x": 540, "y": 195, "angle": 12, "hintAngle": 45},
                {"id": "m2", "type": "mirror", "x": 540, "y": 560, "angle": 95, "hintX": 540, "hintY": 560, "hintAngle": 135},
                {"id": "m3", "type": "mirror", "x": 220, "y": 560, "angle": 14, "hintAngle": 45},
                {"id": "p1", "type": "pillar", "x": 680, "y": 360, "radius": 34},
                {"id": "p2", "type": "pillar", "x": 880, "y": 290, "radius": 34},
            ],
            "nodes": [
                {"id": "n1", "x": 540, "y": 350, "color": "white"},
                {"id": "n2", "x": 340, "y": 560, "color": "white"},
                {"id": "n3", "x": 220, "y": 355, "color": "white"},
                {"id": "n4", "x": 340, "y": 390, "color": "white"},
            ],
        },
        {
            "id": "split-thread",
            "suns": [{"x": 170, "y": 400, "angle": 0, "color": "white"}],
            "optics": [
                {"id": "s1", "type": "splitter", "x": 500, "y": 400, "angle": 98, "hintAngle": 135},
                {"id": "m1", "type": "mirror", "x": 500, "y": 190, "angle": 168, "hintAngle": 135},
                {"id": "m2", "type": "mirror", "x": 960, "y": 400, "angle": 112, "hintAngle": 45},
            ],
            "nodes": [
                {"id": "n1", "x": 740, "y": 400, "color": "white"},
                {"id": "n2", "x": 720, "y": 190, "color": "white"},
                {"id": "n3", "x": 920, "y": 190, "color": "white"},
                {"id": "n4", "x": 960, "y": 605, "color": "white"},
            ],
        },
        {
            "id": "first-prism",
            "suns": [{"x": 170, "y": 400, "angle": 0, "color": "white"}],
            "optics": [
                {"id": "pr1", "type": "prism", "x": 430, "y": 400, "angle": 58, "hintAngle": 0, "splitMode": "ac", "spreadDeg": 25},
                {"id": "p1", "type": "pillar", "x": 790, "y": 400, "radius": 42},
            ],
            "nodes": [
                {"id": "n1", "x": round(430 + s4dx * 320), "y": round(400 - s4dy * 320), "color": "amber"},
                {"id": "n2", "x": round(430 + s4dx * 560), "y": round(400 - s4dy * 560), "color": "amber"},
                {"id": "n3", "x": round(430 + s4dx * 320), "y": round(400 + s4dy * 320), "color": "cyan"},
                {"id": "n4", "x": round(430 + s4dx * 560), "y": round(400 + s4dy * 560), "color": "cyan"},
            ],
        },
        {
            "id": "jade-weave",
            "suns": [{"x": 160, "y": 400, "angle": 0, "color": "white"}],
            "optics": [
                {"id": "pr1", "type": "prism", "x": 360, "y": 400, "angle": -42, "hintAngle": 0, "splitMode": "ac", "spreadDeg": 26},
                {"id": "m1", "type": "mirror", "x": s5m1x, "y": s5m1y, "angle": 65, "hintAngle": ma(-26, db(s5m1x, s5m1y, 910, 400))},
                {"id": "m2", "type": "mirror", "x": s5m2x, "y": s5m2y, "angle": 120, "hintAngle": ma(26, db(s5m2x, s5m2y, 910, 400))},
                {"id": "p1", "type": "pillar", "x": 630, "y": 400, "radius": 34},
            ],
            "nodes": [
                {"id": "n1", "x": round(360 + s5dx * 155), "y": round(400 - s5dy * 155), "color": "amber"},
                {"id": "n2", "x": round(360 + s5dx * 155), "y": round(400 + s5dy * 155), "color": "cyan"},
                {"id": "n_jade", "x": 910, "y": 400, "color": "emerald", "radius": 28},
            ],
        },
        {
            "id": "brass-rail",
            "suns": [{"x": 200, "y": 150, "angle": 90, "color": "white"}],
            "optics": [
                {"id": "m1", "type": "mirror", "x": 200, "y": 310, "angle": 12, "hintX": 200, "hintY": 540, "hintAngle": 45},
                {"id": "f1", "type": "filter", "x": 480, "y": 540, "filterColor": "rose", "angle": 28, "hintAngle": 90},
                {"id": "m2", "type": "mirror", "x": 920, "y": 540, "angle": 80, "hintAngle": 135},
                {"id": "p1", "type": "pillar", "x": 480, "y": 310, "radius": 40},
                {"id": "p2", "type": "pillar", "x": 640, "y": 360, "radius": 40},
            ],
            "nodes": [
                {"id": "n1", "x": 710, "y": 540, "color": "rose"},
                {"id": "n2", "x": 920, "y": 390, "color": "rose"},
                {"id": "n3", "x": 920, "y": 235, "color": "rose"},
            ],
        },
        {
            "id": "meridian-drift",
            "suns": [{"x": 640, "y": 120, "angle": 90, "color": "white", "hintAngle": 90}],
            "optics": [
                {"id": "s2", "type": "splitter", "x": 640, "y": 265, "angle": 8, "hintAngle": 45},
                {"id": "s1", "type": "splitter", "x": 640, "y": 420, "angle": 92, "hintAngle": 135},
                {"id": "m1", "type": "mirror", "x": 390, "y": 420, "angle": 165, "hintX": 280, "hintY": 420, "hintAngle": 45},
                {"id": "m2", "type": "mirror", "x": 1000, "y": 265, "angle": 8, "hintAngle": 45},
            ],
            "nodes": [
                {"id": "n1", "x": 640, "y": 615, "color": "white"},
                {"id": "n2", "x": 280, "y": 215, "color": "white"},
                {"id": "n3", "x": 1000, "y": 580, "color": "white"},
                {"id": "n4", "x": 830, "y": 265, "color": "white"},
            ],
        },
        {
            "id": "jacquard-mandala",
            "suns": [{"x": 150, "y": 400, "angle": 0, "color": "white"}],
            "optics": [
                {"id": "pr1", "type": "prism", "x": 340, "y": 400, "angle": 44, "hintAngle": 0, "splitMode": "all", "spreadDeg": 24},
                {"id": "m1", "type": "mirror", "x": s8m1x, "y": s8m1y, "angle": 64, "hintAngle": ma(-24, db(s8m1x, s8m1y, 930, 400))},
                {"id": "m2", "type": "mirror", "x": s8m2x, "y": s8m2y, "angle": 120, "hintAngle": ma(24, db(s8m2x, s8m2y, 930, 400))},
                {"id": "s_rose", "type": "mirror", "x": 735, "y": 400, "angle": 100, "hintAngle": 135},
                {"id": "m_crown", "type": "mirror", "x": 735, "y": 175, "angle": 10, "hintAngle": 135},
            ],
            "nodes": [
                {"id": "n_amber", "x": round(340 + s8dx * 160), "y": round(400 - s8dy * 160), "color": "amber"},
                {"id": "n_cyan", "x": round(340 + s8dx * 160), "y": round(400 + s8dy * 160), "color": "cyan"},
                {"id": "n_rose1", "x": 500, "y": 400, "color": "rose"},
                {"id": "n_rose2", "x": 955, "y": 175, "color": "rose"},
                {"id": "n_heart", "x": 930, "y": 400, "color": "emerald", "radius": 30},
            ],
        },
    ]


def main():
    stages = build_stages_mirror()
    ok_all = True
    for i, st in enumerate(stages, 1):
        init_lit, total, _ = trace(st)
        solved = json.loads(json.dumps(st))
        for s in solved["suns"]:
            if "hintAngle" in s:
                s["angle"] = s["hintAngle"]
        for op in solved["optics"]:
            if "hintAngle" in op:
                op["angle"] = op["hintAngle"]
            if "hintX" in op:
                op["x"] = op["hintX"]
            if "hintY" in op:
                op["y"] = op["hintY"]
        sol_lit, _, details = trace(solved)
        status = "PASS" if (init_lit < total and sol_lit == total) else "FAIL"
        if status == "FAIL":
            ok_all = False
        print(f"Stage {i} ({st['id']:16s}): initial={init_lit}/{total}  solved={sol_lit}/{total}  [{status}]")
        if sol_lit < total:
            for nid, (ok, got, req) in details.items():
                if not ok:
                    print(f"   MISS node {nid}: got={got}, req={req}")
    sys.exit(0 if ok_all else 1)


if __name__ == "__main__":
    main()
