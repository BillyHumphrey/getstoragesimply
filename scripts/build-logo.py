"""Regenerates the SVG logo files (src/assets/brand/*.svg, src/assets/favicon.svg) with the wordmark outlined from the bundled fonts.
PNG icons are rendered from apple-source.svg / icon512-source.svg in headless Chrome."""
import os
from fontTools.ttLib import TTFont
from fontTools.varLib.instancer import instantiateVariableFont
from fontTools.pens.svgPathPen import SVGPathPen
from fontTools.pens.transformPen import TransformPen
HERE=os.path.dirname(os.path.abspath(__file__)); FONTS=HERE+"/../src/assets/fonts/"
NAVY="#1F3A52"; BRASS="#B8893A"; BRASS_INK="#7A5513"; CREAM="#FAF6EE"

def load(name,axes):
    f=TTFont(FONTS+name); return instantiateVariableFont(f,axes,inplace=False)
serif=load("fraunces-latin-opsz-normal.woff2",{"wght":600,"opsz":36,"SOFT":0,"WONK":0} if False else {"wght":600,"opsz":36})
sans=load("source-sans-3-latin-wght-normal.woff2",{"wght":650})

def text_path(font,text,size,x,y,tracking=0):
    gs=font.getGlyphSet(); cmap=font.getBestCmap(); upm=font["head"].unitsPerEm
    s=size/upm; pen=SVGPathPen(gs); cx=0
    hmtx=font["hmtx"]
    for ch in text:
        gn=cmap[ord(ch)]
        tp=TransformPen(pen,(s,0,0,-s,x+cx*s,y))
        gs[gn].draw(tp)
        cx+=hmtx[gn][0]+tracking*upm/size
    return pen.getCommands(), cx*s

def key(stroke,accent,sw=3.6):
    return f'''<g fill="none" stroke="{stroke}" stroke-width="{sw}" stroke-linecap="round" stroke-linejoin="round"><path d="M32 5.8 L50.6 20.4 V36.2 Q50.6 37.8 49 37.8 H15 Q13.4 37.8 13.4 36.2 V20.4 Z"/><path d="M32 38 V58.2"/><path d="M32 46.6 H41.2"/><path d="M32 54 H39"/></g>
<circle cx="32" cy="21.6" r="4.3" fill="{accent}"/><path d="M29.7 23.5 L28.6 30.4 H35.4 L34.3 23.5 Z" fill="{accent}"/>'''

TAGLINE=False  # the small "ATLANTA · GWINNETT" line under the wordmark was dropped (declutter, Dec 2026)
def lockup(text_color,tag_color,accent,bg=None):
    p1,w1=text_path(serif,"Get Storage Simply",31,72,45 if not TAGLINE else 38)
    if TAGLINE:
        p2,w2=text_path(sans,"ATLANTA · GWINNETT",10.4,73,55,tracking=0.2)
    else:
        p2,w2="",0
    W=int(max(72+w1,73+w2))+6
    bgr=f'<rect width="{W}" height="64" fill="{bg}"/>' if bg else ""
    return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} 64" width="{W*2}" height="128" role="img" aria-label="Get Storage Simply">{bgr}{key(text_color,accent)}<path d="{p1}" fill="{text_color}"/>{'<path d="'+p2+'" fill="'+tag_color+'"/>' if TAGLINE else ''}</svg>'
out=HERE+"/../src/assets/brand/"
open(out+"logo.svg","w").write(lockup(NAVY,BRASS_INK,BRASS))
open(out+"logo-light.svg","w").write(lockup(CREAM,"#D9AE5E","#D9AE5E"))
open(out+"mark.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64" role="img" aria-label="Get Storage Simply">{key(NAVY,BRASS)}</svg>')
open(out+"../favicon.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="13" fill="{NAVY}"/><g transform="translate(32 32.4) scale(0.8) translate(-32 -32)">{key(CREAM,"#D9AE5E",4.6)}</g></svg>')
open(out+"mark-light.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64">{key(CREAM,"#D9AE5E")}</svg>')
print(open(out+"logo.svg").read()[:120])

open(out+"apple-source.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" fill="{NAVY}"/><g transform="translate(32 32.4) scale(0.72) translate(-32 -32)">{key(CREAM,"#D9AE5E",4.2)}</g></svg>')
open(out+"icon512-source.svg","w").write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 64 64"><rect width="64" height="64" rx="12" fill="{NAVY}"/><g transform="translate(32 32.4) scale(0.76) translate(-32 -32)">{key(CREAM,"#D9AE5E",4.2)}</g></svg>')
