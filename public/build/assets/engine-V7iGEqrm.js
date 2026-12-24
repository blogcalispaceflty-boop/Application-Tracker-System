import{n as e}from"./rolldown-runtime-XKyaHtl9.js";var t=e({BUD:()=>m,COHESION:()=>f,DESIGN_HEIGHT:()=>120,GLOW:()=>r,GLOW_BRIEF:()=>o,GLOW_SMALL:()=>a,GOOEY:()=>S,HANDED_ON:()=>h,LIGHT:()=>l,MENU:()=>C,MIRROR:()=>i,MORPH:()=>re,MORPH_GLOW:()=>s,MORPH_GLOW_SMALL:()=>c,PULL:()=>d,QUICK:()=>g,SPRINGS:()=>u,TEMPO_CSS:()=>te,clamp:()=>T,cohesionSoftness:()=>p,getGlassEngine:()=>A,glassTempo:()=>y,lerp:()=>w,mixRgb:()=>ie,onGlassTempo:()=>ee,rgbCss:()=>D,rubberBand:()=>ne,setGlassTempo:()=>b,smooth:()=>E,stepSpring:()=>n,surfaceColorOf:()=>oe,tempoOf:()=>x});function n(e,t,{omega:n,zeta:r},i){let a=e.x-t;if(r>.9995){let r=e.v+n*a,o=Math.exp(-n*i);e.x=t+(a+r*i)*o,e.v=(e.v-n*r*i)*o}else{let o=n*Math.sqrt(1-r*r),s=(e.v+r*n*a)/o,c=Math.exp(-r*n*i),l=Math.cos(o*i),u=Math.sin(o*i),d=(a*l+s*u)*c;e.x=t+d,e.v=c*o*(s*l-a*u)-r*n*d}let o=Math.max(1,Math.abs(t)),s=Math.abs(e.x-t)<5e-4*o&&Math.abs(e.v)<.005*o;return s&&(e.x=t,e.v=0),!s}var r={amount:3.55,stack:3,select:.45,selectReach:1.6,selectSpread:1.2,selectLeave:.5,reach:1.65,spread:3,hold:.2,riseSpeed:60,fadeSpeed:5.5,spreadSpeed:5,cover:.9,coverUntil:.1,coverFadeSpeed:10,halo:.35},i={line:1,band:.7,depth:.58,fall:1,soft:1,gain:1.8,dim:.65,under:.08,underFull:.24,reach:.55,reachMin:24,reachMax:96,near:.25,mid:.35,far:.4,bounce:.6,tint:1},a={...r,reach:.7,spread:.7,riseSpeed:24,coverUntil:.5},o={hold:.05,riseSpeed:90,fadeSpeed:11,spreadSpeed:10},s={...r,stack:3.5,hold:.5},c={...a,stack:s.stack,hold:s.hold},l={on:!0,strength:.3,strengthDark:.16,press:1,size:.9,sizeMin:36,sizeMax:180,rise:.24,riseBounce:.2,fade:.42},u={press:{omega:16,zeta:.6},hoverX:{omega:17,zeta:.42},hoverY:{omega:12,zeta:.34},dropletOut:{omega:5,zeta:.72},dropletIn:{omega:13,zeta:.7},budBody:{omega:9,zeta:.6},budOut:{omega:10.8,zeta:.75},budIn:{omega:31.46,zeta:1},slide:{omega:14,zeta:.75},drag:{omega:40,zeta:.999}},d={on:!0,smallUntil:72,smallReach:4,smallReachPerPx:.15,reach:3,reachPerPx:.04,reachMax:10,resistance:.55,follow:.18,followPerPx:5e-4,release:.5,releaseBounce:.42,stretch:.5,stretchPerSpeed:7e-5,stretchPerDrift:5e-5,smallStretchMax:.2,stretchMax:.12,driftIn:12,driftOut:10},f={on:!0,reach:1.2,reachMin:2,reachMax:6,light:.07,lightFade:1};function p(e){return f.on?Math.min(Math.max(f.reach*e,f.reachMin),Math.max(f.reachMin,f.reachMax)):0}var m={wait:.117,lead:.05,stagger:.02,from:.5,seed:.35,grown:.55,grownStep:.05,overshoot:.06,softness:.26},h=new WeakSet,g={stretch:{open:2.12,close:1.12},morph:{open:3.4,close:2.08},menu:{open:.4,close:.27}},_=`default`,v=new Set,y=()=>_;function b(e){_=e,typeof document<`u`&&(e===`quick`?document.documentElement.dataset.glassTempo=`quick`:delete document.documentElement.dataset.glassTempo),v.forEach(e=>e())}function ee(e){return v.add(e),()=>void v.delete(e)}var x=e=>e??_,te=`[data-glass-tempo=quick]{--glass-swap-time:.25s;--glass-swap-ease:cubic-bezier(0.23,1,0.32,1);--glass-letter-time:.25s;--glass-letter-ease:cubic-bezier(0.23,1,0.32,1)}
[data-glass-tempo=default]{--glass-swap-time:.38s;--glass-swap-ease:cubic-bezier(.2,.8,.2,1);--glass-letter-time:.4s;--glass-letter-ease:ease-out}`;function ne(e,t,n=.55){return t>0?Math.sign(e)*t*(1-1/(Math.abs(e)*n/t+1)):0}var S={weight:6,openSpeed:11,openDamping:1,closeSpeed:26,detachAt:.1,snapSpeed:5.6,neckSoftness:50,neckPull:11,kick:6,recoilSpeed:4,recoilDamping:1,triggerJolt:0,panelJolt:0,triggerSag:6,itemsAt:.85,itemsGap:.06,itemsFade:.22,smallNeckSoftness:14,smallEdgeFade:1,smallEdgeReach:.5,smallNeck:.6,smallNeckWide:1.2},re={openSpeed:30,openDamping:1,crossSpeed:16,crossDamping:.58,pinch:0,calmSpeed:12,closePace:1.7,labelOut:.02,contentFade:.75,labelBlur:0,contentBlur:5.5,zoom:1,gooey:0,softness:40,seed:1,cornersFrom:.3,weight:8,kick:8,swingSpeed:17.5,swingDamping:.6,throw:80,openDelay:.1,drop:60,dropDelay:.2,dropSpeed:9,dropDamping:1,closeDelay:0,closeSoft:1,closeSpeed:14,closeFade:.12,closeGlowReach:1,closeKick:1,frostFrom:0,frostTo:.05},C={open:.94,openBounce:.18,close:.56,closeBounce:.1,lead:1.6,follow:1.4,round:.34,roundFrom:.35,roundUntil:.8,labelFrom:.02,labelTo:.3,labelBlur:3,contentFrom:.4,contentTo:.9,closeFade:.12,contentBlur:6,frostFrom:0,frostTo:.3},w=(e,t,n)=>e+(t-e)*n,T=(e,t=0,n=1)=>Math.max(t,Math.min(n,e)),E=(e,t,n)=>{let r=T((n-e)/(t-e));return r*r*(3-2*r)},ie=(e,t,n)=>[w(e[0],t[0],n),w(e[1],t[1],n),w(e[2],t[2],n)],D=e=>`rgb(${Math.round(e[0]*255)} ${Math.round(e[1]*255)} ${Math.round(e[2]*255)})`,ae=e=>!!e&&e!==`transparent`&&!/rgba\(.*,\s*0\)$/.test(e)&&!/\/\s*0\)$/.test(e);function oe(e){for(let t=e;t;t=t.parentElement){let e=getComputedStyle(t).backgroundColor;if(ae(e))return e}return getComputedStyle(document.documentElement).colorScheme.includes(`dark`)?`black`:`white`}var O=120,se=[`uDrops[0]`,`uDrops[1]`,`uDrops[2]`,`uDrops[3]`],ce=`#version 300 es
in vec2 a;
void main() { gl_Position = vec4(a, 0.0, 1.0); }
`,le=`#version 300 es
precision highp float;
uniform vec2 uSize, uCenter, uHalf, uLightDir;
uniform float uUnit, uDevicePx, uRadius, uBevel, uBodyX, uBand, uFieldRadius;
// The body's four corners, where they differ (GlassLens.corners): top left, top right, bottom
// right, bottom left. uCorners is their radius, uFieldCorners the radius the bend follows at each
// (as uRadius and uFieldRadius, which all four equal on every other glass).
uniform vec4 uCorners, uFieldCorners;
uniform vec3 uDrop;
// More droplets (GlassLens.droplets), four at most: centre, radius, bridge softness.
uniform vec4 uDrops[4];
uniform float uDropCount;
uniform vec4 uBlob;
uniform vec2 uBlobShape, uBlobNeck, uBlobFade;
uniform float uRim, uCaustic, uInner, uTopRefl, uTopBase, uRimWidth, uFresnel;
uniform float uShadow, uShadowSoft, uShadowOffset, uShadowFlush;
uniform float uLightMix, uEdgeClear;
uniform vec3 uSurface, uColor, uBorder;
uniform float uBorderWidth, uBorderAlpha;
// An outline (GlassLens.outline): its colour and opacity, and its width.
uniform vec4 uOutline;
uniform float uOutlineWidth;
uniform sampler2D uBack, uFront;
uniform float uTextured, uRefract, uMag, uDisp, uBlurCenter, uBlurEdge, uBlurShift, uFrost, uFrostBlur, uFrostMix;
uniform float uFrostEdge, uSaturation, uBendCurve, uEdgeBand;
uniform vec2 uRadial;
uniform vec4 uBezel;
uniform float uBezelShine;
uniform vec4 uGlow;
uniform vec2 uGlowHalo;
uniform float uGlowBlob;
uniform vec4 uLight;
uniform vec4 uBlobMat;
uniform vec4 uBlobLine;
uniform vec4 uBlobLook;
// The frost of large glass, worked out beforehand at a fraction of the size (FROST_PASS in the
// engine). uFrostPass.x: 0 = no such picture, the frost is worked out here as ever; 1 = this draw
// is that picture; 2 = this draw reads it. Then how many pixels one of its texels covers each
// way, and 1 / (that x the picture's size), to find a pixel in it.
uniform sampler2D uFrostPic;
uniform vec4 uFrostPass;
// How many halvings smaller the picture of the page was painted (BACK_SKIP in the engine): its
// mip levels are read that many lower.
uniform float uBackSkip;
uniform float uCssPx;
uniform sampler2D uAround;
uniform vec4 uAroundBox;
uniform float uAroundScale, uReach;
uniform vec4 uMirror, uSeen;
uniform vec2 uBounce;
uniform float uFall, uSoft;
uniform vec2 uUnder;
// The glass this one melts into (COHESION), up to four, in this glass's design units. uNear: centre
// (from the lens centre) and half size. uNearShape: corner radius, the radius its bend follows (as
// uFieldRadius), the bridge's softness, bevel. What the two share across the bridge: uNearTint
// (tint colour and how much of it covers clear glass, or the colour of tinted glass), uNearLine
// (rim line colour and opacity), uNearLook (bend, 1 = clear, rim line width, cursor light angle),
// uNearShade (shadow, its softness and offset, its design unit in this glass's), uNearMirror (as
// uMirror.z, uReach and uSoft, and how much it mirrors, × this glass's) and the light of a press,
// uNearGlow and uNearLight (as uGlow and uLight).
// uNearPair: 1 = that glass's canvas lies over this one's; how joined the two are (0 = apart, 1 =
// the bridge between them has some body: the light of a press on either fills both).
uniform float uNearCount;
uniform vec4 uNear[4], uNearShape[4], uNearTint[4], uNearLine[4], uNearLook[4], uNearShade[4], uNearMirror[4], uNearGlow[4], uNearLight[4];
uniform vec2 uNearPair[4];
// How far the light of a press runs into the glass it reaches before it has faded (× its half height).
uniform float uNearFade;
out vec4 outColor;

// design units -> texture uv (textures are uploaded flipped: top row at v = 1)
vec2 toUv(vec2 d) {
  vec2 q = d * uUnit;
  return clamp(vec2(q.x / uSize.x, 1.0 - q.y / uSize.y), vec2(0.0005), vec2(0.9995));
}
vec3 backdrop(vec2 st, float lod) {
  vec4 c = textureLod(uBack, st, max(lod - uBackSkip, 0.0));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// What surrounds the glass (GlassLens.reflection), at a point of the canvas in design units and
// blurred over spread. Where the picture is empty, or there is none, it is the surface colour.
vec3 around(vec2 d, float spread) {
  vec2 st = clamp((d - uAroundBox.xy) / uAroundBox.zw, vec2(0.002), vec2(0.998));
  vec4 c = textureLod(uAround, vec2(st.x, 1.0 - st.y), log2(max(spread * uAroundScale, 1.0)));
  return c.rgb + (1.0 - c.a) * uSurface;
}
// Frosted glass: the backdrop under a gaussian blur of deviation sigma (design units),
// gathered from 32 taps on a golden-angle spiral out to 2.5 deviations. Each tap reads a
// mip about as wide as the gap between taps, so the frost stays smooth while the backdrop moves.
vec3 frosted(vec2 p, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    float w = exp(-0.5 * r * r / (sigma * sigma));
    sum += backdrop(toUv(p + r * vec2(cos(a), sin(a))), lod) * w;
    total += w;
  }
  return sum / total;
}
// The sharp bend: the backdrop at p pushed by bend, its colours split slightly.
vec3 bent(vec2 p, vec2 bend, float split, float lod) {
  return vec3(
    backdrop(toUv(p + bend * (1.0 + split)), lod).r,
    backdrop(toUv(p + bend), lod).g,
    backdrop(toUv(p + bend * (1.0 - split)), lod).b);
}
float roundRect(vec2 p, vec2 b, float r) {
  vec2 q = abs(p) - b + r;
  return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
}
// The body: a rounded box with a radius of its own in each corner. (The four distances agree
// where the quadrants meet: away from a corner, a rounded box does not depend on its radius.)
float bodyRect(vec2 p, vec4 r) {
  return roundRect(p, uHalf, p.x < 0.0 ? (p.y < 0.0 ? r.x : r.w) : (p.y < 0.0 ? r.y : r.z));
}
float melt(float a, float b, float k) {
  float h = clamp(0.5 + 0.5 * (a - b) / k, 0.0, 1.0);
  return mix(a, b, h) - k * h * (1.0 - h);
}
// The glass shape: a pill body, smoothly unioned with a separating droplet.
float bodyShape(vec2 p) {
  float body = bodyRect(p - vec2(uBodyX, 0.0), uCorners);
  if (uDrop.y > 0.0) {
    float d = length(p - vec2(uDrop.x, 0.0)) - uDrop.y;
    float k = max(uDrop.z, 1e-3);
    float h = clamp(0.5 + 0.5 * (d - body) / k, 0.0, 1.0);
    body = mix(d, body, h) - k * h * (1.0 - h);
  }
  // A row of droplets: each melts into the body and the droplets before it, so they leave as a chain.
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uDropCount) break;
    body = melt(length(p - uDrops[i].xy) - uDrops[i].z, body, max(uDrops[i].w, 1e-3));
  }
  return body;
}
// ...and with the optional second box (uBlobShape.y = its bridge softness, 0 = none).
float blobSoft(vec2 p) {
  float k = uBlobShape.y;
  if (uBlobNeck.y > 0.0) {
    float n = (p.x - uBlobNeck.x) / uBlobNeck.y;
    // A peaked falloff: as the softness drops, the bridge thins into a thread before it breaks.
    k *= exp(0.2 - sqrt(n * n + 0.04));
  }
  // On a small body the bridge belongs to the side that faces the second box: towards the far
  // edge the softness fades out (uBlobFade: how much, and how far in), or it raises a ridge there.
  if (uBlobFade.x > 0.0) {
    float back = smoothstep(-uHalf.y, -uHalf.y + 2.0 * uHalf.y * max(uBlobFade.y, 0.01), p.y * sign(uBlob.y));
    k *= mix(1.0, back, uBlobFade.x);
  }
  return max(k, 1e-3);
}
// The glass's own shape: the body, its droplet and its blob.
float selfShape(vec2 p) {
  float s = bodyShape(p);
  if (uBlobShape.y <= 0.0) return s;
  return melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), s, blobSoft(p));
}
// A glass this one melts into (COHESION): a rounded box.
float nearBox(int i, vec2 p) {
  return roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].x);
}
// The shape: its own, melted into every glass within reach.
float shape(vec2 p) {
  float s = selfShape(p);
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    s = melt(nearBox(i, p), s, max(uNearShape[i].z, 1e-3));
  }
  return s;
}
// What casts the drop shadow: the body alone once a blob has a glass of its own.
float caster(vec2 p) {
  return uBlobShape.y > 0.0 && uBlobLine.z > 0.5 ? bodyShape(p) : shape(p);
}
// The body with corners at least as round as the bend is deep (see uBand in main).
float field(vec2 p) {
  float f = bodyRect(p - vec2(uBodyX, 0.0), uFieldCorners);
  if (uBlobShape.y > 0.0) f = melt(roundRect(p - uBlob.xy, uBlob.zw, uBlobShape.x), f, blobSoft(p));
  for (int i = 0; i < 4; i++) {
    if (float(i) >= uNearCount) break;
    f = melt(roundRect(p - uNear[i].xy, uNear[i].zw, uNearShape[i].y), f, max(uNearShape[i].z, 1e-3));
  }
  return f;
}
// The reference darkens linear colour; on sRGB values the same factor is k^(1/2.2).
float dim(float k) { return pow(clamp(k, 0.0, 1.0), 1.0 / 2.2); }
vec3 dim(vec3 k) { return pow(clamp(k, 0.0, 1.0), vec3(1.0 / 2.2)); }
float height(vec2 p, float bevel) {
  float t = pow(clamp(-shape(p) / bevel, 0.0, 1.0), 1.0 / 1.4);
  return sqrt(1.0 - (1.0 - t) * (1.0 - t));
}
// Radial bend (the SVG card's): towards the centre, strongest at the rim, fading over the
// half size. uRadial is the full bend per axis (design units); uEdgeBand / 0.35 = bendDepth.
float radialRatio(float d) {
  return clamp(1.0 - abs(d) / (min(uHalf.x, uHalf.y) * uEdgeBand / 0.35), 0.0, 1.0);
}
// d = shape(q): the caller has it already.
vec2 radialBend(vec2 q, float d) {
  vec2 c = q - vec2(uBodyX, 0.0);
  float k = pow(radialRatio(d), uBendCurve) * smoothstep(1.5 * uCssPx, -0.5 * uCssPx, d);
  return -c / max(length(c), 1e-4) * k * uRadial;
}
// Frost after the bend: every tap is bent on its own, and taps outside the glass are left
// out (the SVG filter saw nothing beyond the card), so the rim keeps its colour.
vec3 frostedRadial(vec2 q, float dq, float sigma) {
  float lod = max(log2(sigma * 0.8 * uUnit) - 0.5, 0.0);
  vec3 sum = vec3(0.0);
  float total = 0.0;
  for (int i = 0; i < 32; i++) {
    float f = float(i) + 0.5;
    float r = sqrt(f / 32.0) * 2.5 * sigma;
    float a = f * 2.39996323;
    vec2 t = q + r * vec2(cos(a), sin(a));
    // One shape per tap: it masks the tap and bends it.
    float dt = shape(t);
    float w = exp(-0.5 * r * r / (sigma * sigma)) * step(dt, 0.0);
    sum += backdrop(toUv(uCenter + t + radialBend(t, dt)), lod) * w;
    total += w;
  }
  return total > 1e-4 ? sum / total : backdrop(toUv(uCenter + q + radialBend(q, dq)), lod);
}
// How much of the frost this deep in the glass is read from the picture (0 = worked out here).
// Within four of the picture's texels of the rim it is worked out in full: it changes too fast
// there for a smaller picture. The picture fades in over the inner half of that band.
float frostDeep(float d) {
  if (uFrostPass.x < 1.5) return 0.0;
  float band = 4.0 * uFrostPass.y * uDevicePx;
  return 1.0 - smoothstep(-band, -0.5 * band, d);
}
vec3 frostPicture() {
  return texture(uFrostPic, gl_FragCoord.xy * uFrostPass.zw).rgb;
}

void main() {
  // The frost's own pass draws one texel for every uFrostPass.y pixels each way, and a little
  // past the rim, so that a pixel on the rim finds its neighbours in the picture.
  bool pre = uFrostPass.x > 0.5 && uFrostPass.x < 1.5;
  vec2 fc = pre ? gl_FragCoord.xy * uFrostPass.y : gl_FragCoord.xy;
  float frostReach = pre ? 1.0 + 2.0 * uFrostPass.y * uDevicePx : 1.0;
  vec2 px = vec2(fc.x, uSize.y - fc.y);
  vec2 local = px / uUnit - uCenter;
  float dist = shape(local);

  // Melted into other glass (COHESION), both canvases draw one body: each its own side of the line
  // where the two glasses are as near (side: how much nearer the nearest neighbour is here). What
  // the look depends on is shared across the bridge: a neighbour takes r / (1 + Σ r) of it, none
  // deep in this glass, half on that line, all of it deep in its own glass. Both canvases work out
  // the same values on the line, so it does not show. Without neighbours, each is this glass's own.
  float side = -1.0;
  float share = 1.0;
  float mine = dist;
  float nearTotal = 1.0;
  float nearT[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float nearD[4] = float[4](0.0, 0.0, 0.0, 0.0);
  float scale = 1.0;
  float bevel = uBevel;
  float refract = uRefract;
  float blurShift = uBlurShift;
  float shadowAmount = uShadow;
  float shadowSoft = uShadowSoft;
  float shadowOffset = uShadowOffset;
  float ny = local.y / uHalf.y;
  float nx = (local.x - uBodyX) / uHalf.x;
  float ly = local.y;
  vec2 lightDir = uLightDir;
  vec3 lineColor = uBorder;
  float lineAlpha = step(1e-4, uBorderWidth) * uBorderAlpha;
  float lineWidth = uBorderWidth;
  vec3 mirrorShape = vec3(uMirror.z, uReach, uSoft);
  float glowNear = 0.0;
  float lightNear = 0.0;
  float ownLight = 1.0;
  if (uNearCount > 0.0) {
    mine = selfShape(local);
    float nearest = 1e9;
    float sumScale = 1.0;
    float sumBevel = uBevel;
    float sumRefract = uRefract;
    vec3 sumShadow = vec3(uShadow, uShadowSoft, uShadowOffset);
    vec3 sumPlace = vec3(ny, nx, ly);
    vec2 sumDir = uLightDir;
    vec3 sumLine = uBorder * lineAlpha;
    float sumAlpha = lineAlpha;
    float sumWidth = uBorderWidth * lineAlpha;
    vec3 sumMirror = mirrorShape;
    float apartAll = 0.0;
    float glowJoined = 0.0;
    float lightJoined = 0.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float d = nearBox(i, local);
      nearD[i] = d;
      nearest = min(nearest, d);
      // How far this point has gone over to the neighbour: 0 to 1 across the bridge's softness.
      float t = clamp(0.5 + (mine - d) / max(uNearShape[i].z, 1e-3), 0.0, 1.0);
      nearT[i] = t;
      float r = t / max(1.0 - t, 1e-4);
      nearTotal += r;
      vec4 n = uNear[i];
      sumScale += r * uNearShade[i].w;
      sumBevel += r * uNearShape[i].w;
      sumRefract += r * uNearLook[i].x;
      sumShadow += r * uNearShade[i].xyz;
      sumPlace += r * vec3((local.y - n.y) / n.w, (local.x - n.x) / n.z, local.y - n.y);
      sumDir += r * vec2(cos(uNearLook[i].w), sin(uNearLook[i].w));
      float a = uNearLine[i].w;
      sumLine += r * a * uNearLine[i].rgb;
      sumAlpha += r * a;
      sumWidth += r * a * uNearLook[i].z;
      sumMirror += r * uNearMirror[i].xyz;
      // The light of a press on either glass: shared like the rest while they are apart, and all of
      // it everywhere once they are joined, so it runs on through the whole body.
      // ...fading as it goes deeper into this glass from the line between them, as a reflection would.
      float join = uNearPair[i].y * exp(-max(d - mine, 0.0) / max(uHalf.y * uNearFade, 0.5));
      float apart = r * (1.0 - join);
      apartAll += apart;
      vec2 gd = (local - uNearGlow[i].xy) / max(uNearGlow[i].z, 1.0);
      float glow = uNearGlow[i].w * exp(-dot(gd, gd));
      float light = uNearLight[i].w * max(1.0 - length(local - uNearLight[i].xy) / max(uNearLight[i].z, 1e-3), 0.0);
      glowNear += apart * glow;
      lightNear += apart * light;
      glowJoined += join * glow;
      lightJoined += join * light;
    }
    side = mine - nearest;
    share = clamp(0.5 - side / (4.0 * uDevicePx), 0.0, 1.0);
    // Lengths built into the look (in design units) follow the shared design unit.
    scale = sumScale / nearTotal;
    bevel = sumBevel / nearTotal;
    refract = sumRefract / nearTotal;
    blurShift = uBlurShift + log2(max(scale, 1e-3));
    shadowAmount = sumShadow.x / nearTotal;
    shadowSoft = sumShadow.y / nearTotal;
    shadowOffset = sumShadow.z / nearTotal;
    ny = sumPlace.x / nearTotal;
    nx = sumPlace.y / nearTotal;
    ly = sumPlace.z / nearTotal;
    if (dot(sumDir, sumDir) > 1e-6) lightDir = normalize(sumDir);
    lineAlpha = sumAlpha / nearTotal;
    if (sumAlpha > 1e-4) {
      lineColor = sumLine / sumAlpha;
      lineWidth = sumWidth / sumAlpha;
    }
    mirrorShape = sumMirror / nearTotal;
    glowNear = glowNear / nearTotal + glowJoined;
    lightNear = lightNear / nearTotal + lightJoined;
    ownLight = 1.0 - apartAll / nearTotal;
  }

  // Drop shadow: tight + ambient, kept near the glass, faded before the canvas edge.
  float vFade = smoothstep(-0.1, 0.9, ny) * 0.92 + 0.08;
  // (uShadowFlush: the shadow is whole from the edge on, with no lighter band between it and the glass.)
  float outside = mix(smoothstep(-4.0 * scale, 14.0 * scale, dist), 1.0, uShadowFlush);
  float near = 1.0 - smoothstep(-6.0 * scale, shadowSoft, caster(local - vec2(0.0, shadowOffset)));
  float far = 1.0 - smoothstep(-10.0 * scale, shadowSoft * 1.5, caster(local - vec2(0.0, shadowOffset * 1.6)));
  float border = min(min(px.x, px.y), min(uSize.x - px.x, uSize.y - px.y));
  float sh = clamp((near + far) * shadowAmount * vFade * outside, 0.0, 0.85) * smoothstep(0.0, 14.0, border);
  vec4 outsideCol = vec4(0.0, 0.0, 0.0, 1.0 - dim(1.0 - sh));

  // Glow (see below): its strength here. It stays inside the glass unless a halo is asked for
  // (uGlowHalo: 1 = around the body, 2 = around the blob; and how much).
  float glowAt = 0.0;
  if (uGlow.w > 0.0) {
    vec2 gd = (local - uGlow.xy) / max(uGlow.z, 1.0);
    glowAt = uGlow.w * exp(-dot(gd, gd));
    if (uGlowHalo.x > 0.5) {
      // Past that edge it brightens the page the same way: the page's own colour at its
      // brightest, laid over just thick enough to lift the surface colour to L^(1 / (1 + halo)).
      float edgeDist = uGlowHalo.x > 1.5 ? roundRect(local - uBlob.xy, uBlob.zw, uBlobShape.x) : bodyRect(local - vec2(uBodyX, 0.0), uCorners);
      float halo = glowAt * uGlowHalo.y * exp(-max(edgeDist, 0.0) / 28.0) * smoothstep(0.0, 14.0, border);
      float pageL = max(dot(uSurface, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
      float pageMax = max(max(uSurface.r, uSurface.g), uSurface.b);
      float cover = clamp((pow(pageL, 1.0 / (1.0 + halo)) / pageL - 1.0) * pageMax / max(1.0 - pageMax, 1e-3), 0.0, 1.0);
      outsideCol = vec4(uSurface / max(pageMax, 1e-3) * cover, cover + outsideCol.a * (1.0 - cover));
    }
  }

  // Outside the glass the shadow (and the halo) is the whole pixel: about half of every canvas
  // stops here, before the bevel, the bend and the light are worked out.
  float aa = max(fwidth(dist), 1e-4);
  float mask = 1.0 - smoothstep(-aa, aa, dist);
  // Past the line, the neighbour's own canvas draws the body: here only this glass's share of the
  // shadow the two cast together. Along the line the two canvases cross-fade over a few px: the
  // one beneath draws its glass a little past the line, and the one above fades in over it, so
  // what little the two pictures differ by (each blurs its own picture of the page) does not show
  // as a line. cover: how much of the glass this canvas draws here.
  float cover = 1.0;
  if (uNearCount > 0.0) {
    outsideCol *= share;
    float fade = 4.0 * uCssPx;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      float s = mine - nearD[i];
      if (uNearPair[i].x > 0.5) cover *= step(s, fade + 2.0 * uDevicePx);
      else cover *= smoothstep(fade, -fade, s);
    }
    if (cover <= 0.0 && !pre) {
      outColor = outsideCol * (1.0 - mask);
      return;
    }
  }
  if (mask <= 0.0 && !pre) {
    outColor = outsideCol;
    return;
  }

  // The lighting belongs to the body. A melted blob takes none of it (no reflection, inner
  // shading, rim light or caustic): its face stays flat, and the light fades out where it begins.
  float lit = 1.0;
  if (uBlobShape.y > 0.0) lit = 1.0 - smoothstep(-2.0, 8.0, bodyRect(local - vec2(uBodyX, 0.0), uCorners));
  // A blob with a glass of its own: its tint, frost and bend take over where the light leaves.
  float own = (1.0 - lit) * uBlobLine.z;
  float frostCover = mix(uFrost, uBlobMat.x, own);
  float frostBlur = mix(uFrostBlur, uBlobMat.y, own);
  float bendCurve = mix(uBendCurve, uBlobMat.z, own);
  float edgeBand = mix(uEdgeBand, uBlobMat.w, own);

  // Surface normal from the bevel height field.
  float e = 1.25 * scale;
  float h = height(local, bevel);
  vec2 grad = vec2(height(local + vec2(e, 0.0), bevel) - h, height(local + vec2(0.0, e), bevel) - h) / e;
  vec3 normal = normalize(vec3(-grad * 42.0 * scale, 1.0));
  float depth = clamp(1.0 - h, 0.0, 1.0);
  float edge = 1.0 - smoothstep(0.0, bevel * edgeBand, -dist);
  vec2 dir = normalize(vec2(shape(local + vec2(e, 0.0)) - dist, shape(local + vec2(0.0, e)) - dist) + 1e-6);

  vec3 glass;
  if (uTextured > 0.5 && uBezel.x > 0.0) {
    // Bezel bend (Glisse's optics, MIT). uBezel: the bevel's width, the pull at the very edge
    // (design units), the zoom, and how far apart the colours are read along the pull.
    // The way in from the rim turns smoothly round each corner: that of a shape whose corners
    // are at least as round as the bevel is wide (the field; see uFieldRadius).
    float fd = field(local);
    vec2 way = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
    float x = clamp(-dist / uBezel.x, 0.0, 1.0);
    float pull = uBezel.y * (1.0 - sqrt((2.0 - x) * x));
    vec2 middle = uCenter + vec2(uBodyX, 0.0);
    vec2 base = middle + (local - vec2(uBodyX, 0.0)) / uBezel.z - way * pull;
    vec2 spread = way * pull * uBezel.w;
    // (Read apart by under a fifth of a device px, the colours are one reading.)
    bool split = dot(spread, spread) * uUnit * uUnit >= 0.04;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted: each colour gathers its own patch, where the weight of its readings lies.
      // (Deep in large glass it is read from the frost's own picture, as on every other bend.)
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) {
        vec3 here = split
          ? vec3(frosted(base + spread * 0.7778, frostBlur).r, frosted(base, frostBlur).g, frosted(base - spread * 0.7778, frostBlur).b)
          : frosted(base, frostBlur);
        frost = mix(here, frost, deep);
      }
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = frost;
    } else if (split) {
      // Seven readings along the bend: red weighted to the far end, blue to the near, green
      // between, each as soft as the readings are apart, so the colours run into each other.
      float wide = max(log2(max(length(spread) * uUnit / 3.0, 1.0)), 0.0);
      vec3 a = backdrop(toUv(base + spread), wide);
      vec3 b = backdrop(toUv(base + spread * 0.6667), wide);
      vec3 c = backdrop(toUv(base + spread * 0.3333), wide);
      vec3 d = backdrop(toUv(base), wide);
      vec3 f = backdrop(toUv(base - spread * 0.3333), wide);
      vec3 g = backdrop(toUv(base - spread * 0.6667), wide);
      vec3 k = backdrop(toUv(base - spread), wide);
      glass = vec3(
        (a.r + b.r * 0.6667 + c.r * 0.3333) * 0.5,
        (b.g * 0.3333 + c.g * 0.6667 + d.g + f.g * 0.6667 + g.g * 0.3333) / 3.0,
        (f.b * 0.3333 + g.b * 0.6667 + k.b) * 0.5);
    } else {
      glass = backdrop(toUv(base), 0.0);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5 && (uRadial.x > 0.0 || uRadial.y > 0.0)) {
    // Radial bend, then frost: the old SVG card's rim.
    float ratio = radialRatio(dist);
    float sharpLod = max(uBlurShift, 0.0);
    if (uFrostBlur > 0.0 && dist < frostReach) {
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frostedRadial(local, dist, uFrostBlur * mix(1.0, uFrostEdge, pow(ratio, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod), frost, uFrostMix) : frost;
    } else {
      glass = bent(uCenter + local, radialBend(local, dist), uDisp * 0.35, sharpLod);
    }
    if (uSaturation != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, uSaturation), 0.0);
  } else if (uTextured > 0.5) {
    // Refraction: magnify the middle, bend inwards at the rim, split colours slightly.
    // A lens with square corners (uBand > 0) bends deeper than its corner radius. The
    // bend then follows a shape whose corners are at least that round: on the real
    // shape its direction would break along the diagonals. Mask and light keep the real shape.
    float bendEdge = edge;
    vec2 bendDir = dir;
    if (uBand > 0.0) {
      float fd = field(local);
      bendDir = normalize(vec2(field(local + vec2(e, 0.0)) - fd, field(local + vec2(0.0, e)) - fd) + 1e-6);
      bendEdge = 1.0 - smoothstep(0.0, uBand, -fd);
    }
    vec2 magnified = local / (uMag * h + 1.0);
    vec2 bend = -bendDir * refract * pow(bendEdge, bendCurve);
    float split = uDisp * 0.35 * (1.0 - own);
    float lod = max(mix(uBlurCenter, uBlurEdge, pow(bendEdge, 1.3)) + blurShift, 0.0);
    vec2 at = uCenter + magnified;
    if (frostBlur > 0.0 && dist < frostReach) {
      // Frosted (inside the glass only: outside, nothing of it shows). The frost hides the
      // colour split, so one bent point is enough; uFrostMix lets the sharp bend show through.
      float deep = frostDeep(dist);
      vec3 frost = deep > 0.0 ? frostPicture() : vec3(0.0);
      if (deep < 1.0) frost = mix(frosted(at + bend, frostBlur * mix(1.0, uFrostEdge, pow(bendEdge, 1.3))), frost, deep);
      if (pre) {
        outColor = vec4(frost, 1.0);
        return;
      }
      glass = uFrostMix < 1.0 ? mix(bent(at, bend, split, lod), frost, uFrostMix) : frost;
    } else {
      glass = bent(at, bend, split, lod);
    }
    // Vibrancy: what shows through, more (or less) saturated; a blob's own glass has its own.
    float vivid = mix(uSaturation, uBlobLook.w, own);
    if (vivid != 1.0) glass = max(mix(vec3(dot(glass, vec3(0.2126, 0.7152, 0.0722))), glass, vivid), 0.0);
  } else {
    // Tinted glass: its own colour in the middle, thinning towards the rim.
    glass = mix(uSurface, uColor, 1.0 - edge * uEdgeClear);
  }

  // (The frost's own pass ends here: where there is no frost, its picture is empty.)
  if (pre) {
    outColor = vec4(0.0);
    return;
  }

  // Top reflection.
  float top = ((1.0 - smoothstep(-0.05, 0.75, ny)) * (1.0 - nx * 0.12) * uTopRefl * 0.6 + uTopBase) * lit;
  vec3 topDim = dim(1.0 - vec3(1.0, 1.0, 0.72) * top);
  glass *= topDim;
  vec3 seenThrough = glass;

  // Frosted resting state: a still lens is the flat highlight colour.
  glass = mix(glass, mix(uColor, uBlobLook.rgb, own), frostCover * step(0.5, uTextured));
  // Melted into a neighbour (COHESION), the glass turns into that one's tint or colour across the
  // bridge. Clear glass beside tinted turns all the way by the line, for the tinted side cannot
  // draw what lies behind: that one keeps its own look, and the clear side meets it there.
  float mirrorShare = 1.0;
  if (uNearCount > 0.0) {
    vec3 sumLook = glass;
    float sumW = 1.0;
    float sumMirrors = 1.0;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      bool clearNear = uNearLook[i].y > 0.5;
      float t = clearNear == (uTextured > 0.5) ? nearT[i] : (clearNear ? 0.0 : min(1.0, 2.0 * nearT[i]));
      float w = t / max(1.0 - t, 1e-4);
      vec3 look = clearNear ? mix(seenThrough, uNearTint[i].rgb, uNearTint[i].a) : mix(uSurface, uNearTint[i].rgb, 1.0 - edge * uEdgeClear) * topDim;
      sumLook += w * look;
      sumW += w;
      sumMirrors += w * uNearMirror[i].w;
    }
    glass = sumLook / sumW;
    // What it mirrors is shared the same way: towards tinted glass, which mirrors nothing, it fades
    // out. Each canvas mirrors its own picture of the surroundings, so the mirror fades out across
    // the bridge too, to nothing on the line: the middle of one body mirrors nothing anyway.
    mirrorShare = sumMirrors / sumW;
    for (int i = 0; i < 4; i++) {
      if (float(i) >= uNearCount) break;
      mirrorShare *= 1.0 - 4.0 * nearT[i] * (1.0 - nearT[i]);
    }
  }

  // Inner shading: just inside the rim, a wide band on the left, a deep ring.
  float up = clamp(-dir.y, 0.0, 1.0);
  float right = clamp(dir.x, 0.0, 1.0);
  float left = clamp(-dir.x, 0.0, 1.0);
  float down = clamp(dir.y, 0.0, 1.0);
  float inner = uInner * lit;
  float innerBand = smoothstep(bevel * -0.19, bevel * -0.024, dist);
  glass *= dim(1.0 - innerBand * (up + left * 0.6 + right * 0.3 + down * 0.15) * inner * 2.2);
  float deepBand = smoothstep(bevel * -0.73, bevel * -0.13, dist);
  glass *= dim(1.0 - deepBand * left * inner * 2.0);
  float hx = (dist + bevel * 0.45) / (bevel * 0.26);
  float ring = exp(-hx * hx);
  glass *= dim(1.0 - ring * (right * 0.9 + up * 0.5 + left * 0.4 + down * 0.3) * inner * 1.5);

  // Rim light + fresnel; leans a little towards the cursor when there is one.
  float fresnel = pow(clamp(1.0 - normal.z, 0.0, 1.0), 6.0);
  float rimW = max(uDevicePx * 1.1, scale) * uRimWidth;
  float rimLine = 1.0 - smoothstep(0.0, rimW * 1.6, abs(dist + rimW * 1.8));
  float fall = exp(-(ly / (30.0 * scale)) * (ly / (30.0 * scale)));
  float studio = right * right * fall * 0.9 + down * down * 0.2 + left * left * 0.55;
  float lightCos = dot(dir, lightDir);
  float facing = clamp(lightCos, 0.0, 1.0);
  float away = clamp(-lightCos, 0.0, 1.0);
  float aimed = facing * facing * 0.9 + away * away * 0.55;
  float lean = uLightMix * 0.4;
  float rimDir = mix(studio, aimed, lean);
  float front = mix(right, facing, lean);
  float back = mix(left, away, lean);
  // What this point of the glass mirrors. The bevel is a curved mirror: its very edge looks far
  // out, the way the rim faces there, and the look shortens with depth, down to nothing at the
  // band's inner end (uMirror.z). So a neighbour's picture is squeezed into the rim, deepest
  // where it is nearest and thinner as the rim turns away from it: a crescent on a round glass,
  // on a pill a band that tapers round the ends. Each point gathers a soft patch of the
  // surroundings (uSoft wide) at three places along its look, so the picture has no hard edge.
  // What the glass lies on is gathered the same way on the rim's inner side, as far in as the
  // look goes out (no further than the glass's shorter half): the mirror shows what differs from
  // that, so a picture the glass lies on is not taken for a neighbour. It counts once it differs
  // from the page's surface by more than a neighbour's colour can reach in through those soft
  // patches (uUnder: from where, and where in full): on a plain page it is the surface itself.
  float into = clamp(-dist / mirrorShape.x, 0.0, 1.0);
  float look = mirrorShape.y * (1.0 - into);
  vec2 rimAt = uCenter + local - dir * dist;
  vec2 across = vec2(-dir.y, dir.x) * mirrorShape.z * 0.7;
  bool mirrors = uMirror.x + uMirror.y > 0.0 && into < 1.0;
  float inside = min(uHalf.x, uHalf.y);
  vec3 seen = vec3(0.0);
  vec3 under = mirrors ? vec3(0.0) : uSurface;
  for (int i = 0; i < 3; i++) {
    float ahead = look * (0.4 + 0.3 * float(i));
    vec2 at = rimAt + dir * ahead;
    seen += (around(at, mirrorShape.z) * 0.4 + around(at + across, mirrorShape.z) * 0.3 + around(at - across, mirrorShape.z) * 0.3) * uSeen[i];
    if (mirrors) {
      vec2 below = rimAt - dir * min(ahead, inside);
      under += (around(below, mirrorShape.z) * 0.4 + around(below + across, mirrorShape.z) * 0.3 + around(below - across, mirrorShape.z) * 0.3) * uSeen[i];
    }
  }
  vec3 lies = abs(under - uSurface);
  under = mix(uSurface, under, smoothstep(uUnder.x, uUnder.y, max(max(lies.r, lies.g), lies.b)));
  // The light is white where it lands; the far side and the bottom are lit by what bounces back
  // from the surroundings, and take their colour (white from anything dark or grey).
  float seenMax = max(max(seen.r, seen.g), seen.b);
  vec3 bounce = mix(vec3(1.0), seen / max(seenMax, 1e-3), smoothstep(0.08, 0.5, seenMax) * uBounce.y);
  vec3 rimCol = mix(vec3(1.0), bounce, down * 0.6);
  rimCol = mix(rimCol, bounce * uBounce.x, back * 0.85);
  glass += rimCol * (rimLine * rimDir * uRim + fresnel * front * uFresnel * step(0.001, uRim)) * lit;

  // Reflection: the rim mirrors what differs from what the glass lies on (the page's surface, or
  // the picture under it). A neighbour of another colour shows on the rim that faces it; a darker
  // one dims it a little. What lies under the glass itself shows through it and is mirrored
  // nowhere: the tint covers the glass to its edge.
  // (uMirror: on the line, in the band inside it, that band's depth, the dimming. uSeen.w: the gain.)
  // much: how far what is seen differs from what is under; hue: that difference at full strength.
  vec3 differs = (seen - under) * uSeen.w;
  float much = max(max(abs(differs.r), abs(differs.g)), abs(differs.b));
  vec3 hue = differs / max(much, 1e-4);
  much = min(much, 1.0);
  // On the rim it is the rim light's own line, no thicker; the band begins inside that line.
  float band = pow(1.0 - into, uFall) * uMirror.y * smoothstep(0.0, rimW * 1.8, -dist);
  float mirror = min(lit * max(rimLine * uMirror.x, band), 1.0) * much * mirrorShare;
  // What it lacks of the colour under the glass is taken out of the glass; then the glass is
  // lifted towards the neighbour's colour: dark glass mirrors it on any page.
  glass *= 1.0 - max(-hue, 0.0) * mirror * uMirror.w;
  glass += max(clamp(under + hue, 0.0, 1.0) - glass, 0.0) * mirror;

  // Glow: light let in at one point, fading smoothly with distance. It brightens whatever glass
  // is near, evenly from the middle to the rim, a melted blob included (the halo is above),
  // unless the light is kept to the body (uGlowBlob: how much of it the blob takes).
  // Melted, the light of a press on a neighbour runs on into this side of the bridge.
  float glassL = max(dot(glass, vec3(0.2126, 0.7152, 0.0722)), 1e-4);
  float glowHere = glowAt * mix(uGlowBlob, 1.0, lit);
  if (uNearCount > 0.0) glowHere = glowHere * ownLight + glowNear;
  glass *= pow(glassL, 1.0 / (1.0 + glowHere)) / glassL;

  // Pointer light (LIGHT): white laid over the glass, strongest where the press landed and falling
  // off evenly to nothing at its radius. (uLight: its centre, its radius, how white.)
  float white = uLight.w > 0.0 ? uLight.w * max(1.0 - length(local - uLight.xy) / max(uLight.z, 1e-3), 0.0) : 0.0;
  if (uNearCount > 0.0) white = white * ownLight + lightNear;
  if (white > 0.0) glass = mix(glass, vec3(1.0), min(white, 1.0));

  // Caustic: warm light gathering inside the bottom edge.
  glass += vec3(1.0, 0.92, 0.86) * smoothstep(0.72, 0.98, depth) * down * uCaustic * lit;

  // Bordered body (outline buttons): a flat line just inside the edge.
  glass = mix(glass, lineColor, smoothstep(-lineWidth - aa, -lineWidth + aa, dist) * lineAlpha);
  // An outline on the very edge, over that line: what is left of the line shows just inside it.
  if (uOutlineWidth > 0.0) glass = mix(glass, uOutline.rgb, smoothstep(-uOutlineWidth - aa, -uOutlineWidth + aa, dist) * uOutline.a);
  // The light on a bezel's rim (Glisse's, as iOS draws it): a line brightest at the very edge
  // and gone 1.22px in, slightly bowed. A light from the upper left lights the left side and the
  // top, its echo the right side and the bottom; it fades out over the corners between and is a
  // little wider on the two it faces.
  if (uBezelShine > 0.0) {
    float toLight = abs(dir.x + dir.y);
    float along = max(-dist, 0.0) / (1.22 * uCssPx * sqrt(max(1.0, toLight)));
    if (along < 1.0) glass = mix(glass, vec3(1.0), uBezelShine * pow(min(1.0, toLight), 1.5) * (1.0 - pow(along, 1.5)));
  }
  // ...and the line of a blob with its own glass, in its own shade.
  glass = mix(glass, vec3(uBlobLine.w), smoothstep(-uBlobLine.x - aa, -uBlobLine.x + aa, dist) * uBlobLine.y * own);
  vec4 col = mix(outsideCol, vec4(clamp(glass, 0.0, 1.0), 1.0), mask * cover);
  // Front layer (selected labels) sits on the frosted pill and fades as the lens clears.
  vec4 fg = texture(uFront, gl_FragCoord.xy / uSize) * mask * cover * uFrost * step(0.5, uTextured);
  outColor = fg + col * (1.0 - fg.a);
}
`;function ue(){let e=document.createElement(`canvas`),t=e.getContext(`webgl2`,{alpha:!0,premultipliedAlpha:!0,antialias:!1});if(!t)return null;let s=(e,n)=>{let r=t.createShader(e);return r?(t.shaderSource(r,n),t.compileShader(r),r):null},c=s(t.VERTEX_SHADER,ce),u=s(t.FRAGMENT_SHADER,le),m=t.createProgram();if(!c||!u||!m)return null;if(t.attachShader(m,c),t.attachShader(m,u),t.linkProgram(m),!t.getProgramParameter(m,t.LINK_STATUS)){for(let e of[c,u])t.getShaderParameter(e,t.COMPILE_STATUS)||console.warn(`[liquid-glass] shader failed to compile`,t.getShaderInfoLog(e));return null}t.useProgram(m),t.bindBuffer(t.ARRAY_BUFFER,t.createBuffer()),t.bufferData(t.ARRAY_BUFFER,new Float32Array([-1,-1,3,-1,-1,3]),t.STATIC_DRAW);let g=t.getAttribLocation(m,`a`);t.enableVertexAttribArray(g),t.vertexAttribPointer(g,2,t.FLOAT,!1,0,0);let _=()=>{let e=document.createElement(`canvas`);return{canvas:e,ctx:e.getContext(`2d`)}},v=e=>{t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_S,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_WRAP_T,t.CLAMP_TO_EDGE),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MAG_FILTER,t.LINEAR),t.texParameteri(t.TEXTURE_2D,t.TEXTURE_MIN_FILTER,e?t.LINEAR_MIPMAP_LINEAR:t.LINEAR)},y=e=>{let n=t.createTexture();return t.bindTexture(t.TEXTURE_2D,n),t.texImage2D(t.TEXTURE_2D,0,t.RGBA,1,1,0,t.RGBA,t.UNSIGNED_BYTE,new Uint8Array(4)),v(e),e&&t.generateMipmap(t.TEXTURE_2D),n},b=_(),ee=(e,n,r,i)=>{let a=n.width,o=n.height;if(!e.tex||e.w!==a||e.h!==o?(e.tex&&t.deleteTexture(e.tex),e.tex=t.createTexture(),t.bindTexture(t.TEXTURE_2D,e.tex),v(r),t.texStorage2D(t.TEXTURE_2D,r?Math.floor(Math.log2(Math.max(a,o)))+1:1,t.RGBA8,a,o),e.w=a,e.h=o,i=null):t.bindTexture(t.TEXTURE_2D,e.tex),i&&b.ctx){let e=Math.min(a,Math.max(b.canvas.width,i.w)),r=Math.min(o,Math.max(b.canvas.height,i.h));(b.canvas.width!==e||b.canvas.height!==r)&&(b.canvas.width=e,b.canvas.height=r),i={x:Math.min(i.x,a-e),y:Math.min(i.y,o-r),w:e,h:r};let s=b.ctx;s.globalCompositeOperation=`copy`,s.imageSmoothingEnabled=!1,s.drawImage(n,i.x,i.y,i.w,i.h,0,0,i.w,i.h),t.texSubImage2D(t.TEXTURE_2D,0,i.x,o-i.y-i.h,t.RGBA,t.UNSIGNED_BYTE,b.canvas)}else i=null,t.texSubImage2D(t.TEXTURE_2D,0,0,0,t.RGBA,t.UNSIGNED_BYTE,n);return r&&t.generateMipmap(t.TEXTURE_2D),i??null},x=_(),te=_();if(!x.ctx||!te.ctx)return null;let S=new Map,re=0,C=(e,t)=>{let n=_();return n.canvas.width=e,n.canvas.height=t,n},ie=(e,t,n,r)=>{let i=`${e}x${t}|${n}x${r}`,a=S.get(i);if(!a){if(S.size>=12){let e=``,t=1/0;for(let[n,r]of S)r.used<t&&([e,t]=[n,r.used]);let n=S.get(e);for(let e of n?[n.back,n.front]:[])e&&(e.canvas.width=e.canvas.height=0);S.delete(e)}S.set(i,a={back:C(e,t),front:null,used:0})}return n&&!a.front&&(a.front=C(n,r)),a.used=++re,a},D={most:2},ae=(e,t)=>{let n=e.refraction;if(!n||e.blob?.material||T(n.blurMix??1)<1)return 0;let r=Math.max(0,n.blur??0)*Math.min(1,Math.max(.05,e.tune?.frostEdge??1))*t;return r>0?T(Math.floor(Math.log2(r*.8)-.5),0,D.most):0},oe=new Map,O=_();if(!O.ctx)return null;let ue=[],A=new Map,j=.5,de=!1,fe=!1,pe={back:y(!0),front:y(!1)};t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,pe.front),t.activeTexture(t.TEXTURE0),t.pixelStorei(t.UNPACK_FLIP_Y_WEBGL,!0),t.pixelStorei(t.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!0),t.uniform1i(t.getUniformLocation(m,`uBack`),0),t.uniform1i(t.getUniformLocation(m,`uFront`),1),t.uniform1i(t.getUniformLocation(m,`uAround`),2);let me={area:15e4,sigma:5,texel:2.5,most:3};t.uniform1i(t.getUniformLocation(m,`uFrostPic`),3);let he=t.getUniformLocation(m,`uFrostPass`),ge=0,M={tex:null,fbo:null,w:0,h:0,broken:!1},_e=(e,n)=>{if(M.broken)return!1;if(M.tex&&M.w>=e&&M.h>=n)return!0;let r=Math.max(M.w,e),i=Math.max(M.h,n);return M.tex&&t.deleteTexture(M.tex),M.tex=t.createTexture(),t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,M.tex),v(!1),t.texStorage2D(t.TEXTURE_2D,1,t.RGBA8,r,i),M.fbo??=t.createFramebuffer(),t.bindFramebuffer(t.FRAMEBUFFER,M.fbo),t.framebufferTexture2D(t.FRAMEBUFFER,t.COLOR_ATTACHMENT0,t.TEXTURE_2D,M.tex,0),M.broken=t.checkFramebufferStatus(t.FRAMEBUFFER)!==t.FRAMEBUFFER_COMPLETE,t.bindFramebuffer(t.FRAMEBUFFER,null),M.w=r,M.h=i,!M.broken},ve=new Map,ye=e=>(ve.has(e)||ve.set(e,t.getUniformLocation(m,e)),ve.get(e)??null),N=[],be=[],xe=[],P=(e,t,n,r,i)=>{be.push(e),xe.push(n===void 0?1:r===void 0?2:i===void 0?3:4),N.push(t,n??0,r??0,i??0)},Se=new Map,Ce=()=>{for(let e=0;e<be.length;e++){let n=e*4,r=N[n],i=N[n+1],a=N[n+2],o=N[n+3],s=Se.get(be[e]);if(s&&s[0]===r&&s[1]===i&&s[2]===a&&s[3]===o)continue;s?[s[0],s[1],s[2],s[3]]=[r,i,a,o]:Se.set(be[e],s=[r,i,a,o]);let c=ye(be[e]);xe[e]===1?t.uniform1f(c,r):xe[e]===2?t.uniform2f(c,r,i):xe[e]===3?t.uniform3f(c,r,i,a):t.uniform4f(c,r,i,a,o)}},we=new WeakMap,F=new Set,Te=window.matchMedia(`(prefers-reduced-motion: reduce)`),I=!1,L=document.createElement(`canvas`);L.width=L.height=1;let R=L.getContext(`2d`,{willReadFrequently:!0}),z=/^(?:#[0-9a-f]{3,8}|(?:rgba?|hsla?|hwb|lab|lch|oklab|oklch|color)\([^()]*\)|black|white|transparent)$/i,Ee=new Map,De=e=>{if(!R)return[1,1,1,1];let t=z.test(e)&&!/currentcolor/i.test(e),n=t?Ee.get(e):void 0;if(n)return[n[0],n[1],n[2],n[3]];let r=document.createElement(`span`);r.style.color=e,document.body.appendChild(r);let i=getComputedStyle(r).color;r.remove(),R.clearRect(0,0,1,1),R.fillStyle=i,R.fillRect(0,0,1,1);let[a,o,s,c]=R.getImageData(0,0,1,1).data;return t&&(Ee.size>400&&Ee.clear(),Ee.set(e,[a/255,o/255,s/255,c/255])),[a/255,o/255,s/255,c/255]},B={x:0,y:0,active:!1,moved:!1,mix:0},V={x:0,y:0,over:null,id:-1},H=new Map,Oe=!1,U=e=>e.canvas.parentElement,ke=e=>!!e.blob&&Math.abs(V.x-(e.sx-e.bodyX+e.blob.x))<=e.blob.hx&&Math.abs(V.y-(e.sy+e.blob.y))<=e.blob.hy,Ae=(e,t)=>{if((Math.abs(V.x-t.sx)>t.hx||Math.abs(V.y-t.sy)>t.hy)&&!ke(t))return!1;if(t.free)return!0;let n=U(e);return!!n&&V.over instanceof Node&&n.contains(V.over)&&!n.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)},je=e=>{let t=U(e);for(let[n,r]of H){let i=U(n);if(n!==e&&!r.free&&n.visible&&t&&i&&i!==t&&t.contains(i)&&Ae(n,r))return!1}return!0},Me=(e,t,r)=>{let i=H.get(e);if(!i)return!1;let a=i.press||i.key,o=l.on&&a?l.press:0;if(r){let e=i.glow.x!==o;return i.glow.x=o,i.glow.v=0,e}return n(i.glow,o,a?{omega:2*Math.PI/Math.max(l.rise,.01),zeta:T(1-l.riseBounce,.05,1)}:{omega:2*Math.PI/Math.max(l.fade,.01),zeta:1},t)},Ne=`:is([role=option],[role=menuitem],[data-glass-item],[data-glass-pick])`,W=new Map,G=(e,t=!1)=>{if(t)return{...G(e),...o};if(e<=0)return r;if(e>=1)return a;let n={...r};for(let t of Object.keys(n))n[t]=w(r[t],a[t],e);return n},K=(e,t,n,r,i,a=!1,o=!1)=>{let s=U(e);if(!s)return null;let c=W.get(e);c||W.set(e,c={glow:{x:0,v:0},spread:{x:0,v:0},x:0,y:0,hold:0,level:0,small:0,height:0,by:-1,key:!1,choice:!1,halo:!1,brief:!1});let l=s.getBoundingClientRect();c.glow.x<.08&&(c.spread.x=c.spread.v=0),c.x=t===void 0?0:T(t-(l.left+l.width/2),-l.width/2,l.width/2),c.y=n===void 0?0:T(n-(l.top+l.height/2),-l.height/2,l.height/2),c.choice=!!r,c.halo=a,c.brief=o,c.height=(r??i??s).offsetHeight,c.small=r?0:1-E(2,2.4,(i??s).offsetWidth/Math.max(c.height,1));let u=G(c.small,c.brief);return c.level=Math.min(Math.max(c.glow.x,0)+(r?u.select:1),u.stack),c.hold=u.hold,$(),c},q=(e,t,r)=>{let i=W.get(e);if(!i)return!1;if(r){let e=i.glow.x!==0;return i.glow.x=i.glow.v=i.spread.x=i.spread.v=i.hold=0,e}let a=i.by!==-1||i.key||i.hold>0,o=i.hold>0;i.hold=Math.max(0,i.hold-t);let s=G(i.small,i.brief),c=n(i.glow,a?i.level:0,{omega:a?s.riseSpeed:s.fadeSpeed,zeta:1},t),l=n(i.spread,a||i.glow.x>.004?1:0,{omega:s.spreadSpeed,zeta:1},t);return o||c||l&&i.glow.x>.004},Pe=e=>{let t=W.get(e);if(!t||t.glow.x<=.004)return;let n=G(t.small,t.brief),r=Math.max(.5,e.grow??1),i=T(t.spread.x),a=t.choice?n.selectReach+n.selectSpread*i:n.reach+n.spread*i;return{x:t.x/r,y:t.y/r,r:t.height*a,amount:Math.max(0,t.glow.x)*n.amount,blob:1,halo:t.halo?{around:`body`,amount:n.halo}:void 0}},J=new Map,Y=e=>{let t=J.get(e);return t||J.set(e,t={x:{x:0,v:0},y:{x:0,v:0},by:null,driftX:0,driftY:0,own:null,moved:``,scaled:``}),t},Fe=(e,t)=>{let n=e.getBoundingClientRect();return{x:n.left+n.width/2-t.x.x,y:n.top+n.height/2-t.y.x}},Ie=(e,t)=>{t.by=null,e.held=!1},X=(e,t,r)=>{let i=J.get(e);if(!i&&e.grow===void 0)return!1;let a=U(e);if(!a)return!1;let o=i??Y(e);o.by&&(e.pull!==!0||!d.on)&&Ie(e,o);let s=1,c=1,l=!1;if(r)o.x.x=o.x.v=o.y.x=o.y.v=o.driftX=o.driftY=0;else if(o.by||o.x.x!==0||o.y.x!==0||o.x.v!==0||o.y.v!==0||o.driftX!==0||o.driftY!==0){let e=Math.max(a.offsetWidth,1),r=Math.max(a.offsetHeight,1),i=Math.max(e,r),u=i<=d.smallUntil,f=0,p=0,m=o.by;if(m){let n=Fe(a,o),s=u?m.nowX-m.x-(n.x-m.cx):m.nowX-T(m.nowX,n.x-e/2,n.x+e/2),c=u?m.nowY-m.y-(n.y-m.cy):m.nowY-T(m.nowY,n.y-r/2,n.y+r/2),l=u?d.smallReach+d.smallReachPerPx*i:Math.min(d.reachMax,d.reach+d.reachPerPx*i);f=ne(s,l,d.resistance),p=ne(c,l,d.resistance),t>0&&(o.driftX+=((n.x-m.lastX)/t-o.driftX)*Math.min(1,t*d.driftIn),o.driftY+=((n.y-m.lastY)/t-o.driftY)*Math.min(1,t*d.driftIn)),m.lastX=n.x,m.lastY=n.y}else o.driftX=Math.abs(o.driftX)<1?0:o.driftX*Math.exp(-t*d.driftOut),o.driftY=Math.abs(o.driftY)<1?0:o.driftY*Math.exp(-t*d.driftOut);let h=m?{omega:2*Math.PI/(d.follow+d.followPerPx*m.size),zeta:1}:{omega:2*Math.PI/d.release,zeta:1-d.releaseBounce},g=n(o.x,f,h,t),_=n(o.y,p,h,t),v=u?d.smallStretchMax:d.stretchMax,y=(e,t,n)=>Math.min(v,d.stretch*Math.abs(e.x)/t+d.stretchPerSpeed*Math.abs(e.v)+d.stretchPerDrift*Math.abs(n)),b=y(o.x,e,o.driftX),ee=y(o.y,r,o.driftY);s=(1+b)/Math.sqrt(1+ee),c=(1+ee)/Math.sqrt(1+b),l=!!m||g||_||o.driftX!==0||o.driftY!==0}let u=Math.abs(o.x.x)>.01||Math.abs(o.y.x)>.01,f=`${o.x.x.toFixed(3)}px`,p=`${o.y.x.toFixed(3)}px`,m=u?o.own?`calc(${o.own[0]} + ${f}) calc(${o.own[1]??`0px`} + ${p})`:`${f} ${p}`:``,h=e.grow??1,g=Math.abs(s-1)<1e-4&&Math.abs(c-1)<1e-4,_=g?h===1?``:h.toFixed(4):`${(h*s).toFixed(5)} ${(h*c).toFixed(5)}`;(m!==o.moved||_!==o.scaled)&&(l=!0),m!==o.moved&&(a.style.translate=o.moved=m),_!==o.scaled&&(a.style.scale=o.scaled=_);let v=e.pulled??={x:0,y:0,sx:1,sy:1};return v.x=u?o.x.x:0,v.y=u?o.y.x:0,v.sx=g?1:s,v.sy=g?1:c,l},Le=e=>{let t=B.x-e.screenX,n=B.y-e.screenY,r=Math.hypot(t,n),i=e.cursorLight?B.mix:0;return{aim:i>0&&r>.5?Math.round(360/Math.PI*Math.atan2(n,t))*Math.PI/360:-Math.PI/2,mix:i}},Re=(e,t)=>{let n=l.on&&t.pointerLight!==!1?T(e.glow.x):0;if(n<=0)return null;let r=.2126*t.surface[0]+.7152*t.surface[1]+.0722*t.surface[2],i=e.onBlob&&e.blob?Math.max(e.blob.hx,e.blob.hy):Math.max(t.hx,t.hy),a=T(l.size*2*i,l.sizeMin,Math.max(l.sizeMin,l.sizeMax));return[e.x,e.y,a,n*T(w(l.strengthDark,l.strength,E(.25,.6,r)))]},ze=Array.from({length:4},(e,t)=>[`uNear`,`uNearShape`,`uNearTint`,`uNearLine`,`uNearLook`,`uNearShade`,`uNearMirror`,`uNearGlow`,`uNearLight`].map(e=>`${e}[${t}]`)),Be=Array.from({length:4},(e,t)=>`uNearPair[${t}]`),Ve=ze[0].length*4+2,He=e=>e.refraction?e.strength*Math.max(0,e.tune?.mirror??1)*T((1-e.refraction.frost)/.4):0,Ue=e=>{let t=e.reflection?T(e.reflection.height*i.reach,i.reachMin,Math.max(i.reachMin,i.reachMax)):0;return{deep:Math.max(.01,i.depth)*Math.max(1,Math.min(e.hx,e.hy,t||1/0)),reach:He(e)>0&&e.reflection?t:0,soft:Math.max(0,i.soft)*t}},Z=new Map,Q=new Set,We=!1,Ge=(e,t)=>{let n=U(e);if(!n||!t||t.width<2||t.height<2)return null;let r=t.scale&&t.scale>0?t.scale:1,i=Math.max(0,Math.min(t.radius,t.hx-.5,t.hy-.5)),a=t.refraction?(t.band??0)*t.unit:0;return{v:e,m:t,host:n,g:r,sx:t.screenX,sy:t.screenY,x:t.screenX+t.bodyX*r,y:t.screenY,hx:Math.max(t.hx,.5*t.unit)*r,hy:Math.max(t.hy,.5*t.unit)*r,r:i*r,fr:Math.min(Math.max(i,a),Math.max(0,Math.min(t.hx,t.hy)-.5))*r,rest:120*t.unit*r,du:t.unit*r}},Ke=(e,t,n,r,i)=>{let a=1/e.du,o=t.m,s=o.refraction,c=o.border?Math.max(0,o.borderWidth??1):0,l=o.border??o.color;i.push((t.x-e.sx)*a,(t.y-e.sy)*a,t.hx*a,t.hy*a),i.push(t.r*a,t.fr*a,Math.max(n*a,.001),Math.max(o.bevel,2)*t.du*a),i.push(o.color[0],o.color[1],o.color[2],s?T(s.frost):0),i.push(l[0],l[1],l[2],c>0?T(o.borderAlpha??1):0),i.push((s?.refract??0)*t.du*a,+!!s,c*t.g*a,Le(o).aim),i.push(o.shadow*o.strength,o.shadowSoftness*t.du*a,o.shadowOffset*t.du*a,t.du*a);let u=Ue(o),d=He(e.m);i.push(u.deep*t.g*a,u.reach*t.g*a,u.soft*t.g*a,d>0?He(o)/d:0);let f=o.glow??Pe(t.v);f?i.push((t.sx+f.x*t.g-e.sx)*a,(t.sy+f.y*t.g-e.sy)*a,f.r*t.g*a,Math.max(0,f.amount)):i.push(0,0,1,0);let p=H.get(t.v),m=p?Re(p,o):null;m?i.push((t.sx+m[0]*t.g-e.sx)*a,(t.sy+m[1]*t.g-e.sy)*a,m[2]*t.g*a,m[3]):i.push(0,0,1,0),i.push(e.host.compareDocumentPosition(t.host)&Node.DOCUMENT_POSITION_FOLLOWING?1:0,r)},qe=e=>{let t=[],n=new Set;for(let r of F){if(r.button!==!0||!r.visible)continue;n.add(r);let i=e.get(r);i===void 0&&e.set(r,i=r.lens(!1));let a=Ge(r,i);a&&t.push(a)}Q=n;let r=new Set,i=new Set,a=new Set;for(let e of t){let n=[];for(let r of t){if(r===e||e.host.contains(r.host)||r.host.contains(e.host))continue;let t=p(Math.min(e.rest,r.rest));if(t<=0)continue;let i=Math.max(Math.abs(r.x-e.x)-e.hx-r.hx,Math.abs(r.y-e.y)-e.hy-r.hy),a=t*(1-E(.5,1,i/t));a>.05&&n.push({b:r,gap:i,k:a,join:(1-E(t/4,t/2,i))*T(f.light)})}n.sort((e,t)=>e.gap-t.gap);let o=[],s=[];for(let{b:t,k:r,join:i}of n.slice(0,4))Ke(e,t,r,i,o),s.push(t.host);let c=Z.get(e.v);((c?.length??0)!==o.length||o.some((e,t)=>e!==c[t]))&&r.add(e.v),o.length?(Z.set(e.v,o),a.add(e.v)):Z.delete(e.v);let l=e.v.near??[];(l.length!==s.length||s.some(e=>!l.includes(e)))&&(e.v.near=s.length?s:void 0,i.add(e.v))}for(let e of[...Z.keys()])a.has(e)||(Z.delete(e),r.add(e));return{changed:r,regrouped:i}},Je={grain:32,most:.85},Ye=(e,t,n,r,i,a)=>{let o=t.refraction;if(!o?.part||a||(o.blur??0)>0||(o.radial??0)>0||o.bezel&&o.bezel.depth>0||o.magnify<=-1||t.blob||t.droplet&&t.droplet.r>0||t.droplets?.length||e.button===!0&&f.on&&Z.get(e)?.length)return null;let s=t.unit,c=o.magnify>=0?1:1/(1+o.magnify),l=Math.max(t.hx,s/2)+2,u=Math.max(t.hy,s/2)+2,d=Math.abs(o.refract)*(1+.35*Math.abs(o.dispersion))*s,p=Math.max(o.blurCenter,o.blurEdge)+Math.log2(Math.max(s*n/2.27,.001)),m=2**(Math.ceil(Math.max(p,0))+2)+4,h=(e,t,r)=>{let i=Math.max(0,Math.floor(T(e*n,0,r)-m)),a=Math.min(r,Math.ceil(T(t*n,0,r)+m)),o=Math.min(r,Math.ceil((a-i)/Je.grain)*Je.grain);return[Math.max(0,Math.min(i,r-o)),o]},[g,_]=h(t.cx+Math.min(0,c*(t.bodyX-l))-d,t.cx+Math.max(0,c*(t.bodyX+l))+d,r),[v,y]=h(t.cy-c*u-d,t.cy+c*u+d,i);return _*y<Je.most*r*i?{x:g,y:v,w:_,h:y}:null},Xe=(e,t)=>!e||!!t&&e.x<=t.x&&e.y<=t.y&&e.x+e.w>=t.x+t.w&&e.y+e.h>=t.y+t.h,Ze={pad:3,most:.85},Qe=(e,t,n,r,i,a)=>{if(i||a||e.blob||e.droplet&&e.droplet.r>0||e.droplets?.length)return null;let o=e.unit,s=Math.max(e.hx/o,.5),c=Math.max(e.hy/o,.5),l=s,u=c,d=c;if(e.shadow*e.strength>0){let t=e.shadowSoftness,n=e.shadowOffset;if(!(t>0)||!Number.isFinite(n))return null;l=s+1.5*t,u=c+Math.max(0,t-n,1.5*t-1.6*n),d=c+Math.max(0,t+n,1.5*t+1.6*n)}let f=o*t,p=(e.cx+e.bodyX)/o,m=e.cy/o,h=Math.max(0,Math.floor((p-l)*f)-Ze.pad),g=Math.min(n,Math.ceil((p+l)*f)+Ze.pad),_=Math.max(0,Math.floor((m-u)*f)-Ze.pad),v=Math.min(r,Math.ceil((m+d)*f)+Ze.pad);return g>h&&v>_&&(g-h)*(v-_)<Ze.most*n*r?{x:h,y:_,w:g-h,h:v-_}:null},$e=(n,r,a,o)=>{let s=o===void 0?n.lens(r):o,c=we.get(n);if(c||we.set(n,c={sent:[],box:``}),!s||s.width<2||s.height<2){n.ctx.clearRect(0,0,n.canvas.width,n.canvas.height),c.sent.length=0;return}let u=`${s.left}|${s.top}|${s.width}|${s.height}`;if(u!==c.box){c.box=u;let e=n.canvas.style;e.left=`${s.left}px`,e.top=`${s.top}px`,e.width=`${s.width}px`,e.height=`${s.height}px`}let d=Math.min(window.devicePixelRatio||1,2),p=Math.max(2,Math.round(s.width*d)),m=Math.max(2,Math.round(s.height*d));(n.canvas.width!==p||n.canvas.height!==m)&&(n.canvas.width=p,n.canvas.height=m,c.sent.length=0);let h=s.unit,g=s.refraction,_=!0,v,y,b=!!g&&g.paint.length>1,x=ae(s,d),ne=g?.part?Ye(n,s,d,p,m,x):null;if(g){v=oe.get(n),v||oe.set(n,v={back:{tex:null,w:0,h:0},front:{tex:null,w:0,h:0},w:0,h:0,skip:0,at:0,held:null});let e=performance.now(),t=v.w===p&&v.h===m&&v.skip===x,r=Xe(v.held,ne);if(_=!a&&t&&r&&e-v.at<120,!_){let n=x?Math.max(2,Math.ceil(p/2**x)):p,i=x?Math.max(2,Math.ceil(m/2**x)):m,a=ie(n,i,b?p:0,b?m:0);a.back.ctx.setTransform(1,0,0,1,0,0),a.back.ctx.clearRect(0,0,n,i),x?a.back.ctx.setTransform(n/s.width,0,0,i/s.height,0,0):a.back.ctx.setTransform(d,0,0,d,0,0),b&&a.front&&(a.front.ctx.setTransform(1,0,0,1,0,0),a.front.ctx.clearRect(0,0,p,m),a.front.ctx.setTransform(d,0,0,d,0,0)),_=g.paint(a.back.ctx,(a.front??te).ctx)===!1&&t&&r,_||(y=a,v.w=p,v.h=m,v.skip=x,v.at=e)}}N.length=be.length=xe.length=0;let S=g?T((1-g.frost)/.4):0,re=s.strength*Math.max(0,s.tune?.mirror??1)*S,C=re>.001?s.reflection:void 0;if(r&&s.reflection&&!C){let e=A.get(n);e&&(e.due=!0)}let w;if(C){let e=A.get(n);e||A.set(n,e={pic:{tex:null,w:0,h:0},w:0,h:0,at:0,left:0,top:0,reach:0,due:!0,timer:0,busy:!1});let t=e,o=T(C.height*i.reach,i.reachMin,Math.max(i.reachMin,i.reachMax)),c=Math.max(2,Math.ceil((s.width+2*o)*j)),l=Math.max(2,Math.ceil((s.height+2*o)*j)),u=performance.now();if((r||C.live&&a||e.w!==c||e.h!==l||e.reach!==o)&&(e.due=!0),e.due&&e.w&&de&&!C.live&&u-e.at<2e3)e.busy=!0;else if(e.due&&e.w&&u-e.at<400)e.timer||(e.timer=window.setTimeout(()=>{t.timer=0,A.get(n)===t&&(n.repaint=!0,$())},400-(u-e.at)));else if(e.due){e.due=!1,(O.canvas.width!==c||O.canvas.height!==l)&&(O.canvas.width=c,O.canvas.height=l);let t=O.ctx;t.setTransform(1,0,0,1,0,0),t.clearRect(0,0,c,l),t.setTransform(j,0,0,j,o*j,o*j),C.paint(t,o),w=e,e.w=c,e.h=l,e.at=u,e.left=s.left,e.top=s.top,e.reach=o,ue.push(e),_=!1}P(`uAroundBox`,(e.left-s.left-e.reach)/h,(e.top-s.top-e.reach)/h,e.w/j/h,e.h/j/h),P(`uAroundScale`,j*h),P(`uReach`,o/h)}else P(`uAroundBox`,0,0,1,1),P(`uAroundScale`,1),P(`uReach`,0);P(`uTextured`,+!!g),P(`uRefract`,g?.refract??0),P(`uMag`,g?.magnify??0),P(`uDisp`,g?.dispersion??0),P(`uBlurCenter`,g?.blurCenter??0),P(`uBlurEdge`,g?.blurEdge??0),P(`uBlurShift`,Math.log2(Math.max(h*d/2.27,.001))),P(`uFrost`,g?.frost??0),P(`uBackSkip`,x),P(`uFrostBlur`,Math.max(0,g?.blur??0)/h),P(`uFrostMix`,T(g?.blurMix??1));let E=Math.max(0,g?.radial??0);P(`uRadial`,E*window.innerWidth/h,E*window.innerHeight/h);let D=g?.bezel&&g.bezel.depth>0?g.bezel:void 0;P(`uBezel`,D?D.depth/h:0,D?D.bend/h:0,D?T(D.zoom??1,.25,8):1,D?Math.max(0,D.split??0):0),P(`uBezelShine`,D?T(D.shine??0):0),P(`uCssPx`,1/h),P(`uSize`,p,m),P(`uUnit`,h*d),P(`uDevicePx`,1/(h*d)),P(`uCenter`,s.cx/h,s.cy/h),P(`uHalf`,Math.max(s.hx/h,.5),Math.max(s.hy/h,.5));let ce=Math.max(0,Math.min(s.radius,s.hx-.5,s.hy-.5)/h);P(`uRadius`,ce);let le=g?D?D.depth/h:s.band??0:0;P(`uBand`,le);let k=e=>Math.min(Math.max(e,le),Math.max(0,(Math.min(s.hx,s.hy)-.5)/h));P(`uFieldRadius`,k(ce));let[fe,ve,ye,Se]=s.corners?s.corners.map(e=>Math.max(0,Math.min(e,s.hx-.5,s.hy-.5)/h)):[ce,ce,ce,ce];P(`uCorners`,fe,ve,ye,Se),P(`uFieldCorners`,k(fe),k(ve),k(ye),k(Se)),P(`uBodyX`,s.bodyX/h),P(`uDrop`,(s.droplet?.x??0)/h,(s.droplet?.r??0)/h,(s.droplet?.k??0)/h);let F=s.droplets,Te=F?Math.min(se.length,F.length):0;P(`uDropCount`,Te);for(let e=0;e<Te;e++)P(se[e],F[e].x/h,F[e].y/h,F[e].r/h,F[e].k/h);let I=s.blob;P(`uBlob`,(I?.x??0)/h,(I?.y??0)/h,(I?.hx??0)/h,(I?.hy??0)/h),P(`uBlobShape`,(I?.r??0)/h,(I?.k??0)/h),P(`uBlobNeck`,(I?.neck?.x??0)/h,(I?.neck?.w??0)/h),P(`uBlobFade`,I?.fade?.amount??0,I?.fade?.reach??.5);let L=I?.material;P(`uBlobMat`,T(L?.frost??0),Math.max(0,L?.blur??0)/h,Math.max(.05,L?.bendCurve??1.6),.35*Math.max(.05,L?.bendDepth??1)),P(`uBlobLine`,Math.max(0,L?.borderWidth??0)/h,T(L?.borderAlpha??0),+!!L,T(L?.borderShade??1));let R=L?.color??s.color;P(`uBlobLook`,R[0],R[1],R[2],Math.max(0,L?.saturation??s.tune?.saturation??1)),P(`uBevel`,Math.max(s.bevel,2));let z=s.tune??{};P(`uRim`,.55*s.strength*(z.rim??1)),P(`uCaustic`,.08*s.strength*(z.caustic??1)),P(`uInner`,.1*s.strength*(z.inner??1)),P(`uTopRefl`,.3*s.strength*(z.reflection??1)),P(`uTopBase`,.02*s.strength*(z.reflection??1)),P(`uRimWidth`,Math.max(.05,z.rimWidth??1)),P(`uFresnel`,.02*(z.fresnel??1));let Ee=s.reflection?T(s.reflection.height*i.reach,i.reachMin,Math.max(i.reachMin,i.reachMax)):0,De=Math.max(.01,i.depth)*Math.max(1,Math.min(s.hx,s.hy,Ee||1/0))/h;P(`uMirror`,T(i.line)*re,i.band*re,De,T(i.dim)),P(`uSoft`,Math.max(0,i.soft)*Ee/h);let B=Math.max(i.near+i.mid+i.far,.001);P(`uSeen`,i.near/B,i.mid/B,i.far/B,Math.max(0,i.gain)),P(`uBounce`,Math.max(0,i.bounce),T(i.tint)*S),P(`uFall`,Math.max(.05,i.fall)),P(`uUnder`,Math.max(0,i.under),Math.max(i.under+.001,i.underFull)),P(`uBendCurve`,Math.max(.05,z.bendCurve??1.6)),P(`uEdgeBand`,.35*Math.max(.05,z.bendDepth??1)),P(`uSaturation`,Math.max(0,z.saturation??1)),P(`uFrostEdge`,Math.max(.05,z.frostEdge??1)),P(`uShadow`,s.shadow*s.strength),P(`uShadowSoft`,s.shadowSoftness),P(`uShadowOffset`,s.shadowOffset),P(`uShadowFlush`,+!!s.shadowFlush),P(`uSurface`,...s.surface),P(`uColor`,...s.color),P(`uEdgeClear`,s.edgeClear),P(`uBorder`,...s.border??s.color);let Me=s.outline&&s.outline.alpha>0?Math.max(0,s.outline.width):0;P(`uBorderWidth`,s.border?(Math.max(0,s.borderWidth??1)+Me)/h:0),P(`uOutline`,...s.outline?.color??s.color,Me?T(s.outline.alpha):0),P(`uOutlineWidth`,Me/h),P(`uBorderAlpha`,T(s.borderAlpha??1));let{aim:Ne,mix:W}=Le(s);P(`uLightDir`,Math.cos(Ne),Math.sin(Ne)),P(`uLightMix`,W);let G=s.glow??Pe(n);P(`uGlow`,(G?.x??0)/h,(G?.y??0)/h,(G?.r??0)/h,Math.max(0,G?.amount??0)),P(`uGlowHalo`,G?.halo?G.halo.around===`blob`&&I?2:1:0,T(G?.halo?.amount??0)),P(`uGlowBlob`,T(G?.blob??1));let K=H.get(n),q=s.lightOf&&s.lightOf!==n?H.get(s.lightOf):void 0;if(q)K={...q,x:q.x+q.sx-q.bodyX-s.screenX,y:q.y+q.sy-s.screenY};else if(l.on&&s.pointerLight!==!1){if(!K){let e=U(n);K={glow:{x:0,v:0},x:0,y:0,press:!1,key:!1,free:!!e&&getComputedStyle(e).pointerEvents===`none`,sx:0,sy:0,hx:0,hy:0,bodyX:0,blob:null,onBlob:!1},H.set(n,K)}K.sx=s.screenX+s.bodyX,K.sy=s.screenY,K.hx=s.hx,K.hy=s.hy,K.bodyX=s.bodyX,K.blob=I?{x:I.x,y:I.y,hx:I.hx,hy:I.hy}:null;let e=K.press||V.id!==-1&&Ae(n,K)&&je(n);e!==K.press&&(Oe=!0,e&&(K.x=V.x-s.screenX,K.y=V.y-s.screenY,K.onBlob=ke(K)&&(Math.abs(V.x-K.sx)>K.hx||Math.abs(V.y-K.sy)>K.hy))),K.press=e}let J=K?Re(K,s):null;J?P(`uLight`,J[0]/h,J[1]/h,J[2]/h,J[3]):P(`uLight`,0,0,1,0);let Y=n.button===!0&&f.on?Z.get(n):void 0,Fe=Y?Math.min(4,Y.length/Ve):0;P(`uNearCount`,Fe),Fe&&P(`uNearFade`,Math.max(.01,f.lightFade));for(let e=0;e<Fe;e++){let t=ze[e];for(let n=0;n<t.length;n++){let r=e*Ve+n*4;P(t[n],Y[r],Y[r+1],Y[r+2],Y[r+3])}P(Be[e],Y[e*Ve+Ve-2],Y[e*Ve+Ve-1])}if(_&&c.sent.length===N.length&&N.every((e,t)=>e===c.sent[t]))return;c.sent=N.slice(),(e.width<p||e.height<m)&&(e.width=Math.max(e.width,p),e.height=Math.max(e.height,m)),t.viewport(0,0,p,m),t.activeTexture(t.TEXTURE0),v&&y?v.held=ee(v.back,y.back.canvas,!0,ne):t.bindTexture(t.TEXTURE_2D,v?.back.tex??pe.back),t.activeTexture(t.TEXTURE1),v&&y?.front&&b?ee(v.front,y.front.canvas,!1):t.bindTexture(t.TEXTURE_2D,b&&v?.front.tex||pe.front),t.activeTexture(t.TEXTURE2),w?ee(w.pic,O.canvas,!0):t.bindTexture(t.TEXTURE_2D,C&&A.get(n)?.pic.tex||pe.back),Ce();let Ie=g&&!I?.material?Math.max(0,g.blur??0)*Math.min(1,Math.max(.05,z.frostEdge??1))*d:0,X=Ie>=me.sigma&&4*s.hx*s.hy*d*d>=me.area?Math.min(me.most,Math.floor(Ie/me.texel)):0,He=X>=2?Math.ceil(p/X)+1:0,Ue=X>=2?Math.ceil(m/X)+1:0;if(X>=2&&_e(He,Ue)){let e=1/(X*M.w),n=1/(X*M.h);t.activeTexture(t.TEXTURE3),t.bindTexture(t.TEXTURE_2D,pe.front),t.bindFramebuffer(t.FRAMEBUFFER,M.fbo),t.invalidateFramebuffer(t.FRAMEBUFFER,[t.COLOR_ATTACHMENT0]),t.viewport(0,0,He,Ue),t.uniform4f(he,1,X,e,n),t.drawArrays(t.TRIANGLES,0,3),t.bindFramebuffer(t.FRAMEBUFFER,null),t.viewport(0,0,p,m),t.bindTexture(t.TEXTURE_2D,M.tex),t.uniform4f(he,2,X,e,n),ge=2}else ge&&=(t.uniform4f(he,0,1,0,0),0);let Q=Qe(s,d,p,m,Fe,!!G?.halo);Q&&(t.enable(t.SCISSOR_TEST),t.scissor(Q.x,m-Q.y-Q.h,Q.w,Q.h)),t.drawArrays(t.TRIANGLES,0,3),n.ctx.clearRect(0,0,p,m),Q?(t.disable(t.SCISSOR_TEST),n.ctx.drawImage(e,Q.x,e.height-m+Q.y,Q.w,Q.h,Q.x,Q.y,Q.w,Q.h)):n.ctx.drawImage(e,0,e.height-m,p,m,0,0,p,m),n.drawn?.()},et=new Set,tt=e=>{let t=!1;for(let n of[...et])n(e)?t=!0:et.delete(n);return t},nt=!1,rt=0,it=e=>{let t=rt?Math.min((e-rt)/1e3,1/30):1/60;rt=e,nt=tt(t),nt?requestAnimationFrame(it):rt=0},at=()=>{!nt&&et.size&&(nt=!0,requestAnimationFrame(it))},ot=0,st=0,ct=e=>{if(ot=0,I)return;let t=st?Math.min((e-st)/1e3,1/30):1/60;st=e;let n=Te.matches,r=B.active&&!n?1:0,i=B.mix;B.mix+=(r-B.mix)*Math.min(1,t*6),Math.abs(B.mix-r)<.002&&(B.mix=r);let a=B.moved||B.mix!==i;B.moved=!1;let o=B.mix!==r;de=fe||o,tt(t)&&(o=de=!0);let s=f.on;if(!s&&Z.size){for(let e of Z.keys())e.near=void 0,e.dirty=!0;Z.clear()}let c=[],l=We;We=!1;for(let e of F){let r=e.step(t,n),i=X(e,t,n),u=r||i,d=Me(e,t,n),f=q(e,t,n),p=d||f;(u||p)&&(o=de=!0);let m=s&&e.button===!0;if(m&&e.visible!==Q.has(e)&&(l=!0),!e.visible)continue;let h=e.repaint===!0;if(u||p||e.dirty||h||a){let t=e.dirty;e.dirty=!1,e.repaint=!1,m?c.push({v:e,refresh:t,repaint:u||t||h}):$e(e,t,u||t||h)}}if(s&&(c.length||l)){let e=new Map;for(let t of c)e.set(t.v,t.v.lens(t.refresh));let{changed:t,regrouped:n}=qe(e);for(let t of c)$e(t.v,t.refresh,t.repaint||n.has(t.v),e.get(t.v));for(let r of t)r.visible&&!c.some(e=>e.v===r)&&$e(r,!1,n.has(r),e.get(r))}if(Oe&&(o=!0),Oe=!1,o)for(let e of ue)e.busy=!0;if(ue.length=0,fe=o,o)$();else{ot||(st=0);let e=!1;for(let[t,n]of A)n.busy&&(n.busy=!1,n.due=!0,n.at=0,t.repaint=!0,e=!0);e&&$()}},$=()=>{!ot&&!I&&(ot=requestAnimationFrame(ct))},lt=()=>{for(let e of F)e.dirty=!0;$()};window.addEventListener(`pointermove`,e=>{e.pointerType===`mouse`&&(B.x=e.clientX,B.y=e.clientY,B.active=!0,B.moved=!0,$())},{passive:!0}),document.documentElement.addEventListener(`pointerleave`,()=>{B.active=!1,B.moved=!0,$()}),window.addEventListener(`pointerdown`,e=>{if(!d.on||e.button!==0||Te.matches||!(e.target instanceof Node)||h.has(e))return;let t=null,n=null;for(let r of F){let i=U(r);if(r.pull===!0&&i&&i.contains(e.target)&&!i.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)){if(J.get(r)?.by)return;(!n||n.contains(i))&&(t=r,n=i)}}if(!t||!n)return;let r=Y(t);if(!r.moved){let e=getComputedStyle(n).translate;r.own=!e||e===`none`?null:e.split(` `)}let i=Fe(n,r);r.by={id:e.pointerId,x:e.clientX,y:e.clientY,nowX:e.clientX,nowY:e.clientY,cx:i.x,cy:i.y,lastX:i.x,lastY:i.y,size:Math.max(n.offsetWidth,n.offsetHeight)},r.driftX=r.driftY=0,t.held=!0,$()},{passive:!0,capture:!0}),window.addEventListener(`pointermove`,e=>{for(let t of J.values())t.by?.id===e.pointerId&&(t.by.nowX=e.clientX,t.by.nowY=e.clientY,$())},{passive:!0,capture:!0});let ut=e=>{for(let[t,n]of J)n.by?.id===e.pointerId&&(Ie(t,n),$())};window.addEventListener(`pointerup`,ut,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,ut,{passive:!0,capture:!0});let dt=()=>{B.moved=!0,$()};window.addEventListener(`pointermove`,e=>{l.on&&e.pointerId===V.id&&(V.x=e.clientX,V.y=e.clientY,V.over=e.target,dt())},{passive:!0,capture:!0}),window.addEventListener(`pointerdown`,e=>{l.on&&e.button===0&&!h.has(e)&&(V.x=e.clientX,V.y=e.clientY,V.over=e.target,V.id=e.pointerId,dt())},{passive:!0,capture:!0});let ft=e=>{if(e.pointerId===V.id){V.id=-1;for(let e of H.values())e.press=!1;dt()}};window.addEventListener(`pointerup`,ft,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,ft,{passive:!0,capture:!0}),window.addEventListener(`pointerdown`,e=>{if(e.button!==0||h.has(e)||!(e.target instanceof Node))return;let t=e.target instanceof Element?e.target.closest(Ne):null,n=t&&!t.matches(`[data-disabled], [aria-disabled="true"]`)?t:null,r=null,i=null;for(let t of F){let a=U(t);a&&!a.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)&&((t.button===!0?!(t.pressArea??a).contains(e.target):!n||t.choices===!1||!t.visible||!a.contains(n))||(!i||i.contains(a))&&(r=t,i=a))}let a=r&&K(r,e.clientX,e.clientY,r.button===!0?void 0:n??void 0);a&&(a.by=e.pointerId)},{passive:!0,capture:!0});let pt=e=>{for(let t of W.values())t.by===e.pointerId&&(t.by=-1,$())};window.addEventListener(`pointerup`,pt,{passive:!0,capture:!0}),window.addEventListener(`pointercancel`,pt,{passive:!0,capture:!0});let mt=e=>{if(e.key!==` `&&e.key!==`Enter`)return;let t=e.type===`keydown`;if(t&&e.repeat)return;if(!t){for(let e of W.values())e.key=!1;return $()}let n=document.activeElement;if(!n)return;let r=n.closest(Ne),i=r&&!r.matches(`[data-disabled], [aria-disabled="true"]`)?r:null,a=null,o=null;for(let e of F){let t=U(e);if(t&&!t.matches(`:disabled, [data-disabled], [aria-disabled="true"]`)){if(e.button===!0){if(!n.contains(e.canvas))continue;let t=K(e);t&&(t.key=!0)}else i&&e.choices!==!1&&e.visible&&t.contains(i)&&(!o||o.contains(t))&&(a=e,o=t)}}if(a&&i){let e=i.getBoundingClientRect(),t=K(a,e.left+e.width/2,e.top+e.height/2,i);t&&(t.key=!0)}$()};window.addEventListener(`keydown`,mt,!0),window.addEventListener(`keyup`,mt,!0),window.addEventListener(`focusout`,()=>{for(let e of W.values())e.key=!1;$()},!0);let ht=e=>{if(e.key!==` `&&e.key!==`Enter`)return;let t=e.type===`keydown`;if(t&&(!l.on||e.repeat))return;let n=document.activeElement;for(let[e,r]of H){let i=t&&!r.free&&!!n&&n.contains(e.canvas);i&&!r.key&&!r.press&&(r.x=r.bodyX,r.y=0),r.key=i}$()};return window.addEventListener(`keydown`,ht,!0),window.addEventListener(`keyup`,ht,!0),window.addEventListener(`focusout`,()=>{for(let e of H.values())e.key=!1;$()},!0),new MutationObserver(lt).observe(document.documentElement,{attributes:!0,attributeFilter:[`class`,`data-theme`,`style`]}),new MutationObserver(lt).observe(document.body,{attributes:!0,attributeFilter:[`data-theme`],subtree:!0}),window.matchMedia(`(prefers-color-scheme: dark)`).addEventListener(`change`,lt),window.addEventListener(`resize`,lt,{passive:!0}),e.addEventListener(`webglcontextlost`,()=>{I=!0;for(let e of F)e.lost(),e.ctx.clearRect(0,0,e.canvas.width,e.canvas.height);for(let[e,t]of J){let n=U(e);e.held=!1,n&&t.moved&&(n.style.translate=``),n&&t.scaled&&(n.style.scale=``)}J.clear(),at(),k=void 0}),{add:e=>{F.add(e),We=!0,$()},remove:e=>{F.delete(e),H.delete(e),W.delete(e),e.button===!0&&(We=!0,$()),Z.delete(e),Q.delete(e),e.near=void 0;let n=J.get(e);if(n){J.delete(e),e.held=!1;let t=U(e);t&&n.moved&&(t.style.translate=``),t&&n.scaled&&(t.style.scale=``)}let r=A.get(e);r&&(A.delete(e),clearTimeout(r.timer),t.deleteTexture(r.pic.tex));let i=oe.get(e);i&&(oe.delete(e),t.deleteTexture(i.back.tex),t.deleteTexture(i.front.tex))},wake:$,light:(e,t)=>{e.button===!0||t?.press?K(e,void 0,void 0,void 0,t?.on,t?.press===!0&&e.button!==!0,t?.brief):K(e,void 0,void 0,t?.on??U(e)??void 0,void 0,!1,t?.brief)},lit:e=>(W.get(e)?.glow.x??0)>.004||(H.get(e)?.glow.x??0)>.004,drive:e=>(et.add(e),I?at():$(),()=>void et.delete(e)),resolveColor:De}}var k;function A(){return typeof window>`u`?null:(k===void 0&&(k=ue()),k)}export{D as C,oe as D,n as E,x as O,ee as S,E as T,p as _,S as a,w as b,C as c,c as d,d as f,T as g,te as h,a as i,re as l,u as m,O as n,h as o,g as p,r,l as s,m as t,s as u,t as v,ne as w,ie as x,A as y};