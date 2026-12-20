import swisseph as swe, datetime as dt, sys
swe.set_sid_mode(swe.SIDM_LAHIRI if (sys.argv[1] if len(sys.argv)>1 else 'lahiri')=='lahiri' else swe.SIDM_KRISHNAMURTI)
F=swe.FLG_SWIEPH|swe.FLG_SIDEREAL
def sm(jd): return swe.calc_ut(jd,swe.SUN,F)[0][0], swe.calc_ut(jd,swe.MOON,F)[0][0]
def ends(fn,span,jd0,jd1):
    out=[];jd=jd0
    while jd<jd1:
        i=int(fn(jd)//span); a=jd; b=jd+1.5
        while int(fn(b)//span)==i: b+=0.5
        for _ in range(40):
            mid=(a+b)/2
            if int(fn(mid)//span)==i: a=mid
            else: b=mid
        out.append(b); jd=b+1e-6
    return out
tithi=lambda jd:(lambda s,m:(m-s)%360)(*sm(jd))
nak=lambda jd:sm(jd)[1]
def ist(jd):
    y,m,d,h=swe.revjul(jd); t=dt.datetime(y,m,d)+dt.timedelta(hours=h+5.5); return t.strftime('%m-%d %H:%M')
jd0=swe.julday(2026,12,1,0); jd1=swe.julday(2027,1,1,0)
print('tithi', [ist(j) for j in ends(tithi,12,jd0,jd1)][:12])
print('nak', [ist(j) for j in ends(nak,360/27,jd0,jd1)][:12])
geo=(73.8567,18.5204,0)
r=swe.rise_trans(swe.julday(2026,12,1,-5.5),swe.SUN,swe.CALC_RISE,geo)[1][0]; print('sunrise 1 Dec', ist(r))
