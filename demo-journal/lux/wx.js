/*! WX — YH hero weather engine v1.0
 *  Sky, sun, clouds, rain, wind, lightning, haze and birds over a cut-out building render.
 *  Raw WebGL (1 or 2), no dependencies. Every project reuses this file; only the building layer changes.
 *
 *  const wx = WX.mount(host, {
 *    building: 'bld.webp',          // building render, sky cut to transparent (required)
 *    buildingMask: 'mask.webp',     // optional: 2-row atlas (glass, ground, depth | normal-x, roof, tree-height)
 *    trees: 'trees.webp',           // optional: trees on their own layer so they sway in wind
 *    frame: { horizon:.845, base:.865, focusX:.5 },   // where the horizon and the building base sit in the image (0..1)
 *    lat: 31.77, lon: 35.21, tz: 'Asia/Jerusalem',     // from the PROJECT's geocoded address, never the device
 *    state: 'auto',                 // auto | morning | noon | sunset | night | cloudy | drizzle | rain | storm | wind | haze
 *    sunrise, sunset,               // optional Open-Meteo daily values (ISO strings) — preferred for the phase labels when given
 *    lang: 'he'
 *  });
 *  Standard hero framing — frameHero (street preset; identical look for every project):
 *    Model: the approved exterior (fcd.js), rendered with sk_lux2/rr/fcd/fr.js (+ passes PASS=glass / PASS=normal for exact masks).
 *    Camera: at street level 1.8 m, on the main/balcony facade side (yaw .42 here), horizontal distance ~80 m, fov 70,
 *      pitch solved (rr/fcd/solve2.py) so the tower bases sit at 84% and the tallest roof at ~33% of the render: whole towers, looking up.
 *    Cut: wx_engine/work/prep_street.py → assets_street (bld, trees, mask; glass + normals from the material passes).
 *    Hero placement: frame {horizon:.77, base:.84, edge:[.02,.98,.8,.8], scale:.76, fitWidth:false, horizonAt:.667}
 *      → roof ~30% of the hero (live sky above), bases ~72% (above the greeting), thin ground band.
 *  WX.set('rain')            // every mounted hero;   wx.set('rain') — one hero
 *  wx.setWeatherCode(61, {wind:22})  // Open-Meteo current weather_code (+ wind km/h) drives 'auto'
 *  wx.setTime(ms|null)       // freeze/scrub the clock (null = real time)
 */
