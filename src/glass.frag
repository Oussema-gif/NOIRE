precision highp float;
uniform sampler2D glass;
uniform float turn,light;
varying vec2 coords,face;
void main(){
  vec4 tex=texture2D(glass,coords);
  if(tex.a<.3) discard;
  float facing=cos(face.y+turn);
  float edge=1.-abs(facing);
  float angle=coords.x+.14*coords.y+turn*.32;
  float beam=exp(-65.*pow(abs(angle-light),2.));
  float key=pow(max(0.,cos(face.y+turn-.65)),45.);
  vec3 col=tex.rgb*(1.-.27*edge);
  if(face.x>.5 && face.x<1.5) col*=.77;
  col+=vec3(1.,.88,.73)*(beam*(.09+.24*edge)+key*.09+edge*edge*.08);
  gl_FragColor=vec4(col,1.);
}
