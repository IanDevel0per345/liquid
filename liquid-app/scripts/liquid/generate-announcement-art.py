#!/usr/bin/env python3
"""
Redraws the artwork of the two "new feature" cards (invite friends and group
chats) in the Liquid identity: black, white and grays, with the Liquid mark.
Run from the repo root: python3 scripts/liquid/generate-announcement-art.py
"""
import math
import os

from PIL import Image, ImageDraw, ImageFilter, ImageFont

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
FONT = lambda name, size: ImageFont.truetype(os.path.join(ROOT, 'assets/fonts/inter', name), size)
SS = 2  # supersampling


def mark(height, color):
    src = Image.open(os.path.join(ROOT, 'assets/liquid/logo-source.png')).convert('L')
    src = src.crop(src.getbbox())
    w = round(height * src.width / src.height)
    layer = Image.new('RGBA', (w, height), color)
    layer.putalpha(src.resize((w, height), Image.LANCZOS))
    return layer


def save(img, rel):
    path = os.path.join(ROOT, rel)
    img.save(path, 'WEBP', quality=92)
    print('wrote', rel, img.size)


# ------------------------------------------------------------ invite friends
def invite():
    W, H = 754 * SS, 440 * SS
    img = Image.new('RGBA', (W, H))
    d = ImageDraw.Draw(img)
    for y in range(H):
        t = y / H
        c = round(246 - 40 * t)
        d.line([(0, y), (W, y)], fill=(c, c, c + 2, 255))

    # Phone, tilted, with the Liquid mark.
    pw, ph = 190 * SS, 360 * SS
    phone = Image.new('RGBA', (pw, ph), (0, 0, 0, 0))
    pd = ImageDraw.Draw(phone)
    pd.rounded_rectangle([0, 0, pw - 1, ph - 1], radius=34 * SS, fill=(14, 14, 16, 255))
    pd.rounded_rectangle([10 * SS, 10 * SS, pw - 11 * SS, ph - 11 * SS], radius=27 * SS, fill=(34, 34, 38, 255))
    m = mark(76 * SS, (255, 255, 255, 255))
    phone.alpha_composite(m, ((pw - m.width) // 2, 100 * SS))
    phone = phone.rotate(16, resample=Image.BICUBIC, expand=True)
    shadow = Image.new('RGBA', phone.size, (0, 0, 0, 0))
    shadow.putalpha(phone.getchannel('A').point(lambda v: v // 3))
    shadow = shadow.filter(ImageFilter.GaussianBlur(18 * SS))
    img.alpha_composite(shadow, (190 * SS, 70 * SS))
    img.alpha_composite(phone, (180 * SS, 50 * SS))

    # Dotted trail and paper airplane.
    pts = []
    for i in range(0, 60):
        t = i / 59
        x = 400 + 190 * t
        y = 120 - 60 * math.sin(t * math.pi) - 30 * t
        pts.append((x * SS, y * SS))
    for i, (x, y) in enumerate(pts):
        if i % 3 == 0:
            r = 3.2 * SS
            d.ellipse([x - r, y - r, x + r, y + r], fill=(255, 255, 255, 255))
    ax, ay = 580 * SS, 50 * SS
    plane = [(ax, ay + 30 * SS), (ax + 110 * SS, ay - 15 * SS), (ax + 48 * SS, ay + 85 * SS), (ax + 38 * SS, ay + 55 * SS)]
    d.polygon(plane, fill=(14, 14, 16, 255))
    d.polygon([plane[0], plane[3], plane[2]], fill=(60, 60, 66, 255))
    return img.resize((754, 440), Image.LANCZOS)


# --------------------------------------------------------------- group chats
THEMES = {
    'light': dict(bubble=(237, 237, 239), text=(17, 17, 17), name=(110, 110, 118), own=(10, 10, 10), own_text=(255, 255, 255)),
    'dark': dict(bubble=(32, 32, 36), text=(245, 245, 247), name=(150, 150, 158), own=(255, 255, 255), own_text=(0, 0, 0)),
    'dim': dict(bubble=(42, 42, 48), text=(245, 245, 247), name=(160, 160, 168), own=(255, 255, 255), own_text=(0, 0, 0)),
}


def avatar(letter, size, shade):
    a = Image.new('RGBA', (size, size), (0, 0, 0, 0))
    d = ImageDraw.Draw(a)
    for y in range(size):
        v = round(shade[0] + (shade[1] - shade[0]) * y / size)
        d.line([(0, y), (size, y)], fill=(v, v, v, 255))
    mask = Image.new('L', (size, size), 0)
    ImageDraw.Draw(mask).ellipse([0, 0, size - 1, size - 1], fill=255)
    a.putalpha(mask)
    d = ImageDraw.Draw(a)
    f = FONT('Inter-Bold.otf', size // 2)
    box = d.textbbox((0, 0), letter, font=f)
    d.text(((size - box[2] - box[0]) / 2, (size - box[3] - box[1]) / 2), letter, font=f, fill=(255, 255, 255, 255))
    return a


def group_chats(theme):
    c = THEMES[theme]
    W, H = 1435 * SS, 962 * SS
    img = Image.new('RGBA', (W, H), (0, 0, 0, 0))
    d = ImageDraw.Draw(img)
    f = FONT('Inter-Medium.otf', 58 * SS)
    fn = FONT('Inter-Medium.otf', 40 * SS)

    def bubble(x, y, text, own=False, name=None, av=None):
        lines = text.split('\n')
        box = d.textbbox((0, 0), max(lines, key=len), font=f)
        line_h = 76 * SS
        w, h = box[2] + 90 * SS, box[3] + 70 * SS + line_h * (len(lines) - 1)
        if own:
            x = W - w - 150 * SS
        if name:
            d.text((x + 6 * SS, y - 60 * SS), name, font=fn, fill=c['name'] + (255,))
        fill = (c['own'] if own else c['bubble']) + (255,)
        d.rounded_rectangle([x, y, x + w, y + h], radius=h // 2 if own else 56 * SS, fill=fill)
        for i, line in enumerate(lines):
            d.text((x + 45 * SS, y + 28 * SS + i * line_h), line, font=f, fill=(c['own_text'] if own else c['text']) + (255,))
        if av:
            img.alpha_composite(av, (x - 190 * SS, y + h // 2 - 70 * SS))

    bubble(330 * SS, 120 * SS, 'Did you hear the news?\nLiquid has group chats now!', name='Ana',
           av=avatar('A', 140 * SS, (90, 40)))
    bubble(0, 440 * SS, 'omg, no way', own=True)
    bubble(330 * SS, 650 * SS, 'Wow, 50 people in one chat!', name='Leo', av=avatar('L', 140 * SS, (150, 80)))
    bubble(330 * SS, 850 * SS, 'You can send invite links too!', name='Mia', av=avatar('M', 140 * SS, (70, 20)))
    return img.resize((1435, 962), Image.LANCZOS)


# The invite card banner (invite_friends_announcement_nux.webp) is now the
# photo supplied by the owner, so it is no longer generated here.
for theme in THEMES:
    save(group_chats(theme), f'assets/images/groupchats_announcement_{theme}.webp')
