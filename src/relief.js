export function makeRelief(T,ground){
 const m=new T.MeshBasicMaterial({side:T.DoubleSide})
 m.onBeforeCompile=s=>{
  s.vertexShader='varying float heightM;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nheightM=position.y;')
  s.fragmentShader='varying float heightM;\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float y=heightM;
    vec3 c=mix(vec3(.13,.43,.53),vec3(.41,.67,.46),smoothstep(4.,12.,y));
    c=mix(c,vec3(.77,.76,.40),smoothstep(12.,26.,y));
    c=mix(c,vec3(.54,.30,.14),smoothstep(26.,54.,y));
    c=mix(c,vec3(1.,.87,.68),smoothstep(54.,69.,y));
    float d=abs(fract(y/5.+.5)-.5)*5.;
    float slope=fwidth(y);
    c*=1.-.44*(1.-smoothstep(.0,max(.018,slope*1.3),d))*smoothstep(.002,.04,slope);
    diffuseColor.rgb=c;`)
 }
 return new T.Mesh(ground,m)
}
