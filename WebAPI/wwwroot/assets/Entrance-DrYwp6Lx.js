import{n as e,r as t,s as n,t as m}from"./index-DyjhOn1S.js";import{$ as i,A as a,B as o,C as s,E as c,F as l,G as u,I,J,K,L as r,M,N as ee,O as te,P,R as ne,S,T as re,U,V,Y,_,a as x,at as C,b,c as T,ct as E,d,et as O,f,g,h,i as A,it as N,j,k,l as ie,lt,m as oe,n as se,nt as ce,o as D,ot,p,r as ue,rt,s as et,st as R,t as nt,tt,u as de,ut as z,v as it,w as at,y as le,z as st}from"./extends-CcSQygkv.js";var B=n(t()),y=n(t(),1),ct=e=>e===Object(e)&&!Array.isArray(e)&&typeof e!=`function`;function H(e,t){let n=D(e=>e.gl),r=x(O,ct(e)?Object.values(e):e);return B.useLayoutEffect(()=>{t?.(r)},[t]),B.useEffect(()=>{if(`initTexture`in n){let e=[];Array.isArray(r)?e=r:r instanceof i?e=[r]:ct(r)&&(e=Object.values(r)),e.forEach(e=>{e instanceof i&&n.initTexture(e)})}},[n,r]),B.useMemo(()=>{if(ct(e)){let t={},n=0;for(let i in e)t[i]=r[n++];return t}return r},[e,r])}H.preload=e=>x.preload(O,e),H.clear=e=>x.clear(O,e);var ae=parseInt(`188`.replace(/\D+/g,``)),ut=class extends Y{constructor(e=new R){super({uniforms:{inputBuffer:new N(null),depthBuffer:new N(null),resolution:new N(new R),texelSize:new N(new R),halfTexelSize:new N(new R),kernel:new N(0),scale:new N(1),cameraNear:new N(0),cameraFar:new N(1),minDepthThreshold:new N(0),maxDepthThreshold:new N(1),depthScale:new N(0),depthToBlurRatioBias:new N(.25)},fragmentShader:`#include <common>
        #include <dithering_pars_fragment>      
        uniform sampler2D inputBuffer;
        uniform sampler2D depthBuffer;
        uniform float cameraNear;
        uniform float cameraFar;
        uniform float minDepthThreshold;
        uniform float maxDepthThreshold;
        uniform float depthScale;
        uniform float depthToBlurRatioBias;
        varying vec2 vUv;
        varying vec2 vUv0;
        varying vec2 vUv1;
        varying vec2 vUv2;
        varying vec2 vUv3;

        void main() {
          float depthFactor = 0.0;
          
          #ifdef USE_DEPTH
            vec4 depth = texture2D(depthBuffer, vUv);
            depthFactor = smoothstep(minDepthThreshold, maxDepthThreshold, 1.0-(depth.r * depth.a));
            depthFactor *= depthScale;
            depthFactor = max(0.0, min(1.0, depthFactor + 0.25));
          #endif
          
          vec4 sum = texture2D(inputBuffer, mix(vUv0, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv1, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv2, vUv, depthFactor));
          sum += texture2D(inputBuffer, mix(vUv3, vUv, depthFactor));
          gl_FragColor = sum * 0.25 ;

          #include <dithering_fragment>
          #include <tonemapping_fragment>
          #include <${ae>=154?`colorspace_fragment`:`encodings_fragment`}>
        }`,vertexShader:`uniform vec2 texelSize;
        uniform vec2 halfTexelSize;
        uniform float kernel;
        uniform float scale;
        varying vec2 vUv;
        varying vec2 vUv0;
        varying vec2 vUv1;
        varying vec2 vUv2;
        varying vec2 vUv3;

        void main() {
          vec2 uv = position.xy * 0.5 + 0.5;
          vUv = uv;

          vec2 dUv = (texelSize * vec2(kernel) + halfTexelSize) * scale;
          vUv0 = vec2(uv.x - dUv.x, uv.y + dUv.y);
          vUv1 = vec2(uv.x + dUv.x, uv.y + dUv.y);
          vUv2 = vec2(uv.x + dUv.x, uv.y - dUv.y);
          vUv3 = vec2(uv.x - dUv.x, uv.y - dUv.y);

          gl_Position = vec4(position.xy, 1.0, 1.0);
        }`,blending:0,depthWrite:!1,depthTest:!1}),this.toneMapped=!1,this.setTexelSize(e.x,e.y),this.kernel=new Float32Array([0,1,2,2,3])}setTexelSize(e,t){this.uniforms.texelSize.value.set(e,t),this.uniforms.halfTexelSize.value.set(e,t).multiplyScalar(.5)}setResolution(e){this.uniforms.resolution.value.copy(e)}},dt=class{constructor({gl:e,resolution:t,width:n=500,height:r=500,minDepthThreshold:i=0,maxDepthThreshold:a=1,depthScale:o=0,depthToBlurRatioBias:l=.25}){this.renderToScreen=!1,this.renderTargetA=new z(t,t,{minFilter:c,magFilter:c,stencilBuffer:!1,depthBuffer:!1,type:s}),this.renderTargetB=this.renderTargetA.clone(),this.convolutionMaterial=new ut,this.convolutionMaterial.setTexelSize(1/n,1/r),this.convolutionMaterial.setResolution(new R(n,r)),this.scene=new J,this.camera=new d,this.convolutionMaterial.uniforms.minDepthThreshold.value=i,this.convolutionMaterial.uniforms.maxDepthThreshold.value=a,this.convolutionMaterial.uniforms.depthScale.value=o,this.convolutionMaterial.uniforms.depthToBlurRatioBias.value=l,this.convolutionMaterial.defines.USE_DEPTH=o>0;let u=new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),I=new Float32Array([0,0,2,0,0,2]),K=new de;K.setAttribute(`position`,new ie(u,3)),K.setAttribute(`uv`,new ie(I,2)),this.screen=new j(K,this.convolutionMaterial),this.screen.frustumCulled=!1,this.scene.add(this.screen)}render(e,t,n){let r=this.scene,i=this.camera,a=this.renderTargetA,o=this.renderTargetB,s=this.convolutionMaterial,c=s.uniforms;c.depthBuffer.value=t.depthTexture;let l=s.kernel,u=t,I,J,K;for(J=0,K=l.length-1;J<K;++J)I=J&1?o:a,c.kernel.value=l[J],c.inputBuffer.value=u.texture,e.setRenderTarget(I),e.render(r,i),u=I;c.kernel.value=l[J],c.inputBuffer.value=u.texture,e.setRenderTarget(this.renderToScreen?null:n),e.render(r,i)}},en=class extends l{constructor(e={}){super(e),this._tDepth={value:null},this._distortionMap={value:null},this._tDiffuse={value:null},this._tDiffuseBlur={value:null},this._textureMatrix={value:null},this._hasBlur={value:!1},this._mirror={value:0},this._mixBlur={value:0},this._blurStrength={value:.5},this._minDepthThreshold={value:.9},this._maxDepthThreshold={value:1},this._depthScale={value:0},this._depthToBlurRatioBias={value:.25},this._distortion={value:1},this._mixContrast={value:1},this.setValues(e)}onBeforeCompile(e){var t;(t=e.defines)!=null&&t.USE_UV||(e.defines.USE_UV=``),e.uniforms.hasBlur=this._hasBlur,e.uniforms.tDiffuse=this._tDiffuse,e.uniforms.tDepth=this._tDepth,e.uniforms.distortionMap=this._distortionMap,e.uniforms.tDiffuseBlur=this._tDiffuseBlur,e.uniforms.textureMatrix=this._textureMatrix,e.uniforms.mirror=this._mirror,e.uniforms.mixBlur=this._mixBlur,e.uniforms.mixStrength=this._blurStrength,e.uniforms.minDepthThreshold=this._minDepthThreshold,e.uniforms.maxDepthThreshold=this._maxDepthThreshold,e.uniforms.depthScale=this._depthScale,e.uniforms.depthToBlurRatioBias=this._depthToBlurRatioBias,e.uniforms.distortion=this._distortion,e.uniforms.mixContrast=this._mixContrast,e.vertexShader=`
        uniform mat4 textureMatrix;
        varying vec4 my_vUv;
      ${e.vertexShader}`,e.vertexShader=e.vertexShader.replace(`#include <project_vertex>`,`#include <project_vertex>
        my_vUv = textureMatrix * vec4( position, 1.0 );
        gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );`),e.fragmentShader=`
        uniform sampler2D tDiffuse;
        uniform sampler2D tDiffuseBlur;
        uniform sampler2D tDepth;
        uniform sampler2D distortionMap;
        uniform float distortion;
        uniform float cameraNear;
			  uniform float cameraFar;
        uniform bool hasBlur;
        uniform float mixBlur;
        uniform float mirror;
        uniform float mixStrength;
        uniform float minDepthThreshold;
        uniform float maxDepthThreshold;
        uniform float mixContrast;
        uniform float depthScale;
        uniform float depthToBlurRatioBias;
        varying vec4 my_vUv;
        ${e.fragmentShader}`,e.fragmentShader=e.fragmentShader.replace(`#include <emissivemap_fragment>`,`#include <emissivemap_fragment>

      float distortionFactor = 0.0;
      #ifdef USE_DISTORTION
        distortionFactor = texture2D(distortionMap, vUv).r * distortion;
      #endif

      vec4 new_vUv = my_vUv;
      new_vUv.x += distortionFactor;
      new_vUv.y += distortionFactor;

      vec4 base = texture2DProj(tDiffuse, new_vUv);
      vec4 blur = texture2DProj(tDiffuseBlur, new_vUv);

      vec4 merge = base;

      #ifdef USE_NORMALMAP
        vec2 normal_uv = vec2(0.0);
        vec4 normalColor = texture2D(normalMap, vUv * normalScale);
        vec3 my_normal = normalize( vec3( normalColor.r * 2.0 - 1.0, normalColor.b,  normalColor.g * 2.0 - 1.0 ) );
        vec3 coord = new_vUv.xyz / new_vUv.w;
        normal_uv = coord.xy + coord.z * my_normal.xz * 0.05;
        vec4 base_normal = texture2D(tDiffuse, normal_uv);
        vec4 blur_normal = texture2D(tDiffuseBlur, normal_uv);
        merge = base_normal;
        blur = blur_normal;
      #endif

      float depthFactor = 0.0001;
      float blurFactor = 0.0;

      #ifdef USE_DEPTH
        vec4 depth = texture2DProj(tDepth, new_vUv);
        depthFactor = smoothstep(minDepthThreshold, maxDepthThreshold, 1.0-(depth.r * depth.a));
        depthFactor *= depthScale;
        depthFactor = max(0.0001, min(1.0, depthFactor));

        #ifdef USE_BLUR
          blur = blur * min(1.0, depthFactor + depthToBlurRatioBias);
          merge = merge * min(1.0, depthFactor + 0.5);
        #else
          merge = merge * depthFactor;
        #endif

      #endif

      float reflectorRoughnessFactor = roughness;
      #ifdef USE_ROUGHNESSMAP
        vec4 reflectorTexelRoughness = texture2D( roughnessMap, vUv );
        reflectorRoughnessFactor *= reflectorTexelRoughness.g;
      #endif

      #ifdef USE_BLUR
        blurFactor = min(1.0, mixBlur * reflectorRoughnessFactor);
        merge = mix(merge, blur, blurFactor);
      #endif

      vec4 newMerge = vec4(0.0, 0.0, 0.0, 1.0);
      newMerge.r = (merge.r - 0.5) * mixContrast + 0.5;
      newMerge.g = (merge.g - 0.5) * mixContrast + 0.5;
      newMerge.b = (merge.b - 0.5) * mixContrast + 0.5;

      diffuseColor.rgb = diffuseColor.rgb * ((1.0 - min(1.0, mirror)) + newMerge.rgb * mixStrength);
      `)}get tDiffuse(){return this._tDiffuse.value}set tDiffuse(e){this._tDiffuse.value=e}get tDepth(){return this._tDepth.value}set tDepth(e){this._tDepth.value=e}get distortionMap(){return this._distortionMap.value}set distortionMap(e){this._distortionMap.value=e}get tDiffuseBlur(){return this._tDiffuseBlur.value}set tDiffuseBlur(e){this._tDiffuseBlur.value=e}get textureMatrix(){return this._textureMatrix.value}set textureMatrix(e){this._textureMatrix.value=e}get hasBlur(){return this._hasBlur.value}set hasBlur(e){this._hasBlur.value=e}get mirror(){return this._mirror.value}set mirror(e){this._mirror.value=e}get mixBlur(){return this._mixBlur.value}set mixBlur(e){this._mixBlur.value=e}get mixStrength(){return this._blurStrength.value}set mixStrength(e){this._blurStrength.value=e}get minDepthThreshold(){return this._minDepthThreshold.value}set minDepthThreshold(e){this._minDepthThreshold.value=e}get maxDepthThreshold(){return this._maxDepthThreshold.value}set maxDepthThreshold(e){this._maxDepthThreshold.value=e}get depthScale(){return this._depthScale.value}set depthScale(e){this._depthScale.value=e}get depthToBlurRatioBias(){return this._depthToBlurRatioBias.value}set depthToBlurRatioBias(e){this._depthToBlurRatioBias.value=e}get distortion(){return this._distortion.value}set distortion(e){this._distortion.value=e}get mixContrast(){return this._mixContrast.value}set mixContrast(e){this._mixContrast.value=e}},tn=B.forwardRef(({mixBlur:e=0,mixStrength:t=1,resolution:n=256,blur:r=[0,0],minDepthThreshold:i=.9,maxDepthThreshold:o=1,depthScale:l=0,depthToBlurRatioBias:u=.25,mirror:I=0,distortion:J=1,mixContrast:K=1,distortionMap:m,reflectorOffset:M=0,...ee},te)=>{ue({MeshReflectorMaterialImpl:en});let P=D(({gl:e})=>e),S=D(({camera:e})=>e),re=D(({scene:e})=>e);r=Array.isArray(r)?r:[r,r];let U=r[0]+r[1]>0,V=r[0],Y=r[1],_=B.useRef(null);B.useImperativeHandle(te,()=>_.current,[]);let[x]=B.useState(()=>new st),[C]=B.useState(()=>new E),[b]=B.useState(()=>new E),[T]=B.useState(()=>new E),[d]=B.useState(()=>new a),[O]=B.useState(()=>new E(0,0,-1)),[f]=B.useState(()=>new lt),[g]=B.useState(()=>new E),[h]=B.useState(()=>new E),[N]=B.useState(()=>new lt),[j]=B.useState(()=>new a),[k]=B.useState(()=>new ne),ie=B.useCallback(()=>{var e;let t=_.current.parent||((e=_.current)==null||(e=e.__r3f.parent)==null?void 0:e.object);if(!t||(b.setFromMatrixPosition(t.matrixWorld),T.setFromMatrixPosition(S.matrixWorld),d.extractRotation(t.matrixWorld),C.set(0,0,1),C.applyMatrix4(d),b.addScaledVector(C,M),g.subVectors(b,T),g.dot(C)>0))return;g.reflect(C).negate(),g.add(b),d.extractRotation(S.matrixWorld),O.set(0,0,-1),O.applyMatrix4(d),O.add(T),h.subVectors(b,O),h.reflect(C).negate(),h.add(b),k.position.copy(g),k.up.set(0,1,0),k.up.applyMatrix4(d),k.up.reflect(C),k.lookAt(h),k.far=S.far,k.updateMatrixWorld(),k.projectionMatrix.copy(S.projectionMatrix),j.set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1),j.multiply(k.projectionMatrix),j.multiply(k.matrixWorldInverse),j.multiply(t.matrixWorld),x.setFromNormalAndCoplanarPoint(C,b),x.applyMatrix4(k.matrixWorldInverse),f.set(x.normal.x,x.normal.y,x.normal.z,x.constant);let n=k.projectionMatrix;N.x=(Math.sign(f.x)+n.elements[8])/n.elements[0],N.y=(Math.sign(f.y)+n.elements[9])/n.elements[5],N.z=-1,N.w=(1+n.elements[10])/n.elements[14],f.multiplyScalar(2/f.dot(N)),n.elements[2]=f.x,n.elements[6]=f.y,n.elements[10]=f.z+1,n.elements[14]=f.w},[S,M]),[oe,se,ce,p]=B.useMemo(()=>{let r={minFilter:c,magFilter:c,type:s},a=new z(n,n,r);a.depthBuffer=!0,a.depthTexture=new le(n,n),a.depthTexture.format=it,a.depthTexture.type=ot;let M=new z(n,n,r);return[a,M,new dt({gl:P,resolution:n,width:V,height:Y,minDepthThreshold:i,maxDepthThreshold:o,depthScale:l,depthToBlurRatioBias:u}),{mirror:I,textureMatrix:j,mixBlur:e,tDiffuse:a.texture,tDepth:a.depthTexture,tDiffuseBlur:M.texture,hasBlur:U,mixStrength:t,minDepthThreshold:i,maxDepthThreshold:o,depthScale:l,depthToBlurRatioBias:u,distortion:J,distortionMap:m,mixContrast:K,"defines-USE_BLUR":U?``:void 0,"defines-USE_DEPTH":l>0?``:void 0,"defines-USE_DISTORTION":m?``:void 0}]},[P,V,Y,j,n,I,U,e,t,i,o,l,u,J,m,K]);return A(()=>{var e;let t=_.current.parent||((e=_.current)==null||(e=e.__r3f.parent)==null?void 0:e.object);if(!t)return;t.visible=!1;let n=P.xr.enabled,r=P.shadowMap.autoUpdate;ie(),P.xr.enabled=!1,P.shadowMap.autoUpdate=!1,P.setRenderTarget(oe),P.state.buffers.depth.setMask(!0),P.autoClear||P.clear(),P.render(re,k),U&&ce.render(P,oe,se),P.xr.enabled=n,P.shadowMap.autoUpdate=r,t.visible=!0,P.setRenderTarget(null)}),B.createElement(`meshReflectorMaterialImpl`,nt({attach:`material`,key:`key`+p[`defines-USE_BLUR`]+p[`defines-USE_DEPTH`]+p[`defines-USE_DISTORTION`],ref:_},p,ee))}),nn=class extends J{constructor(){super(),this.name=`RoomEnvironment`,this.position.y=-3.5;let e=new T;e.deleteAttribute(`uv`);let t=new l({side:1}),n=new l,r=new V(0xffffff,900,28,2);r.position.set(.418,16.199,.3),this.add(r);let i=new j(e,t);i.position.set(-.757,13.219,.717),i.scale.set(31.713,28.305,28.591),this.add(i);let a=new at(e,n,6),o=new I;o.position.set(-10.906,2.009,1.846),o.rotation.set(0,-.195,0),o.scale.set(2.328,7.905,4.651),o.updateMatrix(),a.setMatrixAt(0,o.matrix),o.position.set(-5.607,-.754,-.758),o.rotation.set(0,.994,0),o.scale.set(1.97,1.534,3.955),o.updateMatrix(),a.setMatrixAt(1,o.matrix),o.position.set(6.167,.857,7.803),o.rotation.set(0,.561,0),o.scale.set(3.927,6.285,3.687),o.updateMatrix(),a.setMatrixAt(2,o.matrix),o.position.set(-2.017,.018,6.124),o.rotation.set(0,.333,0),o.scale.set(2.002,4.566,2.064),o.updateMatrix(),a.setMatrixAt(3,o.matrix),o.position.set(2.291,-.756,-2.621),o.rotation.set(0,-.286,0),o.scale.set(1.546,1.552,1.496),o.updateMatrix(),a.setMatrixAt(4,o.matrix),o.position.set(-2.193,-.369,-5.547),o.rotation.set(0,.516,0),o.scale.set(3.875,3.487,2.986),o.updateMatrix(),a.setMatrixAt(5,o.matrix),this.add(a);let s=new j(e,v(50));s.position.set(-16.116,14.37,8.208),s.scale.set(.1,2.428,2.739),this.add(s);let c=new j(e,v(50));c.position.set(-16.109,18.021,-8.207),c.scale.set(.1,2.425,2.751),this.add(c);let u=new j(e,v(17));u.position.set(14.904,12.198,-1.832),u.scale.set(.15,4.265,6.331),this.add(u);let J=new j(e,v(43));J.position.set(-.462,8.89,14.52),J.scale.set(4.38,5.441,.088),this.add(J);let K=new j(e,v(20));K.position.set(3.235,11.486,-12.541),K.scale.set(2.5,2,.1),this.add(K);let m=new j(e,v(100));m.position.set(0,20,0),m.scale.set(1,.1,1),this.add(m)}dispose(){super.dispose();let e=new Set;this.traverse(t=>{t.isMesh&&(e.add(t.geometry),e.add(t.material))});for(let t of e)t.dispose()}};function v(e){return new ee({color:0,emissive:0xffffff,emissiveIntensity:e})}var W={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform float opacity;

		uniform sampler2D tDiffuse;

		varying vec2 vUv;

		void main() {

			vec4 texel = texture2D( tDiffuse, vUv );
			gl_FragColor = opacity * texel;


		}`},G=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},rn=new r(-1,1,1,-1,0,1),an=new class extends de{constructor(){super(),this.setAttribute(`position`,new b([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new b([0,2,0,0,2,0],2))}},on=class{constructor(e){this._mesh=new j(an,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,rn)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},sn=class extends G{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof Y?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=C.clone(e.uniforms),this.material=new Y({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new on(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},cn=class extends G{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},ln=class extends G{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},un=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new R);this._width=n.width,this._height=n.height,t=new z(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:s}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new sn(W),this.copyPass.material.blending=0,this.timer=new tt}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}cn!==void 0&&(r instanceof cn?n=!0:r instanceof ln&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new R);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},dn=class extends G{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new h}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},er={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new h(0)},defaultOpacity:{value:0}},vertexShader:`

		varying vec2 vUv;

		void main() {

			vUv = uv;

			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		uniform sampler2D tDiffuse;
		uniform vec3 defaultColor;
		uniform float defaultOpacity;
		uniform float luminosityThreshold;
		uniform float smoothWidth;

		varying vec2 vUv;

		void main() {

			vec4 texel = clamp( texture2D( tDiffuse, vUv ), 0.0, 65504.0 ); // clamp to the half float range to prevent NaN, negative and infinite values from propagating

			float v = luminance( texel.xyz );

			vec4 outputColor = vec4( defaultColor.rgb, defaultOpacity );

			float alpha = smoothstep( luminosityThreshold, luminosityThreshold + smoothWidth, v );

			gl_FragColor = mix( outputColor, texel, alpha );

		}`},tr=class e extends G{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new R(256,256):new R(e.x,e.y),this.clearColor=new h(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new z(i,a,{type:s,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new z(i,a,{type:s,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new z(i,a,{type:s,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=er;this.highPassUniforms=C.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new Y({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let c=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(c[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new R(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let l=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=l,this.bloomTintColors=[new E(1,1,1),new E(1,1,1),new E(1,1,1),new E(1,1,1),new E(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=C.clone(W.uniforms),this.blendMaterial=new Y({uniforms:this.copyUniforms,vertexShader:W.vertexShader,fragmentShader:W.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new h,this._oldClearAlpha=1,this._basic=new M,this._fsQuad=new on(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new R(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?t.setRenderTarget(null):t.setRenderTarget(r),this._fsQuad.render(t),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new Y({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new R(.5,.5)},direction:{value:new R(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				#include <common>

				varying vec2 vUv;

				uniform sampler2D colorTexture;
				uniform vec2 invSize;
				uniform vec2 direction;
				uniform float centerWeight;
				uniform float gaussianOffsets[KERNEL_PAIRS];
				uniform float gaussianWeights[KERNEL_PAIRS];

				void main() {

					vec3 diffuseSum = texture2D( colorTexture, vUv ).rgb * centerWeight;

					for ( int i = 0; i < KERNEL_PAIRS; i ++ ) {

						vec2 uvOffset = direction * invSize * gaussianOffsets[ i ];
						vec3 sample1 = texture2D( colorTexture, vUv + uvOffset ).rgb;
						vec3 sample2 = texture2D( colorTexture, vUv - uvOffset ).rgb;
						diffuseSum += ( sample1 + sample2 ) * gaussianWeights[ i ];

					}

					gl_FragColor = vec4( diffuseSum, 1.0 );

				}`})}_getCompositeMaterial(e){return new Y({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

				varying vec2 vUv;

				void main() {

					vUv = uv;
					gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

				}`,fragmentShader:`

				varying vec2 vUv;

				uniform sampler2D blurTexture1;
				uniform sampler2D blurTexture2;
				uniform sampler2D blurTexture3;
				uniform sampler2D blurTexture4;
				uniform sampler2D blurTexture5;
				uniform float bloomStrength;
				uniform float bloomRadius;
				uniform float bloomFactors[NUM_MIPS];
				uniform vec3 bloomTintColors[NUM_MIPS];

				float lerpBloomFactor( const in float factor ) {

					float mirrorFactor = 1.2 - factor;
					return mix( factor, mirrorFactor, bloomRadius );

				}

				void main() {

					// 3.0 for backwards compatibility with previous alpha-based intensity
					vec3 bloom = 3.0 * bloomStrength * (
						lerpBloomFactor( bloomFactors[ 0 ] ) * bloomTintColors[ 0 ] * texture2D( blurTexture1, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 1 ] ) * bloomTintColors[ 1 ] * texture2D( blurTexture2, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 2 ] ) * bloomTintColors[ 2 ] * texture2D( blurTexture3, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 3 ] ) * bloomTintColors[ 3 ] * texture2D( blurTexture4, vUv ).rgb +
						lerpBloomFactor( bloomFactors[ 4 ] ) * bloomTintColors[ 4 ] * texture2D( blurTexture5, vUv ).rgb
					);

					float bloomAlpha = max( bloom.r, max( bloom.g, bloom.b ) );
					gl_FragColor = vec4( bloom, bloomAlpha );

				}`})}};tr.BlurDirectionX=new R(1,0),tr.BlurDirectionY=new R(0,1);var L={name:`OutputShader`,uniforms:{tDiffuse:{value:null},toneMappingExposure:{value:1}},vertexShader:`
		precision highp float;

		uniform mat4 modelViewMatrix;
		uniform mat4 projectionMatrix;

		attribute vec3 position;
		attribute vec2 uv;

		varying vec2 vUv;

		void main() {

			vUv = uv;
			gl_Position = projectionMatrix * modelViewMatrix * vec4( position, 1.0 );

		}`,fragmentShader:`

		precision highp float;

		uniform sampler2D tDiffuse;

		#include <tonemapping_pars_fragment>
		#include <colorspace_pars_fragment>

		varying vec2 vUv;

		void main() {

			gl_FragColor = texture2D( tDiffuse, vUv );

			// tone mapping

			#ifdef LINEAR_TONE_MAPPING

				gl_FragColor.rgb = LinearToneMapping( gl_FragColor.rgb );

			#elif defined( REINHARD_TONE_MAPPING )

				gl_FragColor.rgb = ReinhardToneMapping( gl_FragColor.rgb );

			#elif defined( CINEON_TONE_MAPPING )

				gl_FragColor.rgb = CineonToneMapping( gl_FragColor.rgb );

			#elif defined( ACES_FILMIC_TONE_MAPPING )

				gl_FragColor.rgb = ACESFilmicToneMapping( gl_FragColor.rgb );

			#elif defined( AGX_TONE_MAPPING )

				gl_FragColor.rgb = AgXToneMapping( gl_FragColor.rgb );

			#elif defined( NEUTRAL_TONE_MAPPING )

				gl_FragColor.rgb = NeutralToneMapping( gl_FragColor.rgb );

			#elif defined( CUSTOM_TONE_MAPPING )

				gl_FragColor.rgb = CustomToneMapping( gl_FragColor.rgb );

			#endif

			// color space

			#ifdef SRGB_TRANSFER

				gl_FragColor = sRGBTransferOETF( gl_FragColor );

			#endif

		}`},nr=class extends G{constructor(){super(),this.isOutputPass=!0,this.uniforms=C.clone(L.uniforms),this.material=new U({name:L.name,uniforms:this.uniforms,vertexShader:L.vertexShader,fragmentShader:L.fragmentShader}),this._fsQuad=new on(this.material),this._outputColorSpace=null,this._toneMapping=null}render(e,t,n){this.uniforms.tDiffuse.value=n.texture,this.uniforms.toneMappingExposure.value=e.toneMappingExposure,(this._outputColorSpace!==e.outputColorSpace||this._toneMapping!==e.toneMapping)&&(this._outputColorSpace=e.outputColorSpace,this._toneMapping=e.toneMapping,this.material.defines={},g.getTransfer(this._outputColorSpace)===`srgb`&&(this.material.defines.SRGB_TRANSFER=``),this._toneMapping===1?this.material.defines.LINEAR_TONE_MAPPING=``:this._toneMapping===2?this.material.defines.REINHARD_TONE_MAPPING=``:this._toneMapping===3?this.material.defines.CINEON_TONE_MAPPING=``:this._toneMapping===4?this.material.defines.ACES_FILMIC_TONE_MAPPING=``:this._toneMapping===6?this.material.defines.AGX_TONE_MAPPING=``:this._toneMapping===7?this.material.defines.NEUTRAL_TONE_MAPPING=``:this._toneMapping===5&&(this.material.defines.CUSTOM_TONE_MAPPING=``),this.material.needsUpdate=!0),this.renderToScreen===!0?e.setRenderTarget(null):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil)),this._fsQuad.render(e)}dispose(){this.material.dispose(),this._fsQuad.dispose()}},q=e(),F=[`interstellar`,`inception`,`titanic`,`gladiator`,`coco`,`la-la-land`,`matrix`],rr=72,ir=`#070504`,ar=`#ffd2a0`,or=4,w=-4*F.length-7,sr=3.1,X=3.9,cr=1.66,lr=3.2,Z=6.16,ur=Z*568/1487;function Q(e,t,n,r=!0){let i=document.createElement(`canvas`);i.width=e,i.height=t,n(i.getContext(`2d`),e,t);let a=new f(i);return r&&(a.colorSpace=K),a.wrapS=a.wrapT=u,a.anisotropy=8,a}function dr(e,t,n,r){let i=new Float32Array(e*t);for(let n=0;n<t;n++)for(let a=0;a<e;a++)i[n*e+a]=r(a/e,n/t);return Q(e,t,r=>{let a=r.createImageData(e,t);for(let r=0;r<t;r++)for(let o=0;o<e;o++){let s=(i[r*e+(o+1)%e]-i[r*e+(o+e-1)%e])*n,c=(i[(r+1)%t*e+o]-i[(r+t-1)%t*e+o])*n,l=127/Math.hypot(s,c,1);a.data.set([128-s*l,128+c*l,128+l,255],(r*e+o)*4)}r.putImageData(a,0,0)},!1)}var $=8;function ei({lite:e,move:t}){let{gl:n,scene:r}=D(),a=y.useMemo(()=>function(e){let t=function(){let e=Q(1024,1024,(e,t,n)=>{for(let r=0;r<$;r++){let i=r*t/$,a=15+Math.random()*6;e.fillStyle=`hsl(${20+Math.random()*5} 42% ${a}%)`,e.fillRect(i,0,t/$,n);for(let r=0;r<70;r++){e.strokeStyle=`hsl(20 45% ${a+(Math.random()-.6)*12}% / .35)`,e.lineWidth=.5+Math.random()*2;let r=i+t/$*Math.random(),o=Math.random()*8-4;e.beginPath(),e.moveTo(r,0),e.bezierCurveTo(r+o,n*.3,r-o,n*.7,r,n),e.stroke()}let o=e.createLinearGradient(i,0,i+t/$,0);o.addColorStop(0,`#000`),o.addColorStop(.2,`#000e`),o.addColorStop(.26,`#0000`),o.addColorStop(.95,`#0000`),o.addColorStop(1,`#000c`),e.fillStyle=o,e.fillRect(i,0,t/$,n)}}),t=dr(512,4,5,e=>{let t=e*$%1;return k.smoothstep(t,.18,.32)*(1-k.smoothstep(t,.88,1))*.5}),n=dr(512,512,34,(e,t)=>{let n=Math.abs(Math.sin(Math.PI*(e+t))),r=Math.abs(Math.sin(Math.PI*(e-t))),i=Math.exp(-(n*n+r*r)*26);return(n*r)**.42*.55+i*.34+Math.random()*.006}),r=Q(256,256,(e,t,n)=>{let r=e.createImageData(t,n);for(let e=0;e<n;e++)for(let i=0;i<t;i++){let a=Math.abs(Math.sin(Math.PI*(i/t+e/n))),o=Math.abs(Math.sin(Math.PI*(i/t-e/n))),s=70+185*Math.min(1,(a*o)**.35*1.25);r.data.set([s,s,s,255],(e*t+i)*4)}e.putImageData(r,0,0)}),i=Q(512,512,(e,t,n)=>{let r=e.createImageData(t,n);for(let e=0;e<r.data.length;e+=4){let t=150+Math.random()*105;r.data.set([t,t,t,255],e)}e.putImageData(r,0,0)}),a=(e,t,n,r,i)=>Q(e,t,a=>{let o=a.createImageData(e,t);for(let a=0;a<t;a++)for(let s=0;s<e;s++){let c=Math.min(1,i(s/e*n,(1-a/t)*r))+(Math.random()-.5)*.008;o.data.set([255*c**.8,214*c**.92,165*c,255],(a*e+s)*4)}a.putImageData(o,0,0)}),o=(e,t,n)=>t<=0?0:k.smoothstep(t,0,.22)*Math.exp(-((e/(.13+.36*t))**2))*Math.exp(-t/n)/(1+.35*t),s=a(256,250,or,X,(e,t)=>{let n=.05+.1*Math.exp(-(X-t)/.5);for(let r of[-1,1,3,5])n+=.95*o(e-r,3.6999999999999997-t,2.6);return n}),c=a(1024,332,16,5.2,(e,t)=>{let n=.05;for(let r of[-1,1]){let i=8+r*2.65;n+=1.1*o(e-i,2.24-t,1.5)+1.1*o(e-i,t-2.56,1.5),n+=.05*Math.exp(-((e-i)**2+(t-2.4)**2)/.5);for(let i of[4.6,6.6])n+=.6*o(e-8-r*i,5.3-t,3)}return n+.35*o(e-8,5.5-t,3)}),u=Q(256,256,e=>{let t=e.createRadialGradient(128,128,0,128,128,128);for(let e=0;e<=10;e++)t.addColorStop(e/10,`rgba(255,255,255,${(1-e/10)**2.2})`);e.fillStyle=t,e.fillRect(0,0,256,256)}),I=Q(256,256,e=>{let t=e.createLinearGradient(0,0,0,256);t.addColorStop(0,`#1a0d06`),t.addColorStop(.5,`#8a4a20`),t.addColorStop(.62,`#5a2412`),t.addColorStop(1,`#2a0a08`),e.fillStyle=t,e.fillRect(0,0,256,256),e.filter=`blur(5px)`;for(let t=0;t<16;t++)e.globalAlpha=.25+Math.random()*.5,e.fillStyle=[`#ffd9a0`,`#ffb765`,`#ff8a4a`,`#9fc4ff`][t%4],e.beginPath(),e.arc(Math.random()*256,60+Math.random()*110,7+Math.random()*15,0,7),e.fill();e.filter=`none`,e.globalAlpha=1;let n=e.createRadialGradient(128,128,70,128,128,130);n.addColorStop(0,`#0000`),n.addColorStop(1,`#000c`),e.fillStyle=n,e.fillRect(0,0,256,256)});e.repeat.set(1.25,.3125),t.repeat.set(1.25,1),n.repeat.set(1/.29,1/.37),r.repeat.copy(n.repeat),i.repeat.set(2.2,2.2),s.repeat.set(1/or,1/X),c.repeat.set(1/16,1/5.2),c.offset.set(.5,0);let J={map:e,normalMap:t,roughness:.5,metalness:0};return{front:new l({...J,lightMap:c,lightMapIntensity:11}),side:new l({...J,lightMap:s,lightMapIntensity:11}),dark:new l({color:`#0c0a09`,roughness:.8}),black:new l({color:`#121113`,roughness:.3,metalness:.6,envMapIntensity:1.8}),leather:new P({color:`#560a0e`,map:r,normalMap:n,normalScale:new R(.9,.9),roughness:.46,envMapIntensity:1.6,clearcoat:.35,clearcoatRoughness:.4}),brass:new l({color:`#c8a878`,roughness:.27,metalness:1,envMapIntensity:2.6}),velvet:new P({color:`#6b0a10`,roughness:.9,sheen:1,sheenColor:new h(`#ff5a50`),sheenRoughness:.4}),carpet:new l({color:`#7a1216`,map:i,roughness:1}),lamp:new M({color:new h(ar).multiplyScalar(2.2)}),strip:new M({color:new h(ar).multiplyScalar(1.3)}),window:new P({color:`#000`,emissive:`#fff`,emissiveMap:I,emissiveIntensity:.8,roughness:.04,clearcoat:1,envMapIntensity:3}),pool:new M({color:`#ffbe85`,map:u,transparent:!0,opacity:.13,blending:2,depthWrite:!1})}}(),n=new S,r=[],a=(e,t,n,r=0,i=0,a=0,o=!0)=>{let s=new j(t,n);return s.position.set(r,i,a),s.castShadow=o,s.receiveShadow=!0,e.add(s),s},s=(e,t,n,r)=>{let i=new o(e,t),a=i.attributes.uv;for(let i=0;i<a.count;i++)a.setXY(i,n+a.getX(i)*e,r+a.getY(i)*t);return i},c=6.22;a(n,s(c,5.2,-8,0),t.front,-4.890000000000001,2.6,0,!1),a(n,s(c,5.2,1.7799999999999998,0),t.front,8-c/2,2.6,0,!1),a(n,s(3.5599999999999996,1.88,-1.66-.12,3.3200000000000003),t.front,0,4.26,0,!1);for(let e of[-1,1]){a(n,new T(c,.16,.05),t.black,e*(8-c/2),.08,.02),a(n,new T(.12,3.3200000000000003,.42),t.brass,e*1.72,1.6600000000000001,-.08),a(n,new _(.075,.075,.36,28),t.brass,e*2.65,2.4,.14);for(let r of[-1,1])a(n,new _(.06,.06,.01,24),t.lamp,e*2.65,2.4+r*.182,.14,!1);let r=[[0,0],[.17,0],[.17,.02],[.05,.05],[.026,.09],[.026,.88],[.045,.9],[.045,.95],[.02,.97],[.042,1],[.05,1.04],[.036,1.08],[0,1.095]].map(([e,t])=>new R(e,t)),i=new re(r,32);for(let r of[.9,2.9])a(n,i,t.brass,e*2.15,0,r);let o=new p([0,.12,.3,.5,.7,.88,1].map(t=>new E(e*2.15,.92-1.44*t*(1-t),.9+t*2)));a(n,new rt(o,48,.026,12),t.velvet)}a(n,new T(3.5599999999999996,.12,.42),t.brass,0,3.2600000000000002,-.08);for(let e of[-1,1]){let i=new S,o=-e*.826;i.position.set(e*cr,0,0),a(i,new T(1.652,3.1900000000000004,.06),t.black,o,lr/2,0);for(let n of[1,-1]){let r=new S;r.position.set(o,0,0),n<0&&(r.rotation.y=Math.PI),i.add(r),a(r,s(1.452,2.64,0,0),t.leather,0,1.7200000000000002,.034,!1);for(let e of[-1,1])a(r,new T(.018,2.66,.016),t.brass,e*.731,1.7200000000000002,.036),a(r,new T(1.482,.018,.016),t.brass,0,1.7200000000000002+e*(lr/2-.275),.036);a(r,new T(1.5519999999999998,.24,.012),t.brass,0,.17,.034),a(r,new oe(.235,48),t.window,0,2.28,.05,!1),a(r,new ce(.25,.032,20,72),t.brass,0,2.28,.05);let c=n*e*-.6559999999999999;a(r,new _(.019,.019,1.15,24),t.brass,c,1.32,.125);for(let e of[.88,1.76])a(r,new _(.014,.022,.1,18).rotateX(Math.PI/2),t.brass,c,e,.08)}n.add(i),r.push(i)}let u=-w,I=-u/2-.12;for(let e of[-1,1])a(n,s(u,X,0,0),t.side,e*sr,X/2,I,!1).rotation.y=-e*Math.PI/2,a(n,new T(.05,.16,u),t.black,e*3.08,.08,I,!1),a(n,new T(.03,.03,u),t.strip,e*2.7800000000000002,3.77,I,!1),a(n,new T(.3,.1,u),t.dark,e*2.95,3.7399999999999998,I,!1),a(n,s(1.4400000000000002,X,0,0),t.dark,e*2.44,X/2,-.3,!1).rotation.y=Math.PI;a(n,new o(sr*2,u),t.dark,0,X,I,!1).rotation.x=Math.PI/2,a(n,new o(16,9),t.dark,0,5.2,4.5,!1).rotation.x=Math.PI/2,a(n,s(2.3,u+9,0,0),t.carpet,0,.012,(9-u)/2,!1).rotation.x=-Math.PI/2;for(let e of[-1,1])a(n,new T(.035,.006,u+9),t.brass,e*1.17,.012,(9-u)/2,!1);for(let e=-1.6;e>w+2;e-=or/2)a(n,new _(.07,.07,.01,24),t.lamp,0,3.894,e,!1),a(n,new ce(.08,.012,10,32).rotateX(Math.PI/2),t.brass,0,3.89,e,!1),a(n,new o(2.6,2.6),t.pool,0,.02,e,!1).rotation.x=-Math.PI/2;return e&&n.traverse(e=>e.castShadow=!1),{root:n,leaves:r,dispose:()=>{n.traverse(e=>{e instanceof j&&e.geometry.dispose()});for(let e of[...Object.values(t)])for(let t of[...Object.values(e),e])(t instanceof i||t instanceof te)&&t.dispose()}}}(e),[e]);return y.useEffect(()=>()=>a.dispose(),[a]),y.useEffect(()=>{let e=new et(n),t=e.fromScene(new nn,.03);return r.environment=t.texture,r.environmentIntensity=.22,()=>{r.environment=null,t.dispose(),e.dispose()}},[n,r]),A(()=>{let e=t.current.doors*1.62;a.leaves[0].rotation.y=e,a.leaves[1].rotation.y=-e}),q.jsx(`primitive`,{object:a.root})}function ti({n:e,narrow:t,lite:n}){let r=y.useRef(null),i=H(`/films/${F[e]}.jpg`),a=e%2?1:-1,o=a*(t?1.32:2.02),s=-a*(t?.34:.6),c=-4*(e+1);return A(({camera:e})=>{r.current.position.x=t?a*k.clamp((3.4-(e.position.z-c))/2,0,1)*1.6:0}),q.jsx(`group`,{ref:r,children:q.jsxs(`group`,{position:[o,0,c],"rotation-y":s,children:[q.jsxs(`mesh`,{position:[0,1.42,0],children:[q.jsx(`boxGeometry`,{args:[1.62,2.72,.12]}),q.jsx(`meshStandardMaterial`,{color:`#0b0b0c`,roughness:.25,metalness:.8})]}),q.jsxs(`mesh`,{position:[0,.03,.05],children:[q.jsx(`boxGeometry`,{args:[1.8,.06,.6]}),q.jsx(`meshStandardMaterial`,{color:`#121213`,roughness:.35,metalness:.8})]}),q.jsxs(`mesh`,{position:[0,1.5,.063],children:[q.jsx(`planeGeometry`,{args:[1.52,2.33]}),q.jsx(`meshBasicMaterial`,{map:i,"map-anisotropy":8,color:new h().setScalar(.96)})]}),(!n||e%3==0)&&q.jsx(`pointLight`,{position:[0,1.5,.9],color:`#ffe6d0`,intensity:2.6,distance:4.5})]})})}function ni(){let e=H(`/films/interstellar-wide.jpg`);return q.jsxs(`group`,{position:[0,0,w],children:[q.jsxs(`mesh`,{position:[0,X/2,0],children:[q.jsx(`planeGeometry`,{args:[sr*2,X]}),q.jsx(`meshBasicMaterial`,{color:`#020202`})]}),q.jsxs(`mesh`,{position:[0,1.95,.03],children:[q.jsx(`planeGeometry`,{args:[Z,ur]}),q.jsx(`meshBasicMaterial`,{map:e})]}),q.jsx(`pointLight`,{position:[0,1.9,1.6],color:`#ffb98a`,intensity:9,distance:8})]})}function ri({track:e,move:t,still:n,narrow:r}){let i=y.useRef(-1),a=D(({size:e})=>e.width/e.height),o=y.useMemo(()=>{let e=t.current;Object.assign(e,{x:0,y:1.7,z:r?8.6:7,tx:0,doors:0,sy:r?.13:.06});let n=m.timeline({paused:!0});n.to(e,{z:r?4.4:3.6,sy:0,duration:1.3,ease:`power1.inOut`}),n.to(e,{doors:1,duration:1.3,ease:`power2.inOut`},.7),n.to(e,{z:.2,duration:1,ease:`none`},1.5),F.forEach((t,i)=>{n.to(e,{z:-4*(i+1)+(r?3.5:2.9),x:(i%2?-1:1)*(r?.3:.5),tx:(i%2?1:-1)*.35,duration:1,ease:`none`})});let i=2*Math.tan(k.degToRad((r?56:46)/2)),o=.94*Math.min(ur/i,Z/(i*a)),s=Math.min(r?1.15:.6,(Z-o*i*a)/2-.1);return n.to(e,{z:w+o,x:s,tx:s,y:1.95,duration:1.8,ease:`power1.out`}),n.to({},{duration:.6}),n},[t,r,a]);return y.useEffect(()=>()=>void o.kill(),[o]),A(({camera:a,pointer:s,size:c},l)=>{let u=e.current;if(!u)return;let I=u.getBoundingClientRect(),J=k.clamp((rr-I.top)/Math.max(1,I.height-c.height),0,1);i.current=n||i.current<0?J:k.damp(i.current,J,5,Math.min(l,.1)),o.progress(i.current);let K=t.current,m=+!n;a.position.set(K.x+s.x*.12*m,K.y+s.y*.05*m,K.z),a.lookAt(K.tx,K.y,K.z-7),a.fov=r?56:46,a.setViewOffset(c.width,c.height,0,K.sy*c.height,c.width,c.height)},-1),null}function ii({a:e,lite:t}){let n=y.useMemo(()=>new S,[]);return q.jsxs(q.Fragment,{children:[q.jsx(`primitive`,{object:n,position:[e*.7,1.3,0]}),q.jsx(`spotLight`,{target:n,position:[e*1.5,5,4.3],color:`#ffdcb8`,intensity:88,angle:.52,penumbra:.9,decay:2,distance:12,castShadow:!t,"shadow-mapSize":[1024,1024],"shadow-bias":-4e-4,"shadow-radius":5})]})}function ai(){let{gl:e,scene:t,camera:n,size:r}=D(),i=y.useMemo(()=>{let r=new un(e,new z(1,1,{type:s,samples:4}));return r.addPass(new dn(t,n)),r.addPass(new tr(new R(256,256),.22,.6,1)),r.addPass(new nr),r},[e,t,n]);return y.useEffect(()=>{i.setPixelRatio(e.getPixelRatio()),i.setSize(r.width,r.height)},[i,e,r]),y.useEffect(()=>()=>{i.passes.forEach(e=>e.dispose()),i.dispose()},[i]),A((e,t)=>i.render(t),1),null}function oi({track:e,lite:t,fallback:n}){let[r,i]=y.useState(!0),[a,o]=y.useState(innerWidth<innerHeight),s=matchMedia(`(prefers-reduced-motion: reduce)`).matches;y.useEffect(()=>{let t=()=>o(innerWidth<innerHeight),n=new IntersectionObserver(([e])=>i(e.isIntersecting));return n.observe(e.current),addEventListener(`resize`,t),()=>{n.disconnect(),removeEventListener(`resize`,t)}},[e]);let c=y.useRef({x:0,y:1.7,z:7,tx:0,doors:0,sy:0});return q.jsx(`div`,{className:`size-full`,"aria-hidden":`true`,children:q.jsxs(se,{frameloop:r?`always`:`never`,dpr:t?1:[1,1.5],shadows:!t,camera:{fov:46,near:.05,far:60,position:[0,1.7,7]},gl:{antialias:t,toneMapping:7},onCreated:({gl:e})=>e.domElement.addEventListener(`webglcontextlost`,()=>e.domElement.isConnected&&n()),children:[q.jsx(`color`,{attach:`background`,args:[ir]}),q.jsx(`fog`,{attach:`fog`,args:[ir,12,40]}),q.jsx(`ambientLight`,{color:`#ffe4cc`,intensity:.16}),[-1,1].map(e=>q.jsx(ii,{a:e,lite:t},e)),q.jsx(ri,{track:e,move:c,still:s,narrow:a}),q.jsx(ei,{lite:t,move:c}),F.map((e,n)=>q.jsx(ti,{n,narrow:a,lite:t},e)),q.jsx(ni,{}),q.jsxs(`mesh`,{"rotation-x":-Math.PI/2,position:[0,0,-12],receiveShadow:!0,children:[q.jsx(`planeGeometry`,{args:[18,46]}),t?q.jsx(`meshStandardMaterial`,{color:`#17110d`,roughness:.3,metalness:.4}):q.jsx(tn,{resolution:512,blur:[180,50],mixBlur:1,mixStrength:6,mirror:.6,roughness:.5,metalness:.3,color:`#2a211b`})]}),!t&&q.jsx(ai,{})]})})}export{oi as default};