(function (root) {
  'use strict';
  var D2R = Math.PI / 180, R2D = 180 / Math.PI;

  /* ------------------------------------------------------------------ time zone + NOAA sun */
  var fmtCache = {};
  function fmt(tz) {
    return fmtCache[tz] || (fmtCache[tz] = new Intl.DateTimeFormat('en-US', {
      timeZone: tz, hourCycle: 'h23', year: 'numeric', month: '2-digit', day: '2-digit',
      hour: '2-digit', minute: '2-digit', second: '2-digit'
    }));
  }
  function localParts(ms, tz) {
    var p = fmt(tz).formatToParts(new Date(ms)), o = {};
    for (var i = 0; i < p.length; i++) o[p[i].type] = +p[i].value;
    return { y: o.year, m: o.month, d: o.day, h: o.hour % 24, mi: o.minute, s: o.second };
  }
  function tzOffsetMin(ms, tz) {           // minutes east of UTC at that instant (DST aware)
    var q = localParts(ms, tz);
    return (Date.UTC(q.y, q.m - 1, q.d, q.h, q.mi, q.s) - Math.floor(ms / 1000) * 1000) / 60000;
  }
  function localToUTC(y, m, d, h, mi, tz) {
    var guess = Date.UTC(y, m - 1, d, h, mi || 0);
    var t = guess - tzOffsetMin(guess, tz) * 60000;
    return guess - tzOffsetMin(t, tz) * 60000;
  }
  // NOAA solar position (Meeus-based spreadsheet algorithm). Returns elevation (deg, refracted) and azimuth (deg from N, clockwise).
  function sunPos(ms, lat, lon) {
    var jd = ms / 86400000 + 2440587.5, T = (jd - 2451545) / 36525;
    var L0 = (280.46646 + T * (36000.76983 + T * 0.0003032)) % 360;
    var M = 357.52911 + T * (35999.05029 - 0.0001537 * T);
    var e = 0.016708634 - T * (0.000042037 + 0.0000001267 * T);
    var Mr = M * D2R;
    var C = Math.sin(Mr) * (1.914602 - T * (0.004817 + 0.000014 * T)) + Math.sin(2 * Mr) * (0.019993 - 0.000101 * T) + Math.sin(3 * Mr) * 0.000289;
    var om = 125.04 - 1934.136 * T;
    var lam = (L0 + C - 0.00569 - 0.00478 * Math.sin(om * D2R)) * D2R;
    var eps0 = 23 + (26 + (21.448 - T * (46.815 + T * (0.00059 - T * 0.001813))) / 60) / 60;
    var eps = (eps0 + 0.00256 * Math.cos(om * D2R)) * D2R;
    var dec = Math.asin(Math.sin(eps) * Math.sin(lam));
    var y = Math.pow(Math.tan(eps / 2), 2), L0r = L0 * D2R;
    var eqt = 4 * R2D * (y * Math.sin(2 * L0r) - 2 * e * Math.sin(Mr) + 4 * e * y * Math.sin(Mr) * Math.cos(2 * L0r)
      - 0.5 * y * y * Math.sin(4 * L0r) - 1.25 * e * e * Math.sin(2 * Mr));
    var dayMin = ((ms % 86400000) + 86400000) % 86400000 / 60000;
    var tst = ((dayMin + eqt + 4 * lon) % 1440 + 1440) % 1440;
    var ha = tst / 4 - 180, la = lat * D2R;
    var cz = Math.sin(la) * Math.sin(dec) + Math.cos(la) * Math.cos(dec) * Math.cos(ha * D2R);
    cz = Math.max(-1, Math.min(1, cz));
    var zen = Math.acos(cz), el = 90 - zen * R2D;
    var az;
    var den = Math.cos(la) * Math.sin(zen);
    if (Math.abs(den) > 1e-6) {
      var ca = (Math.sin(la) * Math.cos(zen) - Math.sin(dec)) / den;
      az = Math.acos(Math.max(-1, Math.min(1, ca))) * R2D;
      az = ha > 0 ? (az + 180) % 360 : (540 - az) % 360;
    } else az = lat > 0 ? 180 : 0;
    // atmospheric refraction (NOAA piecewise)
    var r = 0, te = Math.tan(el * D2R);
    if (el > 85) r = 0;
    else if (el > 5) r = 58.1 / te - 0.07 / Math.pow(te, 3) + 0.000086 / Math.pow(te, 5);
    else if (el > -0.575) r = 1735 + el * (-518.2 + el * (103.4 + el * (-12.79 + el * 0.711)));
    else r = -20.772 / te;
    return { el: el + r / 3600, az: az };
  }
  // Day facts for the local calendar date containing ms: sunrise/sunset (-0.833°), solar noon, civil dusk/dawn.
  var dayCache = {};
  function sunDay(ms, lat, lon, tz) {
    var q = localParts(ms, tz), key = q.y + '-' + q.m + '-' + q.d + '|' + lat + '|' + lon + '|' + tz;
    if (dayCache[key]) return dayCache[key];
    var t0 = localToUTC(q.y, q.m, q.d, 0, 0, tz), t1 = localToUTC(q.y, q.m, q.d, 23, 59, tz) + 60000;
    var step = 10 * 60000, prev = sunPos(t0, lat, lon), best = { t: t0, el: prev.el, az: prev.az };
    var res = { y: q.y, m: q.m, d: q.d, rise: null, set: null, dawn: null, dusk: null };
    function cross(a, b, lvl) {      // bisection between a and b
      for (var i = 0; i < 20; i++) { var m = (a + b) / 2; if ((sunPos(m, lat, lon).el - lvl) * (sunPos(a, lat, lon).el - lvl) <= 0) b = m; else a = m; }
      return (a + b) / 2;
    }
    for (var t = t0 + step; t <= t1; t += step) {
      var cur = sunPos(t, lat, lon);
      if (prev.el < -0.833 && cur.el >= -0.833) res.rise = cross(t - step, t, -0.833);
      if (prev.el >= -0.833 && cur.el < -0.833) res.set = cross(t - step, t, -0.833);
      if (prev.el < -6 && cur.el >= -6) res.dawn = cross(t - step, t, -6);
      if (prev.el >= -6 && cur.el < -6) res.dusk = cross(t - step, t, -6);
      if (cur.el > best.el) best = { t: t, el: cur.el, az: cur.az };
      prev = cur;
    }
    var a = best.t - step, b = best.t + step;      // golden-section refine of solar noon
    for (var k = 0; k < 30; k++) {
      var m1 = b - (b - a) * 0.618, m2 = a + (b - a) * 0.618;
      if (sunPos(m1, lat, lon).el > sunPos(m2, lat, lon).el) b = m2; else a = m1;
    }
    res.noon = (a + b) / 2;
    var n = sunPos(res.noon, lat, lon); res.elNoon = n.el; res.azNoon = n.az;
    res.azRise = res.rise ? sunPos(res.rise, lat, lon).az : n.az - 90;
    res.azSet = res.set ? sunPos(res.set, lat, lon).az : n.az + 90;
    return (dayCache[key] = res);
  }
  // Phase from sun elevation (Yahav's mapping). Not hour thresholds: DST and season fall out of the sun itself.
  function phaseOf(ms, lat, lon, tz, over) {
    var s = sunPos(ms, lat, lon), day = sunDay(ms, lat, lon, tz), am = ms < day.noon;
    var rise = over && over.sunrise ? +new Date(over.sunrise) : day.rise, set = over && over.sunset ? +new Date(over.sunset) : day.set;
    var near = Math.abs(ms - day.noon) <= 2.5 * 3600000, el = s.el, ph;
    if (el < -6) ph = 'night';
    else if (el < 5) ph = am ? 'dawn' : 'sunset';
    else if (el >= 35 || near) ph = 'noon';
    else ph = am ? 'morning' : 'afternoon';
    // when the app supplies Open-Meteo sunrise/sunset, keep the label honest to those minutes
    if (over && over.sunset && !am && ms > set + 40 * 60000 && ph !== 'night') ph = 'night';
    if (over && over.sunrise && am && ms < rise - 40 * 60000 && ph !== 'night') ph = 'night';
    return { phase: ph, el: el, az: s.az, day: day, rise: rise, set: set };
  }
  var PHASE_HE = { night: 'לילה', dawn: 'זריחה', morning: 'בוקר', noon: 'צהריים', afternoon: 'אחר הצהריים', sunset: 'שקיעה' };
  var GREET_HE = { night: 'לילה טוב', dawn: 'בוקר טוב', morning: 'בוקר טוב', noon: 'צהריים טובים', afternoon: 'אחר צהריים טובים', sunset: 'ערב טוב' };

  /* ------------------------------------------------------------------ weather presets */
  // cover: cloud coverage, dens: optical density, thick: slab thickness (km), dark: base darkening, cir: cirrus,
  // rain: 0..1, fine: drizzle fineness, wet, lens: drops on glass, storm: lightning rate, wind: 0..1, dust, haze, birds, spd: cloud speed factor
  var BASE = { cover: .4, dens: 1.45, thick: 2.3, dark: .06, cir: .3, rain: 0, fine: 0, wet: 0, lens: 0, storm: 0, wind: .14, dust: 0, haze: 0, birds: 1, spd: 1, over: 0, lit: 0 };
  function P(o) { var r = {}; for (var k in BASE) r[k] = BASE[k]; for (k in o) r[k] = o[k]; return r; }
  var WEATHER = {
    clear: P({}),
    partly: P({ cover: .56, dens: 1.6, thick: 2.8, dark: .12, cir: .2 }),
    cloudy: P({ cover: .84, dens: 1.7, thick: 3.4, dark: .48, cir: .05, wind: .3, birds: .25, over: .15, spd: 1.1, lit: .12 }),
    drizzle: P({ cover: .4, dens: 1.0, thick: 1.4, dark: .22, cir: .15, rain: .24, fine: 1, wet: .2, lens: .06, wind: .22, birds: 0, over: 0, spd: 1.1, lit: 0 }),
    rain: P({ cover: .97, dens: 1.9, thick: 2.6, dark: .78, cir: 0, rain: .9, wet: 1, lens: .75, wind: .45, birds: 0, over: .9, spd: 1.35, lit: .35 }),
    storm: P({ cover: 1, dens: 2.4, thick: 5.5, dark: .95, cir: 0, rain: 1, wet: 1, lens: .85, storm: 1, wind: .7, birds: 0, over: .95, spd: 1.6, lit: .45 }),
    wind: P({ cover: .26, dens: .95, thick: 1.2, cir: .22, wind: 1, dust: .55, birds: .15, spd: 2.6 }),
    haze: P({ cover: .06, cir: .1, haze: 1, dust: .5, wind: .38, birds: .2, spd: .8 })
  };
  var TIME_STATES = { morning: 1, noon: 1, sunset: 1, night: 1 };
  var STATES = ['auto', 'morning', 'noon', 'sunset', 'night', 'cloudy', 'drizzle', 'rain', 'storm', 'wind', 'haze'];
  var STATE_HE = { auto: 'אוטומטי', morning: 'בוקר', noon: 'צהריים', sunset: 'שקיעה', night: 'לילה', cloudy: 'מעונן', drizzle: 'טפטוף', rain: 'גשם', storm: 'סערה', wind: 'רוח', haze: 'אובך' };

  // Open-Meteo WMO weather_code (+ optional wind km/h, dust µg/m³) → engine weather name
  function fromOpenMeteo(code, extra) {
    extra = extra || {};
    var w;
    if (code === 0 || code === 1) w = 'clear';
    else if (code === 2) w = 'partly';
    else if (code === 3) w = 'cloudy';
    else if (code === 45 || code === 48) w = 'haze';
    else if (code >= 51 && code <= 57) w = 'drizzle';
    else if (code === 61 || code === 80 || code === 66) w = 'drizzle';
    else if ((code >= 62 && code <= 67) || code === 81 || code === 82) w = 'rain';
    else if (code >= 71 && code <= 86) w = 'cloudy';      // snow: rare here; draw a heavy grey sky
    else if (code >= 95) w = 'storm';
    else w = 'clear';
    if ((w === 'clear' || w === 'partly') && (extra.wind >= 32 || extra.gusts >= 50)) w = 'wind';
    if ((w === 'clear' || w === 'partly' || w === 'wind') && extra.dust >= 150) w = 'haze';
    return w;
  }

  /* ------------------------------------------------------------------ GLSL */
  var HEAD = '#ifdef GL_FRAGMENT_PRECISION_HIGH\nprecision highp float;\n#else\nprecision mediump float;\n#endif\n';
  var NOISE = [
    'uniform sampler2D uNoise;',
    'float n3(vec3 x){vec3 p=floor(x);vec3 f=fract(x);f=f*f*(3.0-2.0*f);vec2 uv=(p.xy+vec2(37.0,17.0)*p.z)+f.xy;vec2 rg=texture2D(uNoise,(uv+0.5)/256.0).yx;return mix(rg.x,rg.y,f.z);}',
    'float n2(vec2 x){vec2 p=floor(x);vec2 f=fract(x);f=f*f*(3.0-2.0*f);return texture2D(uNoise,(p+f+0.5)/256.0).x;}',
    'float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
    'vec2 h22(vec2 p){vec3 p3=fract(vec3(p.xyx)*vec3(0.1031,0.1030,0.0973));p3+=dot(p3,p3.yzx+33.33);return fract((p3.xx+p3.yz)*p3.zy);}',
    'float fbm2(vec2 p){float a=0.5,s=0.0;for(int i=0;i<5;i++){s+=a*n2(p);p=p*2.03+vec2(17.1,9.7);a*=0.5;}return s/0.97;}',
    'vec3 tosrgb(vec3 c){c=max(c,0.0);return mix(c*12.92,1.055*pow(c,vec3(1.0/2.4))-0.055,step(0.0031308,c));}',
    'vec3 tolin(vec3 c){return mix(c/12.92,pow((c+0.055)/1.055,vec3(2.4)),step(0.04045,c));}',
    'vec3 tmap(vec3 c){vec3 k=0.78+0.22*(1.0-exp(-(c-0.78)/0.22));return mix(c,k,step(0.78,c));}'
  ].join('\n');
  var CAM = [
    'uniform vec2 uRes;uniform float uF,uHz,uCx;',
    'vec3 rayOf(vec2 px){return normalize(vec3((px.x-uCx)/uF,(px.y-uHz)/uF,1.0));}'
  ].join('\n');

  var VS = 'attribute vec2 aP;void main(){gl_Position=vec4(aP,0.0,1.0);}';

  /* --- clouds: raymarched slab, low resolution --- */
  var FS_CLOUD = HEAD + NOISE + CAM + [
    'uniform float uScale;',
    'uniform vec3 uKey;uniform vec3 uKeyCol;uniform vec3 uAmbTop;uniform vec3 uAmbBot;uniform vec3 uFog;',
    'uniform float uCover,uDens,uBase,uThick,uDark,uEvolve,uCir,uTime,uLowSun,uScud;uniform float uSkip;uniform vec4 uImg;uniform sampler2D uBld,uTrees;',
    'uniform vec2 uWind;uniform vec2 uWind2;uniform vec4 uFlash;uniform vec3 uFlashCol;',
    'float hgp(float c,float g){float g2=g*g;return (1.0-g2)/(12.566*pow(1.0+g2-2.0*g*c,1.5));}',
    'uniform sampler2D uWor;',
    // tiling 3D Worley (3 frequencies in rgb) packed as 8x4 padded slices of 34x34
    'vec3 wor3(vec3 p){p=fract(p);float z=p.z*32.0;float z0=floor(z);float fz=z-z0;float z1=mod(z0+1.0,32.0);',
    '  vec2 o0=vec2(mod(z0,8.0),floor(z0/8.0))*34.0;vec2 o1=vec2(mod(z1,8.0),floor(z1/8.0))*34.0;vec2 xy=p.xy*32.0+1.5;',
    '  return mix(texture2D(uWor,(o0+xy)/vec2(272.0,136.0)).rgb,texture2D(uWor,(o1+xy)/vec2(272.0,136.0)).rgb,fz);}',
    'float remap(float v,float a,float b,float c,float d){return c+(v-a)/(b-a)*(d-c);}',
    'float dens(vec3 p,float detail){',
    '  float h=clamp((p.y-uBase)/uThick,0.0,1.0);',
    '  vec3 q=vec3(p.x-uWind.x,p.y+uEvolve,p.z-uWind.y);',
    '  float lo=0.55*n3(q*0.38)+0.3*n3(q*0.81+vec3(3.1,1.7,5.3))+0.15*n3(q*1.7+vec3(9.2,4.4,1.3));',
    '  vec3 w=wor3(q*vec3(0.27,0.36,0.27));float wf=w.r*0.625+w.g*0.25+w.b*0.125;',
    '  float base=remap(lo,wf-1.0,1.0,0.0,1.0);',
    '  float hg=smoothstep(0.0,0.12,h)*smoothstep(1.0,mix(0.45,0.75,uCover),h);',
    '  base*=hg;',
    '  float cov=clamp(uCover,0.0,1.0);',
    '  float c=remap(base,0.88-cov*0.75,1.0,0.0,1.0)*(0.45+0.55*cov);',
    '  if(detail>0.5&&c>0.0){vec3 w2=wor3(q*vec3(1.15,1.3,1.15)+vec3(0.0,uTime*0.004,0.0));float df=w2.r*0.625+w2.g*0.25+w2.b*0.125;',
    '    float dm=mix(1.0-df,df,clamp(h*4.0,0.0,1.0));c=remap(c,dm*0.32,1.0,0.0,1.0);}',
    '  if(uLowSun>0.001)c*=1.0-uLowSun*smoothstep(0.972,0.996,dot(normalize(p),uKey));',
    '  return max(c,0.0)*uDens*26.0;}',
    'void main(){',
    '  vec2 px=gl_FragCoord.xy*uScale;',
    '  vec3 rd=rayOf(px);',
    '  if(rd.y<0.004){gl_FragColor=vec4(0.0);return;}',
    // skip pixels hidden behind the opaque building (checked on a dilated neighbourhood so no clear halo appears at the silhouette)
    '  if(uSkip>0.5){vec2 o=vec2(2.5*uScale,0.0);float a=1.0;',
    '    for(int i=0;i<5;i++){vec2 q=px+(i==0?vec2(0.0):(i==1?o:(i==2?-o:(i==3?o.yx:-o.yx))));vec2 iu=vec2((q.x-uImg.x)/uImg.z,(uImg.y-q.y)/uImg.w);',
    '      float in1=step(0.0,iu.x)*step(iu.x,1.0)*step(0.0,iu.y)*step(iu.y,1.0);a=min(a,in1*max(texture2D(uBld,iu).a,texture2D(uTrees,iu).a));}',
    '    if(a>0.995){gl_FragColor=vec4(0.0);return;}}',
    '  float t0=uBase/rd.y,t1=(uBase+uThick)/rd.y;',
    '  float far=t0;',
    '  t1=min(t1,t0+7.0+uThick*1.2);',
    '  const int N=18;',
    '  float len=(t1-t0)/float(N);',
    '  float jit=h12(gl_FragCoord.xy);',
    '  float T=1.0;vec3 L=vec3(0.0);',
    '  float cth=dot(rd,uKey);',
    '  float ph=min(mix(hgp(cth,0.62),hgp(cth,-0.2),0.4)*12.566,1.9);',
    '  float ph2=hgp(cth,0.3)*12.566;',
    '  if(t0<80.0){',
    '  for(int i=0;i<N;i++){',
    '    float t=t0+(float(i)+jit)*len;',
    '    vec3 p=rd*t;',
    '    float d=dens(p,1.0);',
    '    if(d>0.002){',
    '      float h=clamp((p.y-uBase)/uThick,0.0,1.0);',
    '      float ls=1.0+uThick*0.3*uDark;',
    '      float ld=(dens(p+uKey*0.12*ls,0.0)*0.12+dens(p+uKey*0.4*ls,0.0)*0.3+dens(p+uKey*0.95*ls,0.0)*0.6)*ls;',
    '      float skyT=1.0;',
    '      if(uDark>0.15){float up=dens(p+vec3(0.0,0.3*uThick,0.0),0.0)*0.3*uThick+dens(p+vec3(0.0,0.65*uThick,0.0),0.0)*0.35*uThick;skyT=mix(1.0,0.25+0.75*exp(-up*0.06),uDark);}',
    '      float Tl=exp(-ld*1.1);float Tl2=exp(-ld*0.35);',
    '      float powder=1.0-exp(-d*0.35);',
    '      vec3 sun=uKeyCol*(Tl*ph+0.3*Tl2*ph2)*mix(1.0,powder,0.45);',
    '      vec3 amb=mix(uAmbBot*0.9,uAmbTop*1.2,smoothstep(0.0,1.0,h))*(1.0-0.6*uDark*(1.0-h*0.6))*skyT;',
    '      float thin=clamp(d/(uDens*26.0),0.0,1.0);amb*=mix(1.0,mix(1.45,0.5,sqrt(thin)),clamp(uDark*1.6,0.0,1.0));',
    '      vec3 S=sun+amb;',
    '      if(uFlash.w>0.001){float fd=length(p-uFlash.xyz);S+=uFlashCol*uFlash.w*(exp(-fd*1.3)*2.2+exp(-fd*0.3)*0.14);}',
    '      float dT=exp(-d*len);',
    '      L+=T*S*(1.0-dT);T*=dT;',
    '      if(T<0.02)break;',
    '    }',
    '  }}',
    '  T=mix(1.0,T,smoothstep(80.0,40.0,t0));',
    '  if(uDark>0.1&&t0<60.0){vec3 bp=rd*t0;vec3 cw=wor3(vec3((bp.x-uWind.x)*0.16,(bp.z-uWind.y)*0.16,0.37+uEvolve*0.05));',
    '    float cell=cw.r*0.3+cw.g*0.4+cw.b*0.3;float lf=fbm2(vec2(bp.x-uWind.x,bp.z-uWind.y)*0.12);',
    '    float k=mix(1.22,0.62,smoothstep(0.25,0.85,cell))*mix(1.15,0.8,lf);',
    '    L*=mix(1.0,k,clamp(uDark*1.8,0.0,1.0)*exp(-t0/25.0)*(1.0-T*0.5));}',
    '  if(uScud>0.01){float ts=0.8/rd.y;vec2 sp=rd.xz*ts;float f=fbm2(vec2(sp.x*0.9-uWind.x*2.6,sp.y*0.9-uWind.y*2.6)+vec2(0.0,uEvolve*3.0));',
    '    float sa=smoothstep(0.5,0.72,f)*uScud*exp(-ts/14.0);vec3 sc=(uAmbBot*0.55+uAmbTop*0.45)*(0.55+0.5*f);',
    '    L=L*(1.0-sa)+sc*sa*exp(-ts/40.0)+uFog*sa*(1.0-exp(-ts/40.0));T*=(1.0-sa);}',
    // cirrus
    '  float tc=8.5/rd.y;vec2 cp=rd.xz*tc;',
    '  float cv=fbm2(vec2(cp.x*0.11+uWind2.x,cp.y*0.34+uWind2.y));',
    '  float cw=fbm2(vec2(cp.x*0.5,cp.y*1.6)+uWind2*3.0);',
    '  float ca=uCir*smoothstep(0.6,0.85,cv*0.8+cw*0.3)*0.28*smoothstep(0.02,0.12,rd.y);',
    '  vec3 cc=uKeyCol*(0.25+0.3*hgp(cth,0.6)*12.566*0.25)+uAmbTop*0.6;',
    '  float ext=exp(-far/42.0);',
    '  vec3 Lf=mix(uFog*(1.0-T),L,ext);',
    '  L=Lf+T*cc*ca;',
    '  float A=1.0-T*(1.0-ca);',
    '  gl_FragColor=vec4(sqrt(max(L,0.0)/4.0),A);',
    '}'
  ].join('\n');

  /* --- sky: Preetham-style analytic sky + twilight + night, composited with clouds; alpha = light-source mask for rays --- */
  var FS_SKY = HEAD + NOISE + CAM + [
    'uniform sampler2D uCloud;',
    'uniform vec3 uSun;uniform float uSunE,uTurb,uRay,uMie,uMieG,uSkyExp,uSunEl;',
    'uniform vec3 uNightZen,uNightHor,uCity;uniform float uNight,uTwi;',
    'uniform vec3 uMoon;uniform vec3 uMoonL;uniform float uMoonVis;uniform float uStars;',
    'uniform float uOver;uniform vec3 uOverTop,uOverHor;uniform float uHaze;uniform vec3 uHazeCol;',
    'uniform vec4 uShoot;uniform float uShootA;uniform float uRain,uTime,uPx,uFlash,uDisk;uniform vec3 uHill;uniform float uCityL;uniform vec2 uCRes;uniform float uDesat;',
    'const vec3 totalRayleigh=vec3(5.804542996261093E-6,1.3562911419845635E-5,3.0265902468824876E-5);',
    'const vec3 MieConst=vec3(1.8399918514433978E14,2.7798023919660528E14,4.0790479543861094E14);',
    'vec3 preetham(vec3 dir,vec3 sd,out vec3 Fex){',
    '  vec3 up=vec3(0.0,1.0,0.0);',
    '  float c=0.2*uTurb*10E-18;vec3 bM=0.434*c*MieConst*uMie;vec3 bR=totalRayleigh*uRay;',
    '  float za=acos(max(0.0,dir.y));',
    '  float inv=1.0/(cos(za)+0.15*pow(93.885-za*57.2958,-1.253));',
    '  Fex=exp(-(bR*8.4E3*inv+bM*1.25E3*inv));',
    '  float ct=dot(dir,sd);',
    '  float rP=0.0597*(1.0+pow(ct*0.5+0.5,2.0));',
    '  float g2=uMieG*uMieG;float mP=0.0796*((1.0-g2)/pow(1.0-2.0*uMieG*ct+g2,1.5));',
    '  vec3 bRT=bR*rP;vec3 bMT=bM*mP;',
    '  vec3 Lin=pow(uSunE*((bRT+bMT)/(bR+bM))*(1.0-Fex),vec3(1.5));',
    '  Lin*=mix(vec3(1.0),pow(uSunE*((bRT+bMT)/(bR+bM))*Fex,vec3(0.5)),clamp(pow(1.0-sd.y,5.0),0.0,1.0));',
    '  return Lin*0.04+vec3(0.0,0.0003,0.00075)*0.0;}',
    'void main(){',
    '  vec2 px=gl_FragCoord.xy;',
    '  vec3 rd=rayOf(px);',
    '  vec3 d=rd;d.y=max(d.y,0.0015);d=normalize(d);',
    '  vec3 Fex;vec3 sky=preetham(d,uSun,Fex)*uSkyExp;',
    '  float sl=dot(sky,vec3(0.2126,0.7152,0.0722));',
    '  if(sl>0.3){float lc=0.3+0.62*(1.0-exp(-(sl-0.3)/0.62));sky=mix(sky*lc/sl,vec3(lc),clamp((sl-0.3)/2.5,0.0,0.7)*uDesat);}',
    '  float ct=dot(d,uSun);float sang=acos(clamp(ct,-1.0,1.0));',
    // twilight + night
    '  float az=atan(d.x,d.z);float saz=atan(uSun.x,uSun.z);float daz=abs(mod(az-saz+3.14159,6.28318)-3.14159);',
    '  float hor=exp(-d.y*7.0);',
    '  vec3 tw=mix(vec3(0.045,0.085,0.21),vec3(0.17,0.2,0.33),pow(1.0-d.y,3.0));',
    '  tw+=vec3(1.0,0.46,0.17)*exp(-daz*daz*0.55)*exp(-d.y*6.5)*1.25+vec3(0.55,0.32,0.42)*exp(-d.y*2.8)*exp(-daz*daz*0.2)*0.35;',
    '  sky+=tw*uTwi;',
    '  vec3 night=mix(uNightZen,uNightHor,pow(1.0-d.y,4.0))+uCity*exp(-d.y*10.0);',
    '  sky=mix(sky,night,uNight)+night*0.0;',
    // stars
    '  if(uStars>0.001){',
    '    vec2 g=px/(uPx*11.0);vec2 cell=floor(g);vec2 f=fract(g)-0.5;',
    '    vec2 r=h22(cell);float pr=h12(cell+7.7);',
    '    vec2 o=(r-0.5)*0.7;float dd=length(f-o)*11.0;',
    '    float mag=pow(pr,16.0)*step(0.575,h12(cell+3.3));',   // יהב: 15% פחות כוכבים — יותר אמיתי
    '    float tw2=0.65+0.35*sin(uTime*(2.0+6.0*r.x)+r.y*40.0)*mix(0.4,1.0,smoothstep(0.35,0.05,d.y));',
    '    float st=mag*exp(-dd*dd*1.6)*tw2*3.5;',
    '    vec3 sc=mix(vec3(0.75,0.85,1.0),vec3(1.0,0.86,0.7),r.y);',
    '    sky+=sc*st*uStars*smoothstep(0.02,0.25,d.y);',
    '  }',
    // shooting star: a short bright streak with a fading tail (screen space, sky only)
    '  if(uShootA>0.001){vec2 q=px/uRes.y;vec2 a=uShoot.xy,dd=normalize(uShoot.zw);vec2 rel=q-a;float along=dot(rel,dd);float side=dot(rel,vec2(-dd.y,dd.x));',
    '    float L=0.16;float tail=smoothstep(-L,0.0,along)*(1.0-smoothstep(0.0,0.006,along));',
    '    float w=exp(-side*side*uRes.y*uRes.y/(1.4*uPx*uPx));sky+=vec3(0.95,0.97,1.0)*w*tail*uShootA*1.6*smoothstep(0.02,0.15,d.y);}',
    // moon
    '  if(uMoonVis>0.001){',
    '    float mc=dot(d,uMoon);float ang=acos(clamp(mc,-1.0,1.0));',
    '    float R=0.017;',
    '    vec3 mx=normalize(cross(vec3(0.0,1.0,0.0),uMoon));vec3 my=cross(uMoon,mx);',
    '    vec2 q=vec2(dot(d,mx),dot(d,my))/R;',
    '    float rr=length(q);',
    '    float disk=smoothstep(1.0+1.5*uPx/(uF*R),1.0-1.5*uPx/(uF*R),rr);',
    '    vec3 n=vec3(q,sqrt(max(0.0,1.0-rr*rr)));',
    '    float lit=smoothstep(-0.06,0.08,dot(n,uMoonL));',
    '    float mare=0.78+0.22*fbm2(q*2.2+3.0);',
    '    vec3 mcol=vec3(1.0,0.97,0.9)*(lit*mare*(0.6+0.4*n.z)*2.4+0.03);',
    '    float glow=exp(-ang*55.0)*0.35+exp(-ang*9.0)*0.07;',
    '    sky=mix(sky,mcol,disk*uMoonVis)+vec3(0.75,0.82,1.0)*glow*uMoonVis;',
    '  }',
    // overcast base and haze
    '  vec3 ov=mix(uOverTop,uOverHor,pow(1.0-d.y,3.0));',
    '  sky=mix(sky,ov,uOver*0.6);',
    // rain shafts toward the horizon
    '  if(uRain>0.01){float sh=fbm2(vec2(az*28.0,uTime*0.05))*smoothstep(0.32,0.0,d.y);sky=mix(sky,ov*0.85,uRain*sh*0.7*smoothstep(0.05,0.5,uOver));}',
    // sun disk + glare (behind clouds)
    '  float vis=step(-0.02,uSun.y);',
    '  vec3 sunc=Fex*uSunE;',
    '  float disk=smoothstep(0.0105,0.0085,sang);',
    '  vec3 sh=Fex/max(max(Fex.r,Fex.g),max(Fex.b,1e-4));vec3 sdisc=(sh*sh*vec3(1.0,0.97,0.92))*disk*7.0*uDisk;',
    '  vec2 cu=gl_FragCoord.xy/uRes;vec2 ct2=0.6/uCRes;',
    '  vec4 cl=(texture2D(uCloud,cu+vec2(ct2.x,ct2.y))+texture2D(uCloud,cu+vec2(-ct2.x,ct2.y))+texture2D(uCloud,cu+vec2(ct2.x,-ct2.y))+texture2D(uCloud,cu-ct2))*0.25;',
    '  vec3 cL=cl.rgb*cl.rgb*4.0;',
    '  float T=1.0-cl.a;',
    '  vec3 col=(sky+sdisc)*T+cL;',
    '  col=mix(col,uHazeCol*(0.85+0.3*exp(-d.y*5.0)+0.25*exp(-sang*3.0)),min(uHaze*1.35,1.0)*(0.82+0.18*hor));',
    // distant Judean hills with aerial perspective (and a scatter of city lights at night)
    '  float hp=0.006+0.014*fbm2(vec2(az*7.0,1.3))+0.006*fbm2(vec2(az*31.0,4.1));',
    '  float hp2=0.002+0.008*fbm2(vec2(az*11.0+5.0,2.7));',
    '  float hm=smoothstep(hp+0.6*uPx/uF,hp-0.6*uPx/uF,rd.y);',
    '  float hm2=smoothstep(hp2+0.6*uPx/uF,hp2-0.6*uPx/uF,rd.y);',
    '  vec3 hc=mix(col,uHill,(0.32+0.5*smoothstep(0.0,-0.03,rd.y))*(1.0-uHaze*0.7)*(1.0-uOver*0.4));',
    '  hc=mix(hc,uHill*0.85,hm2*0.25*(1.0-uHaze));',
    '  if(uCityL>0.01){vec2 g=px/(uPx*3.0);float cl=step(0.93,h12(floor(g)))*smoothstep(0.5,0.1,length(fract(g)-0.5));hc+=vec3(1.0,0.72,0.42)*cl*uCityL*hm*smoothstep(hp,hp-0.01,rd.y+0.003)*1.5;}',
    '  col=mix(col,hc,hm);',
    '  float src=(exp(-sang*sang*2500.0)*1.6+exp(-sang*60.0)*0.25)*T*vis*uDisk;',
    '  src*=1.0-uOver*0.9;',
    '  vec3 o=tosrgb(tmap(col));',
    '  gl_FragColor=vec4(o,clamp(src,0.0,1.0));',
    '}'
  ].join('\n');

  /* --- building: relight, wet, reflections, night windows, trees in wind, ripples --- */
  var FS_BLD = HEAD + NOISE + CAM + [
    'uniform sampler2D uBld,uTrees,uMask,uCloud;',
    'uniform vec4 uImg;',            // x0,yTop(px from bottom),w,h in device px
    'uniform float uHasMask,uHasTrees,uHorizon,uBase;uniform vec4 uEdge;',
    'uniform vec3 uL;uniform vec3 uSunCol;uniform vec3 uAmb;uniform vec3 uAmbG;uniform vec3 uSkyRef;',
    'uniform float uWet,uNightK,uLit,uFlash,uWind,uTime,uHaze,uDust,uRain,uOver,uShadow,uCover;uniform vec3 uHazeCol;',
    'uniform vec2 uCShadow;uniform float uPx;uniform float uDbg;uniform float uLift;',
    'float sway(float x,float h){',
    '  float g=n2(vec2(uTime*0.55-x*4.0,x*7.0))*2.0-1.0;',
    '  float base=sin(uTime*1.7+x*23.0)*0.35+sin(uTime*2.9+x*41.0)*0.15;',
    '  return (base*(0.25+0.75*uWind)+g*uWind*1.6)*pow(h,1.5);',
    '}',
    'vec4 img(sampler2D t,vec2 uv){return texture2D(t,uv);}',
    'vec2 uvOf(vec2 px){return vec2((px.x-uImg.x)/uImg.z,(uImg.y-px.y)/uImg.w);}',
    'vec2 mirrorU(vec2 uv){float u=uv.x;u=1.0-abs(mod(u,2.0)-1.0);return vec2(u,uv.y);}',
    'float outside(vec2 uv){return max(-uv.x,uv.x-1.0);}',
    'vec4 sampleScene(vec2 uv,out vec3 msk0,out vec3 msk1,out float tr){',
    '  float ex=outside(uv);vec2 u=mirrorU(uv);u.y=min(u.y,0.985);',
    '  if(ex>0.0){u.y=max(u.y,mix(uEdge.z,uEdge.w,step(0.5,uv.x)));u.x=mix(u.x,mix(uEdge.x,uEdge.y,step(0.5,uv.x)),smoothstep(0.0,0.06,ex));}',
    '  vec4 b=img(uBld,u);',
    '  tr=0.0;',
    '  if(uHasTrees>0.5&&ex<=0.0){',
    '    float th=clamp((0.93-u.y)/0.42,0.0,1.0);',
    '    float s=sway(u.x,th)*0.0065;',
    '    float fl=(n2(u*vec2(900.0,700.0)+uTime*vec2(3.0,1.0)*(0.5+uWind))-0.5)*0.0012*uWind*th;',
    '    vec4 t=img(uTrees,u-vec2(s+fl,fl*0.5));',
    '    b.rgb=mix(b.rgb,t.rgb,t.a);b.a=max(b.a,t.a);tr=t.a;',
    '  }',
    '  if(uHasMask>0.5){msk0=texture2D(uMask,vec2(u.x,u.y*0.5)).rgb;msk1=texture2D(uMask,vec2(u.x,0.5+u.y*0.5)).rgb;}',
    '  else{float l=dot(b.rgb,vec3(0.3,0.59,0.11));msk0=vec3(step(b.r+0.03,b.b)*step(0.22,l)*step(l,0.85),step(uHorizon,u.y)*step(b.b+0.03,b.r),0.3);msk1=vec3(0.5,0.0,0.0);}',
    '  float edge=min(uv.x,1.0-uv.x);',
    '  float keep=smoothstep(0.0,0.045,edge);',
    '  float gl0=mix(mix(uHorizon,uEdge.z,smoothstep(0.0,0.02,-ex)),mix(uHorizon,uEdge.w,smoothstep(0.0,0.02,-ex)),step(0.5,uv.x));float gnd=smoothstep(gl0-0.003,gl0+0.006,uv.y);',
    '  if(keep<1.0){float k2=max(keep,gnd);b.a*=k2;tr*=keep;msk1.r=mix(0.5,msk1.r,keep);}',
    '  return b;}',
    'void main(){',
    '  vec2 px=gl_FragCoord.xy;',
    '  vec2 uv=uvOf(px);',
    '  if(uv.y<0.0){discard;}',
    '  vec3 m0,m1;float tr;',
    '  vec4 b=sampleScene(uv,m0,m1,tr);',
    '  if(b.a<0.004)discard;',
    '  float glass=m0.r,ground=m0.g,far=m0.b,nxe=m1.r*2.0-1.0,roof=m1.g;',
    '  vec3 alb=tolin(b.rgb);',
    '  float bsh=m1.b*0.5*ground;alb/=max(1.0-bsh*uLift,0.35);',
    '  vec3 N=normalize(vec3(nxe,roof*1.6+0.12,0.75*(1.0-roof)+0.2));',
    '  N=normalize(mix(N,vec3(0.0,1.0,0.25),ground));',
    '  N=normalize(mix(N,vec3(0.0,0.45,0.9),tr));',
    '  float lam=max(dot(N,uL),0.0);',
    // moving cloud shadows (partly cloudy): projected cloud field drifting across the scene
    '  vec2 sp=vec2(uv.x*1.6,uv.y*0.55)+uCShadow;',
    '  float cs=smoothstep(0.38,0.62,fbm2(sp*1.3)*(0.7+uCover*0.6));',
    '  float sh=1.0-uShadow*cs;',
    '  vec3 lightc=uAmb*(0.72+0.28*N.y)+uAmbG*(1.0-N.y)*0.4+uSunCol*lam*sh;',
    '  float wetK=uWet*(0.55+0.45*ground);',
    '  vec3 a2=alb*mix(1.0,0.58,wetK*(1.0-glass*0.6));',
    '  vec3 col=a2*lightc;',
    // warm highlight on the lit side (sun-facing faces)
    '  col+=a2*uSunCol*pow(lam,5.0)*0.35*sh*(1.0-ground);',
    // glass: sky reflection + glint
    '  vec3 refl=uSkyRef*(0.55+0.45*(1.0-uv.y));',
    '  float fr=0.25+0.35*wetK;',
    '  col=mix(col,refl*0.9+col*0.25,glass*fr*(1.0-uNightK*0.6));',
    '  col+=glass*uSunCol*pow(lam,10.0)*1.6*sh*(1.0-uOver);',
    // יהב: בגשם/סערה ביום הבניינים לא "אפורים חלביים" — ניגודיות ורוויה של החזית נשמרות (האור שטוח, הצבעים לא)
    '  float ovk=uOver*(1.0-ground)*(1.0-uNightK);',
    '  float lm=dot(col,vec3(0.2126,0.7152,0.0722)),mid=dot(lightc,vec3(0.2126,0.7152,0.0722))*0.42;',
    '  vec3 cc=max(vec3(mid)+(col-vec3(mid))*1.45,vec3(0.0));cc=mix(vec3(dot(cc,vec3(0.2126,0.7152,0.0722))),cc,1.3);',
    '  col=mix(col,cc*0.92,ovk*0.85);',
    // night windows: per-window cells switch on one by one through twilight
    '  vec2 cell=floor(mirrorU(uv)*vec2(89.4,56.1));',
    '  float rr=h12(cell),ri=h12(cell+19.3);',
    '  float on=glass*smoothstep(rr,rr+0.03,uLit)*(1.0-step(1.0,outside(uv)+1.0)*0.0);',
    '  vec3 win=mix(vec3(1.0,0.66,0.34),vec3(1.0,0.82,0.6),ri)*(0.9+1.4*ri);',
    '  col=mix(col,win*1.15,on*0.92);',
    // base floodlight + window spill at night
    '  col+=alb*vec3(1.0,0.7,0.42)*uNightK*0.10*smoothstep(0.6,0.86,uv.y)*(1.0-ground);',
    // lightning
    '  col+=a2*vec3(0.75,0.82,1.0)*uFlash*(0.35+0.9*max(dot(N,normalize(vec3(-0.3,0.8,0.5))),0.0));',
    // wet ground: mirrored reflection with ripples + splashes
    '  if(ground>0.01&&uWet>0.01){',
    '    float dz=max(uHz-px.y,1.0);',
    '    vec2 gp=vec2((px.x-uCx)/dz,uF/dz)*1.6;',
    '    vec2 rip=vec2(0.0);float spl=0.0;',
    '    for(int k=0;k<2;k++){',
    '      vec2 g=gp*vec2(3.2,3.2)*(1.0+float(k)*0.7)+float(k)*7.3;',
    '      vec2 c=floor(g);vec2 f=fract(g);',
    '      vec2 r=h22(c+float(k)*13.0);',
    '      float ph=fract(uTime*(0.9+0.6*r.x)*(0.4+uRain)+r.y);',
    '      vec2 o=r*0.6+0.2;vec2 dv=f-o;float dist=length(dv);',
    '      float ring=exp(-pow((dist-ph*0.45)*28.0,2.0))*(1.0-ph)*step(0.35,uRain+r.x*0.3);',
    '      rip+=normalize(dv+1e-4)*ring;',
    '      spl+=exp(-dist*dist*900.0)*smoothstep(0.08,0.0,ph)*step(0.45,r.x);',
    '    }',
    '    float puddle=smoothstep(0.42,0.62,fbm2(gp*vec2(1.2,0.6)+5.0));',
    '    float wk=uWet*mix(0.45,1.0,puddle);',
    '    vec2 muv=vec2(uv.x+rip.x*0.006*uImg.w/uImg.z,2.0*uBase-uv.y+rip.y*0.01);',
    '    vec3 q0,q1;float qt;vec4 rb=sampleScene(muv,q0,q1,qt);',
    '    vec3 rc=tolin(rb.rgb)*(uAmb*0.8+uSunCol*0.25)*0.55;',
    '    rc=mix(rc,win*0.9,q0.r*smoothstep(h12(floor(mirrorU(muv)*vec2(89.4,56.1))),h12(floor(mirrorU(muv)*vec2(89.4,56.1)))+0.03,uLit)*0.8);',
    '    vec3 rs=mix(uSkyRef,rc,rb.a);',
    '    float fres=0.35+0.55*pow(1.0-clamp((uv.y-uBase)/0.15,0.0,1.0),2.0);',
    '    col=mix(col,rs,wk*fres*ground*0.85);',
    '    col+=vec3(0.8,0.85,0.9)*spl*uRain*ground*0.5*(uAmb.g*2.0+0.2);',
    '  }',
    // haze / distance fog
    '  float bld=1.0-ground;',   // יהב: בגשם הבניינים נשארים חדים — ערפל רק קצת עליהם, הרבה ברקע
    '  float fog=clamp(uHaze*(0.32+0.6*far)+(uRain*0.35*far*smoothstep(0.05,0.5,uOver)+uOver*0.15*far)*mix(1.0,0.1,bld),0.0,0.85);',
    '  float hn=fbm2(uv*vec2(3.0,1.4)+vec2(uTime*0.03,0.0));',
    '  col=mix(col,uHazeCol,fog*(0.7+0.6*hn));',
    '  if(uDbg>0.5){gl_FragColor=vec4(lam,m1.r,glass,b.a);return;}',
    '  gl_FragColor=vec4(tosrgb(tmap(col)),b.a);',
    '}'
  ].join('\n');

  /* --- god rays: radial blur of the light-source mask toward the sun --- */
  var FS_RAYS = HEAD + [
    'uniform sampler2D uScene;uniform vec2 uSunUV;uniform float uDecay,uTime;uniform vec2 uAsp;',
    'float h12(vec2 p){vec3 p3=fract(vec3(p.xyx)*0.1031);p3+=dot(p3,p3.yzx+33.33);return fract((p3.x+p3.y)*p3.z);}',
    'uniform vec2 uRRes;',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/uRRes;',
    '  vec2 dl=(uSunUV-uv);',
    '  const int N=36;',
    '  dl*=1.0/float(N)*0.92;',
    '  float j=h12(gl_FragCoord.xy+fract(uTime)*17.0);',
    '  vec2 p=uv+dl*j;float w=1.0,s=0.0;',
    '  for(int i=0;i<N;i++){s+=texture2D(uScene,p).a*w;w*=uDecay;p+=dl;}',
    '  gl_FragColor=vec4(vec3(s/float(N)),1.0);',
    '}'
  ].join('\n');

  /* --- final: lens drops, rain, rays, glare, flash, dust, leaves, grade, dither --- */
  var FS_FINAL = HEAD + NOISE + [
    'uniform sampler2D uScene,uRays;uniform vec2 uRes;uniform float uPx;',
    'uniform vec2 uSunUV;uniform vec3 uSunCol;uniform float uRayK,uGlare,uSunVis;',
    'uniform float uRain,uFine,uLens,uWindX,uWind,uTime,uFlash,uDust,uHaze,uLeaves,uNightK;uniform vec3 uHazeCol;uniform vec3 uRainCol;uniform float uRDpr;',
    'uniform float uSat,uCon;uniform vec3 uTint;',
    // drops on glass -> normal offset
    'vec3 drops(vec2 uv,float t){',
    '  vec2 a=vec2(uRes.x/uRes.y,1.0);vec2 st=uv*a*vec2(7.0,3.5);',
    '  vec2 id=floor(st);float n=h12(id);',
    '  st.y+=t*0.11*(0.4+n)+n*7.0;',          // sliding column
    '  id=floor(st);n=h12(id+3.1);',
    '  vec2 f=fract(st)-0.5;',
    '  float x=(n-0.5)*0.75;float wig=sin(st.y*6.0+sin(st.y*13.0))*0.06;',
    '  float y=-fract(t*0.07*(0.5+n)+n)*0.0+(-0.25+0.5*n);',
    '  vec2 p=(f-vec2(x+wig,y))*vec2(1.0,2.0);',
    '  float d=length(p);float m=smoothstep(0.16,0.12,d)*step(0.55,h12(id+9.0));',
    '  float trail=smoothstep(0.035,0.0,abs(f.x-x-wig))*smoothstep(-0.05,0.4,f.y-y)*smoothstep(0.5,0.0,f.y-y)*m*0.0;',
    '  vec2 st2=uv*a*28.0;vec2 id2=floor(st2);vec2 f2=fract(st2)-0.5;vec2 r2=h22(id2);',
    '  float d2=length(f2-(r2-0.5)*0.6);float life=fract(t*0.08+r2.x);',
    '  float m2=smoothstep(0.22,0.14,d2/(0.35+0.65*r2.y))*step(0.62,r2.y)*smoothstep(1.0,0.75,life);',
    '  vec2 nrm=(p/0.16)*m*0.75+((f2-(r2-0.5)*0.6)/0.22)*m2*0.5;',
    '  return vec3(nrm,max(m,m2));',
    '}',
    'float rainLayer(vec2 px,float sc,float spd,float len,float wid,float dens,float seed){',
    '  vec2 p=px/(uPx*sc);',
    '  p.y+=uTime*spd/sc;',
    '  p.x+=p.y*uWindX;',
    '  p.x*=1.0;',
    '  vec2 c=floor(p*vec2(1.0,0.25));vec2 f=fract(p*vec2(1.0,0.25));',
    '  vec2 r=h22(c+seed);',
    '  float on=step(1.0-dens,r.y);',
    '  float dx=(f.x-0.15-0.7*r.x)*sc;',
    '  float wx=exp(-dx*dx/(wid*wid));',
    '  float yy=f.y-fract(r.x*7.3+r.y*3.1);',
    '  float wy=smoothstep(0.0,len*0.25,yy+len*0.5)*smoothstep(0.0,len*0.6,len*0.5-yy);',
    '  return on*wx*wy*(0.6+0.4*r.x);',
    '}',
    'void main(){',
    '  vec2 uv=gl_FragCoord.xy/uRes;',
    '  vec2 off=vec2(0.0);float dm=0.0;',
    '  if(uLens>0.01){vec3 dr=drops(vec2(uv.x,1.0-uv.y),uTime);off=dr.xy*0.006*uLens;dm=dr.z*uLens*0.6;}',
    '  vec4 s=texture2D(uScene,uv-off*vec2(1.0,-1.0));',
    '  vec3 c=s.rgb;',
    '  if(dm>0.0){c=mix(c,c*0.85+0.05,dm*0.5);c+=pow(max(0.0,-off.y*40.0+off.x*20.0),3.0)*0.25*dm;}',
    // rays + glare (screen blend)
    '  float r=texture2D(uRays,uv).r;',
    '  vec3 rays=uSunCol*r*uRayK;',
    '  vec2 asp=vec2(uRes.x/uRes.y,1.0);float sd=length((uv-uSunUV)*asp);',
    '  float sv=0.0;for(int i=0;i<5;i++){float a=float(i)*1.2566;sv+=texture2D(uScene,uSunUV+vec2(cos(a),sin(a))*0.004*vec2(uRes.y/uRes.x,1.0)*float(i>0?1:0)).a;}',
    '  sv=clamp(sv/5.0/1.4,0.0,1.0);',
    '  vec3 glare=uSunCol*(exp(-sd*16.0)*0.22+exp(-sd*4.0)*0.05+exp(-sd*sd*5000.0)*0.9)*uGlare*uSunVis*sv;',
    '  c=1.0-(1.0-c)*(1.0-clamp(rays+glare,0.0,1.0));',
    // dust / haze drifting density
    '  if(uDust>0.01){float dn=fbm2(vec2(uv.x*3.0-uTime*0.35*(0.3+uWind),uv.y*5.0+sin(uTime*0.2)*0.3))*fbm2(vec2(uv.x*7.0-uTime*0.8*uWind,uv.y*9.0));',
    '    c=mix(c,uHazeCol,uDust*smoothstep(0.1,0.5,dn)*(0.18+0.35*smoothstep(0.35,0.05,uv.y))*1.1);}',
    // leaves in wind
    '  if(uLeaves>0.01){',
    '    for(int k=0;k<2;k++){',
    '      float sc=1.0+float(k)*0.8;',
    '      vec2 p=gl_FragCoord.xy/(uPx*90.0/sc);',
    '      p.x+=uTime*(2.2/sc)*uWind;p.y+=sin(uTime*0.9+p.x*0.7)*0.4-uTime*0.25/sc;',
    '      vec2 cc=floor(p);vec2 f=fract(p)-0.5;vec2 rr=h22(cc+float(k)*31.0);',
    '      vec2 o=(rr-0.5)*0.6+vec2(sin(uTime*2.0+rr.x*30.0),cos(uTime*1.6+rr.y*20.0))*0.12;',
    '      float a=uTime*(2.0+rr.x*5.0)+rr.y*6.28;',
    '      vec2 q=f-o;q=vec2(q.x*cos(a)-q.y*sin(a),q.x*sin(a)+q.y*cos(a));',
    '      float sx=0.05/sc,sy=0.02/sc*(0.3+0.7*abs(cos(a*1.7)));',
    '      float lf=smoothstep(1.0,0.6,length(q/vec2(sx,sy)))*step(0.86,rr.x)*uLeaves;',
    '      vec3 lc=mix(vec3(0.20,0.24,0.10),vec3(0.45,0.36,0.16),rr.y)*(1.0-uNightK*0.85);',
    '      c=mix(c,lc,lf*0.9);',
    '    }',
    '  }',
    // rain streaks, 4 depths
    '  if(uRain>0.01){',
    '    vec2 p=gl_FragCoord.xy/max(uRDpr,1.0);',   // יהב: הטיפות באותו גודל גם ברזולוציה גבוהה (בטלפון)
    '    float fine=uFine;',
    '    float a=0.0;',
    '    a+=rainLayer(p,mix(26.0,14.0,fine),mix(1500.0,520.0,fine),mix(0.85,0.6,fine),mix(1.6,1.0,fine),0.28*uRain,1.0)*0.55;',
    '    a+=rainLayer(p,mix(15.0,9.0,fine),mix(1150.0,420.0,fine),mix(0.9,0.5,fine),mix(1.0,0.8,fine),0.35*uRain,2.0)*0.45;',
    '    a+=rainLayer(p,mix(9.0,6.0,fine),mix(850.0,330.0,fine),mix(0.95,0.3,fine),0.7,0.42*uRain,3.0)*0.22;',
    '    a+=rainLayer(p+vec2(13.0,0.0),mix(5.0,4.0,fine),mix(600.0,260.0,fine),0.8,0.55,0.45*uRain,4.0)*0.1;',
    '    float ak=clamp(a,0.0,1.0);ak=ak*ak*(3.0-2.0*ak);c=mix(c,uRainCol,ak*mix(0.42,0.7,fine));c*=1.0-ak*0.22*fine;',
    '    c=mix(c,uRainCol*0.95,uRain*0.02*(1.0-fine*0.5));',
    '  }',
    '  c+=vec3(0.55,0.6,0.75)*uFlash*0.04;',
    // grade
    '  float l=dot(c,vec3(0.2126,0.7152,0.0722));',
    '  c=mix(vec3(l),c,uSat);c=(c-0.5)*uCon+0.5;c*=uTint;',
    '  vec2 vq=uv-0.5;c*=1.0-dot(vq,vq)*0.22;',
    '  float n=(h12(gl_FragCoord.xy+fract(uTime*0.61)*91.0)+h12(gl_FragCoord.yx*1.37+fract(uTime*0.37)*57.0)-1.0)/255.0;',
    '  gl_FragColor=vec4(clamp(c+n,0.0,1.0),1.0);',
    '}'
  ].join('\n');

  /* --- bolt quads (additive) --- */
  var VS_BOLT = 'attribute vec2 aP;attribute vec2 aQ;varying vec2 vQ;uniform vec2 uRes;void main(){vQ=aQ;gl_Position=vec4(aP/uRes*2.0-1.0,0.0,1.0);}';
  var FS_BOLT = HEAD + 'varying vec2 vQ;uniform float uI;void main(){float d=abs(vQ.x);float core=exp(-d*d*90.0);float glow=exp(-d*4.5)*0.35;float v=(core*1.6+glow)*vQ.y*uI;vec3 c=vec3(0.82,0.88,1.0)*v;gl_FragColor=vec4(c,0.0);}';
  /* --- bird sprites --- */
  var VS_BIRD = 'attribute vec2 aP;attribute vec4 aB;varying vec4 vB;uniform vec2 uRes;void main(){vB=aB;gl_Position=vec4(aP/uRes*2.0-1.0,0.0,1.0);}';
  var FS_BIRD = HEAD + [
    'varying vec4 vB;uniform vec3 uCol;uniform float uA;',
    // vB.xy local coords (-1..1), vB.z flap (-1 down .. 1 up), vB.w alpha. Gull-like silhouette: arched wings, swept tips, short body
    'float seg(vec2 p,vec2 a,vec2 b){vec2 pa=p-a,ba=b-a;float h=clamp(dot(pa,ba)/dot(ba,ba),0.0,1.0);return length(pa-ba*h);}',
    'void main(){vec2 p=vB.xy;float fl=vB.z;',
    ' vec2 e=vec2(abs(p.x),p.y);',
    ' vec2 elb=vec2(0.36,0.06+fl*0.34);vec2 tip=vec2(0.92,-0.02+fl*0.62-0.1*(1.0-abs(fl)));',
    ' float t1=seg(e,vec2(0.04,0.0),elb);float t2=seg(e,elb,tip);',
    ' float k=clamp(e.x/0.92,0.0,1.0);',
    ' float th=mix(0.13,0.035,k*k);',
    ' float w=min(t1,t2)-th;',
    ' float body=length((p-vec2(0.0,-0.03))/vec2(0.075,0.14))-1.0;',
    ' float d=min(w,body*0.08);',
    ' float a=smoothstep(0.045,-0.015,d)*vB.w*uA;',
    ' gl_FragColor=vec4(uCol*a,a);}'
  ].join('\n');

  /* ------------------------------------------------------------------ GL helpers */
  function compile(gl, type, src) {
    var s = gl.createShader(type); gl.shaderSource(s, src); gl.compileShader(s);
    if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) { var log = gl.getShaderInfoLog(s); console.error(log, src.split('\n').map(function (l, i) { return (i + 1) + ': ' + l; }).join('\n')); throw new Error('WX shader: ' + log); }
    return s;
  }
  function program(gl, vs, fs) {
    var p = gl.createProgram();
    gl.attachShader(p, compile(gl, gl.VERTEX_SHADER, vs)); gl.attachShader(p, compile(gl, gl.FRAGMENT_SHADER, fs));
    gl.bindAttribLocation(p, 0, 'aP');
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error('WX link: ' + gl.getProgramInfoLog(p));
    var u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var info = gl.getActiveUniform(p, i), nm = info.name.replace(/\[0\]$/, ''); u[nm] = gl.getUniformLocation(p, nm); }
    return { p: p, u: u };
  }
  function tex(gl, w, h, data, repeat, linear) {
    var t = gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, data || null);
    var f = linear === false ? gl.NEAREST : gl.LINEAR, wr = repeat ? gl.REPEAT : gl.CLAMP_TO_EDGE;
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, f); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, f);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, wr); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, wr);
    return t;
  }
  function fbo(gl, w, h) {
    var t = tex(gl, w, h, null, false, true), f = gl.createFramebuffer();
    gl.bindFramebuffer(gl.FRAMEBUFFER, f); gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    return { t: t, f: f, w: w, h: h };
  }
  function noiseData() {
    var N = 256, a = new Uint8Array(N * N * 4), r = new Uint8Array(N * N), s = 1234567;
    for (var i = 0; i < N * N; i++) { s = (s * 16807) % 2147483647; r[i] = s & 255; }
    for (var y = 0; y < N; y++) for (var x = 0; x < N; x++) {
      var i2 = (y * N + x) * 4, x2 = (x + 37) & 255, y2 = (y + 17) & 255;
      a[i2] = r[y2 * N + x2]; a[i2 + 1] = r[y * N + x]; a[i2 + 2] = (r[(y * 7 & 255) * N + (x * 3 & 255)]); a[i2 + 3] = 255;
    }
    return a;
  }
  var WOR = null;
  function worleyAtlas() {
    if (WOR) return WOR;
    var N = 32, PD = 34, W = PD * 8, H = PD * 4, out = new Uint8Array(W * H * 4), seed = 4242;
    function rnd() { seed = (seed * 16807) % 2147483647; return seed / 2147483647; }
    var layers = [4, 8, 16].map(function (c) { var pts = new Float32Array(c * c * c * 3); for (var i = 0; i < pts.length; i++) pts[i] = rnd(); return { c: c, pts: pts }; });
    function wor(L, x, y, z) {
      var c = L.c, fx = x * c, fy = y * c, fz = z * c, ix = Math.floor(fx), iy = Math.floor(fy), iz = Math.floor(fz), md = 9;
      for (var dz = -1; dz <= 1; dz++) for (var dy = -1; dy <= 1; dy++) for (var dx = -1; dx <= 1; dx++) {
        var cx = ix + dx, cy = iy + dy, cz = iz + dz, k = ((((cz % c) + c) % c) * c + (((cy % c) + c) % c)) * c + (((cx % c) + c) % c);
        var ex = cx + L.pts[k * 3] - fx, ey = cy + L.pts[k * 3 + 1] - fy, ez = cz + L.pts[k * 3 + 2] - fz, d = ex * ex + ey * ey + ez * ez;
        if (d < md) md = d;
      }
      return Math.max(0, 1 - Math.sqrt(md) * 1.15);
    }
    for (var z = 0; z < N; z++) {
      var ox = (z % 8) * PD, oy = Math.floor(z / 8) * PD, zz = z / N;
      for (var py = 0; py < PD; py++) for (var px = 0; px < PD; px++) {
        var x = (((px - 1) / N) % 1 + 1) % 1, y = (((py - 1) / N) % 1 + 1) % 1, i = ((oy + py) * W + ox + px) * 4;
        out[i] = wor(layers[0], x, y, zz) * 255; out[i + 1] = wor(layers[1], x, y, zz) * 255; out[i + 2] = wor(layers[2], x, y, zz) * 255; out[i + 3] = 255;
      }
    }
    return (WOR = { w: W, h: H, data: out });
  }
  function loadImg(url) {
    return new Promise(function (res, rej) { if (!url) return res(null); var im = new Image(); im.crossOrigin = 'anonymous'; im.onload = function () { res(im); }; im.onerror = rej; im.src = url; });
  }

  /* ------------------------------------------------------------------ helpers */
  function clamp(x, a, b) { return x < a ? a : x > b ? b : x; }
  function smooth(a, b, x) { var t = clamp((x - a) / (b - a), 0, 1); return t * t * (3 - 2 * t); }
  function mix(a, b, t) { return a + (b - a) * t; }
  function mix3(a, b, t) { return [mix(a[0], b[0], t), mix(a[1], b[1], t), mix(a[2], b[2], t)]; }
  function mul3(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function burst(age, rise, fall) { if (age < 0) return 0; if (age < rise) { var t = age / rise; return t * t * (3 - 2 * t); } return Math.exp(-(age - rise) / fall); }
  function wrap180(d) { return ((d + 540) % 360) - 180; }

  // Sun colour through the atmosphere (Rayleigh + aerosol, Kasten–Young air mass)
  function sunColor(el, turb) {
    var e = Math.max(el, 0), m = 1 / (Math.sin(e * D2R) + 0.50572 * Math.pow(e + 6.07995, -1.6364));
    m = Math.min(m, 11);
    var tauR = [0.043, 0.093, 0.205], tauA = 0.05 * turb;
    var c = [Math.exp(-(tauR[0] + tauA * 0.8) * m), Math.exp(-(tauR[1] + tauA * 0.95) * m), Math.exp(-(tauR[2] + tauA * 1.15) * m)];
    var mx = Math.max(c[0], c[1], c[2]), k = (0.42 + 0.58 * smooth(0, 30, el)) / mx;
    return [c[0] * k, c[1] * k, c[2] * k];
  }

  /* ------------------------------------------------------------------ engine */
  var instances = [];
  function Engine(host, opts) {
    var self = this;
    this.host = host; this.o = opts || {};
    this.lat = opts.lat != null ? +opts.lat : 31.7683; this.lon = opts.lon != null ? +opts.lon : 35.2137; this.tz = opts.tz || 'Asia/Jerusalem';
    this.frame = { horizon: .845, base: .865, focusX: .5, scale: null };
    if (opts.frame) for (var k in opts.frame) this.frame[k] = opts.frame[k];
    this.state = opts.state || 'auto'; this.code = null; this.codeExtra = {};
    this.fixedTime = opts.time != null ? +opts.time : null;
    this.over = { sunrise: opts.sunrise, sunset: opts.sunset };
    this.reduced = root.matchMedia && root.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (opts.reducedMotion != null) this.reduced = !!opts.reducedMotion;
    this.p = null; this.target = null; this.time = 0; this.visible = true; this.running = false;
    this.fps = 0; this.frames = 0; this.fpsT = 0; this.ft = 16;
    this.strikes = []; this.nextStrike = 4; this.flash = 0; this.birds = []; this.nextFlock = 3 + Math.random() * 6;
    this.windX = 0; this.windZ = 0; this.cir = [0, 0]; this.evolve = 0; this.cshadow = [0, 0];
    this.quality = opts.quality || 1; this.cloudScaleOpt = opts.cloudScale; this.showBld = opts.showBuilding !== false; this.lights = opts.lights !== false; this.cloudSpeed = opts.cloudSpeed || 1; this.maxDpr = opts.maxDpr || 1.75; this.audio = null; this.listeners = [];
    var c = this.canvas = document.createElement('canvas');
    c.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;display:block';
    c.setAttribute('aria-hidden', 'true');
    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.appendChild(c);
    var ctxo = { alpha: false, antialias: false, depth: false, stencil: false, premultipliedAlpha: false, preserveDrawingBuffer: !!opts.preserveDrawingBuffer, powerPreference: 'high-performance' };
    var gl = c.getContext('webgl2', ctxo) || c.getContext('webgl', ctxo) || c.getContext('experimental-webgl', ctxo);
    if (!gl) {   // no WebGL: a still picture (CSS sky gradient + the building) so the hero never goes blank
      host.classList.add('wx-nogl'); this.ok = false; c.remove();
      host.style.background = (opts.building ? 'url(' + JSON.stringify(opts.building) + ') 50% 100%/auto 68% no-repeat,' : '') + 'linear-gradient(#3f78c8,#9cc3ea 70%,#d9e6ef)';
      return;
    }
    this.gl = gl; this.ok = true;
    gl.pixelStorei(gl.UNPACK_PREMULTIPLY_ALPHA_WEBGL, false);
    this.pr = {
      cloud: program(gl, VS, FS_CLOUD), sky: program(gl, VS, FS_SKY), bld: program(gl, VS, FS_BLD),
      rays: program(gl, VS, FS_RAYS), fin: program(gl, VS, FS_FINAL), bolt: program(gl, VS_BOLT, FS_BOLT), bird: program(gl, VS_BIRD, FS_BIRD)
    };
    gl.bindAttribLocation(this.pr.bolt.p, 1, 'aQ'); gl.linkProgram(this.pr.bolt.p); this.pr.bolt = this._relink(this.pr.bolt.p);
    gl.bindAttribLocation(this.pr.bird.p, 1, 'aB'); gl.linkProgram(this.pr.bird.p); this.pr.bird = this._relink(this.pr.bird.p);
    this.quad = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, this.quad);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    this.dyn = gl.createBuffer();
    this.tNoise = tex(gl, 256, 256, noiseData(), true, true);
    var wa = worleyAtlas(); this.tWor = tex(gl, wa.w, wa.h, wa.data, false, true);
    var one = new Uint8Array([0, 0, 0, 0]);
    this.tBld = tex(gl, 1, 1, one); this.tTrees = tex(gl, 1, 1, one); this.tMask = tex(gl, 1, 1, one);
    this.hasTrees = 0; this.hasMask = 0; this.imgAR = 1.4158; this.loaded = false;
    this.setBuilding(opts.building, opts.buildingMask, opts.trees);
    this.resize();
    this.ro = root.ResizeObserver ? new ResizeObserver(function () { self.resize(); self.kick(); }) : null;
    if (this.ro) this.ro.observe(host);
    this.io = root.IntersectionObserver ? new IntersectionObserver(function (e) { self.visible = e[0].isIntersecting; self.kick(); }) : null;
    if (this.io) this.io.observe(host);
    this._vis = function () { self.kick(); }; document.addEventListener('visibilitychange', this._vis);
    this._ctxLost = function (e) { e.preventDefault(); self.ok = false; }; c.addEventListener('webglcontextlost', this._ctxLost);
    this.set(this.state, true);
    this.kick();
    instances.push(this);
  }
  Engine.prototype._relink = function (p) {
    var gl = this.gl, u = {}, n = gl.getProgramParameter(p, gl.ACTIVE_UNIFORMS);
    for (var i = 0; i < n; i++) { var nm = gl.getActiveUniform(p, i).name; u[nm] = gl.getUniformLocation(p, nm); }
    return { p: p, u: u };
  };
  Engine.prototype.on = function (fn) { this.listeners.push(fn); };
  Engine.prototype.setBuilding = function (url, mask, trees) {
    var self = this, gl = this.gl;
    Promise.all([loadImg(url), loadImg(mask), loadImg(trees)]).then(function (r) {
      var gl2 = typeof WebGL2RenderingContext !== 'undefined' && gl instanceof WebGL2RenderingContext;
      function up(t, im) { gl.bindTexture(gl.TEXTURE_2D, t); gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, im); if (gl2) { gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR); } }
      if (r[0]) { up(self.tBld, r[0]); self.imgAR = r[0].naturalWidth / r[0].naturalHeight; }
      if (r[1]) { up(self.tMask, r[1]); self.hasMask = 1; } else self.hasMask = 0;
      if (r[2]) { up(self.tTrees, r[2]); self.hasTrees = 1; } else self.hasTrees = 0;
      self.loaded = true; self.resize(); self.kick();
    }).catch(function (e) { console.warn('WX building load failed', e); });
  };
  Engine.prototype.resize = function () {
    if (!this.ok) return;
    var r = this.host.getBoundingClientRect(), W = Math.max(2, r.width), H = Math.max(2, r.height);
    var dpr = Math.min(root.devicePixelRatio || 1, this.maxDpr) * (this.quality < 1 ? 0.8 : 1);
    var cw = Math.round(W * dpr), ch = Math.round(H * dpr);
    this.css = { w: W, h: H }; this.dpr = cw / W;
    if (this.canvas.width !== cw || this.canvas.height !== ch || !this.fScene) {
      this.canvas.width = cw; this.canvas.height = ch;
      var gl = this.gl;
      [this.fScene, this.fCloud, this.fRays].forEach(function (f) { if (f) { gl.deleteTexture(f.t); gl.deleteFramebuffer(f.f); } });
      var cs = this.cloudScale = this.cloudScaleOpt || (this.quality < 1 ? 0.34 : 0.5) * Math.min(1, 1.5 / dpr);
      this.fScene = fbo(gl, cw, ch);
      this.fCloud = fbo(gl, Math.max(2, Math.round(cw * cs)), Math.max(2, Math.round(ch * cs)));
      this.fRays = fbo(gl, Math.max(2, Math.round(cw / 4)), Math.max(2, Math.round(ch / 4)));
    }
    // building placement: portrait heroes leave sky above, wide heroes show the full image + mirrored ground
    var ar = this.imgAR, fr = this.frame, s = fr.scale || (W / H > 1.3 ? 0.9 : 0.68);
    var ih = H * s, iw = ih * ar;
    if (iw < W && W / H <= 1.3 && fr.fitWidth !== false) { iw = W; ih = W / ar; }
    var x0 = W * 0.5 - fr.focusX * iw;
    if (iw >= W) x0 = clamp(x0, W - iw, 0);
    var y0 = fr.horizonAt != null ? fr.horizonAt * H - fr.horizon * ih : H - ih;   // horizonAt: put the horizon at this fraction of the hero height (ground continues below the image)
    this.img = { x: x0, y: y0, w: iw, h: ih };
    this.F = ih * 0.95;                       // focal length (css px) tied to the image so the sky matches the render
    this.hz = this.img.y + fr.horizon * ih;   // horizon (css px from top)
    this.cx = x0 + iw * 0.5;
  };
  Engine.prototype.now = function () { return this.fixedTime != null ? this.fixedTime : Date.now(); };
  Engine.prototype.setTime = function (ms) { this.fixedTime = ms == null ? null : +ms; this.kick(); };
  Engine.prototype.setLocation = function (lat, lon, tz) { this.lat = +lat; this.lon = +lon; if (tz) this.tz = tz; this.kick(); };
  Engine.prototype.setSunTimes = function (sunrise, sunset) { this.over = { sunrise: sunrise, sunset: sunset }; };
  Engine.prototype.setWeatherCode = function (code, extra) { this.code = code; this.codeExtra = extra || {}; if (this.state === 'auto') this.set('auto'); };
  Engine.prototype.weatherName = function () {
    if (this.state === 'auto') return this.code == null ? 'clear' : fromOpenMeteo(this.code, this.codeExtra);
    if (TIME_STATES[this.state]) return 'clear';
    return this.state;
  };
  // Typical moment for the time states, on the current local date.
  Engine.prototype.timeFor = function (st) {
    var d = sunDay(this.now(), this.lat, this.lon, this.tz);
    if (st === 'morning') return d.rise + 2.2 * 3600000;
    if (st === 'noon') return d.noon;
    if (st === 'sunset') return d.set - 17 * 60000;
    if (st === 'night') return d.set + 2.6 * 3600000;
    return null;
  };
  Engine.prototype.set = function (st, instant) {
    if (!this.ok && !this.gl) { this.state = st; return; }
    if (STATES.indexOf(st) < 0 && !WEATHER[st]) st = 'auto';
    this.state = st;
    if (TIME_STATES[st]) this.fixedTime = this.timeFor(st);
    else if (st === 'auto' && !this.o.keepTime) this.fixedTime = this.o.time != null ? this.fixedTime : null;
    var w = WEATHER[this.weatherName()] || WEATHER.clear;
    this.target = {}; for (var k in w) this.target[k] = w[k];
    if (!this.p || instant) { this.p = {}; for (k in w) this.p[k] = w[k]; this.sunS = null; }
    this.kick();
    for (var i = 0; i < this.listeners.length; i++) this.listeners[i](this.info());
  };
  Engine.prototype.info = function () {
    var ms = this.now(), ph = phaseOf(ms, this.lat, this.lon, this.tz, this.over);
    var lp = localParts(ms, this.tz);
    return { state: this.state, weather: this.weatherName(), phase: ph.phase, phaseHe: PHASE_HE[ph.phase], greetHe: GREET_HE[ph.phase],
      el: ph.el, az: ph.az, day: ph.day, local: lp, ms: ms, fps: this.fps, label: STATE_HE[this.state] };
  };
  Engine.prototype.kick = function () {
    var self = this;
    if (this.raf || !this.ok) return;
    this.raf = requestAnimationFrame(function (t) { self.raf = 0; self.frame_(t); });
  };
  // Still frame of the current state (for small previews): resolves with a data URL once the building has been drawn.
  Engine.prototype.capture = function (type, q) {
    var self = this;
    return new Promise(function (res) {
      var n0 = self.drawnLoaded || 0, tries = 0;
      self.kick();
      (function wait() {
        if (!self.ok) return res(null);
        if ((self.drawnLoaded || 0) > n0 + (self.reduced ? 0 : 1) && self.loaded) {
          if (self.reduced) { self.settled = false; self.render(0, performance.now()); }
          try { res(self.canvas.toDataURL(type || 'image/jpeg', q || 0.86)); } catch (e) { res(null); }
          return;
        }
        if (++tries > 600) return res(null);
        self.settled = false; self.kick(); setTimeout(wait, 30);
      })();
    });
  };
  // Sky-only mode (e.g. a theme that shows no towers): the sky camera still follows the frame.
  Engine.prototype.setBuildingVisible = function (v) { this.showBld = !!v; this.settled = false; this.kick(); };
  Engine.prototype.setLights = function (on) { this.lights = on === true ? 1 : on === false ? 0 : Math.max(0, Math.min(1, +on || 0)); this.settled = false; this.kick(); };
  Engine.prototype.strikeNow = function () { this.nextStrike = 0; this.forceBolt = 1; this.kick(); };
  // Sound removed by owner decision: the engine is silent in every state (no WebAudio, no audio elements).
  Engine.prototype.enableAudio = function () { };
  Engine.prototype.thunder = function () { };
  // Midpoint-displacement bolt with branches (screen px, y down)
  Engine.prototype.makeBolt = function () {
    var W = this.css.w, H = this.css.h, r = Math.random(), x0 = r < 0.6 ? this.img.x + this.img.w * (0.05 + Math.random() * 0.36) : W * Math.random();
    x0 = clamp(x0, W * 0.04, W * 0.96);
    var y0 = Math.max(this.hz - this.F * Math.tan((30 + Math.random() * 14) * D2R), -10);
    var x1 = x0 + (Math.random() - 0.5) * Math.min(W, 600) * 0.3, y1 = this.hz + 4;
    var segs = [];
    function sub(ax, ay, bx, by, dis, depth, br, w) {
      if (depth === 0) { segs.push([ax, ay, bx, by, br, w]); return; }
      var mx = (ax + bx) / 2 + (Math.random() - 0.5) * dis, my = (ay + by) / 2 + (Math.random() - 0.5) * dis * 0.25;
      sub(ax, ay, mx, my, dis * 0.5, depth - 1, br, w); sub(mx, my, bx, by, dis * 0.5, depth - 1, br, w);
      if (depth > 3 && br > 0.45 && Math.random() < 0.28) {
        var ang = Math.atan2(by - ay, bx - ax) + (Math.random() < 0.5 ? -1 : 1) * (0.35 + Math.random() * 0.6), L = Math.hypot(bx - ax, by - ay) * (0.6 + Math.random() * 0.8);
        sub(mx, my, mx + Math.cos(ang) * L, my + Math.sin(ang) * L, dis * 0.5, depth - 2, br * 0.45, w * 0.6);
      }
    }
    sub(x0, y0, x1, y1, Math.abs(y1 - y0) * 0.34, 7, 1, 1);
    return { segs: segs, x: x0, top: y0 };
  };
  Engine.prototype.updateBirds = function (dt, allow) {
    var W = this.css.w, b = this.birds;
    this.nextFlock -= dt;
    if (allow > 0.3 && b.length === 0 && this.nextFlock <= 0) {
      var n = 6 + Math.floor(Math.random() * 9), dir = Math.random() < 0.5 ? 1 : -1, y = this.img.y + this.img.h * (0.08 + Math.random() * 0.25);
      var x = dir > 0 ? -60 : W + 60, sz = 0.7 + Math.random() * 0.5;
      for (var i = 0; i < n; i++) b.push({ x: x - dir * Math.random() * 90, y: y + (Math.random() - 0.5) * 50, vx: dir * (26 + Math.random() * 6), vy: (Math.random() - 0.5) * 4, ph: Math.random() * 6.28, rate: 7 + Math.random() * 3, s: sz * (0.8 + Math.random() * 0.4), glide: 0 });
      this.flockDir = dir; this.flockGoalY = y; this.nextFlock = 14 + Math.random() * 22;
    }
    if (!b.length) return;
    var gx = this.flockDir * 28;
    for (i = 0; i < b.length; i++) {
      var p = b[i], cx = 0, cy = 0, ax = 0, ay = 0, sx = 0, sy = 0, cnt = 0;
      for (var j = 0; j < b.length; j++) { if (i === j) continue; var q = b[j], dx = q.x - p.x, dy = q.y - p.y, d2 = dx * dx + dy * dy;
        if (d2 < 120 * 120) { cx += q.x; cy += q.y; ax += q.vx; ay += q.vy; cnt++; if (d2 < 14 * 14) { sx -= dx / (d2 + 1) * 60; sy -= dy / (d2 + 1) * 60; } } }
      if (cnt) { cx /= cnt; cy /= cnt; ax /= cnt; ay /= cnt; p.vx += ((cx - p.x) * 0.25 + (ax - p.vx) * 0.6) * dt; p.vy += ((cy - p.y) * 0.25 + (ay - p.vy) * 0.6) * dt; }
      p.vx += (sx + (gx - p.vx) * 0.4) * dt; p.vy += (sy + (this.flockGoalY - p.y) * 0.05 + Math.sin(this.time * 0.7 + i) * 3) * dt;
      p.x += p.vx * dt; p.y += p.vy * dt;
      p.glide = clamp(p.glide + (Math.sin(this.time * 0.6 + i * 1.7) > 0.55 ? dt : -dt) * 2, 0, 1);
      p.ph += dt * p.rate * (1 - p.glide * 0.9);
    }
    var gone = b.every(function (p) { return p.x < -120 || p.x > W + 120; });
    if (gone) this.birds = [];
  };
  Engine.prototype.frame_ = function (tms) {
    if (!this.ok) return;
    var hidden = document.hidden || !this.visible;
    var last = this.lastT || tms, dt = clamp((tms - last) / 1000, 0, 0.1); this.lastT = tms;
    if (hidden) { this.lastT = 0; return; }   // paused; kick() from observers resumes
    if (this.reduced) dt = this.p && this.settled ? 0 : 1;   // jump to the steady state, then hold still
    this.render(dt, tms);
    if (this.loaded) this.drawnLoaded = (this.drawnLoaded || 0) + 1;
    this.frames++; this.fpsT += (tms - last);
    if (this.fpsT > 1000) { this.fps = Math.round(this.frames * 1000 / this.fpsT); this.frames = 0; this.fpsT = 0; this.adapt(); }
    if (!this.reduced) this.kick();
    else { this.settled = true; }
  };
  Engine.prototype.adapt = function () {
    if (this.o.quality) return;
    if (this.fps && this.fps < 36 && this.quality === 1 && this.time > 3) { this.quality = 0.75; this.fScene = null; this.resize(); }
  };
  Engine.prototype.render = function (dt, tms) {
    var gl = this.gl, self = this, W = this.css.w, H = this.css.h, dpr = this.dpr, cw = this.canvas.width, ch = this.canvas.height;
    this.time += dt;
    var t = this.time;
    // --- envelopes: every parameter crossfades, nothing pops
    var k = this.reduced ? 1 : 1 - Math.exp(-dt / 1.6), p = this.p, tg = this.target;
    for (var key in tg) p[key] += (tg[key] - p[key]) * k;
    // --- sun from the clock (NOAA), display mapping keeps the sun's arc inside the hero
    var ms = this.now(), sp = sunPos(ms, this.lat, this.lon), day = sunDay(ms, this.lat, this.lon, this.tz);
    var el = sp.el, d = wrap180(sp.az - day.azNoon), half = d < 0 ? Math.max(day.azNoon - day.azRise, 20) : Math.max(day.azSet - day.azNoon, 20);
    var eD = el > 6 && day.elNoon > 40 ? 6 + (el - 6) * (40 - 6) / (day.elNoon - 6) : el;
    var dazD = d < 0 ? -17 - (-d / half) * 103 : -17 - (d / half) * 16;
    if (!this.sunS || dt >= 1) this.sunS = { e: eD, a: dazD, el: el };
    var ks = this.reduced ? 1 : 1 - Math.exp(-dt / 0.35);
    this.sunS.e += (eD - this.sunS.e) * ks; this.sunS.a += (dazD - this.sunS.a) * ks; this.sunS.el += (el - this.sunS.el) * ks;
    eD = this.sunS.e; dazD = this.sunS.a; el = this.sunS.el;
    var sdir = [Math.sin(dazD * D2R) * Math.cos(eD * D2R), Math.sin(eD * D2R), Math.cos(dazD * D2R) * Math.cos(eD * D2R)];
    var day01 = smooth(-7, 4, el), night = 1 - smooth(-14, -4, el), twi = smooth(-12, -1, el) * (1 - smooth(-1, 8, el));
    var over = p.over, cover = p.cover, haze = p.haze, rain = p.rain;
    var turb = 2.0 + haze * 6 + over * 3;
    var scol = sunColor(el, turb * 0.5), sunVis = (1 - smooth(0.5, 0.92, cover)) * (1 - haze * 0.35);
    var sunI = smooth(-1.5, 2.5, el) * (0.72 + 0.28 * smooth(5, 35, el));
    var sunCol = mul3(scol, sunI * sunVis);
    // ambient sky light (linear)
    var ambDay = mix3([0.40, 0.47, 0.60], [0.50, 0.51, 0.53], over);
    ambDay = mix3(ambDay, [0.62, 0.55, 0.45], haze * 0.6);
    var ambK = smooth(-6, 10, el) * (0.55 + 0.45 * smooth(5, 40, el)) * (1 - 0.55 * p.dark);
    var ambNight = [0.026, 0.032, 0.052];
    var amb = mix3(mul3(ambNight, 1), mul3(ambDay, 1), ambK);
    amb = mix3(amb, [amb[0] * 0.95, amb[1] * 0.92, amb[2] * 1.12], twi * 0.6);
    var twA = smooth(-10, -1, el) * (1 - smooth(-1, 6, el)) * (1 - over * 0.6);
    amb = [amb[0] + 0.045 * twA, amb[1] + 0.06 * twA, amb[2] + 0.11 * twA];
    var ambG = mix3([0.02, 0.018, 0.016], [0.30, 0.26, 0.20], ambK);
    // key light for the clouds: sun by day, moon by night
    var moonDir = [Math.sin(-22 * D2R) * Math.cos(28 * D2R), Math.sin(28 * D2R), Math.cos(-22 * D2R) * Math.cos(28 * D2R)];
    var useSun = smooth(-6, -2, el);
    var key = useSun > 0.5 ? sdir : moonDir;
    if (sdir[1] < -0.02 && useSun > 0.5) key = [sdir[0], 0.02, sdir[2]];
    var keyCol = mix3([0.018, 0.021, 0.03], mul3(scol, 1.8 * smooth(-3, 3, el) * (1 - 0.5 * p.dark)), useSun);
    var ambTop = mix3([0.018, 0.024, 0.045], mix3([0.30, 0.42, 0.62], [0.42, 0.44, 0.47], over), ambK);
    ambTop = mul3(ambTop, 1.25 * (1 - 0.55 * p.dark));
    ambTop = mix3(ambTop, [ambTop[0] + 0.22, ambTop[1] + 0.06, ambTop[2] - 0.02], twi * 0.5);
    var ambBot = mix3([0.045, 0.03, 0.02], mul3(mix3([0.36, 0.31, 0.26], [0.33, 0.335, 0.35], smooth(0, 0.35, p.dark)), 1 - 0.55 * p.dark), ambK);
    // overcast sky colours
    var ovK = smooth(-8, 15, el) * (1 - 0.5 * p.dark);
    var overTop = mix3([0.012, 0.014, 0.022], [0.42, 0.45, 0.50], ovK), overHor = mix3([0.03, 0.026, 0.024], [0.62, 0.63, 0.64], ovK);
    var hazeCol = mix3([0.06, 0.05, 0.04], [0.66, 0.50, 0.31], smooth(-6, 12, el));
    if (haze < 0.05) hazeCol = mix3(hazeCol, overHor, 1 - haze / 0.05);
    var fog = mix3(mix3([0.02, 0.022, 0.03], [0.62, 0.70, 0.80], ambK), overHor, over);
    // wind drift (km): a fair-weather cumulus crosses the frame in ~30 s
    var spd = 0.075 * p.spd * this.cloudSpeed;
    this.windX += dt * spd; this.windZ += dt * spd * 0.25;
    this.cir[0] += dt * 0.0025 * p.spd * this.cloudSpeed; this.cir[1] += dt * 0.001 * p.spd;
    this.evolve += dt * 0.012 * (0.6 + p.spd * 0.4);
    this.cshadow[0] -= dt * 0.03 * p.spd; this.cshadow[1] += dt * 0.004;
    // --- lightning
    var flash = 0, strikeOn = p.storm > 0.6 && !this.reduced;
    this.nextStrike -= dt;
    if (strikeOn && this.nextStrike <= 0) {
      var visible = this.forceBolt || Math.random() < 0.62, bolt = visible ? this.makeBolt() : null;
      var dist = 0.6 + Math.random() * 4;
      this.strikes.push({ age: 0, fresh: 1, bolt: bolt, strokes: 1 + Math.floor(Math.random() * 3.5), i: 0.6 + Math.random() * 0.6, x: bolt ? bolt.x : W * Math.random(), y: bolt ? bolt.top : this.hz - this.F * 0.5 });
      this.forceBolt = 0;
      this.nextStrike = Math.random() < 0.25 ? 0.35 + Math.random() * 0.8 : 2.5 + -Math.log(Math.random()) * 6.5;
    }
    var boltI = 0, active = null;
    this.strikes = this.strikes.filter(function (s) {
      s.age += s.fresh ? 0.014 : (self.holdFlash ? 0 : dt); s.fresh = 0;
      var v = 0; for (var i = 0; i < s.strokes; i++) v = Math.max(v, burst(s.age - i * 0.09 - (i ? Math.random() * 0.02 : 0), 0.012, 0.07 + i * 0.02) * (1 - i * 0.18));
      v *= s.i; flash = Math.max(flash, v);
      if (s.bolt && v > boltI) { boltI = v; active = s; }
      return s.age < 1.4;
    });
    var flashU = flash * p.storm;
    // rare shooting star at night (every 20-40 s), quick and subtle
    if (this.nextShoot == null) this.nextShoot = 8 + Math.random() * 12;
    this.nextShoot -= dt;
    if (this.nextShoot <= 0 && night > 0.6 && p.cover < 0.6 && !this.reduced) {
      var ang = (200 + Math.random() * 50) * D2R, sx = 0.15 + Math.random() * 0.6, sy = 0.62 + Math.random() * 0.3;
      this.shoot = { a: [sx * W / H, sy], d: [Math.cos(ang), Math.sin(ang)], age: 0 }; this.nextShoot = 20 + Math.random() * 20;
    }
    var shootA = 0, shootP = [0, 0, 1, 0];
    if (this.shoot) { var sh = this.shoot; sh.age += dt; var u = sh.age / 0.7; if (u > 1) this.shoot = null; else {
      shootA = Math.sin(Math.PI * u) * 0.9 * night; var tr = 0.55 * u; shootP = [sh.a[0] + sh.d[0] * tr, sh.a[1] + sh.d[1] * tr, sh.d[0], sh.d[1]]; } }
    // --- birds (mornings and noon, fair weather)
    var birdOK = p.birds * smooth(-1.5, 4, el) * (1 - rain);
    if (!this.reduced) this.updateBirds(dt, birdOK); else this.birds = [];
    this.birdA = (this.birdA || 0) + (birdOK - (this.birdA || 0)) * (1 - Math.exp(-dt / 1.2));
    var litFrac = (+this.lights || 0) * clamp(smooth(2, -8, el) * 0.04 + p.lit * 0.4 * smooth(-6, 4, el), 0, 0.7);

    // ------------------ draw
    gl.disable(gl.DEPTH_TEST); gl.disable(gl.CULL_FACE);
    gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    var Fd = this.F * dpr, Hz = (H - this.hz) * dpr, Cx = this.cx * dpr;
    function cam(u, sc) { gl.uniform2f(u.uRes, cw, ch); gl.uniform1f(u.uF, Fd); gl.uniform1f(u.uHz, Hz); gl.uniform1f(u.uCx, Cx); }
    function bindT(u, name, t, unit) { gl.activeTexture(gl.TEXTURE0 + unit); gl.bindTexture(gl.TEXTURE_2D, t); gl.uniform1i(u[name], unit); }
    // 1) clouds (low res)
    var pr = this.pr.cloud, u = pr.u, fc = this.fCloud;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fc.f); gl.viewport(0, 0, fc.w, fc.h); gl.disable(gl.BLEND);
    gl.useProgram(pr.p); cam(u); bindT(u, 'uNoise', this.tNoise, 0); bindT(u, 'uWor', this.tWor, 4);
    gl.uniform1f(u.uScale, cw / fc.w);
    bindT(u, 'uBld', this.tBld, 5); bindT(u, 'uTrees', this.tTrees, 6);
    gl.uniform1f(u.uSkip, this.loaded && this.showBld ? 1 : 0); gl.uniform4f(u.uImg, this.img.x * dpr, (H - this.img.y) * dpr, this.img.w * dpr, this.img.h * dpr);
    gl.uniform3fv(u.uKey, key); gl.uniform3fv(u.uKeyCol, keyCol); gl.uniform3fv(u.uAmbTop, ambTop); gl.uniform3fv(u.uAmbBot, ambBot); gl.uniform3fv(u.uFog, mul3(fog, 1));
    gl.uniform1f(u.uCover, cover); gl.uniform1f(u.uDens, p.dens); gl.uniform1f(u.uBase, 1.9 - p.dark * 0.8); gl.uniform1f(u.uThick, p.thick);
    gl.uniform1f(u.uDark, p.dark); gl.uniform1f(u.uLowSun, (1 - smooth(5, 14, el)) * smooth(-2, 0.5, el) * (1 - smooth(0.4, 0.7, cover)) * 0.9); gl.uniform1f(u.uScud, smooth(0.35, 0.8, p.dark) * 0.85); gl.uniform1f(u.uEvolve, this.evolve); gl.uniform1f(u.uCir, p.cir * day01 + p.cir * 0.25 * (1 - day01)); gl.uniform1f(u.uTime, t);
    gl.uniform2f(u.uWind, this.windX, this.windZ); gl.uniform2f(u.uWind2, this.cir[0], this.cir[1]);
    var fpos = [0, 2.2, 6];
    if (flashU > 0.001 && this.strikes.length) {
      var st0 = this.strikes[this.strikes.length - 1], dxs = (st0.x - this.cx) / this.F, dys = Math.max((this.hz - st0.y) / this.F, 0.15), cb = 1.9 - p.dark * 0.8 + 0.5, tt = cb / dys;
      fpos = [dxs * tt, cb, tt];
    }
    gl.uniform4f(u.uFlash, fpos[0], fpos[1], fpos[2], flashU); gl.uniform3f(u.uFlashCol, 0.7, 0.76, 1.0);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    // 2) sky into the scene buffer
    var fs = this.fScene;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fs.f); gl.viewport(0, 0, cw, ch);
    pr = this.pr.sky; u = pr.u; gl.useProgram(pr.p); cam(u); bindT(u, 'uNoise', this.tNoise, 0); bindT(u, 'uCloud', fc.t, 1);
    gl.uniform3fv(u.uSun, sdir);
    var ze = Math.acos(clamp(sdir[1], -1, 1));
    var sunE = 1000 * Math.max(0, 1 - Math.exp(-((1.6110731556870734 - ze) / 1.5)));
    gl.uniform1f(u.uSunE, sunE); gl.uniform1f(u.uTurb, turb); gl.uniform1f(u.uRay, 1.15 + 0.6 * (1 - smooth(0, 20, el)));
    gl.uniform1f(u.uMie, 0.0032 + haze * 0.01); gl.uniform1f(u.uMieG, 0.78); gl.uniform1f(u.uSkyExp, 0.3 * Math.min(Math.pow(360 / Math.max(sunE, 4), 1.0), 40) * (0.3 + 0.7 * smooth(-3, 3, el)) * mix(0.72, 1, smooth(2, 12, el))); gl.uniform1f(u.uSunEl, el);
    gl.uniform3f(u.uNightZen, 0.004, 0.0075, 0.02); gl.uniform3f(u.uNightHor, 0.018, 0.026, 0.05); gl.uniform3f(u.uCity, 0.06, 0.04, 0.025);
    gl.uniform1f(u.uNight, night); gl.uniform1f(u.uTwi, smooth(-11, -1.5, el) * (1 - smooth(-1.5, 4, el)) * (1 - over * 0.8) * (1 - haze * 0.5));
    var mfrac = moonPhase(ms);
    gl.uniform3fv(u.uMoon, moonDir);
    var ml = moonLightDir(mfrac); gl.uniform3fv(u.uMoonL, ml);
    gl.uniform1f(u.uMoonVis, night * (1 - over) * (1 - haze * 0.5)); gl.uniform1f(u.uStars, night * (1 - over) * (1 - haze * 0.8));
    gl.uniform1f(u.uOver, over * 0.85); gl.uniform3fv(u.uOverTop, overTop); gl.uniform3fv(u.uOverHor, overHor);
    gl.uniform1f(u.uHaze, haze * 0.62); gl.uniform3fv(u.uHazeCol, hazeCol);
    gl.uniform1f(u.uRain, rain); gl.uniform1f(u.uTime, t); gl.uniform1f(u.uPx, dpr); gl.uniform1f(u.uFlash, flashU); gl.uniform2f(u.uCRes, fc.w, fc.h); gl.uniform4f(u.uShoot, shootP[0], shootP[1], shootP[2], shootP[3]); gl.uniform1f(u.uShootA, shootA); gl.uniform1f(u.uDesat, 0.15 + 0.85 * smooth(6, 24, el));
    gl.uniform1f(u.uDisk, sunVis * smooth(-3, 1, el));
    gl.uniform3fv(u.uHill, mul3([amb[0] * 0.55 + ambG[0] * 0.4, amb[1] * 0.52 + ambG[1] * 0.4, amb[2] * 0.48 + ambG[2] * 0.4], 0.75)); gl.uniform1f(u.uCityL, night * (1 - haze * 0.5));
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    // 3) lightning bolt (additive, behind the building)
    gl.enable(gl.BLEND);
    if (active && boltI > 0.01) {
      var segs = active.bolt.segs, arr = new Float32Array(segs.length * 6 * 4), o = 0;
      for (var i = 0; i < segs.length; i++) {
        var s = segs[i], ax = s[0] * dpr, ay = (H - s[1]) * dpr, bx = s[2] * dpr, by = (H - s[3]) * dpr, wdt = (3 + 9 * s[5]) * dpr;
        var dx = bx - ax, dy = by - ay, L = Math.hypot(dx, dy) || 1, nx = -dy / L * wdt, ny = dx / L * wdt, br = s[4];
        var v = [ax - nx, ay - ny, -1, br, ax + nx, ay + ny, 1, br, bx - nx, by - ny, -1, br, bx - nx, by - ny, -1, br, ax + nx, ay + ny, 1, br, bx + nx, by + ny, 1, br];
        for (var j = 0; j < 24; j++) arr[o++] = v[j];
      }
      pr = this.pr.bolt; gl.useProgram(pr.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dyn); gl.bufferData(gl.ARRAY_BUFFER, arr, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 16, 0); gl.vertexAttribPointer(1, 2, gl.FLOAT, false, 16, 8);
      gl.uniform2f(pr.u.uRes, cw, ch); gl.uniform1f(pr.u.uI, boltI * 2.6);
      gl.blendFuncSeparate(gl.ONE, gl.ONE, gl.ZERO, gl.ONE);
      gl.drawArrays(gl.TRIANGLES, 0, segs.length * 6);
      gl.disableVertexAttribArray(1);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    // 4) birds (behind the building)
    if (this.birds.length) {
      var bb = this.birds, ba = new Float32Array(bb.length * 6 * 6), q = 0;
      for (i = 0; i < bb.length; i++) {
        var B = bb[i], sz = 4.6 * B.s * dpr, cxp = B.x * dpr, cyp = (H - B.y) * dpr, fl = Math.sin(B.ph) * (1 - B.glide * 0.8) - B.glide * 0.15;
        var hd = Math.atan2(-B.vy, Math.abs(B.vx)) * 0.5 * Math.sign(B.vx), co = Math.cos(hd), si = Math.sin(hd);
        var al = smooth(-100, -20, B.x) * smooth(W + 100, W + 20, B.x);
        var cs2 = [[-1, -1], [1, -1], [-1, 1], [-1, 1], [1, -1], [1, 1]];
        for (j = 0; j < 6; j++) { var lx = cs2[j][0], ly = cs2[j][1]; ba[q++] = cxp + (lx * co - ly * si) * sz; ba[q++] = cyp + (lx * si + ly * co) * sz; ba[q++] = lx * 1.05; ba[q++] = ly * 1.05; ba[q++] = fl; ba[q++] = al; }
      }
      pr = this.pr.bird; gl.useProgram(pr.p);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.dyn); gl.bufferData(gl.ARRAY_BUFFER, ba, gl.DYNAMIC_DRAW);
      gl.enableVertexAttribArray(1); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 24, 0); gl.vertexAttribPointer(1, 4, gl.FLOAT, false, 24, 8);
      gl.uniform2f(pr.u.uRes, cw, ch);
      var bc = mix3([0.05, 0.05, 0.06], hazeCol, haze * 0.5); gl.uniform3fv(pr.u.uCol, bc); gl.uniform1f(pr.u.uA, 0.8 * (1 - haze * 0.4) * clamp(this.birdA * 1.5, 0, 1));
      gl.blendFuncSeparate(gl.ONE, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, bb.length * 6);
      gl.disableVertexAttribArray(1);
      gl.bindBuffer(gl.ARRAY_BUFFER, this.quad); gl.vertexAttribPointer(0, 2, gl.FLOAT, false, 0, 0);
    }
    // 5) building
    if (this.loaded && this.showBld) {
      pr = this.pr.bld; u = pr.u; gl.useProgram(pr.p); cam(u);
      bindT(u, 'uNoise', this.tNoise, 0); bindT(u, 'uBld', this.tBld, 1); bindT(u, 'uTrees', this.tTrees, 2); bindT(u, 'uMask', this.tMask, 3);
      var im = this.img;
      gl.uniform4f(u.uImg, im.x * dpr, (H - im.y) * dpr, im.w * dpr, im.h * dpr);
      gl.uniform1f(u.uHasMask, this.hasMask); gl.uniform1f(u.uHasTrees, this.hasTrees); gl.uniform1f(u.uHorizon, this.frame.horizon); gl.uniform1f(u.uBase, this.frame.base); var ed = this.frame.edge || [0.135, 0.975, this.frame.horizon + 0.006, 0.912]; gl.uniform4f(u.uEdge, ed[0], ed[1], ed[2], ed[3]);
      // artistic key direction for the facades: the side the sun is on, slightly in front of the faces
      var Lb = [Math.sin(dazD * D2R) * 1.0, Math.max(Math.sin(eD * D2R), 0.05) * 1.1, 0.42];
      if (dazD < -40) { Lb[0] = -0.9; Lb[2] = 0.55 + (-dazD - 40) / 80 * 0.4; }
      var ll = Math.hypot(Lb[0], Lb[1], Lb[2]); Lb = [Lb[0] / ll, Lb[1] / ll, Lb[2] / ll];
      gl.uniform3fv(u.uL, Lb);
      var sunB = mul3(scol, sunI * sunVis * (1 - p.dark * 0.6) * mix(1.9, 0.9, smooth(2, 25, el)));
      gl.uniform3fv(u.uSunCol, sunB);
      var Eb = mix(mix(2.2, 1.5, twi > 0.3 ? 1 : smooth(-12, -3, el)), 1.0, smooth(-1, 12, el)) * (1 + 0.1 * p.dark);
      sunB = mul3(sunB, Eb); var ambB = mul3(amb, Eb); gl.uniform3fv(u.uSunCol, sunB); gl.uniform3fv(u.uAmb, ambB); gl.uniform3fv(u.uAmbG, mul3(ambG, Eb));
      var skyRef = mix3(mix3([0.02, 0.025, 0.04], [0.45, 0.58, 0.78], ambK), overHor, over);
      skyRef = mix3(skyRef, [skyRef[0] + 0.35 * twi, skyRef[1] + 0.12 * twi, skyRef[2]], 0.5);
      gl.uniform3fv(u.uSkyRef, skyRef);
      gl.uniform1f(u.uWet, p.wet); gl.uniform1f(u.uNightK, night); gl.uniform1f(u.uLit, litFrac); gl.uniform1f(u.uFlash, flashU * 0.9);
      gl.uniform1f(u.uWind, p.wind); gl.uniform1f(u.uTime, t); gl.uniform1f(u.uHaze, haze * 0.75); gl.uniform1f(u.uDust, p.dust); gl.uniform1f(u.uRain, rain);
      gl.uniform1f(u.uOver, over); gl.uniform1f(u.uCover, cover);
      gl.uniform1f(u.uShadow, 0.55 * smooth(0.1, 0.45, cover) * (1 - smooth(0.6, 0.9, cover)) * sunVis);
      gl.uniform3fv(u.uHazeCol, mix3(hazeCol, fog, rain * (1 - haze)));
      gl.uniform2f(u.uCShadow, this.cshadow[0], this.cshadow[1]); gl.uniform1f(u.uDbg, this.debug || 0); gl.uniform1f(u.uLift, clamp(1 - sunVis * smooth(-2, 6, el) + p.wet * 0.3, 0, 1) * 0.95); gl.uniform1f(u.uPx, dpr);
      gl.blendFuncSeparate(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA, gl.ZERO, gl.ONE_MINUS_SRC_ALPHA);
      gl.drawArrays(gl.TRIANGLES, 0, 6);
    }
    gl.disable(gl.BLEND);
    // 6) god rays (quarter res)
    var fr = this.fRays, sunUV = [(this.cx + this.F * sdir[0] / Math.max(sdir[2], 0.05)) / W, 1 - (this.hz - this.F * sdir[1] / Math.max(sdir[2], 0.05)) / H];
    var onScreen = sdir[2] > 0.1 ? 1 : 0;
    var rayK = onScreen * sunVis * smooth(-2, 2, el) * (1 - over * 0.85) * (0.55 + 0.45 * (1 - smooth(10, 40, el)));
    gl.bindFramebuffer(gl.FRAMEBUFFER, fr.f); gl.viewport(0, 0, fr.w, fr.h);
    pr = this.pr.rays; u = pr.u; gl.useProgram(pr.p); bindT(u, 'uScene', fs.t, 0);
    gl.uniform2f(u.uSunUV, sunUV[0], sunUV[1]); gl.uniform1f(u.uDecay, 0.965 + 0.02 * (1 - smooth(5, 30, el))); gl.uniform1f(u.uTime, t); gl.uniform2f(u.uRRes, fr.w, fr.h);
    if (rayK > 0.002) gl.drawArrays(gl.TRIANGLES, 0, 6); else { gl.clearColor(0, 0, 0, 1); gl.clear(gl.COLOR_BUFFER_BIT); }
    // 7) final
    gl.bindFramebuffer(gl.FRAMEBUFFER, null); gl.viewport(0, 0, cw, ch);
    pr = this.pr.fin; u = pr.u; gl.useProgram(pr.p);
    bindT(u, 'uNoise', this.tNoise, 0); bindT(u, 'uScene', fs.t, 1); bindT(u, 'uRays', fr.t, 2);
    gl.uniform2f(u.uRes, cw, ch); gl.uniform1f(u.uPx, dpr); gl.uniform2f(u.uSunUV, sunUV[0], sunUV[1]);
    var sc2 = scol, srgbSun = [Math.pow(sc2[0], 0.45), Math.pow(sc2[1], 0.45), Math.pow(sc2[2], 0.45)];
    gl.uniform3fv(u.uSunCol, srgbSun);
    gl.uniform1f(u.uRayK, rayK * 2.6); gl.uniform1f(u.uGlare, onScreen * smooth(-2, 1, el) * (0.55 + 0.45 * (1 - smooth(10, 40, el))) * (1 - over));
    // sun visibility at the disk = cloud gaps and building occlusion (read back from the ray source mask is costly; use cover)
    gl.uniform1f(u.uSunVis, sunVis);
    gl.uniform1f(u.uRain, this.reduced ? rain * 0.6 : rain); if (u.uRDpr) gl.uniform1f(u.uRDpr, this.dpr || 1); gl.uniform1f(u.uFine, p.fine); gl.uniform1f(u.uLens, p.lens);
    gl.uniform1f(u.uWindX, -0.12 - p.wind * 0.28); gl.uniform1f(u.uWind, p.wind); gl.uniform1f(u.uTime, t); gl.uniform1f(u.uFlash, flashU);
    gl.uniform1f(u.uDust, p.dust * day01 + p.dust * 0.3 * (1 - day01)); gl.uniform1f(u.uHaze, haze); gl.uniform3fv(u.uHazeCol, [Math.pow(hazeCol[0], 0.45), Math.pow(hazeCol[1], 0.45), Math.pow(hazeCol[2], 0.45)]);
    gl.uniform1f(u.uLeaves, smooth(0.5, 0.9, p.wind)); gl.uniform1f(u.uNightK, night);
    var rc = mix3([0.18, 0.2, 0.24], [0.78, 0.8, 0.84], ambK); gl.uniform3fv(u.uRainCol, rc);
    gl.uniform1f(u.uSat, 1 - over * 0.06 - haze * 0.25 + 0.06 * (1 - over) * day01); gl.uniform1f(u.uCon, 1 - haze * 0.2 + 0.03 + over * 0.24);   // יהב: בגשם הבניינים לא אפורים — רוויה וניגודיות נשמרות
    gl.uniform3fv(u.uTint, mix3([1, 1, 1], [0.9, 0.93, 0.98], rain));   // בגשם קצת יותר כהה — רטוב, לא אפור-לבן
    gl.drawArrays(gl.TRIANGLES, 0, 6);
    this.last = { sunUV: sunUV, el: el, eD: eD, daz: dazD, flash: flashU };
  };
  function moonPhase(ms) { var jd = ms / 86400000 + 2440587.5; return (((jd - 2451550.1) / 29.530588853) % 1 + 1) % 1; }
  function moonLightDir(f) { var a = f * 2 * Math.PI; return [Math.sin(a), 0.0, -Math.cos(a)]; }
  Engine.prototype.destroy = function () {
    cancelAnimationFrame(this.raf); this.ok = false;
    if (this.ro) this.ro.disconnect(); if (this.io) this.io.disconnect();
    document.removeEventListener('visibilitychange', this._vis);
    var gl = this.gl; if (gl && gl.getExtension('WEBGL_lose_context')) gl.getExtension('WEBGL_lose_context').loseContext();
    this.canvas.remove(); instances.splice(instances.indexOf(this), 1);
  };

  /* ------------------------------------------------------------------ public */
  function selfTest(lat, lon, tz) {
    lat = lat || 31.7683; lon = lon || 35.2137; tz = tz || 'Asia/Jerusalem';
    var cases = [[2026, 7, 15, 7, 0], [2026, 7, 15, 16, 0], [2026, 7, 15, 19, 40], [2026, 7, 15, 20, 30], [2026, 12, 15, 7, 0], [2026, 12, 15, 12, 0], [2026, 12, 15, 16, 45], [2026, 12, 15, 17, 30], [2026, 3, 29, 18, 30], [2026, 10, 25, 17, 30]];
    return cases.map(function (c) {
      var ms = localToUTC(c[0], c[1], c[2], c[3], c[4], tz), ph = phaseOf(ms, lat, lon, tz), d = ph.day;
      function hm(t) { if (!t) return '—'; var q = localParts(t, tz); return ('0' + q.h).slice(-2) + ':' + ('0' + q.mi).slice(-2); }
      return { date: c[2] + '.' + c[1] + '.' + c[0], time: ('0' + c[3]).slice(-2) + ':' + ('0' + c[4]).slice(-2), utcOffset: tzOffsetMin(ms, tz) / 60,
        el: Math.round(ph.el * 10) / 10, phase: ph.phase, phaseHe: PHASE_HE[ph.phase], sunrise: hm(d.rise), sunset: hm(d.set), noon: hm(d.noon) };
    });
  }
  var WX = {
    version: '1.0',
    mount: function (host, opts) { var e = new Engine(host, opts || {}); return e; },
    set: function (st) { instances.forEach(function (e) { e.set(st); }); },
    setTime: function (ms) { instances.forEach(function (e) { e.setTime(ms); }); },
    setWeatherCode: function (c, x) { instances.forEach(function (e) { e.setWeatherCode(c, x); }); },
    instances: instances, STATES: STATES, STATE_HE: STATE_HE, PHASE_HE: PHASE_HE, GREET_HE: GREET_HE, WEATHER: WEATHER,
    fromOpenMeteo: fromOpenMeteo,
    sun: { position: sunPos, day: sunDay, phase: phaseOf, localToUTC: localToUTC, localParts: localParts, tzOffsetMin: tzOffsetMin },
    selfTest: selfTest
  };
  root.LUXWX = WX;   /* ב-theme.html: שם אחר — לאפליקציה יש משתנה WX משלה (נתוני מזג אוויר) */
})(typeof window !== 'undefined' ? window : this);
