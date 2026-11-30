#!/usr/bin/env python3
"""
Regenerates every raster brand asset from assets/liquid/logo-source.png
(white mark on a black background). Run from the repo root:

  python3 scripts/liquid/generate-brand-assets.py
"""
import glob
import os
import sys

from PIL import Image, ImageDraw

ROOT = os.path.abspath(os.path.join(os.path.dirname(__file__), '..', '..'))
SRC = os.path.join(ROOT, 'assets/liquid/logo-source.png')


def p(*parts):
    return os.path.join(ROOT, *parts)


def load_mark():
    """Mark as an 'L' alpha mask, tightly cropped."""
    mask = Image.open(SRC).convert('L')
    return mask.crop(mask.getbbox())


MARK = load_mark()


def mark_layer(height, color):
    w = round(height * MARK.width / MARK.height)
    mask = MARK.resize((w, height), Image.LANCZOS)
    layer = Image.new('RGBA', (w, height), color)
    layer.putalpha(mask)
    return layer


def canvas(size, bg=None):
    w, h = size if isinstance(size, tuple) else (size, size)
    return Image.new('RGBA', (w, h), bg or (0, 0, 0, 0))


def place(img, fg, frac):
    """Centers the mark so its height is `frac` of the canvas height."""
    layer = mark_layer(round(img.height * frac), fg)
    x = (img.width - layer.width) // 2
    y = (img.height - layer.height) // 2
    img.alpha_composite(layer, (x, y))
    return img


def gradient(size, top, bottom):
    img = Image.new('RGBA', (size, size))
    d = ImageDraw.Draw(img)
    for y in range(size):
        t = y / (size - 1)
        c = tuple(round(top[i] + (bottom[i] - top[i]) * t) for i in range(3)) + (255,)
        d.line([(0, y), (size, y)], fill=c)
    return img


def save(img, *parts):
    path = p(*parts)
    os.makedirs(os.path.dirname(path), exist_ok=True)
    img.save(path)
    print('wrote', os.path.relpath(path, ROOT), img.size)


BLACK = (0, 0, 0, 255)
WHITE = (255, 255, 255, 255)

# App icons (iOS and Android share the same artwork).
variants = {
    'default_next': (BLACK, WHITE),
    'legacy_light': (WHITE, BLACK),
    'legacy_dark': (BLACK, WHITE),
    'core_flat_black': (BLACK, WHITE),
    'core_flat_white': (WHITE, BLACK),
    'core_flat_blue': ((26, 26, 29, 255), WHITE),
}
for name, (bg, fg) in variants.items():
    for plat in ('ios', 'android'):
        img = place(canvas(1024, bg), fg, 0.56)
        save(img, f'assets/app-icons/{plat}_icon_{"default_next" if name == "default_next" else name}.png')

grads = {
    'core_aurora': ((12, 12, 14), (92, 92, 100)),
    'core_bonfire': ((30, 30, 33), (150, 150, 156)),
    'core_sunrise': ((120, 120, 126), (236, 236, 238)),
    'core_sunset': ((236, 236, 238), (70, 70, 76)),
    'core_midnight': ((0, 0, 0), (44, 44, 50)),
    'core_classic': ((250, 250, 250), (170, 170, 176)),
}
for name, (top, bottom) in grads.items():
    dark_bg = sum(top) + sum(bottom) < 3 * 255
    fg = WHITE if dark_bg else BLACK
    for plat in ('ios', 'android'):
        img = place(gradient(1024, top, bottom), fg, 0.56)
        save(img, f'assets/app-icons/{plat}_icon_{name}.png')

# iOS 26 icon composer layer.
for icon in glob.glob(p('assets/app-icons/*.icon/Assets/*.png')):
    img = place(canvas(1024), WHITE, 0.5)
    img.save(icon)
    print('wrote', os.path.relpath(icon, ROOT))

# Android adaptive icon: foreground lives in the 66% safe zone.
save(place(canvas(1024), WHITE, 0.40), 'assets/icon-android-foreground.png')
save(place(canvas(1024), WHITE, 0.40), 'assets/icon-android-monochrome.png')
save(place(canvas(96), WHITE, 0.7), 'assets/icon-android-notification.png')

# In-app logo, white mark on transparent, same aspect as the source mark.
save(mark_layer(500, WHITE), 'assets/logo.png')
save(mark_layer(500, BLACK), 'assets/liquid/logo-black.png')

# Splash.
save(mark_layer(271, WHITE), 'assets/splash/android-splash-logo-white.png')
save(place(canvas((1170, 2529)), BLACK, 0.12), 'assets/splash/splash.png')
save(place(canvas((1170, 2529)), WHITE, 0.12), 'assets/splash/splash-dark.png')

# Web.
fav = place(canvas(64, BLACK), WHITE, 0.62)
save(fav, 'assets/favicon.png')
save(fav, 'bskyweb/static/favicon.png')
save(place(canvas(32, BLACK), WHITE, 0.62), 'bskyweb/static/favicon-32x32.png')
save(place(canvas(16, BLACK), WHITE, 0.66), 'bskyweb/static/favicon-16x16.png')
save(place(canvas(180, BLACK), WHITE, 0.56), 'bskyweb/static/apple-touch-icon.png')
card = place(canvas((1200, 630), BLACK), WHITE, 0.42)
save(card, 'bskyweb/static/social-card-default.png')
save(card, 'bskyweb/static/social-card-default-gradient.png')
