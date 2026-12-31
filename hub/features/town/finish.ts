import {townLights,lanternShader} from "./evening";
import * as T from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";

// A small studio reflection map gives the face shields, brass and enamel distinct highlights.
// Depth samples are linear because Town and its rooms use orthographic cameras.
export function studio(
  renderer: T.WebGLRenderer,
  scene: T.Scene,
  camera: T.OrthographicCamera,
) {
  const generator = new T.PMREMGenerator(renderer),
    stage = new RoomEnvironment();
  const reflection = generator.fromScene(stage, 0.04);
  stage.dispose();
  generator.dispose();
  scene.environment = reflection.texture;
  scene.environmentIntensity = 0.39;
  const target = new T.WebGLRenderTarget(1, 1, {
    samples: renderer.capabilities.maxSamples >= 4 ? 4 : 0,
    depthTexture: new T.DepthTexture(1, 1),
    type: renderer.extensions.has("EXT_color_buffer_float")
      ? T.HalfFloatType
      : T.UnsignedByteType,
  });
  const pass = new T.Scene(),
    lens = new T.OrthographicCamera(-1, 1, 1, -1, 0, 1);
  const street=townLights();
  const material = new T.ShaderMaterial({
    depthTest: false,
    depthWrite: false,
    uniforms: {
      base: { value: target.texture },
      outside:{value:0},lamps:{value:street.lamps},townView:{value:new T.Matrix4()},
      depth: { value: target.depthTexture },
      span: { value: new T.Vector2() },
      dark: { value: 0 },
      doorway: { value: 0 },
      gallery: { value: new T.Vector3() },
      iris: { value: new T.Vector2() },
    },
    vertexShader: `varying vec2 coord;
  void main(){coord=uv;gl_Position=vec4(position.xy,0.,1.);}`,
    fragmentShader: `varying vec2 coord;
  uniform sampler2D base, depth;
  uniform vec2 span, iris;
  uniform float dark, doorway;
  uniform vec3 gallery;
  ${lanternShader}
  void main(){
    vec3 c=texture2D(base,coord).rgb;
    float z=texture2D(depth,coord).x*99.9;
    float shade=0.;
    vec3 halo=vec3(0.);
    float a=6.28*fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715))));
    vec2 dir=vec2(cos(a),sin(a));
    for(int i=0;i<12;i++){
      float r=.028+.028*float(i);
      vec2 off=dir*r/span;
      float d1=z-texture2D(depth,coord+off).x*99.9;
      float d2=z-texture2D(depth,coord-off).x*99.9;
      float cavity=max(d1+d2-.014,0.)/(r+abs(d1)+abs(d2));
      shade+=cavity*(1.-smoothstep(.36,1.4,max(abs(d1),abs(d2))));
      vec3 glow=texture2D(base,coord+off*1.45).rgb;
      halo+=max(glow-vec3(.84),vec3(0.));
      dir=mat2(-.737,.676,-.676,-.737)*dir;
    }
    // The eaves and the guide stay in focus. Reject foreground samples at
    // the silhouette so the distant scenery cannot smear a flag or an ear.
    float coc=doorway*smoothstep(26.9,31.8,z);
    if(coc>.01){
      vec3 sum=c;
      float weight=1.;
      for(int i=0;i<16;i++){
        vec2 uv=coord+dir*(.062*coc*sqrt((float(i)+.5)/16.))/span;
        float farZ=texture2D(depth,uv).r*99.9;
        float blend=smoothstep(26.6,28.7,farZ);
        sum+=texture2D(base,uv).rgb*blend;
        weight+=blend;
        dir=mat2(-.737,.676,-.676,-.737)*dir;
      }
      c=mix(c,sum/weight,min(1.,coc*2.));
      c=mix(c,vec3(.78,.69,.54),.18*coc);
      shade*=1.-.72*coc;
    }
    // Gallery cuts the near plane past the foreground lamps. Reconstruct
    // view depth before separating the wall from the print at 25 units.
    float behind=gallery.y+z*gallery.z/99.9;
    float falloff=gallery.x*smoothstep(25.38,27.6,behind);
    if (falloff>.01) {
      vec3 sum=c;
      float weight=1.;
      for(int i=0;i<12;i++){
        vec2 uv=coord+dir*(.019*falloff*sqrt((float(i)+.5)/12.))*min(span.x,span.y)/span;
        float sampleZ=gallery.y+texture2D(depth,uv).r*gallery.z;
        float accept=smoothstep(25.34,25.77,sampleZ);
        sum+=texture2D(base,uv).rgb*accept;
        weight+=accept;
        dir=mat2(-.737,.676,-.676,-.737)*dir;
      }
      c=mix(c,sum/weight,falloff);
      c=mix(c,vec3(.043,.022,.034),falloff*.56);
      shade*=1.-falloff*.66;
      halo*=1.-falloff;
    }
    c*=1.-min(.54,shade*.083)*vec3(.87,1.,1.);
    if(outside>.5 && dark>.01){
      vec4 wp=townView*vec4(coord*2.-1.,z*(2./99.9)-1.,1.);
      c=lamplight(c,wp.xyz/wp.w,dark);
    }
    c+=halo*(outside>.5 ? .026*(1.-dark) : .026+.061*dark);
    c=mix(c,c*vec3(1.04,1.,.957),.68);
    vec2 delta=coord-.5;
    c*=1.-.25*dot(delta,delta);
    c=mix(c,vec3(dot(c,vec3(.25,.65,.1))),-.09);
    vec3 peaks=max(c-.64,vec3(0.));
    c=min(c,vec3(.64))+.36*(1.-exp(-peaks/.36));
    if(iris.x>0.){
      // Equal physical radii on landscape and portrait. A brass inlay
      // follows the opening, with a different cut for each facade.
      vec2 scale=span/length(span);
      vec2 p=delta*scale;
      vec2 q=abs(p);
      float d=length(p);
      vec3 velvet=vec3(.065,.048,.083);
      if(iris.y==1.){
        d=length(vec2(p.x,max(p.y,0.)))+max(0.,-p.y-abs(p.x));
        velvet=vec3(.026,.073,.055);
      }else if(iris.y==2.){
        d=mix(max(q.x,q.y),d,.29);
        velvet=vec3(.103,.045,.031);
      }else if(iris.y==3.){
        d*=1.+.054*cos(8.*atan(p.y,p.x+.00001));
        velvet=vec3(.092,.031,.073);
      }else if(iris.y==4.){
        d=mix(d,(q.x+q.y)*.7071,.72);
        velvet=vec3(.022,.043,.092);
      }
      float edge=d-mix(.58,-.048,iris.x);
      vec3 cloth=velvet*(1.35-length(p));
      float gold=1.-smoothstep(.001,.003,abs(edge-.013));
      cloth+=vec3(.77,.46,.155)*gold*(.7+p.y*.45);
      c=mix(c,cloth,smoothstep(-.009,.009,edge));
      // Tiny enamel Tofu pin hides the last few pixels at the cut.
      float pin=smoothstep(.91,.999,iris.x);
      vec2 face=p/max(.001,min(scale.x,scale.y))*(1.25-.25*pin);
      float badge=length(max(abs(face)-vec2(.021,.014),0.));
      float eyes=length(vec2(abs(face.x)-.014,face.y*.66));
      vec3 enamel=mix(vec3(1.,.28,.057),vec3(1.,.84,.53),smoothstep(.023,.025,badge));
      enamel=mix(enamel,vec3(1.,.97,.83),1.-smoothstep(.007,.009,eyes));
      c=mix(c,enamel,pin*(1.-smoothstep(.027,.029,badge)));
    }
    gl_FragColor=vec4(max(c,vec3(0.)),1.);
    #include <colorspace_fragment>
  }`,
  });
  const plane = new T.PlaneGeometry(2, 2);
  pass.add(new T.Mesh(plane, material));
  return {
    close(mask:number,place:number){
      // Reuse the last interior render while its geometry is disposed.
      material.uniforms.iris.value.set(mask,place);
      renderer.render(pass,lens);
    },
    render(dark: number, doorway=0, mask=0, place=-1, gallery=0, town?:T.Group[]) {
      material.uniforms.gallery.value.set(gallery,camera.near,camera.far-camera.near);
      material.uniforms.iris.value.set(mask,place);
      material.uniforms.doorway.value=doorway;
      target.setSize(renderer.domElement.width, renderer.domElement.height);
      material.uniforms.span.value.set(camera.right * 2, camera.top * 2);
      material.uniforms.dark.value = dark;
      renderer.setRenderTarget(target);
      renderer.render(scene, camera);
      material.uniforms.outside.value=town?1:0;
      if(town && dark>.01){
        street.locate(town);
        material.uniforms.townView.value.multiplyMatrices(camera.matrixWorld,camera.projectionMatrixInverse);
      }
      renderer.setRenderTarget(null);
      renderer.render(pass, lens);
    },
    dispose() {
      target.dispose();
      material.dispose();
      plane.dispose();
      reflection.dispose();
    },
  };
}

