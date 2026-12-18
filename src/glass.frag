precision highp float;
uniform sampler2D glass;
uniform float turn,light;
varying vec2 coords,face;
void main(){
  vec4 tex=texture2D(glass,coords);
  if(tex.a<.3) discard;
  float facing=cos(face.y);
  float edge=1.-abs(facing);
  float angle=coords.x+.14*coords.y+.16*sin(2.*turn);
  float beam=exp(-65.*pow(abs(angle-light),2.));
  float key=pow(max(0.,cos(face.y-.65)),45.);
  vec3 col=tex.rgb*(1.-.27*edge);
  if(face.x>.5 && face.x<1.5) col*=.77;
  col+=vec3(1.,.88,.73)*(beam*(.09+.24*edge)+key*.09+edge*edge*.08);
  float bevel = smoothstep(1.04, 1.56, abs(turn));
  vec3 crystal = vec3(1.,.89,.75) * (dot(col, vec3(.26,.58,.16)) * .92 + .19);
  if(face.x < 1.5) col = mix(col, crystal, bevel);
  gl_FragColor=vec4(col,1.);
}
