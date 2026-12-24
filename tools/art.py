import cairocffi as c, numpy as np, math, random
from PIL import Image
from pathlib import Path
from io import BytesIO

assets = Path(__file__).resolve().parents[1] / "assets"
random.seed(30)
S = 3


def begin(w, h):
    global surface, p
    surface = c.ImageSurface(c.FORMAT_ARGB32, w * S, h * S)
    p = c.Context(surface)
    p.scale(S, S)
    p.set_line_cap(1)
    p.set_line_join(1)


def save(name, grain=False):
    buf = BytesIO()
    surface.write_to_png(buf)
    im = Image.open(buf)
    if grain:
        a = np.array(im.convert("RGB")).astype(float)
        a += np.random.default_rng(15).normal(0, 3.05, (*a.shape[:2], 1))
        im = Image.fromarray(np.uint8(np.clip(a, 0, 255)))
        im = im.resize(
            (im.width * 2 // 3, im.height * 2 // 3), Image.Resampling.LANCZOS
        )
    im.save(assets / name, quality=90)


def rgb(h):
    return tuple(i / 255 for i in bytes.fromhex(h))


def col(h):
    if type(h) == str:
        p.set_source_rgb(*rgb(h))
    else:
        p.set_source(h)


def end(f, s=None, t=2):
    if f:
        col(f)
        p.fill_preserve()
    if s:
        col(s)
        p.set_line_width(t)
        p.stroke()
    p.new_path()


def path(f, pts, s=None, t=2):
    p.move_to(*pts[0])
    for a in pts[1:]:
        if len(a) == 2:
            p.line_to(*a)
        else:
            p.curve_to(*a)
    end(f, s, t)


def oval(x, y, w, h, f, s=None, t=2, r=0):
    p.save()
    p.translate(x, y)
    p.rotate(r)
    p.scale(w, h)
    p.arc(0, 0, 1, 0, 6.284)
    p.restore()
    end(f, s, t)


def line(s, t, *pts):
    path(None, pts, s, t)


def grad(x, y, X, Y, *colors):
    g = c.LinearGradient(x, y, X, Y)
    for i, h in enumerate(colors):
        g.add_color_stop_rgb(i / (len(colors) - 1), *rgb(h))
    return g


def leaf(x, y, rad, size, f):
    p.save()
    p.translate(x, y)
    p.rotate(rad)
    p.scale(size, size)
    path(
        f,
        [(0, 0), (-0.35, -0.2, -0.33, -0.82, 0, -1), (0.32, -0.92, 0.38, -0.26, 0, 0)],
    )
    p.restore()


def flower(x, y, z, color="fffef0"):
    for i in range(5):
        r = i * math.pi * 0.4
        oval(x + math.sin(r) * z, y - math.cos(r) * z, z * 0.64, z * 0.9, color, r=r)
    oval(x, y, z * 0.64, z * 0.64, "ffb634")


def grass(x, y, z, palette):
    for i in range(9):
        leaf(
            x + (i - 4) * z * 0.095,
            y,
            (i - 4) * 0.26,
            random.uniform(0.55, 1.1) * z,
            random.choice(palette),
        )


def star(x, y, z, f):
    path(
        f,
        [
            (x - z, y),
            (x - z * 0.23, y - z * 0.15, x - z * 0.2, y - z * 0.25, x, y - z),
            (x + z * 0.25, y - z * 0.18, x + z * 0.2, y - z * 0.18, x + z, y),
            (x + z * 0.24, y + z * 0.23, x + z * 0.18, y + z * 0.2, x, y + z),
            (x - z * 0.2, y + z * 0.23, x - z * 0.18, y + z * 0.2, x - z, y),
        ],
    )


ink = "634534"


def bunny():
    # locus at the centre of the cheeks
    fur = grad(0, -66, 0, 62, "fffef6", "fffdf2", "ffe8bc")
    for side in [-1, 1]:
        p.save()
        p.translate(21 * side, -44)
        p.rotate(0.26 * side)
        oval(0, -15, 17, 43, "fffef3", ink, 3.8)
        oval(0, -20, 7, 27, "ffc6a3")
        p.restore()
    oval(0, 32, 58, 51, fur, ink, 4)
    path(
        fur,
        [
            (-71, 0),
            (-70, -23, -55, -58, -28, -58),
            (-10, -62, 13, -62, 30, -56),
            (56, -50, 74, -26, 73, 1),
            (80, 56, -78, 61, -71, 0),
        ],
        ink,
        3.9,
    )
    for i in [-1, 1]:
        oval(i * 42, 11, 12, 7, "ffb59a")
        oval(i * 25, -2, 5.1, 7, "493527")
        oval(i * 25 - 1, -5, 1.65, 1.65, "fffef8")
        for j in [-1, 0, 1]:
            line("fff3da", 1.45, (i * 42 + 4 * j, 9), (i * 42 + 4 * j - 1, 12))
    line(ink, 3.25, (-9, 6), (-9, 12, -1, 11, 0, 6), (0, 12, 9, 12, 9, 6))
    line("437449", 3, (0, -61), (1, -70, -2, -76, -2, -79))
    path(
        "9fd953",
        [(-1, -72), (-20, -68, -25, -82, -23, -86), (-5, -88, -3, -82, -1, -72)],
        "437449",
        2.8,
    )
    path(
        "74c850",
        [(-2, -71), (-2, -88, 9, -93, 22, -91), (23, -80, 14, -68, -2, -71)],
        "437449",
        2.8,
    )


def book():
    for side in (-1, 1):
        p.save()
        p.scale(side, 1)
        oval(39, 79, 22, 14, "fff8d9", ink, 3.6, r=-0.28)
        path("fffbe3", [(0, 41), (8, 30, 26, 27, 55, 25), (51, 65), (0, 82)], ink, 3.2)
        line("eac78c", 1.7, (0, 45), (18, 32, 36, 32, 55, 29))
        path(
            "ff9553",
            [
                (0, 44),
                (18, 37, 41, 33, 60, 31),
                (63, 31, 64, 33, 64, 36),
                (55, 76),
                (54, 79, 52, 80, 49, 80),
                (32, 81, 11, 85, 0, 90),
            ],
            ink,
            3.4,
        )
        line("ffc46a", 2, (6, 48), (27, 41, 40, 40, 56, 37))
        oval(60, 53, 12, 15, "fff9e0", ink, 3.2, r=0.35)
        p.restore()
    star(27, 60, 10, "fff3b0")


def chick(x, y):
    p.save()
    p.translate(x, y)
    oval(0, 21, 25, 5, "88b75e")
    oval(6, 19, 7, 4, "f08d43", ink, 2)
    path(
        "ffcd42",
        [
            (-16, -13),
            (-22, -25, -12, -25, -9, -19),
            (-11, -31, 2, -30, 0, -20),
            (9, -29, 13, -21, 7, -17),
            (23, -12, 21, 3, 31, 0),
            (29, 25, -22, 28, -23, 5),
            (-24, -3, -21, -10, -16, -13),
        ],
        ink,
        2.9,
    )
    oval(-11, -2, 2.8, 3.6, ink)
    oval(-5, 5, 5, 3, "ff9870")
    oval(9, 6, 8, 5, "ffbd20", "aa642b", 2, 0.45)
    path("ff9235", [(-21, -2), (-32, 0), (-22, 5)], ink, 2)
    p.restore()


def scenery(night):
    # Wide illustration with a separate reading area on the left.
    random.seed(1729)

    def tone(sun, moon):
        return moon if night else sun

    def fill(x, y, w, h, color):
        p.rectangle(x, y, w, h)
        end(color)

    sky = grad(
        0,
        0,
        0,
        253,
        *(["182d52", "43668c", "eda988"] if night else ["94dfdc", "cdf2e4", "fff1c6"]),
    )
    fill(0, 0, 1200, 360, sky)
    if night:
        for _ in range(86):
            x, y = random.randrange(1200), random.randrange(176)
            star(x, y, random.uniform(0.9, 3.2), "fef9d1")
        for r, a in [(63, 0.04), (52, 0.08), (43, 0.1)]:
            p.set_source_rgba(1, 0.93, 0.53, a)
            p.arc(662, 74, r, 0, 6.29)
            p.fill()
        oval(662, 74, 34, 34, "fff8cf")
        for x, y, r in [(644, 70, 5), (657, 93, 3), (656, 58, 4)]:
            oval(x, y, r, r, "f2e6b8")
    else:
        oval(662, 74, 40, 40, "ffda78")
        oval(662, 74, 34, 34, "ffe595")
        for i in range(14):
            ang = i * math.pi / 7
            line(
                "ffefae",
                3.5,
                *[
                    (662 + math.cos(ang) * r, 74 + math.sin(ang) * r)
                    for r in [48, 53 + (i % 2) * 4]
                ],
            )

    def cloud(x, y, z):
        p.save()
        p.translate(x, y)
        p.scale(z, z)
        path(
            tone("fffdf0", "59688a"),
            [
                (-73, 0),
                (-74, -6, -59, -7, -49, -7),
                (-50, -19, -36, -27, -24, -24),
                (-13, -52, 23, -51, 31, -23),
                (48, -26, 54, -14, 53, -11),
                (64, -15, 71, -7, 69, -5),
                (104, -3, 99, 0, 90, 0),
            ],
        )
        line(tone("fffdf0", "59688a"), 3, (-86, 7), (-20, 7))
        line(tone("fffdf0", "59688a"), 2, (-94, 15), (-66, 15))
        p.restore()

    cloud(497, 84, 0.76)
    cloud(771, 111, 1.05)
    cloud(1007, 61, 0.55)
    cloud(603, 109, 0.35)
    for x, y, z in [(558, 44, 1), (583, 34, 0.73), (598, 52, 0.65)]:
        line(
            tone("5b998b", "9eb4c4"),
            2,
            (x - z * 8, y - z * 4),
            (x - z * 3, y - z * 4, x - z * 2, y, x, y + z),
            (x + 2 * z, y - 2 * z, x + 4 * z, y - z * 4, x + 8 * z, y - 5 * z),
        )

    # Snow peaks, then ridges and a pine forest reflected on the lake.
    for x, y, z in [(870, 88, 1), (681, 123, 0.72), (540, 111, 0.86), (750, 136, 0.84)]:
        p.save()
        p.translate(x, y)
        p.scale(z, z)
        path(
            tone("99d4ca", "576b89"),
            [
                (-177, 130),
                (-51, 40),
                (-34, 37),
                (-5, 3),
                (0, -1, 2, -2, 8, 5),
                (56, 52),
                (74, 57),
                (170, 130),
            ],
        )
        path(
            tone("74bfbb", "3b5271"),
            [(0, 0), (56, 52), (74, 57), (170, 130), (5, 130), (-9, 84), (12, 63)],
        )
        path(
            tone("f9ffed", "bbced6"),
            [
                (-51, 40),
                (-34, 37),
                (-5, 3),
                (0, -1, 2, -2, 8, 5),
                (56, 52),
                (28, 36),
                (30, 45),
                (10, 25),
                (-1, 40),
                (-7, 27),
                (-33, 49),
                (-29, 37),
            ],
        )
        p.restore()
    for layer in range(3):
        ridge = tone(
            ["86c6a8", "55ab92", "379580"][layer], ["354f6a", "264057", "20374a"][layer]
        )

        def slope(x):
            return (
                179
                + layer * 18
                + math.sin((x + layer * 130) / 92) * 18
                + math.sin((x + layer * 50) / 27) * 4
            )

        path(
            ridge,
            [(0, 252)] + [(x, slope(x)) for x in range(0, 1201, 5)] + [(1200, 252)],
        )
        for x in range(404, 1200, 5):
            h = random.uniform(4, 22)
            y = slope(x) + 3
            path(ridge, [(x - h * 0.32, y), (x, y - h), (x + h * 0.32, y)])
    lake = tone("87daca", "557b96")
    fill(0, 215, 1200, 120, grad(0, 215, 0, 310, lake, tone("d7f5c2", "384e73")))
    for i in range(63):
        x, y = random.uniform(400, 945), random.uniform(216, 301)
        line(
            tone("d2f5da", "94a8bc"),
            random.uniform(0.5, 2.3),
            (x, y),
            (x + random.uniform(4, 34), y),
        )
    for i in range(22):
        y = 217 + i * 2.6
        x = random.uniform(646, 677)
        line(
            "ffefae",
            random.uniform(0.8, 2.8),
            (x - random.uniform(6, 27), y),
            (x + random.uniform(6, 27), y),
        )
    for x, y, z in [(587, 252, 1.0), (723, 230, 0.44)]:
        p.save()
        p.translate(x, y)
        p.scale(z, z)
        path(tone("fffdf1", "f9cf96"), [(-19, -5), (-1, -33), (-1, -5)])
        path("ed8257", [(2, -30), (14, -5), (2, -5)])
        path(tone("497e75", "21374b"), [(-20, -2), (17, -2), (11, 3), (-15, 3)])
        line("fff9d9", 2, (-20, 5), (16, 5))
        p.restore()

    # River bank, tree with a forked trunk and individually clustered foliage.
    path(
        tone("72b95d", "255b51"),
        [
            (240, 326),
            (460, 270, 585, 328, 738, 266),
            (895, 209, 1061, 195, 1200, 163),
            (1200, 360),
            (0, 360),
        ],
    )
    path(
        tone("afd964", "488061"),
        [
            (142, 361),
            (600, 288, 675, 311, 803, 262),
            (912, 221, 1086, 307, 1200, 251),
            (1200, 360),
        ],
    )
    trunk = tone("876044", "41364a")
    path(
        trunk,
        [
            (1043, 262),
            (1098, 215, 1137, 143, 1108, 90),
            (1093, 71, 1041, 78, 1001, 36),
            (1051, 55, 1109, 47, 1123, 68),
            (1148, 50, 1140, 17, 1144, 0),
            (1200, 0),
            (1200, 274),
        ],
    )
    for x in range(1114, 1192, 12):
        line(
            tone("a8784c", "604455"), 3, (x - 47, 256), (x, 207, x + 25, 87, x + 4, 15)
        )
    for j, (a, b, rx, ry) in enumerate(
        [
            (1054, -3, 140, 62),
            (1183, 59, 87, 69),
            (944, -22, 70, 48),
            (1208, 156, 68, 47),
        ]
    ):
        for layer in range(3):
            color = tone(
                ["217766", "349568", "68b963"][layer],
                ["143944", "1d4b4d", "266059"][layer],
            )
            for i in range(24):
                t = math.pi * i / 23
                x = a + math.cos(t) * rx
                y = b + math.sin(t) * ry - layer * 20
                oval(x, y, random.uniform(18, 32), random.uniform(14, 23), color)
            oval(a, b - layer * 21, rx + 5, ry + 2, color)
        for i in range(80):
            x = a + random.uniform(-rx, rx)
            y = b + random.uniform(-6, ry * 0.75)
            leaf(
                x,
                y,
                random.choice([-1.22, 1.05]),
                random.uniform(4, 14),
                tone(random.choice(["99d76e", "7dca67", "439f58"]), "397065"),
            )
    # Hanging lamp.
    line(trunk, 2.5, (1042, 31), (1042, 115))
    if night:
        glow = c.RadialGradient(1042, 140, 4, 1042, 140, 74)
        glow.add_color_stop_rgba(0, 1, 0.72, 0.29, 0.75)
        glow.add_color_stop_rgba(1, 1, 0.64, 0.23, 0)
        fill(965, 60, 155, 160, glow)
    oval(1042, 113, 6, 7, None, ink, 2)
    path(
        "ffcb5b",
        [(1027, 126), (1057, 126), (1054, 157), (1030, 157), (1027, 126)],
        ink,
        3,
    )
    path("fff6b1", [(1034, 131), (1050, 131), (1049, 149), (1035, 149)])
    path(
        "dc7251",
        [(1023, 126), (1036, 116), (1048, 116), (1061, 126), (1023, 126)],
        ink,
        3,
    )
    line(ink, 4, (1028, 158), (1056, 158))

    for i in range(155):
        x = random.uniform(390, 1200)
        y = random.uniform(280, 361)
        if y < 310 and x < 692:
            continue
        for j in range(3):
            leaf(
                x + j * 3,
                y,
                random.uniform(-1, 1),
                random.uniform(3, 10),
                tone(random.choice(["d0e871", "94c65c", "7fba5a"]), "75a55e"),
            )
    oval(891, 304, 181, 19, tone("7db151", "335e4a"))
    # Reading blanket, stitched border, and bookmark.
    path(tone("ffe9ad", "be7968"), [(714, 291), (1001, 275), (1046, 305), (753, 327)])
    p.set_dash([5, 4])
    line("e6935e", 2, (748, 298), (765, 320), (1030, 300))
    p.set_dash([])
    for i, h in enumerate(["448b92", "f09a48", "47956c"]):
        x = 690 + 5 * (i % 2)
        y = 285 - i * 15
        pill(x, y, 100, 18, 7, h, ink, 2.6)
        pill(x + 6, y + 4, 91, 10, 4, "fff7d6")
        line("dfbb86", 1.2, (x + 10, y + 9), (x + 96, y + 9))
    path("dc6448", [(716, 278), (728, 278), (728, 298), (722, 293), (716, 298)])
    p.save()
    p.translate(871, 202)
    p.scale(1.13, 1.13)
    bunny()
    book()
    p.restore()
    chick(991, 271)
    for x, y, z in [
        (691, 155, 5),
        (760, 139, 10),
        (971, 135, 5),
        (986, 174, 9),
        (741, 211, 4),
        (795, 81, 5),
        (1010, 206, 4),
    ]:
        star(x, y, z, "fffbd1")

    for x, y, z in [
        (537, 357, 38),
        (591, 369, 50),
        (1062, 320, 62),
        (1115, 299, 104),
        (1180, 305, 119),
        (942, 389, 58),
        (708, 377, 49),
        (1130, 382, 118),
        (408, 386, 60),
    ]:
        grass(
            x,
            y,
            z,
            tone(["297b59", "68b657", "40975d"], ["153842", "205551", "286355"]),
        )
    for i in range(65):
        x = random.randrange(440, 1200)
        y = random.randrange(321, 367) if x < 1040 else random.randrange(250, 366)
        r = random.uniform(1.2, 4.2)
        flower(x, y, r, random.choice(["fffbe7", "ffd564", "ffa67a"]))
    for x, y, r in [
        (645, 331, 7),
        (529, 348, 9),
        (682, 352, 6),
        (1008, 345, 9),
        (1096, 313, 10),
        (1148, 225, 8),
        (1187, 329, 14),
        (1142, 366, 12),
        (1051, 295, 6),
        (1172, 287, 6),
    ]:
        flower(x, y, r)
    # A warm wash behind the text leaves the lake edge visible.
    wash = c.LinearGradient(60, 0, 687, 0)
    for offset, alpha in [
        (0, 1),
        (0.35, 0.99),
        (0.56, 0.92),
        (0.76, 0.55),
        (0.92, 0.08),
        (1, 0),
    ]:
        wash.add_color_stop_rgba(offset, *rgb(tone("f7f6dc", "1b3542")), alpha)
    fill(0, 0, 687, 360, wash)


def pill(x, y, w, h, r, f, s=None, t=2):
    p.new_sub_path()
    for j, (cx, cy) in enumerate(
        [(x + w - r, y + r), (x + w - r, y + h - r), (x + r, y + h - r), (x + r, y + r)]
    ):
        p.arc(cx, cy, r, (j - 1) * math.pi / 2, j * math.pi / 2)
    p.close_path()
    end(f, s, t)


for night in (False, True):
    begin(1200, 360)
    scenery(night)
    save("night.webp" if night else "meadow.webp", True)
begin(204, 204)
p.translate(102, 105)
bunny()
book()
save("bud.png")

begin(192, 192)
pill(4, 4, 184, 184, 56, "117459")
p.translate(96, 101)
p.scale(0.83, 0.83)
bunny()
book()
save("mark.png")
for size in [192, 512]:
    a = Image.new("RGB", (size, size), "#e2f7e8")
    b = Image.open(assets / "mark.png").resize(
        (int(0.8 * size),) * 2, Image.Resampling.LANCZOS
    )
    a.paste(b, (size // 10, size // 10), b)
    a.save(assets / f"pwa{size}.png")


def tile(n):
    begin(72, 72)
    p.translate(36, 36)
    p.rotate(n)


tile(-0.13)
pill(-30, -15, 60, 39, 8, "528cf3", "305cb2", 2.5)
pill(-30, -20, 60, 39, 8, "90cbff", "305cb2", 2.5)
for y in [-12, -2]:
    for x in range(-23, 23, 10):
        pill(x, y, 7, 6, 1.8, "fffef9", "5289df", 0.8)
pill(-13, 8, 27, 5, 1.5, "fffef9")
save("spell.png")
tile(0.14)
p.arc(0, 1, 24, -math.pi, 0)
end(None, "714cb4", 11)
p.arc(0, 1, 24, -math.pi, 0)
end(None, "be9cff", 6)
for i in (-1, 1):
    p.save()
    p.scale(i, 1)
    pill(16, 0, 15, 23, 7, "a780ef", "714cb4", 2.4)
    pill(11, -3, 9, 29, 4.5, "d9bcff", "714cb4", 2.4)
    line("fffaf2", 2.2, (15, 2), (15, 12))
    p.restore()
save("listen.png")
tile(-0.14)
pill(-23, -24, 46, 53, 6, "f89b4c", "b56327", 2.6)
pill(-23, -28, 46, 53, 6, "ffcd67", "b56327", 2.6)
pill(-14, -18, 30, 34, 4, "fff8df")
for y in [-8, -1, 6]:
    line("f1b464", 2.6, (-8, y), (8, y))
for y in [-15, -4, 7, 16]:
    line("ac592b", 3.4, (-27, y), (-19, y))
p.translate(19, 12)
p.rotate(0.72)
pill(-5, -21, 10, 33, 2, "7cdba9", "26765b", 2.2)
path("ffffee", [(-5, 11), (0, 18), (5, 11), (-5, 11)], "26765b", 2)
save("blank.png")
tile(0.15)
pill(-24, -22, 47, 51, 6, "ff907e", "be534e", 2.6)
pill(-24, -26, 47, 51, 6, "ffaaa0", "be534e", 2.6)
pill(-18, -20, 35, 39, 3, "fff5ee")
pill(-10, -30, 20, 10, 4, "ffda78", "be534e", 2.3)
for i in [-1, 1]:
    line("ff7766", 5, (-7, i * 7), (7, -i * 7))
save("errors.png")
tile(-0.16)
for i in [-1, 1]:
    p.save()
    p.rotate(math.pi if i < 0 else 0)
    path(
        "7ae2b8",
        [
            (-22, -5),
            (-15, -26, 8, -29, 21, -16),
            (26, -21),
            (28, -2),
            (10, -4),
            (14, -9),
            (3, -17, -9, -13, -12, -4),
            (-22, -5),
        ],
        "198865",
        2.8,
    )
    p.restore()
save("random.png")


# Six miniature field guides share one spine and type treatment.
def covers():
    begin(6 * 80, 104)
    for index, palette in enumerate(
        [
            ("197963", "a7d58b", "4fa886"),
            ("365480", "9bcbda", "547daa"),
            ("6c4473", "f4a992", "b36e8d"),
            ("ac4546", "ffbf74", "df715d"),
            ("975321", "f7cd77", "d78846"),
            ("186174", "8de0d1", "4c9caa"),
        ]
    ):
        base, light, mid = palette
        p.save()
        p.translate(index * 80, 0)
        p.rectangle(0, 0, 80, 104)
        p.clip()
        p.rectangle(0, 0, 80, 103)
        end(base)
        for i in range(14):
            star(
                random.randint(11, 80),
                random.randint(35, 70),
                random.uniform(0.35, 1.6),
                "fdfad1",
            )
        oval(31 + index * 5, 58, 10, 10, "fff0b4")
        if index in [1, 2]:
            path(
                mid,
                [(0, 94), (32, 54), (45, 67), (60, 48), (91, 80), (91, 104), (0, 104)],
            )
            path("f8f6ef", [(48, 63), (60, 48), (73, 61), (60, 56)])
        else:
            path(mid, [(0, 68), (35, 46, 55, 89, 80, 61), (80, 101), (0, 101)])
        path(light, [(0, 80), (29, 107, 55, 57, 80, 77), (80, 105), (0, 105)])
        if index % 2 == 0:
            for i in range(9):
                x = random.randrange(7, 82)
                h = random.randrange(12, 32)
                path(base, [(x - 6, 100), (x, 100 - h), (x + 6, 100)])
        else:
            for i in range(4):
                line("ffecbf", 0.8, (48 - i * 4, 80 + i * 4), (66 - i * 4, 80 + i * 4))
        line("fcf5cc", 1, (15, 16), (72, 16))
        line(base, 4, (0, 100), (80, 100))
        line("fff6d3", 2, (4, 100), (78, 100))
        line(base, 3, (0, 103), (80, 103))
        p.set_source_rgba(0, 0, 0, 0.17)
        p.rectangle(0, 0, 8, 104)
        p.fill()
        p.set_source_rgba(1, 1, 1, 0.3)
        p.rectangle(6, 0, 1, 104)
        p.fill()
        p.restore()
    save("covers.webp")


covers()
