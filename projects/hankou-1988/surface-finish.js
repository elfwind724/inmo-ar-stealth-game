// A single crossfade drives actual weathering on the surfaces, not a screen overlay.
const SR='varying vec3 vHkWorld; varying float vHkUp;';
const vertex=`
vec4 hkLocal=vec4(transformed,1.0);
#ifdef USE_INSTANCING
hkLocal=instanceMatrix*hkLocal;
#endif
vHkWorld=(modelMatrix*hkLocal).xyz;
vHkUp=dot(normalize(transformedNormal),normalize(viewMatrix[1].xyz));
`;
const common=`
float hkHash(vec2 q) {
 vec3 p=fract(vec3(q.xyx)*.1031);p+=dot(p,p.yzx+33.33);
 return fract((p.x+p.y)*p.z);
}
float hkNoise(vec2 q){
 vec2 i=floor(q),f=fract(q);f=f*f*(3.0-2.0*f);
 return mix(mix(hkHash(i),hkHash(i+vec2(1,0)),f.x),mix(hkHash(i+vec2(0,1)),hkHash(i+1.),f.x),f.y);
}
`;
// Profiles distinguish ploughed roads, courtyard paving, roof/trim and foliage.
const cover={
 road:`
 vec2 v=vHkWorld.xz;
 float along=min(abs(v.y),min(abs(v.y-44.),abs(v.y+44.)));
 float cross=min(min(abs(v.x+90.),abs(v.x+48.)),min(min(abs(v.x+6.),abs(v.x-40.)),abs(v.x-62.)));
 float edge=min(along,cross),nearRoad=min(along,cross);
 float wheel=abs(edge-1.07+noise*.48);
 float kept=smoothstep(.33,.84,wheel);
 snowCover=mix(.14,.60,kept);
 snowCover=mix(snowCover,.998,smoothstep(1.95+noise*.68,3.7+noise*.7,nearRoad));
 snowCover*=mix(.78,1.,fine);
 `,
 stone:`
 vec2 v=vHkWorld.xz;
 float river=smoothstep(66.3,71.6,v.x);
 float foot=(1.-smoothstep(.36,1.4,abs(v.x-68.30+.22*sin(v.y*.61))))*river;
 float alley=(1.-smoothstep(.32,1.35,abs(v.y-18.1+.45*sin(v.x*.18))))*step(v.x,-53.)*step(-88.,v.x);
 float station=(1.-smoothstep(.55,1.55,abs(v.x-64.4+.24*sin(v.y))))*step(abs(v.y+17.),8.);
 snowCover=mix(.74,.985,smoothstep(.23,.64,noise));
 snowCover=snowCover*(1.-.53*max(max(foot,alley),station));
 `,
 structure:`snowCover=mix(.81,1.,smoothstep(.18,.60,noise));`,
 trim:`
 float above=smoothstep(.10,.27,vHkWorld.y);
 snowCover=mix(.59,.90,smoothstep(.26,.63,noise))*above;
 `,
 leaves:`
 snowCover=.92*smoothstep(.28,.74,noise);
 `,
};
export function dressSurface(mat, season, profile){
 mat.userData.hankouFinish=profile;
 mat.userData.season=season;
 mat.onBeforeCompile=(shader)=>{
  shader.uniforms.hkSnow=season;
  shader.vertexShader=shader.vertexShader.replace('#include <common>','#include <common>\n'+SR)
     .replace('#include <project_vertex>','#include <project_vertex>\n'+vertex);
  shader.fragmentShader=shader.fragmentShader.replace('#include <common>','#include <common>\n'+SR+'uniform float hkSnow;\n'+common)
   .replace('#include <color_fragment>',`#include <color_fragment>
     vec3 baseSurface=diffuseColor.rgb;
     float tiny=hkHash(floor((vHkWorld.xz+vec2(vHkWorld.y*.17,vHkWorld.y*.77))*22.));
     float grainStyle=mix(.91,1.085,tiny);
     diffuseColor.rgb*=grainStyle;
     if(hkSnow>.002){
       float up=smoothstep(${profile==='leaves'?'0.22,0.78':'0.48,0.88'},vHkUp);
       float noise=hkNoise(vHkWorld.xz*.73);
       float fine=hkNoise(vHkWorld.xz*3.16+noise*1.82);
       float snowCover=0.;
       ${cover[profile]}
       float amount=hkSnow*up*snowCover;
       vec3 darkTone=mix(vec3(dot(baseSurface,vec3(.299,.587,.114))),baseSurface,.58);
       vec3 fresh=mix(vec3(.52,.625,.699),vec3(.91,.938,.94),.53+.26*fine+.10*tiny);
       diffuseColor.rgb=mix(mix(diffuseColor.rgb,darkTone*.94,hkSnow*.44),fresh,amount);
     }`);
 };
 mat.customProgramCacheKey=()=>`hankou-v5-${profile}`;
 return mat;
}
// Subtle local-space fabric grain and folds; follow the skeleton instead of swimming in world space.
export function weaveCloth(mat){
 mat.onBeforeCompile=s=>{
  s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vHkFabric;').replace('#include <begin_vertex>','#include <begin_vertex>\nvHkFabric=position;');
  s.fragmentShader=s.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 vHkFabric;').replace('#include <color_fragment>',`#include <color_fragment>
   vec3 p=vHkFabric;
   float fold=sin(49.*p.y+9.*sin(p.x*33.)+8.*p.z);
   float yarn=sin(p.x*424.+p.z*105.)*sin(p.y*387.);
   float fade=1.-smoothstep(.015,.055,length(fwidth(p)));
   diffuseColor.rgb*=1.+(.040*fold+.044*yarn*fade)*smoothstep(.12,.46,length(p));
  `);
 };
 mat.customProgramCacheKey=()=>'hankou-v5-cotton';
 return mat;
}
