attribute vec3 position;
attribute vec2 uv, surface;
uniform float turn;
varying vec2 coords, face;
void main(){
  float c=cos(turn),s=sin(turn);
  vec3 p=vec3(c*position.x+s*position.z,position.y,c*position.z-s*position.x);
  gl_Position=vec4(p.xy*1.76,-p.z,1.+(.147-p.z)*.35);
  coords=uv;
  face=surface;
}