export function grain(kind: "oak" | "felt" | "ceramic") {
  const n = 128,
    data = new Uint8Array(n * n * 4);
  let seed = 48;
  for (let i = 0; i < n * n; i++) {
    const u = ((i % n) / n) * Math.PI * 2,
      v = (Math.floor(i / n) / n) * Math.PI * 2;
    seed = (seed * 16807) % 2147483647;
    const noise = seed / 2147483647 - 0.5;
    const waves = Math.sin(
      v * 15 + 2 * Math.sin(u + v) + 0.62 * Math.sin(u * 4 + v * 3),
    );
    const h =
      kind === "oak"
        ? waves * 17 + Math.sin(2 * v + Math.cos(u)) * 7 + noise * 9
        : kind === "felt"
          ? noise * 46 + 8 * Math.sin(42 * u) * Math.cos(42 * v)
          : noise * 12;
    data.fill(Math.min(255, Math.floor(234 + h)), i * 4, i * 4 + 3);
    data[i * 4 + 3] = 255;
  }
  const map = new T.DataTexture(data, n, n);
  map.wrapS = map.wrapT = T.RepeatWrapping;
  map.generateMipmaps = true;
  map.minFilter = T.LinearMipMapLinearFilter;
  map.magFilter = T.LinearFilter;
  map.needsUpdate = true;
  return map;
}
