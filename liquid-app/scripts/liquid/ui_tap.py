#!/usr/bin/env python3
"""
Taps the first on-screen element whose text or content description matches a
pattern, using uiautomator. Used by the emulator screenshot workflow.

  ui_tap.py "Sign in" [--last] [--wait 40]
"""
import re
import subprocess
import sys
import time
import xml.etree.ElementTree as ET


def adb(*args):
    return subprocess.run(['adb', *args], capture_output=True, text=True).stdout


def nodes():
    adb('shell', 'uiautomator', 'dump', '/sdcard/ui.xml')
    xml = adb('exec-out', 'cat', '/sdcard/ui.xml')
    try:
        root = ET.fromstring(xml[xml.index('<'):])
    except Exception:
        return []
    return list(root.iter('node'))


def main():
    pattern = re.compile(sys.argv[1], re.I)
    last = '--last' in sys.argv
    wait = int(sys.argv[sys.argv.index('--wait') + 1]) if '--wait' in sys.argv else 40
    end = time.time() + wait
    while time.time() < end:
        hits = []
        for n in nodes():
            label = f"{n.get('text', '')} {n.get('content-desc', '')}".strip()
            if label and pattern.search(label):
                m = re.match(r'\[(\d+),(\d+)\]\[(\d+),(\d+)\]', n.get('bounds', ''))
                if m:
                    x1, y1, x2, y2 = map(int, m.groups())
                    clickable = n.get('clickable') == 'true'
                    hits.append((clickable, (x1 + x2) // 2, (y1 + y2) // 2, label))
        # Prefer clickable elements.
        clickable_hits = [h for h in hits if h[0]] or hits
        if clickable_hits:
            _, x, y, label = clickable_hits[-1 if last else 0]
            if '--dry' in sys.argv:
                # Only wait until the element is on screen (used to take a photo first).
                print(f'found "{label}" at {x},{y}')
                return 0
            print(f'tap "{label}" at {x},{y}')
            adb('shell', 'input', 'tap', str(x), str(y))
            return 0
        time.sleep(2)
    print(f'NOT FOUND: {sys.argv[1]}', file=sys.stderr)
    return 1


sys.exit(main())
