from common import W,H,INK,plate,vignette
def defs2(extra=""):
    return f'''<defs>
<filter id="sketch" x="-5%" y="-5%" width="110%" height="110%"><feTurbulence type="fractalNoise" baseFrequency="0.028" numOctaves="2" seed="4" result="n"/><feDisplacementMap in="SourceGraphic" in2="n" scale="2.4"/></filter>
<filter id="paper" x="0" y="0" width="100%" height="100%"><feTurbulence type="fractalNoise" baseFrequency="0.8" numOctaves="2" seed="9" result="t"/><feColorMatrix type="matrix" values="0 0 0 0 0.45  0 0 0 0 0.36  0 0 0 0 0.22  0 0 0 0.14 0"/></filter>
<filter id="blur3" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="3"/></filter>
<filter id="blur6" x="-20%" y="-20%" width="140%" height="140%"><feGaussianBlur stdDeviation="6"/></filter>
<filter id="blur14" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="14"/></filter>
<filter id="soft" x="-30%" y="-30%" width="160%" height="160%"><feGaussianBlur stdDeviation="10"/></filter>
<linearGradient id="hshade" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#fff" stop-opacity=".18"/><stop offset=".55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#000" stop-opacity=".45"/></linearGradient>
<radialGradient id="vig" cx="50%" cy="48%" r="75%"><stop offset="0.55" stop-color="#000" stop-opacity="0"/><stop offset="1" stop-color="#140a04" stop-opacity="0.45"/></radialGradient>
<pattern id="scl" width="20" height="15" patternUnits="userSpaceOnUse"><path d="M0 11 q 5 -11 10 0 q 5 -11 10 0 M-10 4 q 5 -11 10 0 q 5 -11 10 0 q 5 -11 10 0" fill="none" stroke="#000" stroke-width="1.5" opacity=".38"/></pattern>
<pattern id="sclL" width="28" height="20" patternUnits="userSpaceOnUse"><path d="M0 15 q 7 -15 14 0 q 7 -15 14 0 M-14 5 q 7 -15 14 0 q 7 -15 14 0 q 7 -15 14 0" fill="none" stroke="#000" stroke-width="1.8" opacity=".4"/></pattern>
<pattern id="fur" width="14" height="12" patternUnits="userSpaceOnUse"><path d="M2 10 l 4 -9 M8 11 l 3 -8 M12 9 l -2 -7" stroke="#000" stroke-width="1.5" fill="none" opacity=".42" stroke-linecap="round"/><path d="M5 9 l 2 -6 M10 10 l 2 -5" stroke="#fff" stroke-width="1.1" fill="none" opacity=".16" stroke-linecap="round"/></pattern>
{extra}</defs>'''
def svg_open(): return f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}" width="{W}" height="{H}">'
