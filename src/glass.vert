attribute vec3 position;
attribute vec2 uv, surface;
uniform float turn;
varying vec2 coords, face;
void main(){
  // The rim already contains perspective from the front plate. Ease that
  // projection back to center at the cut, where both sides share one cylinder.
  float yaw = surface.x > 1.5 ? turn*(1.-smoothstep(.24,1.39,abs(turn))) : turn;
  float c=cos(yaw),s=sin(yaw);
  vec3 p=vec3(c*position.x+s*position.z,position.y,c*position.z-s*position.x);
  gl_Position=vec4(p.xy*1.76,-p.z,1.+(.147-p.z)*.35);
  coords=uv;
  face=vec2(surface.x,surface.y+yaw);
}
