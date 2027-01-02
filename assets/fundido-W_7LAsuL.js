var e=`
float tramaDe(vec2 p) {
  return fract(52.9829189 * fract(dot(p, vec2(0.06711056, 0.00583715))));
}`;function t(t,n){let r=t.clone(),i=t.customProgramCacheKey(),a=n.papel!==`unica`&&n.hasta!==void 0;return r.onBeforeCompile=(r,i)=>{t.onBeforeCompile(r,i),r.vertexShader=r.vertexShader.replace(`#include <common>`,`#include <common>\n${a?`varying float vFunde;`:``}`).replace(`#include <project_vertex>`,`{
        vec3 fO = (modelMatrix * vec4(instanceMatrix[3].xyz, 1.0)).xyz;
        float fD = distance(fO, cameraPosition);
        float fT = length(instanceMatrix[0].xyz);
        ${a?`float fL = ${n.hasta};
        vFunde = 1.0 - smoothstep(fL - ${(n.banda??30).toFixed(1)}, fL, fD);
        ${n.papel===`cerca`?`if (vFunde <= 0.0) transformed *= 0.0;`:`if (vFunde >= 1.0) transformed *= 0.0;`}`:``}
        ${n.seVe?`float fV = ${n.seVe} * (0.8 + 0.2 * fract(sin(dot(fO.xz, vec2(12.9898, 78.233))) * 43758.5453));\ntransformed *= 1.0 - smoothstep(fV * 0.75, fV, fD);`:``}
      }
      #include <project_vertex>`),a&&(r.fragmentShader=r.fragmentShader.replace(`#include <common>`,`#include <common>\nvarying float vFunde;\n${e}`).replace(`#include <map_fragment>`,`if (1.0 - tramaDe(gl_FragCoord.xy) ${n.papel===`cerca`?`>`:`<=`} vFunde) discard;\n#include <map_fragment>`))},r.customProgramCacheKey=()=>`${i}|fundido|${JSON.stringify(n)}`,r}export{t as n,e as t};