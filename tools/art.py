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
        a += np.random.default_rng(15).normal(0, 3.6, (*a.shape[:2], 1))
        im = Image.fromarray(np.uint8(np.clip(a, 0, 255)))
        im = im.resize(
            (im.width * 2 // 3, im.height * 2 // 3), Image.Resampling.LANCZOS
        )
    im.save(assets / name, quality=94)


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


def scenery():
    p.rectangle(0, 0, 1120, 300)
    end(grad(0, 0, 0, 300, "bdebdc", "e6f6cf", "fff7bb"))
    for i in range(12):
        r = i * math.pi / 6
        line(
            "fff8bb",
            3,
            (992 + math.cos(r) * 44, 63 + math.sin(r) * 44),
            (992 + math.cos(r) * 51, 63 + math.sin(r) * 51),
        )
    oval(992, 63, 34, 34, "ffda6a")

    def cloud(x, y, z):
        p.save()
        p.translate(x, y)
        p.scale(z, z)
        path(
            "fffef2",
            [
                (0, 0),
                (-15, 0, -10, -14, 6, -13),
                (7, -35, 36, -37, 40, -23),
                (50, -48, 88, -35, 84, -13),
                (103, -16, 112, -3, 101, 0),
            ],
        )
        p.restore()

    cloud(934, 102, 0.83)
    cloud(659, 49, 0.72)
    cloud(1074, 47, 0.7)
    cloud(487, 110, 0.8)
    path(
        "b5e6b5",
        [
            (220, 285),
            (421, 254, 422, 112, 589, 151),
            (720, 174, 728, 68, 876, 146),
            (952, 184, 1004, 72, 1120, 112),
            (1120, 300),
            (220, 300),
        ],
    )
    path(
        "97d6a6",
        [
            (214, 290),
            (420, 270, 470, 115, 718, 185),
            (940, 241, 980, 117, 1120, 131),
            (1120, 300),
            (214, 300),
        ],
    )
    for x, y, z in [
        (592, 198, 42),
        (621, 192, 62),
        (649, 196, 35),
        (1013, 195, 84),
        (1056, 195, 50),
        (1117, 185, 116),
        (490, 211, 60),
    ]:
        oval(x, y - z * 0.65, z * 0.31, z * 0.68, "73c198")
        line("569f71", 2.7, (x, y), (x, y - z * 0.93))
        line("569f71", 2, (x, y - z * 0.6), (x - z * 0.16, y - z * 0.76))
    path(
        "cbe87f",
        [
            (100, 300),
            (300, 220, 523, 149, 679, 184),
            (956, 245, 1004, 125, 1120, 164),
            (1120, 300),
        ],
    )
    path(
        "fff4ac",
        [(510, 300), (640, 199, 622, 210, 545, 183), (664, 192, 735, 193, 619, 300)],
    )
    path(
        grad(0, 185, 0, 300, "dff490", "a1d868"),
        [
            (270, 300),
            (498, 290, 639, 184, 856, 192),
            (1010, 198, 1044, 211, 1120, 217),
            (1120, 300),
        ],
    )
    for _ in range(140):
        x = random.randrange(472, 1120)
        y = random.randrange(212, 304)
        oval(
            x,
            y,
            random.randrange(1, 6),
            random.uniform(1, 2),
            random.choice(["b2da69", "ecf697", "f8f5a8", "95cf6a"]),
        )
    for x, y, z in [
        (706, 206, 39),
        (750, 226, 75),
        (919, 216, 57),
        (982, 220, 48),
        (1078, 230, 56),
        (1110, 218, 88),
        (660, 223, 32),
    ]:
        grass(x, y, z, ["68b979", "60b58b", "8ec856", "569e6f"])
    for x, y, z in [
        (715, 178, 5),
        (734, 199, 6),
        (943, 176, 7),
        (979, 201, 5),
        (1070, 190, 6),
        (1107, 158, 8),
        (637, 225, 5),
    ]:
        flower(x, y, z)
    oval(833, 250, 173, 17, "90c45c")
    p.save()
    p.translate(829, 156)
    p.rotate(-0.085)
    bunny()
    book()
    p.restore()
    chick(943, 224)
    for x, y, w, hue in [
        (681, 243, 85, "518cd5"),
        (688, 227, 83, "ffac42"),
        (676, 210, 85, "5cbca2"),
    ]:
        line(ink, 21, (x, y), (x + w, y))
        line(hue, 16, (x, y), (x + w, y))
        line("fff9d7", 10, (x + 8, y), (x + w + 1, y))
        line("f7d596", 1, (x + 13, y + 1), (x + w + 2, y + 1))
    for x, y, z in [
        (505, 317, 60),
        (580, 312, 75),
        (671, 310, 45),
        (982, 309, 64),
        (1053, 310, 91),
        (1113, 310, 132),
    ]:
        grass(x, y, z, ["419972", "74be54", "52af79", "389571", "99d160"])
    for x, y, z, h in [
        (532, 284, 7, "ffcf4c"),
        (604, 264, 7, "fffde6"),
        (556, 252, 5, "fffbd8"),
        (633, 285, 5, "fffce2"),
        (745, 273, 4, "fff8f2"),
        (952, 293, 7, "fffdeb"),
        (1029, 249, 9, "fffdf5"),
        (1060, 271, 7, "ffda55"),
        (995, 273, 5, "ffda68"),
        (1090, 223, 8, "fffce2"),
    ]:
        flower(x, y, z, h)
    p.set_dash([4, 6])
    line(
        "78b994",
        1.65,
        (390, 182),
        (458, 145, 527, 198, 549, 122),
        (575, 48, 505, 85, 546, 101),
        (573, 110, 601, 83, 615, 82),
    )
    p.set_dash([])
    path(
        "fffef1", [(603, 66), (667, 54), (635, 97), (626, 79), (603, 66)], "66aa99", 2.5
    )
    path("a3dbc8", [(626, 79), (667, 54), (631, 84), (625, 93), (626, 79)], "66aa99", 2)
    for x, y, z in [
        (760, 109, 7),
        (925, 90, 8),
        (909, 118, 4),
        (705, 130, 5),
        (1054, 121, 5),
    ]:
        star(x, y, z, "ffffff")
    p.rectangle(0, 0, 740, 300)
    g = c.LinearGradient(0, 0, 740, 0)
    for off, a in [(0, 1), (0.45, 1), (0.75, 0.52), (1, 0)]:
        g.add_color_stop_rgba(off, *rgb("def5e6"), a)
    end(g)


begin(1120, 300)
scenery()
save("meadow.webp", True)
begin(192, 192)
p.translate(96, 102)
p.scale(0.96, 0.96)
bunny()
book()
save("bud.png")


def pill(x, y, w, h, r, f, s=None, t=2):
    p.new_sub_path()
    for j, (cx, cy) in enumerate(
        [(x + w - r, y + r), (x + w - r, y + h - r), (x + r, y + h - r), (x + r, y + r)]
    ):
        p.arc(cx, cy, r, (j - 1) * math.pi / 2, j * math.pi / 2)
    p.close_path()
    end(f, s, t)


begin(192, 192)
p.translate(96, 94)
for side in (-1, 1):
    p.save()
    p.scale(side, 1)
    path(
        "24b57b" if side < 0 else "119c6a",
        [
            (6, 25),
            (17, 6, 50, 3, 69, 1),
            (80, 0, 81, 4, 81, 11),
            (81, 51),
            (81, 58, 79, 61, 69, 62),
            (44, 64, 30, 66, 6, 79),
        ],
    )
    p.restore()
leaf(-1, 6, -0.85, 68, "70cc53")
leaf(1, 2, 0.69, 91, "139f68")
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
