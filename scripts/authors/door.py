"""Page 3. The door stands wide open. Nobody has walked through it for so long that a web hangs in the doorway."""
from ink import *
PALE='#fff0b8'
def web(cx,cy,R,a0,a1,spokes,rings,seed,lw):
    """a cobweb from the corner (cx, cy): spokes, and threads that sag between them"""
    g=np.random.default_rng(seed);A=np.linspace(a0,a1,spokes)+np.r_[0,g.normal(0,.035,spokes-2),0];L=R*np.r_[1.0,g.uniform(.86,1.12,spokes-2),1.0]
    out=[f'M{cx:.1f} {cy:.1f}L{cx+np.cos(a)*l:.1f} {cy+np.sin(a)*l:.1f}' for a,l in zip(A,L)]
    for k in range(1,rings+1):
        q=(k/(rings+.35))**1.12;P=[(cx+np.cos(a)*l*q,cy+np.sin(a)*l*q) for a,l in zip(A,L)];s=f'M{P[0][0]:.1f} {P[0][1]:.1f}'
        for (x1,y1),(x2,y2) in zip(P,P[1:]):
            mx,my=(x1+x2)/2,(y1+y2)/2;s+=f'Q{mx+(cx-mx)*.17:.1f} {my+(cy-my)*.17:.1f} {x2:.1f} {y2:.1f}'
        out.append(s)
    return f'<path d="{"".join(out)}" fill="none" stroke="{INK}" stroke-width="{lw}" stroke-linecap="round" stroke-linejoin="round"/>'
def page(W,H,dx,top,dw,dh,light,out,lw=3,web_r=.8,seed=3,bg=1):
    """light: the outline of the light on the floor or the wall, as points"""
    S=[f'<path d="M{"L".join(f"{x} {y}" for x,y in light)}Z" fill="{SUN}"/>',f'<path d="M{dx} {top}h{dw}v{dh}h{-dw}Z" fill="{PALE}"/>']
    w=dw*.42;sk=dh*.075;base=top+dh
    S.append(f'<path d="M{dx} {top}L{dx-w:.1f} {top-sk:.1f}V{base+sk:.1f}L{dx} {base}Z" fill="{PAPER}"/><circle cx="{dx-w*.80:.1f}" cy="{top+dh*.54:.1f}" r="{dw*.034:.1f}" fill="{INK}"/>')
    S.append(f'<g clip-path="url(#d)">{web(dx+dw,top,dw*web_r,np.pi/2,np.pi,6,5,seed,lw)}</g><clipPath id="d"><path d="M{dx} {top}h{dw}v{dh}h{-dw}Z"/></clipPath>')
    b=f'<rect width="{W}" height="{H}" fill="{INK}"/>' if bg else ''
    open(out,'w').write(f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 {W} {H}">{b}{"".join(S)}</svg>')
