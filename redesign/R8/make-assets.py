from pathlib import Path
from PIL import Image, ImageDraw, ImageFont
from struct import unpack_from

assets = Path("art/logo")
frames = Path("redesign/R8/frames")
frames.mkdir(exist_ok=True)
logo = Image.open(assets / "logo-still.webp").convert("RGBA")
logo = logo.crop(logo.getbbox())
ink = "#121116"
paper = "#fff8ec"

def centered(canvas, mark, width, y):
    mark = mark.resize((width, round(mark.height * width / mark.width)), Image.Resampling.LANCZOS)
    canvas.paste(mark, ((canvas.width - width) // 2, y), mark)

def icon(mark, size, width):
    canvas = Image.new("RGB", (size, size), ink)
    centered(canvas, mark, width, (size - round(mark.height * width / mark.width)) // 2)
    return canvas

for size, width in [(32, 28), (180, 154)]:
    icon(logo, size, width).save(assets / f"favicon-{size}.png", optimize=True)

preview = Image.new("RGB", (448, 236), "#211e24")
draw = ImageDraw.Draw(preview)
label = ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 17)
for x, mark, title in [(24, logo, "完整字标"), (248, logo.crop((401, 0, 624, 270)), "冠字裁切")]:
    card = icon(mark, 176, 152 if x == 24 else 128)
    preview.paste(card, (x, 20))
    native = icon(mark, 32, 28 if x == 24 else 23)
    preview.paste(native, (x + 144, 164))
    draw.text((x + 88, 216), title, fill=paper, font=label, anchor="mm")
preview.save(frames / "favicon.png")

share = Image.new("RGB", (1200, 630))
pixels = share.load()
for y in range(630):
    for x in range(1200):
        glow = max(0, 1 - ((x - 600) / 720) ** 2 - ((y - 260) / 420) ** 2)
        pixels[x, y] = (18 + int(24 * glow), 17 + int(8 * glow), 22 + int(12 * glow))
draw = ImageDraw.Draw(share)
draw.rectangle((24, 24, 1175, 605), outline="#63413e", width=1)
for x in (24, 1175):
    for y in (24, 605):
        draw.rectangle((x-3, y-3, x+3, y+3), fill="#a36259")
centered(share, logo, 590, 104)
draw.line((565, 449, 635, 449), fill="#ad6058", width=2)
draw.text((600, 503), "\u6e38\u620f\u7b56\u5212 \u00b7 \u72ec\u7acb\u6e38\u620f", font=ImageFont.truetype("C:/Windows/Fonts/msyh.ttc", 34), fill=paper, anchor="mm")
share.save(assets / "share.jpg", quality=91, optimize=True)
share.save(frames / "og-image.png", optimize=True)

animation = bytearray((assets / "logo-handwriting.webp").read_bytes())
position = 12
while animation[position:position+4] != b"ANIM":
    length = unpack_from("<I", animation, position + 4)[0]
    position += 8 + length + (length % 2)
assert animation[position+12:position+14] == b"\x00\x00"
animation[position+12:position+14] = b"\x01\x00"
(assets / "logo-handwriting-once.webp").write_bytes(animation)
