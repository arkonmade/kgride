import * as T from "three";

// Tileable RGBA grain. Independent channels hold aggregate, broad mottling,
// and two signed micro-normal components. All tiles share one mip chain.
let grain: T.DataTexture | undefined;
let filtering = 4;
let asphalt: T.Texture;

export function configureFiltering(renderer: T.WebGLRenderer) {
  filtering = Math.min(16, renderer.capabilities.getMaxAnisotropy());
  asphalt = new T.TextureLoader().load(
    new URL("./asphalt_02.jpg", import.meta.url).href,
  );
  asphalt.wrapS = asphalt.wrapT = T.RepeatWrapping;
  asphalt.anisotropy = Math.min(8, filtering);
}
function noiseMap() {
  if (grain) return grain;
  const n = 256,
    bytes = new Uint8Array(n * n * 4);
  let seed = 7391;
  function random() {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed >>> 24;
  }
  for (let i = 0; i < bytes.length; i++) bytes[i] = random();
  grain = new T.DataTexture(bytes, n, n);
  grain.wrapS = grain.wrapT = T.RepeatWrapping;
  grain.generateMipmaps = true;
  grain.magFilter = T.LinearFilter;
  grain.minFilter = T.LinearMipmapLinearFilter;
  grain.anisotropy = Math.min(4, filtering);
  grain.needsUpdate = true;
  return grain;
}
export function finish(map?: T.Texture) {
  const ground = !!map;
  if (map) {
    map.generateMipmaps = true;
    map.minFilter = T.LinearMipmapLinearFilter;
    map.magFilter = T.LinearFilter;
    map.anisotropy = filtering;
  }
  const mat = new T.MeshStandardMaterial({
    map: map ?? null,
    vertexColors: !ground,
    side: ground ? T.FrontSide : T.DoubleSide,
    roughness: 0.92,
  });
  mat.customProgramCacheKey = () => (ground ? "kg-ground" : "kg-facade");
  mat.onBeforeCompile = (shader) => {
    if (ground) shader.uniforms.asphalt = { value: asphalt };
    shader.uniforms.grain = { value: noiseMap() };
    const vary =
      "varying vec3 kgPos; varying vec3 kgFace; varying float kgType;\n";
    shader.vertexShader =
      vary +
      (ground ? "" : "attribute float finishId;\n") +
      shader.vertexShader.replace(
        "#include <begin_vertex>",
        `#include <begin_vertex>
 kgPos=position;kgFace=normal;kgType=${ground ? "0.0" : "finishId"};`,
      );
    shader.fragmentShader =
      vary +
      "uniform sampler2D asphalt; uniform sampler2D grain;\n" +
      shader.fragmentShader
        .replace(
          "#include <color_fragment>",
          `#include <color_fragment>
 vec3 p=kgPos-vec3(0.,1400.,0.);
 vec2 st=abs(kgFace.y)>.65?p.xz:vec2(dot(p.xz,normalize(vec2(kgFace.z,-kgFace.x)+.00001)),p.y);
 vec4 grit=texture2D(grain,st*.31);
 float cloud=texture2D(grain,st*.0019).g-.5;
 float mid=texture2D(grain,st*.024).r-.5;
 float kgR=.86;
 float relief=.035;
 float kgMetal=0.;
 ${
   ground
     ? `
 vec3 c=diffuseColor.rgb;
 bool grass=c.g>c.r*1.08;
 bool pavement=c.r>.35;
 bool soil=c.r>c.g*1.8;
 kgR=grass?.98:pavement?.83:soil?.94:.77;
 relief=grass?.17:.062;
 diffuseColor.rgb*=1.+(grit.r-.5)*(grass?.76:.45)+mid*.29+cloud*(grass?.59:.16);
 if(grass)diffuseColor.rgb*=vec3(.79,.89,.71);
 vec3 stone=texture2D(asphalt,st*.165).rgb;
 if(!grass&&!pavement&&!soil)diffuseColor.rgb*=.55+stone*1.73;
 if(pavement&&!soil){
 vec2 grid=mat2(.8,-.6,.6,.8)*st*vec2(4.,8.);
 vec2 brick=grid;brick.x+=mod(floor(brick.y),2.)*.5;
 vec2 joints=abs(fract(brick)-.5);
 float edge=smoothstep(.425,.49,max(joints.x,joints.y));
 float visible=1.-smoothstep(.12,.85,length(fwidth(grid)));
 diffuseColor.rgb*=.92+visible*(.24*(texture2D(grain,(floor(brick)+.5)/256.).g-.5)-edge*.42);
 }
 `
     : `
 diffuseColor.rgb*=1.+(grit.r-.5)*.18+mid*.12+cloud*.13;
 if(kgType==1.){
 vec2 brick=st*vec2(3.6,9.);
 brick.x+=.5*mod(floor(brick.y),2.);
 float seam=min(fract(brick.x)*2.,fract(brick.y));
 float mask=(1.-smoothstep(.025,.085,seam))*(1.-smoothstep(.15,.8,fwidth(brick.y)));
 diffuseColor.rgb*=1.+.42*mask+.25*(texture2D(grain,(floor(brick)+.5)/256.).r-.5);
 }else if(kgType==2.){
 kgMetal=.42;kgR=.48;
 float rib=sin(st.x*40.)*(1.-smoothstep(.02,.14,fwidth(st.x)));
 diffuseColor.rgb*=1.+.27*rib;relief=.09;
 }else if(kgType==3.){
 kgR=.14;relief=0.;
 if(p.x>3170.&&p.x<3670.&&p.z> -455.&&p.z<155.){
   vec3 dir=reflect(normalize(kgPos-cameraPosition),normalize(kgFace));
   float ridge=.06+.034*sin(dir.x*16.)+.014*sin(dir.z*39.);
   float windowSky=smoothstep(ridge-.016,ridge+.02,dir.y);
   vec3 tint=mix(vec3(.025,.048,.048),vec3(.26,.43,.55),windowSky);
   diffuseColor.rgb=mix(diffuseColor.rgb,tint,.65);
 }
 float fresnel=pow(1.-abs(dot(normalize(vViewPosition),normalize(vNormal))),3.);
 diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.49,.66),.18+fresnel*.46+.11*sin(p.y*1.8)+.14*mid);
 }
 `
 }`,
        )
        .replace(
          "#include <roughnessmap_fragment>",
          "float roughnessFactor=clamp(kgR+.12*(grit.g-.5),.07,1.);",
        )
        .replace(
          "#include <metalnessmap_fragment>",
          "float metalnessFactor=kgMetal;",
        )
        .replace(
          "#include <normal_fragment_maps>",
          `#include <normal_fragment_maps>
 normal=normalize(normal+vec3(grit.ba-.5,0.)*relief);`,
        );
  };
  return mat;
}
