// World-space sampling continues across wall segments without resetting each step.
export function photographicSurface(material,underlay){
 material.onBeforeCompile=shader=>{
  shader.uniforms.archiveUnderlay={value:underlay};
  shader.vertexShader='varying vec3 vArchivePosition;\n'+shader.vertexShader;
  shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',`vec4 archivePosition=vec4(transformed,1.0);
#ifdef USE_INSTANCING
archivePosition=instanceMatrix*archivePosition;
#endif
vArchivePosition=(modelMatrix*archivePosition).xyz;
#include <project_vertex>`);
  shader.fragmentShader=`uniform sampler2D archiveUnderlay;
varying vec3 vArchivePosition;
vec2 archiveOffset(vec2 cell){return fract(sin(vec2(dot(cell,vec2(127.1,311.7)),dot(cell,vec2(269.5,183.3))))*43758.5453);}
vec4 archiveSample(sampler2D photograph,vec2 uv){
 vec2 p=uv/1.6,cell=floor(p),f=fract(p);f=f*f*(3.0-2.0*f);
 vec4 a=texture2D(photograph,uv+archiveOffset(cell));
 vec4 b=texture2D(photograph,uv+archiveOffset(cell+vec2(1,0)));
 vec4 c=texture2D(photograph,uv+archiveOffset(cell+vec2(0,1)));
 vec4 d=texture2D(photograph,uv+archiveOffset(cell+vec2(1,1)));
 return mix(mix(a,b,f.x),mix(c,d,f.x),f.y);
}
`+shader.fragmentShader;
  shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',`#ifdef USE_MAP
vec2 archiveUv=vec2(vArchivePosition.x+vArchivePosition.z,vArchivePosition.y)/2.8;
vec4 sampledDiffuseColor=archiveSample(map,archiveUv);
float wear=smoothstep(.05,.85,sin(vArchivePosition.x*.29+sin(vArchivePosition.z*.23))*sin(vArchivePosition.y*.57+vArchivePosition.z*.19));
sampledDiffuseColor=mix(sampledDiffuseColor,archiveSample(archiveUnderlay,archiveUv*.83+vec2(.23,.47)),wear*.38);
float patina=sin(vArchivePosition.x*.31+sin(vArchivePosition.z*.24))*sin(vArchivePosition.y*.47+vArchivePosition.z*.13);
diffuseColor*=sampledDiffuseColor*vec4(vec3(.96+patina*.04),1.0);
#endif`);
 };
 material.customProgramCacheKey=()=> 'continuous-photographic-patina-1';
 return material;
}
