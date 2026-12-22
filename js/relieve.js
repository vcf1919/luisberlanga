/* ============================================================================
   LA LÁMPARA · un solo shader para el escaparate de lamas y para la piel.

   Es un mapa de alturas y una luz. Tiene dos pasadas del mismo programa:
     uPase 0  calcula una vez el relieve (pendientes, altura, veta) en una textura
     uPase 1  lo ilumina en cada fotograma. Solo lee la textura: por eso va ligero.

   Las lamas siguen la misma progresión que la retícula CSS (--razon, --lamas):
   el texto cae siempre en el canto de una lama.
   ========================================================================== */
(function () {
  "use strict";

  var VERT = "attribute vec2 p;void main(){gl_Position=vec4(p,0.,1.);}";

  var FRAG = [
    "precision highp float;",
    "uniform vec2 uRes;uniform float uEsc;uniform int uPase;uniform sampler2D uTex;",
    "uniform vec3 uLamp;",      // x,y de la lámpara (0-1, y hacia arriba) · z: 0 rasante, 1 de frente
    "uniform float uEnc;",      // encendido 0-1
    "uniform float uPiel;",     // 0 lamas, 1 superficie orgánica
    "uniform float uDia;",      // 0 noche, 1 día
    "uniform float uZoc;",      // altura del zócalo (0-1)
    "uniform float uTxt;",      // borde inferior del texto (0-1): por encima la luz no molesta
    "uniform float uClara;",    // 1 cuando la luz ya viene de frente: abre las sombras a la vez que cambia el texto
    "uniform vec2 uLam;",       // número de lamas, razón

    "float h1(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}",
    "float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*f*(f*(f*6.-15.)+10.);",
    " return mix(mix(h1(i),h1(i+vec2(1,0)),f.x),mix(h1(i+vec2(0,1)),h1(i+vec2(1,1)),f.x),f.y);}",
    "float fb(vec2 p){return vn(p)*.55+vn(p*2.03+7.1)*.3+vn(p*4.1+3.7)*.15;}",
    // surco: pliegue fino y suave entre mesetas, como los de la piel vista de cerca
    "float su(float x){float a=abs(fract(x)-.5)*2.;a=smoothstep(0.,.62,a);return a;}",
    "float alt(vec2 p){",
    " vec2 q=p+vec2(vn(p*.7)-.5,vn(p*.7+19.)-.5)*.5+vec2(vn(p*3.1+5.)-.5,vn(p*3.1+31.)-.5)*.10;",
    " float o=vn(q*.30+3.)*.62+vn(q*.66+11.)*.15+vn(q*1.6+2.)*.03;",       // ondulación amplia
    " float f=.55+.9*vn(q*1.3+40.);",                                         // los pliegues no pesan igual en todas partes
    " float a=su(dot(q,vec2(.86,.51))*6.3);",
    " float b=su(dot(q,vec2(-.62,.78))*5.4+vn(q*2.)*.5);",
    " float c=su(dot(q,vec2(.18,-.98))*3.4+vn(q*1.7+8.)*.8);",
    " float m=min(min(a,b),mix(1.,c,.55));",
    " float hilo=sin(q.x*96.)*.5+sin(q.y*88.)*.5;",                          // trama de lino
    " return o+m*.0078*f+hilo*.0011+(vn(q*17.)-.5)*.005;}",

    "vec3 L(float r,float g,float b){return pow(vec3(r,g,b)/255.,vec3(2.2));}",
    // Rampas muestreadas de la foto de la fachada: del nogal sin luz al canto encendido
    "vec3 nogal(float t){vec3 c=mix(L(9.,14.,26.),L(38.,27.,25.),smoothstep(0.,.07,t));",
    " c=mix(c,L(74.,52.,41.),smoothstep(.05,.2,t));c=mix(c,L(141.,97.,64.),smoothstep(.16,.42,t));",
    " c=mix(c,L(222.,138.,62.),smoothstep(.38,.72,t));c=mix(c,L(253.,187.,102.),smoothstep(.68,1.05,t));",
    " return mix(c,L(255.,233.,191.),smoothstep(1.,1.7,t));}",
    "vec3 piel(float t){vec3 c=mix(L(9.,14.,25.),L(43.,45.,49.),smoothstep(0.,.16,t));",
    " c=mix(c,L(114.,108.,103.),smoothstep(.1,.42,t));c=mix(c,L(197.,192.,185.),smoothstep(.36,.74,t));",
    " return mix(c,L(252.,246.,234.),smoothstep(.7,1.25,t));}",
    "vec3 dia(float t){vec3 c=mix(L(108.,113.,114.),L(233.,234.,230.),smoothstep(.1,1.,t));",
    " return mix(c,L(253.,253.,245.),smoothstep(1.02,1.5,t));}",

    "void main(){",
    " vec2 uv=gl_FragCoord.xy/uRes;vec2 px=gl_FragCoord.xy/uEsc;", // px en píxeles CSS
    " if(uPase==0){",
    "  vec2 p=px/mix(84.,116.,smoothstep(400.,1300.,uRes.x/uEsc));float e=.0085;float h=alt(p);",
    "  vec2 g=vec2(alt(p+vec2(e,0.))-h,alt(p+vec2(0.,e))-h)/e;",
    "  float ve=fb(vec2(px.x/3.1,px.y/210.)+fb(px/vec2(90.,420.))*3.)*.65+vn(vec2(px.x/1.3,px.y/60.))*.35;",
    "  gl_FragColor=vec4(clamp(g*.5+.5,0.,1.),clamp(h*1.1,0.,1.),ve);return;}",

    " vec4 tx=texture2D(uTex,uv);vec2 g=(tx.xy-.5)/.5;float asp=uRes.x/uRes.y;",

    // --- lamas: canal cóncavo que se ensancha hacia la derecha, como en el escaparate
    " float bajo=smoothstep(uZoc+.10,uZoc-.22,uv.y);",
    " float m=clamp(max(uPiel,bajo*step(.001,uZoc-.0)*smoothstep(0.,.12,uPiel)),0.,1.);",
    " float n=uLam.x,r=uLam.y,tot=pow(r,n)-1.;",
    " float xx=clamp(uv.x+g.x*.03*m,0.,1.);",
    " float k=log(1.+xx*tot)/log(r);float u=fract(k),id=floor(k);",
    " float an=pow(r,id)*(r-1.)/tot*uRes.x/uEsc;",           // ancho de la lama en px
    " float bi=smoothstep(0.,2.2/an,u)*smoothstep(1.,1.-1.4/an,u);", // junta
    " float giro=mix(1.02,-.86,pow(u,.62))+(h1(vec2(id,3.))-.5)*.16;",
    " vec3 nL=normalize(vec3(-sin(giro),0.,cos(giro)));",
    " nL.x+=(tx.w-.5)*.22;",
    " vec3 nP=normalize(vec3(-g*mix(1.15,.42,uLamp.z)*mix(1.,.8,uDia),1.));",

    // --- luz
    " vec2 d=(uLamp.xy-uv)*vec2(asp,1.);",
    " float z=mix(.13,3.4,uLamp.z*uLamp.z);",
    " vec3 l=normalize(vec3(d,z));",
    // escaparate: tira LED en el zócalo con un punto fuerte donde está la lámpara
    " float dy=max(uv.y-uZoc,0.);float foco=exp(-pow(d.x/(.34+.22*asp),2.));",
    " float tira=.60*exp(-dy*8.5)+.44*exp(-dy*2.9);",
    " vec3 lt=normalize(vec3(clamp(d.x,-1.2,1.2)*.75-.30,-.35,.62));",
    " float lam=max(dot(nL,lt),0.);",
    " float arco=smoothstep(-.004,.035+.05*u,dy-(.002+.055*pow(u,2.1)));", // sombra en arco al pie
    " float tL=tira*(.16+1.34*lam)*(.42+.72*foco)*(.8+.4*tx.w)*mix(.40,1.,arco)*mix(.32,1.,bi)*1.36;",
    " tL+=.035*(.4+lam);",
    // sobre el texto la madera se queda en penumbra
    " float so2=smoothstep(uTxt-.30,uTxt+.06,uv.y);tL=mix(tL,.20*tL/(.12+tL),so2*so2*(3.-2.*so2));",

    // piel: la misma lámpara. De lado, sombras largas; de frente, casi nada
    " float so=1.;if(uPiel>.02){vec2 dir=normalize(d+1e-4)/vec2(asp,1.);float h0=tx.z;float pen=l.z/max(length(l.xy),.02);",
    "  for(int i=1;i<9;i++){float s=float(i)*.011;float hh=texture2D(uTex,uv+dir*s).z;so=min(so,1.-clamp((hh-h0-s*pen*1.35)*7.5,0.,.62));}}",
    " float ca=1./(1.+dot(d,d)*mix(2.6,.10,uLamp.z));",
    " float di=max(dot(nP,l),0.);",
    " float tP=(di*mix(.35,1.,so)*mix(1.7,.98,uLamp.z)+.03)*ca;tP=tP*1.5/(1.+.5*tP);tP*=mix(.42,1.,smoothstep(.7,1.,uPiel));",
    " tP=mix(tP,.46*tP/(.3+tP),smoothstep(uTxt-.2,uTxt,uv.y)*(1.-uLamp.z)*(1.-uDia));",
    " float tD=mix(1.,di*mix(.55,1.,so)*mix(1.5,1.02,uLamp.z)*mix(ca,1.,.6)+.12,1.-smoothstep(.8,1.,uDia)*uLamp.z*uLamp.z);",

    " tP=mix(tP,.60+.42*tP,uClara*(1.-uLamp.z*uLamp.z*.6));tD=mix(tD,.62+.38*tD,uClara*(1.-uDia*uLamp.z));",

    " vec3 cN=mix(nogal(tL*uEnc),piel(tP*uEnc),smoothstep(0.,1.,m));",
    // el cielo del anochecer se queda arriba, frío
    " cN+=L(30.,48.,82.)*.30*pow(uv.y,3.)*(1.-m)*(.35+.65*uEnc);",
    // filo de la tira LED
    " float fi=exp(-abs(uv.y-uZoc)*uRes.y/uEsc/2.4)*(.35+foco)*uEnc*(1.-smoothstep(0.,.35,uPiel));",
    " cN=mix(cN,L(255.,240.,208.),clamp(fi,0.,1.));",
    " vec3 c=mix(cN,dia(tD),uDia);",
    " c=mix(c,L(233.,234.,230.),smoothstep(.16,0.,uv.y)*uDia);",
    " c=pow(c,vec3(1./2.2));c+=(h1(gl_FragCoord.xy)-.5)/255.*1.6*(1.-uDia);",
    " gl_FragColor=vec4(c,1.);}"
  ].join("\n");

  window.Relieve = function (canvas) {
    var op = { alpha: false, antialias: false, depth: false, stencil: false, powerPreference: "low-power", preserveDrawingBuffer: /[?&]captura/.test(location.search) };
    var gl = canvas.getContext("webgl", op);
    if (!gl) return null;

    var prog, U = {}, tex, fbo, W = 0, H = 0, esc = 1, tope = 1.5;

    function sh(t, s) {
      var o = gl.createShader(t); gl.shaderSource(o, s); gl.compileShader(o);
      if (!gl.getShaderParameter(o, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(o));
      return o;
    }
    function montar() {
      prog = gl.createProgram();
      gl.attachShader(prog, sh(gl.VERTEX_SHADER, VERT));
      gl.attachShader(prog, sh(gl.FRAGMENT_SHADER, FRAG));
      gl.linkProgram(prog);
      if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) throw new Error("enlace");
      gl.useProgram(prog);
      gl.bindBuffer(gl.ARRAY_BUFFER, gl.createBuffer());
      gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW);
      var a = gl.getAttribLocation(prog, "p");
      gl.enableVertexAttribArray(a); gl.vertexAttribPointer(a, 2, gl.FLOAT, false, 0, 0);
      ["uRes", "uEsc", "uPase", "uTex", "uLamp", "uEnc", "uPiel", "uDia", "uZoc", "uTxt", "uLam", "uClara"].forEach(function (n) { U[n] = gl.getUniformLocation(prog, n); });
      tex = gl.createTexture(); fbo = gl.createFramebuffer();
    }
    try { montar(); } catch (e) { if (window.console) console.warn("Relieve:", e.message); return null; }

    function cocer() {
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, W, H, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
      [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]
        .forEach(function (p) { gl.texParameteri(gl.TEXTURE_2D, p[0], p[1]); });
      gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
      gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
      gl.bindTexture(gl.TEXTURE_2D, null);
      gl.viewport(0, 0, W, H);
      gl.uniform2f(U.uRes, W, H); gl.uniform1f(U.uEsc, esc); gl.uniform1i(U.uPase, 0); gl.uniform1i(U.uTex, 0);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.bindTexture(gl.TEXTURE_2D, tex);
      gl.uniform1i(U.uPase, 1);
    }

    var api = {
      perdido: false,
      medir: function (forzar) {
        var w = canvas.clientWidth, h = canvas.clientHeight;
        var e = Math.min(window.devicePixelRatio || 1, tope);
        // en pantallas muy grandes, techo de píxeles
        e = Math.min(e, Math.sqrt(2.6e6 / Math.max(w * h, 1)));
        var nw = Math.max(1, Math.round(w * e)), nh = Math.max(1, Math.round(h * e));
        if (!forzar && nw === W && nh === H) return;
        W = canvas.width = nw; H = canvas.height = nh; esc = e; cocer();
      },
      bajar: function () { if (tope > .8) { tope = tope > 1 ? 1 : .75; api.medir(true); return true; } return false; },
      escala: function () { return esc; },
      pintar: function (s) {
        if (api.perdido) return;
        gl.uniform3f(U.uLamp, s.x, s.y, s.z); gl.uniform1f(U.uEnc, s.enc); gl.uniform1f(U.uPiel, s.piel);
        gl.uniform1f(U.uDia, s.dia); gl.uniform1f(U.uZoc, s.zoc); gl.uniform1f(U.uTxt, s.txt);
        gl.uniform2f(U.uLam, s.lamas, s.razon); gl.uniform1f(U.uClara, s.clara || 0);
        gl.drawArrays(gl.TRIANGLES, 0, 3);
      },
      gl: gl
    };
    canvas.addEventListener("webglcontextlost", function (e) { e.preventDefault(); api.perdido = true; });
    canvas.addEventListener("webglcontextrestored", function () { try { montar(); api.perdido = false; api.medir(true); } catch (e) {} });
    return api;
  };
})();
