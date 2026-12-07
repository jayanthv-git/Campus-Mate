export const screenVertex=`varying vec2 vUv;void main(){vUv=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`;
export const atmosphereFragment=`
varying vec2 vUv;uniform float time;uniform vec2 pointer;uniform vec3 accent;uniform float strength;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
float noise(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),mix(hash(i+vec2(0,1)),hash(i+1.),f.x),f.y);}
float fbm(vec2 p){float v=0.,a=.5;for(int i=0;i<4;i++){v+=a*noise(p);p=p*2.03+19.3;a*=.5;}return v;}
void main(){vec2 uv=vUv+pointer*.015;vec2 p=uv*vec2(4.,3.);float cloud=fbm(p+vec2(time*.018,-time*.012)+fbm(p*1.4));
float veil=smoothstep(.34,.8,cloud);float left=exp(-length((uv-vec2(.17,.28))*vec2(3.,4.)));float right=exp(-length((uv-vec2(.86,.48))*vec2(4.,3.)));
vec3 col=vec3(.012,.018,.032)+vec3(.013,.14,.13)*left*veil+vec3(.14,.045,.24)*right*veil+accent*.045*veil;
float center=exp(-length((uv-vec2(.5,.36))*vec2(4.,4.)));col+=vec3(.045,.08,.13)*center*cloud;
float edge=smoothstep(.85,.25,length(uv-.5));gl_FragColor=vec4(col*strength*(.4+.6*edge),1.);}`;
export const rayFragment=`varying vec2 vUv;uniform float time;uniform float pulse;uniform vec3 accent;
void main(){vec2 p=vUv-.5;float r=length(p);float a=atan(p.y,p.x);float spokes=pow(abs(sin(a*5.+time*.03)),22.)*.15+pow(abs(cos(a*9.-time*.04)),45.)*.09;
float rays=spokes*exp(-r*7.)*smoothstep(.5,.35,r);float core=exp(-r*60.);float halo=exp(-r*15.)*.1;
vec3 col=mix(vec3(1.,.83,.59),accent,.18+min(r*2.,.5));gl_FragColor=vec4(col,(core+rays+halo)*(.65+pulse*.65));}`;