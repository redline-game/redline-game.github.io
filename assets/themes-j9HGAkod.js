import{$ as e,$n as t,$t as n,A as r,Ar as i,At as a,B as o,Bt as s,C as c,Cr as l,Ct as u,Dr as d,Dt as f,E as p,Er as m,Et as h,F as g,Fn as _,Ft as v,G as y,Gn as b,Gt as x,H as S,Ht as C,In as w,It as T,J as E,K as D,Kn as O,Ln as k,Lt as A,M as j,Mn as M,Mr as N,N as P,Nn as ee,Nr as te,Or as ne,Ot as re,Pt as F,Q as ie,Qn as ae,R as oe,S as se,Sr as ce,St as le,Tr as I,Tt as L,U as ue,Un as de,Ut as fe,V as pe,W as me,Wn as he,Wt as ge,X as _e,Xn as et,Y as tt,Yt as nt,Z as rt,_r as R,ar as it,at,b as ot,br as st,bt as ct,cr as lt,ct as ut,d as dt,dt as ft,en as pt,er as mt,f as z,fr as ht,ft as gt,g as _t,gr as B,h as en,hr as tn,ht as V,j as nn,jn as H,jr as rn,k as U,kr as an,kt as on,lt as sn,m as cn,mr as ln,mt as un,nt as dn,or as fn,ot as pn,pr as mn,pt as hn,q as gn,qt as _n,rr as er,rt as tr,sr as nr,st as rr,t as ir,tn as ar,tr as or,tt as sr,u as cr,ur as lr,v as ur,vr as dr,vt as fr,w as W,wr as pr,x as mr,xr as hr,xt as gr,y as _r,yr as ei,yt as ti,z as G}from"./flora-Cmy9YuL8.js";import{c as ni,l as ri,o as ii,r as ai,s as oi,t as K,u as q}from"./util-CpAzLYqs.js";import{T as si,a as ci,d as li,n as ui}from"./ring-rinZty5a.js";function di(){let e=null,t=!1,n=null,r=null;function i(t,a){r=e.requestAnimationFrame(i),n(t,a)}return{start:function(){t!==!0&&n!==null&&e!==null&&(r=e.requestAnimationFrame(i),t=!0)},stop:function(){e!==null&&e.cancelAnimationFrame(r),t=!1},setAnimationLoop:function(e){n=e},setContext:function(t){e=t}}}function fi(e){let t=new WeakMap;function n(t,n){let r=t.array,i=t.usage,a=r.byteLength,o=e.createBuffer(),s;if(e.bindBuffer(n,o),e.bufferData(n,r,i),t.onUploadCallback(),r instanceof Float32Array)s=e.FLOAT;else if(typeof Float16Array<`u`&&r instanceof Float16Array)s=e.HALF_FLOAT;else if(r instanceof Uint16Array)s=e.UNSIGNED_SHORT;else if(r instanceof Int16Array)s=e.SHORT;else if(r instanceof Uint32Array)s=e.UNSIGNED_INT;else if(r instanceof Int32Array)s=e.INT;else if(r instanceof Int8Array)s=e.BYTE;else if(r instanceof Uint8Array)s=e.UNSIGNED_BYTE;else if(r instanceof Uint8ClampedArray)s=e.UNSIGNED_BYTE;else throw Error(`THREE.WebGLAttributes: Unsupported buffer data format: `+r);return{buffer:o,type:s,bytesPerElement:r.BYTES_PER_ELEMENT,version:t.version,size:a}}function r(t,n,r){let a=n.array,o=n.updateRanges;if(e.bindBuffer(r,t),o.length===0)e.bufferSubData(r,0,a);else{o.sort(i);let t=0;for(let e=1;e<o.length;e++){let n=o[t],r=o[e];r.start<=n.start+n.count+1?n.count=Math.max(n.count,r.start+r.count-n.start):(++t,o[t]=r)}o.length=t+1;for(let t=0,n=o.length;t<n;t++){let n=o[t];e.bufferSubData(r,n.start*a.BYTES_PER_ELEMENT,a,n.start,n.count)}n.clearUpdateRanges()}n.onUploadCallback()}function i(e,t){return e.start-t.start}return{get:function(e){return e.isInterleavedBufferAttribute&&(e=e.data),t.get(e)},remove:function(n){n.isInterleavedBufferAttribute&&(n=n.data);let r=t.get(n);r&&(e.deleteBuffer(r.buffer),t.delete(n))},update:function(e,i){if(e.isInterleavedBufferAttribute&&(e=e.data),e.isGLBufferAttribute){let n=t.get(e);(!n||n.version<e.version)&&t.set(e,{buffer:e.buffer,type:e.type,bytesPerElement:e.elementSize,version:e.version});return}let a=t.get(e);if(a===void 0)t.set(e,n(e,i));else if(a.version<e.version){if(a.size!==e.array.byteLength)throw Error(`THREE.WebGLAttributes: The size of the buffer attribute's array buffer does not match the original size. Resizing buffer attributes is not supported.`);r(a.buffer,e,i),a.version=e.version}}}}var J={alphahash_fragment:`#ifdef USE_ALPHAHASH
	if ( diffuseColor.a < getAlphaHashThreshold( vPosition ) ) discard;
#endif`,alphahash_pars_fragment:`#ifdef USE_ALPHAHASH
	const float ALPHA_HASH_SCALE = 0.05;
	float hash2D( vec2 value ) {
		return fract( 1.0e4 * sin( 17.0 * value.x + 0.1 * value.y ) * ( 0.1 + abs( sin( 13.0 * value.y + value.x ) ) ) );
	}
	float hash3D( vec3 value ) {
		return hash2D( vec2( hash2D( value.xy ), value.z ) );
	}
	float getAlphaHashThreshold( vec3 position ) {
		float maxDeriv = max(
			length( dFdx( position.xyz ) ),
			length( dFdy( position.xyz ) )
		);
		float pixScale = 1.0 / ( ALPHA_HASH_SCALE * maxDeriv );
		vec2 pixScales = vec2(
			exp2( floor( log2( pixScale ) ) ),
			exp2( ceil( log2( pixScale ) ) )
		);
		vec2 alpha = vec2(
			hash3D( floor( pixScales.x * position.xyz ) ),
			hash3D( floor( pixScales.y * position.xyz ) )
		);
		float lerpFactor = fract( log2( pixScale ) );
		float x = ( 1.0 - lerpFactor ) * alpha.x + lerpFactor * alpha.y;
		float a = min( lerpFactor, 1.0 - lerpFactor );
		vec3 cases = vec3(
			x * x / ( 2.0 * a * ( 1.0 - a ) ),
			( x - 0.5 * a ) / ( 1.0 - a ),
			1.0 - ( ( 1.0 - x ) * ( 1.0 - x ) / ( 2.0 * a * ( 1.0 - a ) ) )
		);
		float threshold = ( x < ( 1.0 - a ) )
			? ( ( x < a ) ? cases.x : cases.y )
			: cases.z;
		return clamp( threshold , 1.0e-6, 1.0 );
	}
#endif`,alphamap_fragment:`#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, vAlphaMapUv ).g;
#endif`,alphamap_pars_fragment:`#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,alphatest_fragment:`#ifdef USE_ALPHATEST
	#ifdef ALPHA_TO_COVERAGE
	diffuseColor.a = smoothstep( alphaTest, alphaTest + fwidth( diffuseColor.a ), diffuseColor.a );
	if ( diffuseColor.a == 0.0 ) discard;
	#else
	if ( diffuseColor.a < alphaTest ) discard;
	#endif
#endif`,alphatest_pars_fragment:`#ifdef USE_ALPHATEST
	uniform float alphaTest;
#endif`,aomap_fragment:`#ifdef USE_AOMAP
	float ambientOcclusion = ( texture2D( aoMap, vAoMapUv ).r - 1.0 ) * aoMapIntensity + 1.0;
	#if defined( STANDARD )
		reflectedLight.indirectDiffuse *= computeMultiBounceOcclusion( ambientOcclusion, material.diffuseContribution );
	#else
		reflectedLight.indirectDiffuse *= ambientOcclusion;
	#endif
	#if defined( USE_CLEARCOAT ) 
		clearcoatSpecularIndirect *= computeSpecularOcclusion( saturate( dot( geometryClearcoatNormal, geometryViewDir ) ), ambientOcclusion, material.clearcoatRoughness );
	#endif
	#if defined( USE_SHEEN ) 
		sheenSpecularIndirect *= ambientOcclusion;
	#endif
	#if defined( STANDARD )
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		float specularOcclusion = computeSpecularOcclusion( dotNV, ambientOcclusion, material.roughness );
		reflectedLight.indirectSpecular *= computeMultiBounceOcclusion( specularOcclusion, material.specularColorBlended );
	#endif
#endif`,aomap_pars_fragment:`#ifdef USE_AOMAP
	uniform sampler2D aoMap;
	uniform float aoMapIntensity;
#endif`,batching_pars_vertex:`#ifdef USE_BATCHING
	#if ! defined( GL_ANGLE_multi_draw )
	#define gl_DrawID _gl_DrawID
	uniform int _gl_DrawID;
	#endif
	uniform highp sampler2D batchingTexture;
	uniform highp usampler2D batchingIdTexture;
	mat4 getBatchingMatrix( const in float i ) {
		int size = textureSize( batchingTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( batchingTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( batchingTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( batchingTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( batchingTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
	float getIndirectIndex( const in int i ) {
		int size = textureSize( batchingIdTexture, 0 ).x;
		int x = i % size;
		int y = i / size;
		return float( texelFetch( batchingIdTexture, ivec2( x, y ), 0 ).r );
	}
#endif
#ifdef USE_BATCHING_COLOR
	uniform sampler2D batchingColorTexture;
	vec4 getBatchingColor( const in float i ) {
		int size = textureSize( batchingColorTexture, 0 ).x;
		int j = int( i );
		int x = j % size;
		int y = j / size;
		return texelFetch( batchingColorTexture, ivec2( x, y ), 0 );
	}
#endif`,batching_vertex:`#ifdef USE_BATCHING
	mat4 batchingMatrix = getBatchingMatrix( getIndirectIndex( gl_DrawID ) );
#endif`,begin_vertex:`vec3 transformed = vec3( position );
#ifdef USE_ALPHAHASH
	vPosition = vec3( position );
#endif`,beginnormal_vertex:`vec3 objectNormal = vec3( normal );
#ifdef USE_TANGENT
	vec3 objectTangent = vec3( tangent.xyz );
#endif`,bsdfs:`float G_BlinnPhong_Implicit( ) {
	return 0.25;
}
float D_BlinnPhong( const in float shininess, const in float dotNH ) {
	return RECIPROCAL_PI * ( shininess * 0.5 + 1.0 ) * pow( dotNH, shininess );
}
vec3 BRDF_BlinnPhong( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 specularColor, const in float shininess ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( specularColor, 1.0, dotVH );
	float G = G_BlinnPhong_Implicit( );
	float D = D_BlinnPhong( shininess, dotNH );
	return F * ( G * D );
} // validated`,iridescence_fragment:`#ifdef USE_IRIDESCENCE
	const mat3 XYZ_TO_REC709 = mat3(
		 3.2404542, -0.9692660,  0.0556434,
		-1.5371385,  1.8760108, -0.2040259,
		-0.4985314,  0.0415560,  1.0572252
	);
	vec3 Fresnel0ToIor( vec3 fresnel0 ) {
		vec3 sqrtF0 = sqrt( fresnel0 );
		return ( vec3( 1.0 ) + sqrtF0 ) / ( vec3( 1.0 ) - sqrtF0 );
	}
	vec3 IorToFresnel0( vec3 transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - vec3( incidentIor ) ) / ( transmittedIor + vec3( incidentIor ) ) );
	}
	float IorToFresnel0( float transmittedIor, float incidentIor ) {
		return pow2( ( transmittedIor - incidentIor ) / ( transmittedIor + incidentIor ));
	}
	vec3 evalSensitivity( float OPD, vec3 shift ) {
		float phase = 2.0 * PI * OPD * 1.0e-9;
		vec3 val = vec3( 5.4856e-13, 4.4201e-13, 5.2481e-13 );
		vec3 pos = vec3( 1.6810e+06, 1.7953e+06, 2.2084e+06 );
		vec3 var = vec3( 4.3278e+09, 9.3046e+09, 6.6121e+09 );
		vec3 xyz = val * sqrt( 2.0 * PI * var ) * cos( pos * phase + shift ) * exp( - pow2( phase ) * var );
		xyz.x += 9.7470e-14 * sqrt( 2.0 * PI * 4.5282e+09 ) * cos( 2.2399e+06 * phase + shift[ 0 ] ) * exp( - 4.5282e+09 * pow2( phase ) );
		xyz /= 1.0685e-7;
		vec3 rgb = XYZ_TO_REC709 * xyz;
		return rgb;
	}
	vec3 evalIridescence( float outsideIOR, float eta2, float cosTheta1, float thinFilmThickness, vec3 baseF0 ) {
		vec3 I;
		float iridescenceIOR = mix( outsideIOR, eta2, smoothstep( 0.0, 0.03, thinFilmThickness ) );
		float sinTheta2Sq = pow2( outsideIOR / iridescenceIOR ) * ( 1.0 - pow2( cosTheta1 ) );
		float cosTheta2Sq = 1.0 - sinTheta2Sq;
		if ( cosTheta2Sq < 0.0 ) {
			return vec3( 1.0 );
		}
		float cosTheta2 = sqrt( cosTheta2Sq );
		float R0 = IorToFresnel0( iridescenceIOR, outsideIOR );
		float R12 = F_Schlick( R0, 1.0, cosTheta1 );
		float T121 = 1.0 - R12;
		float phi12 = 0.0;
		if ( iridescenceIOR < outsideIOR ) phi12 = PI;
		float phi21 = PI - phi12;
		vec3 baseIOR = Fresnel0ToIor( clamp( baseF0, 0.0, 0.9999 ) );		vec3 R1 = IorToFresnel0( baseIOR, iridescenceIOR );
		vec3 R23 = F_Schlick( R1, 1.0, cosTheta2 );
		vec3 phi23 = vec3( 0.0 );
		if ( baseIOR[ 0 ] < iridescenceIOR ) phi23[ 0 ] = PI;
		if ( baseIOR[ 1 ] < iridescenceIOR ) phi23[ 1 ] = PI;
		if ( baseIOR[ 2 ] < iridescenceIOR ) phi23[ 2 ] = PI;
		float OPD = 2.0 * iridescenceIOR * thinFilmThickness * cosTheta2;
		vec3 phi = vec3( phi21 ) + phi23;
		vec3 R123 = clamp( R12 * R23, 1e-5, 0.9999 );
		vec3 r123 = sqrt( R123 );
		vec3 Rs = pow2( T121 ) * R23 / ( vec3( 1.0 ) - R123 );
		vec3 C0 = R12 + Rs;
		I = C0;
		vec3 Cm = Rs - T121;
		for ( int m = 1; m <= 2; ++ m ) {
			Cm *= r123;
			vec3 Sm = 2.0 * evalSensitivity( float( m ) * OPD, float( m ) * phi );
			I += Cm * Sm;
		}
		return max( I, vec3( 0.0 ) );
	}
#endif`,bumpmap_pars_fragment:`#ifdef USE_BUMPMAP
	uniform sampler2D bumpMap;
	uniform float bumpScale;
	vec2 dHdxy_fwd() {
		vec2 dSTdx = dFdx( vBumpMapUv );
		vec2 dSTdy = dFdy( vBumpMapUv );
		float Hll = bumpScale * texture2D( bumpMap, vBumpMapUv ).x;
		float dBx = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdx ).x - Hll;
		float dBy = bumpScale * texture2D( bumpMap, vBumpMapUv + dSTdy ).x - Hll;
		return vec2( dBx, dBy );
	}
	vec3 perturbNormalArb( vec3 surf_pos, vec3 surf_norm, vec2 dHdxy, float faceDirection ) {
		vec3 vSigmaX = normalize( dFdx( surf_pos.xyz ) );
		vec3 vSigmaY = normalize( dFdy( surf_pos.xyz ) );
		vec3 vN = surf_norm;
		vec3 R1 = cross( vSigmaY, vN );
		vec3 R2 = cross( vN, vSigmaX );
		float fDet = dot( vSigmaX, R1 ) * faceDirection;
		vec3 vGrad = sign( fDet ) * ( dHdxy.x * R1 + dHdxy.y * R2 );
		return normalize( abs( fDet ) * surf_norm - vGrad );
	}
#endif`,clipping_planes_fragment:`#if NUM_CLIPPING_PLANES > 0
	vec4 plane;
	#ifdef ALPHA_TO_COVERAGE
		float distanceToPlane, distanceGradient;
		float clipOpacity = 1.0;
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
			distanceGradient = fwidth( distanceToPlane ) / 2.0;
			clipOpacity *= smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			if ( clipOpacity == 0.0 ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			float unionClipOpacity = 1.0;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				distanceToPlane = - dot( vClipPosition, plane.xyz ) + plane.w;
				distanceGradient = fwidth( distanceToPlane ) / 2.0;
				unionClipOpacity *= 1.0 - smoothstep( - distanceGradient, distanceGradient, distanceToPlane );
			}
			#pragma unroll_loop_end
			clipOpacity *= 1.0 - unionClipOpacity;
		#endif
		diffuseColor.a *= clipOpacity;
		if ( diffuseColor.a == 0.0 ) discard;
	#else
		#pragma unroll_loop_start
		for ( int i = 0; i < UNION_CLIPPING_PLANES; i ++ ) {
			plane = clippingPlanes[ i ];
			if ( dot( vClipPosition, plane.xyz ) > plane.w ) discard;
		}
		#pragma unroll_loop_end
		#if UNION_CLIPPING_PLANES < NUM_CLIPPING_PLANES
			bool clipped = true;
			#pragma unroll_loop_start
			for ( int i = UNION_CLIPPING_PLANES; i < NUM_CLIPPING_PLANES; i ++ ) {
				plane = clippingPlanes[ i ];
				clipped = ( dot( vClipPosition, plane.xyz ) > plane.w ) && clipped;
			}
			#pragma unroll_loop_end
			if ( clipped ) discard;
		#endif
	#endif
#endif`,clipping_planes_pars_fragment:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
	uniform vec4 clippingPlanes[ NUM_CLIPPING_PLANES ];
#endif`,clipping_planes_pars_vertex:`#if NUM_CLIPPING_PLANES > 0
	varying vec3 vClipPosition;
#endif`,clipping_planes_vertex:`#if NUM_CLIPPING_PLANES > 0
	vClipPosition = - mvPosition.xyz;
#endif`,color_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	diffuseColor *= vColor;
#endif`,color_pars_fragment:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA )
	varying vec4 vColor;
#endif`,color_pars_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	varying vec4 vColor;
#endif`,color_vertex:`#if defined( USE_COLOR ) || defined( USE_COLOR_ALPHA ) || defined( USE_INSTANCING_COLOR ) || defined( USE_BATCHING_COLOR )
	vColor = vec4( 1.0 );
#endif
#ifdef USE_COLOR_ALPHA
	vColor *= color;
#elif defined( USE_COLOR )
	vColor.rgb *= color;
#endif
#ifdef USE_INSTANCING_COLOR
	vColor.rgb *= instanceColor.rgb;
#endif
#ifdef USE_BATCHING_COLOR
	vColor *= getBatchingColor( getIndirectIndex( gl_DrawID ) );
#endif`,common:`#define PI 3.141592653589793
#define PI2 6.283185307179586
#define PI_HALF 1.5707963267948966
#define RECIPROCAL_PI 0.3183098861837907
#define RECIPROCAL_PI2 0.15915494309189535
#define EPSILON 1e-6
#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
#define whiteComplement( a ) ( 1.0 - saturate( a ) )
float pow2( const in float x ) { return x*x; }
vec3 pow2( const in vec3 x ) { return x*x; }
float pow3( const in float x ) { return x*x*x; }
float pow4( const in float x ) { float x2 = x*x; return x2*x2; }
float max3( const in vec3 v ) { return max( max( v.x, v.y ), v.z ); }
float average( const in vec3 v ) { return dot( v, vec3( 0.3333333 ) ); }
highp float rand( const in vec2 uv ) {
	const highp float a = 12.9898, b = 78.233, c = 43758.5453;
	highp float dt = dot( uv.xy, vec2( a,b ) ), sn = mod( dt, PI );
	return fract( sin( sn ) * c );
}
#ifdef HIGH_PRECISION
	float precisionSafeLength( vec3 v ) { return length( v ); }
#else
	float precisionSafeLength( vec3 v ) {
		float maxComponent = max3( abs( v ) );
		return length( v / maxComponent ) * maxComponent;
	}
#endif
struct IncidentLight {
	vec3 color;
	vec3 direction;
	bool visible;
};
struct ReflectedLight {
	vec3 directDiffuse;
	vec3 directSpecular;
	vec3 indirectDiffuse;
	vec3 indirectSpecular;
};
#ifdef USE_ALPHAHASH
	varying vec3 vPosition;
#endif
vec3 transformDirection( in vec3 dir, in mat4 matrix ) {
	return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );
}
#define inverseTransformDirection transformDirectionByInverseViewMatrix
vec3 transformNormalByInverseViewMatrix( in vec3 normal, in mat4 viewMatrix ) {
	return normalize( ( vec4( normal, 0.0 ) * viewMatrix ).xyz );
}
vec3 transformDirectionByInverseViewMatrix( in vec3 dir, in mat4 viewMatrix ) {
	return normalize( ( vec4( dir, 0.0 ) * viewMatrix ).xyz );
}
bool isPerspectiveMatrix( mat4 m ) {
	return m[ 2 ][ 3 ] == - 1.0;
}
vec2 equirectUv( in vec3 dir ) {
	float u = atan( dir.z, dir.x ) * RECIPROCAL_PI2 + 0.5;
	float v = asin( clamp( dir.y, - 1.0, 1.0 ) ) * RECIPROCAL_PI + 0.5;
	return vec2( u, v );
}
vec3 BRDF_Lambert( const in vec3 diffuseColor ) {
	return RECIPROCAL_PI * diffuseColor;
}
vec3 F_Schlick( const in vec3 f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
}
float F_Schlick( const in float f0, const in float f90, const in float dotVH ) {
	float fresnel = exp2( ( - 5.55473 * dotVH - 6.98316 ) * dotVH );
	return f0 * ( 1.0 - fresnel ) + ( f90 * fresnel );
} // validated`,defaultnormal_vertex:`vec3 transformedNormal = objectNormal;
#ifdef USE_TANGENT
	vec3 transformedTangent = objectTangent;
#endif
#ifdef USE_BATCHING
	mat3 bm = mat3( batchingMatrix );
	transformedNormal /= vec3( dot( bm[ 0 ], bm[ 0 ] ), dot( bm[ 1 ], bm[ 1 ] ), dot( bm[ 2 ], bm[ 2 ] ) );
	transformedNormal = bm * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = bm * transformedTangent;
	#endif
#endif
#ifdef USE_INSTANCING
	mat3 im = mat3( instanceMatrix );
	transformedNormal /= vec3( dot( im[ 0 ], im[ 0 ] ), dot( im[ 1 ], im[ 1 ] ), dot( im[ 2 ], im[ 2 ] ) );
	transformedNormal = im * transformedNormal;
	#ifdef USE_TANGENT
		transformedTangent = im * transformedTangent;
	#endif
#endif
transformedNormal = normalMatrix * transformedNormal;
#ifdef FLIP_SIDED
	transformedNormal = - transformedNormal;
#endif
#ifdef USE_TANGENT
	transformedTangent = ( modelViewMatrix * vec4( transformedTangent, 0.0 ) ).xyz;
#endif`,displacementmap_pars_vertex:`#ifdef USE_DISPLACEMENTMAP
	uniform sampler2D displacementMap;
	uniform float displacementScale;
	uniform float displacementBias;
#endif`,displacementmap_vertex:`#ifdef USE_DISPLACEMENTMAP
	transformed += normalize( objectNormal ) * ( texture2D( displacementMap, vDisplacementMapUv ).x * displacementScale + displacementBias );
#endif`,emissivemap_fragment:`#ifdef USE_EMISSIVEMAP
	vec4 emissiveColor = texture2D( emissiveMap, vEmissiveMapUv );
	#ifdef DECODE_VIDEO_TEXTURE_EMISSIVE
		emissiveColor = sRGBTransferEOTF( emissiveColor );
	#endif
	totalEmissiveRadiance *= emissiveColor.rgb;
#endif`,emissivemap_pars_fragment:`#ifdef USE_EMISSIVEMAP
	uniform sampler2D emissiveMap;
#endif`,colorspace_fragment:`gl_FragColor = linearToOutputTexel( gl_FragColor );`,colorspace_pars_fragment:`vec4 LinearTransferOETF( in vec4 value ) {
	return value;
}
vec4 sRGBTransferEOTF( in vec4 value ) {
	return vec4( mix( pow( value.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), value.rgb * 0.0773993808, vec3( lessThanEqual( value.rgb, vec3( 0.04045 ) ) ) ), value.a );
}
vec4 sRGBTransferOETF( in vec4 value ) {
	return vec4( mix( pow( value.rgb, vec3( 0.41666 ) ) * 1.055 - vec3( 0.055 ), value.rgb * 12.92, vec3( lessThanEqual( value.rgb, vec3( 0.0031308 ) ) ) ), value.a );
}`,envmap_fragment:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vec3 cameraToFrag;
		if ( isOrthographic ) {
			cameraToFrag = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToFrag = normalize( vWorldPosition - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vec3 reflectVec = reflect( cameraToFrag, worldNormal );
		#else
			vec3 reflectVec = refract( cameraToFrag, worldNormal, refractionRatio );
		#endif
	#else
		vec3 reflectVec = vReflect;
	#endif
	#ifdef ENVMAP_TYPE_CUBE
		vec4 envColor = textureCube( envMap, envMapRotation * reflectVec );
		#ifdef ENVMAP_BLENDING_MULTIPLY
			outgoingLight = mix( outgoingLight, outgoingLight * envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_MIX )
			outgoingLight = mix( outgoingLight, envColor.xyz, specularStrength * reflectivity );
		#elif defined( ENVMAP_BLENDING_ADD )
			outgoingLight += envColor.xyz * specularStrength * reflectivity;
		#endif
	#endif
#endif`,envmap_common_pars_fragment:`#ifdef USE_ENVMAP
	uniform float envMapIntensity;
	uniform mat3 envMapRotation;
	uniform samplerCube envMap;
	#ifdef ENVMAP_TYPE_PMREM
		float roughnessToMip( const in float roughness ) {
			float r = clamp( roughness, 0.0, 1.0 );
			return ENVMAP_MAX_LOD * r * ( 2.0 - r );
		}
	#endif
#endif`,envmap_pars_fragment:`#ifdef USE_ENVMAP
	uniform float reflectivity;
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		varying vec3 vWorldPosition;
		uniform float refractionRatio;
	#else
		varying vec3 vReflect;
	#endif
#endif`,envmap_pars_vertex:`#ifdef USE_ENVMAP
	#if defined( USE_BUMPMAP ) || defined( USE_NORMALMAP ) || defined( PHONG ) || defined( LAMBERT )
		#define ENV_WORLDPOS
	#endif
	#ifdef ENV_WORLDPOS
		
		varying vec3 vWorldPosition;
	#else
		varying vec3 vReflect;
		uniform float refractionRatio;
	#endif
#endif`,envmap_physical_pars_fragment:`#ifdef USE_ANISOTROPY
	vec3 getAnisotropyBentNormal( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
		vec3 bentNormal = cross( bitangent, viewDir );
		bentNormal = normalize( cross( bentNormal, bitangent ) );
		return normalize( mix( bentNormal, normal, pow2( pow2( 1.0 - anisotropy * ( 1.0 - roughness ) ) ) ) );
	}
#endif
#ifdef USE_ENVMAP
	vec3 getIBLIrradiance( const in vec3 normal ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 worldNormal = transformNormalByInverseViewMatrix( normal, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * worldNormal, ENVMAP_MAX_LOD );
			return PI * envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	vec3 getIBLRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
		#ifdef ENVMAP_TYPE_PMREM
			vec3 reflectVec = reflect( - viewDir, normal );
			reflectVec = normalize( mix( reflectVec, normal, pow4( roughness ) ) );
			reflectVec = transformDirectionByInverseViewMatrix( reflectVec, viewMatrix );
			vec4 envMapColor = textureLod( envMap, envMapRotation * reflectVec, roughnessToMip( roughness ) );
			return envMapColor.rgb * envMapIntensity;
		#else
			return vec3( 0.0 );
		#endif
	}
	#ifdef USE_RETROREFLECTION
		vec3 getIBLRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness ) {
			#ifdef ENVMAP_TYPE_PMREM
				vec3 retroVec = normalize( mix( viewDir, normal, pow4( roughness ) ) );
				retroVec = transformDirectionByInverseViewMatrix( retroVec, viewMatrix );
				vec4 envMapColor = textureLod( envMap, envMapRotation * retroVec, roughnessToMip( roughness ) );
				return envMapColor.rgb * envMapIntensity;
			#else
				return vec3( 0.0 );
			#endif
		}
	#endif
	#ifdef USE_ANISOTROPY
		vec3 getIBLAnisotropyRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
			#ifdef ENVMAP_TYPE_PMREM
				return getIBLRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
			#else
				return vec3( 0.0 );
			#endif
		}
		#ifdef USE_RETROREFLECTION
			vec3 getIBLAnisotropyRetroRadiance( const in vec3 viewDir, const in vec3 normal, const in float roughness, const in vec3 bitangent, const in float anisotropy ) {
				#ifdef ENVMAP_TYPE_PMREM
					return getIBLRetroRadiance( viewDir, getAnisotropyBentNormal( viewDir, normal, roughness, bitangent, anisotropy ), roughness );
				#else
					return vec3( 0.0 );
				#endif
			}
		#endif
	#endif
#endif`,envmap_vertex:`#ifdef USE_ENVMAP
	#ifdef ENV_WORLDPOS
		vWorldPosition = worldPosition.xyz;
	#else
		vec3 cameraToVertex;
		if ( isOrthographic ) {
			cameraToVertex = normalize( vec3( - viewMatrix[ 0 ][ 2 ], - viewMatrix[ 1 ][ 2 ], - viewMatrix[ 2 ][ 2 ] ) );
		} else {
			cameraToVertex = normalize( worldPosition.xyz - cameraPosition );
		}
		vec3 worldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
		#ifdef ENVMAP_MODE_REFLECTION
			vReflect = reflect( cameraToVertex, worldNormal );
		#else
			vReflect = refract( cameraToVertex, worldNormal, refractionRatio );
		#endif
	#endif
#endif`,fog_vertex:`#ifdef USE_FOG
	vFogDepth = - mvPosition.z;
#endif`,fog_pars_vertex:`#ifdef USE_FOG
	varying float vFogDepth;
#endif`,fog_fragment:`#ifdef USE_FOG
	#ifdef FOG_EXP2
		float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );
	#else
		float fogFactor = smoothstep( fogNear, fogFar, vFogDepth );
	#endif
	gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );
#endif`,fog_pars_fragment:`#ifdef USE_FOG
	uniform vec3 fogColor;
	varying float vFogDepth;
	#ifdef FOG_EXP2
		uniform float fogDensity;
	#else
		uniform float fogNear;
		uniform float fogFar;
	#endif
#endif`,gradientmap_pars_fragment:`#ifdef USE_GRADIENTMAP
	uniform sampler2D gradientMap;
#endif
vec3 getGradientIrradiance( vec3 normal, vec3 lightDirection ) {
	float dotNL = dot( normal, lightDirection );
	vec2 coord = vec2( dotNL * 0.5 + 0.5, 0.0 );
	#ifdef USE_GRADIENTMAP
		return vec3( textureLod( gradientMap, coord, 0.0 ).r );
	#else
		vec2 fw = fwidth( coord ) * 0.5;
		return mix( vec3( 0.7 ), vec3( 1.0 ), smoothstep( 0.7 - fw.x, 0.7 + fw.x, coord.x ) );
	#endif
}`,lightmap_pars_fragment:`#ifdef USE_LIGHTMAP
	uniform sampler2D lightMap;
	uniform float lightMapIntensity;
#endif`,lights_lambert_fragment:`LambertMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularStrength = specularStrength;`,lights_lambert_pars_fragment:`varying vec3 vViewPosition;
struct LambertMaterial {
	vec3 diffuseColor;
	float specularStrength;
};
void RE_Direct_Lambert( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Lambert( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in LambertMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Lambert
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Lambert`,lights_pars_begin:`uniform bool receiveShadow;
uniform vec3 ambientLightColor;
vec3 getAmbientLightIrradiance( const in vec3 ambientLightColor ) {
	vec3 irradiance = ambientLightColor;
	return irradiance;
}
float getDistanceAttenuation( const in float lightDistance, const in float cutoffDistance, const in float decayExponent ) {
	float distanceFalloff = 1.0 / max( pow( lightDistance, decayExponent ), 0.01 );
	if ( cutoffDistance > 0.0 ) {
		distanceFalloff *= pow2( saturate( 1.0 - pow4( lightDistance / cutoffDistance ) ) );
	}
	return distanceFalloff;
}
float getSpotAttenuation( const in float coneCosine, const in float penumbraCosine, const in float angleCosine ) {
	return smoothstep( coneCosine, penumbraCosine, angleCosine );
}
#if NUM_SUN_LIGHTS > 0
	struct SunLight {
		vec3 direction;
		vec3 color;
	};
	uniform SunLight sunLights[ NUM_SUN_LIGHTS ];
	void getSunLightInfo( const in SunLight sunLight, out IncidentLight light ) {
		light.color = sunLight.color;
		light.direction = sunLight.direction;
		light.visible = true;
	}
#endif
#if NUM_DIR_LIGHTS > 0
	struct DirectionalLight {
		vec3 direction;
		vec3 color;
	};
	uniform DirectionalLight directionalLights[ NUM_DIR_LIGHTS ];
	void getDirectionalLightInfo( const in DirectionalLight directionalLight, out IncidentLight light ) {
		light.color = directionalLight.color;
		light.direction = directionalLight.direction;
		light.visible = true;
	}
#endif
#if NUM_POINT_LIGHTS > 0
	struct PointLight {
		vec3 position;
		vec3 color;
		float distance;
		float decay;
	};
	uniform PointLight pointLights[ NUM_POINT_LIGHTS ];
	void getPointLightInfo( const in PointLight pointLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = pointLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float lightDistance = length( lVector );
		light.color = pointLight.color;
		light.color *= getDistanceAttenuation( lightDistance, pointLight.distance, pointLight.decay );
		light.visible = ( light.color != vec3( 0.0 ) );
	}
#endif
#if NUM_SPOT_LIGHTS > 0
	struct SpotLight {
		vec3 position;
		vec3 direction;
		vec3 color;
		float distance;
		float decay;
		float coneCos;
		float penumbraCos;
	};
	uniform SpotLight spotLights[ NUM_SPOT_LIGHTS ];
	void getSpotLightInfo( const in SpotLight spotLight, const in vec3 geometryPosition, out IncidentLight light ) {
		vec3 lVector = spotLight.position - geometryPosition;
		light.direction = normalize( lVector );
		float angleCos = dot( light.direction, spotLight.direction );
		float spotAttenuation = getSpotAttenuation( spotLight.coneCos, spotLight.penumbraCos, angleCos );
		if ( spotAttenuation > 0.0 ) {
			float lightDistance = length( lVector );
			light.color = spotLight.color * spotAttenuation;
			light.color *= getDistanceAttenuation( lightDistance, spotLight.distance, spotLight.decay );
			light.visible = ( light.color != vec3( 0.0 ) );
		} else {
			light.color = vec3( 0.0 );
			light.visible = false;
		}
	}
#endif
#if NUM_RECT_AREA_LIGHTS > 0
	struct RectAreaLight {
		vec3 color;
		vec3 position;
		vec3 halfWidth;
		vec3 halfHeight;
	};
	uniform sampler2D ltc_1;	uniform sampler2D ltc_2;
	uniform RectAreaLight rectAreaLights[ NUM_RECT_AREA_LIGHTS ];
#endif
#if NUM_HEMI_LIGHTS > 0
	struct HemisphereLight {
		vec3 direction;
		vec3 skyColor;
		vec3 groundColor;
	};
	uniform HemisphereLight hemisphereLights[ NUM_HEMI_LIGHTS ];
	vec3 getHemisphereLightIrradiance( const in HemisphereLight hemiLight, const in vec3 normal ) {
		float dotNL = dot( normal, hemiLight.direction );
		float hemiDiffuseWeight = 0.5 * dotNL + 0.5;
		vec3 irradiance = mix( hemiLight.groundColor, hemiLight.skyColor, hemiDiffuseWeight );
		return irradiance;
	}
	vec3 getHemisphereLightRadiance( const in HemisphereLight hemiLight, const in vec3 radianceVec, const in float roughness ) {
		float alpha = pow2( roughness );
		float t = 2.0 * alpha / ( 1.0 + alpha );
		float dotRL = dot( radianceVec, hemiLight.direction );
		float pixelHalfWidth = 0.5 * length( vec2( dFdx( dotRL ), dFdy( dotRL ) ) );
		float lobeWidth2 = pow2( t ) * ( 1.0 - pow2( dotRL ) );
		float upper = sqrt( pow2( dotRL + pixelHalfWidth ) + lobeWidth2 );
		float lower = sqrt( pow2( dotRL - pixelHalfWidth ) + lobeWidth2 );
		float hemiSpecularWeight = saturate( dotRL / max( upper + lower, 2e-4 ) + 0.5 );
		return mix( hemiLight.groundColor, hemiLight.skyColor, hemiSpecularWeight ) * RECIPROCAL_PI;
	}
#endif
vec3 getIndirectLightRadiance( const in vec3 lookupVec, const in vec3 lookupNormal, const in float roughness ) {
	vec3 radiance = getAmbientLightIrradiance( ambientLightColor ) * RECIPROCAL_PI;
	#if ( NUM_HEMI_LIGHTS > 0 )
		vec3 radianceVec = normalize( mix( lookupVec, lookupNormal, pow4( roughness ) ) );
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			radiance += getHemisphereLightRadiance( hemisphereLights[ i ], radianceVec, roughness );
		}
		#pragma unroll_loop_end
	#endif
	return radiance;
}
#include <lightprobes_pars_fragment>`,lights_toon_fragment:`ToonMaterial material;
material.diffuseColor = diffuseColor.rgb;`,lights_toon_pars_fragment:`varying vec3 vViewPosition;
struct ToonMaterial {
	vec3 diffuseColor;
};
void RE_Direct_Toon( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 irradiance = getGradientIrradiance( geometryNormal, directLight.direction ) * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
void RE_IndirectDiffuse_Toon( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in ToonMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_Toon
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Toon`,lights_phong_fragment:`BlinnPhongMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.specularColor = specular;
material.specularShininess = shininess;
material.specularStrength = specularStrength;`,lights_phong_pars_fragment:`varying vec3 vViewPosition;
struct BlinnPhongMaterial {
	vec3 diffuseColor;
	vec3 specularColor;
	float specularShininess;
	float specularStrength;
};
void RE_Direct_BlinnPhong( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	reflectedLight.directDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
	reflectedLight.directSpecular += irradiance * BRDF_BlinnPhong( directLight.direction, geometryViewDir, geometryNormal, material.specularColor, material.specularShininess ) * material.specularStrength;
}
void RE_IndirectDiffuse_BlinnPhong( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in BlinnPhongMaterial material, inout ReflectedLight reflectedLight ) {
	reflectedLight.indirectDiffuse += irradiance * BRDF_Lambert( material.diffuseColor );
}
#define RE_Direct				RE_Direct_BlinnPhong
#define RE_IndirectDiffuse		RE_IndirectDiffuse_BlinnPhong`,lights_physical_fragment:`PhysicalMaterial material;
material.diffuseColor = diffuseColor.rgb;
material.diffuseContribution = diffuseColor.rgb * ( 1.0 - metalnessFactor );
material.metalness = metalnessFactor;
vec3 dxy = max( abs( dFdx( nonPerturbedNormal ) ), abs( dFdy( nonPerturbedNormal ) ) );
float geometryRoughness = max( max( dxy.x, dxy.y ), dxy.z );
material.roughness = max( roughnessFactor, 0.045 );
material.roughness += geometryRoughness;
material.roughness = min( material.roughness, 1.0 );
#ifdef USE_DIFFUSE_ROUGHNESS
	float diffuseRoughnessFactor = diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		diffuseRoughnessFactor *= texture2D( diffuseRoughnessMap, vDiffuseRoughnessMapUv ).r;
	#endif
	material.diffuseRoughness = saturate( diffuseRoughnessFactor );
#endif
#ifdef IOR
	material.ior = ior;
	#ifdef USE_SPECULAR
		float specularIntensityFactor = specularIntensity;
		vec3 specularColorFactor = specularColor;
		#ifdef USE_SPECULAR_COLORMAP
			specularColorFactor *= texture2D( specularColorMap, vSpecularColorMapUv ).rgb;
		#endif
		#ifdef USE_SPECULAR_INTENSITYMAP
			specularIntensityFactor *= texture2D( specularIntensityMap, vSpecularIntensityMapUv ).a;
		#endif
		material.specularF90 = mix( specularIntensityFactor, 1.0, metalnessFactor );
	#else
		float specularIntensityFactor = 1.0;
		vec3 specularColorFactor = vec3( 1.0 );
		material.specularF90 = 1.0;
	#endif
	material.specularColor = min( pow2( ( material.ior - 1.0 ) / ( material.ior + 1.0 ) ) * specularColorFactor, vec3( 1.0 ) ) * specularIntensityFactor;
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
#else
	material.specularColor = vec3( 0.04 );
	material.specularColorBlended = mix( material.specularColor, diffuseColor.rgb, metalnessFactor );
	material.specularF90 = 1.0;
#endif
#ifdef USE_CLEARCOAT
	material.clearcoat = clearcoat;
	material.clearcoatRoughness = clearcoatRoughness;
	material.clearcoatF0 = vec3( 0.04 );
	material.clearcoatF90 = 1.0;
	#ifdef USE_CLEARCOATMAP
		material.clearcoat *= texture2D( clearcoatMap, vClearcoatMapUv ).x;
	#endif
	#ifdef USE_CLEARCOAT_ROUGHNESSMAP
		material.clearcoatRoughness *= texture2D( clearcoatRoughnessMap, vClearcoatRoughnessMapUv ).y;
	#endif
	material.clearcoat = saturate( material.clearcoat );	material.clearcoatRoughness = max( material.clearcoatRoughness, 0.045 );
	material.clearcoatRoughness += geometryRoughness;
	material.clearcoatRoughness = min( material.clearcoatRoughness, 1.0 );
#endif
#ifdef USE_DISPERSION
	material.dispersion = dispersion;
#endif
#ifdef USE_RETROREFLECTION
	material.retroreflectivity = retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	material.iridescence = iridescence;
	material.iridescenceIOR = iridescenceIOR;
	#ifdef USE_IRIDESCENCEMAP
		material.iridescence *= texture2D( iridescenceMap, vIridescenceMapUv ).r;
	#endif
	#ifdef USE_IRIDESCENCE_THICKNESSMAP
		material.iridescenceThickness = (iridescenceThicknessMaximum - iridescenceThicknessMinimum) * texture2D( iridescenceThicknessMap, vIridescenceThicknessMapUv ).g + iridescenceThicknessMinimum;
	#else
		material.iridescenceThickness = iridescenceThicknessMaximum;
	#endif
#endif
#ifdef USE_SHEEN
	material.sheenColor = sheenColor;
	#ifdef USE_SHEEN_COLORMAP
		material.sheenColor *= texture2D( sheenColorMap, vSheenColorMapUv ).rgb;
	#endif
	material.sheenRoughness = clamp( sheenRoughness, 0.0001, 1.0 );
	#ifdef USE_SHEEN_ROUGHNESSMAP
		material.sheenRoughness *= texture2D( sheenRoughnessMap, vSheenRoughnessMapUv ).a;
	#endif
#endif
#ifdef USE_ANISOTROPY
	#ifdef USE_ANISOTROPYMAP
		mat2 anisotropyMat = mat2( anisotropyVector.x, anisotropyVector.y, - anisotropyVector.y, anisotropyVector.x );
		vec3 anisotropyPolar = texture2D( anisotropyMap, vAnisotropyMapUv ).rgb;
		vec2 anisotropyV = anisotropyMat * normalize( 2.0 * anisotropyPolar.rg - vec2( 1.0 ) ) * anisotropyPolar.b;
	#else
		vec2 anisotropyV = anisotropyVector;
	#endif
	material.anisotropy = length( anisotropyV );
	if( material.anisotropy == 0.0 ) {
		anisotropyV = vec2( 1.0, 0.0 );
	} else {
		anisotropyV /= material.anisotropy;
		material.anisotropy = saturate( material.anisotropy );
	}
	material.alphaT = mix( pow2( material.roughness ), 1.0, pow2( material.anisotropy ) );
	material.anisotropyT = tbn[ 0 ] * anisotropyV.x + tbn[ 1 ] * anisotropyV.y;
	material.anisotropyB = tbn[ 1 ] * anisotropyV.x - tbn[ 0 ] * anisotropyV.y;
#endif`,lights_physical_pars_fragment:`uniform sampler2D dfgLUT;
struct PhysicalMaterial {
	vec3 diffuseColor;
	vec3 diffuseContribution;
	vec3 specularColor;
	vec3 specularColorBlended;
	float roughness;
	float metalness;
	float specularF90;
	float dispersion;
	vec2 dfg;
	vec3 multiScatteringCompensation;
	#ifdef USE_DIFFUSE_ROUGHNESS
		float diffuseRoughness;
	#endif
	#ifdef USE_RETROREFLECTION
		float retroreflectivity;
	#endif
	#ifdef USE_CLEARCOAT
		float clearcoat;
		float clearcoatRoughness;
		vec3 clearcoatF0;
		float clearcoatF90;
	#endif
	#ifdef USE_IRIDESCENCE
		float iridescence;
		float iridescenceIOR;
		float iridescenceThickness;
		vec3 iridescenceFresnel;
		vec3 iridescenceF0Dielectric;
		vec3 iridescenceF0Metallic;
	#endif
	#ifdef USE_SHEEN
		vec3 sheenColor;
		float sheenRoughness;
	#endif
	#ifdef IOR
		float ior;
	#endif
	#ifdef USE_TRANSMISSION
		float transmission;
		float transmissionAlpha;
		float thickness;
		float attenuationDistance;
		vec3 attenuationColor;
	#endif
	#ifdef USE_ANISOTROPY
		float anisotropy;
		float alphaT;
		vec3 anisotropyT;
		vec3 anisotropyB;
	#endif
};
vec3 clearcoatSpecularDirect = vec3( 0.0 );
vec3 clearcoatSpecularIndirect = vec3( 0.0 );
vec3 sheenSpecularDirect = vec3( 0.0 );
vec3 sheenSpecularIndirect = vec3(0.0 );
vec3 Schlick_to_F0( const in vec3 f, const in float f90, const in float dotVH ) {
    float x = clamp( 1.0 - dotVH, 0.0, 1.0 );
    float x2 = x * x;
    float x5 = clamp( x * x2 * x2, 0.0, 0.9999 );
    return ( f - vec3( f90 ) * x5 ) / ( 1.0 - x5 );
}
#ifdef USE_DIFFUSE_ROUGHNESS
	const float EON_EPSILON = 1e-7;
	float FON_DirectionalAlbedo( const in float mu, const in float roughness, const in float A ) {
		float muComp = 1.0 - mu;
		float gOverPi = muComp * ( 0.0571085289 + muComp * ( 0.491881867 + muComp * ( - 0.332181442 + muComp * 0.0714429953 ) ) );
		return A * ( 1.0 + roughness * gOverPi );
	}
	vec3 BRDF_EON( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in vec3 diffuseColor, const in float roughness ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return BRDF_Lambert( rho );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float s = dot( lightDir, viewDir ) - dotNL * dotNV;
		float sOverT = ( s > 0.0 ) ? s / max( max( dotNL, dotNV ), EON_EPSILON ) : s;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		vec3 singleScatter = rho * RECIPROCAL_PI * A * ( 1.0 + roughness * sOverT );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		float albedoV = FON_DirectionalAlbedo( dotNV, roughness, A );
		float albedoL = FON_DirectionalAlbedo( dotNL, roughness, A );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		vec3 multiScatter = rhoMultiScatter * RECIPROCAL_PI
			* max( EON_EPSILON, 1.0 - albedoV )
			* max( EON_EPSILON, 1.0 - albedoL )
			/ max( EON_EPSILON, 1.0 - averageAlbedo );
		return singleScatter + multiScatter;
	}
	vec3 EON_DirectionalAlbedo( const in vec3 diffuseColor, const in float roughness, const in float dotNV ) {
		vec3 rho = saturate( diffuseColor );
		if ( roughness <= EON_EPSILON ) return rho;
		float A = 1.0 / ( 1.0 + ( 0.5 - 2.0 / ( 3.0 * PI ) ) * roughness );
		float directionalAlbedo = FON_DirectionalAlbedo( dotNV, roughness, A );
		float averageAlbedo = A * ( 1.0 + ( 2.0 / 3.0 - 28.0 / ( 15.0 * PI ) ) * roughness );
		vec3 rhoMultiScatter = rho * rho * averageAlbedo / max( vec3( EON_EPSILON ), vec3( 1.0 ) - rho * ( 1.0 - averageAlbedo ) );
		return rho * directionalAlbedo + rhoMultiScatter * ( 1.0 - directionalAlbedo );
	}
#endif
float V_GGX_SmithCorrelated( const in float alpha, const in float dotNL, const in float dotNV ) {
	float a2 = pow2( alpha );
	float gv = dotNL * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNV ) );
	float gl = dotNV * sqrt( a2 + ( 1.0 - a2 ) * pow2( dotNL ) );
	return 0.5 / max( gv + gl, EPSILON );
}
float D_GGX( const in float alpha, const in float dotNH ) {
	float a2 = pow2( alpha );
	float denom = pow2( dotNH ) * ( a2 - 1.0 ) + 1.0;
	return RECIPROCAL_PI * a2 / pow2( denom );
}
#ifdef USE_ANISOTROPY
	float V_GGX_SmithCorrelated_Anisotropic( const in float alphaT, const in float alphaB, const in float dotTV, const in float dotBV, const in float dotTL, const in float dotBL, const in float dotNV, const in float dotNL ) {
		float gv = dotNL * length( vec3( alphaT * dotTV, alphaB * dotBV, dotNV ) );
		float gl = dotNV * length( vec3( alphaT * dotTL, alphaB * dotBL, dotNL ) );
		return 0.5 / max( gv + gl, EPSILON );
	}
	float D_GGX_Anisotropic( const in float alphaT, const in float alphaB, const in float dotNH, const in float dotTH, const in float dotBH ) {
		float a2 = alphaT * alphaB;
		highp vec3 v = vec3( alphaB * dotTH, alphaT * dotBH, a2 * dotNH );
		highp float v2 = dot( v, v );
		float w2 = a2 / v2;
		return RECIPROCAL_PI * a2 * pow2 ( w2 );
	}
#endif
#ifdef USE_CLEARCOAT
	vec3 BRDF_GGX_Clearcoat( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material) {
		vec3 f0 = material.clearcoatF0;
		float f90 = material.clearcoatF90;
		float roughness = max( material.clearcoatRoughness, 0.045 );
		float alpha = pow2( roughness );
		vec3 halfDir = normalize( lightDir + viewDir );
		float dotNL = saturate( dot( normal, lightDir ) );
		float dotNV = saturate( dot( normal, viewDir ) );
		float dotNH = saturate( dot( normal, halfDir ) );
		float dotVH = saturate( dot( viewDir, halfDir ) );
		vec3 F = F_Schlick( f0, f90, dotVH );
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
		return F * ( V * D );
	}
#endif
vec3 BRDF_GGX( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, const in PhysicalMaterial material ) {
	vec3 f0 = material.specularColorBlended;
	float f90 = material.specularF90;
	float roughness = max( material.roughness, 0.045 );
	float alpha = pow2( roughness );
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float dotVH = saturate( dot( viewDir, halfDir ) );
	vec3 F = F_Schlick( f0, f90, dotVH );
	#ifdef USE_IRIDESCENCE
		F = mix( F, material.iridescenceFresnel, material.iridescence );
	#endif
	#ifdef USE_ANISOTROPY
		float dotTL = dot( material.anisotropyT, lightDir );
		float dotTV = dot( material.anisotropyT, viewDir );
		float dotTH = dot( material.anisotropyT, halfDir );
		float dotBL = dot( material.anisotropyB, lightDir );
		float dotBV = dot( material.anisotropyB, viewDir );
		float dotBH = dot( material.anisotropyB, halfDir );
		float alphaT = max( material.alphaT, alpha );
		float V = V_GGX_SmithCorrelated_Anisotropic( alphaT, alpha, dotTV, dotBV, dotTL, dotBL, dotNV, dotNL );
		float D = D_GGX_Anisotropic( alphaT, alpha, dotNH, dotTH, dotBH );
	#else
		float V = V_GGX_SmithCorrelated( alpha, dotNL, dotNV );
		float D = D_GGX( alpha, dotNH );
	#endif
	return F * ( V * D );
}
vec2 LTC_Uv( const in vec3 N, const in vec3 V, const in float roughness ) {
	const float LUT_SIZE = 64.0;
	const float LUT_SCALE = ( LUT_SIZE - 1.0 ) / LUT_SIZE;
	const float LUT_BIAS = 0.5 / LUT_SIZE;
	float dotNV = saturate( dot( N, V ) );
	vec2 uv = vec2( roughness, sqrt( 1.0 - dotNV ) );
	uv = uv * LUT_SCALE + LUT_BIAS;
	return uv;
}
float LTC_ClippedSphereFormFactor( const in vec3 f ) {
	float l = length( f );
	return max( ( l * l + f.z ) / ( l + 1.0 ), 0.0 );
}
vec3 LTC_EdgeVectorFormFactor( const in vec3 v1, const in vec3 v2 ) {
	float x = dot( v1, v2 );
	float y = abs( x );
	float a = 0.8543985 + ( 0.4965155 + 0.0145206 * y ) * y;
	float b = 3.4175940 + ( 4.1616724 + y ) * y;
	float v = a / b;
	float theta_sintheta = ( x > 0.0 ) ? v : 0.5 * inversesqrt( max( 1.0 - x * x, 1e-7 ) ) - v;
	return cross( v1, v2 ) * theta_sintheta;
}
vec3 LTC_Evaluate( const in vec3 N, const in vec3 V, const in vec3 P, const in mat3 mInv, const in vec3 rectCoords[ 4 ] ) {
	vec3 v1 = rectCoords[ 1 ] - rectCoords[ 0 ];
	vec3 v2 = rectCoords[ 3 ] - rectCoords[ 0 ];
	vec3 lightNormal = cross( v1, v2 );
	if( dot( lightNormal, P - rectCoords[ 0 ] ) < 0.0 ) return vec3( 0.0 );
	vec3 T1, T2;
	T1 = normalize( V - N * dot( V, N ) );
	T2 = - cross( N, T1 );
	mat3 mat = mInv * transpose( mat3( T1, T2, N ) );
	vec3 coords[ 4 ];
	coords[ 0 ] = mat * ( rectCoords[ 0 ] - P );
	coords[ 1 ] = mat * ( rectCoords[ 1 ] - P );
	coords[ 2 ] = mat * ( rectCoords[ 2 ] - P );
	coords[ 3 ] = mat * ( rectCoords[ 3 ] - P );
	coords[ 0 ] = normalize( coords[ 0 ] );
	coords[ 1 ] = normalize( coords[ 1 ] );
	coords[ 2 ] = normalize( coords[ 2 ] );
	coords[ 3 ] = normalize( coords[ 3 ] );
	vec3 vectorFormFactor = vec3( 0.0 );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 0 ], coords[ 1 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 1 ], coords[ 2 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 2 ], coords[ 3 ] );
	vectorFormFactor += LTC_EdgeVectorFormFactor( coords[ 3 ], coords[ 0 ] );
	float result = LTC_ClippedSphereFormFactor( vectorFormFactor );
	return vec3( result );
}
#if defined( USE_SHEEN )
float D_Charlie( float roughness, float dotNH ) {
	float alpha = pow2( roughness );
	float invAlpha = 1.0 / alpha;
	float cos2h = dotNH * dotNH;
	float sin2h = max( 1.0 - cos2h, 0.0078125 );
	return ( 2.0 + invAlpha ) * pow( sin2h, invAlpha * 0.5 ) / ( 2.0 * PI );
}
float V_Neubelt( float dotNV, float dotNL ) {
	return saturate( 1.0 / ( 4.0 * ( dotNL + dotNV - dotNL * dotNV ) ) );
}
vec3 BRDF_Sheen( const in vec3 lightDir, const in vec3 viewDir, const in vec3 normal, vec3 sheenColor, const in float sheenRoughness ) {
	vec3 halfDir = normalize( lightDir + viewDir );
	float dotNL = saturate( dot( normal, lightDir ) );
	float dotNV = saturate( dot( normal, viewDir ) );
	float dotNH = saturate( dot( normal, halfDir ) );
	float D = D_Charlie( sheenRoughness, dotNH );
	float V = V_Neubelt( dotNV, dotNL );
	return sheenColor * ( D * V );
}
#endif
float IBLSheenBRDF( const in vec3 normal, const in vec3 viewDir, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	float r2 = roughness * roughness;
	float rInv = 1.0 / ( roughness + 0.1 );
	float a = -1.9362 + 1.0678 * roughness + 0.4573 * r2 - 0.8469 * rInv;
	float b = -0.6014 + 0.5538 * roughness - 0.4670 * r2 - 0.1255 * rInv;
	float DG = exp( a * dotNV + b );
	return saturate( DG );
}
vec3 EnvironmentBRDF( const in vec3 normal, const in vec3 viewDir, const in vec3 specularColor, const in float specularF90, const in float roughness ) {
	float dotNV = saturate( dot( normal, viewDir ) );
	vec2 fab = textureLod( dfgLUT, vec2( roughness, dotNV ), 0.0 ).rg;
	return specularColor * fab.x + specularF90 * fab.y;
}
#ifdef USE_IRIDESCENCE
void computeMultiscatteringIridescence( const in vec2 fab, const in vec3 specularColor, const in float specularF90, const in float iridescence, const in vec3 iridescenceF0, inout vec3 singleScatter, inout vec3 multiScatter ) {
#else
void computeMultiscattering( const in vec2 fab, const in vec3 specularColor, const in float specularF90, inout vec3 singleScatter, inout vec3 multiScatter ) {
#endif
	#ifdef USE_IRIDESCENCE
		vec3 Fr = mix( specularColor, iridescenceF0, iridescence );
	#else
		vec3 Fr = specularColor;
	#endif
	vec3 FssEss = Fr * fab.x + specularF90 * fab.y;
	float Ess = fab.x + fab.y;
	float Ems = 1.0 - Ess;
	vec3 Favg = Fr + ( 1.0 - Fr ) * 0.047619;	vec3 Fms = FssEss * Favg / ( 1.0 - Ems * Favg );
	singleScatter += FssEss;
	multiScatter += Fms * Ems;
}
#if NUM_RECT_AREA_LIGHTS > 0
	void RE_Direct_RectArea_Physical( const in RectAreaLight rectAreaLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
		vec3 normal = geometryNormal;
		vec3 viewDir = geometryViewDir;
		vec3 position = geometryPosition;
		vec3 lightPos = rectAreaLight.position;
		vec3 halfWidth = rectAreaLight.halfWidth;
		vec3 halfHeight = rectAreaLight.halfHeight;
		vec3 lightColor = rectAreaLight.color;
		float roughness = material.roughness;
		vec3 rectCoords[ 4 ];
		rectCoords[ 0 ] = lightPos + halfWidth - halfHeight;		rectCoords[ 1 ] = lightPos - halfWidth - halfHeight;
		rectCoords[ 2 ] = lightPos - halfWidth + halfHeight;
		rectCoords[ 3 ] = lightPos + halfWidth + halfHeight;
		vec2 uv = LTC_Uv( normal, viewDir, roughness );
		vec4 t1 = textureLod( ltc_1, uv, 0.0 );
		vec4 t2 = textureLod( ltc_2, uv, 0.0 );
		mat3 mInv = mat3(
			vec3( t1.x, 0, t1.y ),
			vec3(    0, 1,    0 ),
			vec3( t1.z, 0, t1.w )
		);
		vec3 fresnel = ( material.specularColorBlended * t2.x + ( material.specularF90 - material.specularColorBlended ) * t2.y );
		reflectedLight.directSpecular += lightColor * fresnel * LTC_Evaluate( normal, viewDir, position, mInv, rectCoords );
		reflectedLight.directDiffuse += lightColor * material.diffuseContribution * LTC_Evaluate( normal, viewDir, position, mat3( 1.0 ), rectCoords );
		#ifdef USE_CLEARCOAT
			vec3 Ncc = geometryClearcoatNormal;
			vec2 uvClearcoat = LTC_Uv( Ncc, viewDir, material.clearcoatRoughness );
			vec4 t1Clearcoat = textureLod( ltc_1, uvClearcoat, 0.0 );
			vec4 t2Clearcoat = textureLod( ltc_2, uvClearcoat, 0.0 );
			mat3 mInvClearcoat = mat3(
				vec3( t1Clearcoat.x, 0, t1Clearcoat.y ),
				vec3(             0, 1,             0 ),
				vec3( t1Clearcoat.z, 0, t1Clearcoat.w )
			);
			vec3 fresnelClearcoat = material.clearcoatF0 * t2Clearcoat.x + ( material.clearcoatF90 - material.clearcoatF0 ) * t2Clearcoat.y;
			clearcoatSpecularDirect += lightColor * fresnelClearcoat * LTC_Evaluate( Ncc, viewDir, position, mInvClearcoat, rectCoords );
		#endif
	}
#endif
void RE_Direct_Physical( const in IncidentLight directLight, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	float dotNL = saturate( dot( geometryNormal, directLight.direction ) );
	vec3 irradiance = dotNL * directLight.color;
	#ifdef USE_CLEARCOAT
		float dotNLcc = saturate( dot( geometryClearcoatNormal, directLight.direction ) );
		vec3 ccIrradiance = dotNLcc * directLight.color;
		clearcoatSpecularDirect += ccIrradiance * BRDF_GGX_Clearcoat( directLight.direction, geometryViewDir, geometryClearcoatNormal, material );
	#endif
	#ifdef USE_SHEEN
 
 		sheenSpecularDirect += irradiance * BRDF_Sheen( directLight.direction, geometryViewDir, geometryNormal, material.sheenColor, material.sheenRoughness );
 
 		float sheenAlbedoV = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
 		float sheenAlbedoL = IBLSheenBRDF( geometryNormal, directLight.direction, material.sheenRoughness );
 
 		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * max( sheenAlbedoV, sheenAlbedoL );
 
 		irradiance *= sheenEnergyComp;
 
 	#endif
	vec3 specularBRDF = BRDF_GGX( directLight.direction, geometryViewDir, geometryNormal, material );
	#ifdef USE_RETROREFLECTION
		vec3 retroViewDir = reflect( - geometryViewDir, geometryNormal );
		vec3 retroSpecularBRDF = BRDF_GGX( directLight.direction, retroViewDir, geometryNormal, material );
		specularBRDF = mix( specularBRDF, retroSpecularBRDF, saturate( material.retroreflectivity ) );
	#endif
	reflectedLight.directSpecular += irradiance * specularBRDF * material.multiScatteringCompensation;
	vec3 halfDir = normalize( directLight.direction + geometryViewDir );
	float dotVH = saturate( dot( geometryViewDir, halfDir ) );
	vec3 F = F_Schlick( material.specularColor, material.specularF90, dotVH );
	#ifdef USE_RETROREFLECTION
		vec3 retroHalfDir = normalize( directLight.direction + retroViewDir );
		float dotRetroVH = saturate( dot( retroViewDir, retroHalfDir ) );
		vec3 retroF = F_Schlick( material.specularColor, material.specularF90, dotRetroVH );
		F = mix( F, retroF, saturate( material.retroreflectivity ) );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		vec3 diffuseBRDF = BRDF_EON( directLight.direction, geometryViewDir, geometryNormal, material.diffuseColor, material.diffuseRoughness ) * ( 1.0 - material.metalness );
	#else
		vec3 diffuseBRDF = BRDF_Lambert( material.diffuseContribution );
	#endif
	reflectedLight.directDiffuse += irradiance * diffuseBRDF * ( 1.0 - F );
}
void RE_IndirectDiffuse_Physical( const in vec3 irradiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight ) {
	vec3 singleScattering = vec3( 0.0 );
	vec3 multiScattering = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScattering, multiScattering );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScattering, multiScattering );
	#endif
	#ifdef USE_DIFFUSE_ROUGHNESS
		float dotNV = saturate( dot( geometryNormal, geometryViewDir ) );
		vec3 diffuseAlbedo = EON_DirectionalAlbedo( material.diffuseColor, material.diffuseRoughness, dotNV ) * ( 1.0 - material.metalness );
		vec3 diffuse = irradiance * RECIPROCAL_PI * diffuseAlbedo * ( 1.0 - singleScattering - multiScattering );
	#else
		vec3 diffuse = irradiance * BRDF_Lambert( material.diffuseContribution ) * ( 1.0 - singleScattering - multiScattering );
	#endif
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		sheenSpecularIndirect += irradiance * material.sheenColor * sheenAlbedo * RECIPROCAL_PI;
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		diffuse *= sheenEnergyComp;
	#endif
	reflectedLight.indirectDiffuse += diffuse;
}
void RE_IndirectSpecular_Physical( const in vec3 radiance, const in vec3 clearcoatRadiance, const in vec3 geometryPosition, const in vec3 geometryNormal, const in vec3 geometryViewDir, const in vec3 geometryClearcoatNormal, const in PhysicalMaterial material, inout ReflectedLight reflectedLight) {
	#ifdef USE_CLEARCOAT
		clearcoatSpecularIndirect += clearcoatRadiance * EnvironmentBRDF( geometryClearcoatNormal, geometryViewDir, material.clearcoatF0, material.clearcoatF90, material.clearcoatRoughness );
	#endif
	vec3 singleScatteringDielectric = vec3( 0.0 );
	vec3 multiScatteringDielectric = vec3( 0.0 );
	vec3 singleScatteringMetallic = vec3( 0.0 );
	vec3 multiScatteringMetallic = vec3( 0.0 );
	#ifdef USE_IRIDESCENCE
		computeMultiscatteringIridescence( material.dfg, material.specularColor, material.specularF90, material.iridescence, material.iridescenceF0Dielectric, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscatteringIridescence( material.dfg, material.diffuseColor, material.specularF90, material.iridescence, material.iridescenceF0Metallic, singleScatteringMetallic, multiScatteringMetallic );
	#else
		computeMultiscattering( material.dfg, material.specularColor, material.specularF90, singleScatteringDielectric, multiScatteringDielectric );
		computeMultiscattering( material.dfg, material.diffuseColor, material.specularF90, singleScatteringMetallic, multiScatteringMetallic );
	#endif
	vec3 singleScattering = mix( singleScatteringDielectric, singleScatteringMetallic, material.metalness );
	vec3 multiScattering = mix( multiScatteringDielectric, multiScatteringMetallic, material.metalness );
	vec3 indirectSpecular = radiance * ( singleScattering + multiScattering );
	#ifdef USE_SHEEN
		float sheenAlbedo = IBLSheenBRDF( geometryNormal, geometryViewDir, material.sheenRoughness );
		float sheenEnergyComp = 1.0 - max3( material.sheenColor ) * sheenAlbedo;
		indirectSpecular *= sheenEnergyComp;
	#endif
	reflectedLight.indirectSpecular += indirectSpecular;
}
#define RE_Direct				RE_Direct_Physical
#define RE_Direct_RectArea		RE_Direct_RectArea_Physical
#define RE_IndirectDiffuse		RE_IndirectDiffuse_Physical
#define RE_IndirectSpecular		RE_IndirectSpecular_Physical
float computeSpecularOcclusion( const in float dotNV, const in float ambientOcclusion, const in float roughness ) {
	return saturate( pow( dotNV + ambientOcclusion, exp2( - 16.0 * roughness - 1.0 ) ) - 1.0 + ambientOcclusion );
}
vec3 computeMultiBounceOcclusion( const in float visibility, const in vec3 albedo ) {
	vec3 a = 2.0404 * albedo - 0.3324;
	vec3 b = - 4.7951 * albedo + 0.6417;
	vec3 c = 2.7552 * albedo + 0.6903;
	return max( vec3( visibility ), ( ( visibility * a + b ) * visibility + c ) * visibility );
}`,lights_fragment_begin:`
vec3 geometryPosition = - vViewPosition;
vec3 geometryNormal = normal;
vec3 geometryViewDir = ( isOrthographic ) ? vec3( 0, 0, 1 ) : normalize( vViewPosition );
vec3 geometryClearcoatNormal = vec3( 0.0 );
#ifdef USE_CLEARCOAT
	geometryClearcoatNormal = clearcoatNormal;
#endif
#ifdef USE_IRIDESCENCE
	float dotNVi = saturate( dot( normal, geometryViewDir ) );
	if ( material.iridescenceThickness == 0.0 ) {
		material.iridescence = 0.0;
	} else {
		material.iridescence = saturate( material.iridescence );
	}
	if ( material.iridescence > 0.0 ) {
		vec3 iridescenceFresnelDielectric = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.specularColor );
		vec3 iridescenceFresnelMetallic = evalIridescence( 1.0, material.iridescenceIOR, dotNVi, material.iridescenceThickness, material.diffuseColor );
		material.iridescenceFresnel = mix( iridescenceFresnelDielectric, iridescenceFresnelMetallic, material.metalness );
		material.iridescenceF0Dielectric = Schlick_to_F0( iridescenceFresnelDielectric, 1.0, dotNVi );
		material.iridescenceF0Metallic = Schlick_to_F0( iridescenceFresnelMetallic, 1.0, dotNVi );
	}
#endif
#ifdef STANDARD
	float dotNVms = saturate( dot( geometryNormal, geometryViewDir ) );
	material.dfg = textureLod( dfgLUT, vec2( material.roughness, dotNVms ), 0.0 ).rg;
	#if ( NUM_SUN_LIGHTS > 0 || NUM_DIR_LIGHTS > 0 || NUM_POINT_LIGHTS > 0 || NUM_SPOT_LIGHTS > 0 )
		float EssMs = material.dfg.x + material.dfg.y;
		material.multiScatteringCompensation = 1.0 + material.specularColorBlended * ( 1.0 / EssMs - 1.0 );
	#endif
#endif
IncidentLight directLight;
#if ( NUM_POINT_LIGHTS > 0 ) && defined( RE_Direct )
	PointLight pointLight;
	#if defined( USE_SHADOWMAP ) && NUM_POINT_LIGHT_SHADOWS > 0
	PointLightShadow pointLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHTS; i ++ ) {
		pointLight = pointLights[ i ];
		getPointLightInfo( pointLight, geometryPosition, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_POINT_LIGHT_SHADOWS ) && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
		pointLightShadow = pointLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getPointShadow( pointShadowMap[ i ], pointLightShadow.shadowMapSize, pointLightShadow.shadowIntensity, pointLightShadow.shadowBias, pointLightShadow.shadowRadius, vPointShadowCoord[ i ], pointLightShadow.shadowCameraNear, pointLightShadow.shadowCameraFar ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SPOT_LIGHTS > 0 ) && defined( RE_Direct )
	SpotLight spotLight;
	vec4 spotColor;
	vec3 spotLightCoord;
	bool inSpotLightMap;
	#if defined( USE_SHADOWMAP ) && NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHTS; i ++ ) {
		spotLight = spotLights[ i ];
		getSpotLightInfo( spotLight, geometryPosition, directLight );
		#if ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#define SPOT_LIGHT_MAP_INDEX UNROLLED_LOOP_INDEX
		#elif ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		#define SPOT_LIGHT_MAP_INDEX NUM_SPOT_LIGHT_MAPS
		#else
		#define SPOT_LIGHT_MAP_INDEX ( UNROLLED_LOOP_INDEX - NUM_SPOT_LIGHT_SHADOWS + NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS )
		#endif
		#if ( SPOT_LIGHT_MAP_INDEX < NUM_SPOT_LIGHT_MAPS )
			spotLightCoord = vSpotLightCoord[ i ].xyz / vSpotLightCoord[ i ].w;
			inSpotLightMap = all( lessThan( abs( spotLightCoord * 2. - 1. ), vec3( 1.0 ) ) );
			spotColor = texture2D( spotLightMap[ SPOT_LIGHT_MAP_INDEX ], spotLightCoord.xy );
			directLight.color = inSpotLightMap ? directLight.color * spotColor.rgb : directLight.color;
		#endif
		#undef SPOT_LIGHT_MAP_INDEX
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
		spotLightShadow = spotLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( spotShadowMap[ i ], spotLightShadow.shadowMapSize, spotLightShadow.shadowIntensity, spotLightShadow.shadowBias, spotLightShadow.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_SUN_LIGHTS > 0 ) && defined( RE_Direct )
	SunLight sunLight;
	#if defined( USE_SHADOWMAP ) && NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHTS; i ++ ) {
		sunLight = sunLights[ i ];
		getSunLightInfo( sunLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_SUN_LIGHT_SHADOWS )
		sunLightShadow = sunLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getSunShadow( sunShadowMap[ i ], sunLightShadow, UNROLLED_LOOP_INDEX ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )
	DirectionalLight directionalLight;
	#if defined( USE_SHADOWMAP ) && NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLightShadow;
	#endif
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHTS; i ++ ) {
		directionalLight = directionalLights[ i ];
		getDirectionalLightInfo( directionalLight, directLight );
		#if defined( USE_SHADOWMAP ) && ( UNROLLED_LOOP_INDEX < NUM_DIR_LIGHT_SHADOWS )
		directionalLightShadow = directionalLightShadows[ i ];
		directLight.color *= ( directLight.visible && receiveShadow ) ? getShadow( directionalShadowMap[ i ], directionalLightShadow.shadowMapSize, directionalLightShadow.shadowIntensity, directionalLightShadow.shadowBias, directionalLightShadow.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
		#endif
		RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if ( NUM_RECT_AREA_LIGHTS > 0 ) && defined( RE_Direct_RectArea )
	RectAreaLight rectAreaLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_RECT_AREA_LIGHTS; i ++ ) {
		rectAreaLight = rectAreaLights[ i ];
		RE_Direct_RectArea( rectAreaLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
	}
	#pragma unroll_loop_end
#endif
#if defined( RE_IndirectDiffuse )
	vec3 irradiance = getAmbientLightIrradiance( ambientLightColor );
	#if ( NUM_HEMI_LIGHTS > 0 )
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_HEMI_LIGHTS; i ++ ) {
			irradiance += getHemisphereLightIrradiance( hemisphereLights[ i ], geometryNormal );
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_LIGHT_PROBE_GRIDS > 0
		vec3 probeWorldPos = ( ( vec4( geometryPosition, 1.0 ) - viewMatrix[ 3 ] ) * viewMatrix ).xyz;
		vec3 probeWorldNormal = transformNormalByInverseViewMatrix( geometryNormal, viewMatrix );
		int probeGrid = - 1;
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( isInsideLightProbeGrid( probeWorldPos, probeWorldNormal, probesMin[ i ], probesMax[ i ], probesResolution[ i ] ) ) probeGrid = UNROLLED_LOOP_INDEX;
		}
		#pragma unroll_loop_end
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_LIGHT_PROBE_GRIDS; i ++ ) {
			if ( probeGrid == UNROLLED_LOOP_INDEX ) irradiance += getLightProbeGridIrradiance( probesSH[ i ], probesMin[ i ], probesMax[ i ], probesResolution[ i ], probeWorldPos, probeWorldNormal ) * probesIntensity[ i ];
		}
		#pragma unroll_loop_end
	#endif
#endif
#if defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 radianceNormal = getAnisotropyBentNormal( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 radianceNormal = geometryNormal;
	#endif
	vec3 radiance = getIndirectLightRadiance( reflect( - geometryViewDir, radianceNormal ), radianceNormal, material.roughness );
	#ifdef USE_RETROREFLECTION
		radiance = mix( radiance, getIndirectLightRadiance( geometryViewDir, radianceNormal, material.roughness ), saturate( material.retroreflectivity ) );
	#endif
	vec3 clearcoatRadiance = vec3( 0.0 );
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIndirectLightRadiance( reflect( - geometryViewDir, geometryClearcoatNormal ), geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_maps:`#if defined( RE_IndirectDiffuse )
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		vec3 lightMapIrradiance = lightMapTexel.rgb * lightMapIntensity;
		irradiance += lightMapIrradiance;
	#endif
	#if defined( USE_ENVMAP ) && defined( ENVMAP_TYPE_PMREM )
		#if defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG )
			irradiance += getIBLIrradiance( geometryNormal );
		#endif
	#endif
#endif
#if defined( USE_ENVMAP ) && defined( RE_IndirectSpecular )
	#ifdef USE_ANISOTROPY
		vec3 iblRadiance = getIBLAnisotropyRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
	#else
		vec3 iblRadiance = getIBLRadiance( geometryViewDir, geometryNormal, material.roughness );
	#endif
	#ifdef USE_RETROREFLECTION
		#ifdef USE_ANISOTROPY
			vec3 retroIBLRadiance = getIBLAnisotropyRetroRadiance( geometryViewDir, geometryNormal, material.roughness, material.anisotropyB, material.anisotropy );
		#else
			vec3 retroIBLRadiance = getIBLRetroRadiance( geometryViewDir, geometryNormal, material.roughness );
		#endif
		iblRadiance = mix( iblRadiance, retroIBLRadiance, saturate( material.retroreflectivity ) );
	#endif
	radiance += iblRadiance;
	#ifdef USE_CLEARCOAT
		clearcoatRadiance += getIBLRadiance( geometryViewDir, geometryClearcoatNormal, material.clearcoatRoughness );
	#endif
#endif`,lights_fragment_end:`#if defined( RE_IndirectDiffuse )
	RE_IndirectDiffuse( irradiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif
#if defined( RE_IndirectSpecular )
	RE_IndirectSpecular( radiance, clearcoatRadiance, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );
#endif`,lightprobes_pars_fragment:`#if NUM_LIGHT_PROBE_GRIDS > 0
uniform highp sampler3D probesSH[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMin[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesMax[ NUM_LIGHT_PROBE_GRIDS ];
uniform vec3 probesResolution[ NUM_LIGHT_PROBE_GRIDS ];
uniform float probesIntensity[ NUM_LIGHT_PROBE_GRIDS ];
bool isInsideLightProbeGrid( vec3 worldPos, vec3 worldNormal, vec3 probesMin, vec3 probesMax, vec3 probesResolution ) {
	vec3 spacing = ( probesMax - probesMin ) / probesResolution;
	vec3 samplePos = worldPos + worldNormal * spacing * 0.5 * step( 1.5, probesResolution );
	vec3 margin = spacing * 0.01;
	return all( greaterThanEqual( samplePos, probesMin - margin ) ) && all( lessThanEqual( samplePos, probesMax + margin ) );
}
vec3 getLightProbeGridIrradiance( highp sampler3D probesSH, vec3 probesMin, vec3 probesMax, vec3 probesResolution, vec3 worldPos, vec3 worldNormal ) {
	vec3 res = probesResolution;
	vec3 gridRange = probesMax - probesMin;
	vec3 probeSpacing = gridRange / res;
	vec3 samplePos = worldPos + worldNormal * probeSpacing * 0.5;
	vec3 uvw = clamp( ( samplePos - probesMin ) / gridRange, 0.5 / res, 1.0 - 0.5 / res );
	float nz          = res.z;
	float paddedSlices = nz + 2.0;
	float atlasDepth  = 7.0 * paddedSlices;
	float uvZBase     = uvw.z * nz + 1.0;
	vec4 s0 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase                       ) / atlasDepth ), 0.0 );
	vec4 s1 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase +       paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s2 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 2.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s3 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 3.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s4 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 4.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s5 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 5.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec4 s6 = textureLod( probesSH, vec3( uvw.xy, ( uvZBase + 6.0 * paddedSlices   ) / atlasDepth ), 0.0 );
	vec3 c0 = s0.xyz;
	vec3 c1 = vec3( s0.w, s1.xy );
	vec3 c2 = vec3( s1.zw, s2.x );
	vec3 c3 = s2.yzw;
	vec3 c4 = s3.xyz;
	vec3 c5 = vec3( s3.w, s4.xy );
	vec3 c6 = vec3( s4.zw, s5.x );
	vec3 c7 = s5.yzw;
	vec3 c8 = s6.xyz;
	float x = worldNormal.x, y = worldNormal.y, z = worldNormal.z;
	vec3 result = c0 * 0.886227;
	result += c1 * 2.0 * 0.511664 * y;
	result += c2 * 2.0 * 0.511664 * z;
	result += c3 * 2.0 * 0.511664 * x;
	result += c4 * 2.0 * 0.429043 * x * y;
	result += c5 * 2.0 * 0.429043 * y * z;
	result += c6 * ( 0.743125 * z * z - 0.247708 );
	result += c7 * 2.0 * 0.429043 * x * z;
	result += c8 * 0.429043 * ( x * x - y * y );
	return max( result, vec3( 0.0 ) );
}
#endif`,logdepthbuf_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	gl_FragDepth = vIsPerspective == 0.0 ? gl_FragCoord.z : log2( vFragDepth ) * logDepthBufFC * 0.5;
#endif`,logdepthbuf_pars_fragment:`#if defined( USE_LOGARITHMIC_DEPTH_BUFFER )
	uniform float logDepthBufFC;
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_pars_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	varying float vFragDepth;
	varying float vIsPerspective;
#endif`,logdepthbuf_vertex:`#ifdef USE_LOGARITHMIC_DEPTH_BUFFER
	vFragDepth = 1.0 + gl_Position.w;
	vIsPerspective = float( isPerspectiveMatrix( projectionMatrix ) );
#endif`,map_fragment:`#ifdef USE_MAP
	vec4 sampledDiffuseColor = texture2D( map, vMapUv );
	#ifdef DECODE_VIDEO_TEXTURE
		sampledDiffuseColor = sRGBTransferEOTF( sampledDiffuseColor );
	#endif
	diffuseColor *= sampledDiffuseColor;
#endif`,map_pars_fragment:`#ifdef USE_MAP
	uniform sampler2D map;
#endif`,map_particle_fragment:`#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
	#if defined( USE_POINTS_UV )
		vec2 uv = vUv;
	#else
		vec2 uv = ( uvTransform * vec3( gl_PointCoord.x, 1.0 - gl_PointCoord.y, 1 ) ).xy;
	#endif
#endif
#ifdef USE_MAP
	diffuseColor *= texture2D( map, uv );
#endif
#ifdef USE_ALPHAMAP
	diffuseColor.a *= texture2D( alphaMap, uv ).g;
#endif`,map_particle_pars_fragment:`#if defined( USE_POINTS_UV )
	varying vec2 vUv;
#else
	#if defined( USE_MAP ) || defined( USE_ALPHAMAP )
		uniform mat3 uvTransform;
	#endif
#endif
#ifdef USE_MAP
	uniform sampler2D map;
#endif
#ifdef USE_ALPHAMAP
	uniform sampler2D alphaMap;
#endif`,metalnessmap_fragment:`float metalnessFactor = metalness;
#ifdef USE_METALNESSMAP
	vec4 texelMetalness = texture2D( metalnessMap, vMetalnessMapUv );
	metalnessFactor *= texelMetalness.b;
#endif`,metalnessmap_pars_fragment:`#ifdef USE_METALNESSMAP
	uniform sampler2D metalnessMap;
#endif`,morphinstance_vertex:`#ifdef USE_INSTANCING_MORPH
	float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	float morphTargetBaseInfluence = texelFetch( morphTexture, ivec2( 0, gl_InstanceID ), 0 ).r;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		morphTargetInfluences[i] =  texelFetch( morphTexture, ivec2( i + 1, gl_InstanceID ), 0 ).r;
	}
#endif`,morphcolor_vertex:`#if defined( USE_MORPHCOLORS )
	#if defined( USE_COLOR_ALPHA )
		vColor *= morphTargetBaseInfluence;
	#elif defined( USE_COLOR )
		vColor.rgb *= morphTargetBaseInfluence;
	#endif
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		#if defined( USE_COLOR_ALPHA )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor += getMorph( gl_VertexID, i, 2 ) * morphTargetInfluences[ i ];
		#elif defined( USE_COLOR )
			if ( morphTargetInfluences[ i ] != 0.0 ) vColor.rgb += getMorph( gl_VertexID, i, 2 ).rgb * morphTargetInfluences[ i ];
		#endif
	}
#endif`,morphnormal_vertex:`#ifdef USE_MORPHNORMALS
	objectNormal *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) objectNormal += getMorph( gl_VertexID, i, 1 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,morphtarget_pars_vertex:`#ifdef USE_MORPHTARGETS
	#ifndef USE_INSTANCING_MORPH
		uniform float morphTargetBaseInfluence;
		uniform float morphTargetInfluences[ MORPHTARGETS_COUNT ];
	#endif
	uniform sampler2DArray morphTargetsTexture;
	uniform ivec2 morphTargetsTextureSize;
	vec4 getMorph( const in int vertexIndex, const in int morphTargetIndex, const in int offset ) {
		int texelIndex = vertexIndex * MORPHTARGETS_TEXTURE_STRIDE + offset;
		int y = texelIndex / morphTargetsTextureSize.x;
		int x = texelIndex - y * morphTargetsTextureSize.x;
		ivec3 morphUV = ivec3( x, y, morphTargetIndex );
		return texelFetch( morphTargetsTexture, morphUV, 0 );
	}
#endif`,morphtarget_vertex:`#ifdef USE_MORPHTARGETS
	transformed *= morphTargetBaseInfluence;
	for ( int i = 0; i < MORPHTARGETS_COUNT; i ++ ) {
		if ( morphTargetInfluences[ i ] != 0.0 ) transformed += getMorph( gl_VertexID, i, 0 ).xyz * morphTargetInfluences[ i ];
	}
#endif`,normal_fragment_begin:`float faceDirection = gl_FrontFacing ? 1.0 : - 1.0;
#ifdef FLAT_SHADED
	vec3 fdx = dFdx( vViewPosition );
	vec3 fdy = dFdy( vViewPosition );
	vec3 normal = normalize( cross( fdx, fdy ) );
#else
	vec3 normal = normalize( vNormal );
	#ifdef DOUBLE_SIDED
		normal *= faceDirection;
	#endif
#endif
#if defined( USE_NORMALMAP_TANGENTSPACE ) || defined( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY )
	#ifdef USE_TANGENT
		mat3 tbn = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn = getTangentFrame( - vViewPosition, normal,
		#if defined( USE_NORMALMAP )
			vNormalMapUv
		#elif defined( USE_CLEARCOAT_NORMALMAP )
			vClearcoatNormalMapUv
		#else
			vUv
		#endif
		);
	#endif
	#ifdef DOUBLE_SIDED
		tbn[0] *= faceDirection;
		tbn[1] *= faceDirection;
	#endif
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	#ifdef USE_TANGENT
		mat3 tbn2 = mat3( normalize( vTangent ), normalize( vBitangent ), normal );
	#else
		mat3 tbn2 = getTangentFrame( - vViewPosition, normal, vClearcoatNormalMapUv );
	#endif
	#ifdef DOUBLE_SIDED
		tbn2[0] *= faceDirection;
		tbn2[1] *= faceDirection;
	#endif
#endif
vec3 nonPerturbedNormal = normal;`,normal_fragment_maps:`#ifdef USE_NORMALMAP_OBJECTSPACE
	normal = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#ifdef FLIP_SIDED
		normal = - normal;
	#endif
	#ifdef DOUBLE_SIDED
		normal = normal * faceDirection;
	#endif
	normal = normalize( normalMatrix * normal );
#elif defined( USE_NORMALMAP_TANGENTSPACE )
	vec3 mapN = texture2D( normalMap, vNormalMapUv ).xyz * 2.0 - 1.0;
	#if defined( USE_PACKED_NORMALMAP )
		mapN = vec3( mapN.xy, sqrt( saturate( 1.0 - dot( mapN.xy, mapN.xy ) ) ) );
	#endif
	mapN.xy *= normalScale;
	normal = normalize( tbn * mapN );
#elif defined( USE_BUMPMAP )
	normal = perturbNormalArb( - vViewPosition, normal, dHdxy_fwd(), faceDirection );
#endif`,normal_pars_fragment:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_pars_vertex:`#ifndef FLAT_SHADED
	varying vec3 vNormal;
	#ifdef USE_TANGENT
		varying vec3 vTangent;
		varying vec3 vBitangent;
	#endif
#endif`,normal_vertex:`#ifndef FLAT_SHADED
	vNormal = normalize( transformedNormal );
	#ifdef USE_TANGENT
		vTangent = normalize( transformedTangent );
		vBitangent = normalize( cross( vNormal, vTangent ) * tangent.w );
		#ifdef FLIP_SIDED
			vBitangent = - vBitangent;
		#endif
	#endif
#endif`,normalmap_pars_fragment:`#ifdef USE_NORMALMAP
	uniform sampler2D normalMap;
	uniform vec2 normalScale;
#endif
#ifdef USE_NORMALMAP_OBJECTSPACE
	uniform mat3 normalMatrix;
#endif
#if ! defined ( USE_TANGENT ) && ( defined ( USE_NORMALMAP_TANGENTSPACE ) || defined ( USE_CLEARCOAT_NORMALMAP ) || defined( USE_ANISOTROPY ) )
	mat3 getTangentFrame( vec3 eye_pos, vec3 surf_norm, vec2 uv ) {
		vec3 q0 = dFdx( eye_pos.xyz );
		vec3 q1 = dFdy( eye_pos.xyz );
		vec2 st0 = dFdx( uv.st );
		vec2 st1 = dFdy( uv.st );
		vec3 N = surf_norm;
		vec3 q1perp = cross( q1, N );
		vec3 q0perp = cross( N, q0 );
		vec3 T = q1perp * st0.x + q0perp * st1.x;
		vec3 B = q1perp * st0.y + q0perp * st1.y;
		float det = max( dot( T, T ), dot( B, B ) );
		float scale = ( det == 0.0 ) ? 0.0 : inversesqrt( det );
		return mat3( T * scale, B * scale, N );
	}
#endif`,clearcoat_normal_fragment_begin:`#ifdef USE_CLEARCOAT
	vec3 clearcoatNormal = nonPerturbedNormal;
#endif`,clearcoat_normal_fragment_maps:`#ifdef USE_CLEARCOAT_NORMALMAP
	vec3 clearcoatMapN = texture2D( clearcoatNormalMap, vClearcoatNormalMapUv ).xyz * 2.0 - 1.0;
	clearcoatMapN.xy *= clearcoatNormalScale;
	clearcoatNormal = normalize( tbn2 * clearcoatMapN );
#endif`,clearcoat_pars_fragment:`#ifdef USE_CLEARCOATMAP
	uniform sampler2D clearcoatMap;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform sampler2D clearcoatNormalMap;
	uniform vec2 clearcoatNormalScale;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform sampler2D clearcoatRoughnessMap;
#endif`,iridescence_pars_fragment:`#ifdef USE_IRIDESCENCEMAP
	uniform sampler2D iridescenceMap;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform sampler2D iridescenceThicknessMap;
#endif`,opaque_fragment:`#ifdef OPAQUE
diffuseColor.a = 1.0;
#endif
#ifdef USE_TRANSMISSION
diffuseColor.a *= material.transmissionAlpha;
#endif
gl_FragColor = vec4( outgoingLight, diffuseColor.a );`,packing:`vec3 packNormalToRGB( const in vec3 normal ) {
	return normalize( normal ) * 0.5 + 0.5;
}
vec3 unpackRGBToNormal( const in vec3 rgb ) {
	return 2.0 * rgb.xyz - 1.0;
}
const float PackUpscale = 256. / 255.;const float UnpackDownscale = 255. / 256.;const float ShiftRight8 = 1. / 256.;
const float Inv255 = 1. / 255.;
const vec4 PackFactors = vec4( 1.0, 256.0, 256.0 * 256.0, 256.0 * 256.0 * 256.0 );
const vec2 UnpackFactors2 = vec2( UnpackDownscale, 1.0 / PackFactors.g );
const vec3 UnpackFactors3 = vec3( UnpackDownscale / PackFactors.rg, 1.0 / PackFactors.b );
const vec4 UnpackFactors4 = vec4( UnpackDownscale / PackFactors.rgb, 1.0 / PackFactors.a );
vec4 packDepthToRGBA( const in float v ) {
	if( v <= 0.0 )
		return vec4( 0., 0., 0., 0. );
	if( v >= 1.0 )
		return vec4( 1., 1., 1., 1. );
	float vuf;
	float af = modf( v * PackFactors.a, vuf );
	float bf = modf( vuf * ShiftRight8, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec4( vuf * Inv255, gf * PackUpscale, bf * PackUpscale, af );
}
vec3 packDepthToRGB( const in float v ) {
	if( v <= 0.0 )
		return vec3( 0., 0., 0. );
	if( v >= 1.0 )
		return vec3( 1., 1., 1. );
	float vuf;
	float bf = modf( v * PackFactors.b, vuf );
	float gf = modf( vuf * ShiftRight8, vuf );
	return vec3( vuf * Inv255, gf * PackUpscale, bf );
}
vec2 packDepthToRG( const in float v ) {
	if( v <= 0.0 )
		return vec2( 0., 0. );
	if( v >= 1.0 )
		return vec2( 1., 1. );
	float vuf;
	float gf = modf( v * 256., vuf );
	return vec2( vuf * Inv255, gf );
}
float unpackRGBAToDepth( const in vec4 v ) {
	return dot( v, UnpackFactors4 );
}
float unpackRGBToDepth( const in vec3 v ) {
	return dot( v, UnpackFactors3 );
}
float unpackRGToDepth( const in vec2 v ) {
	return v.r * UnpackFactors2.r + v.g * UnpackFactors2.g;
}
vec4 pack2HalfToRGBA( const in vec2 v ) {
	vec4 r = vec4( v.x, fract( v.x * 255.0 ), v.y, fract( v.y * 255.0 ) );
	return vec4( r.x - r.y / 255.0, r.y, r.z - r.w / 255.0, r.w );
}
vec2 unpackRGBATo2Half( const in vec4 v ) {
	return vec2( v.x + ( v.y / 255.0 ), v.z + ( v.w / 255.0 ) );
}
float viewZToOrthographicDepth( const in float viewZ, const in float near, const in float far ) {
	return ( viewZ + near ) / ( near - far );
}
float orthographicDepthToViewZ( const in float depth, const in float near, const in float far ) {
	#ifdef USE_REVERSED_DEPTH_BUFFER
	
		return depth * ( far - near ) - far;
	#else
		return depth * ( near - far ) - near;
	#endif
}
float viewZToPerspectiveDepth( const in float viewZ, const in float near, const in float far ) {
	return ( ( near + viewZ ) * far ) / ( ( far - near ) * viewZ );
}
float perspectiveDepthToViewZ( const in float depth, const in float near, const in float far ) {
	
	#ifdef USE_REVERSED_DEPTH_BUFFER
		return ( near * far ) / ( ( near - far ) * depth - near );
	#else
		return ( near * far ) / ( ( far - near ) * depth - far );
	#endif
}`,premultiplied_alpha_fragment:`#ifdef PREMULTIPLIED_ALPHA
	gl_FragColor.rgb *= gl_FragColor.a;
#endif`,project_vertex:`vec4 mvPosition = vec4( transformed, 1.0 );
#ifdef USE_BATCHING
	mvPosition = batchingMatrix * mvPosition;
#endif
#ifdef USE_INSTANCING
	mvPosition = instanceMatrix * mvPosition;
#endif
mvPosition = modelViewMatrix * mvPosition;
gl_Position = projectionMatrix * mvPosition;`,dithering_fragment:`#ifdef DITHERING
	gl_FragColor.rgb = dithering( gl_FragColor.rgb );
#endif`,dithering_pars_fragment:`#ifdef DITHERING
	vec3 dithering( vec3 color ) {
		float grid_position = rand( gl_FragCoord.xy );
		vec3 dither_shift_RGB = vec3( 0.25 / 255.0, -0.25 / 255.0, 0.25 / 255.0 );
		dither_shift_RGB = mix( 2.0 * dither_shift_RGB, -2.0 * dither_shift_RGB, grid_position );
		return color + dither_shift_RGB;
	}
#endif`,roughnessmap_fragment:`float roughnessFactor = roughness;
#ifdef USE_ROUGHNESSMAP
	vec4 texelRoughness = texture2D( roughnessMap, vRoughnessMapUv );
	roughnessFactor *= texelRoughness.g;
#endif`,roughnessmap_pars_fragment:`#ifdef USE_ROUGHNESSMAP
	uniform sampler2D roughnessMap;
#endif`,shadowmap_pars_fragment:`#if NUM_SPOT_LIGHT_COORDS > 0
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#if NUM_SPOT_LIGHT_MAPS > 0
	uniform sampler2D spotLightMap[ NUM_SPOT_LIGHT_MAPS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		#define SUN_LIGHT_CASCADES 2
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#else
			uniform sampler2D sunShadowMap[ NUM_SUN_LIGHT_SHADOWS ];
		#endif
		uniform mat4 sunShadowMatrix[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		uniform vec4 sunShadowCascade[ NUM_SUN_LIGHT_SHADOWS * SUN_LIGHT_CASCADES ];
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
		struct SunLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SunLightShadow sunLightShadows[ NUM_SUN_LIGHT_SHADOWS ];
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#else
			uniform sampler2D directionalShadowMap[ NUM_DIR_LIGHT_SHADOWS ];
		#endif
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform sampler2DShadow spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#else
			uniform sampler2D spotShadowMap[ NUM_SPOT_LIGHT_SHADOWS ];
		#endif
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#if defined( SHADOWMAP_TYPE_PCF )
			uniform samplerCubeShadow pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#elif defined( SHADOWMAP_TYPE_BASIC )
			uniform samplerCube pointShadowMap[ NUM_POINT_LIGHT_SHADOWS ];
		#endif
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float interleavedGradientNoise( vec2 position ) {
			return fract( 52.9829189 * fract( dot( position, vec2( 0.06711056, 0.00583715 ) ) ) );
		}
		vec2 vogelDiskSample( int sampleIndex, int samplesCount, float phi ) {
			const float goldenAngle = 2.399963229728653;
			float r = sqrt( ( float( sampleIndex ) + 0.5 ) / float( samplesCount ) );
			float theta = float( sampleIndex ) * goldenAngle + phi;
			return vec2( cos( theta ), sin( theta ) ) * r;
		}
	#endif
	#if defined( SHADOWMAP_TYPE_PCF )
		float getShadow( sampler2DShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 texelSize = vec2( 1.0 ) / shadowMapSize;
				vec2 radius = shadowRadius * texelSize;
				float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
				shadow = (
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 0, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 1, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 2, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 3, 5, phi ) * radius, shadowCoord.z ) ) +
					texture( shadowMap, vec3( shadowCoord.xy + vogelDiskSample( 4, 5, phi ) * radius, shadowCoord.z ) )
				) * 0.2;
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#elif defined( SHADOWMAP_TYPE_VSM )
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				vec2 distribution = textureLod( shadowMap, shadowCoord.xy, 0.0 ).rg;
				float mean = distribution.x;
				float variance = distribution.y * distribution.y;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					float hard_shadow = step( mean, shadowCoord.z );
				#else
					float hard_shadow = step( shadowCoord.z, mean );
				#endif
				
				if ( hard_shadow == 1.0 ) {
					shadow = 1.0;
				} else {
					variance = max( variance, 0.0000001 );
					float d = shadowCoord.z - mean;
					float p_max = variance / ( variance + d * d );
					p_max = clamp( ( p_max - 0.3 ) / 0.65, 0.0, 1.0 );
					shadow = max( hard_shadow, p_max );
				}
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#else
		float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord ) {
			float shadow = 1.0;
			shadowCoord.xyz /= shadowCoord.w;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				shadowCoord.z -= shadowBias;
			#else
				shadowCoord.z += shadowBias;
			#endif
			bool inFrustum = shadowCoord.x >= 0.0 && shadowCoord.x <= 1.0 && shadowCoord.y >= 0.0 && shadowCoord.y <= 1.0;
			bool frustumTest = inFrustum && shadowCoord.z <= 1.0;
			if ( frustumTest ) {
				float depth = textureLod( shadowMap, shadowCoord.xy, 0.0 ).r;
				#ifdef USE_REVERSED_DEPTH_BUFFER
					shadow = step( depth, shadowCoord.z );
				#else
					shadow = step( shadowCoord.z, depth );
				#endif
			}
			return mix( 1.0, shadow, shadowIntensity );
		}
	#endif
	#if NUM_SUN_LIGHT_SHADOWS > 0
		float getSunShadow(
			#if defined( SHADOWMAP_TYPE_PCF )
				sampler2DShadow shadowMap,
			#else
				sampler2D shadowMap,
			#endif
			SunLightShadow sunLightShadow,
			int shadowIndex
		) {
			vec4 shadowWorldPosition = vec4( vSunShadowWorldPosition.xyz + vSunShadowWorldNormal * sunLightShadow.shadowNormalBias, 1.0 );
			float viewDepth = vSunShadowWorldPosition.w;
			int cascadeOffset = shadowIndex * SUN_LIGHT_CASCADES;
			float shadow = 1.0;
			for ( int i = SUN_LIGHT_CASCADES - 1; i >= 0; i -- ) {
				vec4 cascade = sunShadowCascade[ cascadeOffset + i ];
				if ( viewDepth >= cascade.x && viewDepth < cascade.y ) {
					float cascadeShadow = getShadow(
						shadowMap,
						sunLightShadow.shadowMapSize,
						sunLightShadow.shadowIntensity,
						sunLightShadow.shadowBias,
						sunLightShadow.shadowRadius,
						sunShadowMatrix[ cascadeOffset + i ] * shadowWorldPosition
					);
					shadow = mix( cascadeShadow, shadow, smoothstep( cascade.z, cascade.y, viewDepth ) );
				}
			}
			return shadow;
		}
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
	#if defined( SHADOWMAP_TYPE_PCF )
	float getPointShadow( samplerCubeShadow shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 bd3D = normalize( lightToPosition );
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float lightDistance = length( lightToPosition );
			float depthRange = shadowCameraFar - shadowCameraNear;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				float depthA = - shadowCameraNear / depthRange - shadowBias;
				float depthB = shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#else
				float depthA = shadowCameraFar / depthRange + shadowBias;
				float depthB = - shadowCameraNear * shadowCameraFar / ( depthRange * lightDistance );
			#endif
			float texelSize = shadowRadius / shadowMapSize.x;
			vec3 absDir = abs( bd3D );
			vec3 tangent = absDir.x > absDir.z ? vec3( 0.0, 1.0, 0.0 ) : vec3( 1.0, 0.0, 0.0 );
			tangent = normalize( cross( bd3D, tangent ) );
			vec3 bitangent = cross( bd3D, tangent );
			float phi = interleavedGradientNoise( gl_FragCoord.xy ) * PI2;
			shadow = 0.0;
			for ( int i = 0; i < 5; i ++ ) {
				vec2 offset = vogelDiskSample( i, 5, phi );
				vec3 direction = bd3D + ( tangent * offset.x + bitangent * offset.y ) * texelSize;
				vec3 absDirection = abs( direction );
				float dp = depthA + depthB / max( max( absDirection.x, absDirection.y ), absDirection.z );
				shadow += texture( shadowMap, vec4( direction, dp ) );
			}
			shadow *= 0.2;
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#elif defined( SHADOWMAP_TYPE_BASIC )
	float getPointShadow( samplerCube shadowMap, vec2 shadowMapSize, float shadowIntensity, float shadowBias, float shadowRadius, vec4 shadowCoord, float shadowCameraNear, float shadowCameraFar ) {
		float shadow = 1.0;
		vec3 lightToPosition = shadowCoord.xyz;
		vec3 absVec = abs( lightToPosition );
		float viewSpaceZ = max( max( absVec.x, absVec.y ), absVec.z );
		if ( viewSpaceZ - shadowCameraFar <= 0.0 && viewSpaceZ - shadowCameraNear >= 0.0 ) {
			float dp = ( shadowCameraFar * ( viewSpaceZ - shadowCameraNear ) ) / ( viewSpaceZ * ( shadowCameraFar - shadowCameraNear ) );
			dp += shadowBias;
			vec3 bd3D = normalize( lightToPosition );
			float depth = textureLod( shadowMap, bd3D, 0.0 ).r;
			#ifdef USE_REVERSED_DEPTH_BUFFER
				depth = 1.0 - depth;
			#endif
			shadow = step( dp, depth );
		}
		return mix( 1.0, shadow, shadowIntensity );
	}
	#endif
	#endif
#endif`,shadowmap_pars_vertex:`#if NUM_SPOT_LIGHT_COORDS > 0
	uniform mat4 spotLightMatrix[ NUM_SPOT_LIGHT_COORDS ];
	varying vec4 vSpotLightCoord[ NUM_SPOT_LIGHT_COORDS ];
#endif
#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
		varying vec4 vSunShadowWorldPosition;
		varying vec3 vSunShadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		uniform mat4 directionalShadowMatrix[ NUM_DIR_LIGHT_SHADOWS ];
		varying vec4 vDirectionalShadowCoord[ NUM_DIR_LIGHT_SHADOWS ];
		struct DirectionalLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform DirectionalLightShadow directionalLightShadows[ NUM_DIR_LIGHT_SHADOWS ];
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
		struct SpotLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
		};
		uniform SpotLightShadow spotLightShadows[ NUM_SPOT_LIGHT_SHADOWS ];
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		uniform mat4 pointShadowMatrix[ NUM_POINT_LIGHT_SHADOWS ];
		varying vec4 vPointShadowCoord[ NUM_POINT_LIGHT_SHADOWS ];
		struct PointLightShadow {
			float shadowIntensity;
			float shadowBias;
			float shadowNormalBias;
			float shadowRadius;
			vec2 shadowMapSize;
			float shadowCameraNear;
			float shadowCameraFar;
		};
		uniform PointLightShadow pointLightShadows[ NUM_POINT_LIGHT_SHADOWS ];
	#endif
#endif`,shadowmap_vertex:`#if ( defined( USE_SHADOWMAP ) && ( NUM_DIR_LIGHT_SHADOWS > 0 || NUM_SUN_LIGHT_SHADOWS > 0 || NUM_POINT_LIGHT_SHADOWS > 0 ) ) || ( NUM_SPOT_LIGHT_COORDS > 0 )
	#ifdef HAS_NORMAL
		vec3 shadowWorldNormal = transformNormalByInverseViewMatrix( transformedNormal, viewMatrix );
	#else
		vec3 shadowWorldNormal = vec3( 0.0 );
	#endif
	vec4 shadowWorldPosition;
#endif
#if defined( USE_SHADOWMAP )
	#if NUM_SUN_LIGHT_SHADOWS > 0
		vSunShadowWorldPosition = vec4( worldPosition.xyz, - mvPosition.z );
		vSunShadowWorldNormal = shadowWorldNormal;
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * directionalLightShadows[ i ].shadowNormalBias, 0 );
			vDirectionalShadowCoord[ i ] = directionalShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0
		#pragma unroll_loop_start
		for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
			shadowWorldPosition = worldPosition + vec4( shadowWorldNormal * pointLightShadows[ i ].shadowNormalBias, 0 );
			vPointShadowCoord[ i ] = pointShadowMatrix[ i ] * shadowWorldPosition;
		}
		#pragma unroll_loop_end
	#endif
#endif
#if NUM_SPOT_LIGHT_COORDS > 0
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_COORDS; i ++ ) {
		shadowWorldPosition = worldPosition;
		#if ( defined( USE_SHADOWMAP ) && UNROLLED_LOOP_INDEX < NUM_SPOT_LIGHT_SHADOWS )
			shadowWorldPosition.xyz += shadowWorldNormal * spotLightShadows[ i ].shadowNormalBias;
		#endif
		vSpotLightCoord[ i ] = spotLightMatrix[ i ] * shadowWorldPosition;
	}
	#pragma unroll_loop_end
#endif`,shadowmask_pars_fragment:`float getShadowMask() {
	float shadow = 1.0;
	#ifdef USE_SHADOWMAP
	#if NUM_SUN_LIGHT_SHADOWS > 0
	SunLightShadow sunLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SUN_LIGHT_SHADOWS; i ++ ) {
		sunLight = sunLightShadows[ i ];
		shadow *= receiveShadow ? getSunShadow( sunShadowMap[ i ], sunLight, UNROLLED_LOOP_INDEX ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_DIR_LIGHT_SHADOWS > 0
	DirectionalLightShadow directionalLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_DIR_LIGHT_SHADOWS; i ++ ) {
		directionalLight = directionalLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( directionalShadowMap[ i ], directionalLight.shadowMapSize, directionalLight.shadowIntensity, directionalLight.shadowBias, directionalLight.shadowRadius, vDirectionalShadowCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_SPOT_LIGHT_SHADOWS > 0
	SpotLightShadow spotLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_SPOT_LIGHT_SHADOWS; i ++ ) {
		spotLight = spotLightShadows[ i ];
		shadow *= receiveShadow ? getShadow( spotShadowMap[ i ], spotLight.shadowMapSize, spotLight.shadowIntensity, spotLight.shadowBias, spotLight.shadowRadius, vSpotLightCoord[ i ] ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#if NUM_POINT_LIGHT_SHADOWS > 0 && ( defined( SHADOWMAP_TYPE_PCF ) || defined( SHADOWMAP_TYPE_BASIC ) )
	PointLightShadow pointLight;
	#pragma unroll_loop_start
	for ( int i = 0; i < NUM_POINT_LIGHT_SHADOWS; i ++ ) {
		pointLight = pointLightShadows[ i ];
		shadow *= receiveShadow ? getPointShadow( pointShadowMap[ i ], pointLight.shadowMapSize, pointLight.shadowIntensity, pointLight.shadowBias, pointLight.shadowRadius, vPointShadowCoord[ i ], pointLight.shadowCameraNear, pointLight.shadowCameraFar ) : 1.0;
	}
	#pragma unroll_loop_end
	#endif
	#endif
	return shadow;
}`,skinbase_vertex:`#ifdef USE_SKINNING
	mat4 boneMatX = getBoneMatrix( skinIndex.x );
	mat4 boneMatY = getBoneMatrix( skinIndex.y );
	mat4 boneMatZ = getBoneMatrix( skinIndex.z );
	mat4 boneMatW = getBoneMatrix( skinIndex.w );
#endif`,skinning_pars_vertex:`#ifdef USE_SKINNING
	uniform mat4 bindMatrix;
	uniform mat4 bindMatrixInverse;
	uniform highp sampler2D boneTexture;
	mat4 getBoneMatrix( const in float i ) {
		int size = textureSize( boneTexture, 0 ).x;
		int j = int( i ) * 4;
		int x = j % size;
		int y = j / size;
		vec4 v1 = texelFetch( boneTexture, ivec2( x, y ), 0 );
		vec4 v2 = texelFetch( boneTexture, ivec2( x + 1, y ), 0 );
		vec4 v3 = texelFetch( boneTexture, ivec2( x + 2, y ), 0 );
		vec4 v4 = texelFetch( boneTexture, ivec2( x + 3, y ), 0 );
		return mat4( v1, v2, v3, v4 );
	}
#endif`,skinning_vertex:`#ifdef USE_SKINNING
	vec4 skinVertex = bindMatrix * vec4( transformed, 1.0 );
	vec4 skinned = vec4( 0.0 );
	skinned += boneMatX * skinVertex * skinWeight.x;
	skinned += boneMatY * skinVertex * skinWeight.y;
	skinned += boneMatZ * skinVertex * skinWeight.z;
	skinned += boneMatW * skinVertex * skinWeight.w;
	transformed = ( bindMatrixInverse * skinned ).xyz;
#endif`,skinnormal_vertex:`#ifdef USE_SKINNING
	mat4 skinMatrix = mat4( 0.0 );
	skinMatrix += skinWeight.x * boneMatX;
	skinMatrix += skinWeight.y * boneMatY;
	skinMatrix += skinWeight.z * boneMatZ;
	skinMatrix += skinWeight.w * boneMatW;
	skinMatrix = bindMatrixInverse * skinMatrix * bindMatrix;
	objectNormal = vec4( skinMatrix * vec4( objectNormal, 0.0 ) ).xyz;
	#ifdef USE_TANGENT
		objectTangent = vec4( skinMatrix * vec4( objectTangent, 0.0 ) ).xyz;
	#endif
#endif`,specularmap_fragment:`float specularStrength;
#ifdef USE_SPECULARMAP
	vec4 texelSpecular = texture2D( specularMap, vSpecularMapUv );
	specularStrength = texelSpecular.r;
#else
	specularStrength = 1.0;
#endif`,specularmap_pars_fragment:`#ifdef USE_SPECULARMAP
	uniform sampler2D specularMap;
#endif`,tonemapping_fragment:`#if defined( TONE_MAPPING )
	gl_FragColor.rgb = toneMapping( gl_FragColor.rgb );
#endif`,tonemapping_pars_fragment:`#ifndef saturate
#define saturate( a ) clamp( a, 0.0, 1.0 )
#endif
uniform float toneMappingExposure;
vec3 LinearToneMapping( vec3 color ) {
	return saturate( toneMappingExposure * color );
}
vec3 ReinhardToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	return saturate( color / ( vec3( 1.0 ) + color ) );
}
vec3 CineonToneMapping( vec3 color ) {
	color *= toneMappingExposure;
	color = max( vec3( 0.0 ), color - 0.004 );
	return pow( ( color * ( 6.2 * color + 0.5 ) ) / ( color * ( 6.2 * color + 1.7 ) + 0.06 ), vec3( 2.2 ) );
}
vec3 RRTAndODTFit( vec3 v ) {
	vec3 a = v * ( v + 0.0245786 ) - 0.000090537;
	vec3 b = v * ( 0.983729 * v + 0.4329510 ) + 0.238081;
	return a / b;
}
vec3 ACESFilmicToneMapping( vec3 color ) {
	const mat3 ACESInputMat = mat3(
		vec3( 0.59719, 0.07600, 0.02840 ),		vec3( 0.35458, 0.90834, 0.13383 ),
		vec3( 0.04823, 0.01566, 0.83777 )
	);
	const mat3 ACESOutputMat = mat3(
		vec3(  1.60475, -0.10208, -0.00327 ),		vec3( -0.53108,  1.10813, -0.07276 ),
		vec3( -0.07367, -0.00605,  1.07602 )
	);
	color *= toneMappingExposure / 0.6;
	color = ACESInputMat * color;
	color = RRTAndODTFit( color );
	color = ACESOutputMat * color;
	return saturate( color );
}
const mat3 LINEAR_REC2020_TO_LINEAR_SRGB = mat3(
	vec3( 1.6605, - 0.1246, - 0.0182 ),
	vec3( - 0.5876, 1.1329, - 0.1006 ),
	vec3( - 0.0728, - 0.0083, 1.1187 )
);
const mat3 LINEAR_SRGB_TO_LINEAR_REC2020 = mat3(
	vec3( 0.6274, 0.0691, 0.0164 ),
	vec3( 0.3293, 0.9195, 0.0880 ),
	vec3( 0.0433, 0.0113, 0.8956 )
);
vec3 agxDefaultContrastApprox( vec3 x ) {
	vec3 x2 = x * x;
	vec3 x4 = x2 * x2;
	return + 15.5 * x4 * x2
		- 40.14 * x4 * x
		+ 31.96 * x4
		- 6.868 * x2 * x
		+ 0.4298 * x2
		+ 0.1191 * x
		- 0.00232;
}
vec3 AgXToneMapping( vec3 color ) {
	const mat3 AgXInsetMatrix = mat3(
		vec3( 0.856627153315983, 0.137318972929847, 0.11189821299995 ),
		vec3( 0.0951212405381588, 0.761241990602591, 0.0767994186031903 ),
		vec3( 0.0482516061458583, 0.101439036467562, 0.811302368396859 )
	);
	const mat3 AgXOutsetMatrix = mat3(
		vec3( 1.1271005818144368, - 0.1413297634984383, - 0.14132976349843826 ),
		vec3( - 0.11060664309660323, 1.157823702216272, - 0.11060664309660294 ),
		vec3( - 0.016493938717834573, - 0.016493938717834257, 1.2519364065950405 )
	);
	const float AgxMinEv = - 12.47393;	const float AgxMaxEv = 4.026069;
	color *= toneMappingExposure;
	color = LINEAR_SRGB_TO_LINEAR_REC2020 * color;
	color = AgXInsetMatrix * color;
	color = max( color, 1e-10 );	color = log2( color );
	color = ( color - AgxMinEv ) / ( AgxMaxEv - AgxMinEv );
	color = clamp( color, 0.0, 1.0 );
	color = agxDefaultContrastApprox( color );
	color = AgXOutsetMatrix * color;
	color = pow( max( vec3( 0.0 ), color ), vec3( 2.2 ) );
	color = LINEAR_REC2020_TO_LINEAR_SRGB * color;
	color = clamp( color, 0.0, 1.0 );
	return color;
}
vec3 NeutralToneMapping( vec3 color ) {
	const float StartCompression = 0.8 - 0.04;
	const float Desaturation = 0.15;
	color *= toneMappingExposure;
	float x = min( color.r, min( color.g, color.b ) );
	float offset = x < 0.08 ? x - 6.25 * x * x : 0.04;
	color -= offset;
	float peak = max( color.r, max( color.g, color.b ) );
	if ( peak < StartCompression ) return color;
	float d = 1. - StartCompression;
	float newPeak = 1. - d * d / ( peak + d - StartCompression );
	color *= newPeak / peak;
	float g = 1. - 1. / ( Desaturation * ( peak - newPeak ) + 1. );
	return mix( color, vec3( newPeak ), g );
}
vec3 CustomToneMapping( vec3 color ) { return color; }`,transmission_fragment:`#ifdef USE_TRANSMISSION
	material.transmission = transmission;
	material.transmissionAlpha = 1.0;
	material.thickness = thickness;
	material.attenuationDistance = attenuationDistance;
	material.attenuationColor = attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		material.transmission *= texture2D( transmissionMap, vTransmissionMapUv ).r;
	#endif
	#ifdef USE_THICKNESSMAP
		material.thickness *= texture2D( thicknessMap, vThicknessMapUv ).g;
	#endif
	vec3 pos = vWorldPosition;
	vec3 v = normalize( cameraPosition - pos );
	vec3 n = transformNormalByInverseViewMatrix( normal, viewMatrix );
	vec4 transmitted = getIBLVolumeRefraction(
		n, v, material.roughness, material.diffuseContribution, material.specularColorBlended, material.specularF90,
		pos, modelMatrix, viewMatrix, projectionMatrix, material.dispersion, material.ior, material.thickness,
		material.attenuationColor, material.attenuationDistance );
	material.transmissionAlpha = mix( material.transmissionAlpha, transmitted.a, material.transmission );
	totalDiffuse = mix( totalDiffuse, transmitted.rgb, material.transmission );
#endif`,transmission_pars_fragment:`#ifdef USE_TRANSMISSION
	uniform float transmission;
	uniform float thickness;
	uniform float attenuationDistance;
	uniform vec3 attenuationColor;
	#ifdef USE_TRANSMISSIONMAP
		uniform sampler2D transmissionMap;
	#endif
	#ifdef USE_THICKNESSMAP
		uniform sampler2D thicknessMap;
	#endif
	uniform vec2 transmissionSamplerSize;
	uniform sampler2D transmissionSamplerMap;
	uniform mat4 modelMatrix;
	uniform mat4 projectionMatrix;
	varying vec3 vWorldPosition;
	float w0( float a ) {
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - a + 3.0 ) - 3.0 ) + 1.0 );
	}
	float w1( float a ) {
		return ( 1.0 / 6.0 ) * ( a *  a * ( 3.0 * a - 6.0 ) + 4.0 );
	}
	float w2( float a ){
		return ( 1.0 / 6.0 ) * ( a * ( a * ( - 3.0 * a + 3.0 ) + 3.0 ) + 1.0 );
	}
	float w3( float a ) {
		return ( 1.0 / 6.0 ) * ( a * a * a );
	}
	float g0( float a ) {
		return w0( a ) + w1( a );
	}
	float g1( float a ) {
		return w2( a ) + w3( a );
	}
	float h0( float a ) {
		return - 1.0 + w1( a ) / ( w0( a ) + w1( a ) );
	}
	float h1( float a ) {
		return 1.0 + w3( a ) / ( w2( a ) + w3( a ) );
	}
	vec4 bicubic( sampler2D tex, vec2 uv, vec4 texelSize, float lod ) {
		uv = uv * texelSize.zw + 0.5;
		vec2 iuv = floor( uv );
		vec2 fuv = fract( uv );
		float g0x = g0( fuv.x );
		float g1x = g1( fuv.x );
		float h0x = h0( fuv.x );
		float h1x = h1( fuv.x );
		float h0y = h0( fuv.y );
		float h1y = h1( fuv.y );
		vec2 p0 = ( vec2( iuv.x + h0x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p1 = ( vec2( iuv.x + h1x, iuv.y + h0y ) - 0.5 ) * texelSize.xy;
		vec2 p2 = ( vec2( iuv.x + h0x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		vec2 p3 = ( vec2( iuv.x + h1x, iuv.y + h1y ) - 0.5 ) * texelSize.xy;
		return g0( fuv.y ) * ( g0x * textureLod( tex, p0, lod ) + g1x * textureLod( tex, p1, lod ) ) +
			g1( fuv.y ) * ( g0x * textureLod( tex, p2, lod ) + g1x * textureLod( tex, p3, lod ) );
	}
	vec4 textureBicubic( sampler2D sampler, vec2 uv, float lod ) {
		vec2 fLodSize = vec2( textureSize( sampler, int( lod ) ) );
		vec2 cLodSize = vec2( textureSize( sampler, int( lod + 1.0 ) ) );
		vec2 fLodSizeInv = 1.0 / fLodSize;
		vec2 cLodSizeInv = 1.0 / cLodSize;
		vec4 fSample = bicubic( sampler, uv, vec4( fLodSizeInv, fLodSize ), floor( lod ) );
		vec4 cSample = bicubic( sampler, uv, vec4( cLodSizeInv, cLodSize ), ceil( lod ) );
		return mix( fSample, cSample, fract( lod ) );
	}
	vec3 getVolumeTransmissionRay( const in vec3 n, const in vec3 v, const in float thickness, const in float ior, const in mat4 modelMatrix ) {
		vec3 refractionVector = refract( - v, normalize( n ), 1.0 / ior );
		vec3 modelScale;
		modelScale.x = length( vec3( modelMatrix[ 0 ].xyz ) );
		modelScale.y = length( vec3( modelMatrix[ 1 ].xyz ) );
		modelScale.z = length( vec3( modelMatrix[ 2 ].xyz ) );
		return normalize( refractionVector ) * thickness * modelScale;
	}
	float applyIorToRoughness( const in float roughness, const in float ior ) {
		return roughness * clamp( ior * 2.0 - 2.0, 0.0, 1.0 );
	}
	vec4 getTransmissionSample( const in vec2 fragCoord, const in float roughness, const in float ior ) {
		float lod = log2( transmissionSamplerSize.x ) * applyIorToRoughness( roughness, ior );
		return textureBicubic( transmissionSamplerMap, fragCoord.xy, lod );
	}
	vec3 volumeAttenuation( const in float transmissionDistance, const in vec3 attenuationColor, const in float attenuationDistance ) {
		if ( isinf( attenuationDistance ) ) {
			return vec3( 1.0 );
		} else {
			vec3 attenuationCoefficient = -log( attenuationColor ) / attenuationDistance;
			vec3 transmittance = exp( - attenuationCoefficient * transmissionDistance );			return transmittance;
		}
	}
	vec4 getIBLVolumeRefraction( const in vec3 n, const in vec3 v, const in float roughness, const in vec3 diffuseColor,
		const in vec3 specularColor, const in float specularF90, const in vec3 position, const in mat4 modelMatrix,
		const in mat4 viewMatrix, const in mat4 projMatrix, const in float dispersion, const in float ior, const in float thickness,
		const in vec3 attenuationColor, const in float attenuationDistance ) {
		vec4 transmittedLight;
		vec3 transmittance;
		#ifdef USE_DISPERSION
			float halfSpread = ( ior - 1.0 ) * 0.025 * dispersion;
			vec3 iors = vec3( ior - halfSpread, ior, ior + halfSpread );
			for ( int i = 0; i < 3; i ++ ) {
				vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, iors[ i ], modelMatrix );
				vec3 refractedRayExit = position + transmissionRay;
				vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
				vec2 refractionCoords = ndcPos.xy / ndcPos.w;
				refractionCoords += 1.0;
				refractionCoords /= 2.0;
				vec4 transmissionSample = getTransmissionSample( refractionCoords, roughness, iors[ i ] );
				transmittedLight[ i ] = transmissionSample[ i ];
				transmittedLight.a += transmissionSample.a;
				transmittance[ i ] = diffuseColor[ i ] * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance )[ i ];
			}
			transmittedLight.a /= 3.0;
		#else
			vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );
			vec3 refractedRayExit = position + transmissionRay;
			vec4 ndcPos = projMatrix * viewMatrix * vec4( refractedRayExit, 1.0 );
			vec2 refractionCoords = ndcPos.xy / ndcPos.w;
			refractionCoords += 1.0;
			refractionCoords /= 2.0;
			transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
			transmittance = diffuseColor * volumeAttenuation( length( transmissionRay ), attenuationColor, attenuationDistance );
		#endif
		vec3 attenuatedColor = transmittance * transmittedLight.rgb;
		vec3 F = EnvironmentBRDF( n, v, specularColor, specularF90, roughness );
		float transmittanceFactor = ( transmittance.r + transmittance.g + transmittance.b ) / 3.0;
		return vec4( ( 1.0 - F ) * attenuatedColor, 1.0 - ( 1.0 - transmittedLight.a ) * transmittanceFactor );
	}
#endif`,uv_pars_fragment:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_SPECULARMAP
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_pars_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	varying vec2 vUv;
#endif
#ifdef USE_MAP
	uniform mat3 mapTransform;
	varying vec2 vMapUv;
#endif
#ifdef USE_ALPHAMAP
	uniform mat3 alphaMapTransform;
	varying vec2 vAlphaMapUv;
#endif
#ifdef USE_LIGHTMAP
	uniform mat3 lightMapTransform;
	varying vec2 vLightMapUv;
#endif
#ifdef USE_AOMAP
	uniform mat3 aoMapTransform;
	varying vec2 vAoMapUv;
#endif
#ifdef USE_BUMPMAP
	uniform mat3 bumpMapTransform;
	varying vec2 vBumpMapUv;
#endif
#ifdef USE_NORMALMAP
	uniform mat3 normalMapTransform;
	varying vec2 vNormalMapUv;
#endif
#ifdef USE_DISPLACEMENTMAP
	uniform mat3 displacementMapTransform;
	varying vec2 vDisplacementMapUv;
#endif
#ifdef USE_EMISSIVEMAP
	uniform mat3 emissiveMapTransform;
	varying vec2 vEmissiveMapUv;
#endif
#ifdef USE_METALNESSMAP
	uniform mat3 metalnessMapTransform;
	varying vec2 vMetalnessMapUv;
#endif
#ifdef USE_ROUGHNESSMAP
	uniform mat3 roughnessMapTransform;
	varying vec2 vRoughnessMapUv;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	uniform mat3 diffuseRoughnessMapTransform;
	varying vec2 vDiffuseRoughnessMapUv;
#endif
#ifdef USE_ANISOTROPYMAP
	uniform mat3 anisotropyMapTransform;
	varying vec2 vAnisotropyMapUv;
#endif
#ifdef USE_CLEARCOATMAP
	uniform mat3 clearcoatMapTransform;
	varying vec2 vClearcoatMapUv;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	uniform mat3 clearcoatNormalMapTransform;
	varying vec2 vClearcoatNormalMapUv;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	uniform mat3 clearcoatRoughnessMapTransform;
	varying vec2 vClearcoatRoughnessMapUv;
#endif
#ifdef USE_SHEEN_COLORMAP
	uniform mat3 sheenColorMapTransform;
	varying vec2 vSheenColorMapUv;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	uniform mat3 sheenRoughnessMapTransform;
	varying vec2 vSheenRoughnessMapUv;
#endif
#ifdef USE_IRIDESCENCEMAP
	uniform mat3 iridescenceMapTransform;
	varying vec2 vIridescenceMapUv;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	uniform mat3 iridescenceThicknessMapTransform;
	varying vec2 vIridescenceThicknessMapUv;
#endif
#ifdef USE_SPECULARMAP
	uniform mat3 specularMapTransform;
	varying vec2 vSpecularMapUv;
#endif
#ifdef USE_SPECULAR_COLORMAP
	uniform mat3 specularColorMapTransform;
	varying vec2 vSpecularColorMapUv;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	uniform mat3 specularIntensityMapTransform;
	varying vec2 vSpecularIntensityMapUv;
#endif
#ifdef USE_TRANSMISSIONMAP
	uniform mat3 transmissionMapTransform;
	varying vec2 vTransmissionMapUv;
#endif
#ifdef USE_THICKNESSMAP
	uniform mat3 thicknessMapTransform;
	varying vec2 vThicknessMapUv;
#endif`,uv_vertex:`#if defined( USE_UV ) || defined( USE_ANISOTROPY )
	vUv = vec3( uv, 1 ).xy;
#endif
#ifdef USE_MAP
	vMapUv = ( mapTransform * vec3( MAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ALPHAMAP
	vAlphaMapUv = ( alphaMapTransform * vec3( ALPHAMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_LIGHTMAP
	vLightMapUv = ( lightMapTransform * vec3( LIGHTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_AOMAP
	vAoMapUv = ( aoMapTransform * vec3( AOMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_BUMPMAP
	vBumpMapUv = ( bumpMapTransform * vec3( BUMPMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_NORMALMAP
	vNormalMapUv = ( normalMapTransform * vec3( NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DISPLACEMENTMAP
	vDisplacementMapUv = ( displacementMapTransform * vec3( DISPLACEMENTMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_EMISSIVEMAP
	vEmissiveMapUv = ( emissiveMapTransform * vec3( EMISSIVEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_METALNESSMAP
	vMetalnessMapUv = ( metalnessMapTransform * vec3( METALNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ROUGHNESSMAP
	vRoughnessMapUv = ( roughnessMapTransform * vec3( ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_DIFFUSE_ROUGHNESSMAP
	vDiffuseRoughnessMapUv = ( diffuseRoughnessMapTransform * vec3( DIFFUSE_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_ANISOTROPYMAP
	vAnisotropyMapUv = ( anisotropyMapTransform * vec3( ANISOTROPYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOATMAP
	vClearcoatMapUv = ( clearcoatMapTransform * vec3( CLEARCOATMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_NORMALMAP
	vClearcoatNormalMapUv = ( clearcoatNormalMapTransform * vec3( CLEARCOAT_NORMALMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_CLEARCOAT_ROUGHNESSMAP
	vClearcoatRoughnessMapUv = ( clearcoatRoughnessMapTransform * vec3( CLEARCOAT_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCEMAP
	vIridescenceMapUv = ( iridescenceMapTransform * vec3( IRIDESCENCEMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_IRIDESCENCE_THICKNESSMAP
	vIridescenceThicknessMapUv = ( iridescenceThicknessMapTransform * vec3( IRIDESCENCE_THICKNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_COLORMAP
	vSheenColorMapUv = ( sheenColorMapTransform * vec3( SHEEN_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SHEEN_ROUGHNESSMAP
	vSheenRoughnessMapUv = ( sheenRoughnessMapTransform * vec3( SHEEN_ROUGHNESSMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULARMAP
	vSpecularMapUv = ( specularMapTransform * vec3( SPECULARMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_COLORMAP
	vSpecularColorMapUv = ( specularColorMapTransform * vec3( SPECULAR_COLORMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_SPECULAR_INTENSITYMAP
	vSpecularIntensityMapUv = ( specularIntensityMapTransform * vec3( SPECULAR_INTENSITYMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_TRANSMISSIONMAP
	vTransmissionMapUv = ( transmissionMapTransform * vec3( TRANSMISSIONMAP_UV, 1 ) ).xy;
#endif
#ifdef USE_THICKNESSMAP
	vThicknessMapUv = ( thicknessMapTransform * vec3( THICKNESSMAP_UV, 1 ) ).xy;
#endif`,worldpos_vertex:`#if defined( USE_ENVMAP ) || defined( DISTANCE ) || defined ( USE_SHADOWMAP ) || defined ( USE_TRANSMISSION ) || NUM_SPOT_LIGHT_COORDS > 0
	vec4 worldPosition = vec4( transformed, 1.0 );
	#ifdef USE_BATCHING
		worldPosition = batchingMatrix * worldPosition;
	#endif
	#ifdef USE_INSTANCING
		worldPosition = instanceMatrix * worldPosition;
	#endif
	worldPosition = modelMatrix * worldPosition;
#endif`,background_vert:`varying vec2 vUv;
uniform mat3 uvTransform;
void main() {
	vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	gl_Position = vec4( position.xy, 1.0, 1.0 );
}`,background_frag:`uniform sampler2D t2D;
uniform float backgroundIntensity;
varying vec2 vUv;
void main() {
	vec4 texColor = texture2D( t2D, vUv );
	#ifdef DECODE_VIDEO_TEXTURE
		texColor = vec4( mix( pow( texColor.rgb * 0.9478672986 + vec3( 0.0521327014 ), vec3( 2.4 ) ), texColor.rgb * 0.0773993808, vec3( lessThanEqual( texColor.rgb, vec3( 0.04045 ) ) ) ), texColor.w );
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,backgroundCube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,backgroundCube_frag:`uniform float backgroundBlurriness;
uniform float backgroundIntensity;
uniform mat3 backgroundRotation;
varying vec3 vWorldDirection;
#include <envmap_common_pars_fragment>
#ifndef ENVMAP_TYPE_PMREM
vec3 cubeDirection( int axis, float side, vec2 uv ) {
	vec3 d = vec3( 2.0 * uv - 1.0, side );
	return axis == 0 ? d.zxy : axis == 1 ? d.yzx : d;
}
vec4 sampleBlurred( vec3 direction ) {
	vec3 a = abs( direction );
	int axis = a.x > a.z && a.x > a.y ? 0 : a.z > a.y ? 2 : 1;
	vec3 d = direction / max( max( a.x, a.y ), a.z );
	float side = d[ axis ];
	vec2 uv = 0.5 * ( axis == 0 ? d.yz : axis == 1 ? d.zx : d.xy ) + 0.5;
	float size = float( textureSize( envMap, 0 ).x );
	vec2 p = uv * size - 0.5;
	vec2 i = floor( p );
	vec2 f = p - i;
	vec2 s1 = ( 1.0 + f * ( 3.0 + f * ( 3.0 - 2.0 * f ) ) ) / 6.0;
	vec2 s0 = 1.0 - s1;
	vec2 q = 1.0 - f;
	vec2 t0 = ( i + 0.5 - q * q * q / ( 6.0 * s0 ) ) / size;
	vec2 t1 = ( i + 1.5 + f * f * f / ( 6.0 * s1 ) ) / size;
	return mix(
		mix( textureCube( envMap, cubeDirection( axis, side, t0 ) ), textureCube( envMap, cubeDirection( axis, side, vec2( t1.x, t0.y ) ) ), s1.x ),
		mix( textureCube( envMap, cubeDirection( axis, side, vec2( t0.x, t1.y ) ) ), textureCube( envMap, cubeDirection( axis, side, t1 ) ), s1.x ),
		s1.y
	);
}
#endif
void main() {
	#ifdef ENVMAP_TYPE_PMREM
		vec4 texColor = textureLod( envMap, backgroundRotation * vWorldDirection, roughnessToMip( backgroundBlurriness ) );
	#else
		vec3 direction = backgroundRotation * vWorldDirection;
		vec4 texColor;
		if ( backgroundBlurriness > 0.0 ) {
			texColor = sampleBlurred( direction );
		} else {
			texColor = textureCube( envMap, direction );
		}
	#endif
	texColor.rgb *= backgroundIntensity;
	gl_FragColor = texColor;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,cube_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
	gl_Position.z = gl_Position.w;
}`,cube_frag:`uniform samplerCube tCube;
uniform float tFlip;
uniform float opacity;
varying vec3 vWorldDirection;
void main() {
	vec4 texColor = textureCube( tCube, vec3( tFlip * vWorldDirection.x, vWorldDirection.yz ) );
	gl_FragColor = texColor;
	gl_FragColor.a *= opacity;
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,depth_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
varying vec2 vHighPrecisionZW;
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vHighPrecisionZW = gl_Position.zw;
}`,depth_frag:`#if DEPTH_PACKING == 3200
	uniform float opacity;
#endif
#include <common>
#include <packing>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
varying vec2 vHighPrecisionZW;
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#if DEPTH_PACKING == 3200
		diffuseColor.a = opacity;
	#endif
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <logdepthbuf_fragment>
	#ifdef USE_REVERSED_DEPTH_BUFFER
		float fragCoordZ = vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ];
	#else
		float fragCoordZ = 0.5 * vHighPrecisionZW[ 0 ] / vHighPrecisionZW[ 1 ] + 0.5;
	#endif
	#if DEPTH_PACKING == 3200
		gl_FragColor = vec4( vec3( 1.0 - fragCoordZ ), opacity );
	#elif DEPTH_PACKING == 3201
		gl_FragColor = packDepthToRGBA( fragCoordZ );
	#elif DEPTH_PACKING == 3202
		gl_FragColor = vec4( packDepthToRGB( fragCoordZ ), 1.0 );
	#elif DEPTH_PACKING == 3203
		gl_FragColor = vec4( packDepthToRG( fragCoordZ ), 0.0, 1.0 );
	#endif
}`,distance_vert:`#define DISTANCE
varying vec3 vWorldPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <skinbase_vertex>
	#include <morphinstance_vertex>
	#ifdef USE_DISPLACEMENTMAP
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <worldpos_vertex>
	#include <clipping_planes_vertex>
	vWorldPosition = worldPosition.xyz;
}`,distance_frag:`#define DISTANCE
uniform vec3 referencePosition;
uniform float nearDistance;
uniform float farDistance;
varying vec3 vWorldPosition;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 1.0 );
	#include <clipping_planes_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	float dist = length( vWorldPosition - referencePosition );
	dist = ( dist - nearDistance ) / ( farDistance - nearDistance );
	dist = saturate( dist );
	gl_FragColor = vec4( dist, 0.0, 0.0, 1.0 );
}`,equirect_vert:`varying vec3 vWorldDirection;
#include <common>
void main() {
	vWorldDirection = transformDirection( position, modelMatrix );
	#include <begin_vertex>
	#include <project_vertex>
}`,equirect_frag:`uniform sampler2D tEquirect;
varying vec3 vWorldDirection;
#include <common>
void main() {
	vec3 direction = normalize( vWorldDirection );
	vec2 sampleUV = equirectUv( direction );
	gl_FragColor = texture2D( tEquirect, sampleUV );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
}`,linedashed_vert:`uniform float scale;
attribute float lineDistance;
varying float vLineDistance;
#include <common>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	vLineDistance = scale * lineDistance;
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,linedashed_frag:`uniform vec3 diffuse;
uniform float opacity;
uniform float dashSize;
uniform float totalSize;
varying float vLineDistance;
#include <common>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	if ( mod( vLineDistance, totalSize ) > dashSize ) {
		discard;
	}
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,meshbasic_vert:`#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#if defined ( USE_ENVMAP ) || defined ( USE_SKINNING )
		#include <beginnormal_vertex>
		#include <morphnormal_vertex>
		#include <skinbase_vertex>
		#include <skinnormal_vertex>
		#include <defaultnormal_vertex>
	#endif
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <fog_vertex>
}`,meshbasic_frag:`uniform vec3 diffuse;
uniform float opacity;
#ifndef FLAT_SHADED
	varying vec3 vNormal;
#endif
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <fog_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	#ifdef USE_LIGHTMAP
		vec4 lightMapTexel = texture2D( lightMap, vLightMapUv );
		reflectedLight.indirectDiffuse += lightMapTexel.rgb * lightMapIntensity * RECIPROCAL_PI;
	#else
		reflectedLight.indirectDiffuse += vec3( 1.0 );
	#endif
	#include <aomap_fragment>
	reflectedLight.indirectDiffuse *= diffuseColor.rgb;
	vec3 outgoingLight = reflectedLight.indirectDiffuse;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshlambert_vert:`#define LAMBERT
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshlambert_frag:`#define LAMBERT
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_lambert_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_lambert_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshmatcap_vert:`#define MATCAP
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <color_pars_vertex>
#include <displacementmap_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
	vViewPosition = - mvPosition.xyz;
}`,meshmatcap_frag:`#define MATCAP
uniform vec3 diffuse;
uniform float opacity;
uniform sampler2D matcap;
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	vec3 viewDir = normalize( vViewPosition );
	vec3 x = normalize( vec3( viewDir.z, 0.0, - viewDir.x ) );
	vec3 y = cross( viewDir, x );
	vec2 uv = vec2( dot( x, normal ), dot( y, normal ) ) * 0.495 + 0.5;
	#ifdef USE_MATCAP
		vec4 matcapColor = texture2D( matcap, uv );
	#else
		vec4 matcapColor = vec4( vec3( mix( 0.2, 0.8, uv.y ) ), 1.0 );
	#endif
	vec3 outgoingLight = diffuseColor.rgb * matcapColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshnormal_vert:`#define NORMAL
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	vViewPosition = - mvPosition.xyz;
#endif
}`,meshnormal_frag:`#define NORMAL
uniform float opacity;
#if defined( FLAT_SHADED ) || defined( USE_BUMPMAP ) || defined( USE_NORMALMAP_TANGENTSPACE )
	varying vec3 vViewPosition;
#endif
#include <uv_pars_fragment>
#include <normal_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( 0.0, 0.0, 0.0, opacity );
	#include <clipping_planes_fragment>
	#include <logdepthbuf_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	gl_FragColor = vec4( normalize( normal ) * 0.5 + 0.5, diffuseColor.a );
	#ifdef OPAQUE
		gl_FragColor.a = 1.0;
	#endif
}`,meshphong_vert:`#define PHONG
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <envmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <envmap_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshphong_frag:`#define PHONG
uniform vec3 diffuse;
uniform vec3 emissive;
uniform vec3 specular;
uniform float shininess;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_phong_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <specularmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <specularmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_phong_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + reflectedLight.directSpecular + reflectedLight.indirectSpecular + totalEmissiveRadiance;
	#include <envmap_fragment>
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshphysical_vert:`#define STANDARD
varying vec3 vViewPosition;
#ifdef USE_TRANSMISSION
	varying vec3 vWorldPosition;
#endif
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
#ifdef USE_TRANSMISSION
	vWorldPosition = worldPosition.xyz;
#endif
}`,meshphysical_frag:`#define STANDARD
#ifdef PHYSICAL
	#define IOR
	#define USE_SPECULAR
#endif
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float roughness;
uniform float metalness;
uniform float opacity;
#ifdef IOR
	uniform float ior;
#endif
#ifdef USE_SPECULAR
	uniform float specularIntensity;
	uniform vec3 specularColor;
	#ifdef USE_SPECULAR_COLORMAP
		uniform sampler2D specularColorMap;
	#endif
	#ifdef USE_SPECULAR_INTENSITYMAP
		uniform sampler2D specularIntensityMap;
	#endif
#endif
#ifdef USE_CLEARCOAT
	uniform float clearcoat;
	uniform float clearcoatRoughness;
#endif
#ifdef USE_DIFFUSE_ROUGHNESS
	uniform float diffuseRoughness;
	#ifdef USE_DIFFUSE_ROUGHNESSMAP
		uniform sampler2D diffuseRoughnessMap;
	#endif
#endif
#ifdef USE_DISPERSION
	uniform float dispersion;
#endif
#ifdef USE_RETROREFLECTION
	uniform float retroreflectivity;
#endif
#ifdef USE_IRIDESCENCE
	uniform float iridescence;
	uniform float iridescenceIOR;
	uniform float iridescenceThicknessMinimum;
	uniform float iridescenceThicknessMaximum;
#endif
#ifdef USE_SHEEN
	uniform vec3 sheenColor;
	uniform float sheenRoughness;
	#ifdef USE_SHEEN_COLORMAP
		uniform sampler2D sheenColorMap;
	#endif
	#ifdef USE_SHEEN_ROUGHNESSMAP
		uniform sampler2D sheenRoughnessMap;
	#endif
#endif
#ifdef USE_ANISOTROPY
	uniform vec2 anisotropyVector;
	#ifdef USE_ANISOTROPYMAP
		uniform sampler2D anisotropyMap;
	#endif
#endif
varying vec3 vViewPosition;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <iridescence_fragment>
#include <envmap_common_pars_fragment>
#include <envmap_physical_pars_fragment>
#include <fog_pars_fragment>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_physical_pars_fragment>
#include <transmission_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <clearcoat_pars_fragment>
#include <iridescence_pars_fragment>
#include <roughnessmap_pars_fragment>
#include <metalnessmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <roughnessmap_fragment>
	#include <metalnessmap_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <clearcoat_normal_fragment_begin>
	#include <clearcoat_normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_physical_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 totalDiffuse = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse;
	vec3 totalSpecular = reflectedLight.directSpecular + reflectedLight.indirectSpecular;
	#include <transmission_fragment>
	vec3 outgoingLight = totalDiffuse + totalSpecular + totalEmissiveRadiance;
	#ifdef USE_SHEEN
 
		outgoingLight = outgoingLight + sheenSpecularDirect + sheenSpecularIndirect;
 
 	#endif
	#ifdef USE_CLEARCOAT
		float dotNVcc = saturate( dot( geometryClearcoatNormal, geometryViewDir ) );
		vec3 Fcc = F_Schlick( material.clearcoatF0, material.clearcoatF90, dotNVcc );
		outgoingLight = outgoingLight * ( 1.0 - material.clearcoat * Fcc ) + ( clearcoatSpecularDirect + clearcoatSpecularIndirect ) * material.clearcoat;
	#endif
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,meshtoon_vert:`#define TOON
varying vec3 vViewPosition;
#include <common>
#include <batching_pars_vertex>
#include <uv_pars_vertex>
#include <displacementmap_pars_vertex>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <normal_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <shadowmap_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <normal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <displacementmap_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	vViewPosition = - mvPosition.xyz;
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,meshtoon_frag:`#define TOON
uniform vec3 diffuse;
uniform vec3 emissive;
uniform float opacity;
#include <common>
#include <dithering_pars_fragment>
#include <color_pars_fragment>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <aomap_pars_fragment>
#include <lightmap_pars_fragment>
#include <emissivemap_pars_fragment>
#include <gradientmap_pars_fragment>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <normal_pars_fragment>
#include <lights_toon_pars_fragment>
#include <shadowmap_pars_fragment>
#include <bumpmap_pars_fragment>
#include <normalmap_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	ReflectedLight reflectedLight = ReflectedLight( vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ), vec3( 0.0 ) );
	vec3 totalEmissiveRadiance = emissive;
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <color_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	#include <normal_fragment_begin>
	#include <normal_fragment_maps>
	#include <emissivemap_fragment>
	#include <lights_toon_fragment>
	#include <lights_fragment_begin>
	#include <lights_fragment_maps>
	#include <lights_fragment_end>
	#include <aomap_fragment>
	vec3 outgoingLight = reflectedLight.directDiffuse + reflectedLight.indirectDiffuse + totalEmissiveRadiance;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
	#include <dithering_fragment>
}`,points_vert:`uniform float size;
uniform float scale;
#include <common>
#include <color_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
#ifdef USE_POINTS_UV
	varying vec2 vUv;
	uniform mat3 uvTransform;
#endif
void main() {
	#ifdef USE_POINTS_UV
		vUv = ( uvTransform * vec3( uv, 1 ) ).xy;
	#endif
	#include <color_vertex>
	#include <morphinstance_vertex>
	#include <morphcolor_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <project_vertex>
	gl_PointSize = size;
	#ifdef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) gl_PointSize *= ( scale / - mvPosition.z );
	#endif
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <worldpos_vertex>
	#include <fog_vertex>
}`,points_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <color_pars_fragment>
#include <map_particle_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_particle_fragment>
	#include <color_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,shadow_vert:`#include <common>
#include <batching_pars_vertex>
#include <fog_pars_vertex>
#include <morphtarget_pars_vertex>
#include <skinning_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <shadowmap_pars_vertex>
void main() {
	#include <batching_vertex>
	#include <beginnormal_vertex>
	#include <morphinstance_vertex>
	#include <morphnormal_vertex>
	#include <skinbase_vertex>
	#include <skinnormal_vertex>
	#include <defaultnormal_vertex>
	#include <begin_vertex>
	#include <morphtarget_vertex>
	#include <skinning_vertex>
	#include <project_vertex>
	#include <logdepthbuf_vertex>
	#include <worldpos_vertex>
	#include <shadowmap_vertex>
	#include <fog_vertex>
}`,shadow_frag:`uniform vec3 color;
uniform float opacity;
#include <common>
#include <fog_pars_fragment>
#include <bsdfs>
#include <lights_pars_begin>
#include <logdepthbuf_pars_fragment>
#include <shadowmap_pars_fragment>
#include <shadowmask_pars_fragment>
void main() {
	#include <logdepthbuf_fragment>
	gl_FragColor = vec4( color, opacity * ( 1.0 - getShadowMask() ) );
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
	#include <premultiplied_alpha_fragment>
}`,sprite_vert:`uniform float rotation;
uniform vec2 center;
#include <common>
#include <uv_pars_vertex>
#include <fog_pars_vertex>
#include <logdepthbuf_pars_vertex>
#include <clipping_planes_pars_vertex>
void main() {
	#include <uv_vertex>
	vec4 mvPosition = modelViewMatrix[ 3 ];
	vec2 scale = vec2( length( modelMatrix[ 0 ].xyz ), length( modelMatrix[ 1 ].xyz ) );
	#ifndef USE_SIZEATTENUATION
		bool isPerspective = isPerspectiveMatrix( projectionMatrix );
		if ( isPerspective ) scale *= - mvPosition.z;
	#endif
	vec2 alignedPosition = ( position.xy - ( center - vec2( 0.5 ) ) ) * scale;
	vec2 rotatedPosition;
	rotatedPosition.x = cos( rotation ) * alignedPosition.x - sin( rotation ) * alignedPosition.y;
	rotatedPosition.y = sin( rotation ) * alignedPosition.x + cos( rotation ) * alignedPosition.y;
	mvPosition.xy += rotatedPosition;
	gl_Position = projectionMatrix * mvPosition;
	#include <logdepthbuf_vertex>
	#include <clipping_planes_vertex>
	#include <fog_vertex>
}`,sprite_frag:`uniform vec3 diffuse;
uniform float opacity;
#include <common>
#include <uv_pars_fragment>
#include <map_pars_fragment>
#include <alphamap_pars_fragment>
#include <alphatest_pars_fragment>
#include <alphahash_pars_fragment>
#include <fog_pars_fragment>
#include <logdepthbuf_pars_fragment>
#include <clipping_planes_pars_fragment>
void main() {
	vec4 diffuseColor = vec4( diffuse, opacity );
	#include <clipping_planes_fragment>
	vec3 outgoingLight = vec3( 0.0 );
	#include <logdepthbuf_fragment>
	#include <map_fragment>
	#include <alphamap_fragment>
	#include <alphatest_fragment>
	#include <alphahash_fragment>
	outgoingLight = diffuseColor.rgb;
	#include <opaque_fragment>
	#include <tonemapping_fragment>
	#include <colorspace_fragment>
	#include <fog_fragment>
}`},pi=class extends st{constructor(e=1,t={}){super(e,e,t),this.isWebGLCubeRenderTarget=!0;let n={width:e,height:e,depth:1},r=[n,n,n,n,n,n];this.texture=new me(r),this._setTextureOptions(t),this.texture.isRenderTargetTexture=!0}fromEquirectangularTexture(e,t){this.texture.type=t.type,this.texture.colorSpace=t.colorSpace,this.texture.generateMipmaps=t.generateMipmaps,this.texture.minFilter=t.minFilter,this.texture.magFilter=t.magFilter;let n={uniforms:{tEquirect:{value:null}},vertexShader:`

				varying vec3 vWorldDirection;

				vec3 transformDirection( in vec3 dir, in mat4 matrix ) {

					return normalize( ( matrix * vec4( dir, 0.0 ) ).xyz );

				}

				void main() {

					vWorldDirection = transformDirection( position, modelMatrix );

					#include <begin_vertex>
					#include <project_vertex>

				}
			`,fragmentShader:`

				uniform sampler2D tEquirect;

				varying vec3 vWorldDirection;

				#include <common>

				void main() {

					vec3 direction = normalize( vWorldDirection );

					vec2 sampleUV = equirectUv( direction );

					gl_FragColor = texture2D( tEquirect, sampleUV );

				}
			`},r=new nn(5,5,5),i=new O({name:`CubemapFromEquirect`,uniforms:ce(n.uniforms),vertexShader:n.vertexShader,fragmentShader:n.fragmentShader,side:1,blending:0});i.uniforms.tEquirect.value=t;let a=new f(r,i),o=t.minFilter;return t.minFilter===1008&&(t.minFilter=ti),new S(1,10,this).update(e,a),t.minFilter=o,a.geometry.dispose(),a.material.dispose(),this}clear(e,t=!0,n=!0,r=!0){let i=e.getRenderTarget();for(let i=0;i<6;i++)e.setRenderTarget(this,i),e.clear(t,n,r);e.setRenderTarget(i)}},mi=class{constructor(e,t){this._renderer=e,this._name=t,this._cubeCamera=new S(1,10,null),this._boxMesh=new f(new nn(5,5,5),null),this._cubemapMaterial=null,this._equirectMaterial=null}fromTexture(e,t){let n;return e.mapping===301||e.mapping===302?(this._cubemapMaterial===null&&(this._cubemapMaterial=ea(this._name)),n=this._cubemapMaterial,n.uniforms.flipEnvMap.value=e.isRenderTargetTexture===!1?-1:1):(this._equirectMaterial===null&&(this._equirectMaterial=_i(this._name)),n=this._equirectMaterial),n.uniforms.envMap.value=e,this.render(t,0,n),t}render(e,t,n){let r=this._boxMesh,i=this._cubeCamera;r.material=n,i.renderTarget=e,i.activeMipmapLevel=t;let a=e.width>>t;e.viewport.set(0,0,a,a),i.update(this._renderer,r),e.viewport.set(0,0,e.width,e.height)}compileCubemapShader(){this._cubemapMaterial===null&&(this._cubemapMaterial=ea(this._name),this._compileMaterial(this._cubemapMaterial))}compileEquirectangularShader(){this._equirectMaterial===null&&(this._equirectMaterial=_i(this._name),this._compileMaterial(this._equirectMaterial))}dispose(){this._cubemapMaterial!==null&&this._cubemapMaterial.dispose(),this._equirectMaterial!==null&&this._equirectMaterial.dispose(),this._boxMesh.geometry.dispose()}_compileMaterial(e){this._boxMesh.material=e,this._renderer.compile(this._boxMesh,this._cubeCamera.children[0])}};function hi(e,t,n){return new pi(e,{minFilter:ct,generateMipmaps:t,type:gt,colorSpace:le,depthBuffer:n})}function gi(e,t,n){return new O({name:e,uniforms:t,vertexShader:J.cube_vert,fragmentShader:n,side:1,blending:0,depthTest:!1,depthWrite:!1})}function _i(e){return gi(e+`EquirectangularToCubemap`,{envMap:{value:null}},`

		varying vec3 vWorldDirection;

		uniform sampler2D envMap;

		#include <common>

		void main() {

			// Average four subpixel samples to preserve small, bright features.
			vec3 direction = normalize( vWorldDirection );
			vec3 dx = dFdx( direction ) * 0.25;
			vec3 dy = dFdy( direction ) * 0.25;

			vec3 color = textureLod( envMap, equirectUv( normalize( direction - dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx - dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction - dx + dy ) ), 0.0 ).rgb;
			color += textureLod( envMap, equirectUv( normalize( direction + dx + dy ) ), 0.0 ).rgb;
			gl_FragColor = vec4( color * 0.25, 1.0 );

		}
	`)}function ea(e){return gi(e+`CubemapToCubemap`,{envMap:{value:null},flipEnvMap:{value:-1}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float flipEnvMap;

		void main() {

			gl_FragColor = vec4( textureLod( envMap, vec3( flipEnvMap * vWorldDirection.x, vWorldDirection.yz ), 0.0 ).rgb, 1.0 );

		}
	`)}var ta=256,na=256,ra=512,ia=class{constructor(e){this._cubeMapGenerator=new mi(e,`BackgroundBlur`),this._sourceTarget=null,this._blurMaterial=null}fromTexture(e,t,n=null){let r=t*9-1,i=(r<0?Math.max(r+1,0):2**r)/64,a=Math.min(Math.max(m(6/i),16),ta),o=Math.min(2*a,na),s=2/o,c=2/a,l=Math.max(Math.sqrt(Math.max(i*i-c*c/3-s*s/6,0)),.25*c);n!==null&&n.width!==a&&(n.dispose(),n=null),n===null&&(n=hi(a,!1,!1),n.texture.minFilter=ti);let u=this._getSourceTarget(e);this._blurMaterial===null&&(this._blurMaterial=aa());let d=this._blurMaterial.uniforms;return d.envMap.value=u.texture,d.falloff.value=-.5/(l*l),d.level.value=Math.log2(u.width/o),d.sourceSize.value=o,d.radius.value=a>16?Math.ceil(4*l/s):0,this._cubeMapGenerator.render(n,0,this._blurMaterial),n}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._cubeMapGenerator.dispose()}_getSourceTarget(e){let t=e.image,n=e.mapping===301||e.mapping===302?t[0].width||t[0].image.width:t.width/8,r=Math.min(Math.max(m(n),na),ra);return this._sourceTarget!==null&&this._sourceTarget.width!==r&&(this._sourceTarget.dispose(),this._sourceTarget=null),this._sourceTarget===null&&(this._sourceTarget=hi(r,!0,!1)),this._cubeMapGenerator.fromTexture(e,this._sourceTarget),this._sourceTarget}};function aa(){return gi(`BackgroundBlur`,{envMap:{value:null},falloff:{value:0},level:{value:0},sourceSize:{value:0},radius:{value:0}},`

		#include <common>

		uniform samplerCube envMap;
		uniform float falloff;
		uniform float level;
		uniform int sourceSize;
		uniform int radius;

		varying vec3 vWorldDirection;

		// The texels of a cube map get smaller towards the edges of a face.
		// Taps read a coarser level there, so that they do not skip texels.
		vec3 sampleSource( vec3 tap ) {

			vec3 a = abs( tap );

			float m = max( a.x, max( a.y, a.z ) );

			return textureLod( envMap, tap, m < 1.0 ? level - 2.0 * log2( m ) : level ).rgb;

		}

		void main() {

			vec3 direction = normalize( vWorldDirection );
			float spacing = 2.0 / float( sourceSize );
			vec3 color = vec3( 0.0 );
			float weightSum = 0.0;

			if ( radius > 0 ) {

				vec3 up = abs( direction.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
				vec3 tangent = normalize( cross( up, direction ) );
				vec3 bitangent = cross( direction, tangent );

				// Weight tangent-plane taps by angular Gaussian and solid angle.
				// Uniform bounds prevent loop unrolling.
				int radius2 = radius * radius;

				for ( int i = - radius; i <= radius; i ++ ) {

					int jMax = int( sqrt( float( radius2 - i * i ) + 0.5 ) );
					float ox = float( i ) * spacing;
					vec3 row = direction + ox * tangent;

					for ( int j = 0; j <= jMax; j ++ ) {

						float oy = float( j ) * spacing;
						float r2 = ox * ox + oy * oy;
						float theta = atan( sqrt( r2 ) );
						float invR = inversesqrt( 1.0 + r2 );
						float weight = exp( falloff * theta * theta ) * invR * invR * invR;
						vec3 dy = oy * bitangent;

						color += weight * sampleSource( row + dy );
						weightSum += weight;

						// Mirrored taps share Gaussian and solid angle weights.
						if ( j > 0 ) {

							color += weight * sampleSource( row - dy );
							weightSum += weight;

						}

					}

				}

			} else {

				// Wide blurs pair every texel of the source with its antipode.
				for ( int axis = 0; axis < 3; axis ++ ) {

					for ( int y = 0; y < sourceSize; y ++ ) {

						for ( int x = 0; x < sourceSize; x ++ ) {

							vec2 st = ( vec2( float( x ), float( y ) ) + 0.5 ) * spacing - 1.0;

							vec3 d = axis == 0 ? vec3( 1.0, st ) : axis == 1 ? vec3( st.x, 1.0, st.y ) : vec3( st, 1.0 );
							float r2 = dot( d, d );
							float solidAngle = inversesqrt( r2 * r2 * r2 );
							float theta = acos( clamp( dot( direction, d * inversesqrt( r2 ) ), - 1.0, 1.0 ) );
							float weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, d, level ).rgb;
							weightSum += weight;

							theta = PI - theta;
							weight = exp( falloff * theta * theta ) * solidAngle;

							color += weight * textureLod( envMap, - d, level ).rgb;
							weightSum += weight;

						}

					}

				}

			}

			gl_FragColor = vec4( color / weightSum, 1.0 );

		}
	`)}var Y={common:{diffuse:{value:new G(0xffffff)},opacity:{value:1},map:{value:null},mapTransform:{value:new L},alphaMap:{value:null},alphaMapTransform:{value:new L},alphaTest:{value:0}},specularmap:{specularMap:{value:null},specularMapTransform:{value:new L}},envmap:{envMap:{value:null},envMapRotation:{value:new L},reflectivity:{value:1},ior:{value:1.5},refractionRatio:{value:.98},dfgLUT:{value:null}},aomap:{aoMap:{value:null},aoMapIntensity:{value:1},aoMapTransform:{value:new L}},lightmap:{lightMap:{value:null},lightMapIntensity:{value:1},lightMapTransform:{value:new L}},bumpmap:{bumpMap:{value:null},bumpMapTransform:{value:new L},bumpScale:{value:1}},normalmap:{normalMap:{value:null},normalMapTransform:{value:new L},normalScale:{value:new B(1,1)}},displacementmap:{displacementMap:{value:null},displacementMapTransform:{value:new L},displacementScale:{value:1},displacementBias:{value:0}},emissivemap:{emissiveMap:{value:null},emissiveMapTransform:{value:new L}},metalnessmap:{metalnessMap:{value:null},metalnessMapTransform:{value:new L}},roughnessmap:{roughnessMap:{value:null},roughnessMapTransform:{value:new L}},gradientmap:{gradientMap:{value:null}},fog:{fogDensity:{value:25e-5},fogNear:{value:1},fogFar:{value:2e3},fogColor:{value:new G(0xffffff)}},lights:{ambientLightColor:{value:[]},sunLights:{value:[],properties:{direction:{},color:{}}},sunLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},sunShadowMatrix:{value:[]},sunShadowCascade:{value:[]},directionalLights:{value:[],properties:{direction:{},color:{}}},directionalLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},directionalShadowMatrix:{value:[]},spotLights:{value:[],properties:{color:{},position:{},direction:{},distance:{},coneCos:{},penumbraCos:{},decay:{}}},spotLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{}}},spotLightMap:{value:[]},spotLightMatrix:{value:[]},pointLights:{value:[],properties:{color:{},position:{},decay:{},distance:{}}},pointLightShadows:{value:[],properties:{shadowIntensity:1,shadowBias:{},shadowNormalBias:{},shadowRadius:{},shadowMapSize:{},shadowCameraNear:{},shadowCameraFar:{}}},pointShadowMatrix:{value:[]},hemisphereLights:{value:[],properties:{direction:{},skyColor:{},groundColor:{}}},rectAreaLights:{value:[],properties:{color:{},position:{},width:{},height:{}}},ltc_1:{value:null},ltc_2:{value:null},probesSH:{value:[]},probesMin:{value:[]},probesMax:{value:[]},probesResolution:{value:[]},probesIntensity:{value:[]}},points:{diffuse:{value:new G(0xffffff)},opacity:{value:1},size:{value:1},scale:{value:1},map:{value:null},alphaMap:{value:null},alphaMapTransform:{value:new L},alphaTest:{value:0},uvTransform:{value:new L}},sprite:{diffuse:{value:new G(0xffffff)},opacity:{value:1},center:{value:new B(.5,.5)},rotation:{value:0},map:{value:null},mapTransform:{value:new L},alphaMap:{value:null},alphaMapTransform:{value:new L},alphaTest:{value:0}}},oa={basic:{uniforms:i([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.fog]),vertexShader:J.meshbasic_vert,fragmentShader:J.meshbasic_frag},lambert:{uniforms:i([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new G(0)},envMapIntensity:{value:1}}]),vertexShader:J.meshlambert_vert,fragmentShader:J.meshlambert_frag},phong:{uniforms:i([Y.common,Y.specularmap,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,Y.lights,{emissive:{value:new G(0)},specular:{value:new G(1118481)},shininess:{value:30},envMapIntensity:{value:1}}]),vertexShader:J.meshphong_vert,fragmentShader:J.meshphong_frag},standard:{uniforms:i([Y.common,Y.envmap,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.roughnessmap,Y.metalnessmap,Y.fog,Y.lights,{emissive:{value:new G(0)},roughness:{value:1},metalness:{value:0},envMapIntensity:{value:1}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag},toon:{uniforms:i([Y.common,Y.aomap,Y.lightmap,Y.emissivemap,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.gradientmap,Y.fog,Y.lights,{emissive:{value:new G(0)}}]),vertexShader:J.meshtoon_vert,fragmentShader:J.meshtoon_frag},matcap:{uniforms:i([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,Y.fog,{matcap:{value:null}}]),vertexShader:J.meshmatcap_vert,fragmentShader:J.meshmatcap_frag},points:{uniforms:i([Y.points,Y.fog]),vertexShader:J.points_vert,fragmentShader:J.points_frag},dashed:{uniforms:i([Y.common,Y.fog,{scale:{value:1},dashSize:{value:1},totalSize:{value:2}}]),vertexShader:J.linedashed_vert,fragmentShader:J.linedashed_frag},depth:{uniforms:i([Y.common,Y.displacementmap]),vertexShader:J.depth_vert,fragmentShader:J.depth_frag},normal:{uniforms:i([Y.common,Y.bumpmap,Y.normalmap,Y.displacementmap,{opacity:{value:1}}]),vertexShader:J.meshnormal_vert,fragmentShader:J.meshnormal_frag},sprite:{uniforms:i([Y.sprite,Y.fog]),vertexShader:J.sprite_vert,fragmentShader:J.sprite_frag},background:{uniforms:{uvTransform:{value:new L},t2D:{value:null},backgroundIntensity:{value:1}},vertexShader:J.background_vert,fragmentShader:J.background_frag},backgroundCube:{uniforms:{envMap:{value:null},backgroundBlurriness:{value:0},backgroundIntensity:{value:1},backgroundRotation:{value:new L}},vertexShader:J.backgroundCube_vert,fragmentShader:J.backgroundCube_frag},cube:{uniforms:{tCube:{value:null},tFlip:{value:-1},opacity:{value:1}},vertexShader:J.cube_vert,fragmentShader:J.cube_frag},equirect:{uniforms:{tEquirect:{value:null}},vertexShader:J.equirect_vert,fragmentShader:J.equirect_frag},distance:{uniforms:i([Y.common,Y.displacementmap,{referencePosition:{value:new R},nearDistance:{value:1},farDistance:{value:1e3}}]),vertexShader:J.distance_vert,fragmentShader:J.distance_frag},shadow:{uniforms:i([Y.lights,Y.fog,{color:{value:new G(0)},opacity:{value:1}}]),vertexShader:J.shadow_vert,fragmentShader:J.shadow_frag}};oa.physical={uniforms:i([oa.standard.uniforms,{clearcoat:{value:0},clearcoatMap:{value:null},clearcoatMapTransform:{value:new L},clearcoatNormalMap:{value:null},clearcoatNormalMapTransform:{value:new L},clearcoatNormalScale:{value:new B(1,1)},clearcoatRoughness:{value:0},clearcoatRoughnessMap:{value:null},clearcoatRoughnessMapTransform:{value:new L},diffuseRoughness:{value:0},diffuseRoughnessMap:{value:null},diffuseRoughnessMapTransform:{value:new L},dispersion:{value:0},retroreflectivity:{value:0},iridescence:{value:0},iridescenceMap:{value:null},iridescenceMapTransform:{value:new L},iridescenceIOR:{value:1.3},iridescenceThicknessMinimum:{value:100},iridescenceThicknessMaximum:{value:400},iridescenceThicknessMap:{value:null},iridescenceThicknessMapTransform:{value:new L},sheen:{value:0},sheenColor:{value:new G(0)},sheenColorMap:{value:null},sheenColorMapTransform:{value:new L},sheenRoughness:{value:1},sheenRoughnessMap:{value:null},sheenRoughnessMapTransform:{value:new L},transmission:{value:0},transmissionMap:{value:null},transmissionMapTransform:{value:new L},transmissionSamplerSize:{value:new B},transmissionSamplerMap:{value:null},thickness:{value:0},thicknessMap:{value:null},thicknessMapTransform:{value:new L},attenuationDistance:{value:0},attenuationColor:{value:new G(0)},specularColor:{value:new G(1,1,1)},specularColorMap:{value:null},specularColorMapTransform:{value:new L},specularIntensity:{value:1},specularIntensityMap:{value:null},specularIntensityMapTransform:{value:new L},anisotropyVector:{value:new B},anisotropyMap:{value:null},anisotropyMapTransform:{value:new L}}]),vertexShader:J.meshphysical_vert,fragmentShader:J.meshphysical_frag};var sa={r:0,b:0,g:0},ca=new h,la=new L;la.set(-1,0,0,0,1,0,0,0,1);function ua(e,t,n,r,i,a){let s=new G(0),c=i===!0?0:1,l,u,d=null,p=0,m=null,h=new WeakMap,g=null;function _(e){let n=e.isScene===!0?e.background:null;if(n&&n.isTexture){let r=n.mapping;n=(r===301||r===302||r===303||r===304)&&e.backgroundBlurriness>0&&n.isPMREMTexture===!1?v(e):t.get(n)}return n}function v(t){let n=t.background,r=h.get(t);r===void 0&&(r={texture:null,version:0,blurriness:0,renderTarget:null,onTextureDispose:function(){r.texture.removeEventListener(`dispose`,r.onTextureDispose),r.texture=null,r.renderTarget.dispose(),r.renderTarget=null}},h.set(t,r));let i=t.backgroundBlurriness;if(r.texture!==n||r.version!==n.pmremVersion||r.blurriness!==i){let t=n.image;if(!(t&&(n.isCubeTexture===!0?t.length===6&&t.includes(void 0)===!1:t.height>0)))return null;g===null&&(g=new ia(e)),r.renderTarget=g.fromTexture(n,i,r.renderTarget),r.texture!==n&&(r.texture!==null&&r.texture.removeEventListener(`dispose`,r.onTextureDispose),n.addEventListener(`dispose`,r.onTextureDispose),r.texture=n),r.version=n.pmremVersion,r.blurriness=i}return r.renderTarget.texture}function y(t,r){t.getRGB(sa,ne(e)),n.buffers.color.setClear(sa.r,sa.g,sa.b,r,a)}return{getClearColor:function(){return s},setClearColor:function(e,t=1){s.set(e),c=t,y(s,c)},getClearAlpha:function(){return c},setClearAlpha:function(e){c=e,y(s,c)},render:function(t){let r=!1,i=_(t);i===null?y(s,c):i&&i.isColor&&(y(i,1),r=!0);let o=e.xr.getEnvironmentBlendMode();o===`additive`?n.buffers.color.setClear(0,0,0,1,a):o===`alpha-blend`&&n.buffers.color.setClear(0,0,0,0,a),(e.autoClear||r)&&(n.buffers.depth.setTest(!0),n.buffers.depth.setMask(!0),n.buffers.color.setMask(!0),e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil))},addToRenderList:function(t,n){let i=_(n);i&&i.isCubeTexture?(u===void 0&&(u=new f(new nn(1,1,1),new O({name:`BackgroundCubeMaterial`,uniforms:ce(oa.backgroundCube.uniforms),vertexShader:oa.backgroundCube.vertexShader,fragmentShader:oa.backgroundCube.fragmentShader,side:1,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),u.geometry.deleteAttribute(`normal`),u.geometry.deleteAttribute(`uv`),u.onBeforeRender=function(e,t,n){this.matrixWorld.copyPosition(n.matrixWorld)},Object.defineProperty(u.material,"envMap",{get:function(){return this.uniforms.envMap.value}}),r.update(u)),u.material.uniforms.envMap.value=i,u.material.uniforms.backgroundBlurriness.value=n.backgroundBlurriness,u.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,u.material.uniforms.backgroundRotation.value.setFromMatrix4(ca.makeRotationFromEuler(n.backgroundRotation)).transpose(),i.isRenderTargetTexture===!1&&u.material.uniforms.backgroundRotation.value.premultiply(la),u.material.toneMapped=o.getTransfer(i.colorSpace)!==he,(d!==i||p!==i.version||m!==e.toneMapping)&&(u.material.needsUpdate=!0,d=i,p=i.version,m=e.toneMapping),u.layers.enableAll(),t.unshift(u,u.geometry,u.material,0,0,null)):i&&i.isTexture&&(l===void 0&&(l=new f(new ge(2,2),new O({name:`BackgroundMaterial`,uniforms:ce(oa.background.uniforms),vertexShader:oa.background.vertexShader,fragmentShader:oa.background.fragmentShader,side:0,depthTest:!1,depthWrite:!1,fog:!1,allowOverride:!1})),l.geometry.deleteAttribute(`normal`),Object.defineProperty(l.material,"map",{get:function(){return this.uniforms.t2D.value}}),r.update(l)),l.material.uniforms.t2D.value=i,l.material.uniforms.backgroundIntensity.value=n.backgroundIntensity,l.material.toneMapped=o.getTransfer(i.colorSpace)!==he,i.matrixAutoUpdate===!0&&i.updateMatrix(),l.material.uniforms.uvTransform.value.copy(i.matrix),(d!==i||p!==i.version||m!==e.toneMapping)&&(l.material.needsUpdate=!0,d=i,p=i.version,m=e.toneMapping),l.layers.enableAll(),t.unshift(l,l.geometry,l.material,0,0,null))},dispose:function(){u!==void 0&&(u.geometry.dispose(),u.material.dispose(),u=void 0),l!==void 0&&(l.geometry.dispose(),l.material.dispose(),l=void 0),h=new WeakMap,g!==null&&(g.dispose(),g=null)}}}function da(e,t){let n=e.getParameter(e.MAX_VERTEX_ATTRIBS),r={},i=u(null),a=i,o=!1;function s(t){return e.bindVertexArray(t)}function c(t){return e.deleteVertexArray(t)}function l(t,n,i,a){let o=a.wireframe===!0,s=r[n.id];s===void 0&&(s={},r[n.id]=s);let c=t.isInstancedMesh===!0?t.id:0,l=s[c];l===void 0&&(l={},s[c]=l);let d=l[i.id];d===void 0&&(d={},l[i.id]=d);let f=d[o];return f===void 0&&(f=u(e.createVertexArray()),d[o]=f),f}function u(e){let t=[],r=[],i=[];for(let e=0;e<n;e++)t[e]=0,r[e]=0,i[e]=0;return{geometry:null,program:null,wireframe:!1,newAttributes:t,enabledAttributes:r,attributeDivisors:i,object:e,attributes:{},index:null}}function d(e,t,n,r){let i=a.attributes,o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=i[t],r=o[t];if(r===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(r=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(r=e.instanceColor)),n===void 0||n.attribute!==r||r&&n.data!==r.data)return!0;s++}return a.attributesNum!==s||a.index!==r}function f(e,t,n,r){let i={},o=t.attributes,s=0,c=n.getAttributes();for(let t in c)if(c[t].location>=0){let n=o[t];n===void 0&&(t===`instanceMatrix`&&e.instanceMatrix&&(n=e.instanceMatrix),t===`instanceColor`&&e.instanceColor&&(n=e.instanceColor));let r={};r.attribute=n,n&&n.data&&(r.data=n.data),i[t]=r,s++}a.attributes=i,a.attributesNum=s,a.index=r}function p(){let e=a.newAttributes;for(let t=0,n=e.length;t<n;t++)e[t]=0}function m(e){h(e,0)}function h(t,n){let r=a.newAttributes,i=a.enabledAttributes,o=a.attributeDivisors;r[t]=1,i[t]===0&&(e.enableVertexAttribArray(t),i[t]=1),o[t]!==n&&(e.vertexAttribDivisor(t,n),o[t]=n)}function g(){let t=a.newAttributes,n=a.enabledAttributes;for(let r=0,i=n.length;r<i;r++)n[r]!==t[r]&&(e.disableVertexAttribArray(r),n[r]=0)}function _(t,n,r,i,a,o,s){s===!0?e.vertexAttribIPointer(t,n,r,a,o):e.vertexAttribPointer(t,n,r,i,a,o)}function v(n,r,i,a){p();let o=a.attributes,s=i.getAttributes(),c=r.defaultAttributeValues;for(let r in s){let i=s[r];if(i.location>=0){let s=o[r];if(s===void 0&&(r===`instanceMatrix`&&n.instanceMatrix&&(s=n.instanceMatrix),r===`instanceColor`&&n.instanceColor&&(s=n.instanceColor)),s!==void 0){let r=s.normalized,o=s.itemSize,c=t.get(s);if(c===void 0)continue;let l=c.buffer,u=c.type,d=c.bytesPerElement,f=u===e.INT||u===e.UNSIGNED_INT||s.gpuType===1013;if(s.isInterleavedBufferAttribute){let t=s.data,c=t.isInterleavedBuffer===!0?t.stride:t.itemSize,p=s.offset;if(t.isInstancedInterleavedBuffer||t.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,t.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=t.meshPerAttribute*t.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,c*d,(p+o/i.locationSize*e)*d,f)}else{if(s.isInstancedBufferAttribute){for(let e=0;e<i.locationSize;e++)h(i.location+e,s.meshPerAttribute);n.isInstancedMesh!==!0&&a._maxInstanceCount===void 0&&(a._maxInstanceCount=s.meshPerAttribute*s.count)}else for(let e=0;e<i.locationSize;e++)m(i.location+e);e.bindBuffer(e.ARRAY_BUFFER,l);for(let e=0;e<i.locationSize;e++)_(i.location+e,o/i.locationSize,u,r,o*d,o/i.locationSize*e*d,f)}}else if(c!==void 0){let t=c[r];if(t!==void 0)switch(t.length){case 2:e.vertexAttrib2fv(i.location,t);break;case 3:e.vertexAttrib3fv(i.location,t);break;case 4:e.vertexAttrib4fv(i.location,t);break;default:e.vertexAttrib1fv(i.location,t)}}}}g()}function y(){b(),o=!0,a!==i&&(a=i,s(a.object))}function b(){i.geometry=null,i.program=null,i.wireframe=!1}return{setup:function(n,r,i,c,u){let p=!1,m=l(n,c,i,r);a!==m&&(a=m,s(a.object)),(p=d(n,c,i,u))&&f(n,c,i,u),u!==null&&t.update(u,e.ELEMENT_ARRAY_BUFFER),(p||o)&&(o=!1,v(n,r,i,c),u!==null&&e.bindBuffer(e.ELEMENT_ARRAY_BUFFER,t.get(u).buffer))},reset:y,resetDefaultState:b,dispose:function(){y();for(let e in r){let t=r[e];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e]}},releaseStatesOfGeometry:function(e){if(r[e.id]===void 0)return;let t=r[e.id];for(let e in t){let n=t[e];for(let e in n){let t=n[e];for(let e in t)c(t[e].object),delete t[e];delete n[e]}}delete r[e.id]},releaseStatesOfObject:function(e){for(let t in r){let n=r[t],i=e.isInstancedMesh===!0?e.id:0,a=n[i];if(a!==void 0){for(let e in a){let t=a[e];for(let e in t)c(t[e].object),delete t[e];delete a[e]}delete n[i],Object.keys(n).length===0&&delete r[t]}}},releaseStatesOfProgram:function(e){for(let t in r){let n=r[t];for(let t in n){let r=n[t];if(r[e.id]===void 0)continue;let i=r[e.id];for(let e in i)c(i[e].object),delete i[e];delete r[e.id]}}},initAttributes:p,enableAttribute:m,disableUnusedAttributes:g}}function fa(e,t,n){let r;this.setMode=function(e){r=e},this.render=function(t,i){e.drawArrays(r,t,i),n.update(i,r,1)},this.renderInstances=function(t,i,a){a!==0&&(e.drawArraysInstanced(r,t,i,a),n.update(i,r,a))},this.renderMultiDraw=function(e,i,a){if(a===0)return;t.get(`WEBGL_multi_draw`).multiDrawArraysWEBGL(r,e,0,i,0,a);let o=0;for(let e=0;e<a;e++)o+=i[e];n.update(o,r,1)}}function pa(e,t,n,r){let i;function a(t){if(t===`highp`){if(e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.HIGH_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.HIGH_FLOAT).precision>0)return`highp`;t=`mediump`}return t===`mediump`&&e.getShaderPrecisionFormat(e.VERTEX_SHADER,e.MEDIUM_FLOAT).precision>0&&e.getShaderPrecisionFormat(e.FRAGMENT_SHADER,e.MEDIUM_FLOAT).precision>0?`mediump`:`lowp`}let o=n.precision===void 0?`highp`:n.precision,s=a(o);s!==o&&(N(`WebGLRenderer:`,o,`not supported, using`,s,`instead.`),o=s);let c=n.reversedDepthBuffer===!0&&t.has(`EXT_clip_control`),l=n.logarithmicDepthBuffer===!0&&c===!1;n.reversedDepthBuffer===!0&&c===!1&&N(`WebGLRenderer: Unable to use reversed depth buffer due to missing EXT_clip_control extension. Fallback to default depth buffer.`),n.logarithmicDepthBuffer===!0&&c===!0&&N(`WebGLRenderer: Logarithmic depth buffer is ignored when reversed depth buffer is enabled.`);let u=e.getParameter(e.MAX_TEXTURE_IMAGE_UNITS),d=e.getParameter(e.MAX_VERTEX_TEXTURE_IMAGE_UNITS),f=e.getParameter(e.MAX_TEXTURE_SIZE),p=e.getParameter(e.MAX_CUBE_MAP_TEXTURE_SIZE),m=e.getParameter(e.MAX_VERTEX_ATTRIBS),h=e.getParameter(e.MAX_VERTEX_UNIFORM_VECTORS),g=e.getParameter(e.MAX_VARYING_VECTORS),_=e.getParameter(e.MAX_FRAGMENT_UNIFORM_VECTORS),v=e.getParameter(e.MAX_SAMPLES),y=e.getParameter(e.SAMPLES);return{isWebGL2:!0,getMaxAnisotropy:function(){if(i!==void 0)return i;if(t.has(`EXT_texture_filter_anisotropic`)===!0){let n=t.get(`EXT_texture_filter_anisotropic`);i=e.getParameter(n.MAX_TEXTURE_MAX_ANISOTROPY_EXT)}else i=0;return i},getMaxPrecision:a,textureFormatReadable:function(t){return t===1023||r.convert(t)===e.getParameter(e.IMPLEMENTATION_COLOR_READ_FORMAT)},textureTypeReadable:function(n){let i=n===1016&&(t.has(`EXT_color_buffer_half_float`)||t.has(`EXT_color_buffer_float`));return!(n!==1009&&n!==1015&&!i&&r.convert(n)!==e.getParameter(e.IMPLEMENTATION_COLOR_READ_TYPE))},precision:o,logarithmicDepthBuffer:l,reversedDepthBuffer:c,maxTextures:u,maxVertexTextures:d,maxTextureSize:f,maxCubemapSize:p,maxAttributes:m,maxVertexUniforms:h,maxVaryings:g,maxFragmentUniforms:_,maxSamples:v,samples:y}}function ma(e){let t=this,n=null,r=0,i=!1,a=!1,o=new fe,s=new L,c={value:null,needsUpdate:!1};this.uniform=c,this.numPlanes=0,this.numIntersection=0,this.init=function(e,t){let n=e.length!==0||t||r!==0||i;return i=t,r=e.length,n},this.beginShadows=function(){a=!0,l(null)},this.endShadows=function(){a=!1},this.setGlobalState=function(e,t){n=l(e,t,0)},this.setState=function(o,s,u){let d=o.clippingPlanes,f=o.clipIntersection,p=o.clipShadows,m=e.get(o);if(!i||d===null||d.length===0||a&&!p)a?l(null):(c.value!==n&&(c.value=n,c.needsUpdate=r>0),t.numPlanes=r,t.numIntersection=0);else{let e=a?0:r,t=e*4,i=m.clippingState||null;c.value=i,i=l(d,s,t,u);for(let e=0;e!==t;++e)i[e]=n[e];m.clippingState=i,this.numIntersection=f?this.numPlanes:0,this.numPlanes+=e}};function l(e,n,r,i){let a=e===null?0:e.length,l=null;if(a!==0){if(l=c.value,i!==!0||l===null){let t=r+a*4,i=n.matrixWorldInverse;s.getNormalMatrix(i),(l===null||l.length<t)&&(l=new Float32Array(t));for(let t=0,n=r;t!==a;++t,n+=4)o.copy(e[t]).applyMatrix4(i,s),o.normal.toArray(l,n),l[n+3]=o.constant}c.value=l,c.needsUpdate=!0}return t.numPlanes=a,t.numIntersection=0,l}}var ha=256,ga=3,_a=20,eo=256,to=16,no=3,ro=new R,io=new G,ao=class e{constructor(e){this._renderer=e,this._cubeSize=0,this._sourceTarget=null,this._cubeMapGenerator=new mi(e,`PMREM`),this._blurMaterial=null,this._ggxMaterial=null,this._integrationMaterial=null}fromScene(e,t=0,n=.1,r=100,i={}){let{size:a=256,position:o=ro}=i,s=this._renderer;this._setSize(a);let c=this._allocateTarget(),l=this._getSourceTarget(!0);t>0&&(l.texture.mipmapsAutoUpdate=!1);let u=s.autoClear,d=s.autoClearColor,f=s.autoClearDepth,p=s.autoClearStencil,m=e.background;s.autoClear=!0,s.autoClearColor=!0,s.autoClearDepth=!0,s.autoClearStencil=!0,m===null&&(e.background=s.getClearColor(io));let h=new S(n,r,l);return h.position.copy(o),h.update(s,e),s.autoClear=u,s.autoClearColor=d,s.autoClearDepth=f,s.autoClearStencil=p,e.background=m,t>0&&(l.texture.mipmapsAutoUpdate=!0,this._blur(c,t)),this._applyPMREM(c),c}fromEquirectangular(e,t=null){return this._fromTexture(e,t)}fromCubemap(e,t=null){return this._fromTexture(e,t)}compileCubemapShader(){this._cubeMapGenerator.compileCubemapShader()}compileEquirectangularShader(){this._cubeMapGenerator.compileEquirectangularShader()}dispose(){this._sourceTarget!==null&&this._sourceTarget.dispose(),this._blurMaterial!==null&&this._blurMaterial.dispose(),this._ggxMaterial!==null&&this._ggxMaterial.dispose(),this._integrationMaterial!==null&&this._integrationMaterial.dispose(),this._cubeMapGenerator.dispose()}static lodToRoughness(e,t){return t>0?1-Math.sqrt(1-e/t):0}_setSize(e){this._cubeSize=Math.max(ha,m(e))}_fromTexture(e,t){e.mapping===301||e.mapping===302?this._setSize(e.image.length===0?ha:e.image[0].width||e.image[0].image.width):this._setSize(e.image.width/4);let n=t||this._allocateTarget();return this._cubeMapGenerator.fromTexture(e,this._getSourceTarget()),this._applyPMREM(n),n}_allocateTarget(){let e=this._cubeSize,t=hi(e,!1,!1),n=Math.log2(e)-ga;for(let r=0;r<=n;r++)t.texture.mipmaps.push({width:e>>r,height:e>>r});return t.texture.name=`PMREM`,t.texture.isPMREMTexture=!0,t}_getSourceTarget(e=!1){let t=this._cubeSize,n=this._sourceTarget;return(n===null||n.width!==t||e&&n.depthBuffer===!1)&&(n!==null&&n.dispose(),this._sourceTarget=hi(t,!0,e)),this._sourceTarget}_applyPMREM(t){this._ggxMaterial===null&&(this._ggxMaterial=oo(),this._integrationMaterial=so());let n=this._cubeSize,r=t.texture.mipmaps.length-1,i=this._ggxMaterial.uniforms;i.envMap.value=this._sourceTarget.texture;let a=this._integrationMaterial.uniforms;a.envMap.value=this._sourceTarget.texture,a.sourceLod.value=Math.log2(n/to);for(let o=0;o<=r;o++){let s=e.lodToRoughness(o,r);if(o>r-no)a.roughness.value=s,this._cubeMapGenerator.render(t,o,this._integrationMaterial);else{let e=s>0?Math.log2(n)+.5*Math.log2(6/(eo*s**4))+.5:0;i.roughness.value=s,i.lodBias.value=e,this._cubeMapGenerator.render(t,o,this._ggxMaterial)}}}_blur(e,t){this._blurMaterial===null&&(this._blurMaterial=co());let n=this._blurMaterial,r=n.uniforms,i=this._sourceTarget;r.sigma.value=Math.min(t,Math.PI)/Math.SQRT2,r.envMap.value=i.texture,this._cubeMapGenerator.render(e,0,n),r.envMap.value=e.texture,this._cubeMapGenerator.render(i,0,n)}};function oo(){return gi(`PMREMGGXConvolution`,{envMap:{value:null},roughness:{value:0},lodBias:{value:0}},`

		#define GGX_SAMPLES ${eo}u

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float lodBias;

		#include <common>

		// Van der Corput radical inverse
		float radicalInverse_VdC( uint bits ) {

			bits = ( bits << 16u ) | ( bits >> 16u );
			bits = ( ( bits & 0x55555555u ) << 1u ) | ( ( bits & 0xAAAAAAAAu ) >> 1u );
			bits = ( ( bits & 0x33333333u ) << 2u ) | ( ( bits & 0xCCCCCCCCu ) >> 2u );
			bits = ( ( bits & 0x0F0F0F0Fu ) << 4u ) | ( ( bits & 0xF0F0F0F0u ) >> 4u );
			bits = ( ( bits & 0x00FF00FFu ) << 8u ) | ( ( bits & 0xFF00FF00u ) >> 8u );
			return float( bits ) * 2.3283064365386963e-10; // / 0x100000000

		}

		// Hammersley sequence
		vec2 hammersley( uint i, uint N ) {

			return vec2( float( i ) / float( N ), radicalInverse_VdC( i ) );

		}

		void main() {

			vec3 N = normalize( vWorldDirection );

			// For very low roughness, just sample the environment directly
			if ( roughness < 0.001 ) {

				gl_FragColor = vec4( textureLod( envMap, N, 0.0 ).rgb, 1.0 );
				return;

			}

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			// Tangent space basis for VNDF sampling
			vec3 up = abs( N.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, N ) );
			vec3 bitangent = cross( N, tangent );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			for ( uint i = 0u; i < GGX_SAMPLES; i ++ ) {

				vec2 Xi = hammersley( i, GGX_SAMPLES );

				// With V = N, sample the reflected direction directly.
				float invQ = 1.0 / ( 1.0 - Xi.x + alpha2 * Xi.x );
				float NdotL = ( 1.0 - Xi.x - alpha2 * Xi.x ) * invQ;

				if ( NdotL > 0.0 ) {

					float phi = 2.0 * PI * Xi.y;
					float sinTheta = 2.0 * alpha * sqrt( Xi.x * ( 1.0 - Xi.x ) ) * invQ;
					vec3 L = N * NdotL + ( tangent * cos( phi ) + bitangent * sin( phi ) ) * sinTheta;

					// Match the source mip to the sample's solid angle. The terms
					// independent of the sample are precomputed in lodBias.
					float d = alpha2 * invQ;
					float lod = max( log2( d ) + lodBias, 0.0 );

					// Weight by NdotL for the split-sum approximation
					prefilteredColor += textureLod( envMap, L, lod ).rgb * NdotL;
					totalWeight += NdotL;

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function so(){return gi(`PMREMGGXIntegration`,{envMap:{value:null},roughness:{value:0},sourceLod:{value:0},sourceSize:{value:to}},`

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float roughness;
		uniform float sourceLod;
		uniform int sourceSize;

		void main() {

			vec3 N = normalize( vWorldDirection );

			float alpha = roughness * roughness;
			float alpha2 = alpha * alpha;

			float texelSize = 2.0 / float( sourceSize );

			vec3 prefilteredColor = vec3( 0.0 );
			float totalWeight = 0.0;

			// Pair opposite texels: only the one in N's hemisphere contributes.
			for ( int face = 0; face < 3; face ++ ) {

				for ( int y = 0; y < sourceSize; y ++ ) {

					for ( int x = 0; x < sourceSize; x ++ ) {

						vec2 uv = ( vec2( x, y ) + 0.5 ) * texelSize - 1.0;
						vec3 texelDirection = face == 0 ? vec3( 1.0, uv ) : ( face == 1 ? vec3( uv.x, 1.0, uv.y ) : vec3( uv, 1.0 ) );

						float invDistance = inversesqrt( 1.0 + dot( uv, uv ) );
						float NdotL = dot( N, texelDirection );
						texelDirection *= NdotL < 0.0 ? - 1.0 : 1.0;
						NdotL = abs( NdotL ) * invDistance;

						// With V = N, NdotH squared is ( 1 + NdotL ) / 2. Common factors
						// in the GGX distribution and texel solid angle cancel when normalized.
						float d = 1.0 + alpha2 + ( alpha2 - 1.0 ) * NdotL;
						float weight = NdotL * invDistance * invDistance * invDistance / ( d * d );

						prefilteredColor += textureLod( envMap, texelDirection, sourceLod ).rgb * weight;
						totalWeight += weight;

					}

				}

			}

			gl_FragColor = vec4( prefilteredColor / totalWeight, 1.0 );

		}
	`)}function co(){return gi(`PMREMSphericalGaussianBlur`,{envMap:{value:null},sigma:{value:0}},`

		#define SAMPLES ${_a}
		#define GOLDEN_ANGLE 2.39996322973

		varying vec3 vWorldDirection;

		uniform samplerCube envMap;
		uniform float sigma;

		#include <common>

		void main() {

			vec3 outputDirection = normalize( vWorldDirection );

			vec3 up = abs( outputDirection.z ) < 0.999 ? vec3( 0.0, 0.0, 1.0 ) : vec3( 1.0, 0.0, 0.0 );
			vec3 tangent = normalize( cross( up, outputDirection ) );
			vec3 bitangent = cross( outputDirection, tangent );

			// Truncate the kernel at three standard deviations or at the antipode.
			float thetaMax = min( 3.0 * sigma, PI );
			float truncation = 1.0 - exp( - 0.5 * thetaMax * thetaMax / ( sigma * sigma ) );

			vec3 accumColor = vec3( 0.0 );
			float accumWeight = 0.0;

			for ( int i = 0; i < SAMPLES; i ++ ) {

				// Stratified inverse-CDF sampling of the Gaussian, placed on a golden-angle spiral.
				float stratum = ( float( i ) + 0.5 ) / float( SAMPLES );
				float theta = sigma * sqrt( - 2.0 * log( 1.0 - stratum * truncation ) );
				float phi = float( i ) * GOLDEN_ANGLE;

				vec3 offset = cos( phi ) * tangent + sin( phi ) * bitangent;
				vec3 sampleDirection = cos( theta ) * outputDirection + sin( theta ) * offset;

				// Correct the planar sample density to solid angle.
				float weight = sin( theta ) / theta;

				accumColor += weight * textureLod( envMap, sampleDirection, 0.0 ).rgb;
				accumWeight += weight;

			}

			gl_FragColor = vec4( accumColor / accumWeight, 1.0 );

		}
	`)}function lo(e){let t=new WeakMap,n=new WeakMap,r=null;function i(n){if(n&&n.isTexture){let r=n.mapping;if(r===303||r===304){if(t.has(n))return o(t.get(n).texture,n.mapping);{let r=n.image;if(r&&r.height>0){let i=new pi(r.height);return i.fromEquirectangularTexture(e,n),t.set(n,i),n.addEventListener(`dispose`,c),o(i.texture,n.mapping)}return null}}}return n}function a(t){if(t&&t.isTexture&&t.isPMREMTexture!==!0){let i=t.mapping,a=i===303||i===304,o=i===301||i===302;if(a||o){let i=n.get(t),c=i===void 0?0:i.texture.pmremVersion;if(t.isRenderTargetTexture&&t.pmremVersion!==c)return r===null&&(r=new ao(e)),i=a?r.fromEquirectangular(t,i):r.fromCubemap(t,i),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),i.texture;if(i!==void 0)return i.texture;{let c=t.image;return a&&c&&c.height>0||o&&c&&s(c)?(r===null&&(r=new ao(e)),i=a?r.fromEquirectangular(t):r.fromCubemap(t),i.texture.pmremVersion=t.pmremVersion,n.set(t,i),t.addEventListener(`dispose`,l),i.texture):null}}}return t}function o(e,t){return t===303?e.mapping=301:t===304&&(e.mapping=302),e}function s(e){let t=0;for(let n=0;n<6;n++)e[n]!==void 0&&t++;return t===6}function c(e){let n=e.target;n.removeEventListener(`dispose`,c);let r=t.get(n);r!==void 0&&(t.delete(n),r.dispose())}function l(e){let t=e.target;t.removeEventListener(`dispose`,l);let r=n.get(t);r!==void 0&&(n.delete(t),r.dispose())}return{get:function(e,t=!1){return e==null?null:t?a(e):i(e)},dispose:function(){t=new WeakMap,n=new WeakMap,r!==null&&(r.dispose(),r=null)}}}function uo(e){let t={};function n(n){if(t[n]!==void 0)return t[n];let r=e.getExtension(n);return t[n]=r,r}return{has:function(e){return n(e)!==null},init:function(){n(`EXT_color_buffer_float`),n(`WEBGL_clip_cull_distance`),n(`OES_texture_float_linear`),n(`EXT_color_buffer_half_float`),n(`WEBGL_multisampled_render_to_texture`),n(`WEBGL_render_shared_exponent`)},get:function(e){let t=n(e);return t===null&&te(`WebGLRenderer: `+e+` extension not supported.`),t}}}function fo(e,t,n,r){let i={},a=new WeakMap,o=new FinalizationRegistry(e=>delete i[e]);function s(e){c(e.target)}function c(e){e.index!==null&&t.remove(e.index);for(let n in e.attributes)t.remove(e.attributes[n]);e.removeEventListener(`dispose`,s),delete i[e.id],o.unregister(e);let c=a.get(e);c&&(t.remove(c),a.delete(e)),r.releaseStatesOfGeometry(e),e.isInstancedBufferGeometry===!0&&delete e._maxInstanceCount,n.memory.geometries--}function l(e){let n=e.index,r=e.attributes.position,i=0;if(r===void 0)return;let o=n===null?r.count-1:n.count,s=new(r.count>=65535?fn:it)(Math.ceil(o/3)*6,1),c=s.array;if(n!==null){let e=n.array;i=n.version;for(let t=0,n=0;t<o;t+=3){let r=e[t+0],i=e[t+1],a=e[t+2];c[n++]=r,c[n++]=i,c[n++]=i,c[n++]=a,c[n++]=a,c[n++]=r}}else{i=r.version;for(let e=0,t=0;e<o;e+=3){let n=e+0,r=e+1,i=e+2;c[t++]=n,c[t++]=r,c[t++]=r,c[t++]=i,c[t++]=i,c[t++]=n}}s.version=i;let l=a.get(e);l&&t.remove(l),a.set(e,s)}return{get:function(e,t){return i[t.id]===void 0&&(t.addEventListener(`dispose`,s),i[t.id]=new WeakRef(t),o.register(t,t.id,t),n.memory.geometries++),t},update:function(n){let r=n.attributes;for(let n in r)t.update(r[n],e.ARRAY_BUFFER)},getWireframeAttribute:function(e){let t=a.get(e);if(t){let n=e.index;n!==null&&t.version<n.version&&l(e)}else l(e);return a.get(e)},dispose:function(){for(let e in i){let t=i[e].deref();t!==void 0&&c(t)}}}}function po(e,t,n){let r,i,a;this.setMode=function(e){r=e},this.setIndex=function(e){i=e.type,a=e.bytesPerElement},this.render=function(t,o){e.drawElements(r,o,i,t*a),n.update(o,r,1)},this.renderInstances=function(t,o,s){s!==0&&(e.drawElementsInstanced(r,o,i,t*a,s),n.update(o,r,s))},this.renderMultiDraw=function(e,a,o){if(o===0)return;t.get(`WEBGL_multi_draw`).multiDrawElementsWEBGL(r,a,0,i,e,0,o);let s=0;for(let e=0;e<o;e++)s+=a[e];n.update(s,r,1)}}function mo(e){let t={geometries:0,textures:0},n={frame:0,calls:0,triangles:0,points:0,lines:0};return{memory:t,render:n,programs:null,autoReset:!0,reset:function(){n.calls=0,n.triangles=0,n.points=0,n.lines=0},update:function(t,r,i){switch(n.calls++,r){case e.TRIANGLES:n.triangles+=t/3*i;break;case e.LINES:n.lines+=t/2*i;break;case e.LINE_STRIP:n.lines+=i*(t-1);break;case e.LINE_LOOP:n.lines+=i*t;break;case e.POINTS:n.points+=i*t;break;default:I(`WebGLInfo: Unknown draw mode:`,r)}}}}function ho(e,t,n){let r=new WeakMap,i=new dr;return{update:function(a,o,s){let c=a.morphTargetInfluences,l=o.morphAttributes.position||o.morphAttributes.normal||o.morphAttributes.color,u=l===void 0?0:l.length,d=r.get(o);if(d===void 0||d.count!==u){d!==void 0&&d.texture.dispose();let e=o.morphAttributes.position!==void 0,n=o.morphAttributes.normal!==void 0,a=o.morphAttributes.color!==void 0,s=o.morphAttributes.position||[],c=o.morphAttributes.normal||[],l=o.morphAttributes.color||[],f=0;e===!0&&(f=1),n===!0&&(f=2),a===!0&&(f=3);let p=o.attributes.position.count*f,m=1;p>t.maxTextureSize&&(m=Math.ceil(p/t.maxTextureSize),p=t.maxTextureSize);let h=new Float32Array(p*m*4*u),g=new gn(h,p,m,u);g.type=pn,g.needsUpdate=!0;let _=f*4;for(let t=0;t<u;t++){let r=s[t],o=c[t],u=l[t],d=p*m*4*t;for(let t=0;t<r.count;t++){let s=t*_;e===!0&&(i.fromBufferAttribute(r,t),h[d+s+0]=i.x,h[d+s+1]=i.y,h[d+s+2]=i.z,h[d+s+3]=0),n===!0&&(i.fromBufferAttribute(o,t),h[d+s+4]=i.x,h[d+s+5]=i.y,h[d+s+6]=i.z,h[d+s+7]=0),a===!0&&(i.fromBufferAttribute(u,t),h[d+s+8]=i.x,h[d+s+9]=i.y,h[d+s+10]=i.z,h[d+s+11]=u.itemSize===4?i.w:1)}}d={count:u,texture:g,size:new B(p,m)},r.set(o,d);function v(){g.dispose(),r.delete(o),o.removeEventListener(`dispose`,v)}o.addEventListener(`dispose`,v)}if(a.isInstancedMesh===!0&&a.morphTexture!==null)s.getUniforms().setValue(e,`morphTexture`,a.morphTexture,n);else{let t=0;for(let e=0;e<c.length;e++)t+=c[e];let n=o.morphTargetsRelative?1:1-t;s.getUniforms().setValue(e,`morphTargetBaseInfluence`,n),s.getUniforms().setValue(e,`morphTargetInfluences`,c)}s.getUniforms().setValue(e,`morphTargetsTexture`,d.texture,n),s.getUniforms().setValue(e,`morphTargetsTextureSize`,d.size)}}}function go(e,t,n,r,i){let a=new WeakMap;function o(e){let t=e.target;t.removeEventListener(`dispose`,o),r.releaseStatesOfObject(t),n.remove(t.instanceMatrix),t.instanceColor!==null&&n.remove(t.instanceColor)}return{update:function(r){let s=i.render.frame,c=r.geometry,l=t.get(r,c);if(a.get(l)!==s&&(t.update(l),a.set(l,s)),r.isInstancedMesh&&(r.hasEventListener(`dispose`,o)===!1&&r.addEventListener(`dispose`,o),a.get(r)!==s&&(n.update(r.instanceMatrix,e.ARRAY_BUFFER),r.instanceColor!==null&&n.update(r.instanceColor,e.ARRAY_BUFFER),a.set(r,s))),r.isSkinnedMesh){let e=r.skeleton;a.get(e)!==s&&(e.update(),a.set(e,s))}return l},dispose:function(){a=new WeakMap}}}var _o={1:`LINEAR_TONE_MAPPING`,2:`REINHARD_TONE_MAPPING`,3:`CINEON_TONE_MAPPING`,4:`ACES_FILMIC_TONE_MAPPING`,6:`AGX_TONE_MAPPING`,7:`NEUTRAL_TONE_MAPPING`,5:`CUSTOM_TONE_MAPPING`};function es(e,t,n,r,i,a){let c=new st(t,n,{type:e,depthBuffer:i,stencilBuffer:a,samples:r?4:0,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,resolveDepthBuffer:!1,resolveStencilBuffer:!1}),l=null,u=null,d=null,p=new P;p.setAttribute(`position`,new at([-1,3,0,-1,-1,0,3,-1,0],3)),p.setAttribute(`uv`,new at([0,2,0,0,2,0],2));let m=new ee({uniforms:{tDiffuse:{value:null}},vertexShader:`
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

			varying vec2 vUv;

			#include <tonemapping_pars_fragment>
			#include <colorspace_pars_fragment>

			void main() {
				gl_FragColor = texture2D( tDiffuse, vUv );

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

				#ifdef SRGB_TRANSFER
					gl_FragColor = sRGBTransferOETF( gl_FragColor );
				#endif
			}`,depthTest:!1,depthWrite:!1}),h=new f(p,m),g=new s(-1,1,1,-1,0,1),_=null,v=null,y=!1,b,x=null,S=[],C=!1,w=performance.now();this.setSize=function(e,t){c.setSize(e,t),l!==null&&l.setSize(e,t),u!==null&&u.setSize(e,t);for(let n=0;n<S.length;n++){let r=S[n];r.setSize&&r.setSize(e,t)}},this.setEffects=function(e){S=e,C=S.length>0&&S[0].isRenderPass===!0;let t=c.width,n=c.height;S.length>0&&l===null&&(l=new st(t,n,{type:gt,depthBuffer:!1,stencilBuffer:!1}),u=new st(t,n,{type:gt,depthBuffer:!1,stencilBuffer:!1}));let r=i===!0&&S.some(e=>e.needsDepthTexture===!0);r!==(c.depthTexture!==null)&&(r===!0&&d===null&&(d=new ie(t,n),a===!0&&(d.format=rt,d.type=lr)),c.dispose(),c.depthTexture=r?d:null,c.resolveDepthBuffer=r,c.storeMultisampledDepthBuffer=r);for(let e=0;e<S.length;e++){let i=S[e];i.setSize&&i.setSize(t,n),r&&i.needsDepthTexture===!0&&i.setDepthTexture&&i.setDepthTexture(d)}},this.begin=function(e,t){if(y||e.toneMapping===0&&S.length===0)return!1;if(x=t,t!==null){let e=t.width,n=t.height;(c.width!==e||c.height!==n)&&this.setSize(e,n)}return C===!1&&e.setRenderTarget(c),b=e.toneMapping,e.toneMapping=0,!0},this.hasRenderPass=function(){return C},this.end=function(e){e.toneMapping=b,y=!0;let t=performance.now(),n=(t-w)/1e3;w=t;let r=c,i=l;for(let t=0;t<S.length;t++){let a=S[t];a.enabled!==!1&&(a.render(e,i,r,n),a.needsSwap!==!1&&(r=i,i=i===l?u:l))}if(_!==e.outputColorSpace||v!==e.toneMapping){_=e.outputColorSpace,v=e.toneMapping,m.defines={},o.getTransfer(_)===`srgb`&&(m.defines.SRGB_TRANSFER=``);let t=_o[v];t&&(m.defines[t]=``),m.needsUpdate=!0}m.uniforms.tDiffuse.value=r.texture,e.setRenderTarget(x),e.render(h,g),x=null,y=!1},this.isCompositing=function(){return y},this.dispose=function(){c.dispose(),l!==null&&l.dispose(),u!==null&&u.dispose(),d!==null&&d.dispose(),p.dispose(),m.dispose()}}var ts=new or,ns=new ie(1,1),rs=new ue(1),is=new gn,as=new D,os=new me,ss=[],cs=[],ls=new Float32Array(16),us=new Float32Array(9),ds=new Float32Array(4);function fs(e,t,n){let r=e[0];if(r<=0||r>0)return e;let i=t*n,a=ss[i];if(a===void 0&&(a=new Float32Array(i),ss[i]=a),t!==0){r.toArray(a,0);for(let r=1,i=0;r!==t;++r)i+=n,e[r].toArray(a,i)}return a}function ps(e,t){if(e.length!==t.length)return!1;for(let n=0,r=e.length;n<r;n++)if(e[n]!==t[n])return!1;return!0}function ms(e,t){for(let n=0,r=t.length;n<r;n++)e[n]=t[n]}function hs(e,t){let n=cs[t];n===void 0&&(n=new Int32Array(t),cs[t]=n);for(let r=0;r!==t;++r)n[r]=e.allocateTextureUnit();return n}function gs(e,t){let n=this.cache;n[0]!==t&&(e.uniform1f(this.addr,t),n[0]=t)}function _s(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2f(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ps(n,t))return;e.uniform2fv(this.addr,t),ms(n,t)}}function ec(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3f(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else if(t.r!==void 0)(n[0]!==t.r||n[1]!==t.g||n[2]!==t.b)&&(e.uniform3f(this.addr,t.r,t.g,t.b),n[0]=t.r,n[1]=t.g,n[2]=t.b);else{if(ps(n,t))return;e.uniform3fv(this.addr,t),ms(n,t)}}function tc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4f(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ps(n,t))return;e.uniform4fv(this.addr,t),ms(n,t)}}function nc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ps(n,t))return;e.uniformMatrix2fv(this.addr,!1,t),ms(n,t)}else{if(ps(n,r))return;ds.set(r),e.uniformMatrix2fv(this.addr,!1,ds),ms(n,r)}}function rc(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ps(n,t))return;e.uniformMatrix3fv(this.addr,!1,t),ms(n,t)}else{if(ps(n,r))return;us.set(r),e.uniformMatrix3fv(this.addr,!1,us),ms(n,r)}}function ic(e,t){let n=this.cache,r=t.elements;if(r===void 0){if(ps(n,t))return;e.uniformMatrix4fv(this.addr,!1,t),ms(n,t)}else{if(ps(n,r))return;ls.set(r),e.uniformMatrix4fv(this.addr,!1,ls),ms(n,r)}}function ac(e,t){let n=this.cache;t=Number(t),n[0]!==t&&(e.uniform1i(this.addr,t),n[0]=t)}function oc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2i(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ps(n,t))return;e.uniform2iv(this.addr,t),ms(n,t)}}function sc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3i(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ps(n,t))return;e.uniform3iv(this.addr,t),ms(n,t)}}function cc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4i(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ps(n,t))return;e.uniform4iv(this.addr,t),ms(n,t)}}function lc(e,t){let n=this.cache;n[0]!==t&&(e.uniform1ui(this.addr,t),n[0]=t)}function uc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y)&&(e.uniform2ui(this.addr,t.x,t.y),n[0]=t.x,n[1]=t.y);else{if(ps(n,t))return;e.uniform2uiv(this.addr,t),ms(n,t)}}function dc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z)&&(e.uniform3ui(this.addr,t.x,t.y,t.z),n[0]=t.x,n[1]=t.y,n[2]=t.z);else{if(ps(n,t))return;e.uniform3uiv(this.addr,t),ms(n,t)}}function fc(e,t){let n=this.cache;if(t.x!==void 0)(n[0]!==t.x||n[1]!==t.y||n[2]!==t.z||n[3]!==t.w)&&(e.uniform4ui(this.addr,t.x,t.y,t.z,t.w),n[0]=t.x,n[1]=t.y,n[2]=t.z,n[3]=t.w);else{if(ps(n,t))return;e.uniform4uiv(this.addr,t),ms(n,t)}}function pc(e){return e.version===0&&(e.compareFunction=519,e.needsUpdate=!0),e}function mc(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_2D_SHADOW?pc(ns):ts,n.setTexture2D(t||a,i)}function hc(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture3D(t||as,i)}function gc(e,t,n){let r=this.cache,i=n.allocateTextureUnit(),a;r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),a=this.type===e.SAMPLER_CUBE_SHADOW?pc(rs):os,n.setTextureCube(t||a,i)}function _c(e,t,n){let r=this.cache,i=n.allocateTextureUnit();r[0]!==i&&(e.uniform1i(this.addr,i),r[0]=i),n.setTexture2DArray(t||is,i)}function el(e){switch(e){case 5126:return gs;case 35664:return _s;case 35665:return ec;case 35666:return tc;case 35674:return nc;case 35675:return rc;case 35676:return ic;case 5124:case 35670:return ac;case 35667:case 35671:return oc;case 35668:case 35672:return sc;case 35669:case 35673:return cc;case 5125:return lc;case 36294:return uc;case 36295:return dc;case 36296:return fc;case 35678:case 36198:case 36298:case 36306:case 35682:return mc;case 35679:case 36299:case 36307:return hc;case 35680:case 36300:case 36308:case 36293:return gc;case 36289:case 36303:case 36311:case 36292:return _c}}function tl(e,t){e.uniform1fv(this.addr,t)}function nl(e,t){let n=fs(t,this.size,2);e.uniform2fv(this.addr,n)}function rl(e,t){let n=fs(t,this.size,3);e.uniform3fv(this.addr,n)}function il(e,t){let n=fs(t,this.size,4);e.uniform4fv(this.addr,n)}function al(e,t){let n=fs(t,this.size,4);e.uniformMatrix2fv(this.addr,!1,n)}function ol(e,t){let n=fs(t,this.size,9);e.uniformMatrix3fv(this.addr,!1,n)}function sl(e,t){let n=fs(t,this.size,16);e.uniformMatrix4fv(this.addr,!1,n)}function cl(e,t){e.uniform1iv(this.addr,t)}function ll(e,t){e.uniform2iv(this.addr,t)}function ul(e,t){e.uniform3iv(this.addr,t)}function dl(e,t){e.uniform4iv(this.addr,t)}function fl(e,t){e.uniform1uiv(this.addr,t)}function pl(e,t){e.uniform2uiv(this.addr,t)}function ml(e,t){e.uniform3uiv(this.addr,t)}function hl(e,t){e.uniform4uiv(this.addr,t)}function gl(e,t,n){let r=this.cache,i=t.length,a=hs(n,i),o;ps(r,a)||(e.uniform1iv(this.addr,a),ms(r,a)),o=this.type===e.SAMPLER_2D_SHADOW?pc(ns):ts;for(let e=0;e!==i;++e)n.setTexture2D(t[e]||o,a[e])}function _l(e,t,n){let r=this.cache,i=t.length,a=hs(n,i);ps(r,a)||(e.uniform1iv(this.addr,a),ms(r,a));for(let e=0;e!==i;++e)n.setTexture3D(t[e]||as,a[e])}function eu(e,t,n){let r=this.cache,i=t.length,a=hs(n,i),o;ps(r,a)||(e.uniform1iv(this.addr,a),ms(r,a)),o=this.type===e.SAMPLER_CUBE_SHADOW?pc(rs):os;for(let e=0;e!==i;++e)n.setTextureCube(t[e]||o,a[e])}function tu(e,t,n){let r=this.cache,i=t.length,a=hs(n,i);ps(r,a)||(e.uniform1iv(this.addr,a),ms(r,a));for(let e=0;e!==i;++e)n.setTexture2DArray(t[e]||is,a[e])}function nu(e){switch(e){case 5126:return tl;case 35664:return nl;case 35665:return rl;case 35666:return il;case 35674:return al;case 35675:return ol;case 35676:return sl;case 5124:case 35670:return cl;case 35667:case 35671:return ll;case 35668:case 35672:return ul;case 35669:case 35673:return dl;case 5125:return fl;case 36294:return pl;case 36295:return ml;case 36296:return hl;case 35678:case 36198:case 36298:case 36306:case 35682:return gl;case 35679:case 36299:case 36307:return _l;case 35680:case 36300:case 36308:case 36293:return eu;case 36289:case 36303:case 36311:case 36292:return tu}}var ru=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.setValue=el(t.type)}},iu=class{constructor(e,t,n){this.id=e,this.addr=n,this.cache=[],this.type=t.type,this.size=t.size,this.setValue=nu(t.type)}},au=class{constructor(e){this.id=e,this.seq=[],this.map={}}setValue(e,t,n){let r=this.seq;for(let i=0,a=r.length;i!==a;++i){let a=r[i];a.setValue(e,t[a.id],n)}}},ou=/(\w+)(\])?(\[|\.)?/g;function su(e,t){e.seq.push(t),e.map[t.id]=t}function cu(e,t,n){let r=e.name,i=r.length;for(ou.lastIndex=0;;){let a=ou.exec(r),o=ou.lastIndex,s=a[1],c=a[2]===`]`,l=a[3];if(c&&(s|=0),l===void 0||l===`[`&&o+2===i){su(n,l===void 0?new ru(s,e,t):new iu(s,e,t));break}{let e=n.map[s];e===void 0&&(e=new au(s),su(n,e)),n=e}}}var lu=class{constructor(e,t){this.seq=[],this.map={};let n=e.getProgramParameter(t,e.ACTIVE_UNIFORMS);for(let r=0;r<n;++r){let n=e.getActiveUniform(t,r);cu(n,e.getUniformLocation(t,n.name),this)}let r=[],i=[];for(let t of this.seq)t.type===e.SAMPLER_2D_SHADOW||t.type===e.SAMPLER_CUBE_SHADOW||t.type===e.SAMPLER_2D_ARRAY_SHADOW?r.push(t):i.push(t);r.length>0&&(this.seq=r.concat(i))}setValue(e,t,n,r){let i=this.map[t];i!==void 0&&i.setValue(e,n,r)}setOptional(e,t,n){let r=t[n];r!==void 0&&this.setValue(e,n,r)}static upload(e,t,n,r){for(let i=0,a=t.length;i!==a;++i){let a=t[i],o=n[a.id];o.needsUpdate!==!1&&a.setValue(e,o.value,r)}}static seqWithValue(e,t){let n=[];for(let r=0,i=e.length;r!==i;++r){let i=e[r];i.id in t&&n.push(i)}return n}};function uu(e,t,n){let r=e.createShader(t);return e.shaderSource(r,n),e.compileShader(r),r}var du=37297,fu=0;function pu(e,t){let n=e.split(`
`),r=[],i=Math.max(t-6,0),a=Math.min(t+6,n.length);for(let e=i;e<a;e++){let i=e+1;r.push(`${i===t?`>`:` `} ${i}: ${n[e]}`)}return r.join(`
`)}var mu=new L;function hu(e){o._getMatrix(mu,o.workingColorSpace,e);let t=`mat3( ${mu.elements.map(e=>e.toFixed(4))} )`;switch(o.getTransfer(e)){case u:return[t,`LinearTransferOETF`];case he:return[t,`sRGBTransferOETF`];default:return N(`WebGLProgram: Unsupported color space: `,e),[t,`LinearTransferOETF`]}}function gu(e,t,n){let r=e.getShaderParameter(t,e.COMPILE_STATUS),i=(e.getShaderInfoLog(t)||``).trim();if(r&&i===``)return``;let a=/ERROR: 0:(\d+)/.exec(i);if(a){let r=parseInt(a[1]);return n.toUpperCase()+`

`+i+`

`+pu(e.getShaderSource(t),r)}return i}var _u={1:`Linear`,2:`Reinhard`,3:`Cineon`,4:`ACESFilmic`,6:`AgX`,7:`Neutral`,5:`Custom`},ed=new R;function td(e){let t=[];for(let n in e){let r=e[n];r!==!1&&t.push(`#define `+n+` `+r)}return t.join(`
`)}function nd(e,t){let n={},r=e.getProgramParameter(t,e.ACTIVE_ATTRIBUTES);for(let i=0;i<r;i++){let r=e.getActiveAttrib(t,i),a=r.name,o=1;r.type===e.FLOAT_MAT2&&(o=2),r.type===e.FLOAT_MAT3&&(o=3),r.type===e.FLOAT_MAT4&&(o=4),n[a]={type:r.type,location:e.getAttribLocation(t,a),locationSize:o}}return n}function rd(e){return e!==``}function id(e,t){let n=t.numSpotLightShadows+t.numSpotLightMaps-t.numSpotLightShadowsWithMaps;return e.replace(/NUM_SUN_LIGHTS/g,t.numSunLights).replace(/NUM_DIR_LIGHTS/g,t.numDirLights).replace(/NUM_SPOT_LIGHTS/g,t.numSpotLights).replace(/NUM_SPOT_LIGHT_MAPS/g,t.numSpotLightMaps).replace(/NUM_SPOT_LIGHT_COORDS/g,n).replace(/NUM_RECT_AREA_LIGHTS/g,t.numRectAreaLights).replace(/NUM_POINT_LIGHTS/g,t.numPointLights).replace(/NUM_HEMI_LIGHTS/g,t.numHemiLights).replace(/NUM_SUN_LIGHT_SHADOWS/g,t.numSunLightShadows).replace(/NUM_DIR_LIGHT_SHADOWS/g,t.numDirLightShadows).replace(/NUM_SPOT_LIGHT_SHADOWS_WITH_MAPS/g,t.numSpotLightShadowsWithMaps).replace(/NUM_SPOT_LIGHT_SHADOWS/g,t.numSpotLightShadows).replace(/NUM_POINT_LIGHT_SHADOWS/g,t.numPointLightShadows).replace(/NUM_LIGHT_PROBE_GRIDS/g,t.numLightProbeGrids)}function ad(e,t){return e.replace(/NUM_CLIPPING_PLANES/g,t.numClippingPlanes).replace(/UNION_CLIPPING_PLANES/g,t.numClippingPlanes-t.numClipIntersection)}var od=/^[ \t]*#include +<([\w\d./]+)>/gm;function sd(e){return e.replace(od,cd)}function cd(e,t){let n=J[t];if(n===void 0)throw Error(`THREE.WebGLProgram: Can not resolve #include <`+t+`>`);return sd(n)}var ld=/#pragma unroll_loop_start\s+for\s*\(\s*int\s+i\s*=\s*(\d+)\s*;\s*i\s*<\s*(\d+)\s*;\s*i\s*\+\+\s*\)\s*{([\s\S]+?)}\s+#pragma unroll_loop_end/g;function ud(e){return e.replace(ld,dd)}function dd(e,t,n,r){let i=``;for(let e=parseInt(t);e<parseInt(n);e++)i+=r.replace(/\[\s*i\s*\]/g,`[ `+e+` ]`).replace(/UNROLLED_LOOP_INDEX/g,e);return i}function fd(e){let t=`precision ${e.precision} float;
	precision ${e.precision} int;
	precision ${e.precision} sampler2D;
	precision ${e.precision} samplerCube;
	precision ${e.precision} sampler3D;
	precision ${e.precision} sampler2DArray;
	precision ${e.precision} sampler2DShadow;
	precision ${e.precision} samplerCubeShadow;
	precision ${e.precision} sampler2DArrayShadow;
	precision ${e.precision} isampler2D;
	precision ${e.precision} isampler3D;
	precision ${e.precision} isamplerCube;
	precision ${e.precision} isampler2DArray;
	precision ${e.precision} usampler2D;
	precision ${e.precision} usampler3D;
	precision ${e.precision} usamplerCube;
	precision ${e.precision} usampler2DArray;
	`;return e.precision===`highp`?t+=`
#define HIGH_PRECISION`:e.precision===`mediump`?t+=`
#define MEDIUM_PRECISION`:e.precision===`lowp`&&(t+=`
#define LOW_PRECISION`),t}var pd={1:`SHADOWMAP_TYPE_PCF`,3:`SHADOWMAP_TYPE_VSM`},md={302:`ENVMAP_MODE_REFRACTION`},hd={0:`ENVMAP_BLENDING_MULTIPLY`,1:`ENVMAP_BLENDING_MIX`,2:`ENVMAP_BLENDING_ADD`};function gd(e,t,n,r){let i=e.getContext(),a=n.defines,s=n.vertexShader,c=n.fragmentShader,l=function(e){return pd[e.shadowMapType]||`SHADOWMAP_TYPE_BASIC`}(n),u=n.envMapPMREM===!0?`ENVMAP_TYPE_PMREM`:`ENVMAP_TYPE_CUBE`,d=n.envMap===!1?`ENVMAP_MODE_REFLECTION`:md[n.envMapMode]||`ENVMAP_MODE_REFLECTION`,f=n.envMap===!1?`ENVMAP_BLENDING_NONE`:hd[n.combine]||`ENVMAP_BLENDING_NONE`,p=[n.extensionClipCullDistance?`#extension GL_ANGLE_clip_cull_distance : require`:``,n.extensionMultiDraw?`#extension GL_ANGLE_multi_draw : require`:``].filter(rd).join(`
`),m=td(a),h=i.createProgram(),g,_,v=n.glslVersion?`#version `+n.glslVersion+`
`:``;n.isRawShaderMaterial?((g=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(rd).join(`
`)).length>0&&(g+=`
`),(_=[`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m].filter(rd).join(`
`)).length>0&&(_+=`
`)):(g=[fd(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.extensionClipCullDistance?`#define USE_CLIP_DISTANCE`:``,n.batching?`#define USE_BATCHING`:``,n.batchingColor?`#define USE_BATCHING_COLOR`:``,n.instancing?`#define USE_INSTANCING`:``,n.instancingColor?`#define USE_INSTANCING_COLOR`:``,n.instancingMorph?`#define USE_INSTANCING_MORPH`:``,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.map?`#define USE_MAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+d:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.displacementMap?`#define USE_DISPLACEMENTMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.mapUv?`#define MAP_UV `+n.mapUv:``,n.alphaMapUv?`#define ALPHAMAP_UV `+n.alphaMapUv:``,n.lightMapUv?`#define LIGHTMAP_UV `+n.lightMapUv:``,n.aoMapUv?`#define AOMAP_UV `+n.aoMapUv:``,n.emissiveMapUv?`#define EMISSIVEMAP_UV `+n.emissiveMapUv:``,n.bumpMapUv?`#define BUMPMAP_UV `+n.bumpMapUv:``,n.normalMapUv?`#define NORMALMAP_UV `+n.normalMapUv:``,n.displacementMapUv?`#define DISPLACEMENTMAP_UV `+n.displacementMapUv:``,n.metalnessMapUv?`#define METALNESSMAP_UV `+n.metalnessMapUv:``,n.roughnessMapUv?`#define ROUGHNESSMAP_UV `+n.roughnessMapUv:``,n.anisotropyMapUv?`#define ANISOTROPYMAP_UV `+n.anisotropyMapUv:``,n.clearcoatMapUv?`#define CLEARCOATMAP_UV `+n.clearcoatMapUv:``,n.clearcoatNormalMapUv?`#define CLEARCOAT_NORMALMAP_UV `+n.clearcoatNormalMapUv:``,n.clearcoatRoughnessMapUv?`#define CLEARCOAT_ROUGHNESSMAP_UV `+n.clearcoatRoughnessMapUv:``,n.diffuseRoughnessMapUv?`#define DIFFUSE_ROUGHNESSMAP_UV `+n.diffuseRoughnessMapUv:``,n.iridescenceMapUv?`#define IRIDESCENCEMAP_UV `+n.iridescenceMapUv:``,n.iridescenceThicknessMapUv?`#define IRIDESCENCE_THICKNESSMAP_UV `+n.iridescenceThicknessMapUv:``,n.sheenColorMapUv?`#define SHEEN_COLORMAP_UV `+n.sheenColorMapUv:``,n.sheenRoughnessMapUv?`#define SHEEN_ROUGHNESSMAP_UV `+n.sheenRoughnessMapUv:``,n.specularMapUv?`#define SPECULARMAP_UV `+n.specularMapUv:``,n.specularColorMapUv?`#define SPECULAR_COLORMAP_UV `+n.specularColorMapUv:``,n.specularIntensityMapUv?`#define SPECULAR_INTENSITYMAP_UV `+n.specularIntensityMapUv:``,n.transmissionMapUv?`#define TRANSMISSIONMAP_UV `+n.transmissionMapUv:``,n.thicknessMapUv?`#define THICKNESSMAP_UV `+n.thicknessMapUv:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexNormals?`#define HAS_NORMAL`:``,n.vertexColors?`#define USE_COLOR`:``,n.vertexAlphas?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.flatShading?`#define FLAT_SHADED`:``,n.skinning?`#define USE_SKINNING`:``,n.morphTargets?`#define USE_MORPHTARGETS`:``,n.morphNormals&&n.flatShading===!1?`#define USE_MORPHNORMALS`:``,n.morphColors?`#define USE_MORPHCOLORS`:``,n.morphTargetsCount>0?`#define MORPHTARGETS_TEXTURE_STRIDE `+n.morphTextureStride:``,n.morphTargetsCount>0?`#define MORPHTARGETS_COUNT `+n.morphTargetsCount:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.sizeAttenuation?`#define USE_SIZEATTENUATION`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 modelMatrix;`,`uniform mat4 modelViewMatrix;`,`uniform mat4 projectionMatrix;`,`uniform mat4 viewMatrix;`,`uniform mat3 normalMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,`#ifdef USE_INSTANCING`,`	attribute mat4 instanceMatrix;`,`#endif`,`#ifdef USE_INSTANCING_COLOR`,`	attribute vec3 instanceColor;`,`#endif`,`#ifdef USE_INSTANCING_MORPH`,`	uniform sampler2D morphTexture;`,`#endif`,`attribute vec3 position;`,`attribute vec3 normal;`,`attribute vec2 uv;`,`#ifdef USE_UV1`,`	attribute vec2 uv1;`,`#endif`,`#ifdef USE_UV2`,`	attribute vec2 uv2;`,`#endif`,`#ifdef USE_UV3`,`	attribute vec2 uv3;`,`#endif`,`#ifdef USE_TANGENT`,`	attribute vec4 tangent;`,`#endif`,`#if defined( USE_COLOR_ALPHA )`,`	attribute vec4 color;`,`#elif defined( USE_COLOR )`,`	attribute vec3 color;`,`#endif`,`#ifdef USE_SKINNING`,`	attribute vec4 skinIndex;`,`	attribute vec4 skinWeight;`,`#endif`,`
`].filter(rd).join(`
`),_=[fd(n),`#define SHADER_TYPE `+n.shaderType,`#define SHADER_NAME `+n.shaderName,m,n.useFog&&n.fog?`#define USE_FOG`:``,n.useFog&&n.fogExp2?`#define FOG_EXP2`:``,n.alphaToCoverage?`#define ALPHA_TO_COVERAGE`:``,n.map?`#define USE_MAP`:``,n.matcap?`#define USE_MATCAP`:``,n.envMap?`#define USE_ENVMAP`:``,n.envMap?`#define `+u:``,n.envMap?`#define `+d:``,n.envMap?`#define `+f:``,n.envMapPMREM?`#define ENVMAP_MAX_LOD `+n.envMapMaxLod+`.0`:``,n.envMapPMREM?`#define ENVMAP_SIZE `+n.envMapSize+`.0`:``,n.lightMap?`#define USE_LIGHTMAP`:``,n.aoMap?`#define USE_AOMAP`:``,n.bumpMap?`#define USE_BUMPMAP`:``,n.normalMap?`#define USE_NORMALMAP`:``,n.normalMapObjectSpace?`#define USE_NORMALMAP_OBJECTSPACE`:``,n.normalMapTangentSpace?`#define USE_NORMALMAP_TANGENTSPACE`:``,n.packedNormalMap?`#define USE_PACKED_NORMALMAP`:``,n.emissiveMap?`#define USE_EMISSIVEMAP`:``,n.anisotropy?`#define USE_ANISOTROPY`:``,n.anisotropyMap?`#define USE_ANISOTROPYMAP`:``,n.clearcoat?`#define USE_CLEARCOAT`:``,n.clearcoatMap?`#define USE_CLEARCOATMAP`:``,n.clearcoatRoughnessMap?`#define USE_CLEARCOAT_ROUGHNESSMAP`:``,n.clearcoatNormalMap?`#define USE_CLEARCOAT_NORMALMAP`:``,n.diffuseRoughness?`#define USE_DIFFUSE_ROUGHNESS`:``,n.diffuseRoughnessMap?`#define USE_DIFFUSE_ROUGHNESSMAP`:``,n.dispersion?`#define USE_DISPERSION`:``,n.retroreflection?`#define USE_RETROREFLECTION`:``,n.iridescence?`#define USE_IRIDESCENCE`:``,n.iridescenceMap?`#define USE_IRIDESCENCEMAP`:``,n.iridescenceThicknessMap?`#define USE_IRIDESCENCE_THICKNESSMAP`:``,n.specularMap?`#define USE_SPECULARMAP`:``,n.specularColorMap?`#define USE_SPECULAR_COLORMAP`:``,n.specularIntensityMap?`#define USE_SPECULAR_INTENSITYMAP`:``,n.roughnessMap?`#define USE_ROUGHNESSMAP`:``,n.metalnessMap?`#define USE_METALNESSMAP`:``,n.alphaMap?`#define USE_ALPHAMAP`:``,n.alphaTest?`#define USE_ALPHATEST`:``,n.alphaHash?`#define USE_ALPHAHASH`:``,n.sheen?`#define USE_SHEEN`:``,n.sheenColorMap?`#define USE_SHEEN_COLORMAP`:``,n.sheenRoughnessMap?`#define USE_SHEEN_ROUGHNESSMAP`:``,n.transmission?`#define USE_TRANSMISSION`:``,n.transmissionMap?`#define USE_TRANSMISSIONMAP`:``,n.thicknessMap?`#define USE_THICKNESSMAP`:``,n.vertexTangents&&n.flatShading===!1?`#define USE_TANGENT`:``,n.vertexColors||n.instancingColor?`#define USE_COLOR`:``,n.vertexAlphas||n.batchingColor?`#define USE_COLOR_ALPHA`:``,n.vertexUv1s?`#define USE_UV1`:``,n.vertexUv2s?`#define USE_UV2`:``,n.vertexUv3s?`#define USE_UV3`:``,n.pointsUvs?`#define USE_POINTS_UV`:``,n.gradientMap?`#define USE_GRADIENTMAP`:``,n.flatShading?`#define FLAT_SHADED`:``,n.doubleSided?`#define DOUBLE_SIDED`:``,n.flipSided?`#define FLIP_SIDED`:``,n.shadowMapEnabled?`#define USE_SHADOWMAP`:``,n.shadowMapEnabled?`#define `+l:``,n.premultipliedAlpha?`#define PREMULTIPLIED_ALPHA`:``,n.decodeVideoTexture?`#define DECODE_VIDEO_TEXTURE`:``,n.decodeVideoTextureEmissive?`#define DECODE_VIDEO_TEXTURE_EMISSIVE`:``,n.logarithmicDepthBuffer?`#define USE_LOGARITHMIC_DEPTH_BUFFER`:``,n.reversedDepthBuffer?`#define USE_REVERSED_DEPTH_BUFFER`:``,`uniform mat4 viewMatrix;`,`uniform vec3 cameraPosition;`,`uniform bool isOrthographic;`,n.toneMapping===0?``:`#define TONE_MAPPING`,n.toneMapping===0?``:J.tonemapping_pars_fragment,n.toneMapping===0?``:function(e,t){let n=_u[t];return n===void 0?(N(`WebGLProgram: Unsupported toneMapping:`,t),`vec3 toneMapping( vec3 color ) { return LinearToneMapping( color ); }`):`vec3 toneMapping( vec3 color ) { return `+n+`ToneMapping( color ); }`}(`toneMapping`,n.toneMapping),n.dithering?`#define DITHERING`:``,n.opaque?`#define OPAQUE`:``,J.colorspace_pars_fragment,function(e,t){let n=hu(t);return[`vec4 ${e}( vec4 value ) {`,`	return ${n[1]}( vec4( ${n[0]} * value.rgb, value.a ) );`,`}`].join(`
`)}(`linearToOutputTexel`,n.outputColorSpace),(o.getLuminanceCoefficients(ed),[`float luminance( const in vec3 rgb ) {`,`	const vec3 weights = vec3( ${ed.x.toFixed(4)}, ${ed.y.toFixed(4)}, ${ed.z.toFixed(4)} );`,`	return dot( weights, rgb );`,`}`].join(`
`)),n.useDepthPacking?`#define DEPTH_PACKING `+n.depthPacking:``,`
`].filter(rd).join(`
`)),s=sd(s),s=id(s,n),s=ad(s,n),c=sd(c),c=id(c,n),c=ad(c,n),s=ud(s),c=ud(c),n.isRawShaderMaterial!==!0&&(v=`#version 300 es
`,g=[p,`#define attribute in`,`#define varying out`,`#define texture2D texture`].join(`
`)+`
`+g,_=[`#define varying in`,n.glslVersion===`300 es`?``:`layout(location = 0) out highp vec4 pc_fragColor;`,n.glslVersion===`300 es`?``:`#define gl_FragColor pc_fragColor`,`#define gl_FragDepthEXT gl_FragDepth`,`#define texture2D texture`,`#define textureCube texture`,`#define texture2DProj textureProj`,`#define texture2DLodEXT textureLod`,`#define texture2DProjLodEXT textureProjLod`,`#define textureCubeLodEXT textureLod`,`#define texture2DGradEXT textureGrad`,`#define texture2DProjGradEXT textureProjGrad`,`#define textureCubeGradEXT textureGrad`].join(`
`)+`
`+_);let y=v+g+s,b=v+_+c,x=uu(i,i.VERTEX_SHADER,y),S=uu(i,i.FRAGMENT_SHADER,b);i.attachShader(h,x),i.attachShader(h,S),n.index0AttributeName===void 0?n.hasPositionAttribute===!0&&i.bindAttribLocation(h,0,`position`):i.bindAttribLocation(h,0,n.index0AttributeName),i.linkProgram(h);function C(t){if(e.debug.checkShaderErrors){let n=i.getProgramInfoLog(h)||``,r=i.getShaderInfoLog(x)||``,a=i.getShaderInfoLog(S)||``,o=n.trim(),s=r.trim(),c=a.trim(),l=!0,u=!0;if(i.getProgramParameter(h,i.LINK_STATUS)===!1){if(l=!1,typeof e.debug.onShaderError==`function`)e.debug.onShaderError(i,h,x,S);else{let e=gu(i,x,`vertex`),n=gu(i,S,`fragment`);I(`WebGLProgram: Shader Error `+i.getError()+` - VALIDATE_STATUS `+i.getProgramParameter(h,i.VALIDATE_STATUS)+`

Material Name: `+t.name+`
Material Type: `+t.type+`

Program Info Log: `+o+`
`+e+`
`+n)}}else o===``?(s===``||c===``)&&(u=!1):N(`WebGLProgram: Program Info Log:`,o);u&&(t.diagnostics={runnable:l,programLog:o,vertexShader:{log:s,prefix:g},fragmentShader:{log:c,prefix:_}})}i.deleteShader(x),i.deleteShader(S),w=new lu(i,h),T=nd(i,h)}let w;this.getUniforms=function(){return w===void 0&&C(this),w};let T;this.getAttributes=function(){return T===void 0&&C(this),T};let E=n.rendererExtensionParallelShaderCompile===!1;return this.isReady=function(){return E===!1&&(E=i.getProgramParameter(h,du)),E},this.destroy=function(){r.releaseStatesOfProgram(this),i.deleteProgram(h),this.program=void 0},this.type=n.shaderType,this.name=n.shaderName,this.id=fu++,this.cacheKey=t,this.usedTimes=1,this.program=h,this.vertexShader=x,this.fragmentShader=S,this}var _d=0,ef=class{constructor(){this.shaderCache=new Map,this.materialCache=new Map}update(e,t,n){let r=this._getShaderCacheForMaterial(e);return r.has(t)===!1&&(r.add(t),t.usedTimes++),r.has(n)===!1&&(r.add(n),n.usedTimes++),this}remove(e){let t=this.materialCache.get(e);for(let e of t)e.usedTimes--,e.usedTimes===0&&this.shaderCache.delete(e.code);return this.materialCache.delete(e),this}getVertexShaderStage(e){return this._getShaderStage(e.vertexShader)}getFragmentShaderStage(e){return this._getShaderStage(e.fragmentShader)}dispose(){this.shaderCache.clear(),this.materialCache.clear()}_getShaderCacheForMaterial(e){let t=this.materialCache,n=t.get(e);return n===void 0&&(n=new Set,t.set(e,n)),n}_getShaderStage(e){let t=this.shaderCache,n=t.get(e);return n===void 0&&(n=new tf(e),t.set(e,n)),n}},tf=class{constructor(e){this.id=_d++,this.code=e,this.usedTimes=0}};function nf(e,t,n,r,i,a){let s=new fr,c=new ef,l=new Set,u=[],d=new Map,f=r.logarithmicDepthBuffer,p={MeshDepthMaterial:`depth`,MeshDistanceMaterial:`distance`,MeshNormalMaterial:`normal`,MeshBasicMaterial:`basic`,MeshLambertMaterial:`lambert`,MeshPhongMaterial:`phong`,MeshToonMaterial:`toon`,MeshStandardMaterial:`physical`,MeshPhysicalMaterial:`physical`,MeshMatcapMaterial:`matcap`,LineBasicMaterial:`basic`,LineDashedMaterial:`dashed`,PointsMaterial:`points`,ShadowMaterial:`shadow`,SpriteMaterial:`sprite`};function m(e){return l.add(e),e===0?`uv`:`uv${e}`}function h(e,t){e.push(t.precision),e.push(t.outputColorSpace),e.push(t.envMapMode),e.push(t.envMapPMREM),e.push(t.envMapMaxLod),e.push(t.envMapSize),e.push(t.mapUv),e.push(t.alphaMapUv),e.push(t.lightMapUv),e.push(t.aoMapUv),e.push(t.bumpMapUv),e.push(t.normalMapUv),e.push(t.displacementMapUv),e.push(t.emissiveMapUv),e.push(t.metalnessMapUv),e.push(t.roughnessMapUv),e.push(t.anisotropyMapUv),e.push(t.clearcoatMapUv),e.push(t.clearcoatNormalMapUv),e.push(t.clearcoatRoughnessMapUv),e.push(t.diffuseRoughnessMapUv),e.push(t.iridescenceMapUv),e.push(t.iridescenceThicknessMapUv),e.push(t.sheenColorMapUv),e.push(t.sheenRoughnessMapUv),e.push(t.specularMapUv),e.push(t.specularColorMapUv),e.push(t.specularIntensityMapUv),e.push(t.transmissionMapUv),e.push(t.thicknessMapUv),e.push(t.combine),e.push(t.fogExp2),e.push(t.sizeAttenuation),e.push(t.morphTargetsCount),e.push(t.numSunLights),e.push(t.numDirLights),e.push(t.numPointLights),e.push(t.numSpotLights),e.push(t.numSpotLightMaps),e.push(t.numHemiLights),e.push(t.numRectAreaLights),e.push(t.numSunLightShadows),e.push(t.numDirLightShadows),e.push(t.numPointLightShadows),e.push(t.numSpotLightShadows),e.push(t.numSpotLightShadowsWithMaps),e.push(t.numLightProbeGrids),e.push(t.shadowMapType),e.push(t.toneMapping),e.push(t.numClippingPlanes),e.push(t.numClipIntersection),e.push(t.depthPacking)}function g(e,t){s.disableAll(),t.instancing&&s.enable(0),t.instancingColor&&s.enable(1),t.instancingMorph&&s.enable(2),t.matcap&&s.enable(3),t.envMap&&s.enable(4),t.normalMapObjectSpace&&s.enable(5),t.normalMapTangentSpace&&s.enable(6),t.clearcoat&&s.enable(7),t.iridescence&&s.enable(8),t.alphaTest&&s.enable(9),t.vertexColors&&s.enable(10),t.vertexAlphas&&s.enable(11),t.vertexUv1s&&s.enable(12),t.vertexUv2s&&s.enable(13),t.vertexUv3s&&s.enable(14),t.vertexTangents&&s.enable(15),t.anisotropy&&s.enable(16),t.alphaHash&&s.enable(17),t.batching&&s.enable(18),t.dispersion&&s.enable(19),t.retroreflection&&s.enable(24),t.diffuseRoughness&&s.enable(25),t.batchingColor&&s.enable(20),t.gradientMap&&s.enable(21),t.packedNormalMap&&s.enable(22),t.vertexNormals&&s.enable(23),e.push(s.mask),s.disableAll(),t.fog&&s.enable(0),t.useFog&&s.enable(1),t.flatShading&&s.enable(2),t.logarithmicDepthBuffer&&s.enable(3),t.reversedDepthBuffer&&s.enable(4),t.skinning&&s.enable(5),t.morphTargets&&s.enable(6),t.morphNormals&&s.enable(7),t.morphColors&&s.enable(8),t.premultipliedAlpha&&s.enable(9),t.shadowMapEnabled&&s.enable(10),t.doubleSided&&s.enable(11),t.flipSided&&s.enable(12),t.useDepthPacking&&s.enable(13),t.dithering&&s.enable(14),t.transmission&&s.enable(15),t.sheen&&s.enable(16),t.opaque&&s.enable(17),t.pointsUvs&&s.enable(18),t.decodeVideoTexture&&s.enable(19),t.decodeVideoTextureEmissive&&s.enable(20),t.alphaToCoverage&&s.enable(21),t.numLightProbeGrids>0&&s.enable(22),t.hasPositionAttribute&&s.enable(23),e.push(s.mask)}return{getParameters:function(i,s,u,d,h,g){var _;let v=d.fog,y=h.geometry,b=i.isMeshStandardMaterial||i.isMeshLambertMaterial||i.isMeshPhongMaterial?d.environment:null,x=i.isMeshStandardMaterial||i.isMeshLambertMaterial&&!i.envMap||i.isMeshPhongMaterial&&!i.envMap,S=t.get(i.envMap||b,x),C=p[i.type],w=r.precision;i.precision!==null&&(w=r.getMaxPrecision(i.precision))!==i.precision&&N(`WebGLProgram.getParameters:`,i.precision,`not supported, using`,w,`instead.`);let T=y.morphAttributes.position||y.morphAttributes.normal||y.morphAttributes.color,E=T===void 0?0:T.length,D=0,O,k,A,j;if(y.morphAttributes.position!==void 0&&(D=1),y.morphAttributes.normal!==void 0&&(D=2),y.morphAttributes.color!==void 0&&(D=3),C){let e=oa[C];O=e.vertexShader,k=e.fragmentShader}else{O=i.vertexShader,k=i.fragmentShader;let e=c.getVertexShaderStage(i),t=c.getFragmentShaderStage(i);c.update(i,e,t),A=e.id,j=t.id}let M=e.getRenderTarget(),P=e.state.buffers.depth.getReversed(),ee=h.isInstancedMesh===!0,te=h.isBatchedMesh===!0,ne=!!i.map,re=!!i.matcap,F=!!S,ie=F&&S.isPMREMTexture===!0,ae=!!i.aoMap,oe=!!i.lightMap,se=!!i.bumpMap&&i.wireframe===!1,ce=!!i.normalMap,le=!!i.displacementMap,I=!!i.emissiveMap,L=!!i.metalnessMap,ue=!!i.roughnessMap,de=i.anisotropy>0,fe=i.clearcoat>0,pe=i.diffuseRoughness>0,me=i.dispersion>0,he=i.retroreflectivity>0,ge=i.iridescence>0,_e=i.sheen>0,et=i.transmission>0,tt=de&&!!i.anisotropyMap,nt=fe&&!!i.clearcoatMap,rt=fe&&!!i.clearcoatNormalMap,R=fe&&!!i.clearcoatRoughnessMap,it=pe&&!!i.diffuseRoughnessMap,at=ge&&!!i.iridescenceMap,ot=ge&&!!i.iridescenceThicknessMap,st=_e&&!!i.sheenColorMap,ct=_e&&!!i.sheenRoughnessMap,lt=!!i.specularMap,ut=!!i.specularColorMap,dt=!!i.specularIntensityMap,ft=et&&!!i.transmissionMap,pt=et&&!!i.thicknessMap,mt=!!i.gradientMap,z=!!i.alphaMap,ht=i.alphaTest>0,gt=!!i.alphaHash,_t=!!i.extensions,B=0;i.toneMapped&&(M===null||M.isXRRenderTarget===!0)&&(B=e.toneMapping);let en=ie?S.isCompressedCubeTexture?S.image[0].mipmaps:S.mipmaps:null,tn={shaderID:C,shaderType:i.type,shaderName:i.name,vertexShader:O,fragmentShader:k,defines:i.defines,customVertexShaderID:A,customFragmentShaderID:j,isRawShaderMaterial:i.isRawShaderMaterial===!0,glslVersion:i.glslVersion,precision:w,batching:te,batchingColor:te&&h._colorsTexture!==null,instancing:ee,instancingColor:ee&&h.instanceColor!==null,instancingMorph:ee&&h.morphTexture!==null,outputColorSpace:M===null?e.outputColorSpace:M.isXRRenderTarget===!0?M.texture.colorSpace:o.workingColorSpace,alphaToCoverage:!!i.alphaToCoverage,map:ne,matcap:re,envMap:F,envMapMode:F&&S.mapping,envMapPMREM:ie,envMapMaxLod:ie?en.length-1:null,envMapSize:ie?en[0].width:null,aoMap:ae,lightMap:oe,bumpMap:se,normalMap:ce,displacementMap:le,emissiveMap:I,normalMapObjectSpace:ce&&i.normalMapType===1,normalMapTangentSpace:ce&&i.normalMapType===0,packedNormalMap:ce&&i.normalMapType===0&&((_=i.normalMap.format)===1030||_===37490||_===36285),metalnessMap:L,roughnessMap:ue,anisotropy:de,anisotropyMap:tt,clearcoat:fe,clearcoatMap:nt,clearcoatNormalMap:rt,clearcoatRoughnessMap:R,diffuseRoughness:pe,diffuseRoughnessMap:it,dispersion:me,retroreflection:he,iridescence:ge,iridescenceMap:at,iridescenceThicknessMap:ot,sheen:_e,sheenColorMap:st,sheenRoughnessMap:ct,specularMap:lt,specularColorMap:ut,specularIntensityMap:dt,transmission:et,transmissionMap:ft,thicknessMap:pt,gradientMap:mt,opaque:i.transparent===!1&&i.blending===1&&i.alphaToCoverage===!1,alphaMap:z,alphaTest:ht,alphaHash:gt,combine:i.combine,mapUv:ne&&m(i.map.channel),aoMapUv:ae&&m(i.aoMap.channel),lightMapUv:oe&&m(i.lightMap.channel),bumpMapUv:se&&m(i.bumpMap.channel),normalMapUv:ce&&m(i.normalMap.channel),displacementMapUv:le&&m(i.displacementMap.channel),emissiveMapUv:I&&m(i.emissiveMap.channel),metalnessMapUv:L&&m(i.metalnessMap.channel),roughnessMapUv:ue&&m(i.roughnessMap.channel),anisotropyMapUv:tt&&m(i.anisotropyMap.channel),clearcoatMapUv:nt&&m(i.clearcoatMap.channel),clearcoatNormalMapUv:rt&&m(i.clearcoatNormalMap.channel),clearcoatRoughnessMapUv:R&&m(i.clearcoatRoughnessMap.channel),diffuseRoughnessMapUv:it&&m(i.diffuseRoughnessMap.channel),iridescenceMapUv:at&&m(i.iridescenceMap.channel),iridescenceThicknessMapUv:ot&&m(i.iridescenceThicknessMap.channel),sheenColorMapUv:st&&m(i.sheenColorMap.channel),sheenRoughnessMapUv:ct&&m(i.sheenRoughnessMap.channel),specularMapUv:lt&&m(i.specularMap.channel),specularColorMapUv:ut&&m(i.specularColorMap.channel),specularIntensityMapUv:dt&&m(i.specularIntensityMap.channel),transmissionMapUv:ft&&m(i.transmissionMap.channel),thicknessMapUv:pt&&m(i.thicknessMap.channel),alphaMapUv:z&&m(i.alphaMap.channel),vertexTangents:!!y.attributes.tangent&&(ce||de),vertexNormals:!!y.attributes.normal,vertexColors:i.vertexColors,vertexAlphas:i.vertexColors===!0&&!!y.attributes.color&&y.attributes.color.itemSize===4,pointsUvs:h.isPoints===!0&&!!y.attributes.uv&&(ne||z),fog:!!v,useFog:i.fog===!0,fogExp2:!!v&&v.isFogExp2,flatShading:i.wireframe===!1&&(i.flatShading===!0||y.attributes.normal===void 0&&ce===!1&&(i.isMeshLambertMaterial||i.isMeshPhongMaterial||i.isMeshStandardMaterial||i.isMeshPhysicalMaterial)),sizeAttenuation:i.sizeAttenuation===!0,logarithmicDepthBuffer:f,reversedDepthBuffer:P,skinning:h.isSkinnedMesh===!0,hasPositionAttribute:y.attributes.position!==void 0,morphTargets:y.morphAttributes.position!==void 0,morphNormals:y.morphAttributes.normal!==void 0,morphColors:y.morphAttributes.color!==void 0,morphTargetsCount:E,morphTextureStride:D,numSunLights:s.sun.length,numDirLights:s.directional.length,numPointLights:s.point.length,numSpotLights:s.spot.length,numSpotLightMaps:s.spotLightMap.length,numRectAreaLights:s.rectArea.length,numHemiLights:s.hemi.length,numSunLightShadows:s.sunShadowMap.length,numDirLightShadows:s.directionalShadowMap.length,numPointLightShadows:s.pointShadowMap.length,numSpotLightShadows:s.spotShadowMap.length,numSpotLightShadowsWithMaps:s.numSpotLightShadowsWithMaps,numLightProbeGrids:g.filter(e=>e.texture!==null).length,numClippingPlanes:a.numPlanes,numClipIntersection:a.numIntersection,dithering:i.dithering,shadowMapEnabled:e.shadowMap.enabled&&u.length>0,shadowMapType:e.shadowMap.type,toneMapping:B,decodeVideoTexture:ne&&i.map.isVideoTexture===!0&&o.getTransfer(i.map.colorSpace)===`srgb`,decodeVideoTextureEmissive:I&&i.emissiveMap.isVideoTexture===!0&&o.getTransfer(i.emissiveMap.colorSpace)===`srgb`,premultipliedAlpha:i.premultipliedAlpha,doubleSided:i.side===2,flipSided:i.side===1,useDepthPacking:i.depthPacking>=0,depthPacking:i.depthPacking||0,index0AttributeName:i.index0AttributeName,extensionClipCullDistance:_t&&i.extensions.clipCullDistance===!0&&n.has(`WEBGL_clip_cull_distance`),extensionMultiDraw:(_t&&i.extensions.multiDraw===!0||te)&&n.has(`WEBGL_multi_draw`),rendererExtensionParallelShaderCompile:n.has(`KHR_parallel_shader_compile`),customProgramCacheKey:i.customProgramCacheKey()};return tn.vertexUv1s=l.has(1),tn.vertexUv2s=l.has(2),tn.vertexUv3s=l.has(3),l.clear(),tn},getProgramCacheKey:function(e){let t=[];if(e.shaderID?t.push(e.shaderID):(t.push(e.customVertexShaderID),t.push(e.customFragmentShaderID)),e.defines!==void 0)for(let n in e.defines)t.push(n),t.push(e.defines[n]);return e.isRawShaderMaterial===!1&&(h(t,e),g(t,e)),t.push(e.customProgramCacheKey),t.join()},getUniforms:function(e){let t=p[e.type],n;if(t){let e=oa[t];n=nr.clone(e.uniforms)}else n=e.uniforms;return n},acquireProgram:function(t,n){let r=d.get(n);return r===void 0?(r=new gd(e,n,t,i),u.push(r),d.set(n,r)):++r.usedTimes,r},releaseProgram:function(e){if(--e.usedTimes===0){let t=u.indexOf(e);u[t]=u[u.length-1],u.pop(),d.delete(e.cacheKey),e.destroy()}},releaseShaderCache:function(e){c.remove(e)},programs:u,dispose:function(){c.dispose()}}}function rf(){let e=new WeakMap;return{has:function(t){return e.has(t)},get:function(t){let n=e.get(t);return n===void 0&&(n={},e.set(t,n)),n},remove:function(t){e.delete(t)},update:function(t,n,r){e.get(t)[n]=r},dispose:function(){e=new WeakMap}}}function af(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.material.id===t.material.id?e.materialVariant===t.materialVariant?e.z===t.z?e.id-t.id:e.z-t.z:e.materialVariant-t.materialVariant:e.material.id-t.material.id:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function of(e,t){return e.groupOrder===t.groupOrder?e.renderOrder===t.renderOrder?e.z===t.z?e.id-t.id:t.z-e.z:e.renderOrder-t.renderOrder:e.groupOrder-t.groupOrder}function sf(){let e=[],t=0,n=[],r=[],i=[];function a(e){let t=0;return e.isInstancedMesh&&(t+=2),e.isSkinnedMesh&&(t+=1),t}function o(n,r,i,o,s,c){let l=e[t];return l===void 0?(l={id:n.id,object:n,geometry:r,material:i,materialVariant:a(n),groupOrder:o,renderOrder:n.renderOrder,z:s,group:c},e[t]=l):(l.id=n.id,l.object=n,l.geometry=r,l.material=i,l.materialVariant=a(n),l.groupOrder=o,l.renderOrder=n.renderOrder,l.z=s,l.group=c),t++,l}return{opaque:n,transmissive:r,transparent:i,init:function(){t=0,n.length=0,r.length=0,i.length=0},push:function(e,t,a,s,c,l,u){u.reversedDepth===!0&&(c=-c);let d=o(e,t,a,s,c,l);a.transmission>0?r.push(d):a.transparent===!0?i.push(d):n.push(d)},unshift:function(e,t,a,s,c,l){let u=o(e,t,a,s,c,l);a.transmission>0?r.unshift(u):a.transparent===!0?i.unshift(u):n.unshift(u)},finish:function(){for(let n=t,r=e.length;n<r;n++){let t=e[n];if(t.id===null)break;t.id=null,t.object=null,t.geometry=null,t.material=null,t.group=null}},sort:function(e,t){n.length>1&&n.sort(e||af),r.length>1&&r.sort(t||of),i.length>1&&i.sort(t||of)}}}function cf(){let e=new WeakMap;return{get:function(t,n){let r=e.get(t),i;return r===void 0?(i=new sf,e.set(t,[i])):n>=r.length?(i=new sf,r.push(i)):i=r[n],i},dispose:function(){e=new WeakMap}}}function lf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:n={direction:new R,color:new G};break;case`SpotLight`:n={position:new R,direction:new R,color:new G,distance:0,coneCos:0,penumbraCos:0,decay:0};break;case`PointLight`:n={position:new R,color:new G,distance:0,decay:0};break;case`HemisphereLight`:n={direction:new R,skyColor:new G,groundColor:new G};break;case`RectAreaLight`:n={color:new G,position:new R,halfWidth:new R,halfHeight:new R}}return e[t.id]=n,n}}}function uf(){let e={};return{get:function(t){if(e[t.id]!==void 0)return e[t.id];let n;switch(t.type){case`SunLight`:case`DirectionalLight`:case`SpotLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B};break;case`PointLight`:n={shadowIntensity:1,shadowBias:0,shadowNormalBias:0,shadowRadius:1,shadowMapSize:new B,shadowCameraNear:1,shadowCameraFar:1e3}}return e[t.id]=n,n}}}var df=0;function ff(e,t){return(t.castShadow?2:0)-(e.castShadow?2:0)+ +!!t.map-!!e.map}function pf(e){let t=new lf,n=uf(),r={version:0,hash:{sunLength:-1,directionalLength:-1,pointLength:-1,spotLength:-1,rectAreaLength:-1,hemiLength:-1,numSunShadows:-1,numDirectionalShadows:-1,numPointShadows:-1,numSpotShadows:-1,numSpotMaps:-1},ambient:[0,0,0],sun:[],sunShadow:[],sunShadowMap:[],sunShadowMatrix:[],sunShadowCascade:[],directional:[],directionalShadow:[],directionalShadowMap:[],directionalShadowMatrix:[],spot:[],spotLightMap:[],spotShadow:[],spotShadowMap:[],spotLightMatrix:[],rectArea:[],rectAreaLTC1:null,rectAreaLTC2:null,point:[],pointShadow:[],pointShadowMap:[],pointShadowMatrix:[],hemi:[],numSpotLightShadowsWithMaps:0},i=new R,a=new h,o=new h;return{setup:function(i){let a=0,o=0,s=0,c=0,l=0,u=0,d=0,f=0,p=0,m=0,h=0,g=0,_=0,v=0,y=0,b=0;i.sort(ff);for(let e=0,x=i.length;e<x;e++){let x=i[e],S=x.color,C=x.intensity,w=x.distance,T=null;if(x.shadow&&x.shadow.map&&(T=x.shadow.map.texture.format===1030?x.shadow.map.texture:x.shadow.map.depthTexture||x.shadow.map.texture),x.isAmbientLight)a+=S.r*C,o+=S.g*C,s+=S.b*C;else if(x.isSunLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize.copy(e.mapSize).multiply(e.getFrameExtents()),r.sunShadow[l]=t,r.sunShadowMap[l]=T;let i=e.getViewportCount();for(let t=0;t<i;t++)r.sunShadowMatrix[u+t]=e.getMatrix(t),r.sunShadowCascade[u+t]=e._cascadeData[t];u+=i,l++}r.sun[c]=e,c++}else if(x.isDirectionalLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,r.directionalShadow[d]=t,r.directionalShadowMap[d]=T,r.directionalShadowMatrix[d]=x.shadow.matrix,g++}r.directional[d]=e,d++}else if(x.isSpotLight){let e=t.get(x);e.position.setFromMatrixPosition(x.matrixWorld),e.color.copy(S).multiplyScalar(C),e.distance=w,e.coneCos=Math.cos(x.angle),e.penumbraCos=Math.cos(x.angle*(1-x.penumbra)),e.decay=x.decay,r.spot[p]=e;let i=x.shadow;if(x.map&&(r.spotLightMap[y]=x.map,y++,i.updateMatrices(x),x.castShadow&&b++),r.spotLightMatrix[p]=i.matrix,x.castShadow){let e=n.get(x);e.shadowIntensity=i.intensity,e.shadowBias=i.bias,e.shadowNormalBias=i.normalBias,e.shadowRadius=i.radius,e.shadowMapSize=i.mapSize,r.spotShadow[p]=e,r.spotShadowMap[p]=T,v++}p++}else if(x.isRectAreaLight){let e=t.get(x);e.color.copy(S).multiplyScalar(C),e.halfWidth.set(x.width*.5,0,0),e.halfHeight.set(0,x.height*.5,0),r.rectArea[m]=e,m++}else if(x.isPointLight){let e=t.get(x);if(e.color.copy(x.color).multiplyScalar(x.intensity),e.distance=x.distance,e.decay=x.decay,x.castShadow){let e=x.shadow,t=n.get(x);t.shadowIntensity=e.intensity,t.shadowBias=e.bias,t.shadowNormalBias=e.normalBias,t.shadowRadius=e.radius,t.shadowMapSize=e.mapSize,t.shadowCameraNear=e.camera.near,t.shadowCameraFar=e.camera.far,r.pointShadow[f]=t,r.pointShadowMap[f]=T,r.pointShadowMatrix[f]=x.shadow.matrix,_++}r.point[f]=e,f++}else if(x.isHemisphereLight){let e=t.get(x);e.skyColor.copy(x.color).multiplyScalar(C),e.groundColor.copy(x.groundColor).multiplyScalar(C),r.hemi[h]=e,h++}}m>0&&(e.has(`OES_texture_float_linear`)===!0?(r.rectAreaLTC1=Y.LTC_FLOAT_1,r.rectAreaLTC2=Y.LTC_FLOAT_2):(r.rectAreaLTC1=Y.LTC_HALF_1,r.rectAreaLTC2=Y.LTC_HALF_2)),r.ambient[0]=a,r.ambient[1]=o,r.ambient[2]=s;let x=r.hash;(x.sunLength!==c||x.directionalLength!==d||x.pointLength!==f||x.spotLength!==p||x.rectAreaLength!==m||x.hemiLength!==h||x.numSunShadows!==l||x.numDirectionalShadows!==g||x.numPointShadows!==_||x.numSpotShadows!==v||x.numSpotMaps!==y)&&(r.sun.length=c,r.directional.length=d,r.spot.length=p,r.rectArea.length=m,r.point.length=f,r.hemi.length=h,r.sunShadow.length=l,r.sunShadowMap.length=l,r.sunShadowMatrix.length=u,r.sunShadowCascade.length=u,r.directionalShadow.length=g,r.directionalShadowMap.length=g,r.directionalShadowMatrix.length=g,r.pointShadow.length=_,r.pointShadowMap.length=_,r.pointShadowMatrix.length=_,r.spotShadow.length=v,r.spotShadowMap.length=v,r.spotLightMatrix.length=v+y-b,r.spotLightMap.length=y,r.numSpotLightShadowsWithMaps=b,x.sunLength=c,x.directionalLength=d,x.pointLength=f,x.spotLength=p,x.rectAreaLength=m,x.hemiLength=h,x.numSunShadows=l,x.numDirectionalShadows=g,x.numPointShadows=_,x.numSpotShadows=v,x.numSpotMaps=y,r.version=df++)},setupView:function(e,t){let n=0,s=0,c=0,l=0,u=0,d=0,f=t.matrixWorldInverse;for(let t=0,p=e.length;t<p;t++){let p=e[t];if(p.isSunLight){let e=r.sun[n];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),n++}else if(p.isDirectionalLight){let e=r.directional[s];e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),s++}else if(p.isSpotLight){let e=r.spot[l];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),e.direction.setFromMatrixPosition(p.matrixWorld),i.setFromMatrixPosition(p.target.matrixWorld),e.direction.sub(i),e.direction.transformDirection(f),l++}else if(p.isRectAreaLight){let e=r.rectArea[u];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),o.identity(),a.copy(p.matrixWorld),a.premultiply(f),o.extractRotation(a),e.halfWidth.set(p.width*.5,0,0),e.halfHeight.set(0,p.height*.5,0),e.halfWidth.applyMatrix4(o),e.halfHeight.applyMatrix4(o),u++}else if(p.isPointLight){let e=r.point[c];e.position.setFromMatrixPosition(p.matrixWorld),e.position.applyMatrix4(f),c++}else if(p.isHemisphereLight){let e=r.hemi[d];e.direction.setFromMatrixPosition(p.matrixWorld),e.direction.transformDirection(f),d++}}},state:r}}function mf(e){let t=new pf(e),n=[],r=[],i=[],a={lightsArray:n,shadowsArray:r,lightProbeGridArray:i,camera:null,lights:t,transmissionRenderTarget:{},textureUnits:0};return{init:function(e){a.camera=e,n.length=0,r.length=0,i.length=0},state:a,setupLights:function(){t.setup(n),i.sort((e,t)=>e.priority-t.priority||e.id-t.id)},setupLightsView:function(e){t.setupView(n,e)},pushLight:function(e){e.isLightProbeGrid?i.push(e):n.push(e)},pushShadow:function(e){r.push(e)}}}function hf(e){let t=new WeakMap;return{get:function(n,r=0){let i=t.get(n),a;return i===void 0?(a=new mf(e),t.set(n,[a])):r>=i.length?(a=new mf(e),i.push(a)):a=i[r],a},dispose:function(){t=new WeakMap}}}var gf=`void main() {
	gl_Position = vec4( position, 1.0 );
}`,_f=`uniform sampler2D shadow_pass;
uniform vec2 resolution;
uniform float radius;
void main() {
	const float samples = float( VSM_SAMPLES );
	float mean = 0.0;
	float squared_mean = 0.0;
	float uvStride = samples <= 1.0 ? 0.0 : 2.0 / ( samples - 1.0 );
	float uvStart = samples <= 1.0 ? 0.0 : - 1.0;
	for ( float i = 0.0; i < samples; i ++ ) {
		float uvOffset = uvStart + i * uvStride;
		#ifdef HORIZONTAL_PASS
			vec2 distribution = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( uvOffset, 0.0 ) * radius ) / resolution, 0.0 ).rg;
			mean += distribution.x;
			squared_mean += distribution.y * distribution.y + distribution.x * distribution.x;
		#else
			float depth = textureLod( shadow_pass, ( gl_FragCoord.xy + vec2( 0.0, uvOffset ) * radius ) / resolution, 0.0 ).r;
			mean += depth;
			squared_mean += depth * depth;
		#endif
	}
	mean = mean / samples;
	squared_mean = squared_mean / samples;
	float std_dev = sqrt( max( 0.0, squared_mean - mean * mean ) );
	gl_FragColor = vec4( mean, std_dev, 0.0, 1.0 );
}`,ep=[new R(1,0,0),new R(-1,0,0),new R(0,1,0),new R(0,-1,0),new R(0,0,1),new R(0,0,-1)],tp=[new R(0,-1,0),new R(0,-1,0),new R(0,0,1),new R(0,0,-1),new R(0,-1,0),new R(0,-1,0)],np=new h,rp=new R,ip=new R;function ap(e,t,n){let r=new ut,i=new B,o=new B,s=new dr,c=new on,l=new a,u={},d=n.maxTextureSize,p={0:1,1:0,2:2},m=new O({defines:{VSM_SAMPLES:8},uniforms:{shadow_pass:{value:null},resolution:{value:new B},radius:{value:4}},vertexShader:gf,fragmentShader:_f}),h=m.clone();h.defines.HORIZONTAL_PASS=1;let g=new P;g.setAttribute(`position`,new j(new Float32Array([-1,-1,.5,3,-1,.5,-1,3,.5]),3));let _=new f(g,m),y=this;this.enabled=!1,this.autoUpdate=!0,this.needsUpdate=!1,this.type=1;let b=this.type;this.render=function(t,n,a){if(y.enabled===!1||y.autoUpdate===!1&&y.needsUpdate===!1||t.length===0)return;this.type===2&&(N(`WebGLShadowMap: PCFSoftShadowMap has been removed. Using PCFShadowMap instead.`),this.type=1);let c=e.getRenderTarget(),l=e.getActiveCubeFace(),u=e.getActiveMipmapLevel(),f=e.state;f.setBlending(0),f.buffers.depth.getReversed()===!0?f.buffers.color.setClear(0,0,0,0):f.buffers.color.setClear(1,1,1,1),f.buffers.depth.setTest(!0),f.setScissorTest(!1);let p=b!==this.type;p&&n.traverse(function(e){e.material&&(Array.isArray(e.material)?e.material.forEach(e=>e.needsUpdate=!0):e.material.needsUpdate=!0)});for(let c=0,l=t.length;c<l;c++){let l=t[c],u=l.shadow;if(u===void 0){N(`WebGLShadowMap:`,l,`has no shadow.`);continue}if(u.autoUpdate===!1&&u.needsUpdate===!1)continue;i.copy(u.mapSize);let m=u.getFrameExtents();i.multiply(m),o.copy(u.mapSize),(i.x>d||i.y>d)&&(i.x>d&&(o.x=Math.floor(d/m.x),i.x=o.x*m.x,u.mapSize.x=o.x),i.y>d&&(o.y=Math.floor(d/m.y),i.y=o.y*m.y,u.mapSize.y=o.y));let h=e.state.buffers.depth.getReversed();if(u.camera._reversedDepth=h,u.map===null||p===!0){if(u.map!==null&&(u.map.depthTexture!==null&&(u.map.depthTexture.dispose(),u.map.depthTexture=null),u.map.dispose()),this.type===3){if(l.isPointLight){N(`WebGLShadowMap: VSM shadow maps are not supported for PointLights. Use PCF or BasicShadowMap instead.`);continue}u.map=new st(i.x,i.y,{format:H,type:gt,minFilter:ti,magFilter:ti,generateMipmaps:!1}),u.map.texture.name=l.name+`.shadowMap`,u.map.depthTexture=new ie(i.x,i.y,pn),u.map.depthTexture.name=l.name+`.shadowMapDepth`,u.map.depthTexture.format=_e,u.map.depthTexture.compareFunction=null,u.map.depthTexture.minFilter=v,u.map.depthTexture.magFilter=v}else l.isPointLight?(u.map=new pi(i.x),u.map.depthTexture=new ue(i.x,ht)):(u.map=new st(i.x,i.y),u.map.depthTexture=new ie(i.x,i.y,ht)),u.map.depthTexture.name=l.name+`.shadowMap`,u.map.depthTexture.format=_e,this.type===1?(u.map.depthTexture.compareFunction=h?518:515,u.map.depthTexture.minFilter=ti,u.map.depthTexture.magFilter=ti):(u.map.depthTexture.compareFunction=null,u.map.depthTexture.minFilter=v,u.map.depthTexture.magFilter=v);u.camera.updateProjectionMatrix()}u.map.isWebGLCubeRenderTarget!==!0&&(u.map.width!==i.x||u.map.height!==i.y)&&u.map.setSize(i.x,i.y);let g=u.map.isWebGLCubeRenderTarget?6:u.getViewportCount();l.isPointLight!==!0&&u.updateMatrices(l,a);let _=u.camera.layers.mask&0xfffffffe?u.camera.layers:a.layers;for(let t=0;t<g;t++){let i=u.getCamera(t);if(l.isPointLight){let e=u.camera,n=u.matrix,r=l.distance||e.far;r!==e.far&&(e.far=r,e.updateProjectionMatrix()),rp.setFromMatrixPosition(l.matrixWorld),e.position.copy(rp),ip.copy(e.position),ip.add(ep[t]),e.up.copy(tp[t]),e.lookAt(ip),e.updateMatrixWorld(),n.makeTranslation(-rp.x,-rp.y,-rp.z),np.multiplyMatrices(e.projectionMatrix,e.matrixWorldInverse),u._frustum.setFromProjectionMatrix(np,e.coordinateSystem,e.reversedDepth)}if(u.map.isWebGLCubeRenderTarget)e.setRenderTarget(u.map,t),e.clear();else{t===0&&(e.setRenderTarget(u.map),e.clear());let n=u.getViewport(t);s.set(o.x*n.x,o.y*n.y,o.x*n.z,o.y*n.w),f.viewport(s)}r=u.getFrustum(t),C(n,a,i,l,_,this.type)}u.isPointLightShadow!==!0&&this.type===3&&x(u,a),u.needsUpdate=!1}b=this.type,y.needsUpdate=!1,e.setRenderTarget(c,l,u)};function x(n,r){let a=t.update(_);m.defines.VSM_SAMPLES!==n.blurSamples&&(m.defines.VSM_SAMPLES=n.blurSamples,h.defines.VSM_SAMPLES=n.blurSamples,m.needsUpdate=!0,h.needsUpdate=!0),n.mapPass===null?n.mapPass=new st(i.x,i.y,{format:H,type:gt}):(n.mapPass.width!==n.map.width||n.mapPass.height!==n.map.height)&&n.mapPass.setSize(n.map.width,n.map.height),m.uniforms.shadow_pass.value=n.map.depthTexture,m.uniforms.resolution.value.set(n.map.width,n.map.height),m.uniforms.radius.value=n.radius,e.setRenderTarget(n.mapPass),e.clear(),e.renderBufferDirect(r,null,a,m,_,null),h.uniforms.shadow_pass.value=n.mapPass.texture,h.uniforms.resolution.value.set(n.map.width,n.map.height),h.uniforms.radius.value=n.radius,e.setRenderTarget(n.map),e.clear(),e.renderBufferDirect(r,null,a,h,_,null)}function S(t,n,r,i){let a=null,o=r.isPointLight===!0?t.customDistanceMaterial:t.customDepthMaterial;if(o!==void 0)a=o;else if(a=r.isPointLight===!0?l:c,e.localClippingEnabled&&n.clipShadows===!0&&Array.isArray(n.clippingPlanes)&&n.clippingPlanes.length!==0||n.displacementMap&&n.displacementScale!==0||n.alphaMap&&n.alphaTest>0||n.map&&n.alphaTest>0||n.alphaToCoverage===!0){let e=a.uuid,t=n.uuid,r=u[e];r===void 0&&(r={},u[e]=r);let i=r[t];i===void 0&&(i=a.clone(),r[t]=i,n.addEventListener(`dispose`,w)),a=i}if(a.visible=n.visible,a.wireframe=n.wireframe,i===3?a.side=n.shadowSide===null?n.side:n.shadowSide:a.side=n.shadowSide===null?p[n.side]:n.shadowSide,a.alphaMap=n.alphaMap,a.alphaTest=n.alphaToCoverage===!0?.5:n.alphaTest,a.map=n.map,a.clipShadows=n.clipShadows,a.clippingPlanes=n.clippingPlanes,a.clipIntersection=n.clipIntersection,a.displacementMap=n.displacementMap,a.displacementScale=n.displacementScale,a.displacementBias=n.displacementBias,a.wireframeLinewidth=n.wireframeLinewidth,a.linewidth=n.linewidth,r.isPointLight===!0&&a.isMeshDistanceMaterial===!0){let t=e.properties.get(a);t.light=r}return a}function C(n,i,a,o,s,c){if(n.visible===!1)return;if(n.layers.test(s)&&(n.isMesh||n.isLine||n.isPoints)&&(n.castShadow||n.receiveShadow&&c===3)&&(!n.frustumCulled||n.intersectsFrustum(r))){n.modelViewMatrix.multiplyMatrices(a.matrixWorldInverse,n.matrixWorld);let r=t.update(n),s=n.material;if(Array.isArray(s)){let t=r.groups;for(let l=0,u=t.length;l<u;l++){let u=t[l],d=s[u.materialIndex];if(d&&d.visible){let t=S(n,d,o,c);n.onBeforeShadow(e,n,i,a,r,t,u),e.renderBufferDirect(a,null,r,t,n,u),n.onAfterShadow(e,n,i,a,r,t,u)}}}else if(s.visible){let t=S(n,s,o,c);n.onBeforeShadow(e,n,i,a,r,t,null),e.renderBufferDirect(a,null,r,t,n,null),n.onAfterShadow(e,n,i,a,r,t,null)}}let l=n.children;for(let e=0,t=l.length;e<t;e++)C(l[e],i,a,o,s,c)}function w(e){e.target.removeEventListener(`dispose`,w);for(let t in u){let n=u[t],r=e.target.uuid;r in n&&(n[r].dispose(),delete n[r])}}}function op(e,t){let n=new function(){let t=!1,n=new dr,r=null,i=new dr(0,0,0,0);return{setMask:function(n){r!==n&&!t&&(e.colorMask(n,n,n,n),r=n)},setLocked:function(e){t=e},setClear:function(t,r,a,o,s){s===!0&&(t*=o,r*=o,a*=o),n.set(t,r,a,o),i.equals(n)===!1&&(e.clearColor(t,r,a,o),i.copy(n))},reset:function(){t=!1,r=null,i.set(-1,0,0,0)}}},r=new function(){let n=!1,r=!1,i=null,a=null,o=null;return{setReversed:function(e){if(r!==e){let n=t.get(`EXT_clip_control`);e?n.clipControlEXT(n.LOWER_LEFT_EXT,n.ZERO_TO_ONE_EXT):n.clipControlEXT(n.LOWER_LEFT_EXT,n.NEGATIVE_ONE_TO_ONE_EXT),r=e;let i=o;o=null,this.setClear(i)}},getReversed:function(){return r},setTest:function(t){t?oe(e.DEPTH_TEST):se(e.DEPTH_TEST)},setMask:function(t){i!==t&&!n&&(e.depthMask(t),i=t)},setFunc:function(t){if(r&&(t=k[t]),a!==t){switch(t){case 0:e.depthFunc(e.NEVER);break;case 1:e.depthFunc(e.ALWAYS);break;case 2:e.depthFunc(e.LESS);break;case 3:e.depthFunc(e.LEQUAL);break;case 4:e.depthFunc(e.EQUAL);break;case 5:e.depthFunc(e.GEQUAL);break;case 6:e.depthFunc(e.GREATER);break;case 7:e.depthFunc(e.NOTEQUAL);break;default:e.depthFunc(e.LEQUAL)}a=t}},setLocked:function(e){n=e},setClear:function(t){o!==t&&(o=t,r&&(t=1-t),e.clearDepth(t))},reset:function(){n=!1,i=null,a=null,o=null,r=!1}}},i=new function(){let t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null;return{setTest:function(n){t||(n?oe(e.STENCIL_TEST):se(e.STENCIL_TEST))},setMask:function(r){n!==r&&!t&&(e.stencilMask(r),n=r)},setFunc:function(t,n,o){(r!==t||i!==n||a!==o)&&(e.stencilFunc(t,n,o),r=t,i=n,a=o)},setOp:function(t,n,r){(o!==t||s!==n||c!==r)&&(e.stencilOp(t,n,r),o=t,s=n,c=r)},setLocked:function(e){t=e},setClear:function(t){l!==t&&(e.clearStencil(t),l=t)},reset:function(){t=!1,n=null,r=null,i=null,a=null,o=null,s=null,c=null,l=null}}},a={},o=new WeakMap,s={},c={},l={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new G(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,A=e.getParameter(e.MAX_COMBINED_TEXTURE_IMAGE_UNITS),j=!1,M=0,N=e.getParameter(e.VERSION);N.indexOf(`WebGL`)===-1?N.indexOf(`OpenGL ES`)!==-1&&(M=parseFloat(/^OpenGL ES (\d)/.exec(N)[1]),j=M>=2):(M=parseFloat(/^WebGL (\d)/.exec(N)[1]),j=M>=1);let P=null,ee={},te=e.getParameter(e.SCISSOR_BOX),ne=e.getParameter(e.VIEWPORT),re=new dr().fromArray(te),F=new dr().fromArray(ne);function ie(t,n,r,i){let a=new Uint8Array(4),o=e.createTexture();e.bindTexture(t,o),e.texParameteri(t,e.TEXTURE_MIN_FILTER,e.NEAREST),e.texParameteri(t,e.TEXTURE_MAG_FILTER,e.NEAREST);for(let o=0;o<r;o++)t===e.TEXTURE_3D||t===e.TEXTURE_2D_ARRAY?e.texImage3D(n,0,e.RGBA,1,1,i,0,e.RGBA,e.UNSIGNED_BYTE,a):e.texImage2D(n+o,0,e.RGBA,1,1,0,e.RGBA,e.UNSIGNED_BYTE,a);return o}let ae={};ae[e.TEXTURE_2D]=ie(e.TEXTURE_2D,e.TEXTURE_2D,1),ae[e.TEXTURE_CUBE_MAP]=ie(e.TEXTURE_CUBE_MAP,e.TEXTURE_CUBE_MAP_POSITIVE_X,6),ae[e.TEXTURE_2D_ARRAY]=ie(e.TEXTURE_2D_ARRAY,e.TEXTURE_2D_ARRAY,1,1),ae[e.TEXTURE_3D]=ie(e.TEXTURE_3D,e.TEXTURE_3D,1,1),n.setClear(0,0,0,1),r.setClear(1),i.setClear(0),oe(e.DEPTH_TEST),r.setFunc(3),ue(!1),de(1),oe(e.CULL_FACE),L(0);function oe(t){s[t]!==!0&&(e.enable(t),s[t]=!0)}function se(t){s[t]!==!1&&(e.disable(t),s[t]=!1)}let ce={100:e.FUNC_ADD,101:e.FUNC_SUBTRACT,102:e.FUNC_REVERSE_SUBTRACT};ce[103]=e.MIN,ce[104]=e.MAX;let le={200:e.ZERO,201:e.ONE,202:e.SRC_COLOR,204:e.SRC_ALPHA,210:e.SRC_ALPHA_SATURATE,208:e.DST_COLOR,206:e.DST_ALPHA,203:e.ONE_MINUS_SRC_COLOR,205:e.ONE_MINUS_SRC_ALPHA,209:e.ONE_MINUS_DST_COLOR,207:e.ONE_MINUS_DST_ALPHA,211:e.CONSTANT_COLOR,212:e.ONE_MINUS_CONSTANT_COLOR,213:e.CONSTANT_ALPHA,214:e.ONE_MINUS_CONSTANT_ALPHA};function L(t,n,r,i,a,o,s,c,l,u){if(t===0)p===!0&&(se(e.BLEND),p=!1);else if(p===!1&&(oe(e.BLEND),p=!0),t!==5){if(t!==m||u!==C){if((h!==100||v!==100)&&(e.blendEquation(e.FUNC_ADD),h=100,v=100),u)switch(t){case 1:e.blendFuncSeparate(e.ONE,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFunc(e.ONE,e.ONE);break;case 3:e.blendFuncSeparate(e.ZERO,e.ONE_MINUS_SRC_COLOR,e.ZERO,e.ONE);break;case 4:e.blendFuncSeparate(e.DST_COLOR,e.ONE_MINUS_SRC_ALPHA,e.ZERO,e.ONE);break;default:I(`WebGLState: Invalid blending: `,t)}else switch(t){case 1:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE_MINUS_SRC_ALPHA,e.ONE,e.ONE_MINUS_SRC_ALPHA);break;case 2:e.blendFuncSeparate(e.SRC_ALPHA,e.ONE,e.ONE,e.ONE);break;case 3:I(`WebGLState: SubtractiveBlending requires material.premultipliedAlpha = true`);break;case 4:I(`WebGLState: MultiplyBlending requires material.premultipliedAlpha = true`);break;default:I(`WebGLState: Invalid blending: `,t)}g=null,_=null,y=null,b=null,x.set(0,0,0),S=0,m=t,C=u}}else a||=n,o||=r,s||=i,(n!==h||a!==v)&&(e.blendEquationSeparate(ce[n],ce[a]),h=n,v=a),(r!==g||i!==_||o!==y||s!==b)&&(e.blendFuncSeparate(le[r],le[i],le[o],le[s]),g=r,_=i,y=o,b=s),(c.equals(x)===!1||l!==S)&&(e.blendColor(c.r,c.g,c.b,l),x.copy(c),S=l),m=t,C=!1}function ue(t){w!==t&&(t?e.frontFace(e.CW):e.frontFace(e.CCW),w=t)}function de(t){t===0?se(e.CULL_FACE):(oe(e.CULL_FACE),t!==T&&(t===1?e.cullFace(e.BACK):t===2?e.cullFace(e.FRONT):e.cullFace(e.FRONT_AND_BACK))),T=t}function fe(t,n,i){t?(oe(e.POLYGON_OFFSET_FILL),(D!==n||O!==i)&&(D=n,O=i,r.getReversed()&&(n=-n,i=-i),e.polygonOffset(n,i))):se(e.POLYGON_OFFSET_FILL)}return{buffers:{color:n,depth:r,stencil:i},enable:oe,disable:se,bindFramebuffer:function(t,n){return t===e.FRAMEBUFFER?l[e.DRAW_FRAMEBUFFER]===n&&l[e.READ_FRAMEBUFFER]===n?!1:(e.bindFramebuffer(e.FRAMEBUFFER,n),l[e.DRAW_FRAMEBUFFER]=n,l[e.READ_FRAMEBUFFER]=n,!0):l[t]!==n&&(e.bindFramebuffer(t,n),l[t]=n,!0)},getBoundFramebuffer:function(t){return t===e.FRAMEBUFFER&&(t=e.DRAW_FRAMEBUFFER),l[t]||null},drawBuffers:function(t,n){let r=d,i=!1;if(t){(r=u.get(n))===void 0&&(r=[],u.set(n,r));let a=t.textures;if(r.length!==a.length||r[0]!==e.COLOR_ATTACHMENT0){for(let t=0,n=a.length;t<n;t++)r[t]=e.COLOR_ATTACHMENT0+t;r.length=a.length,i=!0}}else r[0]!==e.BACK&&(r[0]=e.BACK,i=!0);i&&e.drawBuffers(r)},useProgram:function(t){return f!==t&&(e.useProgram(t),f=t,!0)},setBlending:L,setMaterial:function(t,a){t.side===2?se(e.CULL_FACE):oe(e.CULL_FACE);let o=t.side===1;a&&(o=!o),ue(o),t.blending===1&&t.transparent===!1?L(0):L(t.blending,t.blendEquation,t.blendSrc,t.blendDst,t.blendEquationAlpha,t.blendSrcAlpha,t.blendDstAlpha,t.blendColor,t.blendAlpha,t.premultipliedAlpha),r.setFunc(t.depthFunc),r.setTest(t.depthTest),r.setMask(t.depthWrite),n.setMask(t.colorWrite);let s=t.stencilWrite;i.setTest(s),s&&(i.setMask(t.stencilWriteMask),i.setFunc(t.stencilFunc,t.stencilRef,t.stencilFuncMask),i.setOp(t.stencilFail,t.stencilZFail,t.stencilZPass)),fe(t.polygonOffset,t.polygonOffsetFactor,t.polygonOffsetUnits),t.alphaToCoverage===!0?oe(e.SAMPLE_ALPHA_TO_COVERAGE):se(e.SAMPLE_ALPHA_TO_COVERAGE)},setFlipSided:ue,setCullFace:de,setLineWidth:function(t){t!==E&&(j&&e.lineWidth(t),E=t)},setPolygonOffset:fe,setScissorTest:function(t){t?oe(e.SCISSOR_TEST):se(e.SCISSOR_TEST)},activeTexture:function(t){t===void 0&&(t=e.TEXTURE0+A-1),P!==t&&(e.activeTexture(t),P=t)},bindTexture:function(t,n,r){r===void 0&&(r=P===null?e.TEXTURE0+A-1:P);let i=ee[r];i===void 0&&(i={type:void 0,texture:void 0},ee[r]=i),(i.type!==t||i.texture!==n)&&(P!==r&&(e.activeTexture(r),P=r),e.bindTexture(t,n||ae[t]),i.type=t,i.texture=n)},unbindTexture:function(){let t=ee[P];t!==void 0&&t.type!==void 0&&(e.bindTexture(t.type,null),t.type=void 0,t.texture=void 0)},compressedTexImage2D:function(){try{e.compressedTexImage2D(...arguments)}catch(e){I(`WebGLState:`,e)}},compressedTexImage3D:function(){try{e.compressedTexImage3D(...arguments)}catch(e){I(`WebGLState:`,e)}},texImage2D:function(){try{e.texImage2D(...arguments)}catch(e){I(`WebGLState:`,e)}},texImage3D:function(){try{e.texImage3D(...arguments)}catch(e){I(`WebGLState:`,e)}},pixelStorei:function(t,n){c[t]!==n&&(e.pixelStorei(t,n),c[t]=n)},getParameter:function(t){return c[t]===void 0?e.getParameter(t):c[t]},updateUBOMapping:function(t,n){let r=o.get(n);r===void 0&&(r=new WeakMap,o.set(n,r));let i=r.get(t);i===void 0&&(i=e.getUniformBlockIndex(n,t.name),e.uniformBlockBinding(n,i,i),r.set(t,i))},uniformBlockBinding:function(t,n,r){let i=o.get(n).get(t);a[i]!==r&&(e.bindBufferBase(e.UNIFORM_BUFFER,i,r),a[i]=r)},texStorage2D:function(){try{e.texStorage2D(...arguments)}catch(e){I(`WebGLState:`,e)}},texStorage3D:function(){try{e.texStorage3D(...arguments)}catch(e){I(`WebGLState:`,e)}},texSubImage2D:function(){try{e.texSubImage2D(...arguments)}catch(e){I(`WebGLState:`,e)}},texSubImage3D:function(){try{e.texSubImage3D(...arguments)}catch(e){I(`WebGLState:`,e)}},compressedTexSubImage2D:function(){try{e.compressedTexSubImage2D(...arguments)}catch(e){I(`WebGLState:`,e)}},compressedTexSubImage3D:function(){try{e.compressedTexSubImage3D(...arguments)}catch(e){I(`WebGLState:`,e)}},scissor:function(t){re.equals(t)===!1&&(e.scissor(t.x,t.y,t.z,t.w),re.copy(t))},viewport:function(t){F.equals(t)===!1&&(e.viewport(t.x,t.y,t.z,t.w),F.copy(t))},reset:function(){e.disable(e.BLEND),e.disable(e.CULL_FACE),e.disable(e.DEPTH_TEST),e.disable(e.POLYGON_OFFSET_FILL),e.disable(e.SCISSOR_TEST),e.disable(e.STENCIL_TEST),e.disable(e.SAMPLE_ALPHA_TO_COVERAGE),e.blendEquation(e.FUNC_ADD),e.blendFunc(e.ONE,e.ZERO),e.blendFuncSeparate(e.ONE,e.ZERO,e.ONE,e.ZERO),e.blendColor(0,0,0,0),e.colorMask(!0,!0,!0,!0),e.clearColor(0,0,0,0),e.depthMask(!0),e.depthFunc(e.LESS),r.setReversed(!1),e.clearDepth(1),e.stencilMask(0xffffffff),e.stencilFunc(e.ALWAYS,0,0xffffffff),e.stencilOp(e.KEEP,e.KEEP,e.KEEP),e.clearStencil(0),e.cullFace(e.BACK),e.frontFace(e.CCW),e.polygonOffset(0,0),e.activeTexture(e.TEXTURE0),e.bindFramebuffer(e.FRAMEBUFFER,null),e.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),e.bindFramebuffer(e.READ_FRAMEBUFFER,null),e.useProgram(null),e.lineWidth(1),e.scissor(0,0,e.canvas.width,e.canvas.height),e.viewport(0,0,e.canvas.width,e.canvas.height),e.pixelStorei(e.PACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_ALIGNMENT,4),e.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,!1),e.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,!1),e.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,e.BROWSER_DEFAULT_WEBGL),e.pixelStorei(e.PACK_ROW_LENGTH,0),e.pixelStorei(e.PACK_SKIP_PIXELS,0),e.pixelStorei(e.PACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_ROW_LENGTH,0),e.pixelStorei(e.UNPACK_IMAGE_HEIGHT,0),e.pixelStorei(e.UNPACK_SKIP_PIXELS,0),e.pixelStorei(e.UNPACK_SKIP_ROWS,0),e.pixelStorei(e.UNPACK_SKIP_IMAGES,0),s={},c={},P=null,ee={},l={},a={},u=new WeakMap,d=[],f=null,p=!1,m=null,h=null,g=null,_=null,v=null,y=null,b=null,x=new G(0,0,0),S=0,C=!1,w=null,T=null,E=null,D=null,O=null,re.set(0,0,e.canvas.width,e.canvas.height),F.set(0,0,e.canvas.width,e.canvas.height),n.reset(),r.reset(),i.reset()}}}function sp(e,t,n,r,i,a,s){let c=t.has(`WEBGL_multisampled_render_to_texture`)?t.get(`WEBGL_multisampled_render_to_texture`):null,l=typeof navigator>`u`?!1:/OculusBrowser/g.test(navigator.userAgent),f=new B,p=new WeakMap,m=new Set,h,g=new WeakMap,_=new Set,y=new FinalizationRegistry(e=>_.delete(e)),b=!1;try{b=typeof OffscreenCanvas<`u`&&new OffscreenCanvas(1,1).getContext(`2d`)!==null}catch{}function x(e,t){return b?new OffscreenCanvas(e,t):pr(`canvas`)}function S(e,t,n){let r=1,i=ft(e);if((i.width>n||i.height>n)&&(r=n/Math.max(i.width,i.height)),r<1){if(typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement||typeof HTMLCanvasElement<`u`&&e instanceof HTMLCanvasElement||typeof ImageBitmap<`u`&&e instanceof ImageBitmap||typeof VideoFrame<`u`&&e instanceof VideoFrame){let n=Math.floor(r*i.width),a=Math.floor(r*i.height);h===void 0&&(h=x(n,a));let o=t?x(n,a):h;return o.width=n,o.height=a,o.getContext(`2d`).drawImage(e,0,0,n,a),N(`WebGLRenderer: Texture has been resized from (`+i.width+`x`+i.height+`) to (`+n+`x`+a+`).`),o}return`data`in e&&N(`WebGLRenderer: Image in DataTexture is too big (`+i.width+`x`+i.height+`).`),e}return e}function C(e){return e.type===1015&&(t.has(`OES_texture_float_linear`)===!1||t.has(`EXT_color_buffer_float`)===!1)?!1:e.generateMipmaps}function E(t){e.generateMipmap(t)}function D(t){return t.isWebGLCubeRenderTarget?e.TEXTURE_CUBE_MAP:t.isWebGL3DRenderTarget?e.TEXTURE_3D:t.isWebGLArrayRenderTarget||t.isCompressedArrayTexture?e.TEXTURE_2D_ARRAY:e.TEXTURE_2D}function O(n,r,i,a,s,c=!1){if(n!==null){if(e[n]!==void 0)return e[n];N(`WebGLRenderer: Attempt to use non-existing WebGL internal format '`+n+`'`)}let l;a&&((l=t.get(`EXT_texture_norm16`))||N(`WebGLRenderer: Unable to use normalized textures without EXT_texture_norm16 extension`));let d=r;if(r===e.RED&&(i===e.FLOAT&&(d=e.R32F),i===e.HALF_FLOAT&&(d=e.R16F),i===e.UNSIGNED_BYTE&&(d=e.R8),i===e.UNSIGNED_SHORT&&l&&(d=l.R16_EXT),i===e.SHORT&&l&&(d=l.R16_SNORM_EXT)),r===e.RED_INTEGER&&(i===e.UNSIGNED_BYTE&&(d=e.R8UI),i===e.UNSIGNED_SHORT&&(d=e.R16UI),i===e.UNSIGNED_INT&&(d=e.R32UI),i===e.BYTE&&(d=e.R8I),i===e.SHORT&&(d=e.R16I),i===e.INT&&(d=e.R32I)),r===e.RG&&(i===e.FLOAT&&(d=e.RG32F),i===e.HALF_FLOAT&&(d=e.RG16F),i===e.UNSIGNED_BYTE&&(d=e.RG8),i===e.UNSIGNED_SHORT&&l&&(d=l.RG16_EXT),i===e.SHORT&&l&&(d=l.RG16_SNORM_EXT)),r===e.RG_INTEGER&&(i===e.UNSIGNED_BYTE&&(d=e.RG8UI),i===e.UNSIGNED_SHORT&&(d=e.RG16UI),i===e.UNSIGNED_INT&&(d=e.RG32UI),i===e.BYTE&&(d=e.RG8I),i===e.SHORT&&(d=e.RG16I),i===e.INT&&(d=e.RG32I)),r===e.RGB_INTEGER&&(i===e.UNSIGNED_BYTE&&(d=e.RGB8UI),i===e.UNSIGNED_SHORT&&(d=e.RGB16UI),i===e.UNSIGNED_INT&&(d=e.RGB32UI),i===e.BYTE&&(d=e.RGB8I),i===e.SHORT&&(d=e.RGB16I),i===e.INT&&(d=e.RGB32I)),r===e.RGBA_INTEGER&&(i===e.UNSIGNED_BYTE&&(d=e.RGBA8UI),i===e.UNSIGNED_SHORT&&(d=e.RGBA16UI),i===e.UNSIGNED_INT&&(d=e.RGBA32UI),i===e.BYTE&&(d=e.RGBA8I),i===e.SHORT&&(d=e.RGBA16I),i===e.INT&&(d=e.RGBA32I)),r===e.RGB&&(i===e.UNSIGNED_SHORT&&l&&(d=l.RGB16_EXT),i===e.SHORT&&l&&(d=l.RGB16_SNORM_EXT),i===e.UNSIGNED_INT_5_9_9_9_REV&&(d=e.RGB9_E5),i===e.UNSIGNED_INT_10F_11F_11F_REV&&(d=e.R11F_G11F_B10F)),r===e.RGBA){let t=c?u:o.getTransfer(s);i===e.FLOAT&&(d=e.RGBA32F),i===e.HALF_FLOAT&&(d=e.RGBA16F),i===e.UNSIGNED_BYTE&&(d=t===`srgb`?e.SRGB8_ALPHA8:e.RGBA8),i===e.UNSIGNED_SHORT&&l&&(d=l.RGBA16_EXT),i===e.SHORT&&l&&(d=l.RGBA16_SNORM_EXT),i===e.UNSIGNED_SHORT_4_4_4_4&&(d=e.RGBA4),i===e.UNSIGNED_SHORT_5_5_5_1&&(d=e.RGB5_A1)}return(d===e.R16F||d===e.R32F||d===e.RG16F||d===e.RG32F||d===e.RGBA16F||d===e.RGBA32F)&&t.get(`EXT_color_buffer_float`),d}function k(t,n){let r;return t?n===null||n===1014||n===1020?r=e.DEPTH24_STENCIL8:n===1015?r=e.DEPTH32F_STENCIL8:n===1012&&(r=e.DEPTH24_STENCIL8,N(`DepthTexture: 16 bit depth attachment is not supported with stencil. Using 24-bit attachment.`)):n===null||n===1014||n===1020?r=e.DEPTH_COMPONENT24:n===1015?r=e.DEPTH_COMPONENT32F:n===1012&&(r=e.DEPTH_COMPONENT16),r}function j(e,t){return C(e)===!0||e.isFramebufferTexture&&e.minFilter!==1003&&e.minFilter!==1006?Math.log2(Math.max(t.width,t.height))+1:e.mipmaps.length>0?e.mipmaps.length:e.isCompressedTexture&&Array.isArray(e.image)?t.mipmaps.length:1}function M(e){let t=new WeakRef(e);r.get(e).__ref=t,_.add(t),y.register(e,t,t)}function P(e){let t=r.get(e).__ref;t!==void 0&&(_.delete(t),y.unregister(t))}function ee(e){re(e.target)}function ne(e){ie(e.target)}function re(e){e.removeEventListener(`dispose`,ee),P(e),ae(e),e.isVideoTexture&&p.delete(e),e.isHTMLTexture&&m.delete(e)}function ie(e){e.removeEventListener(`dispose`,ne),P(e),ce(e)}function ae(e){let t=r.get(e);if(t.__webglInit===void 0)return;let n=e.source,i=g.get(n);if(i){let r=i[t.__cacheKey];r.usedTimes--,r.usedTimes===0&&se(e),Object.keys(i).length===0&&g.delete(n)}r.remove(e)}function se(t){let n=r.get(t);e.deleteTexture(n.__webglTexture);let i=t.source,a=g.get(i);delete a[n.__cacheKey],s.memory.textures--}function ce(t){let n=r.get(t);n.__depthDisposeCallback&&n.__depthDisposeCallback();let i=t.depthTexture;if(i&&i.renderTarget===t&&re(i),t.isWebGLCubeRenderTarget)for(let t=0;t<6;t++){if(Array.isArray(n.__webglFramebuffer[t]))for(let r=0;r<n.__webglFramebuffer[t].length;r++)e.deleteFramebuffer(n.__webglFramebuffer[t][r]);else e.deleteFramebuffer(n.__webglFramebuffer[t]);n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer[t])}else{if(Array.isArray(n.__webglFramebuffer))for(let t=0;t<n.__webglFramebuffer.length;t++)e.deleteFramebuffer(n.__webglFramebuffer[t]);else e.deleteFramebuffer(n.__webglFramebuffer);if(n.__webglDepthbuffer&&e.deleteRenderbuffer(n.__webglDepthbuffer),n.__webglMultisampledFramebuffer&&e.deleteFramebuffer(n.__webglMultisampledFramebuffer),n.__webglColorRenderbuffer)for(let t=0;t<n.__webglColorRenderbuffer.length;t++)n.__webglColorRenderbuffer[t]&&e.deleteRenderbuffer(n.__webglColorRenderbuffer[t]);n.__webglDepthRenderbuffer&&e.deleteRenderbuffer(n.__webglDepthRenderbuffer)}let a=t.textures;for(let t=0,n=a.length;t<n;t++){let n=r.get(a[t]);n.__webglTexture&&(e.deleteTexture(n.__webglTexture),s.memory.textures--),r.remove(a[t])}r.remove(t)}let le=0;function L(e){let t=[];return t.push(e.wrapS),t.push(e.wrapT),t.push(e.wrapR||0),t.push(e.magFilter),t.push(e.minFilter),t.push(e.anisotropy),t.push(e.internalFormat),t.push(e.format),t.push(e.type),t.push(e.generateMipmaps),t.push(e.mipmapsAutoUpdate),t.push(e.premultiplyAlpha),t.push(e.flipY),t.push(e.unpackAlignment),t.push(e.colorSpace),t.join()}function ue(t,i){let a=r.get(t);if(t.isVideoTexture&&function(e){let t=s.render.frame;p.get(e)!==t&&(p.set(e,t),e.update())}(t),t.isRenderTargetTexture===!1&&t.isExternalTexture!==!0&&t.version>0&&a.__version!==t.version){let e=t.image;if(e===null)N(`WebGLRenderer: Texture marked for update but no image data found.`);else if(e.complete===!1)N(`WebGLRenderer: Texture marked for update but image is incomplete`);else{tt(a,t,i);return}}else t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null);n.bindTexture(e.TEXTURE_2D,a.__webglTexture,e.TEXTURE0+i)}function de(t,i){let a=r.get(t);t.version>0&&a.__version!==t.version?nt(a,t,i):n.bindTexture(e.TEXTURE_CUBE_MAP,a.__webglTexture,e.TEXTURE0+i)}let fe={[w]:e.REPEAT,[oe]:e.CLAMP_TO_EDGE,[F]:e.MIRRORED_REPEAT},pe={[v]:e.NEAREST,[A]:e.NEAREST_MIPMAP_NEAREST,[T]:e.NEAREST_MIPMAP_LINEAR,[ti]:e.LINEAR,[gr]:e.LINEAR_MIPMAP_NEAREST,[ct]:e.LINEAR_MIPMAP_LINEAR},me={512:e.NEVER,519:e.ALWAYS,513:e.LESS,515:e.LEQUAL,514:e.EQUAL,518:e.GEQUAL,516:e.GREATER,517:e.NOTEQUAL};function he(n,a){let o=a.magFilter,s=a.minFilter;if(a.type===1015&&a.format!==1026&&a.format!==1027&&t.has(`OES_texture_float_linear`)===!1&&((o!==1003||s!==1003&&s!==1004)&&te(`WebGLRenderer: Unable to use linear filtering with floating point textures. OES_texture_float_linear not supported on this device. Falling back to nearest filtering.`),o=v,s=s!==1003&&s!==1006&&a.mipmaps.length>0?A:v),e.texParameteri(n,e.TEXTURE_WRAP_S,fe[a.wrapS]),e.texParameteri(n,e.TEXTURE_WRAP_T,fe[a.wrapT]),(n===e.TEXTURE_3D||n===e.TEXTURE_2D_ARRAY)&&e.texParameteri(n,e.TEXTURE_WRAP_R,fe[a.wrapR]),e.texParameteri(n,e.TEXTURE_MAG_FILTER,pe[o]),e.texParameteri(n,e.TEXTURE_MIN_FILTER,pe[s]),a.compareFunction&&(e.texParameteri(n,e.TEXTURE_COMPARE_MODE,e.COMPARE_REF_TO_TEXTURE),e.texParameteri(n,e.TEXTURE_COMPARE_FUNC,me[a.compareFunction])),t.has(`EXT_texture_filter_anisotropic`)===!0){if(a.magFilter===1003||a.minFilter!==1005&&a.minFilter!==1008||a.type===1015&&t.has(`OES_texture_float_linear`)===!1)return;if(a.anisotropy>1||r.get(a).__currentAnisotropy){let o=t.get(`EXT_texture_filter_anisotropic`);e.texParameterf(n,o.TEXTURE_MAX_ANISOTROPY_EXT,Math.min(a.anisotropy,i.getMaxAnisotropy())),r.get(a).__currentAnisotropy=a.anisotropy}}}function ge(t,n){let r=!1;t.__webglInit===void 0&&(t.__webglInit=!0,n.addEventListener(`dispose`,ee),M(n));let i=n.source,a=g.get(i);a===void 0&&(a={},g.set(i,a));let o=L(n);if(o!==t.__cacheKey){a[o]===void 0&&(a[o]={texture:e.createTexture(),usedTimes:0},s.memory.textures++,r=!0),a[o].usedTimes++;let i=a[t.__cacheKey];i!==void 0&&(a[t.__cacheKey].usedTimes--,i.usedTimes===0&&se(n)),t.__cacheKey=o,t.__webglTexture=a[o].texture}return r}function _e(e,t,n){return Math.floor(Math.floor(e/n)/t)}function et(t,r,i,a){let o=t.updateRanges;if(o.length===0)n.texSubImage2D(e.TEXTURE_2D,0,0,0,r.width,r.height,i,a,r.data);else{o.sort((e,t)=>e.start-t.start);let s=0;for(let e=1;e<o.length;e++){let t=o[s],n=o[e],i=t.start+t.count,a=_e(n.start,r.width,4),c=_e(t.start,r.width,4);n.start<=i+1&&a===c&&_e(n.start+n.count-1,r.width,4)===a?t.count=Math.max(t.count,n.start+n.count-t.start):(++s,o[s]=n)}o.length=s+1;let c=n.getParameter(e.UNPACK_ROW_LENGTH),l=n.getParameter(e.UNPACK_SKIP_PIXELS),u=n.getParameter(e.UNPACK_SKIP_ROWS);n.pixelStorei(e.UNPACK_ROW_LENGTH,r.width);for(let t=0,s=o.length;t<s;t++){let s=o[t],c=Math.floor(s.start/4),l=Math.ceil(s.count/4),u=c%r.width,d=Math.floor(c/r.width),f=l;n.pixelStorei(e.UNPACK_SKIP_PIXELS,u),n.pixelStorei(e.UNPACK_SKIP_ROWS,d),n.texSubImage2D(e.TEXTURE_2D,0,u,d,f,1,i,a,r.data)}t.clearUpdateRanges(),n.pixelStorei(e.UNPACK_ROW_LENGTH,c),n.pixelStorei(e.UNPACK_SKIP_PIXELS,l),n.pixelStorei(e.UNPACK_SKIP_ROWS,u)}}function tt(t,s,c){let l=e.TEXTURE_2D;(s.isDataArrayTexture||s.isCompressedArrayTexture)&&(l=e.TEXTURE_2D_ARRAY),s.isData3DTexture&&(l=e.TEXTURE_3D);let u=ge(t,s),f=s.source;n.bindTexture(l,t.__webglTexture,e.TEXTURE0+c);let p=r.get(f);if(f.version!==p.__version||u===!0){if(n.activeTexture(e.TEXTURE0+c),!(typeof ImageBitmap<`u`&&s.image instanceof ImageBitmap)){let t=o.getPrimaries(o.workingColorSpace),r=s.colorSpace===``?null:o.getPrimaries(s.colorSpace),i=s.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premultiplyAlpha),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,i)}n.pixelStorei(e.UNPACK_ALIGNMENT,s.unpackAlignment);let r=S(s.image,!1,i.maxTextureSize);r=dt(s,r);let h=a.convert(s.format,s.colorSpace),g=a.convert(s.type),_=O(s.internalFormat,h,g,s.normalized,s.colorSpace,s.isVideoTexture);he(l,s);let v,y=s.mipmaps,b=s.isVideoTexture!==!0,x=p.__version===void 0||u===!0,w=f.dataReady,T=j(s,r);if(s.isDepthTexture)_=k(s.format===rt,s.type),x&&(b?n.texStorage2D(e.TEXTURE_2D,1,_,r.width,r.height):n.texImage2D(e.TEXTURE_2D,0,_,r.width,r.height,0,h,g,null));else if(s.isDataTexture){if(y.length>0){b&&x&&n.texStorage2D(e.TEXTURE_2D,T,_,y[0].width,y[0].height);for(let t=0,r=y.length;t<r;t++)v=y[t],b?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,v.width,v.height,h,g,v.data):n.texImage2D(e.TEXTURE_2D,t,_,v.width,v.height,0,h,g,v.data);s.generateMipmaps=!1}else b?(x&&n.texStorage2D(e.TEXTURE_2D,T,_,r.width,r.height),w&&et(s,r,h,g)):n.texImage2D(e.TEXTURE_2D,0,_,r.width,r.height,0,h,g,r.data)}else if(s.isCompressedTexture){if(s.isCompressedArrayTexture){b&&x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,T,_,y[0].width,y[0].height,r.depth);for(let t=0,i=y.length;t<i;t++)if(v=y[t],s.format!==1023){if(h!==null){if(b){if(w){if(s.layerUpdates.size>0){let r=d(v.width,v.height,s.format,s.type);for(let i of s.layerUpdates){let a=v.data.subarray(i*r/v.data.BYTES_PER_ELEMENT,(i+1)*r/v.data.BYTES_PER_ELEMENT);n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,i,v.width,v.height,1,h,a)}}else n.compressedTexSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,v.width,v.height,r.depth,h,v.data)}}else n.compressedTexImage3D(e.TEXTURE_2D_ARRAY,t,_,v.width,v.height,r.depth,0,v.data,0,0)}else N(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`)}else b?w&&n.texSubImage3D(e.TEXTURE_2D_ARRAY,t,0,0,0,v.width,v.height,r.depth,h,g,v.data):n.texImage3D(e.TEXTURE_2D_ARRAY,t,_,v.width,v.height,r.depth,0,h,g,v.data);s.layerUpdates.size>0&&s.clearLayerUpdates()}else{b&&x&&n.texStorage2D(e.TEXTURE_2D,T,_,y[0].width,y[0].height);for(let t=0,r=y.length;t<r;t++)v=y[t],s.format===1023?b?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,v.width,v.height,h,g,v.data):n.texImage2D(e.TEXTURE_2D,t,_,v.width,v.height,0,h,g,v.data):h===null?N(`WebGLRenderer: Attempt to load unsupported compressed texture format in .uploadTexture()`):b?w&&n.compressedTexSubImage2D(e.TEXTURE_2D,t,0,0,v.width,v.height,h,v.data):n.compressedTexImage2D(e.TEXTURE_2D,t,_,v.width,v.height,0,v.data)}}else if(s.isDataArrayTexture){if(b){if(x&&n.texStorage3D(e.TEXTURE_2D_ARRAY,T,_,r.width,r.height,r.depth),w){if(s.layerUpdates.size>0){let t=d(r.width,r.height,s.format,s.type);for(let i of s.layerUpdates){let a=r.data.subarray(i*t/r.data.BYTES_PER_ELEMENT,(i+1)*t/r.data.BYTES_PER_ELEMENT);n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,i,r.width,r.height,1,h,g,a)}s.clearLayerUpdates()}else n.texSubImage3D(e.TEXTURE_2D_ARRAY,0,0,0,0,r.width,r.height,r.depth,h,g,r.data)}}else n.texImage3D(e.TEXTURE_2D_ARRAY,0,_,r.width,r.height,r.depth,0,h,g,r.data)}else if(s.isData3DTexture)b?(x&&n.texStorage3D(e.TEXTURE_3D,T,_,r.width,r.height,r.depth),w&&n.texSubImage3D(e.TEXTURE_3D,0,0,0,0,r.width,r.height,r.depth,h,g,r.data)):n.texImage3D(e.TEXTURE_3D,0,_,r.width,r.height,r.depth,0,h,g,r.data);else if(s.isFramebufferTexture){if(x){if(b)n.texStorage2D(e.TEXTURE_2D,T,_,r.width,r.height);else{let t=r.width,i=r.height;for(let r=0;r<T;r++)n.texImage2D(e.TEXTURE_2D,r,_,t,i,0,h,g,null),t>>=1,i>>=1}}}else if(s.isHTMLTexture){if(typeof e.texElementSubImage2D==`function`){let i=e.canvas,a;if(i.getAttribute(`content`)!==`drawable`&&i.setAttribute(`content`,`drawable`),r.hasAttribute(`drawable`)||r.setAttribute(`drawable`,``),r.parentNode!==i){i.appendChild(r),m.add(s),i.onpaint=e=>{let t=e.changedElements;for(let e of m)t.includes(e.image)&&(e.needsUpdate=!0)},i.requestPaint();return}try{a=i.getElementImageDefaultSize(r)}catch(e){if(e.name!==`InvalidStateError`)throw e;i.requestPaint();return}let o=Math.ceil(a.width),c=Math.ceil(a.height);if(o===0||c===0)return;(x||t.__width!==o||t.__height!==c)&&(n.texImage2D(e.TEXTURE_2D,0,e.RGBA8,o,c,0,e.RGBA,e.UNSIGNED_BYTE,null),t.__width=o,t.__height=c),e.texElementSubImage2D(e.TEXTURE_2D,0,0,0,r,{width:o,height:c}),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_MIN_FILTER,e.LINEAR),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_S,e.CLAMP_TO_EDGE),e.texParameteri(e.TEXTURE_2D,e.TEXTURE_WRAP_T,e.CLAMP_TO_EDGE)}}else if(y.length>0){if(b&&x){let t=ft(y[0]);n.texStorage2D(e.TEXTURE_2D,T,_,t.width,t.height)}for(let t=0,r=y.length;t<r;t++)v=y[t],b?w&&n.texSubImage2D(e.TEXTURE_2D,t,0,0,h,g,v):n.texImage2D(e.TEXTURE_2D,t,_,h,g,v);s.generateMipmaps=!1}else if(b){if(x){let t=ft(r);n.texStorage2D(e.TEXTURE_2D,T,_,t.width,t.height)}w&&n.texSubImage2D(e.TEXTURE_2D,0,0,0,h,g,r)}else n.texImage2D(e.TEXTURE_2D,0,_,h,g,r);C(s)&&s.mipmapsAutoUpdate===!0&&E(l),p.__version=f.version,s.onUpdate&&s.onUpdate(s)}t.__version=s.version}function nt(t,s,c){if(s.image.length!==6)return;let l=ge(t,s),u=s.source;n.bindTexture(e.TEXTURE_CUBE_MAP,t.__webglTexture,e.TEXTURE0+c);let d=r.get(u);if(u.version!==d.__version||l===!0){n.activeTexture(e.TEXTURE0+c);let t=o.getPrimaries(o.workingColorSpace),r=s.colorSpace===``?null:o.getPrimaries(s.colorSpace),f=s.colorSpace===``||t===r?e.NONE:e.BROWSER_DEFAULT_WEBGL;n.pixelStorei(e.UNPACK_FLIP_Y_WEBGL,s.flipY),n.pixelStorei(e.UNPACK_PREMULTIPLY_ALPHA_WEBGL,s.premultiplyAlpha),n.pixelStorei(e.UNPACK_ALIGNMENT,s.unpackAlignment),n.pixelStorei(e.UNPACK_COLORSPACE_CONVERSION_WEBGL,f);let p=s.isCompressedTexture||s.image[0].isCompressedTexture,m=s.image[0]&&s.image[0].isDataTexture,h=[];for(let e=0;e<6;e++)!p&&!m?h[e]=S(s.image[e],!0,i.maxCubemapSize):h[e]=m?s.image[e].image:s.image[e],h[e]=dt(s,h[e]);let g=h[0],_=a.convert(s.format,s.colorSpace),v=a.convert(s.type),y=O(s.internalFormat,_,v,s.normalized,s.colorSpace),b=s.isVideoTexture!==!0,x=d.__version===void 0||l===!0,w=u.dataReady,T=j(s,g),D;if(he(e.TEXTURE_CUBE_MAP,s),s.isDepthTexture){if(y=k(s.format===rt,s.type),x){if(b)n.texStorage2D(e.TEXTURE_CUBE_MAP,1,y,g.width,g.height);else for(let t=0;t<6;t++)n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,g.width,g.height,0,_,v,null)}}else if(p){b&&x&&n.texStorage2D(e.TEXTURE_CUBE_MAP,T,y,g.width,g.height);for(let t=0;t<6;t++){D=h[t].mipmaps;for(let r=0;r<D.length;r++){let i=D[r];s.format===1023?b?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,_,v,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,_,v,i.data):_===null?N(`WebGLRenderer: Attempt to load unsupported compressed texture format in .setTextureCube()`):b?w&&n.compressedTexSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,0,0,i.width,i.height,_,i.data):n.compressedTexImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r,y,i.width,i.height,0,i.data)}}}else{if(D=s.mipmaps,b&&x){D.length>0&&T++;let t=ft(h[0]);n.texStorage2D(e.TEXTURE_CUBE_MAP,T,y,t.width,t.height)}for(let t=0;t<6;t++)if(m){b?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,h[t].width,h[t].height,_,v,h[t].data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,h[t].width,h[t].height,0,_,v,h[t].data);for(let r=0;r<D.length;r++){let i=D[r].image[t].image;b?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,i.width,i.height,_,v,i.data):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,y,i.width,i.height,0,_,v,i.data)}}else{b?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,0,0,_,v,h[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,0,y,_,v,h[t]);for(let r=0;r<D.length;r++){let i=D[r];b?w&&n.texSubImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,0,0,_,v,i.image[t]):n.texImage2D(e.TEXTURE_CUBE_MAP_POSITIVE_X+t,r+1,y,_,v,i.image[t])}}}C(s)&&s.mipmapsAutoUpdate===!0&&E(e.TEXTURE_CUBE_MAP),d.__version=u.version,s.onUpdate&&s.onUpdate(s)}t.__version=s.version}function R(t,i,o,s,l,u){let d=a.convert(o.format,o.colorSpace),f=a.convert(o.type),p=O(o.internalFormat,d,f,o.normalized,o.colorSpace),m=r.get(i),h=r.get(o);if(h.__renderTarget=i,!m.__hasExternalTextures){let t=Math.max(1,i.width>>u),r=Math.max(1,i.height>>u);l===e.TEXTURE_3D||l===e.TEXTURE_2D_ARRAY?n.texImage3D(l,u,p,t,r,i.depth,0,d,f,null):n.texImage2D(l,u,p,t,r,0,d,f,null)}n.bindFramebuffer(e.FRAMEBUFFER,t),ut(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,s,l,h.__webglTexture,0,lt(i)):(l===e.TEXTURE_2D||l>=e.TEXTURE_CUBE_MAP_POSITIVE_X&&l<=e.TEXTURE_CUBE_MAP_NEGATIVE_Z)&&e.framebufferTexture2D(e.FRAMEBUFFER,s,l,h.__webglTexture,u),n.bindFramebuffer(e.FRAMEBUFFER,null)}function it(t,n,r){if(e.bindRenderbuffer(e.RENDERBUFFER,t),n.depthBuffer){let i=n.depthTexture,a=i&&i.isDepthTexture?i.type:null,o=k(n.stencilBuffer,a),s=n.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;ut(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,lt(n),o,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,lt(n),o,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,o,n.width,n.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,s,e.RENDERBUFFER,t)}else{let t=n.textures;for(let i=0;i<t.length;i++){let o=t[i],s=a.convert(o.format,o.colorSpace),l=a.convert(o.type),u=O(o.internalFormat,s,l,o.normalized,o.colorSpace);ut(n)?c.renderbufferStorageMultisampleEXT(e.RENDERBUFFER,lt(n),u,n.width,n.height):r?e.renderbufferStorageMultisample(e.RENDERBUFFER,lt(n),u,n.width,n.height):e.renderbufferStorage(e.RENDERBUFFER,u,n.width,n.height)}}e.bindRenderbuffer(e.RENDERBUFFER,null)}function at(t,i,a){let o=i.isWebGLCubeRenderTarget===!0;if(n.bindFramebuffer(e.FRAMEBUFFER,t),!(i.depthTexture&&i.depthTexture.isDepthTexture))throw Error(`THREE.WebGLTextures: renderTarget.depthTexture must be an instance of THREE.DepthTexture.`);let s=r.get(i.depthTexture);s.__renderTarget=i;let l=o?i.depthTexture.image[0]:i.depthTexture.image;s.__webglTexture&&l.width===i.width&&l.height===i.height||(l.width=i.width,l.height=i.height,i.depthTexture.needsUpdate=!0),o?de(i.depthTexture,0):ue(i.depthTexture,0);let u=s.__webglTexture,d=lt(i),f=o?e.TEXTURE_CUBE_MAP_POSITIVE_X+a:e.TEXTURE_2D,p=i.depthTexture.format===1027?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;if(i.depthTexture.format===1026)ut(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else if(i.depthTexture.format===1027)ut(i)?c.framebufferTexture2DMultisampleEXT(e.FRAMEBUFFER,p,f,u,0,d):e.framebufferTexture2D(e.FRAMEBUFFER,p,f,u,0);else throw Error(`THREE.WebGLTextures: Unknown depthTexture format.`)}function ot(t){let i=r.get(t),a=t.isWebGLCubeRenderTarget===!0;if(i.__boundDepthTexture!==t.depthTexture){let e=t.depthTexture;if(i.__depthDisposeCallback&&i.__depthDisposeCallback(),e){let t=()=>{delete i.__boundDepthTexture,delete i.__depthDisposeCallback,e.removeEventListener(`dispose`,t)};e.addEventListener(`dispose`,t),i.__depthDisposeCallback=t}i.__boundDepthTexture=e}if(t.depthTexture&&!i.__autoAllocateDepthBuffer){if(a)for(let e=0;e<6;e++)at(i.__webglFramebuffer[e],t,e);else t.texture.mipmaps.length>0?at(i.__webglFramebuffer[0],t,0):at(i.__webglFramebuffer,t,0)}else if(a){i.__webglDepthbuffer=[];for(let r=0;r<6;r++)if(n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[r]),i.__webglDepthbuffer[r]===void 0)i.__webglDepthbuffer[r]=e.createRenderbuffer(),it(i.__webglDepthbuffer[r],t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,a=i.__webglDepthbuffer[r];e.bindRenderbuffer(e.RENDERBUFFER,a),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,a)}}else if(t.texture.mipmaps.length>0?n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer[0]):n.bindFramebuffer(e.FRAMEBUFFER,i.__webglFramebuffer),i.__webglDepthbuffer===void 0)i.__webglDepthbuffer=e.createRenderbuffer(),it(i.__webglDepthbuffer,t,!1);else{let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,r=i.__webglDepthbuffer;e.bindRenderbuffer(e.RENDERBUFFER,r),e.framebufferRenderbuffer(e.FRAMEBUFFER,n,e.RENDERBUFFER,r)}n.bindFramebuffer(e.FRAMEBUFFER,null)}let st=[];function lt(e){return Math.min(i.maxSamples,e.samples)}function ut(e){let n=r.get(e);return e.samples>0&&t.has(`WEBGL_multisampled_render_to_texture`)===!0&&n.__useRenderToTexture!==!1}function dt(e,t){let n=e.colorSpace,r=e.format,i=e.type;return e.isCompressedTexture===!0||e.isVideoTexture===!0||n!==`srgb-linear`&&n!==``&&(o.getTransfer(n)===`srgb`?(r!==1023||i!==1009)&&N(`WebGLTextures: sRGB encoded textures have to use RGBAFormat and UnsignedByteType.`):I(`WebGLTextures: Unsupported texture color space:`,n)),t}function ft(e){return typeof HTMLImageElement<`u`&&e instanceof HTMLImageElement?(f.width=e.naturalWidth||e.width,f.height=e.naturalHeight||e.height):typeof VideoFrame<`u`&&e instanceof VideoFrame?(f.width=e.displayWidth,f.height=e.displayHeight):(f.width=e.width,f.height=e.height),f}this.allocateTextureUnit=function(){let e=le;return e>=i.maxTextures&&N(`WebGLTextures: Trying to use `+(e+1)+` texture units while this GPU supports only `+i.maxTextures),le+=1,e},this.resetTextureUnits=function(){le=0},this.getTextureUnits=function(){return le},this.setTextureUnits=function(e){le=e},this.setTexture2D=ue,this.setTexture2DArray=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?tt(a,t,i):(t.isExternalTexture&&(a.__webglTexture=t.sourceTexture?t.sourceTexture:null),n.bindTexture(e.TEXTURE_2D_ARRAY,a.__webglTexture,e.TEXTURE0+i))},this.setTexture3D=function(t,i){let a=r.get(t);t.isRenderTargetTexture===!1&&t.version>0&&a.__version!==t.version?tt(a,t,i):n.bindTexture(e.TEXTURE_3D,a.__webglTexture,e.TEXTURE0+i)},this.setTextureCube=de,this.rebindTextures=function(t,n,i){let a=r.get(t);n!==void 0&&R(a.__webglFramebuffer,t,t.texture,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,0),i!==void 0&&ot(t)},this.setupRenderTarget=function(t){let i=t.texture,o=r.get(t),c=r.get(i);t.addEventListener(`dispose`,ne),M(t);let l=t.textures,u=t.isWebGLCubeRenderTarget===!0,d=l.length>1;if(d||(c.__webglTexture===void 0&&(c.__webglTexture=e.createTexture()),c.__version=i.version,s.memory.textures++),u){o.__webglFramebuffer=[];for(let t=0;t<6;t++)if(i.mipmaps.length>0){o.__webglFramebuffer[t]=[];for(let n=0;n<i.mipmaps.length;n++)o.__webglFramebuffer[t][n]=e.createFramebuffer()}else o.__webglFramebuffer[t]=e.createFramebuffer()}else{if(i.mipmaps.length>0){o.__webglFramebuffer=[];for(let t=0;t<i.mipmaps.length;t++)o.__webglFramebuffer[t]=e.createFramebuffer()}else o.__webglFramebuffer=e.createFramebuffer();if(d)for(let t=0,n=l.length;t<n;t++){let n=r.get(l[t]);n.__webglTexture===void 0&&(n.__webglTexture=e.createTexture(),s.memory.textures++)}if(t.samples>0&&ut(t)===!1){o.__webglMultisampledFramebuffer=e.createFramebuffer(),o.__webglColorRenderbuffer=[],n.bindFramebuffer(e.FRAMEBUFFER,o.__webglMultisampledFramebuffer);for(let n=0;n<l.length;n++){let r=l[n];o.__webglColorRenderbuffer[n]=e.createRenderbuffer(),e.bindRenderbuffer(e.RENDERBUFFER,o.__webglColorRenderbuffer[n]);let i=a.convert(r.format,r.colorSpace),s=a.convert(r.type),c=O(r.internalFormat,i,s,r.normalized,r.colorSpace,t.isXRRenderTarget===!0),u=lt(t);e.renderbufferStorageMultisample(e.RENDERBUFFER,u,c,t.width,t.height),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+n,e.RENDERBUFFER,o.__webglColorRenderbuffer[n])}e.bindRenderbuffer(e.RENDERBUFFER,null),t.depthBuffer&&(o.__webglDepthRenderbuffer=e.createRenderbuffer(),it(o.__webglDepthRenderbuffer,t,!0)),n.bindFramebuffer(e.FRAMEBUFFER,null)}}if(u){n.bindTexture(e.TEXTURE_CUBE_MAP,c.__webglTexture),he(e.TEXTURE_CUBE_MAP,i);for(let n=0;n<6;n++)if(i.mipmaps.length>0)for(let r=0;r<i.mipmaps.length;r++)R(o.__webglFramebuffer[n][r],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,r);else R(o.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,e.TEXTURE_CUBE_MAP_POSITIVE_X+n,0);C(i)?E(e.TEXTURE_CUBE_MAP):i.mipmaps.length>0&&e.texParameteri(e.TEXTURE_CUBE_MAP,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}else if(d){for(let i=0,a=l.length;i<a;i++){let a=l[i],s=r.get(a),c=e.TEXTURE_2D;(t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(c=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(c,s.__webglTexture),he(c,a),R(o.__webglFramebuffer,t,a,e.COLOR_ATTACHMENT0+i,c,0),C(a)&&E(c)}n.unbindTexture()}else{let r=e.TEXTURE_2D;if((t.isWebGL3DRenderTarget||t.isWebGLArrayRenderTarget)&&(r=t.isWebGL3DRenderTarget?e.TEXTURE_3D:e.TEXTURE_2D_ARRAY),n.bindTexture(r,c.__webglTexture),he(r,i),i.mipmaps.length>0)for(let n=0;n<i.mipmaps.length;n++)R(o.__webglFramebuffer[n],t,i,e.COLOR_ATTACHMENT0,r,n);else R(o.__webglFramebuffer,t,i,e.COLOR_ATTACHMENT0,r,0);C(i)?E(r):i.mipmaps.length>0&&e.texParameteri(r,e.TEXTURE_MAX_LEVEL,i.mipmaps.length-1),n.unbindTexture()}t.depthBuffer&&ot(t)},this.updateRenderTargetMipmap=function(e){let t=e.textures;for(let i=0,a=t.length;i<a;i++){let a=t[i];if(C(a)&&a.mipmapsAutoUpdate===!0){let t=D(e),i=r.get(a).__webglTexture;n.bindTexture(t,i),E(t),n.unbindTexture()}}},this.updateMultisampleRenderTarget=function(t){if(t.samples>0){if(ut(t)===!1){let i=t.textures,a=t.width,o=t.height,s=e.COLOR_BUFFER_BIT,c=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT,u=r.get(t),d=i.length>1;if(d)for(let t=0;t<i.length;t++)n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,null),n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,null,0);n.bindFramebuffer(e.READ_FRAMEBUFFER,u.__webglMultisampledFramebuffer),t.texture.mipmaps.length>0?n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer[0]):n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglFramebuffer);for(let n=0;n<i.length;n++){if(t.resolveDepthBuffer&&(t.depthBuffer&&(s|=e.DEPTH_BUFFER_BIT),t.stencilBuffer&&t.resolveStencilBuffer&&(s|=e.STENCIL_BUFFER_BIT)),d){e.framebufferRenderbuffer(e.READ_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.RENDERBUFFER,u.__webglColorRenderbuffer[n]);let t=r.get(i[n]).__webglTexture;e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0,e.TEXTURE_2D,t,0)}e.blitFramebuffer(0,0,a,o,0,0,a,o,s,e.NEAREST),l===!0&&(st.length=0,st.push(e.COLOR_ATTACHMENT0+n),t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&st.push(c),e.invalidateFramebuffer(e.READ_FRAMEBUFFER,st))}if(n.bindFramebuffer(e.READ_FRAMEBUFFER,null),n.bindFramebuffer(e.DRAW_FRAMEBUFFER,null),d)for(let t=0;t<i.length;t++){n.bindFramebuffer(e.FRAMEBUFFER,u.__webglMultisampledFramebuffer),e.framebufferRenderbuffer(e.FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.RENDERBUFFER,u.__webglColorRenderbuffer[t]);let a=r.get(i[t]).__webglTexture;n.bindFramebuffer(e.FRAMEBUFFER,u.__webglFramebuffer),e.framebufferTexture2D(e.DRAW_FRAMEBUFFER,e.COLOR_ATTACHMENT0+t,e.TEXTURE_2D,a,0)}n.bindFramebuffer(e.DRAW_FRAMEBUFFER,u.__webglMultisampledFramebuffer)}else if(t.depthBuffer&&t.storeMultisampledDepthBuffer===!1&&l){let n=t.stencilBuffer?e.DEPTH_STENCIL_ATTACHMENT:e.DEPTH_ATTACHMENT;e.invalidateFramebuffer(e.DRAW_FRAMEBUFFER,[n])}}},this.setupDepthRenderbuffer=ot,this.setupFrameBufferTexture=R,this.useMultisampledRTT=ut,this.dispose=function(){for(let e of _){let t=e.deref();t!==void 0&&(t.isRenderTarget===!0?ie(t):re(t))}_.clear(),m.clear()}}function cp(e,t){return{convert:function(n,r=``){let i,a=o.getTransfer(r);if(n===1009)return e.UNSIGNED_BYTE;if(n===1017)return e.UNSIGNED_SHORT_4_4_4_4;if(n===1018)return e.UNSIGNED_SHORT_5_5_5_1;if(n===35902)return e.UNSIGNED_INT_5_9_9_9_REV;if(n===35899)return e.UNSIGNED_INT_10F_11F_11F_REV;if(n===1010)return e.BYTE;if(n===1011)return e.SHORT;if(n===1012)return e.UNSIGNED_SHORT;if(n===1013)return e.INT;if(n===1014)return e.UNSIGNED_INT;if(n===1015)return e.FLOAT;if(n===1016)return e.HALF_FLOAT;if(n===1021)return e.ALPHA;if(n===1022)return e.RGB;if(n===1023)return e.RGBA;if(n===1026)return e.DEPTH_COMPONENT;if(n===1027)return e.DEPTH_STENCIL;if(n===1028)return e.RED;if(n===1029)return e.RED_INTEGER;if(n===1030)return e.RG;if(n===1031)return e.RG_INTEGER;if(n===1033)return e.RGBA_INTEGER;if(n===33776||n===33777||n===33778||n===33779){if(a===`srgb`){if((i=t.get(`WEBGL_compressed_texture_s3tc_srgb`))!==null){if(n===33776)return i.COMPRESSED_SRGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_SRGB_ALPHA_S3TC_DXT5_EXT}else return null}else if((i=t.get(`WEBGL_compressed_texture_s3tc`))!==null){if(n===33776)return i.COMPRESSED_RGB_S3TC_DXT1_EXT;if(n===33777)return i.COMPRESSED_RGBA_S3TC_DXT1_EXT;if(n===33778)return i.COMPRESSED_RGBA_S3TC_DXT3_EXT;if(n===33779)return i.COMPRESSED_RGBA_S3TC_DXT5_EXT}else return null}if(n===35840||n===35841||n===35842||n===35843){if((i=t.get(`WEBGL_compressed_texture_pvrtc`))!==null){if(n===35840)return i.COMPRESSED_RGB_PVRTC_4BPPV1_IMG;if(n===35841)return i.COMPRESSED_RGB_PVRTC_2BPPV1_IMG;if(n===35842)return i.COMPRESSED_RGBA_PVRTC_4BPPV1_IMG;if(n===35843)return i.COMPRESSED_RGBA_PVRTC_2BPPV1_IMG}else return null}if(n===36196||n===37492||n===37496||n===37488||n===37489||n===37490||n===37491){if((i=t.get(`WEBGL_compressed_texture_etc`))!==null){if(n===36196||n===37492)return a===`srgb`?i.COMPRESSED_SRGB8_ETC2:i.COMPRESSED_RGB8_ETC2;if(n===37496)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ETC2_EAC:i.COMPRESSED_RGBA8_ETC2_EAC;if(n===37488)return i.COMPRESSED_R11_EAC;if(n===37489)return i.COMPRESSED_SIGNED_R11_EAC;if(n===37490)return i.COMPRESSED_RG11_EAC;if(n===37491)return i.COMPRESSED_SIGNED_RG11_EAC}else return null}if(n===37808||n===37809||n===37810||n===37811||n===37812||n===37813||n===37814||n===37815||n===37816||n===37817||n===37818||n===37819||n===37820||n===37821){if((i=t.get(`WEBGL_compressed_texture_astc`))!==null){if(n===37808)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_4x4_KHR:i.COMPRESSED_RGBA_ASTC_4x4_KHR;if(n===37809)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x4_KHR:i.COMPRESSED_RGBA_ASTC_5x4_KHR;if(n===37810)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_5x5_KHR:i.COMPRESSED_RGBA_ASTC_5x5_KHR;if(n===37811)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x5_KHR:i.COMPRESSED_RGBA_ASTC_6x5_KHR;if(n===37812)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_6x6_KHR:i.COMPRESSED_RGBA_ASTC_6x6_KHR;if(n===37813)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x5_KHR:i.COMPRESSED_RGBA_ASTC_8x5_KHR;if(n===37814)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x6_KHR:i.COMPRESSED_RGBA_ASTC_8x6_KHR;if(n===37815)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_8x8_KHR:i.COMPRESSED_RGBA_ASTC_8x8_KHR;if(n===37816)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x5_KHR:i.COMPRESSED_RGBA_ASTC_10x5_KHR;if(n===37817)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x6_KHR:i.COMPRESSED_RGBA_ASTC_10x6_KHR;if(n===37818)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x8_KHR:i.COMPRESSED_RGBA_ASTC_10x8_KHR;if(n===37819)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_10x10_KHR:i.COMPRESSED_RGBA_ASTC_10x10_KHR;if(n===37820)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x10_KHR:i.COMPRESSED_RGBA_ASTC_12x10_KHR;if(n===37821)return a===`srgb`?i.COMPRESSED_SRGB8_ALPHA8_ASTC_12x12_KHR:i.COMPRESSED_RGBA_ASTC_12x12_KHR}else return null}if(n===36492||n===36494||n===36495){if((i=t.get(`EXT_texture_compression_bptc`))!==null){if(n===36492)return a===`srgb`?i.COMPRESSED_SRGB_ALPHA_BPTC_UNORM_EXT:i.COMPRESSED_RGBA_BPTC_UNORM_EXT;if(n===36494)return i.COMPRESSED_RGB_BPTC_SIGNED_FLOAT_EXT;if(n===36495)return i.COMPRESSED_RGB_BPTC_UNSIGNED_FLOAT_EXT}else return null}if(n===36283||n===36284||n===36285||n===36286){if((i=t.get(`EXT_texture_compression_rgtc`))!==null){if(n===36283)return i.COMPRESSED_RED_RGTC1_EXT;if(n===36284)return i.COMPRESSED_SIGNED_RED_RGTC1_EXT;if(n===36285)return i.COMPRESSED_RED_GREEN_RGTC2_EXT;if(n===36286)return i.COMPRESSED_SIGNED_RED_GREEN_RGTC2_EXT}else return null}return n===1020?e.UNSIGNED_INT_24_8:e[n]===void 0?null:e[n]}}}var lp=`
void main() {

	gl_Position = vec4( position, 1.0 );

}`,up=`
uniform sampler2DArray depthColor;
uniform float depthWidth;
uniform float depthHeight;

void main() {

	vec2 coord = vec2( gl_FragCoord.x / depthWidth, gl_FragCoord.y / depthHeight );

	if ( coord.x >= 1.0 ) {

		gl_FragDepth = texture( depthColor, vec3( coord.x - 1.0, coord.y, 1 ) ).r;

	} else {

		gl_FragDepth = texture( depthColor, vec3( coord.x, coord.y, 0 ) ).r;

	}

}`,dp=class{constructor(){this.texture=null,this.mesh=null,this.depthNear=0,this.depthFar=0}init(e,t){if(this.texture===null){let n=new tr(e.texture);(e.depthNear!==t.depthNear||e.depthFar!==t.depthFar)&&(this.depthNear=e.depthNear,this.depthFar=e.depthFar),this.texture=n}}getMesh(e){if(this.texture!==null&&this.mesh===null){let t=e.cameras[0].viewport,n=new O({vertexShader:lp,fragmentShader:up,uniforms:{depthColor:{value:this.texture},depthWidth:{value:t.z},depthHeight:{value:t.w}}});this.mesh=new f(new ge(20,20),n)}return this.mesh}reset(){this.texture=null,this.mesh=null}getDepthTexture(){return this.texture}},fp=class extends dn{constructor(e,t){super();let n=this,r=null,i=1,a=null,o=`local-floor`,s=1,c=null,l=null,u=null,d=null,f=null,p=null,m=typeof XRWebGLBinding<`u`,h=new dp,g={},_=t.getContextAttributes(),v=null,y=null,b=[],x=[],S=new B,w=null,T=null,E=new C;E.viewport=new dr;let D=new C;D.viewport=new dr;let O=[E,D],k=new U,A=null,j=null;this.cameraAutoUpdate=!0,this.enabled=!1,this.isPresenting=!1,this.getController=function(e){let t=b[e];return t===void 0&&(t=new hr,b[e]=t),t.getTargetRaySpace()},this.getControllerGrip=function(e){let t=b[e];return t===void 0&&(t=new hr,b[e]=t),t.getGripSpace()},this.getHand=function(e){let t=b[e];return t===void 0&&(t=new hr,b[e]=t),t.getHandSpace()};function M(e){let t=x.indexOf(e.inputSource);if(t===-1)return;let n=b[t];n!==void 0&&(n.update(e.inputSource,e.frame,c||a),n.dispatchEvent({type:e.type,data:e.inputSource}))}function P(){r.removeEventListener(`select`,M),r.removeEventListener(`selectstart`,M),r.removeEventListener(`selectend`,M),r.removeEventListener(`squeeze`,M),r.removeEventListener(`squeezestart`,M),r.removeEventListener(`squeezeend`,M),r.removeEventListener(`end`,P),r.removeEventListener(`inputsourceschange`,ee);for(let e=0;e<b.length;e++){let t=x[e];t!==null&&(x[e]=null,b[e].disconnect(t))}A=null,j=null,h.reset();for(let e in g)delete g[e];if(e.setRenderTarget(v),f=null,d=null,u=null,r=null,y=null,F.stop(),n.isPresenting=!1,e.setPixelRatio(w),e.setSize(S.width,S.height,!1),T!==null){let e=T.camera;e.fov=T.fov,e.zoom=T.zoom,e.updateProjectionMatrix(),T=null}n.dispatchEvent({type:`sessionend`})}this.setFramebufferScaleFactor=function(e){i=e,n.isPresenting===!0&&N(`WebXRManager: Cannot change framebuffer scale while presenting.`)},this.setReferenceSpaceType=function(e){o=e,n.isPresenting===!0&&N(`WebXRManager: Cannot change reference space type while presenting.`)},this.getReferenceSpace=function(){return c||a},this.setReferenceSpace=function(e){c=e},this.getBaseLayer=function(){return d===null?f:d},this.getBinding=function(){return u===null&&m&&(u=new XRWebGLBinding(r,t)),u},this.getFrame=function(){return p},this.getSession=function(){return r},this.setSession=async function(l){if((r=l)!==null){if(v=e.getRenderTarget(),r.addEventListener(`select`,M),r.addEventListener(`selectstart`,M),r.addEventListener(`selectend`,M),r.addEventListener(`squeeze`,M),r.addEventListener(`squeezestart`,M),r.addEventListener(`squeezeend`,M),r.addEventListener(`end`,P),r.addEventListener(`inputsourceschange`,ee),_.xrCompatible!==!0&&await t.makeXRCompatible(),w=e.getPixelRatio(),e.getSize(S),m&&`createProjectionLayer`in XRWebGLBinding.prototype){let n=null,a=null,o=null;_.depth&&(o=_.stencil?t.DEPTH24_STENCIL8:t.DEPTH_COMPONENT24,n=_.stencil?rt:_e,a=_.stencil?lr:ht);let s={colorFormat:t.RGBA8,depthFormat:o,scaleFactor:i};u=this.getBinding(),d=u.createProjectionLayer(s),r.updateRenderState({layers:[d]}),e.setPixelRatio(1),e.setSize(d.textureWidth,d.textureHeight,!1),y=new st(d.textureWidth,d.textureHeight,{format:pt,type:lt,depthTexture:new ie(d.textureWidth,d.textureHeight,a,void 0,void 0,void 0,void 0,void 0,void 0,n),stencilBuffer:_.stencil,colorSpace:e.outputColorSpace,samples:_.antialias?4:0,resolveDepthBuffer:d.ignoreDepthValues===!1,resolveStencilBuffer:d.ignoreDepthValues===!1,storeMultisampledDepthBuffer:d.ignoreDepthValues===!1,storeMultisampledStencilBuffer:d.ignoreDepthValues===!1})}else{let n={antialias:_.antialias,alpha:!0,depth:_.depth,stencil:_.stencil,framebufferScaleFactor:i};f=new XRWebGLLayer(r,t,n),r.updateRenderState({baseLayer:f}),e.setPixelRatio(1),e.setSize(f.framebufferWidth,f.framebufferHeight,!1),y=new st(f.framebufferWidth,f.framebufferHeight,{format:pt,type:lt,colorSpace:e.outputColorSpace,stencilBuffer:_.stencil,resolveDepthBuffer:f.ignoreDepthValues===!1,resolveStencilBuffer:f.ignoreDepthValues===!1,storeMultisampledDepthBuffer:f.ignoreDepthValues===!1,storeMultisampledStencilBuffer:f.ignoreDepthValues===!1})}y.isXRRenderTarget=!0,this.setFoveation(s),c=null,a=await r.requestReferenceSpace(o),F.setContext(r),F.start(),n.isPresenting=!0,n.dispatchEvent({type:`sessionstart`})}},this.getEnvironmentBlendMode=function(){if(r!==null)return r.environmentBlendMode},this.getDepthTexture=function(){return h.getDepthTexture()};function ee(e){for(let t=0;t<e.removed.length;t++){let n=e.removed[t],r=x.indexOf(n);r>=0&&(x[r]=null,b[r].disconnect(n))}for(let t=0;t<e.added.length;t++){let n=e.added[t],r=x.indexOf(n);if(r===-1){for(let e=0;e<b.length;e++)if(e>=x.length){x.push(n),r=e;break}else if(x[e]===null){x[e]=n,r=e;break}if(r===-1)break}let i=b[r];i&&i.connect(n)}}function te(e,t){t===null?e.matrixWorld.copy(e.matrix):e.matrixWorld.multiplyMatrices(t.matrixWorld,e.matrix),e.matrixWorldInverse.copy(e.matrixWorld).invert()}this.updateCamera=function(e){if(r===null)return;let t=e.near,n=e.far;h.texture!==null&&(h.depthNear>0&&(t=h.depthNear),h.depthFar>0&&(n=h.depthFar)),k.near=D.near=E.near=t,k.far=D.far=E.far=n,(A!==k.near||j!==k.far)&&(r.updateRenderState({depthNear:k.near,depthFar:k.far}),A=k.near,j=k.far),k.layers.mask=e.layers.mask|6,E.layers.mask=k.layers.mask&-5,D.layers.mask=k.layers.mask&-3;let i=e.parent,a=k.cameras;te(k,i);for(let e=0;e<a.length;e++)te(a[e],i);k.projectionMatrix.copy(E.projectionMatrix),k.projectionMatrixInverse.copy(E.projectionMatrixInverse),T===null&&e.isPerspectiveCamera&&(T={camera:e,fov:e.fov,zoom:e.zoom}),ne(e,k,i)};function ne(e,t,n){n===null?e.matrix.copy(t.matrixWorld):(e.matrix.copy(n.matrixWorld),e.matrix.invert(),e.matrix.multiply(t.matrixWorld)),e.matrix.decompose(e.position,e.quaternion,e.scale),e.updateMatrixWorld(!0),e.projectionMatrix.copy(t.projectionMatrix),e.projectionMatrixInverse.copy(t.projectionMatrixInverse),e.isPerspectiveCamera&&(e.fov=nt*2*Math.atan(1/e.projectionMatrix.elements[5]),e.zoom=1)}this.getCamera=function(){return k},this.getFoveation=function(){if(d!==null||f!==null)return s},this.setFoveation=function(e){s=e,d!==null&&(d.fixedFoveation=e),f!==null&&f.fixedFoveation!==void 0&&(f.fixedFoveation=e)},this.hasDepthSensing=function(){return h.texture!==null},this.getDepthSensingMesh=function(){return h.getMesh(k)},this.getCameraTexture=function(e){return g[e]};let re=null,F=new di;F.setAnimationLoop(function(t,i){if(l=i.getViewerPose(c||a),p=i,l!==null){let t=l.views;f!==null&&(e.setRenderTargetFramebuffer(y,f.framebuffer),e.setRenderTarget(y));let i=!1;t.length!==k.cameras.length&&(k.cameras.length=0,i=!0);for(let n=0;n<t.length;n++){let r=t[n],a=null;if(f!==null)a=f.getViewport(r);else{let t=u.getViewSubImage(d,r);a=t.viewport,n===0&&(e.setRenderTargetTextures(y,t.colorTexture,t.depthStencilTexture),e.setRenderTarget(y))}let o=O[n];o===void 0&&(o=new C,o.layers.enable(n),o.viewport=new dr,O[n]=o),o.matrix.fromArray(r.transform.matrix),o.matrix.decompose(o.position,o.quaternion,o.scale),o.projectionMatrix.fromArray(r.projectionMatrix),o.projectionMatrixInverse.copy(o.projectionMatrix).invert(),o.viewport.set(a.x,a.y,a.width,a.height),n===0&&(k.matrix.copy(o.matrix),k.matrix.decompose(k.position,k.quaternion,k.scale)),i===!0&&k.cameras.push(o)}let a=r.enabledFeatures;if(a&&a.includes(`depth-sensing`)&&r.depthUsage==`gpu-optimized`&&m){u=n.getBinding();let e=u.getDepthInformation(t[0]);e&&e.isValid&&e.texture&&h.init(e,r.renderState)}if(a&&a.includes(`camera-access`)&&m){e.state.unbindTexture(),u=n.getBinding();for(let e=0;e<t.length;e++){let n=t[e].camera;if(n){let e=g[n];e||(e=new tr,g[n]=e);let t=u.getCameraImage(n);e.sourceTexture=t}}}}for(let e=0;e<b.length;e++){let t=x[e],n=b[e];t!==null&&n!==void 0&&n.update(t,i,c||a)}re&&re(t,i),i.detectedPlanes&&n.dispatchEvent({type:`planesdetected`,data:i}),p=null}),this.setAnimationLoop=function(e){re=e},this.dispose=function(){}}},pp=new h,mp=new L;mp.set(-1,0,0,0,1,0,0,0,1);function hp(e,t){function n(e,t){e.matrixAutoUpdate===!0&&e.updateMatrix(),t.value.copy(e.matrix)}function r(e,r){e.opacity.value=r.opacity,r.color&&e.diffuse.value.copy(r.color),r.emissive&&e.emissive.value.copy(r.emissive).multiplyScalar(r.emissiveIntensity),r.map&&(e.map.value=r.map,n(r.map,e.mapTransform)),r.alphaMap&&(e.alphaMap.value=r.alphaMap,n(r.alphaMap,e.alphaMapTransform)),r.bumpMap&&(e.bumpMap.value=r.bumpMap,n(r.bumpMap,e.bumpMapTransform),e.bumpScale.value=r.bumpScale,r.side===1&&(e.bumpScale.value*=-1)),r.normalMap&&(e.normalMap.value=r.normalMap,n(r.normalMap,e.normalMapTransform),e.normalScale.value.copy(r.normalScale),r.side===1&&e.normalScale.value.negate()),r.displacementMap&&(e.displacementMap.value=r.displacementMap,n(r.displacementMap,e.displacementMapTransform),e.displacementScale.value=r.displacementScale,e.displacementBias.value=r.displacementBias),r.emissiveMap&&(e.emissiveMap.value=r.emissiveMap,n(r.emissiveMap,e.emissiveMapTransform)),r.specularMap&&(e.specularMap.value=r.specularMap,n(r.specularMap,e.specularMapTransform)),r.alphaTest>0&&(e.alphaTest.value=r.alphaTest);let i=t.get(r),a=i.envMap,o=i.envMapRotation;a&&(e.envMap.value=a,e.envMapRotation.value.setFromMatrix4(pp.makeRotationFromEuler(o)).transpose(),a.isCubeTexture&&a.isRenderTargetTexture===!1&&e.envMapRotation.value.premultiply(mp),e.reflectivity.value=r.reflectivity,e.ior.value=r.ior,e.refractionRatio.value=r.refractionRatio),r.lightMap&&(e.lightMap.value=r.lightMap,e.lightMapIntensity.value=r.lightMapIntensity,n(r.lightMap,e.lightMapTransform)),r.aoMap&&(e.aoMap.value=r.aoMap,e.aoMapIntensity.value=r.aoMapIntensity,n(r.aoMap,e.aoMapTransform))}function i(e,t,r,i){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.size.value=t.size*r,e.scale.value=i*.5,t.map&&(e.map.value=t.map,n(t.map,e.uvTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function a(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,e.rotation.value=t.rotation,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform)),t.alphaMap&&(e.alphaMap.value=t.alphaMap,n(t.alphaMap,e.alphaMapTransform)),t.alphaTest>0&&(e.alphaTest.value=t.alphaTest)}function o(e,t){e.metalness.value=t.metalness,t.metalnessMap&&(e.metalnessMap.value=t.metalnessMap,n(t.metalnessMap,e.metalnessMapTransform)),e.roughness.value=t.roughness,t.roughnessMap&&(e.roughnessMap.value=t.roughnessMap,n(t.roughnessMap,e.roughnessMapTransform)),t.envMap&&(e.envMapIntensity.value=t.envMapIntensity)}function s(e,t,r){e.ior.value=t.ior,t.diffuseRoughness>0&&(e.diffuseRoughness.value=t.diffuseRoughness,t.diffuseRoughnessMap&&(e.diffuseRoughnessMap.value=t.diffuseRoughnessMap,n(t.diffuseRoughnessMap,e.diffuseRoughnessMapTransform))),t.sheen>0&&(e.sheenColor.value.copy(t.sheenColor).multiplyScalar(t.sheen),e.sheenRoughness.value=t.sheenRoughness,t.sheenColorMap&&(e.sheenColorMap.value=t.sheenColorMap,n(t.sheenColorMap,e.sheenColorMapTransform)),t.sheenRoughnessMap&&(e.sheenRoughnessMap.value=t.sheenRoughnessMap,n(t.sheenRoughnessMap,e.sheenRoughnessMapTransform))),t.clearcoat>0&&(e.clearcoat.value=t.clearcoat,e.clearcoatRoughness.value=t.clearcoatRoughness,t.clearcoatMap&&(e.clearcoatMap.value=t.clearcoatMap,n(t.clearcoatMap,e.clearcoatMapTransform)),t.clearcoatRoughnessMap&&(e.clearcoatRoughnessMap.value=t.clearcoatRoughnessMap,n(t.clearcoatRoughnessMap,e.clearcoatRoughnessMapTransform)),t.clearcoatNormalMap&&(e.clearcoatNormalMap.value=t.clearcoatNormalMap,n(t.clearcoatNormalMap,e.clearcoatNormalMapTransform),e.clearcoatNormalScale.value.copy(t.clearcoatNormalScale),t.side===1&&e.clearcoatNormalScale.value.negate())),t.dispersion>0&&(e.dispersion.value=t.dispersion),t.retroreflectivity>0&&(e.retroreflectivity.value=t.retroreflectivity),t.iridescence>0&&(e.iridescence.value=t.iridescence,e.iridescenceIOR.value=t.iridescenceIOR,e.iridescenceThicknessMinimum.value=t.iridescenceThicknessMinimum,e.iridescenceThicknessMaximum.value=t.iridescenceThicknessMaximum,t.iridescenceMap&&(e.iridescenceMap.value=t.iridescenceMap,n(t.iridescenceMap,e.iridescenceMapTransform)),t.iridescenceThicknessMap&&(e.iridescenceThicknessMap.value=t.iridescenceThicknessMap,n(t.iridescenceThicknessMap,e.iridescenceThicknessMapTransform))),t.transmission>0&&(e.transmission.value=t.transmission,e.transmissionSamplerMap.value=r.texture,e.transmissionSamplerSize.value.set(r.width,r.height),t.transmissionMap&&(e.transmissionMap.value=t.transmissionMap,n(t.transmissionMap,e.transmissionMapTransform)),e.thickness.value=t.thickness,t.thicknessMap&&(e.thicknessMap.value=t.thicknessMap,n(t.thicknessMap,e.thicknessMapTransform)),e.attenuationDistance.value=t.attenuationDistance,e.attenuationColor.value.copy(t.attenuationColor)),t.anisotropy>0&&(e.anisotropyVector.value.set(t.anisotropy*Math.cos(t.anisotropyRotation),t.anisotropy*Math.sin(t.anisotropyRotation)),t.anisotropyMap&&(e.anisotropyMap.value=t.anisotropyMap,n(t.anisotropyMap,e.anisotropyMapTransform))),e.specularIntensity.value=t.specularIntensity,e.specularColor.value.copy(t.specularColor),t.specularColorMap&&(e.specularColorMap.value=t.specularColorMap,n(t.specularColorMap,e.specularColorMapTransform)),t.specularIntensityMap&&(e.specularIntensityMap.value=t.specularIntensityMap,n(t.specularIntensityMap,e.specularIntensityMapTransform))}return{refreshFogUniforms:function(t,n){n.color.getRGB(t.fogColor.value,ne(e)),n.isFog?(t.fogNear.value=n.near,t.fogFar.value=n.far):n.isFogExp2&&(t.fogDensity.value=n.density)},refreshMaterialUniforms:function(e,c,l,u,d){c.isNodeMaterial?c.uniformsNeedUpdate=!1:c.isMeshBasicMaterial?r(e,c):c.isMeshLambertMaterial?(r(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshToonMaterial?(r(e,c),function(e,t){t.gradientMap&&(e.gradientMap.value=t.gradientMap)}(e,c)):c.isMeshPhongMaterial?(r(e,c),function(e,t){e.specular.value.copy(t.specular),e.shininess.value=Math.max(t.shininess,1e-4)}(e,c),c.envMap&&(e.envMapIntensity.value=c.envMapIntensity)):c.isMeshStandardMaterial?(r(e,c),o(e,c),c.isMeshPhysicalMaterial&&s(e,c,d)):c.isMeshMatcapMaterial?(r(e,c),function(e,t){t.matcap&&(e.matcap.value=t.matcap)}(e,c)):c.isMeshDepthMaterial?r(e,c):c.isMeshDistanceMaterial?(r(e,c),function(e,n){let r=t.get(n).light;e.referencePosition.value.setFromMatrixPosition(r.matrixWorld),e.nearDistance.value=r.shadow.camera.near,e.farDistance.value=r.shadow.camera.far}(e,c)):c.isMeshNormalMaterial?r(e,c):c.isLineBasicMaterial?(function(e,t){e.diffuse.value.copy(t.color),e.opacity.value=t.opacity,t.map&&(e.map.value=t.map,n(t.map,e.mapTransform))}(e,c),c.isLineDashedMaterial&&function(e,t){e.dashSize.value=t.dashSize,e.totalSize.value=t.dashSize+t.gapSize,e.scale.value=t.scale}(e,c)):c.isPointsMaterial?i(e,c,l,u):c.isSpriteMaterial?a(e,c):c.isShadowMaterial?(e.color.value.copy(c.color),e.opacity.value=c.opacity):c.isShaderMaterial&&(c.uniformsNeedUpdate=!1)}}}function gp(e,t,n,r){let i={},a={};function o(t){let n=i[t.id],r=t.uniforms,a=t.__cache;e.bindBuffer(e.UNIFORM_BUFFER,n);for(let e=0,t=r.length;e<t;e++){let t=r[e];if(Array.isArray(t))for(let n=0,r=t.length;n<r;n++)s(t[n],e,n,a);else s(t,e,0,a)}e.bindBuffer(e.UNIFORM_BUFFER,null)}function s(t,n,r,i){if(l(t,n,r,i)===!0){let n=t.__offset,r=t.value;if(Array.isArray(r)){let e=0;for(let n=0;n<r.length;n++){let i=r[n],a=f(i,!0);c(i,t.__data,e),e+=a.storage/Float32Array.BYTES_PER_ELEMENT}}else c(r,t.__data,0);e.bufferSubData(e.UNIFORM_BUFFER,n,t.__data)}}function c(e,t,n){typeof e==`number`||typeof e==`boolean`?t[n]=e:e.isMatrix3?(t[n]=e.elements[0],t[n+1]=e.elements[1],t[n+2]=e.elements[2],t[n+3]=0,t[n+4]=e.elements[3],t[n+5]=e.elements[4],t[n+6]=e.elements[5],t[n+7]=0,t[n+8]=e.elements[6],t[n+9]=e.elements[7],t[n+10]=e.elements[8],t[n+11]=0):ArrayBuffer.isView(e)?t.set(e.subarray(0,t.length-n),n):e.toArray(t,n)}function l(e,t,n,r){let i=e.value,a=t+`_`+n;if(Array.isArray(i)){r[a]===void 0&&(r[a]=[]);let e=r[a],t=!1;for(let n=0;n<i.length;n++)u(i[n],e,n)===!0&&(t=!0);return t}return u(i,r,a)}function u(e,t,n){if(t[n]===void 0)return t[n]=typeof e==`number`||typeof e==`boolean`?e:ArrayBuffer.isView(e)?e.slice():e.clone(),!0;{let r=t[n];if(typeof e==`number`||typeof e==`boolean`){if(r!==e)return t[n]=e,!0}else if(ArrayBuffer.isView(e))return!0;else if(r.equals(e)===!1)return r.copy(e),!0}return!1}function d(e){let t=e.uniforms,n=0;for(let e=0,r=t.length;e<r;e++){let r=Array.isArray(t[e])?t[e]:[t[e]];for(let i=0,a=r.length;i<a;i++){let a=r[i],o=Array.isArray(a.value)?a.value:[a.value],s=Array.isArray(t[e])||Array.isArray(a.value),c=n;for(let e=0,t=o.length;e<t;e++){let t=f(o[e],s),r=n%16,i=r%t.boundary,a=r+i;n+=i,a!==0&&16-a<t.storage&&(n+=16-a),e===0&&(c=n),n+=t.storage}a.__data=new(a.type===`int`?Int32Array:a.type===`uint`?Uint32Array:Float32Array)((n-c)/Float32Array.BYTES_PER_ELEMENT),a.__offset=c}}let r=n%16;return r>0&&(n+=16-r),e.__size=n,e.__cache={},this}function f(e,t){let n={boundary:0,storage:0};return typeof e==`number`||typeof e==`boolean`?(n.boundary=4,n.storage=4):e.isVector2?(n.boundary=8,n.storage=8):e.isVector3||e.isColor?(n.boundary=16,n.storage=12):e.isVector4?(n.boundary=16,n.storage=16):e.isMatrix3?(n.boundary=16,n.storage=48):e.isMatrix4?(n.boundary=16,n.storage=64):e.isTexture?N(`WebGLRenderer: Texture samplers can not be part of an uniforms group.`):ArrayBuffer.isView(e)?(n.boundary=16,n.storage=e.byteLength):N(`WebGLRenderer: Unsupported uniform value type.`,e),t===!0&&(n.boundary=16,n.storage=Math.ceil(n.storage/16)*16),n}function p(t){let n=t.target;n.removeEventListener(`dispose`,p),e.deleteBuffer(i[n.id]),delete i[n.id],delete a[n.id]}return{bind:function(e,t){let n=t.program;r.uniformBlockBinding(e,n,i[e.id])},update:function(n,s){let c=i[n.id];c===void 0&&(d(n),c=function(t){let n=e.createBuffer(),r=t.__size,i=t.usage;return e.bindBuffer(e.UNIFORM_BUFFER,n),e.bufferData(e.UNIFORM_BUFFER,r,i),e.bindBuffer(e.UNIFORM_BUFFER,null),n}(n),i[n.id]=c,n.addEventListener(`dispose`,p));let l=s.program;r.updateUBOMapping(n,l);let u=t.render.frame;a[n.id]!==u&&(o(n),a[n.id]=u)},dispose:function(){for(let t in i)e.deleteBuffer(i[t]);i={},a={}}}}var _p=new Uint16Array([12469,15057,12620,14925,13266,14620,13807,14376,14323,13990,14545,13625,14713,13328,14840,12882,14931,12528,14996,12233,15039,11829,15066,11525,15080,11295,15085,10976,15082,10705,15073,10495,13880,14564,13898,14542,13977,14430,14158,14124,14393,13732,14556,13410,14702,12996,14814,12596,14891,12291,14937,11834,14957,11489,14958,11194,14943,10803,14921,10506,14893,10278,14858,9960,14484,14039,14487,14025,14499,13941,14524,13740,14574,13468,14654,13106,14743,12678,14818,12344,14867,11893,14889,11509,14893,11180,14881,10751,14852,10428,14812,10128,14765,9754,14712,9466,14764,13480,14764,13475,14766,13440,14766,13347,14769,13070,14786,12713,14816,12387,14844,11957,14860,11549,14868,11215,14855,10751,14825,10403,14782,10044,14729,9651,14666,9352,14599,9029,14967,12835,14966,12831,14963,12804,14954,12723,14936,12564,14917,12347,14900,11958,14886,11569,14878,11247,14859,10765,14828,10401,14784,10011,14727,9600,14660,9289,14586,8893,14508,8533,15111,12234,15110,12234,15104,12216,15092,12156,15067,12010,15028,11776,14981,11500,14942,11205,14902,10752,14861,10393,14812,9991,14752,9570,14682,9252,14603,8808,14519,8445,14431,8145,15209,11449,15208,11451,15202,11451,15190,11438,15163,11384,15117,11274,15055,10979,14994,10648,14932,10343,14871,9936,14803,9532,14729,9218,14645,8742,14556,8381,14461,8020,14365,7603,15273,10603,15272,10607,15267,10619,15256,10631,15231,10614,15182,10535,15118,10389,15042,10167,14963,9787,14883,9447,14800,9115,14710,8665,14615,8318,14514,7911,14411,7507,14279,7198,15314,9675,15313,9683,15309,9712,15298,9759,15277,9797,15229,9773,15166,9668,15084,9487,14995,9274,14898,8910,14800,8539,14697,8234,14590,7790,14479,7409,14367,7067,14178,6621,15337,8619,15337,8631,15333,8677,15325,8769,15305,8871,15264,8940,15202,8909,15119,8775,15022,8565,14916,8328,14804,8009,14688,7614,14569,7287,14448,6888,14321,6483,14088,6171,15350,7402,15350,7419,15347,7480,15340,7613,15322,7804,15287,7973,15229,8057,15148,8012,15046,7846,14933,7611,14810,7357,14682,7069,14552,6656,14421,6316,14251,5948,14007,5528,15356,5942,15356,5977,15353,6119,15348,6294,15332,6551,15302,6824,15249,7044,15171,7122,15070,7050,14949,6861,14818,6611,14679,6349,14538,6067,14398,5651,14189,5311,13935,4958,15359,4123,15359,4153,15356,4296,15353,4646,15338,5160,15311,5508,15263,5829,15188,6042,15088,6094,14966,6001,14826,5796,14678,5543,14527,5287,14377,4985,14133,4586,13869,4257,15360,1563,15360,1642,15358,2076,15354,2636,15341,3350,15317,4019,15273,4429,15203,4732,15105,4911,14981,4932,14836,4818,14679,4621,14517,4386,14359,4156,14083,3795,13808,3437,15360,122,15360,137,15358,285,15355,636,15344,1274,15322,2177,15281,2765,15215,3223,15120,3451,14995,3569,14846,3567,14681,3466,14511,3305,14344,3121,14037,2800,13753,2467,15360,0,15360,1,15359,21,15355,89,15346,253,15325,479,15287,796,15225,1148,15133,1492,15008,1749,14856,1882,14685,1886,14506,1783,14324,1608,13996,1398,13702,1183]),em=null;function tm(){return em===null&&(em=new E(_p,16,16,H,gt),em.name=`DFG_LUT`,em.minFilter=ti,em.magFilter=ti,em.wrapS=oe,em.wrapT=oe,em.generateMipmaps=!1,em.needsUpdate=!0),em}var nm=class{constructor(e={}){let{canvas:t=l(),context:n=null,depth:r=!0,stencil:i=!1,alpha:a=!1,antialias:s=!1,premultipliedAlpha:c=!0,preserveDrawingBuffer:u=!1,powerPreference:d=`default`,failIfMajorPerformanceCaveat:f=!1,reversedDepthBuffer:p=!1,outputBufferType:m=lt}=e;this.isWebGLRenderer=!0;let g;if(n!==null){if(typeof WebGLRenderingContext<`u`&&n instanceof WebGLRenderingContext)throw Error(`THREE.WebGLRenderer: WebGL 1 is not supported since r163.`);g=n.getContextAttributes().alpha}else g=a;let v=m,y=new Set([ar,M,_]),b=new Set([lt,ht,tn,lr,mn,ln]),x=new Uint32Array(4),S=new Int32Array(4),C={textures:[],min:[],max:[],resolution:[],intensity:[]},w=null,T=null,E=[],D=[],O=null;this.domElement=t,this.debug={checkShaderErrors:!0,diagnostics:{keywords:!1},onShaderError:null},this.autoClear=!0,this.autoClearColor=!0,this.autoClearDepth=!0,this.autoClearStencil=!0,this.sortObjects=!0,this.clippingPlanes=[],this.localClippingEnabled=!1,this.toneMapping=0,this.toneMappingExposure=1,this.transmissionResolutionScale=1;let k=this,A=!1,j=null,P=null,ee=null,te=null;this._outputColorSpace=de;let ne=0,re=0,F=null,ie=-1,ae=null,oe=new dr,se=new dr,ce=null,le=new G(0),L=0,ue=t.width,fe=t.height,pe=1,me=null,he=null,ge=new dr(0,0,ue,fe),_e=new dr(0,0,ue,fe),et=!1,tt=new ut,nt=new sn,rt=!1,it=!1,at=new h,ot=new R,dt=new dr,ft={background:null,fog:null,environment:null,overrideMaterial:null,isScene:!0},pt=!1;function mt(){return F===null?pe:1}let z=n;function _t(e,n){return t.getContext(e,n)}let B,en,V,nn,H,U,on,cn,un,dn,fn,pn,hn,gn,_n,er,tr,nr,rr,ir,or,sr,cr;try{let e={alpha:!0,depth:r,stencil:i,antialias:s,premultipliedAlpha:c,preserveDrawingBuffer:u,powerPreference:d,failIfMajorPerformanceCaveat:f};if(`setAttribute`in t&&t.setAttribute(`data-engine`,`three.js r188`),t.addEventListener(`webglcontextlost`,W,!1),t.addEventListener(`webglcontextrestored`,pr,!1),t.addEventListener(`webglcontextcreationerror`,mr,!1),z===null){let t=`webgl2`;if((z=_t(t,e))===null)throw _t(t)?Error(`THREE.WebGLRenderer: Error creating WebGL context with your selected attributes.`):Error(`THREE.WebGLRenderer: Error creating WebGL context.`)}ur()}catch(e){throw t.removeEventListener(`webglcontextlost`,W,!1),t.removeEventListener(`webglcontextrestored`,pr,!1),t.removeEventListener(`webglcontextcreationerror`,mr,!1),I(`WebGLRenderer: `+e.message),e}function ur(){B=new uo(z),B.init(),or=new cp(z,B),en=new pa(z,B,e,or),V=new op(z,B),en.reversedDepthBuffer&&p&&V.buffers.depth.setReversed(!0),P=z.createFramebuffer(),ee=z.createFramebuffer(),te=z.createFramebuffer(),nn=new mo(z),H=new rf,U=new sp(z,B,V,H,en,or,nn),on=new lo(k),cn=new fi(z),sr=new da(z,cn),un=new fo(z,cn,nn,sr),dn=new go(z,un,cn,sr,nn),nr=new ho(z,en,U),_n=new ma(H),fn=new nf(k,on,B,en,sr,_n),pn=new hp(k,H),hn=new cf,gn=new hf(B),tr=new ua(k,on,V,dn,g,c),er=new ap(k,dn,en),cr=new gp(z,nn,en,V),rr=new fa(z,B,nn),ir=new po(z,B,nn),nn.programs=fn.programs,k.capabilities=en,k.extensions=B,k.properties=H,k.renderLists=hn,k.shadowMap=er,k.state=V,k.info=nn}v!==1009&&(O=new es(v,t.width,t.height,s,r,i));let fr=new fp(k,z);this.xr=fr,this.getContext=function(){return z},this.getContextAttributes=function(){return z.getContextAttributes()},this.forceContextLoss=function(){let e=B.get(`WEBGL_lose_context`);e&&e.loseContext()},this.forceContextRestore=function(){let e=B.get(`WEBGL_lose_context`);e&&e.restoreContext()},this.getPixelRatio=function(){return pe},this.setPixelRatio=function(e){e!==void 0&&e!==pe&&(pe=e,this.setSize(ue,fe,!1))},this.getSize=function(e){return e.set(ue,fe)},this.setSize=function(e,n,r=!0){fr.isPresenting?N(`WebGLRenderer: Can't change size while VR device is presenting.`):(ue=e,fe=n,t.width=Math.floor(e*pe),t.height=Math.floor(n*pe),r===!0&&(t.style.width=e+`px`,t.style.height=n+`px`),O!==null&&O.setSize(t.width,t.height),this.setViewport(0,0,e,n))},this.getDrawingBufferSize=function(e){return e.set(ue*pe,fe*pe).floor()},this.setDrawingBufferSize=function(e,n,r){ue=e,fe=n,pe=r,t.width=Math.floor(e*r),t.height=Math.floor(n*r),O!==null&&O.setSize(t.width,t.height),this.setViewport(0,0,e,n)},this.setEffects=function(e){if(v===1009)I(`WebGLRenderer: setEffects() requires outputBufferType set to HalfFloatType or FloatType.`);else{if(e){for(let t=0;t<e.length;t++)if(e[t].isOutputPass===!0){N(`WebGLRenderer: OutputPass is not needed in setEffects(). Tone mapping and color space conversion are applied automatically.`);break}}O.setEffects(e||[])}},this.getCurrentViewport=function(e){return e.copy(oe)},this.getViewport=function(e){return e.copy(ge)},this.setViewport=function(e,t,n,r){e.isVector4?ge.set(e.x,e.y,e.z,e.w):ge.set(e,t,n,r),V.viewport(oe.copy(ge).multiplyScalar(mt()).round())},this.getScissor=function(e){return e.copy(_e)},this.setScissor=function(e,t,n,r){e.isVector4?_e.set(e.x,e.y,e.z,e.w):_e.set(e,t,n,r),V.scissor(se.copy(_e).multiplyScalar(mt()).round())},this.getScissorTest=function(){return et},this.setScissorTest=function(e){V.setScissorTest(et=e)},this.setOpaqueSort=function(e){me=e},this.setTransparentSort=function(e){he=e},this.getClearColor=function(e){return e.copy(tr.getClearColor())},this.setClearColor=function(){tr.setClearColor(...arguments)},this.getClearAlpha=function(){return tr.getClearAlpha()},this.setClearAlpha=function(){tr.setClearAlpha(...arguments)},this.clear=function(e=!0,t=!0,n=!0){let r=0;if(e){let e=!1;if(F!==null){let t=F.texture.format;e=y.has(t)}if(e){let e=F.texture.type,t=b.has(e),n=tr.getClearColor(),r=tr.getClearAlpha(),i=n.r,a=n.g,o=n.b;t?(x[0]=i,x[1]=a,x[2]=o,x[3]=r,z.clearBufferuiv(z.COLOR,0,x)):(S[0]=i,S[1]=a,S[2]=o,S[3]=r,z.clearBufferiv(z.COLOR,0,S))}else r|=z.COLOR_BUFFER_BIT}t&&(r|=z.DEPTH_BUFFER_BIT,this.state.buffers.depth.setMask(!0)),n&&(r|=z.STENCIL_BUFFER_BIT,this.state.buffers.stencil.setMask(0xffffffff)),r!==0&&z.clear(r)},this.clearColor=function(){this.clear(!0,!1,!1)},this.clearDepth=function(){this.clear(!1,!0,!1)},this.clearStencil=function(){this.clear(!1,!1,!0)},this.setNodesHandler=function(e){e.setRenderer(this),j=e},this.dispose=function(){t.removeEventListener(`webglcontextlost`,W,!1),t.removeEventListener(`webglcontextrestored`,pr,!1),t.removeEventListener(`webglcontextcreationerror`,mr,!1),O!==null&&O.dispose(),tr.dispose(),hn.dispose(),gn.dispose(),U.dispose(),H.dispose(),on.dispose(),dn.dispose(),un.dispose(),sr.dispose(),cr.dispose(),fn.dispose(),fr.dispose(),fr.removeEventListener(`sessionstart`,ti),fr.removeEventListener(`sessionend`,ni),ri.stop()};function W(e){e.preventDefault(),an(`WebGLRenderer: Context Lost.`),A=!0}function pr(){an(`WebGLRenderer: Context Restored.`),A=!1;let e=nn.autoReset,t=er.enabled,n=er.autoUpdate,r=er.needsUpdate,i=er.type;ur(),nn.autoReset=e,er.enabled=t,er.autoUpdate=n,er.needsUpdate=r,er.type=i}function mr(e){I(`WebGLRenderer: A WebGL context could not be created. Reason: `,e.statusMessage)}function hr(e){let t=e.target;t.removeEventListener(`dispose`,hr),function(e){(function(e){let t=H.get(e).programs;t!==void 0&&(t.forEach(function(e){fn.releaseProgram(e)}),e.isShaderMaterial||e.isNodeMaterial)&&fn.releaseShaderCache(e)})(e),H.remove(e)}(t)}this.renderBufferDirect=function(e,t,n,r,i,a){t===null&&(t=ft);let o=i.isMesh&&i.matrixWorld.determinantAffine()<0,s=pi(e,t,n,r,i);V.setMaterial(r,o);let c=n.index,l=1;if(r.wireframe===!0){if((c=un.getWireframeAttribute(n))===void 0)return;l=2}let u=n.drawRange,d=n.attributes.position,f=u.start*l,p=(u.start+u.count)*l;a!==null&&(f=Math.max(f,a.start*l),p=Math.min(p,(a.start+a.count)*l)),c===null?d!=null&&(f=Math.max(f,0),p=Math.min(p,d.count)):(f=Math.max(f,0),p=Math.min(p,c.count));let m=p-f;if(m<0||m===1/0)return;sr.setup(i,r,s,n,c);let h,g=rr;if(c!==null&&(h=cn.get(c),(g=ir).setIndex(h)),i.isMesh)r.wireframe===!0?(V.setLineWidth(r.wireframeLinewidth*mt()),g.setMode(z.LINES)):g.setMode(z.TRIANGLES);else if(i.isLine){let e=r.linewidth;e===void 0&&(e=1),V.setLineWidth(e*mt()),i.isLineSegments?g.setMode(z.LINES):i.isLineLoop?g.setMode(z.LINE_LOOP):g.setMode(z.LINE_STRIP)}else i.isPoints?g.setMode(z.POINTS):i.isSprite&&g.setMode(z.TRIANGLES);if(i.isBatchedMesh){if(B.get(`WEBGL_multi_draw`))g.renderMultiDraw(i._multiDrawStarts,i._multiDrawCounts,i._multiDrawCount);else{let e=i._multiDrawStarts,t=i._multiDrawCounts,n=i._multiDrawCount,a=c?cn.get(c).bytesPerElement:1,o=H.get(r).currentProgram.getUniforms();for(let r=0;r<n;r++)o.setValue(z,`_gl_DrawID`,r),g.render(e[r]/a,t[r])}}else if(i.isInstancedMesh)g.renderInstances(f,m,i.count);else if(n.isInstancedBufferGeometry){let e=n._maxInstanceCount===void 0?1/0:n._maxInstanceCount,t=Math.min(n.instanceCount,e);g.renderInstances(f,m,t)}else g.render(f,m)};function gr(e,t,n,r){j!==null&&e.isNodeMaterial&&j.setObject(r,e),rt===!0&&_n.setState(e,n,!1),e.transparent===!0&&e.side===2&&e.forceSinglePass===!1?(e.side=1,e.needsUpdate=!0,ci(e,t,r),e.side=0,e.needsUpdate=!0,ci(e,t,r),e.side=2):ci(e,t,r)}this.compile=function(e,t,n=null){n===null&&(n=e),j!==null&&j.renderStart(e,t,n),T=gn.get(n),T.init(t),D.push(T),n.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(T.pushLight(e),e.castShadow&&T.pushShadow(e))}),e!==n&&e.traverseVisible(function(e){e.isLight&&e.layers.test(t.layers)&&(T.pushLight(e),e.castShadow&&T.pushShadow(e))}),T.setupLights(),j!==null&&j.updateLights(T.state.lightsArray),it=this.localClippingEnabled,(rt=_n.init(this.clippingPlanes,it))===!0&&_n.setGlobalState(this.clippingPlanes,t),j!==null&&er.render(T.state.shadowsArray,n,t);let r=new Set;return e.traverse(function(e){if(!(e.isMesh||e.isPoints||e.isLine||e.isSprite))return;let i=e.material;if(i){if(Array.isArray(i))for(let a=0;a<i.length;a++){let o=i[a];gr(o,n,t,e),r.add(o)}else gr(i,n,t,e),r.add(i)}}),T=D.pop(),j!==null&&j.renderEnd(),r},this.compileAsync=function(e,t,n=null){let r=this.compile(e,t,n);return new Promise(t=>{function n(){r.forEach(function(e){let t=H.get(e).currentProgram;(t===void 0||t.isReady())&&r.delete(e)}),r.size===0?t(e):setTimeout(n,10)}B.get(`KHR_parallel_shader_compile`)===null?setTimeout(n,10):n()})};let _r=null;function ti(){ri.stop()}function ni(){ri.start()}let ri=new di;ri.setAnimationLoop(function(e){_r&&_r(e)}),typeof self<`u`&&ri.setContext(self),this.setAnimationLoop=function(e){_r=e,fr.setAnimationLoop(e),e===null?ri.stop():ri.start()},fr.addEventListener(`sessionstart`,ti),fr.addEventListener(`sessionend`,ni),this.render=function(e,t){if(t!==void 0&&t.isCamera!==!0){I(`WebGLRenderer.render: camera is not an instance of THREE.Camera.`);return}if(A===!0)return;j!==null&&j.renderStart(e,t);let n=fr.enabled===!0&&fr.isPresenting===!0,r=O!==null&&(F===null||n)&&O.begin(k,F);if(e.matrixWorldAutoUpdate===!0&&e.updateMatrixWorld(),t.parent===null&&t.matrixWorldAutoUpdate===!0&&t.updateMatrixWorld(),fr.enabled===!0&&fr.isPresenting===!0&&(O===null||O.isCompositing()===!1)&&(fr.cameraAutoUpdate===!0&&fr.updateCamera(t),t=fr.getCamera()),e.isScene===!0&&e.onBeforeRender(k,e,t,F),T=gn.get(e,D.length),T.init(t),T.state.textureUnits=U.getTextureUnits(),D.push(T),at.multiplyMatrices(t.projectionMatrix,t.matrixWorldInverse),t.isArrayCamera?nt.setFromArrayCamera(t):tt.setFromProjectionMatrix(at,ei,t.reversedDepth),it=this.localClippingEnabled,rt=_n.init(this.clippingPlanes,it),w=hn.get(e,E.length),w.init(),E.push(w),this.info.render.frame++,fr.enabled===!0&&fr.isPresenting===!0){let e=k.xr.getDepthSensingMesh();e!==null&&ii(e,t,-1/0,k.sortObjects)}ii(e,t,0,k.sortObjects),w.finish(),j!==null&&j.updateLights(T.state.lightsArray),k.sortObjects===!0&&w.sort(me,he),(pt=fr.enabled===!1||fr.isPresenting===!1||fr.hasDepthSensing()===!1)&&tr.addToRenderList(w,e),this.info.autoReset===!0&&this.info.reset(),rt===!0&&_n.beginShadows();let i=T.state.shadowsArray;if(er.render(i,e,t),rt===!0&&_n.endShadows(),(r&&O.hasRenderPass())===!1){let n=w.opaque,r=w.transmissive;if(T.setupLights(),t.isArrayCamera){let i=t.cameras;if(r.length>0)for(let t=0,a=i.length;t<a;t++)oi(n,r,e,i[t]);pt&&tr.render(e);for(let t=0,n=i.length;t<n;t++){let n=i[t];ai(w,e,n,n.viewport)}}else r.length>0&&oi(n,r,e,t),pt&&tr.render(e),ai(w,e,t)}F!==null&&re===0&&(U.updateMultisampleRenderTarget(F),U.updateRenderTargetMipmap(F)),r&&O.end(k),e.isScene===!0&&e.onAfterRender(k,e,t),sr.resetDefaultState(),ie=-1,ae=null,D.pop(),D.length>0?(T=D[D.length-1],U.setTextureUnits(T.state.textureUnits),rt===!0&&_n.setGlobalState(k.clippingPlanes,T.state.camera)):T=null,E.pop(),w=E.length>0?E[E.length-1]:null,j!==null&&j.renderEnd()};function ii(e,t,n,r){if(e.visible===!1)return;if(e.layers.test(t.layers)){if(e.isGroup)n=e.renderOrder;else if(e.isLOD)e.autoUpdate===!0&&e.update(t);else if(e.isLight)T.pushLight(e),e.castShadow&&T.pushShadow(e);else if(e.isSprite){let i=t.isArrayCamera?nt:tt;if(!e.frustumCulled||e.intersectsFrustum(i)){r&&dt.setFromMatrixPosition(e.matrixWorld).applyMatrix4(at);let i=dn.update(e),a=e.material;a.visible&&w.push(e,i,a,n,dt.z,null,t)}}else if(e.isMesh||e.isLine||e.isPoints){let i=t.isArrayCamera?nt:tt;if(!e.frustumCulled||e.intersectsFrustum(i)){let i=dn.update(e),a=e.material;if(r&&(e.boundingSphere===void 0?(i.boundingSphere===null&&i.computeBoundingSphere(),dt.copy(i.boundingSphere.center)):(e.boundingSphere===null&&e.computeBoundingSphere(),dt.copy(e.boundingSphere.center)),dt.applyMatrix4(e.matrixWorld).applyMatrix4(at)),Array.isArray(a)){let r=i.groups;for(let o=0,s=r.length;o<s;o++){let s=r[o],c=a[s.materialIndex];c&&c.visible&&w.push(e,i,c,n,dt.z,s,t)}}else a.visible&&w.push(e,i,a,n,dt.z,null,t)}}}let i=e.children;for(let e=0,a=i.length;e<a;e++)ii(i[e],t,n,r)}function ai(e,t,n,r){let{opaque:i,transmissive:a,transparent:o}=e;T.setupLightsView(n),rt===!0&&_n.setGlobalState(k.clippingPlanes,n),r&&V.viewport(oe.copy(r)),i.length>0&&K(i,t,n),a.length>0&&K(a,t,n),o.length>0&&K(o,t,n),V.buffers.depth.setTest(!0),V.buffers.depth.setMask(!0),V.buffers.color.setMask(!0),V.setPolygonOffset(!1)}function oi(e,t,n,r){if((n.isScene===!0?n.overrideMaterial:null)!==null)return;if(T.state.transmissionRenderTarget[r.id]===void 0){let e=B.has(`EXT_color_buffer_half_float`)||B.has(`EXT_color_buffer_float`);T.state.transmissionRenderTarget[r.id]=new st(1,1,{generateMipmaps:!0,type:e?gt:lt,minFilter:ct,samples:Math.max(4,en.samples),stencilBuffer:i,resolveDepthBuffer:!1,resolveStencilBuffer:!1,storeMultisampledDepthBuffer:!1,storeMultisampledStencilBuffer:!1,colorSpace:o.workingColorSpace})}let a=T.state.transmissionRenderTarget[r.id],s=r.viewport||oe;a.setSize(s.z*k.transmissionResolutionScale,s.w*k.transmissionResolutionScale);let c=k.getRenderTarget(),l=k.getActiveCubeFace(),u=k.getActiveMipmapLevel();k.setRenderTarget(a),k.getClearColor(le),(L=k.getClearAlpha())<1&&k.setClearColor(0xffffff,.5),k.clear(),pt&&tr.render(n);let d=k.toneMapping;k.toneMapping=0;let f=r.viewport;if(r.viewport!==void 0&&(r.viewport=void 0),T.setupLightsView(r),rt===!0&&_n.setGlobalState(k.clippingPlanes,r),K(e,n,r),U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a),B.has(`WEBGL_multisampled_render_to_texture`)===!1){let e=!1;for(let i=0,a=t.length;i<a;i++){let{object:a,geometry:o,material:s,group:c}=t[i];if(s.side===2&&a.layers.test(r.layers)){let t=s.side;s.side=1,s.needsUpdate=!0,q(a,n,r,o,s,c),s.side=t,s.needsUpdate=!0,e=!0}}e===!0&&(U.updateMultisampleRenderTarget(a),U.updateRenderTargetMipmap(a))}k.setRenderTarget(c,l,u),k.setClearColor(le,L),f!==void 0&&(r.viewport=f),k.toneMapping=d}function K(e,t,n){let r=t.isScene===!0?t.overrideMaterial:null;for(let i=0,a=e.length;i<a;i++){let a=e[i],{object:o,geometry:s,group:c}=a,l=a.material;l.allowOverride===!0&&r!==null&&(l=r),o.layers.test(n.layers)&&q(o,t,n,s,l,c)}}function q(e,t,n,r,i,a){j!==null&&i.isNodeMaterial&&j.setObject(e,i),e.onBeforeRender(k,t,n,r,i,a),e.modelViewMatrix.multiplyMatrices(n.matrixWorldInverse,e.matrixWorld),e.normalMatrix.getNormalMatrix(e.modelViewMatrix),i.onBeforeRender(k,t,n,r,e,a),i.transparent===!0&&i.side===2&&i.forceSinglePass===!1?(i.side=1,i.needsUpdate=!0,k.renderBufferDirect(n,t,r,i,e,a),i.side=0,i.needsUpdate=!0,k.renderBufferDirect(n,t,r,i,e,a),i.side=2):k.renderBufferDirect(n,t,r,i,e,a),e.onAfterRender(k,t,n,r,i,a)}function si(e){let t=0;for(let n of e)n.texture!==null&&t++;return t}function ci(e,t,n){t.isScene!==!0&&(t=ft);let r=H.get(e),i=T.state.lights,a=T.state.shadowsArray,o=i.state.version,s=fn.getParameters(e,i.state,a,t,n,T.state.lightProbeGridArray),c=fn.getProgramCacheKey(s),l=r.programs;r.environment=e.isMeshStandardMaterial||e.isMeshLambertMaterial||e.isMeshPhongMaterial?t.environment:null,r.fog=t.fog;let u=e.isMeshStandardMaterial||e.isMeshLambertMaterial&&!e.envMap||e.isMeshPhongMaterial&&!e.envMap;r.envMap=on.get(e.envMap||r.environment,u),r.envMapRotation=r.environment!==null&&e.envMap===null?t.environmentRotation:e.envMapRotation,l===void 0&&(e.addEventListener(`dispose`,hr),l=new Map,r.programs=l,r.programVariants=new Map);let d=l.get(c);if(d!==void 0){if(r.currentProgram===d&&r.lightsStateVersion===o)return J(e,s),d}else s.uniforms=fn.getUniforms(e),j!==null&&e.isNodeMaterial&&j.build(e,n,s),e.onBeforeCompile(s,k),d=fn.acquireProgram(s,c),l.set(c,d),r.uniforms=s.uniforms;let f=r.uniforms;return(!e.isShaderMaterial&&!e.isRawShaderMaterial||e.clipping===!0)&&(f.clippingPlanes=_n.uniform),J(e,s),r.needsLights=e.isMeshLambertMaterial||e.isMeshToonMaterial||e.isMeshPhongMaterial||e.isMeshStandardMaterial||e.isShadowMaterial||e.isShaderMaterial&&e.lights===!0,r.lightsStateVersion=o,r.needsLights&&(f.ambientLightColor.value=i.state.ambient,f.sunLights.value=i.state.sun,f.sunLightShadows.value=i.state.sunShadow,f.directionalLights.value=i.state.directional,f.directionalLightShadows.value=i.state.directionalShadow,f.spotLights.value=i.state.spot,f.spotLightShadows.value=i.state.spotShadow,f.rectAreaLights.value=i.state.rectArea,f.ltc_1.value=i.state.rectAreaLTC1,f.ltc_2.value=i.state.rectAreaLTC2,f.pointLights.value=i.state.point,f.pointLightShadows.value=i.state.pointShadow,f.hemisphereLights.value=i.state.hemi,f.sunShadowMatrix.value=i.state.sunShadowMatrix,f.sunShadowCascade.value=i.state.sunShadowCascade,f.directionalShadowMatrix.value=i.state.directionalShadowMatrix,f.spotLightMatrix.value=i.state.spotLightMatrix,f.spotLightMap.value=i.state.spotLightMap,f.pointShadowMatrix.value=i.state.pointShadowMatrix),r.numLightProbeGrids=si(T.state.lightProbeGridArray),r.currentProgram=d,r.uniformsList=null,d}function li(e,t,n,r,i){let a=H.get(e),o=a.currentProgram.id+`,`+r+`,`+i,s=a.programVariants.get(o);return s===void 0?(s=ci(e,t,n),a.programVariants.set(o,s)):(a.currentProgram=s,a.uniformsList=null,a.outputColorSpace=r,a.toneMapping=i),s}function ui(e){if(e.uniformsList===null){let t=e.currentProgram.getUniforms();e.uniformsList=lu.seqWithValue(t.seq,e.uniforms)}return e.uniformsList}function J(e,t){let n=H.get(e);n.outputColorSpace=t.outputColorSpace,n.batching=t.batching,n.batchingColor=t.batchingColor,n.instancing=t.instancing,n.instancingColor=t.instancingColor,n.instancingMorph=t.instancingMorph,n.skinning=t.skinning,n.morphTargets=t.morphTargets,n.morphNormals=t.morphNormals,n.morphColors=t.morphColors,n.morphTargetsCount=t.morphTargetsCount,n.numClippingPlanes=t.numClippingPlanes,n.numIntersection=t.numClipIntersection,n.vertexAlphas=t.vertexAlphas,n.vertexTangents=t.vertexTangents,n.toneMapping=t.toneMapping}function pi(e,t,n,r,i){t.isScene!==!0&&(t=ft),U.resetTextureUnits();let a=t.fog,s=r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial?t.environment:null,c=F===null?k.outputColorSpace:F.isXRRenderTarget===!0?F.texture.colorSpace:o.workingColorSpace,l=r.isMeshStandardMaterial||r.isMeshLambertMaterial&&!r.envMap||r.isMeshPhongMaterial&&!r.envMap,u=on.get(r.envMap||s,l),d=r.vertexColors===!0&&!!n.attributes.color&&n.attributes.color.itemSize===4,f=!!n.attributes.tangent&&(!!r.normalMap||r.anisotropy>0),p=!!n.morphAttributes.position,m=!!n.morphAttributes.normal,h=!!n.morphAttributes.color,g=0;r.toneMapped&&(F===null||F.isXRRenderTarget===!0)&&(g=k.toneMapping);let _=n.morphAttributes.position||n.morphAttributes.normal||n.morphAttributes.color,v=_===void 0?0:_.length,y=H.get(r),b=T.state.lights;if(rt===!0&&(it===!0||e!==ae)){let t=e===ae&&r.id===ie;_n.setState(r,e,t)}let x=!1,S=!1;r.version===y.__version?y.needsLights&&y.lightsStateVersion!==b.state.version||i.isBatchedMesh&&y.batching===!1||!i.isBatchedMesh&&y.batching===!0||i.isBatchedMesh&&y.batchingColor===!0&&i._colorsTexture===null||i.isBatchedMesh&&y.batchingColor===!1&&i._colorsTexture!==null||i.isInstancedMesh&&y.instancing===!1||!i.isInstancedMesh&&y.instancing===!0||i.isSkinnedMesh&&y.skinning===!1||!i.isSkinnedMesh&&y.skinning===!0||i.isInstancedMesh&&y.instancingColor===!0&&i.instanceColor===null||i.isInstancedMesh&&y.instancingColor===!1&&i.instanceColor!==null||i.isInstancedMesh&&y.instancingMorph===!0&&i.morphTexture===null||i.isInstancedMesh&&y.instancingMorph===!1&&i.morphTexture!==null?x=!0:y.envMap===u?r.fog===!0&&y.fog!==a||y.numClippingPlanes!==void 0&&(y.numClippingPlanes!==_n.numPlanes||y.numIntersection!==_n.numIntersection)?x=!0:y.vertexAlphas===d&&y.vertexTangents===f&&y.morphTargets===p&&y.morphNormals===m&&y.morphColors===h&&y.morphTargetsCount===v&&y.numLightProbeGrids===si(T.state.lightProbeGridArray)?(y.outputColorSpace!==c||y.toneMapping!==g)&&(S=!0):x=!0:x=!0:(x=!0,y.__version=r.version);let w=y.currentProgram;(x===!0||S===!0)&&(w=S===!0?li(r,t,i,c,g):ci(r,t,i),j&&r.isNodeMaterial&&j.onUpdateProgram(r,w,y));let E=!1,D=!1,O=!1,A=w.getUniforms(),M=y.uniforms;if(V.useProgram(w.program)&&(O=D=E=!0),r.id!==ie&&(ie=r.id,D=!0),E||ae!==e){V.buffers.depth.getReversed()&&e.reversedDepth!==!0&&(e._reversedDepth=!0,e.updateProjectionMatrix()),A.setValue(z,`projectionMatrix`,e.projectionMatrix),A.setValue(z,`viewMatrix`,e.matrixWorldInverse);let t=A.map.cameraPosition;t!==void 0&&t.setValue(z,ot.setFromMatrixPosition(e.matrixWorld)),en.logarithmicDepthBuffer&&A.setValue(z,`logDepthBufFC`,2/(Math.log(e.far+1)/Math.LN2)),(r.isMeshPhongMaterial||r.isMeshToonMaterial||r.isMeshLambertMaterial||r.isMeshBasicMaterial||r.isMeshStandardMaterial||r.isShaderMaterial)&&A.setValue(z,`isOrthographic`,e.isOrthographicCamera===!0),ae!==e&&(ae=e,O=D=!0)}if(y.needsLights&&(b.state.sunShadowMap.length>0&&A.setValue(z,`sunShadowMap`,b.state.sunShadowMap,U),b.state.directionalShadowMap.length>0&&A.setValue(z,`directionalShadowMap`,b.state.directionalShadowMap,U),b.state.spotShadowMap.length>0&&A.setValue(z,`spotShadowMap`,b.state.spotShadowMap,U),b.state.pointShadowMap.length>0&&A.setValue(z,`pointShadowMap`,b.state.pointShadowMap,U)),i.isSkinnedMesh){A.setOptional(z,i,`bindMatrix`),A.setOptional(z,i,`bindMatrixInverse`);let e=i.skeleton;e&&(e.boneTexture===null&&e.computeBoneTexture(),A.setValue(z,`boneTexture`,e.boneTexture,U))}i.isBatchedMesh&&(A.setOptional(z,i,`batchingTexture`),A.setValue(z,`batchingTexture`,i._matricesTexture,U),A.setOptional(z,i,`batchingIdTexture`),A.setValue(z,`batchingIdTexture`,i._indirectTexture,U),A.setOptional(z,i,`batchingColorTexture`),i._colorsTexture!==null&&A.setValue(z,`batchingColorTexture`,i._colorsTexture,U));let N=n.morphAttributes;if((N.position!==void 0||N.normal!==void 0||N.color!==void 0)&&nr.update(i,n,w),(D||y.receiveShadow!==i.receiveShadow)&&(y.receiveShadow=i.receiveShadow,A.setValue(z,`receiveShadow`,i.receiveShadow)),(r.isMeshStandardMaterial||r.isMeshLambertMaterial||r.isMeshPhongMaterial)&&r.envMap===null&&t.environment!==null&&(M.envMapIntensity.value=t.environmentIntensity),M.dfgLUT!==void 0&&(M.dfgLUT.value=tm()),D){if(A.setValue(z,`toneMappingExposure`,k.toneMappingExposure),y.needsLights&&mi(M,O),a&&r.fog===!0&&pn.refreshFogUniforms(M,a),pn.refreshMaterialUniforms(M,r,pe,fe,T.state.transmissionRenderTarget[e.id]),y.needsLights&&y.numLightProbeGrids>0){let e=C,t=0;for(let n of T.state.lightProbeGridArray)n.texture!==null&&(e.textures[t]=n.texture,e.min[t]=n.boundingBox.min,e.max[t]=n.boundingBox.max,e.resolution[t]=n.resolution,e.intensity[t]=n.intensity,t++);for(let n in e)e[n].length=t;M.probesSH.value=e.textures,M.probesMin.value=e.min,M.probesMax.value=e.max,M.probesResolution.value=e.resolution,M.probesIntensity.value=e.intensity}lu.upload(z,ui(y),M,U)}if(r.isShaderMaterial&&r.uniformsNeedUpdate===!0&&(lu.upload(z,ui(y),M,U),r.uniformsNeedUpdate=!1),r.isSpriteMaterial&&A.setValue(z,`center`,i.center),A.setValue(z,`modelViewMatrix`,i.modelViewMatrix),A.setValue(z,`normalMatrix`,i.normalMatrix),A.setValue(z,`modelMatrix`,i.matrixWorld),r.uniformsGroups!==void 0){let e=r.uniformsGroups;for(let t=0,n=e.length;t<n;t++){let n=e[t];cr.update(n,w),cr.bind(n,w)}}return w}function mi(e,t){e.ambientLightColor.needsUpdate=t,e.sunLights.needsUpdate=t,e.sunLightShadows.needsUpdate=t,e.directionalLights.needsUpdate=t,e.directionalLightShadows.needsUpdate=t,e.pointLights.needsUpdate=t,e.pointLightShadows.needsUpdate=t,e.spotLights.needsUpdate=t,e.spotLightShadows.needsUpdate=t,e.rectAreaLights.needsUpdate=t,e.hemisphereLights.needsUpdate=t}this.getActiveCubeFace=function(){return ne},this.getActiveMipmapLevel=function(){return re},this.getRenderTarget=function(){return F},this.setRenderTargetTextures=function(e,t,n){let r=H.get(e);r.__autoAllocateDepthBuffer=e.resolveDepthBuffer===!1,r.__autoAllocateDepthBuffer===!1&&(r.__useRenderToTexture=!1),H.get(e.texture).__webglTexture=t,H.get(e.depthTexture).__webglTexture=r.__autoAllocateDepthBuffer?void 0:n,r.__hasExternalTextures=!0},this.setRenderTargetFramebuffer=function(e,t){let n=H.get(e);n.__webglFramebuffer=t,n.__useDefaultFramebuffer=t===void 0},this.setRenderTarget=function(e,t=0,n=0){F=e,ne=t,re=n;let r=null,i=!1,a=!1;if(e){let o=H.get(e);if(o.__useDefaultFramebuffer!==void 0){V.bindFramebuffer(z.FRAMEBUFFER,o.__webglFramebuffer),oe.copy(e.viewport),se.copy(e.scissor),ce=e.scissorTest,V.viewport(oe),V.scissor(se),V.setScissorTest(ce),ie=-1;return}if(o.__webglFramebuffer===void 0)U.setupRenderTarget(e);else if(o.__hasExternalTextures)U.rebindTextures(e,H.get(e.texture).__webglTexture,H.get(e.depthTexture).__webglTexture);else if(e.depthBuffer){let t=e.depthTexture;if(o.__boundDepthTexture!==t){if(t!==null&&H.has(t)&&(e.width!==t.image.width||e.height!==t.image.height))throw Error(`THREE.WebGLRenderer: Attached DepthTexture is initialized to the incorrect size.`);U.setupDepthRenderbuffer(e)}}let s=e.texture;(s.isData3DTexture||s.isDataArrayTexture||s.isCompressedArrayTexture)&&(a=!0);let c=H.get(e).__webglFramebuffer;e.isWebGLCubeRenderTarget?(r=Array.isArray(c[t])?c[t][n]:c[t],i=!0):r=e.samples>0&&U.useMultisampledRTT(e)===!1?H.get(e).__webglMultisampledFramebuffer:Array.isArray(c)?c[n]:c,oe.copy(e.viewport),se.copy(e.scissor),ce=e.scissorTest}else oe.copy(ge).multiplyScalar(pe).round(),se.copy(_e).multiplyScalar(pe).round(),ce=et;if(n!==0&&(r=P),V.bindFramebuffer(z.FRAMEBUFFER,r)&&V.drawBuffers(e,r),V.viewport(oe),V.scissor(se),V.setScissorTest(ce),i){let r=H.get(e.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_CUBE_MAP_POSITIVE_X+t,r.__webglTexture,n)}else if(a){let r=t;for(let t=0;t<e.textures.length;t++){let i=H.get(e.textures[t]);z.framebufferTextureLayer(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0+t,i.__webglTexture,n,r)}}else if(e!==null&&n!==0){let t=H.get(e.texture);z.framebufferTexture2D(z.FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,t.__webglTexture,n)}ie=-1};function hi(e){let t=H.get(e);return(t.__readFormat!==e.format||t.__readType!==e.type)&&(t.__readFormat=e.format,t.__readType=e.type,t.__formatReadable=en.textureFormatReadable(e.format),t.__typeReadable=en.textureTypeReadable(e.type)),t}this.readRenderTargetPixels=function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget)){I(`WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);return}let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){let o=V.getBoundFramebuffer(z.READ_FRAMEBUFFER);V.bindFramebuffer(z.READ_FRAMEBUFFER,c);try{let o=e.textures[s],c=o.format,l=o.type;e.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+s);let u=hi(o);if(u.__formatReadable===!1){I(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in RGBA or implementation defined format.`);return}if(u.__typeReadable===!1){I(`WebGLRenderer.readRenderTargetPixels: renderTarget is not in UnsignedByteType or implementation defined type.`);return}t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i&&z.readPixels(t,n,r,i,or.convert(c),or.convert(l),a)}finally{V.bindFramebuffer(z.READ_FRAMEBUFFER,o)}}},this.readRenderTargetPixelsAsync=async function(e,t,n,r,i,a,o,s=0){if(!(e&&e.isWebGLRenderTarget))throw Error(`THREE.WebGLRenderer.readRenderTargetPixels: renderTarget is not THREE.WebGLRenderTarget.`);let c=H.get(e).__webglFramebuffer;if(e.isWebGLCubeRenderTarget&&o!==void 0&&(c=c[o]),Array.isArray(c)&&(c=c[0]),c){if(t>=0&&t<=e.width-r&&n>=0&&n<=e.height-i){let o=V.getBoundFramebuffer(z.READ_FRAMEBUFFER);V.bindFramebuffer(z.READ_FRAMEBUFFER,c);let l=e.textures[s],u=l.format,d=l.type;e.textures.length>1&&z.readBuffer(z.COLOR_ATTACHMENT0+s);let f=hi(l);if(f.__formatReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in RGBA or implementation defined format.`);if(f.__typeReadable===!1)throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: renderTarget is not in UnsignedByteType or implementation defined type.`);let p=z.createBuffer();z.bindBuffer(z.PIXEL_PACK_BUFFER,p),z.bufferData(z.PIXEL_PACK_BUFFER,a.byteLength,z.STREAM_READ),z.readPixels(t,n,r,i,or.convert(u),or.convert(d),0),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),V.bindFramebuffer(z.READ_FRAMEBUFFER,o);let m=z.fenceSync(z.SYNC_GPU_COMMANDS_COMPLETE,0);return z.flush(),await rn(z,m,4),z.bindBuffer(z.PIXEL_PACK_BUFFER,p),z.getBufferSubData(z.PIXEL_PACK_BUFFER,0,a),z.bindBuffer(z.PIXEL_PACK_BUFFER,null),z.deleteBuffer(p),z.deleteSync(m),a}throw Error(`THREE.WebGLRenderer.readRenderTargetPixelsAsync: requested read bounds are out of range.`)}},this.copyFramebufferToTexture=function(e,t=null,n=0){let r=2**-n,i=Math.floor(e.image.width*r),a=Math.floor(e.image.height*r),o=t===null?0:t.x,s=t===null?0:t.y;U.setTexture2D(e,0),V.activeTexture(z.TEXTURE0),z.copyTexSubImage2D(z.TEXTURE_2D,n,0,0,o,s,i,a),V.unbindTexture()},this.copyTextureToTexture=function(e,t,n=null,r=null,i=0,a=0){let o,s,c,l,u,d,f,p,m,h=e.isCompressedTexture?e.mipmaps[a]:e.image;if(n!==null)o=n.max.x-n.min.x,s=n.max.y-n.min.y,c=n.isBox3?n.max.z-n.min.z:1,l=n.min.x,u=n.min.y,d=n.isBox3?n.min.z:0;else{let t=2**-i;o=Math.floor(e.width*t),s=Math.floor(e.height*t),c=e.isDataArrayTexture?h.depth:e.isData3DTexture?Math.floor(h.depth*t):1,d=u=l=0}r===null?m=p=f=0:(f=r.x,p=r.y,m=r.z);let g=or.convert(t.format),_=or.convert(t.type),v;t.isData3DTexture?(U.setTexture3D(t,0),v=z.TEXTURE_3D):t.isDataArrayTexture||t.isCompressedArrayTexture?(U.setTexture2DArray(t,0),v=z.TEXTURE_2D_ARRAY):(U.setTexture2D(t,0),v=z.TEXTURE_2D),V.activeTexture(z.TEXTURE0),V.pixelStorei(z.UNPACK_FLIP_Y_WEBGL,t.flipY),V.pixelStorei(z.UNPACK_PREMULTIPLY_ALPHA_WEBGL,t.premultiplyAlpha),V.pixelStorei(z.UNPACK_ALIGNMENT,t.unpackAlignment);let y=V.getParameter(z.UNPACK_ROW_LENGTH),b=V.getParameter(z.UNPACK_IMAGE_HEIGHT),x=V.getParameter(z.UNPACK_SKIP_PIXELS),S=V.getParameter(z.UNPACK_SKIP_ROWS),C=V.getParameter(z.UNPACK_SKIP_IMAGES);V.pixelStorei(z.UNPACK_ROW_LENGTH,h.width),V.pixelStorei(z.UNPACK_IMAGE_HEIGHT,h.height),V.pixelStorei(z.UNPACK_SKIP_PIXELS,l),V.pixelStorei(z.UNPACK_SKIP_ROWS,u),V.pixelStorei(z.UNPACK_SKIP_IMAGES,d);let w=e.isDataArrayTexture||e.isData3DTexture,T=t.isDataArrayTexture||t.isData3DTexture;if(e.isDepthTexture){let n=H.get(e),r=H.get(t),h=H.get(n.__renderTarget),g=H.get(r.__renderTarget);V.bindFramebuffer(z.READ_FRAMEBUFFER,h.__webglFramebuffer),V.bindFramebuffer(z.DRAW_FRAMEBUFFER,g.__webglFramebuffer);for(let n=0;n<c;n++)w&&(z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,H.get(e).__webglTexture,i,d+n),z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,H.get(t).__webglTexture,a,m+n)),z.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,z.DEPTH_BUFFER_BIT,z.NEAREST);V.bindFramebuffer(z.READ_FRAMEBUFFER,null),V.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else if(i!==0||e.isRenderTargetTexture||H.has(e)){let n=H.get(e),r=H.get(t);V.bindFramebuffer(z.READ_FRAMEBUFFER,ee),V.bindFramebuffer(z.DRAW_FRAMEBUFFER,te);for(let e=0;e<c;e++)w?z.framebufferTextureLayer(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,n.__webglTexture,i,d+e):z.framebufferTexture2D(z.READ_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,n.__webglTexture,i),T?z.framebufferTextureLayer(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,r.__webglTexture,a,m+e):z.framebufferTexture2D(z.DRAW_FRAMEBUFFER,z.COLOR_ATTACHMENT0,z.TEXTURE_2D,r.__webglTexture,a),i===0?T?z.copyTexSubImage3D(v,a,f,p,m+e,l,u,o,s):z.copyTexSubImage2D(v,a,f,p,l,u,o,s):z.blitFramebuffer(l,u,l+o,u+s,f,p,f+o,p+s,z.COLOR_BUFFER_BIT,z.NEAREST);V.bindFramebuffer(z.READ_FRAMEBUFFER,null),V.bindFramebuffer(z.DRAW_FRAMEBUFFER,null)}else T?e.isDataTexture||e.isData3DTexture?z.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h.data):t.isCompressedArrayTexture?z.compressedTexSubImage3D(v,a,f,p,m,h.width,h.height,c,g,h.data):z.texSubImage3D(v,a,f,p,m,o,s,c,g,_,h):e.isDataTexture?z.texSubImage2D(z.TEXTURE_2D,a,f,p,o,s,g,_,h.data):e.isCompressedTexture?z.compressedTexSubImage2D(z.TEXTURE_2D,a,f,p,h.width,h.height,g,h.data):z.texSubImage2D(z.TEXTURE_2D,a,f,p,o,s,g,_,h);V.pixelStorei(z.UNPACK_ROW_LENGTH,y),V.pixelStorei(z.UNPACK_IMAGE_HEIGHT,b),V.pixelStorei(z.UNPACK_SKIP_PIXELS,x),V.pixelStorei(z.UNPACK_SKIP_ROWS,S),V.pixelStorei(z.UNPACK_SKIP_IMAGES,C),a===0&&t.generateMipmaps===!0&&t.mipmapsAutoUpdate===!0&&z.generateMipmap(v),V.unbindTexture()},this.initRenderTarget=function(e){H.get(e).__webglFramebuffer===void 0&&U.setupRenderTarget(e)},this.initTexture=function(e){e.isCubeTexture?U.setTextureCube(e,0):e.isData3DTexture?U.setTexture3D(e,0):e.isDataArrayTexture||e.isCompressedArrayTexture?U.setTexture2DArray(e,0):U.setTexture2D(e,0),V.unbindTexture()},this.resetState=function(){ne=0,re=0,F=null,V.reset(),sr.reset()},typeof __THREE_DEVTOOLS__<`u`&&__THREE_DEVTOOLS__.dispatchEvent(new CustomEvent(`observe`,{detail:this}))}get coordinateSystem(){return ei}get outputColorSpace(){return this._outputColorSpace}set outputColorSpace(e){this._outputColorSpace=e;let t=this.getContext();t.drawingBufferColorSpace=o._getDrawingBufferColorSpace(e),t.unpackColorSpace=o._getUnpackColorSpace()}},rm=W?1500:p?700:220,im=8,am=192,om=384,sm=class{constructor(e,t,n){this.items=n,this.g=new ft;let r=e=>t.getObjectByName(e),i=ur({map:cn(`twig_c`,!0),alphaTest:.42,side:2,roughness:.8,envMapIntensity:p?2.8:1.5});i.color.setRGB(1.5,1.62,1.1),i.onBeforeCompile=e=>{e.uniforms.uT=this.uT,e.vertexShader=`uniform float uT;
`+e.vertexShader.replace(`#include <begin_vertex>`,`vec3 transformed=position;
   #ifdef USE_INSTANCING
   vec3 ip=instanceMatrix[3].xyz;float ph=ip.x*.3+ip.z*.2;float sw=position.y*position.y*.0009;transformed.x+=sin(uT*1.1+ph)*sw+sin(uT*3.3+position.y*1.7+ph)*.018;transformed.z+=cos(uT*.9+ph)*sw;
   #endif`),e.fragmentShader=e.fragmentShader.replace(`#include <normal_fragment_begin>`,`vec3 normal=normalize(vNormal);vec3 nonPerturbedNormal=normal;`).replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
   #if NUM_DIR_LIGHTS>0
   float tr=pow(max(0.,dot(-normalize(vViewPosition),directionalLights[0].direction)),3.);reflectedLight.directDiffuse+=diffuseColor.rgb*directionalLights[0].color*vec3(1.,.9,.45)*tr*.35;
   #endif`)},this.uT={value:0};let a=e=>ur({map:cn(e,!0),roughness:.95,envMapIntensity:.7}),o={twig:i,trunk:a(`trunk_c`),bark:a(`bark_c`),sbark:a(`sbark_c`)},s=[[[[`firA_trunk0`,`trunk`],[`firA_branch0`,`bark`],[`firA_twig0`,`twig`]],[[`firA_trunk1`,`trunk`],[`firA_twig1`,`twig`]]],[[[`sapA_branch0`,`sbark`],[`sapA_twig0`,`twig`]],[[`sapA_branch1`,`sbark`],[`sapA_twig1`,`twig`]]],[[[`sapB_branch0`,`sbark`],[`sapB_twig0`,`twig`]],[[`sapB_branch1`,`sbark`],[`sapB_twig1`,`twig`]]]];this.H=[19.5,9.3,8.2],this.WD=[8.2,6.4,5.4];let c=[[34,34,34],[150,130,130]],l=e=>{let t=r(e);t.updateWorldMatrix(!0,!1);let n=t.geometry.clone();for(let e of Object.keys(n.attributes)){let t=n.attributes[e],r=new Float32Array(t.count*t.itemSize);for(let e=0;e<t.count;e++)for(let n=0;n<t.itemSize;n++)r[e*t.itemSize+n]=t.getComponent(e,n);n.setAttribute(e,new j(r,t.itemSize))}return n.applyMatrix4(t.matrixWorld),n};this.lod=s.map((e,t)=>e.map((e,n)=>e.map(([e,r])=>{let i=new V(l(e),o[r],c[n][t]);return i.count=0,i.frustumCulled=!1,i.receiveShadow=!p,this.g.add(i),i}))),this.bake(e,s,l,o),this.cell=40,this.grid=new Map,n.forEach((e,t)=>{let n=Math.floor(e.x/40)*9973+Math.floor(e.z/40),r=this.grid.get(n);r||this.grid.set(n,r=[]),r.push(t)}),this.imps(n),this.last=new R(1e9,0,0)}bake(e,t,n,r){let i=e.r,a=this.rt=new st(1536,om*3,{type:lt,generateMipmaps:!0,minFilter:ct,anisotropy:4}),o=new b,c=new s,l={};for(let e in r)l[e]=new O({uniforms:{m:{value:r[e].map}},side:2,vertexShader:`varying vec2 u;varying vec3 p;void main(){u=uv;p=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,fragmentShader:`varying vec2 u;varying vec3 p;uniform sampler2D m;void main(){vec4 c=texture2D(m,u);if(c.a<.35)discard;float ao=${e===`twig`?`mix(.62,1.08,smoothstep(.2,2.8,length(p.xz)))`:`.7`};gl_FragColor=vec4(c.rgb*ao${e===`twig`?`*vec3(.87,.91,.82)`:``},1.);}`});let u=new G;i.getClearColor(u);let d=i.getClearAlpha();i.setRenderTarget(a),i.setClearColor(1844242,0),i.clear(),i.autoClear=!1,t.forEach((e,t)=>{let r=new ft;for(let[t,i]of e[0])r.add(new f(n(t),l[i]));o.add(r);let s=this.H[t],u=this.WD[t];c.left=-u/2,c.right=u/2,c.top=s,c.bottom=0,c.near=.1,c.far=60,c.updateProjectionMatrix();for(let e=0;e<im;e++){let n=e/im*Math.PI*2;c.position.set(Math.sin(n)*25,0,Math.cos(n)*25),c.lookAt(0,0,0),a.viewport.set(e*am,t*om,am,om),a.scissor.set(e*am,t*om,am,om),a.scissorTest=!0,i.setRenderTarget(a),i.clear(!0,!0),i.render(o,c)}o.remove(r)}),a.scissorTest=!1,a.viewport.set(0,0,1536,om*3),i.setRenderTarget(null),i.autoClear=!0,i.setClearColor(u,d)}imps(e){let t=new ge(1,1);t.translate(0,.5,0);let i=ur({map:this.rt.texture,alphaTest:.4,roughness:.9,side:2,envMapIntensity:p?2.8:1.5});i.color.setRGB(1.6,1.7,1.25),this.uN={value:115},this.uS={value:new R(0,1,0)};let a=e=>t=>{t.uniforms.uN=this.uN,t.uniforms.uS=this.uS,t.vertexShader=`attribute vec4 inst;attribute vec2 kd;uniform float uN;uniform vec3 uS;
`+(e?``:`varying vec3 vNW;
`)+t.vertexShader.replace(`#include <uv_vertex>`,`vec3 ip=inst.xyz;vec3 cd=${e?`uS`:`cameraPosition-ip`};float cl=length(cd.xz);cd=vec3(cd.x/cl,0.,cd.z/cl);vec3 rt2=vec3(cd.z,0.,-cd.x);
    float an=atan(cd.x,cd.z)-kd.y;float vw=mod(floor(an/6.2831853*${im}.+.5),${im}.);
    vMapUv=vec2((uv.x+vw)/${im}.,(uv.y+kd.x)/3.);`).replace(`#include <begin_vertex>`,`float hh=kd.x<.5?19.5:kd.x<1.5?9.3:8.2;float ww=kd.x<.5?8.2:kd.x<1.5?6.4:5.4;vec3 transformed=ip+rt2*position.x*ww*inst.w+vec3(0.,position.y*hh*inst.w,0.);
    ${e?``:`if(length(cameraPosition.xz-ip.xz)<uN)transformed=vec3(0.,-9999.,0.);vNW=normalize(cd*.45+rt2*(uv.x-.5)*1.7+vec3(0.,.45,0.));`}`),e||(t.vertexShader=t.vertexShader.replace(`#include <beginnormal_vertex>`,`vec3 objectNormal=vec3(0.,1.,0.);`),t.fragmentShader=`varying vec3 vNW;
`+t.fragmentShader.replace(`#include <normal_fragment_begin>`,`vec3 normal=normalize((viewMatrix*vec4(vNW,0.)).xyz);vec3 nonPerturbedNormal=normal;`).replace(`#include <map_fragment>`,`#include <map_fragment>
     diffuseColor.a=smoothstep(.15,.6,diffuseColor.a*1.25);diffuseColor.rgb/=max(.55,sampledDiffuseColor.a);`))};i.onBeforeCompile=a(!1);let o=new on({depthPacking:n,map:this.rt.texture,alphaTest:.4,side:2});o.onBeforeCompile=a(!0);let s=new Map;e.forEach(e=>{let t=Math.floor(e.x/rm)+`,`+Math.floor(e.z/rm),n=s.get(t);n||s.set(t,n=[]),n.push(e)}),this.chunks=[];for(let e of s.values()){let n=new un;n.index=t.index,n.attributes={...t.attributes};let a=new Float32Array(e.length*4),s=new Float32Array(e.length*2),c=new r;e.forEach((e,t)=>{a.set([e.x,e.y,e.z,e.s],t*4),s.set([e.k,e.r],t*2),c.expandByPoint(new R(e.x,e.y,e.z)),c.expandByPoint(new R(e.x,e.y+22,e.z))}),n.setAttribute(`inst`,new hn(a,4)),n.setAttribute(`kd`,new hn(s,2)),n.instanceCount=e.length,n.boundingSphere=c.getBoundingSphere(new et),n.boundingBox=c;let l=new f(n,i);l.castShadow=!0,l.customDepthMaterial=o,this.g.add(l),this.chunks.push(l)}}update(e,t,n,r=`high`){this.uT.value+=t,this.uS.value.copy(n);let i={eco:0,lite:0,low:0,medium:22,high:36,ultra:50}[r],a={eco:18,lite:26,low:45,medium:80,high:110,ultra:130}[r];if((e.x-this.last.x)**2+(e.z-this.last.z)**2<9&&this.lq===r)return;this.last.copy(e),this.lq=r;let o=[[0,0,0],[0,0,0]],s=new h,c=new _n,l=new R(0,1,0),u=new R,d=new R,f=Math.floor(e.x/40),p=Math.floor(e.z/40),m=Math.ceil(a/40),g=[];for(let t=-m;t<=m;t++)for(let n=-m;n<=m;n++){let r=this.grid.get((f+t)*9973+p+n);if(r)for(let t of r){let n=this.items[t],r=Math.hypot(n.x-e.x,n.z-e.z);r<a&&g.push([r,n])}}g.sort((e,t)=>e[0]-t[0]);let _=a;for(let[e,t]of g){let n=e<i?0:1;if(n===0&&o[0][t.k]>=this.lod[t.k][0][0].instanceMatrix.count&&(n=1),n===1&&o[1][t.k]>=this.lod[t.k][1][0].instanceMatrix.count){_=Math.min(_,e);break}let r=o[n][t.k]++;s.compose(u.set(t.x,t.y,t.z),c.setFromAxisAngle(l,t.r),d.setScalar(t.s));for(let e of this.lod[t.k][n])e.setMatrixAt(r,s)}this.uN.value=_;for(let e=0;e<2;e++)for(let t=0;t<3;t++)for(let n of this.lod[t][e])n.count=o[e][t],n.visible=n.count>0,n.instanceMatrix.needsUpdate=!0}},cm={name:`CopyShader`,uniforms:{tDiffuse:{value:null},opacity:{value:1}},vertexShader:`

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


		}`},lm=class{constructor(){this.isPass=!0,this.enabled=!0,this.needsSwap=!0,this.clear=!1,this.renderToScreen=!1}setSize(){}render(){console.error(`THREE.Pass: .render() must be implemented in derived pass.`)}dispose(){}},um=new s(-1,1,1,-1,0,1),dm=new class extends P{constructor(){super(),this.setAttribute(`position`,new at([-1,3,0,-1,-1,0,3,-1,0],3)),this.setAttribute(`uv`,new at([0,2,0,0,2,0],2))}},fm=class{constructor(e){this._mesh=new f(dm,e)}dispose(){this._mesh.geometry.dispose()}render(e){e.render(this._mesh,um)}get material(){return this._mesh.material}set material(e){this._mesh.material=e}},pm=class extends lm{constructor(e,t=`tDiffuse`){super(),this.textureID=t,this.uniforms=null,this.material=null,e instanceof O?(this.uniforms=e.uniforms,this.material=e):e&&(this.uniforms=nr.clone(e.uniforms),this.material=new O({name:e.name===void 0?`unspecified`:e.name,defines:Object.assign({},e.defines),uniforms:this.uniforms,vertexShader:e.vertexShader,fragmentShader:e.fragmentShader})),this._fsQuad=new fm(this.material)}render(e,t,n){this.uniforms[this.textureID]&&(this.uniforms[this.textureID].value=n.texture),this._fsQuad.material=this.material,this.renderToScreen?(e.setRenderTarget(null),this._fsQuad.render(e)):(e.setRenderTarget(t),this.clear&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),this._fsQuad.render(e))}dispose(){this.material.dispose(),this._fsQuad.dispose()}},mm=class extends lm{constructor(e,t){super(),this.scene=e,this.camera=t,this.clear=!0,this.needsSwap=!1,this.inverse=!1}render(e,t,n){let r=e.getContext(),i=e.state,a,o;i.buffers.color.setMask(!1),i.buffers.depth.setMask(!1),i.buffers.color.setLocked(!0),i.buffers.depth.setLocked(!0),this.inverse?(a=0,o=1):(a=1,o=0),i.buffers.stencil.setTest(!0),i.buffers.stencil.setOp(r.REPLACE,r.REPLACE,r.REPLACE),i.buffers.stencil.setFunc(r.ALWAYS,a,0xffffffff),i.buffers.stencil.setClear(o),i.buffers.stencil.setLocked(!0),e.setRenderTarget(n),this.clear&&e.clear(),e.render(this.scene,this.camera),e.setRenderTarget(t),this.clear&&e.clear(),e.render(this.scene,this.camera),i.buffers.color.setLocked(!1),i.buffers.depth.setLocked(!1),i.buffers.color.setMask(!0),i.buffers.depth.setMask(!0),i.buffers.stencil.setLocked(!1),i.buffers.stencil.setFunc(r.EQUAL,1,0xffffffff),i.buffers.stencil.setOp(r.KEEP,r.KEEP,r.KEEP),i.buffers.stencil.setLocked(!0)}},hm=class extends lm{constructor(){super(),this.needsSwap=!1}render(e){e.state.buffers.stencil.setLocked(!1),e.state.buffers.stencil.setTest(!1)}},gm=class{constructor(e,t){if(this.renderer=e,this._pixelRatio=e.getPixelRatio(),t===void 0){let n=e.getSize(new B);this._width=n.width,this._height=n.height,t=new st(this._width*this._pixelRatio,this._height*this._pixelRatio,{type:gt}),t.texture.name=`EffectComposer.rt1`}else this._width=t.width,this._height=t.height;this.renderTarget1=t,this.renderTarget2=t.clone(),this.renderTarget2.texture.name=`EffectComposer.rt2`,this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2,this.renderToScreen=!0,this.passes=[],this.copyPass=new pm(cm),this.copyPass.material.blending=0,this.timer=new er}swapBuffers(){let e=this.readBuffer;this.readBuffer=this.writeBuffer,this.writeBuffer=e}addPass(e){this.passes.push(e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}insertPass(e,t){this.passes.splice(t,0,e),e.setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}removePass(e){let t=this.passes.indexOf(e);t!==-1&&this.passes.splice(t,1)}isLastEnabledPass(e){for(let t=e+1;t<this.passes.length;t++)if(this.passes[t].enabled)return!1;return!0}render(e){this.timer.update(),e===void 0&&(e=this.timer.getDelta());let t=this.renderer.getRenderTarget(),n=!1;for(let t=0,r=this.passes.length;t<r;t++){let r=this.passes[t];if(r.enabled!==!1){if(r.renderToScreen=this.renderToScreen&&this.isLastEnabledPass(t),r.render(this.renderer,this.writeBuffer,this.readBuffer,e,n),r.needsSwap){if(n){let t=this.renderer.getContext(),n=this.renderer.state.buffers.stencil;n.setFunc(t.NOTEQUAL,1,0xffffffff),this.copyPass.render(this.renderer,this.writeBuffer,this.readBuffer,e),n.setFunc(t.EQUAL,1,0xffffffff)}this.swapBuffers()}mm!==void 0&&(r instanceof mm?n=!0:r instanceof hm&&(n=!1))}}this.renderer.setRenderTarget(t)}reset(e){if(e===void 0){let t=this.renderer.getSize(new B);this._pixelRatio=this.renderer.getPixelRatio(),this._width=t.width,this._height=t.height,(e=this.renderTarget1.clone()).setSize(this._width*this._pixelRatio,this._height*this._pixelRatio)}this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.renderTarget1=e,this.renderTarget2=e.clone(),this.writeBuffer=this.renderTarget1,this.readBuffer=this.renderTarget2}setSize(e,t){this._width=e,this._height=t;let n=this._width*this._pixelRatio,r=this._height*this._pixelRatio;this.renderTarget1.setSize(n,r),this.renderTarget2.setSize(n,r);for(let e=0;e<this.passes.length;e++)this.passes[e].setSize(n,r)}setPixelRatio(e){this._pixelRatio=e,this.setSize(this._width,this._height)}dispose(){this.renderTarget1.dispose(),this.renderTarget2.dispose(),this.copyPass.dispose()}},_m=class extends lm{constructor(e,t,n=null,r=null,i=null){super(),this.scene=e,this.camera=t,this.overrideMaterial=n,this.clearColor=r,this.clearAlpha=i,this.clear=!0,this.clearDepth=!1,this.needsSwap=!1,this.isRenderPass=!0,this._oldClearColor=new G}render(e,t,n){let r=e.autoClear,i,a;e.autoClear=!1,this.overrideMaterial!==null&&(a=this.scene.overrideMaterial,this.scene.overrideMaterial=this.overrideMaterial),this.clearColor!==null&&(e.getClearColor(this._oldClearColor),e.setClearColor(this.clearColor,e.getClearAlpha())),this.clearAlpha!==null&&(i=e.getClearAlpha(),e.setClearAlpha(this.clearAlpha)),this.clearDepth==1&&e.clearDepth(),e.setRenderTarget(this.renderToScreen?null:n),this.clear===!0&&e.clear(e.autoClearColor,e.autoClearDepth,e.autoClearStencil),e.render(this.scene,this.camera),this.clearColor!==null&&e.setClearColor(this._oldClearColor),this.clearAlpha!==null&&e.setClearAlpha(i),this.overrideMaterial!==null&&(this.scene.overrideMaterial=a),e.autoClear=r}},eh={name:`LuminosityHighPassShader`,uniforms:{tDiffuse:{value:null},luminosityThreshold:{value:1},smoothWidth:{value:1},defaultColor:{value:new G(0)},defaultOpacity:{value:0}},vertexShader:`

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

		}`},th=class e extends lm{constructor(e,t=1,n,r){super(),this.strength=t,this.radius=n,this.threshold=r,this.resolution=e===void 0?new B(256,256):new B(e.x,e.y),this.clearColor=new G(0,0,0),this.needsSwap=!1,this.renderTargetsHorizontal=[],this.renderTargetsVertical=[],this.nMips=5;let i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);this.renderTargetBright=new st(i,a,{type:gt,depthBuffer:!1}),this.renderTargetBright.texture.name=`UnrealBloomPass.bright`,this.renderTargetBright.texture.generateMipmaps=!1;for(let e=0;e<this.nMips;e++){let t=new st(i,a,{type:gt,depthBuffer:!1});t.texture.name=`UnrealBloomPass.h`+e,t.texture.generateMipmaps=!1,this.renderTargetsHorizontal.push(t);let n=new st(i,a,{type:gt,depthBuffer:!1});n.texture.name=`UnrealBloomPass.v`+e,n.texture.generateMipmaps=!1,this.renderTargetsVertical.push(n),i=Math.round(i/2),a=Math.round(a/2)}let o=eh;this.highPassUniforms=nr.clone(o.uniforms),this.highPassUniforms.luminosityThreshold.value=r,this.highPassUniforms.smoothWidth.value=.01,this.materialHighPassFilter=new O({uniforms:this.highPassUniforms,vertexShader:o.vertexShader,fragmentShader:o.fragmentShader}),this.separableBlurMaterials=[];let s=[6,10,14,18,22];i=Math.round(this.resolution.x/2),a=Math.round(this.resolution.y/2);for(let e=0;e<this.nMips;e++)this.separableBlurMaterials.push(this._getSeparableBlurMaterial(s[e])),this.separableBlurMaterials[e].uniforms.invSize.value=new B(1/i,1/a),i=Math.round(i/2),a=Math.round(a/2);this.compositeMaterial=this._getCompositeMaterial(this.nMips),this.compositeMaterial.uniforms.blurTexture1.value=this.renderTargetsVertical[0].texture,this.compositeMaterial.uniforms.blurTexture2.value=this.renderTargetsVertical[1].texture,this.compositeMaterial.uniforms.blurTexture3.value=this.renderTargetsVertical[2].texture,this.compositeMaterial.uniforms.blurTexture4.value=this.renderTargetsVertical[3].texture,this.compositeMaterial.uniforms.blurTexture5.value=this.renderTargetsVertical[4].texture,this.compositeMaterial.uniforms.bloomStrength.value=t,this.compositeMaterial.uniforms.bloomRadius.value=.1;let c=[1,.8,.6,.4,.2];this.compositeMaterial.uniforms.bloomFactors.value=c,this.bloomTintColors=[new R(1,1,1),new R(1,1,1),new R(1,1,1),new R(1,1,1),new R(1,1,1)],this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,this.copyUniforms=nr.clone(cm.uniforms),this.blendMaterial=new O({uniforms:this.copyUniforms,vertexShader:cm.vertexShader,fragmentShader:cm.fragmentShader,premultipliedAlpha:!0,blending:2,depthTest:!1,depthWrite:!1,transparent:!0}),this._oldClearColor=new G,this._oldClearAlpha=1,this._basic=new re,this._fsQuad=new fm(null)}dispose(){for(let e=0;e<this.renderTargetsHorizontal.length;e++)this.renderTargetsHorizontal[e].dispose();for(let e=0;e<this.renderTargetsVertical.length;e++)this.renderTargetsVertical[e].dispose();this.renderTargetBright.dispose();for(let e=0;e<this.separableBlurMaterials.length;e++)this.separableBlurMaterials[e].dispose();this.materialHighPassFilter.dispose(),this.compositeMaterial.dispose(),this.blendMaterial.dispose(),this._basic.dispose(),this._fsQuad.dispose()}setSize(e,t){let n=Math.round(e/2),r=Math.round(t/2);this.renderTargetBright.setSize(n,r);for(let e=0;e<this.nMips;e++)this.renderTargetsHorizontal[e].setSize(n,r),this.renderTargetsVertical[e].setSize(n,r),this.separableBlurMaterials[e].uniforms.invSize.value=new B(1/n,1/r),n=Math.round(n/2),r=Math.round(r/2)}render(t,n,r,i,a){t.getClearColor(this._oldClearColor),this._oldClearAlpha=t.getClearAlpha();let o=t.autoClear;t.autoClear=!1,t.setClearColor(this.clearColor,0),a&&t.state.buffers.stencil.setTest(!1),this.renderToScreen&&(this._fsQuad.material=this._basic,this._basic.map=r.texture,t.setRenderTarget(null),t.clear(),this._fsQuad.render(t)),this.highPassUniforms.tDiffuse.value=r.texture,this.highPassUniforms.luminosityThreshold.value=this.threshold,this._fsQuad.material=this.materialHighPassFilter,t.setRenderTarget(this.renderTargetBright),t.clear(),this._fsQuad.render(t);let s=this.renderTargetBright;for(let n=0;n<this.nMips;n++)this._fsQuad.material=this.separableBlurMaterials[n],this.separableBlurMaterials[n].uniforms.colorTexture.value=s.texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionX,t.setRenderTarget(this.renderTargetsHorizontal[n]),t.clear(),this._fsQuad.render(t),this.separableBlurMaterials[n].uniforms.colorTexture.value=this.renderTargetsHorizontal[n].texture,this.separableBlurMaterials[n].uniforms.direction.value=e.BlurDirectionY,t.setRenderTarget(this.renderTargetsVertical[n]),t.clear(),this._fsQuad.render(t),s=this.renderTargetsVertical[n];this._fsQuad.material=this.compositeMaterial,this.compositeMaterial.uniforms.bloomStrength.value=this.strength,this.compositeMaterial.uniforms.bloomRadius.value=this.radius,this.compositeMaterial.uniforms.bloomTintColors.value=this.bloomTintColors,t.setRenderTarget(this.renderTargetsHorizontal[0]),t.clear(),this._fsQuad.render(t),this._fsQuad.material=this.blendMaterial,this.copyUniforms.tDiffuse.value=this.renderTargetsHorizontal[0].texture,a&&t.state.buffers.stencil.setTest(!0),this.renderToScreen?(t.setRenderTarget(null),this._fsQuad.render(t)):(t.setRenderTarget(r),this._fsQuad.render(t)),t.setClearColor(this._oldClearColor,this._oldClearAlpha),t.autoClear=o}_getSeparableBlurMaterial(e){let t=[],n=e/3;for(let r=0;r<e;r++)t.push(.39894*Math.exp(-.5*r*r/(n*n))/n);let r=[],i=[];for(let n=1;n<e;n+=2){let a=t[n],o=n+1<e?t[n+1]:0,s=a+o;r.push((n*a+(n+1)*o)/s),i.push(s)}return new O({defines:{KERNEL_PAIRS:r.length},uniforms:{colorTexture:{value:null},invSize:{value:new B(.5,.5)},direction:{value:new B(.5,.5)},centerWeight:{value:t[0]},gaussianOffsets:{value:r},gaussianWeights:{value:i}},vertexShader:`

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

				}`})}_getCompositeMaterial(e){return new O({defines:{NUM_MIPS:e},uniforms:{blurTexture1:{value:null},blurTexture2:{value:null},blurTexture3:{value:null},blurTexture4:{value:null},blurTexture5:{value:null},bloomStrength:{value:1},bloomFactors:{value:null},bloomTintColors:{value:null},bloomRadius:{value:0}},vertexShader:`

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

				}`})}};th.BlurDirectionX=new B(1,0),th.BlurDirectionY=new B(0,1);var X=2048,Z=1024,nh=(e,t)=>{let n=document.createElement(`canvas`);return n.width=e,n.height=t,[n,n.getContext(`2d`)]},rh=(e,t,n,r)=>{let i=e.createLinearGradient(0,0,0,n);for(let[e,t]of r)i.addColorStop(e,t);e.fillStyle=i,e.fillRect(0,0,t,n)},ih=(e,t,n,r,i,a)=>{for(let o of t-r<0?[0,X]:t+r>X?[0,-2048]:[0])ah(e,t+o,n,r,i,a)},ah=(e,t,n,r,i,a)=>{e.save(),e.translate(t,n),e.scale(r,i);let o=e.createRadialGradient(0,0,0,0,0,1);o.addColorStop(0,a),o.addColorStop(1,a.replace(/[\d.]+\)$/,`0)`)),e.fillStyle=o,e.fillRect(-1,-1,2,2),e.restore()};function oh(e,t,n,r){let i=r*2+8,a=e.createImageData(i,i),o=a.data,s=1/r;for(let e=0;e<i;e++)for(let t=0;t<i;t++){let n=(t-r-4)*s,a=(r+4-e)*s,c=n*n+a*a;if(c>1.09)continue;let l=(e*i+t)*4,u=Math.sqrt(Math.max(0,1-c)),d=K(n*-.62+a*.42+u*.66,0,1);if(c>1){let e=(1-q(1,1.09,c))*.55*K(-n*.7+a*.5+.35,0,1);o[l]=90,o[l+1]=150,o[l+2]=255,o[l+3]=e*255;continue}let f=n*.9+u*.44,p=a,m=u*.9-n*.44,h=ai(f*1.7+3.1,p*1.7+m*1.3+8,5),g=ai(f*3.1+m+20,p*4.4+5+ai(f*2,p*2,3),5),_=q(.05,.1,h),v=q(-.1,.25,ai(f*3+40,p*3,3)),y=q(.8,.88,Math.abs(p)+g*.12),b=q(.02,.3,g)*.92,x=(1-u)**3,S=[sh(.02,.1,.3,_,v),sh(.07,.2,.26,_,v),sh(.24,.07,.13,_,v)],C=d**.8*1.08+.006;S=S.map((e,t)=>(e+=(.92-e)*Math.max(b,y),e=e*C+[.12,.28,.62][t]*x*d*1.3,K(e,0,1)**(1/2.2)*255)),o[l]=S[0],o[l+1]=S[1],o[l+2]=S[2],o[l+3]=q(1,.985,c)*255}let[c,l]=nh(i,i);l.putImageData(a,0,0),e.drawImage(c,t-r-4,n-r-4)}var sh=(e,t,n,r,i)=>e+(t+(n-t)*i-e)*r,ch=(e,t,n,r,i)=>{for(let a=0;a<X;a+=3){let o=a/X*Math.PI*2,s=Math.cos(o),c=Math.sin(o),l=ai(s*1.6+t,c*1.6-t,4),u=.55+.45*Math.sin(a*.09+l*22)*.6+.4*ai(s*9+t,c*9,3),d=Z*(n+l*.13),f=Z*(.1+.13*q(-.3,.4,ai(s*2.4-t,c*2.4,3))),p=i*K(u,0,1.2)*q(-.35,.15,ai(s*1.1+t*2,c*1.1,3));if(p<.01)continue;let m=e.createLinearGradient(0,d-f,0,d+Z*.03);m.addColorStop(0,`rgba(120,60,220,0)`),m.addColorStop(.45,`rgba(${r[1]},${(p*.4).toFixed(3)})`),m.addColorStop(.88,`rgba(${r[0]},${p.toFixed(3)})`),m.addColorStop(1,`rgba(${r[0]},0)`),e.fillStyle=m,e.fillRect(a,d-f,3,f+Z*.03)}},lh=(e,t,n,r,i,a,o)=>{let s=ri(t);for(let t=0;t<n;t++)ih(e,s()*X,Z*(r+s()*i),160+s()*320,8+s()*22,`rgba(${a},${(o*(.4+s()*.6)).toFixed(3)})`)},uh=(e,t,n,r)=>{rh(e,X,Z,t?[[0,n[1]],[.4,n[2]],[.5,n[2]],[.54,n[1]],[1,n[1]]]:[[0,n[0]],[.34,n[1]],[.49,n[2]],[.53,n[1]],[1,n[0]]]),e.globalCompositeOperation=`lighter`;let i=ri(14);for(let n=0;n<46;n++)ih(e,i()*X,Z*(.1+i()*.36),120+i()*300,14+i()*46,`rgba(${r[n%2]},${((t?.1:.045)+i()*.05).toFixed(3)})`);ch(e,5.1,.4,r,t?.5:.22),e.globalCompositeOperation=`source-over`},dh=(e,t,n,r)=>{rh(e,X,Z,t?[[0,`rgb(${r.map(e=>e*.8|0)})`],[.45,`rgb(${n.map(e=>e*.62|0)})`],[1,`rgb(${r.map(e=>e*.9|0)})`]]:[[0,`#020103`],[.36,`rgb(${r.map(e=>e*.1|0)})`],[.49,`rgb(${r.map(e=>e*.34|0)})`],[.54,`rgb(${r.map(e=>e*.14|0)})`],[1,`#030205`]]);let i=ri(21);e.globalCompositeOperation=`lighter`;for(let r=0;r<(t?16:70);r++)ih(e,i()*X,Z*(.06+i()*.42),t?90+i()*160:30+i()*170,t?40:6+i()*26,`rgba(${n},${(t?.2:.012+i()*.035).toFixed(3)})`);e.globalCompositeOperation=`source-over`},fh=(e,t,n,r,i,a)=>{let o=r*3|0,s=e.createImageData(o,o),c=s.data;for(let e=0;e<o;e++)for(let t=0;t<o;t++){let n=(t-o/2)/r,s=(e-o/2)/r,l=Math.atan2(s,n),u=1+.1*Math.sin(l*2+a)+.05*Math.sin(l*3-a)+.03*Math.sin(l*5),d=Math.hypot(n,s)/u;if(d>1)continue;let f=Math.sqrt(1-d*d),p=ai(n*2.4+a,s*2.4,4),m=q(.12,.2,Math.abs(ai(n*1.6-a,s*1.6+f,3))),h=K(n*.62-s*.42+f*.46+p*.4,0,1)*(.72+.28*m),g=(e*o+t)*4;for(let e=0;e<3;e++)c[g+e]=i[e]*(.03+h);c[g+3]=255*q(1,.97,d)}let[l,u]=nh(o,o);u.putImageData(s,0,0),e.drawImage(l,t-o/2,n-o/2)},ph=(e,t,n,r)=>{let i=ri(r);for(let r=0;r<17;r++){let a=(r+i()*.8)/17*X,o=Z*(.27+i()*.17),s=.55+i()*.9,c=9+i()*8|0;for(let r of[0,1])for(let l=0;l<c;l++){let u=l/(c-1)*2-1,d=(26+i()*30)*s*(1-.45*Math.abs(u)),f=a+u*120*s,p=o-(1-u*u)*30*s*i()+(r?-d*.28:d*.1),m=r?t:n;ih(e,f,p,d*1.25,d,`rgba(${m},${r?.62:.72})`)}}},mh=(e,t,n,r,i,a,o)=>{if(rh(e,X,Z,n),t){o?ih(e,X*.5,Z*.44,X*.12,Z*.14,`rgba(${o},.9)`):ih(e,X*.5,Z*.24,X*.05,Z*.1,`rgba(255,250,235,.9)`);return}let s=p?1024:1792,c=s/4-6|0,l=e.createImageData(s,c),u=l.data;for(let e=0;e<c;e++){let t=(1-(e+.5)/c)*Math.PI*.5*.98+.012,n=1/Math.tan(t),o=q(.02,.16,t);for(let t=0;t<s;t++){let c=t/s*Math.PI*2,l=Math.cos(c)*n,d=Math.sin(c)*n,f=ai(l*.95+r,d*.95-r,p?5:6),m=ai(l*.21-r,d*.21+r,3),h=q(.02,.34,f+m*.7-i),g=(e*s+t)*4;if(h<=0)continue;let _=ai((l+.11)*.95+r,d*.95-r,4),v=K(.8+(f-_)*1.5,.62,1);for(let e=0;e<3;e++)u[g+e]=a[e]*v+(e===2?14*(1-v):0);u[g+3]=235*h*o}}let[d,f]=nh(s,c);f.putImageData(l,0,0),e.imageSmoothingQuality=`high`,e.drawImage(d,0,0,X,Z*.5),o?(e.globalCompositeOperation=`lighter`,ih(e,X*.5,Z*.45,X*.3,Z*.24,`rgba(${o},.42)`),ih(e,X*.5,Z*.45,X*.07,Z*.12,`rgba(${o},.55)`),e.globalCompositeOperation=`source-over`,e.fillStyle=`rgb(255,255,246)`,e.beginPath(),e.arc(X*.5,Z*.445,Z*.021,0,7),e.fill()):(e.globalCompositeOperation=`lighter`,ih(e,X*.5,Z*.24,X*.05,Z*.1,`rgba(255,240,210,.42)`),ih(e,X*.5,Z*.24,X*.009,Z*.018,`rgba(255,255,250,1)`),e.globalCompositeOperation=`source-over`)},hh={azure(e,t){mh(e,t,[[0,`#1f5fae`],[.2,`#3f86cc`],[.38,`#86b9e2`],[.49,`#cfe2ee`],[.53,`#9fb0b4`],[1,`#5d6c62`]],4,.1,[255,253,250])},africa(e,t){mh(e,t,t?[[0,`#5a4c6e`],[.3,`#9a6a68`],[.45,`#dca078`],[.495,`#f4c890`],[.53,`#80583e`],[1,`#4a3424`]]:[[0,`#31244e`],[.18,`#6a3558`],[.34,`#b84e3e`],[.45,`#f0883a`],[.495,`#ffc25e`],[.53,`#8a4424`],[1,`#3c2014`]],8,.12,[238,128,92],`255,170,70`)},evening(e,t){mh(e,t,[[0,`#3f5c9a`],[.2,`#7d86b4`],[.36,`#d3a8a0`],[.46,`#f6c792`],[.495,`#ffdca6`],[.53,`#a08a62`],[1,`#58523a`]],15,.1,[255,206,176],`255,205,130`)},dry(e,t){mh(e,t,[[0,`#3a6fae`],[.2,`#6a9cc8`],[.38,`#b4cbd2`],[.49,`#ecdcb8`],[.53,`#c49a5c`],[1,`#7c5c30`]],11,.2,[255,247,232])},moon(e,t){if(rh(e,X,Z,t?[[0,`#34363e`],[.48,`#26272e`],[.52,`#3a3a3e`],[1,`#2c2c30`]]:[[0,`#010103`],[.5,`#020205`],[1,`#050506`]]),t)ih(e,X*.3,Z*.34,X*.1,Z*.16,`rgba(120,165,255,.8)`),ih(e,X*.5,Z*.36,X*.05,Z*.08,`rgba(255,255,255,1)`);else{e.globalCompositeOperation=`lighter`;for(let t=0;t<26;t++){let n=t/25;ih(e,X*(n*1.1-.05),Z*(.3-.17*Math.sin(n*6.28)),150,46,`rgba(${95+t%3*14},${92+t%2*10},130,.11)`)}e.globalCompositeOperation=`source-over`,oh(e,614,343,92)}},aurora(e,t){rh(e,X,Z,t?[[0,`#2c4a66`],[.3,`#3a7a80`],[.47,`#4a8a90`],[.53,`#39465a`],[1,`#2a3344`]]:[[0,`#030814`],[.28,`#071427`],[.44,`#0d2438`],[.5,`#14303f`],[.53,`#0c1826`],[1,`#080f1a`]]),e.globalCompositeOperation=`lighter`,ch(e,2.3,.36,[`90,255,170`,`90,90,255`],t?.8:.55),ch(e,7.7,.28,[`70,235,190`,`150,80,240`],t?.6:.42),ch(e,4.9,.42,[`80,240,150`,`60,120,220`],t?.5:.3),e.globalCompositeOperation=`source-over`},toxic(e,t){rh(e,X,Z,t?[[0,`#464458`],[.34,`#565a60`],[.49,`#7f9a5c`],[.53,`#4a6232`],[1,`#33501e`]]:[[0,`#0c0b14`],[.24,`#14141d`],[.4,`#1f2a22`],[.495,`#4a6230`],[.53,`#1a2414`],[1,`#0c120a`]]);let n=ri(6);e.globalCompositeOperation=`lighter`;for(let t=0;t<60;t++)ih(e,n()*X,Z*(.18+n()*.28),120+n()*260,16+n()*40,`rgba(${64+n()*50|0},${70+n()*40|0},${62+n()*40|0},${(.05+n()*.08).toFixed(3)})`);e.globalCompositeOperation=`source-over`},deep(e,t){rh(e,X,Z,t?[[0,`#9fe6f2`],[.2,`#4fb4d2`],[.5,`#1f6f94`],[1,`#164a60`]]:[[0,`#a4eef6`],[.1,`#5cc4dc`],[.26,`#2487ab`],[.42,`#105a7e`],[.5,`#0b4767`],[1,`#062c42`]]);let n=ri(8);e.globalCompositeOperation=`lighter`;for(let t=0;t<34;t++){let t=n()*X,r=14+n()*46,i=e.createLinearGradient(0,0,0,Z*.44);i.addColorStop(0,`rgba(150,235,255,${(.05+n()*.1).toFixed(3)})`),i.addColorStop(1,`rgba(120,220,255,0)`),e.fillStyle=i,e.beginPath(),e.moveTo(t,0),e.lineTo(t+r,0),e.lineTo(t+r*2.2,Z*.44),e.lineTo(t-r*.8,Z*.44),e.fill()}e.globalCompositeOperation=`source-over`},fungi(e,t){uh(e,t,[`#02070d`,`#062430`,`#0f5a60`],[`60,230,210`,`60,110,240`])},spore(e,t){uh(e,t,[`#07030f`,`#1d0c38`,`#5a2a78`],[`190,90,255`,`255,90,190`])},cave(e,t){dh(e,t,[158,140,206],[78,66,104])},amber(e,t){dh(e,t,[226,172,112],[112,82,52])},mars(e,t){rh(e,X,Z,t?[[0,`#a8764e`],[.3,`#d09a68`],[.49,`#ecc496`],[.52,`#a85c34`],[1,`#7a3a20`]]:[[0,`#8a5a3c`],[.22,`#b27c52`],[.4,`#d6a372`],[.495,`#eac294`],[.53,`#a4603a`],[1,`#6a321c`]]),e.globalCompositeOperation=`lighter`,ih(e,X*.5,Z*.365,X*.16,Z*.2,`rgba(120,150,190,.34)`),ih(e,X*.5,Z*.365,X*.05,Z*.09,`rgba(190,215,240,.55)`),ih(e,X*.5,Z*.365,X*.008,Z*.016,`rgba(255,255,255,1)`),e.globalCompositeOperation=`source-over`,lh(e,9,40,.24,.22,[250,214,170],.1)},phobos(e,t){rh(e,X,Z,t?[[0,`#2c2434`],[.4,`#4a3040`],[.5,`#7a4438`],[.53,`#4a2820`],[1,`#30180f`]]:[[0,`#050309`],[.3,`#0d0812`],[.44,`#24121a`],[.5,`#4a2420`],[.53,`#200e0c`],[1,`#0c0504`]]),e.globalCompositeOperation=`lighter`;for(let t=0;t<22;t++){let n=t/21;ih(e,X*(n*1.1-.05),Z*(.26+.13*Math.sin(n*6.28+1)),150,40,`rgba(${100+t%3*14},${70+t%2*12},110,.09)`)}e.globalCompositeOperation=`source-over`,t&&ih(e,X*.3,Z*.3,X*.06,Z*.1,`rgba(230,205,255,.9)`),fh(e,X*.3,Z*.3,62,[206,186,176],3),fh(e,X*.36,Z*.38,24,[176,160,156],9)},candy(e,t){rh(e,X,Z,[[0,`#5fb6e6`],[.26,`#8fd0ee`],[.44,`#f6d2e2`],[.5,`#ffe2ea`],[.53,`#e6a0be`],[1,`#c87a9c`]]),ph(e,[255,255,255],[246,190,214],3)},sherbet(e,t){rh(e,X,Z,[[0,`#5a4a9c`],[.24,`#9a62b4`],[.4,`#ec8cae`],[.495,`#ffc79a`],[.53,`#c86a8c`],[1,`#7a3a64`]]),e.globalCompositeOperation=`lighter`,ih(e,X*.5,Z*.44,X*.14,Z*.16,`rgba(255,200,130,.5)`),ih(e,X*.5,Z*.445,X*.02,Z*.035,`rgba(255,250,225,1)`),e.globalCompositeOperation=`source-over`,ph(e,[255,206,196],[186,96,160],5)}};function gh(e,t,n,r){let i=ri(5),a=[],o=[],s=[Math.sin(n)*Math.cos(r),Math.sin(r),Math.cos(n)*Math.cos(r)];for(;o.length<e*2;){let e=t+(1-t)*i(),n=i()*6.283,r=Math.sqrt(1-e*e),c=Math.cos(n)*r,l=Math.sin(n)*r;if(c*s[0]+e*s[1]+l*s[2]>.978)continue;let u=i();a.push(c,e,l),o.push(.25+.75*u*u*u,u>.985?2.6:u>.9?1.8:1.15)}let c=new P;c.setAttribute(`position`,new at(a,3)),c.setAttribute(`a`,new at(o,2));let l=new O({transparent:!0,depthWrite:!1,blending:2,uniforms:{uH:{value:innerHeight}},vertexShader:`attribute vec2 a;uniform float uH;varying float v;void main(){vec4 p=projectionMatrix*vec4(mat3(viewMatrix)*position*100.,1.);gl_Position=vec4(p.xy,p.w*.999999,p.w);v=a.x;gl_PointSize=max(1.,a.y*uH/900.)+.6;}`,fragmentShader:`varying float v;void main(){float d=length(gl_PointCoord-.5);float k=v*smoothstep(.5,.15,d);gl_FragColor=vec4(vec3(.86,.92,1.)*k,1.);}`}),u=new x(c,l);return u.frustumCulled=!1,u.renderOrder=-1,u}var _h=e=>Object.hasOwn(hh,e),eg={africa:.5,evening:.5,azure:.5,dry:.5,moon:.5,aurora:.25,toxic:.25,deep:.25,fungi:.25,spore:.25,cave:.25,amber:.25,mars:.5,phobos:.3,candy:.25,sherbet:.5};function tg(e,t){let[n,r]=nh(t?X/4:X,t?Z/4:Z);t&&r.scale(.25,.25),hh[e](r,t);let i=new g(n);i.colorSpace=de,i.mapping=303;let a=(eg[e]-.5)*2*Math.PI;return i.userData.az=Math.atan2(Math.cos(a),Math.sin(a)),i}var ng={uSunDir:{value:new R(0,1,0)},uSunFog:{value:new G(1,.6,.3)},uFogH:{value:new B(0,.004)},uFogC:{value:new G}},rg={uSky:{value:new G},uGnd:{value:new G}};if(J.fog_pars_vertex=`#ifdef USE_FOG
varying vec3 vFogW;
#endif`,J.fog_vertex=`#ifdef USE_FOG
vec4 fw=vec4(transformed,1.);
#ifdef USE_INSTANCING
fw=instanceMatrix*fw;
#endif
vFogW=(modelMatrix*fw).xyz;
#endif`,J.fog_pars_fragment=`#ifdef USE_FOG
uniform vec3 fogColor;uniform float fogDensity;uniform vec3 uSunDir;uniform vec3 uSunFog;uniform vec2 uFogH;varying vec3 vFogW;
#endif`,J.fog_fragment=`#ifdef USE_FOG
 vec3 fd=vFogW-cameraPosition;float fl=length(fd);fd/=max(fl,.001);
 float hh=uFogH.y*fd.y; float ha=exp(-max(0.,cameraPosition.y-uFogH.x)*uFogH.y);
 float od=fogDensity*ha*(abs(hh)>1e-5?(1.-exp(-clamp(hh*fl,-6.,30.)))/hh:fl);
 float ff=1.-exp(-od);

#ifdef FAR_PEAK
 ff=min(ff,.66);/* mountains keep their rock and snow in the haze */
#endif
 float sd=max(0.,dot(fd,uSunDir));
 vec3 fc=fogColor+uSunFog*(pow(sd,6.)*.55+pow(sd,40.)*.7);
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
#endif`,W&&(J.fog_fragment=`#ifdef USE_FOG
 vec3 fd=vFogW-cameraPosition;float fl=length(fd);fd/=max(fl,.001);float ff=1.-exp(-fogDensity*fl*.85);
#ifdef FAR_PEAK
 ff=min(ff,.66);/* mountains keep their rock and snow in the haze */
#endif
float sd=max(0.,dot(fd,uSunDir));sd*=sd;sd*=sd;vec3 fc=fogColor+uSunFog*sd*sd*.7;
 gl_FragColor.rgb=mix(gl_FragColor.rgb,fc,ff);
#endif`),p){J.fog_pars_fragment=J.fog_pars_fragment.replace(`uniform vec3 fogColor;`,`uniform vec3 fogColor;uniform vec3 uFogC;`),J.fog_fragment=J.fog_fragment.replace(`vec3 fc=fogColor`,`vec3 fc=uFogC`);let e=J.fog_fragment;J.fog_fragment=``,J.tonemapping_fragment=e+`
`+J.tonemapping_fragment,J.tonemapping_pars_fragment=J.tonemapping_pars_fragment.replace(`vec3 CustomToneMapping( vec3 color ) { return color; }`,`vec3 CustomToneMapping(vec3 color){color*=toneMappingExposure*1.02;color=clamp((color*(2.51*color+.03))/(color*(2.43*color+.59)+.14),0.,1.);float l=dot(color,vec3(.2126,.7152,.0722));color=mix(vec3(l),color,1.17);color=mix(color,color*color*(3.-2.*color),.6);return max(color*mix(vec3(.93,.94,1.07),vec3(1.05,1.,.94),smoothstep(.1,.8,l)),0.);}`)}var ig=new WeakSet;function ag(e){e.traverse(e=>{let t=e.material?Array.isArray(e.material)?e.material:[e.material]:[];for(let e of t){if(ig.has(e)||e.fog===!1||e.isShaderMaterial)continue;ig.add(e);let t=Object.hasOwn(e,`onBeforeCompile`)?e.onBeforeCompile:null;e.onBeforeCompile=(n,r)=>{Object.assign(n.uniforms,ng),t&&t.call(e,n,r),e.isMeshLambertMaterial&&(Object.assign(n.uniforms,rg),n.uniforms.uAmb={value:e.userData.amb??1},n.fragmentShader=`#undef USE_ENVMAP
uniform vec3 uSky,uGnd;uniform float uAmb;
`+n.fragmentShader.replace(`#include <lights_fragment_end>`,`#include <lights_fragment_end>
reflectedLight.indirectDiffuse+=diffuseColor.rgb*mix(uGnd,uSky,.5+.5*(normal.x*viewMatrix[1][0]+normal.y*viewMatrix[1][1]+normal.z*viewMatrix[1][2]))*uAmb;`))};let n=t?t.toString().length+`:`+e.uuid:``;e.customProgramCacheKey=()=>n,e.needsUpdate=!0}})}var og={shop:{name:`Workshop`,hdr:`shop`,rot:130*Math.PI/180,sun:0xe9ecff,sunI:1.1,el:74,env:.62,bg:.4,fog:1711411,sunFog:0,den:0,exp:p?1:1.35,wet:0,grip:1,lift:[.004,.004,.016],gain:[1,.99,1.03],sat:1.04},golden:{name:`Golden hour`,bl:.08,hdr:`golden`,sun:0xffb066,sunI:5.2,el:13,env:1,bg:.85,fog:0xc08a70,sunFog:0xff8a34,den:52e-5,exp:1.1,wet:.26,grip:1,lift:[.012,.006,.018],gain:[1.05,1,.95],sat:1.02},day:{name:`Clear`,hdr:`day`,sun:0xfff1dc,sunI:5.2,el:42,env:.98,bg:.74,fog:0x9dbbdc,sunFog:6707264,den:25e-5,exp:.92,wet:0,grip:1,lift:[0,.004,.012],gain:[1.02,1,.98],sat:1.08},overcast:{name:`Mist`,hdr:`overcast`,sun:0xdfe6f0,sunI:1.1,el:50,env:.95,bg:.8,fog:0xb4bcc8,sunFog:1052688,den:.0016,exp:1,wet:.45,grip:.86,lift:[0,.004,.012],gain:[.98,1,1.04],sat:.95},rain:{name:`Rain`,hdr:`overcast`,sun:0xc8d4e6,sunI:.6,el:55,env:.62,bg:.5,fog:8358556,sunFog:328965,den:.0036,exp:.98,wet:1,grip:.72,rain:1,lift:[0,.004,.014],gain:[.95,1,1.06],sat:.9},dusk:{name:`Blue hour`,hdr:`dusk`,sun:0xff9468,sunI:3.4,el:9,env:.62,bg:.62,fog:3816024,sunFog:0xa04a2c,den:7e-4,exp:1.08,wet:.42,grip:.98,night:.6,lift:[.01,.008,.028],gain:[1,.97,1.06],sat:1.02},night:{name:`Night`,hdr:`dusk`,sun:0x9db4e8,sunI:.95,el:38,env:.24,bg:.05,fog:725024,sunFog:527384,den:.0012,exp:1.3,wet:.35,grip:.95,night:1,lift:[.004,.006,.02],gain:[.98,1,1.06],sat:.95},desert:{name:`Desert sun`,hdr:`day`,sun:0xffd9a8,sunI:5.6,el:31,env:.62,bg:.66,fog:0xd9b295,sunFog:9067056,den:29e-5,exp:.95,wet:0,grip:1,lift:[.01,.004,.01],gain:[1.04,1,.96],sat:1},snow:{name:`Snow light`,hdr:`overcast`,sun:0xfff2e4,sunI:3.2,el:24,env:.6,bg:.8,fog:0xbecbdc,sunFog:4866104,den:75e-5,exp:.92,wet:0,grip:.88,lift:[.002,.006,.016],gain:[.99,1,1.04],sat:1},ember:{name:`Violet dusk`,hdr:`dusk`,sun:0xff8460,sunI:2.6,el:12,env:.55,bg:.42,fog:3941456,sunFog:7614495,den:.001,exp:1.14,wet:.18,grip:1,night:.5,lift:[.012,.004,.026],gain:[1.02,.97,1.05],sat:1.08},cloud:{name:`Above the clouds`,hdr:`golden`,sun:0xffc79a,sunI:4.4,el:20,env:.8,bg:.6,fog:0xb39c94,sunFog:9067060,den:24e-5,exp:.95,wet:0,grip:1,lift:[.008,.006,.018],gain:[1.02,1,1],sat:1.06},jungle:{name:`Jungle haze`,hdr:`overcast`,sun:0xfff0cc,sunI:3,el:40,env:.72,bg:.72,fog:9611406,sunFog:4867360,den:.0021,exp:1,wet:.3,grip:.97,lift:[.002,.008,.006],gain:[1,1.02,.96],sat:1},dunes:{name:`Dune sunset`,hdr:`golden`,sun:0xffb878,sunI:5.6,el:15,env:.74,bg:.72,fog:0xd2a27a,sunFog:0x9a5a2c,den:6e-4,exp:.98,wet:0,grip:1,lift:[.012,.005,.012],gain:[1.04,1,.95],sat:1},salt:{name:`Salt glare`,hdr:`day`,sun:0xfff1dc,sunI:4.2,el:27,env:.8,bg:.8,fog:0xc6d6e6,sunFog:5918784,den:36e-5,exp:.82,wet:.16,grip:1,lift:[0,.004,.012],gain:[1.01,1,1.01],sat:1.08},toxic:{name:`Toxic night`,hdr:`toxic`,sun:0xc6b4ff,sunI:2.3,el:34,env:.95,bg:1,fog:2766370,sunFog:1317898,den:.0014,exp:1.12,wet:.5,grip:1,night:.8,lift:[.004,.012,.004],gain:[.99,1.03,.95],sat:1.06},moon:{name:`Open space`,hdr:`moon`,stars:2600,sun:0xfffaf0,sunI:7.5,el:19,env:3,bg:1,fog:0,sunFog:0,den:0,exp:1,wet:0,grip:1,lift:[.002,.002,.006],gain:[1,1,1.02],sat:1.02},aurora:{name:`Northern lights`,hdr:`aurora`,stars:900,sun:0x9cc8ff,sunI:1.8,el:42,env:1.2,bg:1,fog:1323070,sunFog:266252,den:9e-4,exp:1.14,wet:.24,grip:.94,night:.9,lift:[.002,.01,.018],gain:[.97,1.02,1.05],sat:1.1},deep:{name:`Deep water`,hdr:`deep`,sun:0xc4f0ff,sunI:2.4,el:62,env:.72,bg:1,fog:871788,sunFog:666160,den:.005,exp:1.02,wet:.2,grip:1,night:.32,lift:[0,.01,.022],gain:[.92,1.02,1.07],sat:1.06},savanna:{name:`Dry season`,hdr:`dry`,sun:0xffe2b0,sunI:5.6,el:43,env:.8,bg:1,fog:0xdcc79c,sunFog:9071156,den:29e-5,exp:.95,wet:0,grip:1,lift:[.008,.005,.006],gain:[1.02,1,.96],sat:.98},sunset:{name:`African sunset`,hdr:`africa`,sun:0xffb478,sunI:5,el:10,env:.9,bg:1,fog:0xc88a64,sunFog:0x9a5420,den:56e-5,exp:1.19,wet:0,grip:1,lift:[.018,.006,.014],gain:[1.03,1,.96],sat:1},evening:{name:`Warm evening`,hdr:`evening`,sun:0xffc286,sunI:5,el:11,env:.9,bg:1,fog:0xdcb8a0,sunFog:9064480,den:34e-5,exp:.98,wet:.1,grip:1,lift:[.01,.005,.014],gain:[1.04,1,.96],sat:1.12},fields:{name:`Spring day`,hdr:`azure`,sun:0xfff4dc,sunI:5,el:46,env:.85,bg:1,fog:0xb9d2e4,sunFog:4867120,den:24e-5,exp:.96,wet:0,grip:1,lift:[0,.004,.01],gain:[1.02,1,.98],sat:1.04},bamboo:{name:`Morning mist`,hdr:`overcast`,sun:0xfff0c8,sunI:3.6,el:32,env:.8,bg:.8,fog:0xb4c4a8,sunFog:6971440,den:.003,exp:1,wet:.22,grip:.98,lift:[.002,.008,.004],gain:[1.01,1.02,.94],sat:1},lantern:{name:`Lantern light`,hdr:`dusk`,sun:0x9fb0ff,sunI:1,el:36,env:.34,bg:.26,fog:1844280,sunFog:658456,den:.0022,exp:1.2,wet:.35,grip:.98,night:.9,lift:[.006,.008,.024],gain:[1,1,1.03],sat:1.06},fungi:{name:`Glowing night`,hdr:`fungi`,stars:700,sun:0xa8dcff,sunI:2.4,el:44,env:1.6,bg:1,fog:862772,sunFog:266260,den:.0016,exp:1.24,wet:.35,grip:1,night:.85,lift:[.002,.01,.018],gain:[.97,1.02,1.05],sat:1.12},spore:{name:`Violet night`,hdr:`spore`,stars:900,sun:0xdcb8ff,sunI:2.4,el:40,env:1.25,bg:1,fog:2232892,sunFog:787480,den:.0015,exp:1.14,wet:.35,grip:1,night:.85,lift:[.008,.004,.024],gain:[1.02,.98,1.06],sat:1.12},cave:{name:`Crystal light`,hdr:`cave`,sun:0xd8c8ff,sunI:1.7,el:66,env:.7,bg:1,fog:1511462,sunFog:0,den:.0036,exp:1.08,wet:.22,grip:1,night:.45,lift:[.006,.004,.022],gain:[1.01,.98,1.07],sat:1.1},amber:{name:`Amber light`,hdr:`amber`,sun:0xffd6a4,sunI:2,el:66,env:.8,bg:1,fog:2102284,sunFog:0,den:.0036,exp:1.2,wet:.22,grip:1,night:.45,lift:[.014,.008,.006],gain:[1.05,1,.93],sat:1.08},mars:{name:`Martian day`,hdr:`mars`,sun:0xffe6cc,sunI:4.8,el:27,env:.95,bg:1,fog:0xc98a5c,sunFog:2767440,den:85e-5,exp:.98,wet:0,grip:1,lift:[.012,.005,.006],gain:[1.01,1,.99],sat:.9},phobos:{name:`Martian night`,hdr:`phobos`,stars:2200,sun:0xcdb8ff,sunI:2.6,el:30,env:.6,bg:1,fog:2363930,sunFog:656392,den:6e-4,exp:1.18,wet:0,grip:1,night:.8,lift:[.01,.004,.018],gain:[1.03,.98,1.02],sat:1.06},candy:{name:`Sugar sky`,hdr:`candy`,sun:0xfff0dc,sunI:4.6,el:40,env:.85,bg:1,fog:0xe6c0da,sunFog:4861984,den:24e-5,exp:.9,wet:0,grip:1,lift:[.006,.004,.012],gain:[1.02,1,1.01],sat:1.1},sherbet:{name:`Pink evening`,hdr:`sherbet`,sun:0xffb090,sunI:4.4,el:14,env:.85,bg:1,fog:0xd88ab0,sunFog:9062944,den:7e-4,exp:1,wet:.15,grip:1,lift:[.012,.004,.02],gain:[1.04,.98,1.03],sat:1.1},marble:{name:`Sea breeze`,hdr:`azure`,sun:0xfff6e4,sunI:5.6,el:46,env:.85,bg:1,fog:0xb4d2e4,sunFog:4867120,den:2e-4,exp:.9,wet:0,grip:1,lift:[0,.004,.012],gain:[1.02,1.01,.98],sat:.98},neon:{name:`Neon night`,hdr:`neon`,sun:0xa98cff,sunI:1.5,el:44,env:2,bg:1,fog:1839424,sunFog:1051168,den:.0011,exp:1.3,wet:.5,grip:1,night:1,lift:[.008,.004,.026],gain:[1.02,.97,1.08],sat:1.12}},sg={uniforms:{tDiffuse:{value:null},uT:{value:0},uLift:{value:new R},uGain:{value:new R(1,1,1)},uSat:{value:1},uExp:{value:1},uSun:{value:new R},uRay:{value:0},uSpeed:{value:0},uRain:{value:0},uAsp:{value:1.7}},vertexShader:`varying vec2 vUv;void main(){vUv=uv;gl_Position=vec4(position.xy,0.,1.);}`,fragmentShader:`varying vec2 vUv;uniform sampler2D tDiffuse;uniform float uT,uSat,uExp,uRay,uSpeed,uRain,uAsp;uniform vec3 uLift,uGain,uSun;
float h(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
vec3 rrt(vec3 v){vec3 a=v*(v+.0245786)-.000090537,b=v*(.983729*v+.4329510)+.238081;return a/b;}
vec3 aces(vec3 c){const mat3 A=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),B=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);return clamp(B*rrt(A*(c/.6)),0.,1.);}
void main(){vec2 uv=vUv;
 if(uRain>.01){vec2 g=vec2(uAsp,1.)*9.;for(int i=0;i<2;i++){vec2 p=uv*g*(1.+float(i)*.9)+float(i)*3.7;vec2 id=floor(p);float r=h(id);float life=fract(uT*.25*(.4+r)+r*7.);vec2 c=vec2(.3+.4*h(id+1.3),.3+.4*h(id+2.1));vec2 d=fract(p)-c;float rad=.13*r*(1.-life);float m=smoothstep(rad,rad*.4,length(d))*step(.55,r);uv-=d*m*.35*uRain/g*3.;}}
 vec2 c=uv-.5;vec3 col;
 float sp=uSpeed*dot(c,c)*.09;
 if(sp>.0005){col=vec3(0.);float j=h(gl_FragCoord.xy);for(int i=0;i<6;i++)col+=min(texture2D(tDiffuse,uv-c*sp*(float(i)+j)/6.).rgb,vec3(40.));col/=6.;}else{col=texture2D(tDiffuse,uv).rgb;vec2 px=1./vec2(textureSize(tDiffuse,0));vec3 a=min(texture2D(tDiffuse,uv+vec2(px.x,0.)).rgb,8.),b=min(texture2D(tDiffuse,uv-vec2(px.x,0.)).rgb,8.),d=min(texture2D(tDiffuse,uv+vec2(0.,px.y)).rgb,8.),e=min(texture2D(tDiffuse,uv-vec2(0.,px.y)).rgb,8.);vec3 m=min(col,8.);vec3 lo=min(m,min(min(a,b),min(d,e))),hi=max(m,max(max(a,b),max(d,e)));col+=clamp(m+(m*4.-a-b-d-e)*.16,lo,hi)-m;}
 if(uRay>.01){vec2 d=(uSun.xy-uv)/18.;vec2 p=uv+d*h(gl_FragCoord.xy+uT);float a=0.;float w=1.;for(int i=0;i<18;i++){vec3 s=texture2D(tDiffuse,clamp(p,0.,1.)).rgb;a+=smoothstep(1.6,5.,dot(s,vec3(.33)))*w;w*=.93;p+=d;}
  float fall=1.-smoothstep(.1,1.1,length((uSun.xy-uv)*vec2(uAsp,1.)));col+=vec3(1.,.62,.32)*a/18.*uRay*fall;}
 col=aces(col*uExp);
 col=pow(col,vec3(1./2.2));
 col=col*uGain+uLift*(1.-col);
 float l=dot(col,vec3(.2126,.7152,.0722));col=mix(vec3(l),col,uSat);
 col=mix(col,col*col*(3.-2.*col),.46);
 col*=1.-.20*smoothstep(.35,1.,length(c*vec2(1.,.85))*1.25);
 col+=(h(gl_FragCoord.xy+fract(uT)*91.)-.5)*.008;
 gl_FragColor=vec4(col,1.);}`},cg={},lg=new Uint16Array(2048);for(let e=0;e<2048;e++){let t=e/8;lg[e]=tt.toHalfFloat(Math.min(65504,t<=200?(t/200)**2.2:2**((t-200)/55*16)))}var ug=(e,t,n,r=7,i=5)=>{let a=2*r+1,o=new Uint16Array(t*n*4),s=new Uint16Array(t*n);for(let c=0;c<3;c++){for(let i=0;i<n;i++){let n=i*t,a=0;for(let i=-r;i<=r;i++)a+=e[(n+(i+t)%t)*4+c];for(let i=0;i<t;i++)s[n+i]=a,a+=e[(n+(i+r+1)%t)*4+c]-e[(n+(i-r+t)%t)*4+c]}for(let l=0;l<t;l++){let u=0;for(let e=-r;e<=r;e++)u+=s[(e<0?0:e)*t+l];for(let d=0;d<n;d++){let f=(d*t+l)*4+c,p=u/(a*a),m=e[f],h=Math.abs(p-m);o[f]=Math.round((h<i?p+(m-p)*h/i:m)*8),u+=s[Math.min(n-1,d+r+1)*t+l]-s[Math.max(0,d-r)*t+l]}}}return o},dg=tt.toHalfFloat(1),fg=e=>cg[e]||(cg[e]=(async()=>{let t=await fetch(`sky/${e}.webp`);if(!t.ok)throw Error(`sky `+e);let n=await createImageBitmap(await t.blob(),{colorSpaceConversion:`none`,premultiplyAlpha:`none`}),r=n.width,i=n.height,a=document.createElement(`canvas`);a.width=r,a.height=i;let o=a.getContext(`2d`,{willReadFrequently:!0});o.drawImage(n,0,0),n.close?.();let s=ug(o.getImageData(0,0,r,i).data,r,i),c=new Uint16Array(r*i*4);for(let e=0;e<s.length;e+=4)c[e]=lg[s[e]],c[e+1]=lg[s[e+1]],c[e+2]=lg[s[e+2]],c[e+3]=dg;let l=new E(c,r,i,1023,1016);return l.colorSpace=`srgb-linear`,l.minFilter=l.magFilter=1006,l.generateMipmaps=!1,l.flipY=!0,l.mapping=303,l.needsUpdate=!0,l})().catch(t=>{throw delete cg[e],t}));function pg(e){let t=e.image.data,n=e.image.width,r=e.image.height,i;t?i=tt.fromHalfFloat:(t=e.image.getContext(`2d`).getImageData(0,0,n,r).data,i=e=>(e/255)**2.2);let a=[[0,0,0],[0,0,0]],o=[0,0],s=Math.max(1,n>>6),c=Math.max(1,r>>6);for(let e=0;e<r;e+=c){let c=Math.PI*(.5-(e+.5)/r),l=Math.abs(Math.sin(c))*Math.cos(c),u=c>0?0:1;for(let r=0;r<n;r+=s){let s=(e*n+r)*4;for(let e=0;e<3;e++)a[u][e]+=Math.min(12,i(t[s+e]))*l;o[u]+=l}}return a.map((e,t)=>e.map(e=>e/o[t]))}var mg=!!globalThis.matchMedia?.(`(pointer:coarse)`).matches,hg=class{constructor(t){let n=this.r=new nm({canvas:t,antialias:p&&!W,powerPreference:`high-performance`,stencil:!1});n.shadowMap.enabled=!W,n.shadowMap.type=1,n.toneMapping=0,n.outputColorSpace=le,this.lite=p,p&&(n.toneMapping=5,n.outputColorSpace=de,n.shadowMap.autoUpdate=!1),n.info.autoReset=!1,t.addEventListener(`webglcontextrestored`,()=>location.reload()),this.scene=new b,this.cam=new C(60,1,.08,14e3),this.scene.fog=new rr(0xffffff,.001);let r=this.sun=new e(0xffffff,4);if(r.castShadow=!W,r.shadow.bias=-4e-4,r.shadow.normalBias=.06,this.scene.add(r,r.target),this.batch=new _t(this.scene,ag),this.dyn=1,this.ft=16,this.q=`high`,this.hdr={},this.pm=new ao(n),this.t=0,this.fov=60,p)this.fin={uniforms:nr.clone(sg.uniforms)},this.setQuality(W?`eco`:`lite`),addEventListener(`resize`,()=>this.resize());else{this.rt=new st(4,4,{type:gt,samples:4}),this.comp=new gm(n,this.rt),this.rp=new _m(this.scene,this.cam),this.bloom=new th(new B(256,256),.22,.7,1.4);{let e=this.bloom.materialHighPassFilter;e.fragmentShader=e.fragmentShader.replace(`0.0, 65504.0 )`,`0.0, 2.4 )`)}this.fin=new pm(sg),this.comp.addPass(this.rp),this.comp.addPass(this.bloom),this.comp.addPass(this.fin),this.fin.renderToScreen=!0,this.setQuality(`high`),addEventListener(`resize`,()=>this.resize())}}setQuality(e){this.q=e;let t={eco:[1,512,0],lite:[1,1024,0],low:[.6,1024,0],medium:[.85,2048,2],high:[1,3072,4],ultra:[1.5,4096,4]}[e];if(this.base=t[0],this.sun.shadow.mapSize.set(t[1],t[1]),this.sun.shadow.map?.dispose(),this.sun.shadow.map=null,p)return this.resize();for(let e of[this.comp.renderTarget1,this.comp.renderTarget2])e.samples=t[2],e.dispose();this.resize()}resize(){let e=Math.max(innerWidth,320),t=Math.max(innerHeight,240);this.cam.aspect=e/t,this.cam.updateProjectionMatrix();let n=p?Math.min(devicePixelRatio,2,Math.sqrt((W?72e4:21e5)/(e*t)))*(W?1:this.dyn):Math.min(Math.min(devicePixelRatio,2)*this.base,Math.sqrt(56e5/(e*t)))*this.dyn;this.r.setPixelRatio(n),this.r.setSize(e,t,!1),this.part=0,W?this.crop():this.dots(),p||(this.comp.setPixelRatio(n),this.comp.setSize(e,t),this.fin.uniforms.uAsp.value=e/t)}crop(){let e=this.dyn;if(e===this.part)return;this.part=e;let t=Math.max(innerWidth,320),n=Math.max(innerHeight,240),r=this.r.domElement.style;this.r.setViewport(0,0,t*e,n*e),r.transformOrigin=`0 100%`,r.transform=e<1?`scale(${1/e})`:``,this.dots()}dots(){let e=W?this.dyn:1,t=this.r.domElement.height*e;this.scene.traverse(n=>{let r=n.material;r&&(r.isPointsMaterial&&r.sizeAttenuation?(r.userData.px??=r.size,r.size=r.userData.px*e):r.uniforms?.uH&&(r.uniforms.uH.value=t))})}sharp(e){e!==!!this.still&&(this.still=e,e&&(this.was=this.dyn),this.dyn=e?1:this.was??this.dyn,W?this.crop():this.resize())}settle(){this.nf=this.late=this.ac=0,this.hold=Math.max(this.hold||0,4),!W&&this.dyn<1&&!this.still&&(this.dyn=Math.min(1,this.dyn+.16),this.resize())}adapt(e){let t=e*1e3,n=p?18.6:22,r=W?.5:mg?.74:.55;if(this.nf=(this.nf||0)+1,t>n&&(this.late=(this.late||0)+1),this.ac=(this.ac||0)+e,this.ac<(W?.9:1.5))return;let i=(this.late||0)/this.nf,a=this.ac/this.nf;if(this.ac=this.nf=this.late=0,this.noAdapt||this.still)return;this.hold=(this.hold||0)-1;let o=e=>{this.dyn=Math.min(1,Math.max(r,e)),this.calm=0,W?this.crop():this.resize()};if(i>.5&&this.dyn<=r+.01&&(this.slow=(this.slow||0)+1),i>.3){this.rose&&=(this.wait=Math.min(60,(this.wait||8)*2),!1);let e=this.from;e&&e.dyn-this.dyn>=.3&&a>e.mean*.9?(this.from=null,this.hold=this.rest=Math.min(300,(this.rest||30)*2),o(e.dyn)):this.dyn>r&&!(this.hold>0)&&(this.from||={mean:a,dyn:this.dyn},o(this.dyn-(i>.7?.16:.08)))}else i<.06?(this.from=null,this.calm=(this.calm||0)+1,this.calm>=(this.wait||8)&&this.dyn<1?(o(this.dyn+.08),this.rose=!0):this.calm>2&&(this.rose=!1)):this.calm=0}neonSky(e){let t=document.createElement(`canvas`),n=e?.5:2;t.width=1024*n,t.height=512*n;let r=t.getContext(`2d`);r.scale(n,n);let i=r.createLinearGradient(0,0,0,512);for(let[t,n]of e?[[0,`#5a5486`],[.3,`#453f70`],[.46,`#6a4a94`],[.53,`#2a2440`],[1,`#1b1828`]]:[[0,`#05040f`],[.3,`#0a0720`],[.43,`#1a0f3a`],[.495,`#36195c`],[.52,`#160d2c`],[1,`#080612`]])i.addColorStop(t,n);r.fillStyle=i,r.fillRect(0,0,1024,512);let a=7,o=()=>(a=a*16807%0x7fffffff)/0x7fffffff;for(let t=0;t<(e?0:420);t++){r.fillStyle=`rgba(225,220,255,${(.12+.5*o()*o()).toFixed(2)})`;let e=o()<.06?.9:.5;r.fillRect((o()*2048|0)/2,(o()*410|0)/2,e,e)}r.globalCompositeOperation=`lighter`;for(let[t,n,i,a,o]of[[120,250,130,26,`255,60,160`],[350,246,150,30,`70,90,255`],[560,250,120,24,`30,190,255`],[790,247,160,30,`200,60,255`],[960,250,90,22,`255,70,140`]]){r.save(),r.translate(t,n),r.scale(i,a);let s=r.createRadialGradient(0,0,0,0,0,1);s.addColorStop(0,`rgba(${o},${e?.95:.34})`),s.addColorStop(1,`rgba(${o},0)`),r.fillStyle=s,r.fillRect(-1,-1,2,2),r.restore()}let s=new g(t);return s.colorSpace=de,s.mapping=303,s.userData.az=0,s}warmSky(e){let t=og[e]?.hdr;t&&t!==`neon`&&!_h(t)&&!this.hdr[t]&&fg(t).catch(()=>{})}keep(e,t){let n=t.image.data,r=t.image.width,i=t.image.height,a=-1,o=0,s=n instanceof Uint16Array;for(let e=0;e<i;e+=2)for(let t=0;t<r;t+=2){let i=(e*r+t)*4,c=s?tt.fromHalfFloat(n[i])+tt.fromHalfFloat(n[i+1]):n[i]+n[i+1];c>a&&(a=c,o=e*r+t)}let c=((o%r+.5)/r-.5)*2*Math.PI;t.userData.az=Math.atan2(Math.cos(c),Math.sin(c)),this.hdr[e]={t,amb:pg(t),env:this.pm.fromEquirectangular(t).texture}}async greySky(){if(W)return null;if(!this.hdr.overcast){let e=await fg(`overcast`);this.hdr.overcast||this.keep(`overcast`,e)}let e=this.hdr.overcast,t=e=>e[0]*.3+e[1]*.55+e[2]*.15;return{env:e.env,m:t(this.hdr[this.w.hdr].amb[0])/Math.max(.01,t(e.amb[0]))}}async setWeather(e,t=null){let n=this.w=og[e];if(this.wk=e,this.storm&&=(this.storm.view.set(null),null),!this.hdr.neon&&n.hdr===`neon`){let e=this.neonSky(),t=this.neonSky(!0);this.hdr.neon={t:e,amb:pg(t),env:this.pm.fromEquirectangular(t).texture},t.dispose()}if(!this.hdr[n.hdr]&&_h(n.hdr)){let e=tg(n.hdr),t=tg(n.hdr,!0);this.hdr[n.hdr]={t:e,amb:pg(t),env:this.pm.fromEquirectangular(t).texture},t.dispose()}if(!this.hdr[n.hdr]){let t=await fg(n.hdr);if(this.wk!==e&&this.hdr[n.hdr])return;this.keep(n.hdr,t)}let r=this.hdr[n.hdr],i=this.scene,a=t??2.2,o=n.rot??a-r.t.userData.az;i.background=r.t,i.environment=r.env,i.backgroundRotation.set(0,o,0),i.environmentRotation.set(0,o,0),i.backgroundIntensity=n.bg,i.environmentIntensity=n.env;let s=n.el*Math.PI/180;this.sd=new R(Math.sin(a)*Math.cos(s),Math.sin(s),Math.cos(a)*Math.cos(s)),this.stars&&=(this.stars.removeFromParent(),this.stars.geometry.dispose(),this.stars.material.dispose(),null),n.stars&&(this.stars=gh(p?n.stars*.6|0:n.stars,-.05,a+Math.PI*.4,.52),i.add(this.stars),this.dots?.()),ng.uSunDir.value.copy(this.sd),ng.uSunFog.value.set(n.sunFog),i.fog.color.set(n.fog),ng.uFogC.value.set(n.fog),i.fog.density=n.den,this.bloom&&(this.bloom.strength=n.bl??.22),rg.uSky.value.fromArray(r.amb[0]).multiplyScalar(n.env),rg.uGnd.value.fromArray(r.amb[1]).multiplyScalar(n.env),this.sun.color.set(n.sun),this.sun.intensity=n.sunI;let c=this.fin.uniforms;c.uLift.value.fromArray(n.lift),c.uGain.value.fromArray(n.gain),c.uSat.value=n.sat,c.uExp.value=n.exp,c.uRain.value=+!!n.rain,p&&(this.r.toneMappingExposure=n.exp*(e===`shop`?1:n.sunI>4?.9:.96)),this.L={sun:n.sunI,bg:n.bg,env:n.env,sky:rg.uSky.value.clone(),gnd:rg.uGnd.value.clone(),fog:new G(n.fog),den:n.den}}tint(){let e=this.L;if(!e)return;let t=this.storm,n=t?.k||0,r=t?.q,i=this.scene,a=(t?.fl||0)*n,o=n?1-n*r.sky:1;this.sun.intensity=e.sun*(n?1-n*r.sun:1),i.backgroundIntensity=e.bg,i.environmentIntensity=e.env*o+a*.25;{let e=t?.grey,r=this.hdr[this.w.hdr];e&&n>.42?(i.environment=e.env,i.environmentIntensity*=e.m):r&&i.environment!==r.env&&(i.environment=r.env),e&&(i.environmentIntensity*=1-.35*Math.max(0,1-Math.abs(n-.42)/.2))}rg.uSky.value.copy(e.sky),rg.uGnd.value.copy(e.gnd).multiplyScalar(o);let s=i.fog.color.copy(e.fog);if(n){let e=rg.uSky.value,t=(e.r+e.g+e.b)/3,i=this._c||=new G;e.lerp(i.setRGB(t*r.tint[0],t*r.tint[1],t*r.tint[2]),n*.7).multiplyScalar(o).addScalar(a*.18);let c=(s.r*.3+s.g*.55+s.b*.15)*r.lum+.006;s.lerp(i.setRGB(c*r.tint[0],c*r.tint[1],c*r.tint[2]),Math.min(.9,n*1.35))}ng.uFogC.value.copy(s),ng.uSunFog.value.set(this.w.sunFog).multiplyScalar(1-n*.9),i.fog.density=e.den+(n?n*r.den:0),this.fin.uniforms.uRain.value=this.w.rain?1:r?.flash&&!r.round?n*.8:0}shadowAt(e,t,n=70){let r=this.sun,i=r.shadow.camera,a=n*2/r.shadow.mapSize.x*4,o=Math.round((e.x+t.x*n*.62)/a)*a,s=Math.round((e.z+t.z*n*.62)/a)*a;r.target.position.set(o,e.y,s),r.position.copy(r.target.position).addScaledVector(this.sd,260),i.right!==n&&(i.left=i.bottom=-n,i.right=i.top=n,i.near=20,i.far=620,i.updateProjectionMatrix()),r.target.updateMatrixWorld()}async prime(e){this.batch.scan(),this.dots(),ot(this.scene);let t=this.r.getRenderTarget(),n;p||this.r.setRenderTarget(this.rt);try{n=this.r.compileAsync(e,this.cam,this.scene)}finally{this.r.setRenderTarget(t)}await Promise.race([n,new Promise(e=>setTimeout(e,12e3))])}halo(e){if(W)return;let n=this.glo;if(!n){let e=document.createElement(`canvas`);e.width=e.height=256;let r=e.getContext(`2d`),i=r.createRadialGradient(128,128,0,128,128,128);for(let[e,t]of[[0,1],[.05,.92],[.09,.5],[.2,.24],[.42,.09],[.7,.025],[1,0]])i.addColorStop(e,`rgba(255,255,255,${t})`);r.fillStyle=i,r.fillRect(0,0,256,256),n=this.glo=new t(new mt({map:new g(e),blending:2,depthWrite:!1,transparent:!0,fog:!1,toneMapped:!1})),n.renderOrder=3,n.frustumCulled=!1,n.matrixAutoUpdate=!0,this.scene.add(n)}let r=this.w,i=r.night===1||r.sunI<2?0:Math.min(1,r.sunI/4.5)*Math.min(1,Math.max(0,e*1.5))*(1-(this.storm?.k||0));if(n.visible=i>.02,!n.visible)return;let a=5200;n.position.copy(this.cam.position).addScaledVector(this.sd,a),n.scale.setScalar(a*(r.el<20?1.15:.8)),n.material.color.set(r.sun).multiplyScalar(i*.85),n.updateMatrix(),n.updateMatrixWorld(!0)}render(e,t=0){this.t+=e;let n=this.fin.uniforms;n.uT.value=this.t%100,n.uSpeed.value=t;let r=this._v||=new R;r.copy(this.cam.position).addScaledVector(this.sd,1e3).project(this.cam);let i=this.cam.getWorldDirection(this._d||=new R).dot(this.sd);n.uSun.value.set(r.x*.5+.5,r.y*.5+.5,0),n.uRay.value=i>0&&!this.w.night&&this.w.sunI>2?.24*Math.min(1,i*1.6)*(1-(this.storm?.k||0)):0,this.r.info.reset(),p?(this.halo(i),this.fr=(this.fr||0)+1,this.fr%2&&!W&&(this.r.shadowMap.needsUpdate=!0),this.r.render(this.scene,this.cam)):this.comp.render(e)}},gg=4.4,_g=class{constructor(){this.id=`pass`,this.name=`Alpine Pass`,this.track=new si,this.grip=1,this.scene=new ft,this.sf=null}prep(){let e=this.track,t=this.gs=16,n=this.x0=Math.min(...e.X)-420,r=this.z0=Math.min(...e.Z)-380,i=Math.max(...e.X)+420,a=Math.max(...e.Z)+520;this.gx=Math.ceil((i-n)/t)+1,this.gz=Math.ceil((a-r)/t)+1;let o=[];for(let t=0;t<e.n;t+=6)o.push([e.X[t],e.Z[t],e.Y[t]]);let s=this.field=new Float32Array(this.gx*this.gz),c=this.dist=new Float32Array(this.gx*this.gz);for(let e=0;e<this.gz;e++)for(let i=0;i<this.gx;i++){let a=n+i*t,l=r+e*t,u=0,d=0,f=1e18;for(let e of o){let t=(e[0]-a)**2+(e[1]-l)**2;t<f&&(f=t);let n=1/(t+260)**2;u+=n*e[2],d+=n}s[e*this.gx+i]=u/d,c[e*this.gx+i]=Math.sqrt(f)}}bil(e,t,n){let r=K((t-this.x0)/this.gs,0,this.gx-1.001),i=K((n-this.z0)/this.gs,0,this.gz-1.001),a=Math.floor(r),o=Math.floor(i),s=r-a,c=i-o,l=this.gx;return ii(ii(e[o*l+a],e[o*l+a+1],s),ii(e[(o+1)*l+a],e[(o+1)*l+a+1],s),c)}near(e,t){return this.bil(this.dist,e,t)>58?-1:this.track.nearest(e,t,1)}natural(e,t){let n=this.bil(this.dist,e,t),r=this.bil(this.field,e,t),i=q(18,260,n);return r+=i*(ni(e*.0021+3.1,t*.0021-1.7,5)*190-55)+q(8,50,n)*ai(e*.02,t*.02,4)*9+ai(e*.11,t*.11,3)*1.1*q(6,14,n)}height(e,t,n=-1){let r=this.track,i=n>=0?n:this.near(e,t),a=this.natural(e,t);if(i<0)return a;let o=r.project(e,t,i),s=Math.abs(o.t);if(s>26)return a;let c=o.y+K(o.t,-5.9,5.9)*-Math.tan(o.b),l=a>c,u=l?q(6.300000000000001,12.9,s):q(6.800000000000001,18.9,s),d=l?1.25:1.35,f=c+(a-c)*d;return ii(c-.06-(l?0:.12)*q(5.9,6.9,s),ii(f,a,q(12,26,s)),u)}ground(e,t,n,r){let i=this.track.project(e,t,n.hint);n.hint=i.i;let a=Math.abs(i.t);if(a<5.9){let n=Math.tan(-i.b),o=i.y+i.t*n,s=Math.sin(i.h),c=Math.cos(i.h),l=i.g,u=-(l*s+n*c),d=-(l*c-n*s),f=1/Math.hypot(u,1,d);r.nx=u*f,r.ny=f,r.nz=d*f,r.y=o+oi(e*.9,t*.9)*.004,a>gg?(r.mu=.72,r.rr=.05,r.k=1,r.y+=oi(e*2.1,t*2.1)*.02-.02):(r.mu=1,r.rr=.012,r.k=0)}else{let n=this.height(e,t,i.i),a=.7,o=this.height(e+a,t,i.i),s=this.height(e,t+a,i.i),c=(n-o)/a,l=(n-s)/a,u=1/Math.hypot(c,1,l);r.nx=c*u,r.ny=u,r.nz=l*u,r.y=n,r.mu=.5,r.rr=.12,r.k=2}}wall(e,t,n){let r=this.track.project(e,t,n.hint),i=5.9-.35;return r.t>i?[-Math.cos(r.h),Math.sin(r.h),r.t-i,Math.sin(r.h),Math.cos(r.h)]:r.t<-5.550000000000001?[Math.cos(r.h),-Math.sin(r.h),-5.550000000000001-r.t,Math.sin(r.h),Math.cos(r.h)]:null}async build(e,t=()=>{}){if(this.gfx=e,this.prep(),t(.1,`Shaping the mountain`),await 0,this.sideInfo(),this.road(),this.terrain(),t(.35,`Laying the road`),await new Promise(e=>setTimeout(e)),this.barriers(),this.peaks(),this.gallery(),p){let e=this.scene.children.filter(e=>e.isMesh&&!e.isInstancedMesh&&e.frustumCulled&&!e.geometry.attributes.aD&&e.material!==this.roadMat);this.scene.remove(...e);for(let t of _r(e,()=>420))this.scene.add(t)}t(.5,`Planting the forest`),await new Promise(e=>setTimeout(e));let[n,r]=await Promise.all([cr(`trees`),cr(`props`)]);return await en([`twig_c`,`trunk_c`,`bark_c`,`sbark_c`].map(e=>cn(e,!0))),this.plant(e,n,r),this.lamps(r),t(.75,`Setting the light`),ag(this.scene),se(this.scene),this}sideInfo(){let e=this.track;this.up=new Int8Array(e.n);for(let t=0;t<e.n;t++){let n=e.H[t],r=Math.cos(n),i=Math.sin(n),a=this.natural(e.X[t]+r*13,e.Z[t]-i*13),o=this.natural(e.X[t]-r*13,e.Z[t]+i*13);this.up[t]=a>o?1:-1}let t=this.up.slice();for(let n=0;n<e.n;n++){let r=0;for(let i=-14;i<=14;i++)r+=t[K(n+i,0,e.n-1)];this.up[n]=r>=0?1:-1}this.gal=[];let n=0;for(let t=900;t<e.n-300;t++){let r=0;for(let n=0;n<70&&Math.abs(e.K[t+n])<.0035&&this.up[t+n]===this.up[t];n++)r++;r>n&&(n=r,this.gal=[t+4,t+r-4])}}strip(e,t,n,r=1,i=!1){let a=this.track,o=t-e+1,s=n.length,c=new Float32Array(o*s*3),l=new Float32Array(o*s*2),u=[];for(let t=0;t<o;t++){let i=e+t,o=a.H[i],d=Math.cos(o),f=Math.sin(o),p=Math.tan(-a.B[i]);if(n.forEach(([e,n,o,u],m)=>{let h=t*s+m,g=K(e,-5.9,5.9);c[h*3]=a.X[i]+d*e,c[h*3+1]=a.Y[i]+g*p+n,c[h*3+2]=a.Z[i]-f*e,l[h*2]=i*2*r,l[h*2+1]=o}),t)for(let e=0;e<s-1;e++){let n=t*s+e;u.push(n-s,n,n-s+1,n-s+1,n,n+1)}}let d=new P;return d.setAttribute(`position`,new j(c,3)),d.setAttribute(`uv`,new j(l,2)),d.setIndex(u),d.computeVertexNormals(),d}add(e,t,n=!0,r=!0){let i=new f(e,t);return i.castShadow=n,i.receiveShadow=r,this.scene.add(i),i}road(){let e=this.track,t=this.roadMat=z(`asphalt`,{roughness:1});t.normalScale.set(.9,.9),this.uWet={value:0},t.onBeforeCompile=e=>{e.uniforms.uWet=this.uWet,e.uniforms.nT={value:dt()},e.uniforms.wornC={value:cn(`asphalt_worn_c`,!0)},e.uniforms.gravC={value:cn(`gravel_c`,!0)},e.vertexShader=`varying vec2 vR;varying vec3 vWp;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vR=uv;vWp=position;`).replace(`#include <uv_vertex>`,`#include <uv_vertex>
vMapUv=`+(W?``:`vNormalMapUv=`)+(p?``:`vRoughnessMapUv=vAoMapUv=`)+`uv/3.2;`),e.fragmentShader=`varying vec2 vR;varying vec3 vWp;uniform float uWet;uniform sampler2D wornC,gravC;float gWet;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}uniform sampler2D nT;float ns(vec2 p){return texture2D(nT,p/64.).r;}
    float fb(vec2 p){return texture2D(nT,p/64.).g;}
`+e.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
    float s=vR.x,t=vR.y,at=abs(t);vec3 w=texture2D(wornC,vR/4.7).rgb;float big=fb(vR*.11);diffuseColor.rgb=mix(diffuseColor.rgb,w,smoothstep(.42,.62,big)*.75);
    diffuseColor.rgb*=.62+.5*fb(vR*vec2(.05,.5));
    // rubbered-in wheel lines
    float lane=abs(at-2.15);float tr=exp(-pow((lane-.78)/.34,2.));diffuseColor.rgb*=1.-.30*tr*(.6+.6*fb(vR*vec2(.03,1.3)));
    // repaired patches and cracks
    vec2 pc=floor(vR/vec2(17.,2.2));float ph=hs(pc);vec2 pf=fract(vR/vec2(17.,2.2));float pa=step(.86,ph)*step(.06,pf.x)*step(pf.x,.3+.6*hs(pc+4.))*step(.05,pf.y)*step(pf.y,.95);diffuseColor.rgb*=1.-.28*pa;
    float cr=abs(fb(vR*vec2(.55,.8)+2.*fb(vR*.7))-.46);float crm=smoothstep(.010,.002,cr)*smoothstep(.4,.6,fb(vR*.09+9.));diffuseColor.rgb*=1.-.6*crm;
    // paint
    float wr=smoothstep(.30,.52,fb(vR*vec2(1.7,5.))+.12);float cl=smoothstep(.075,.055,at)*step(fract(s/9.),.55);float el=smoothstep(.07,.05,abs(at-4.02));vec3 pt=vec3(.62,.60,.56);diffuseColor.rgb=mix(diffuseColor.rgb,pt,(cl+el)*wr*.85);
    // gravelly shoulder
    float ed=smoothstep(4.3,4.62,at+.35*(fb(vR*vec2(.9,1.2))-.5));vec3 gv=texture2D(gravC,vR/2.4).rgb*.8;diffuseColor.rgb=mix(diffuseColor.rgb,gv,ed);
    float dust=smoothstep(3.3,4.6,at)*fb(vR*.6)*.5;diffuseColor.rgb=mix(diffuseColor.rgb,gv*.8,dust*(1.-ed));
    float pud=smoothstep(.50,.62,fb(vR*vec2(.13,.33)+5.));gWet=clamp(uWet*(.55+.6*pud)+uWet*uWet*.35,0.,1.)*(1.-ed*.6);diffuseColor.rgb*=1.-.45*gWet;`).replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>
    roughnessFactor=mix(clamp(roughnessFactor*.95-.12*tr,.35,1.),.045+.12*(1.-pud),smoothstep(.3,.95,gWet));`).replace(`#include <normal_fragment_maps>`,`#include <normal_fragment_maps>
    normal=normalize(mix(normal,nonPerturbedNormal,smoothstep(.35,.9,gWet)*.92));`)};let n=[-5.9,-4.9,-4.3,-2.9,-1.4,0,1.4,2.9,4.3,4.9,5.9].map(e=>[e,Math.abs(e)>5?-.05:Math.abs(e)>4.4?-.015:.02,e]);for(let r=0;r<e.n-1;r+=100)this.add(this.strip(r,Math.min(r+100,e.n-1),n),t,!1)}terrain(){let e=this.track,t=this.terrMat=ur({roughness:1,vertexColors:!1});t.onBeforeCompile=e=>{let t=p?{gC:cn(`grass_c`,!0),fC:cn(`forest_c`,!0),cC:cn(`cliff_c`,!0),lC:cn(`leafy_c`,!0)}:{gC:cn(`grass_c`,!0),gN:cn(`grass_n`),fC:cn(`forest_c`,!0),fN:cn(`forest_n`),cC:cn(`cliff_c`,!0),cN:cn(`cliff_n`),lC:cn(`leafy_c`,!0)};for(let n in t)e.uniforms[n]={value:t[n]};e.uniforms.nT={value:dt()},e.vertexShader=`attribute vec2 aD;varying vec3 vP;varying vec3 vNw;varying vec2 vD;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vP=position;vNw=normal;vD=aD;`),e.fragmentShader=p?`varying vec3 vP;varying vec3 vNw;varying vec2 vD;uniform sampler2D gC,fC,cC,lC,nT;
`+e.fragmentShader.replace(`#include <map_fragment>`,`vec3 N=normalize(vNw);vec2 p=vP.xz;float n1=texture2D(nT,p*.1/64.).g*1.05;vec3 a=texture2D(gC,p/7.).rgb,b=texture2D(fC,p/4.3).rgb*.85,l=texture2D(lC,p/3.1).rgb;float f=smoothstep(.36,.6,n1+.12*smoothstep(8.,30.,vD.x));vec3 g=mix(mix(a,l,.4*smoothstep(.45,.7,texture2D(nT,p*.08/64.).r)),b,f);vec2 q=(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/9.;vec3 c=texture2D(cC,q).rgb*(.45+1.5*texture2D(cC,q*.23).rgb);g*=mix(vec3(.60,.78,.46),vec3(.42,.56,.34),smoothstep(14.,60.,vD.x)*(.5+.5*n1));float st=smoothstep(.80,.66,N.y+.16*(n1-.5));vec3 col=mix(g,c*vec3(.74,.76,.80),st);col=mix(col,vec3(.86,.89,.95),smoothstep(505.,640.,vP.y+60.*(n1-.5))*smoothstep(.55,.8,N.y));diffuseColor.rgb=col;`).replace(`#include <normal_fragment_maps>`,`normal=normalize((viewMatrix*vec4(N,0.)).xyz);`):`varying vec3 vP;varying vec3 vNw;varying vec2 vD;uniform sampler2D gC,gN,fC,fN,cC,cN,lC;
    float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}uniform sampler2D nT;float ns(vec2 p){return texture2D(nT,p/64.).r;}
    vec3 tNm;
`+e.fragmentShader.replace(`#include <map_fragment>`,`
    vec3 N=normalize(vNw);vec2 p=vP.xz;float n1=ns(p*.045)*.6+ns(p*.17)*.3+ns(p*.6)*.1;
    vec3 a=texture2D(gC,p/7.).rgb*mix(.75,1.1,ns(p*.013)),b=texture2D(fC,p/4.3).rgb*.85,l=texture2D(lC,p/3.1).rgb;
    vec3 an=texture2D(gN,p/7.).xyz*2.-1.,bn=texture2D(fN,p/4.3).xyz*2.-1.;
    float f=smoothstep(.36,.6,n1+.12*smoothstep(8.,30.,vD.x));vec3 g=mix(mix(a,l,.5*smoothstep(.45,.7,ns(p*.08+4.))),b,f);vec3 gn=mix(an,bn,f);
    vec3 bw=pow(abs(N),vec3(4.));bw/=bw.x+bw.y+bw.z;vec3 q=vP/9.;vec3 c=texture2D(cC,q.zy).rgb*bw.x+texture2D(cC,q.xz).rgb*bw.y+texture2D(cC,q.xy).rgb*bw.z;vec3 c2=texture2D(cC,q.zy*.23).rgb*bw.x+texture2D(cC,q.xz*.23).rgb*bw.y+texture2D(cC,q.xy*.23).rgb*bw.z;c=c*(.45+c2*1.5);
    vec3 cn=(texture2D(cN,q.zy).xyz*2.-1.)*bw.x+(texture2D(cN,q.xz).xyz*2.-1.)*bw.y+(texture2D(cN,q.xy).xyz*2.-1.)*bw.z;
    float st=smoothstep(.80,.66,N.y+.16*(n1-.5));g*=mix(vec3(.68,.82,.55),vec3(.52,.64,.42),smoothstep(14.,60.,vD.x)*(.5+.5*n1));vec3 col=mix(g,c*vec3(.80,.81,.84),st);tNm=mix(gn,cn*1.4,st);
    float snow=smoothstep(505.,640.,vP.y+60.*(n1-.5))*smoothstep(.55,.8,N.y);col=mix(col,vec3(.86,.89,.95),snow);
    diffuseColor.rgb=col;`).replace(`#include <normal_fragment_maps>`,p?`normal=normalize((viewMatrix*vec4(normalize(vNw),0.)).xyz);`:`vec3 wn=normalize(vNw+vec3(tNm.x,0.,-tNm.y)*.75);normal=normalize((viewMatrix*vec4(wn,0.)).xyz);`)};let n=new Map,r=this.x0+(this.gx-1)*this.gs,i=this.z0+(this.gz-1)*this.gs;for(let t=this.x0;t<r;t+=96)for(let r=this.z0;r<i;r+=96){let i=1e9;for(let e=0;e<=2;e++)for(let n=0;n<=2;n++)i=Math.min(i,this.bil(this.dist,t+e*96/2,r+n*96/2));let a=p?i<44?4:i<130?9.6:24:i<62?2.4:i<170?6:16,o=96/a,s=new Float32Array((o+3)**2*3),c=new Float32Array((o+3)**2*2),l=[],u=o+3;for(let n=0;n<u;n++)for(let i=0;i<u;i++){let d=K(n-1,0,o),f=K(i-1,0,o),p=t+d*a,m=r+f*a,h=n===0||i===0||n===u-1||i===u-1,g=this.near(p,m),_=this.height(p,m,g),v=60;if(g>=0){let t=e.project(p,m,g);(v=Math.abs(t.t))<5.9+.2?_=Math.min(_,t.y-Math.abs(t.t*Math.tan(t.b)))-.35-.25*(5.9-v<1.5?0:1):v<8.3&&(_-=.02)}let y=n*u+i;s.set([p,_-(h?a*.8+.6:0),m],y*3),c[y*2]=v,n&&i&&l.push(y-u-1,y-u,y-1,y-1,y-u,y)}let d=new P;d.setAttribute(`position`,new j(s,3)),d.setAttribute(`aD`,new j(c,2)),d.setIndex(l);let f=new Float32Array(s.length),m=Math.max(.8,a*.5);for(let e=0;e<s.length;e+=3){let t=s[e],n=s[e+2],r=this.near(t,n),i=this.height(t-m,n,r)-this.height(t+m,n,r),a=this.height(t,n-m,r)-this.height(t,n+m,r),o=1/Math.hypot(i,2*m,a);f.set([i*o,2*m*o,a*o],e)}d.setAttribute(`normal`,new j(f,3));let h=a>=16,g=h?576:p?420:288,_=Math.floor((t-this.x0)/g)+`|`+Math.floor((r-this.z0)/g)+`|`+h,v=n.get(_);v||n.set(_,v=[]),v.push(d)}for(let[e,r]of n)this.add(c(r),t,!p&&e.endsWith(`false`))}barriers(){let e=this.track,t=z(`stonewall`),n=z(`concrete`),r=ur({color:0xb9bcc0,metalness:.85,roughness:.42,side:2}),i=ur({color:9277330,metalness:.7,roughness:.55});r.onBeforeCompile=e=>{e.uniforms.nT={value:dt()},e.vertexShader=`varying vec2 vR;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vR=uv;`),e.fragmentShader=`varying vec2 vR;float hs(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}uniform sampler2D nT;float ns(vec2 p){return texture2D(nT,p/64.).r;}
`+e.fragmentShader.replace(`#include <map_fragment>`,`float r=ns(vR*vec2(1.3,9.))*.6+ns(vR*vec2(6.,30.))*.4;diffuseColor.rgb*=.62+.5*r;float ru=smoothstep(.68,.85,r);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.24,.12,.06),ru*.8);`).replace(`#include <roughnessmap_fragment>`,`float roughnessFactor=roughness+.25*r;`)},this.posts=[];let a=0;for(;a<e.n-1;){let i=a;for(;i<e.n-1&&this.up[i]===this.up[a]&&i-a<100;)i++;let o=this.up[a],s=o*5.95,c=1.55,l=[[s,-.5,-.5/2.6],[s+o*.12,c,c/2.6],[s+o*.55,1.57,2/2.6],[s+o*.6,-.4,3.75/2.6]];o<0&&(l=l.reverse()),this.add(this.strip(a,i,l,1/2.6),t);let u=[[s-o*.05,c,0],[s-o*.05,1.69,.1],[s+o*.62,1.69,.5],[s+o*.62,1.45,.6]];o<0&&(u=u.reverse()),this.add(this.strip(a,i,u,1/2.2),n);let d=-o*5.92,f=o,p=[[d,.42,0],[d+f*.05,.47,.1],[d+f*.05,.53,.2],[d-f*.02,.58,.3],[d-f*.02,.62,.4],[d+f*.05,.67,.5],[d+f*.05,.73,.6],[d,.78,.7]];o>0&&(p=p.reverse());let m=this.strip(a,i,p);this.add(m,r);for(let e=a;e<i;e+=1)this.posts.push([e,d-f*.07]);a=i}let o=new nn(.09,1.2,.12),s=new h,l=new _n,u=new R(0,1,0);p&&o.setIndex([...o.index.array].slice(0,12).concat([...o.index.array].slice(24)));let d=p?this.posts.filter((e,t)=>t%2==0):this.posts;for(let t=0;t<d.length;t+=p?240:60){let n=d.slice(t,t+(p?240:60)),r=new V(o,i,n.length);n.forEach(([t,n],i)=>{let a=e.H[t];s.compose(new R(e.X[t]+Math.cos(a)*n,e.Y[t]+n*Math.tan(-e.B[t])+.18,e.Z[t]-Math.sin(a)*n),l.setFromAxisAngle(u,a),new R(1,1,1)),r.setMatrixAt(i,s)}),r.receiveShadow=!0,r.castShadow=!p,r.computeBoundingSphere(),this.scene.add(r)}let m=document.createElement(`canvas`);m.width=256,m.height=128;let _=m.getContext(`2d`);_.fillStyle=`#e9e6df`,_.fillRect(0,0,256,128),_.fillStyle=`#a3283a`;for(let e=0;e<2;e++){_.beginPath();let t=20+e*115;_.moveTo(t,10),_.lineTo(t+45,10),_.lineTo(t+100,64),_.lineTo(t+45,118),_.lineTo(t,118),_.lineTo(t+55,64),_.fill()}let v=new g(m);v.colorSpace=de;let b=ur({map:v,roughness:.6,side:2}),x=new ge(1.1,.55),S=[],C=[],w=new y(.03,.03,1.6,6);for(let t=6;t<e.n-6;t+=5){if(Math.abs(e.K[t])<.034)continue;let n=-Math.sign(e.K[t])*6.3500000000000005,r=e.H[t],i=new f(x,b),a=Math.sign(n)===this.up[t];i.position.set(e.X[t]+Math.cos(r)*n,e.Y[t]+(a?2.15:1.3)+n*Math.tan(-e.B[t]),e.Z[t]-Math.sin(r)*n),i.rotation.y=r+Math.PI-Math.sign(n)*.75,e.K[t]>0&&(i.scale.x=-1),i.updateMatrix(),S.push(x.clone().applyMatrix4(i.matrix)),C.push(w.clone().translate(i.position.x,i.position.y-.8,i.position.z))}this.add(c(S),b),this.add(c(C),i)}peaks(){let e=ur({roughness:1});e.defines={...e.defines,FAR_PEAK:1},e.onBeforeCompile=e=>{e.uniforms.cC={value:cn(`cliff_c`,!0)},e.vertexShader=`varying vec3 vP;varying vec3 vNw;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vP=position;vNw=normal;`),e.fragmentShader=`varying vec3 vP;varying vec3 vNw;uniform sampler2D cC;
`+e.fragmentShader.replace(`#include <map_fragment>`,`vec3 N=normalize(vNw);vec3 r=texture2D(cC,vP.xy/420.).rgb*texture2D(cC,vP.zy/1300.).rgb*2.2+.06;float n=texture2D(cC,vP.xz/900.).r;float sn=smoothstep(780.,1250.,vP.y+n*500.)*smoothstep(.42,.72,N.y+n*.3);vec3 fo=vec3(.055,.075,.045)*(.6+n);diffuseColor.rgb=mix(mix(fo,r,smoothstep(500.,900.,vP.y+n*300.)),vec3(.88,.91,.97),sn);${this.th?.peak||``}`)};let t=this.x0+this.gx*this.gs/2,n=this.z0+this.gz*this.gs/2,r=p?160:320,i=p?36:56,a=[],o=[];for(let e=0;e<=i;e++){let s=1500*8.2**(e/i);for(let i=0;i<=r;i++){let c=i/r*Math.PI*2,l=t+Math.cos(c)*s*1.18,u=n+Math.sin(c)*s,d=-260+q(1500,4200,s)*(ni(l*26e-5+7,u*26e-5+2,7)*2350-320)+q(1500,2300,s)*ai(l*.0016,u*.0016,4)*200;if(d*=1-q(10500,12300,s)*.4,a.push(l,d,u),i&&e){let t=r+1,n=e*t+i;o.push(n-t-1,n-1,n-t,n-t,n-1,n)}}}let s=new P;s.setAttribute(`position`,new at(a,3)),s.setIndex(o),s.computeVertexNormals();let c=this.add(s,e,!1,!1);c.frustumCulled=!1}gallery(){let e=this.track,[t,n]=this.gal;if(!t||n-t<20)return;let r=z(`concrete`),i=this.up[t],a=i*6.6000000000000005,o=-i*6.5,s=e=>i>0?e:e.slice().reverse();this.add(this.strip(t,n,s([[o-i*.9,5,0],[o-i*.9,5.7,.2],[a,6.3,3]]),.3125),r),this.add(this.strip(t,n,s([[a,6.2,0],[a,-.3,2]]),.3125),r),this.add(this.strip(t,n,s([[a,5.5,3],[o-i*.9,5,0]]),.3125),r);let c=new nn(.7,5.4,.6),l=c.attributes.uv;for(let e=0;e<l.count;e++)l.setY(e,l.getY(e)*2);for(let i=t;i<=n;i+=3){let t=e.H[i],n=new f(c,r);n.position.set(e.X[i]+Math.cos(t)*o,e.Y[i]+2.4,e.Z[i]-Math.sin(t)*o),n.rotation.y=t,n.castShadow=n.receiveShadow=!0,this.scene.add(n)}}plant(e,t,n){let r=this.track,i=ri(11),a=[],o=(this.gx-1)*this.gs,s=(this.gz-1)*this.gs;for(let e=0;e<6e4&&a.length<(p?13e3:24e3);e++){let e=this.x0+i()*o,t=this.z0+i()*s,n=this.bil(this.dist,e,t);if(i()>q(700,60,n)*.8+.2||ai(e*.012,t*.012,3)<-.24&&i()<.85)continue;let c=this.near(e,t),l=99;if(c>=0&&(l=Math.abs(r.project(e,t,c).t)),l<9.2)continue;let u=this.height(e,t,c),d=Math.hypot(this.height(e+3,t,c)-u,this.height(e,t+3,c)-u)/3;if(d>1.15||u>560)continue;let f=i(),p=l<16&&f<.55?1+(i()<.5?0:1):f<.66?0:f<.84?1:2;a.push({x:e,y:u-.25-d*.3,z:t,s:(p?1:.82)+i()*.55,r:i()*6.283,k:p})}this.items=a,this.forest=new sm(e,t,a),this.scene.add(this.forest.g);let c=e=>{e.updateWorldMatrix(!0,!1);let t=e.geometry.clone();for(let e of Object.keys(t.attributes)){let n=t.attributes[e],r=new Float32Array(n.count*n.itemSize);for(let e=0;e<n.count;e++)for(let t=0;t<n.itemSize;t++)r[e*n.itemSize+t]=n.getComponent(e,t);t.setAttribute(e,new j(r,n.itemSize))}return t.applyMatrix4(e.matrixWorld),t},l=(e,t,a,o,s,l,u,d)=>{let f=[];n.getObjectByName(e).traverse(e=>e.isMesh&&f.push(e));let m=new Map;for(let n=0;n<t;n++){let t=Math.floor(i()*(r.n-2)),n=(i()<.5?1:-1)*(a+(o-a)*i()**1.7),c=r.H[t],u=r.X[t]+Math.cos(c)*n,d=r.Z[t]-Math.sin(c)*n;if(Math.abs(r.project(u,d,t).t)<a-.05)continue;let f=this.near(u,d);if(Math.abs(r.project(u,d,f).t)<a-.05)continue;let h=this.height(u,d,f),g=Math.floor(t/(e===`grassclump`?p?40:36:90)),_=m.get(g);_||m.set(g,_=[]),_.push([u,h,d,s+(l-s)*i(),i()*6.28])}for(let t of f){let n=c(t);p&&e!==`boulder`&&n_(n,e===`grassclump`?.16:.17);let r=t.material.clone();(r.transparent||r.alphaTest||r.map&&e!==`boulder`)&&(r.transparent=!1,r.alphaTest=.4,r.side=2,r.depthWrite=!0),r.metalness=0,r.roughness=.9,d&&r.color.set(d),e!==`boulder`&&(r.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <normal_fragment_begin>`,`vec3 normal=normalize(mix(normalize(vNormal),normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),.7));vec3 nonPerturbedNormal=normal;`)});for(let t of m.values()){let i=new V(n,r,t.length),a=new h,o=new _n,s=new R(0,1,0);t.forEach(([e,t,n,r,c],l)=>{a.compose(new R(e,t-.03,n),o.setFromAxisAngle(s,c),new R(r,r,r)),i.setMatrixAt(l,a)}),i.computeBoundingSphere(),i.castShadow=u&&!(p&&e!==`boulder`),i.receiveShadow=!0,i.userData.lod=p?e===`grassclump`?26:70:e===`grassclump`?70:160,this.scene.add(i),(this.small||=[]).push(i)}}};l(`grassclump`,p?7e3:15e3,6.7,13,1.3,2.9,!1,0xc9c79a),l(`shrubA`,p?800:1500,7.2,18,.6,1.3,!0),l(`shrubB`,p?700:1300,7.2,18,.6,1.3,!0),l(`boulder`,420,8.4,22,.35,1.5,!0)}lamps(e){let n=this.track,r=e.getObjectByName(`lamp`);this.lampPos=[],r.updateWorldMatrix(!0,!0);for(let e=30;e<n.n-20;e+=34){let t=this.up[e]*6.65,i=n.H[e];if(e>this.gal[0]-6&&e<this.gal[1]+6)continue;let a=r.clone(),o=new ft;o.add(a),o.position.set(n.X[e]+Math.cos(i)*t,n.Y[e]+.2,n.Z[e]-Math.sin(i)*t),o.rotation.y=i+(this.up[e]>0?-1:1)*Math.PI/2,o.scale.setScalar(1.25),o.traverse(e=>{e.isMesh&&(e.castShadow=!p)}),this.scene.add(o),(this.lampG||=[]).push(o),this.lampPos.push([o.position.x-Math.cos(i)*this.up[e]*.5,o.position.y+4.6,o.position.z+Math.sin(i)*this.up[e]*.5,e])}this.pl=(p?[0]:[0,1,2]).map(()=>{let e=new ae(0xffc98a,0,26,1.05,.7,1.6);return this.scene.add(e,e.target),e});let i=new mt({map:t_(),color:0xffc98a,blending:2,depthWrite:!1,fog:!1});this.halos=this.lampPos.map(e=>{let n=new t(i);return n.position.set(e[0],e[1],e[2]),n.scale.setScalar(2.6),n.visible=!1,this.scene.add(n),n})}weather(e){this.grip=e.grip,this.uWet.value=e.wet,this.night=e.night||0,this.halos?.forEach(e=>e.visible=this.night>.5)}update(e,t,n){if(this.forest.update(e,t,this.gfx.sd,n),this.tk=(this.tk||0)+1,this.tk%12==1){for(let t of this.lampG)t.visible=Math.hypot(t.position.x-e.x,t.position.z-e.z)<(p?70:220);for(let t of this.small){let r=t.boundingSphere.center;t.visible=Math.hypot(r.x-e.x,r.z-e.z)-t.boundingSphere.radius<t.userData.lod*(n===`low`?.5:1)}if(this.night>.4){let t=this.lampPos.map(t=>[(t[0]-e.x)**2+(t[2]-e.z)**2,t]).sort((e,t)=>e[0]-t[0]);this.pl.forEach((e,n)=>{let r=t[n][1];e.position.set(r[0],r[1],r[2]),e.target.position.set(r[0],r[1]-5,r[2]),e.target.updateMatrixWorld(),e.intensity=260*this.night})}else this.pl.forEach(e=>e.intensity=0)}}},e_;function t_(){if(e_)return e_;let e=document.createElement(`canvas`);e.width=e.height=64;let t=e.getContext(`2d`),n=t.createRadialGradient(32,32,0,32,32,32);return n.addColorStop(0,`rgba(255,255,255,1)`),n.addColorStop(.25,`rgba(255,255,255,.35)`),n.addColorStop(1,`rgba(255,255,255,0)`),t.fillStyle=n,t.fillRect(0,0,64,64),e_=new g(e)}function n_(e,t){let n=e.index.array,r=e.attributes.position.count,i=new Int32Array(r).map((e,t)=>t),a=e=>{for(;i[e]!==e;)e=i[e]=i[i[e]];return e};for(let e=0;e<n.length;e+=3){let t=a(n[e]);i[a(n[e+1])]=t,i[a(n[e+2])]=t}let o=[],s=ri(5),c=new Map;for(let e=0;e<n.length;e+=3){let r=a(n[e]);c.has(r)||c.set(r,s()<t),c.get(r)&&o.push(n[e],n[e+1],n[e+2])}e.setIndex(o)}var Q=Math.PI/180,{hypot:r_,abs:$,min:i_,max:a_,sin:o_,cos:s_,sqrt:c_,sign:l_,PI:u_}=Math,d_=50*Q,f_=e=>{if(e<=0)return 0;let t=36*o_(d_);return e<t?36-c_(1296-e*e):36*(1-s_(d_))+(e-t)*Math.tan(d_)},p_=(e,t,n)=>{if(e<=0)return 0;let r=t*o_(n);return e<r?t-c_(t*t-e*e):t*(1-s_(n))+(e-r)*Math.tan(n)},m_=.75,h_=(e,t,n,r,i,a,o)=>({k:e,name:t,x:n,z:r,a:i*Q,w:a,...o,sn:o_(i*Q),cs:s_(i*Q)}),g_=(e,t,n,r,i,a,o,s,c)=>{let l=o_(r*Q),u=s_(r*Q),d=s/2;return[h_(`kick`,e,t-l*d,n-u*d,r,i,{r:a,al:o*Q,back:c,g:s}),h_(`kick`,e,t+l*d,n+u*d,r+180,i,{r:a,al:o*Q,back:c,g:s})]},__=[...g_(`South gap`,0,-108,0,9,34,29,34,1.1),...g_(`North gap`,0,108,0,9,34,29,34,1.1),...g_(`Mega gap`,-128,12,0,11,62,33,62,1.2),h_(`spine`,`The Spine`,122,-72,0,22,{r:24,al:44*Q}),h_(`pyr`,`Pyramid`,62,-104,0,7,{r:32,al:29*Q}),h_(`pyr`,`Flat top`,98,128,45,9,{r:32,al:26*Q}),h_(`cone`,`The Volcano`,0,0,0,13,{r:44,al:28*Q,run:9}),h_(`waves`,`Rollers`,-62,98,0,9,{n:5,l:17,h:1.5}),...g_(`Giga gap`,-262,0,0,12,70,36,90,1.3),...g_(`Corner gap`,195,195,135,10,46,31,48,1.1),...g_(`Last gap`,115,-255,75,9,40,30,40,1.1),...g_(`Half-pipe`,-186,-143,52,34,28,52,-60,1.2),h_(`spine`,`The Skyscraper`,0,268,90,24,{r:34,al:50*Q}),h_(`cone`,`The Crater`,255,-20,0,18,{r:60,al:30*Q,run:14}),h_(`waves`,`Dragon back`,-184,184,45,11,{n:4,l:34,h:3.6}),h_(`pyr`,`The Temple`,190,-190,45,14,{r:40,al:30*Q})],e1=e=>{for(let t of e){let e=t.r?t.r*o_(t.al):0;t.e=e,t.H=t.k===`waves`?t.h:t.k===`cone`?p_(e+t.run,t.r,t.al):p_(e,t.r,t.al),t.reach=t.k===`kick`?r_(e+t.H,t.w+t.H/m_):t.k===`spine`?r_(e,t.w+t.H/m_):t.k===`pyr`?(t.w+e)*1.42:t.k===`cone`?t.w+e+t.run:r_(t.n*t.l/2,t.w+t.H/m_)}return e};e1(__);function t1(e,t,n){let r=t-e.x,i=n-e.z,a=e.reach;if(r>a||r<-a||i>a||i<-a)return 0;let o=r_(r,i);if(o>=a)return 0;if(e.k===`cone`){let t=e.w+e.e+e.run-o;return o>=e.w?p_(t,e.r,e.al):e.H-5.2*(1-(o/e.w)**2)**1.4}let s=r*e.sn+i*e.cs,c=r*e.cs-i*e.sn;if(e.k===`pyr`)return i_(e.H,p_(e.w+e.e-a_($(s),$(c)),e.r,e.al));let l=(e.w-$(c))*m_+e.H;return l<=0?0:a_(0,i_(e.k===`kick`?s<=0?p_(s+e.e,e.r,e.al):a_(0,e.H-s*e.back):e.k===`spine`?p_(e.e-$(s),e.r,e.al):$(s)<e.n*e.l/2?e.h*(1-s_(2*u_*(s/e.l+e.n/2)))/2:0,l))}var n1=e=>e.map(([e,t,n,r=15,i=0])=>({x:e,z:t,R:r,y:i,a:n*Q,F:[o_(n*Q),0,s_(n*Q)],L:[s_(n*Q),0,-o_(n*Q)]})),r1=n1([[74,72,90],[-56,-98,270],[-75,-205,90],[-25,-226,90],[25,-247,90],[-70,262,270,23]]),i1=e=>{let t=K(e/(2*u_),0,1);return 21*t*t*(3-2*t)},a1=e=>{let t=K(e/(2*u_),0,1);return 126*t*(1-t)/(2*u_)},o1=e=>e.flatMap(e=>[[1,u_/2],[-1,u_*1.5]].flatMap(([t,n])=>[-1,1].map(r=>{let i=t*(e.R+1.5),a=i1(n)+r*(ui+.1);return[e.x+e.F[0]*i+e.L[0]*a,e.z+e.F[2]*i+e.L[2]*a,e.y]}))),s1=o1(r1),c1=e=>e.map(([e,t,n])=>({x:e,z:t,a:n*Q,sn:o_(n*Q),cs:s_(n*Q),w:3.4,l:6})),l1=c1([[0,-160,0],[0,160,180],[44,72,90],[-28,-98,270],[-128,-86,0],[-128,110,180],[122,-112,0],[122,-32,180],[0,-52,0],[0,52,180],[-262,-122,0],[-262,122,180],[-122,-205,90],[-45,262,270],[255,-100,0],[-255,125,45],[70,-267,75],[148,242,135],[242,148,315],[52,268,270],[146,-146,135],[-170,-226,90]]),u1=[[`S`,0,9.5,-108],[`T`,74,28.3,61.5],[`U`,-262,31,0],[`N`,255,23,-20],[`T`,0,f_(26)+1.3,356]],d1=176,f1=75,p1=[...Object.entries({"-1,-1":3,"0,-1":0,"1,-1":-2,"-1,0":2,"0,0":0,"1,0":-3,"-1,1":-1,"0,1":2,"1,1":0}).map(([e,t])=>{let[n,r]=e.split(`,`);return{x:n*d1,z:r*d1,a:f1,b:f1,y:t}}),{x:0,z:381,a:60,b:70,y:-12}],m1=p1.flatMap((e,t)=>[[-1,-1],[1,1],[1,-1]].slice(0,2+t%2).map(([t,n],r)=>r%2?[e.x+t*(e.a-6.5),e.y,e.z+n*(e.b-5),5.6,2.4,3.4]:[e.x+t*(e.a-7),e.y,e.z+n*(e.b-5.5),7,2.8,4.2])),h1=(e,t,n,r=0)=>e.find(e=>$(t-e.x)<=e.a+r&&$(n-e.z)<=e.b+r),g1=()=>{let e=[],t={r:50,al:17*Q,back:.8,g:30},n=70.6;for(let r=-1;r<2;r++)for(let i=-1;i<1;i++){let a=i<0?`First Street`:`Second Street`,o=i*d1,s=r*d1;e.push(h_(`kick`,a,o+n,s+42,90,7,t),h_(`kick`,a,o+d1-n,s-42,270,7,t))}for(let r=-1;r<2;r++)for(let i=-1;i<1;i++){let a=i<0?`Canal Street`:`Market Street`,o=r*d1,s=i*d1;e.push(h_(`kick`,a,o-42,s+n,0,7,t),h_(`kick`,a,o+42,s+d1-n,180,7,t))}return e},_1=p1[9],e0=e1([...g1(),h_(`kick`,`Leap of faith`,34,246.6,0,9,{r:50,al:17*Q,back:.8,g:60}),h_(`kick`,`The way back`,-34,_1.z-_1.b+9,180,9,{r:44,al:33*Q,back:1.1,g:60}),h_(`pyr`,`The Skylight`,0,-176,0,7,{r:26,al:24*Q}),h_(`spine`,`The Vent`,d1,0,0,16,{r:30,al:23*Q}),h_(`cone`,`The Water Tank`,-176,0,0,8,{r:32,al:22*Q,run:7}),h_(`waves`,`Air ducts`,d1,-176,0,9,{n:3,l:14,h:1.5}),h_(`pyr`,`The Glass House`,d1,d1,45,8,{r:28,al:22*Q})]);for(let e of e0)e.y=h1(p1,e.x,e.z).y;var t0=n1([[0,10.5,90,15,0],[-176,-165.5,90,15,3],[0,186.5,90,21,2],[-176,186.5,270,15,-1]].map(e=>e[2]===270?[e[0],e[1]-21,270,e[3],e[4]]:e)),n0=[[-280,0,13,60,50,17,.8,126,-4,18,28],[-200,6,12,60,44,24,1,127,6,17,26],[-120,-4,11,62,40,30,1.1,134,4,16,26],[-40,10,11,60,50,17,.8,140,-12,16,26],[40,0,10,64,46,26,1,159,4,15,24],[120,14,10,62,42,30,1.1,162,4,14,22],[200,-6,9,66,46,28,1,158,10,13,22],[280,8,9,66,40,33,1.1,212,8,14,24]],r0=e=>{let t=[],n=[];return e.forEach(([e,r,i,a,o,s,c,l,u,d,f],p)=>{t.push({x:e,z:0,a:i,b:a,y:r}),l!=null&&t.push({x:e,z:l,a:d,b:f,y:u}),n.push(h_(`kick`,`Isle `+(p+1),e,a-o*(1-s_(s*Q))/c-1.4,0,i-2.6,{r:o,al:s*Q,back:c,g:60}))}),e1(n),n.forEach((t,n)=>t.y=e[n][1]),{id:`sky`,name:`Sky Islands`,roofs:t,boxes:[],FEATS:n,LOOPS:[],LEGS:[],PADS:[],LETTERS:[],start:[e[0]?.[0]||0,-40,0],size:400,giant:-1}},i0=e=>{let t=[],n=[];for(let r of e){let e=Math.round(o_(r.a*Q)),i=Math.round(s_(r.a*Q)),a=+!!e,o=r.l-r.r*(1-s_(r.al*Q))/r.back-1.4;t.push({x:r.x,z:r.z,a:a?r.l:r.w,b:a?r.w:r.l,y:r.y}),r.to&&t.push({x:r.x+r.to.u*e,z:r.z+r.to.u*i,a:a?r.to.l:r.to.w,b:a?r.to.w:r.to.l,y:r.to.y}),n.push(h_(`kick`,`Isle `+(n.length+1),r.x+o*e,r.z+o*i,r.a,r.w-2.6,{r:r.r,al:r.al*Q,back:r.back,g:60,y:r.y}))}return e1(n),{id:`sky`,name:`Sky Islands`,roofs:t,boxes:[],FEATS:n,LOOPS:[],LEGS:[],PADS:[],LETTERS:[],start:[e[0].x,e[0].z,e[0].a*Q],size:420,giant:-1}},a0={sky:r0(n0),stunt:{id:`stunt`,name:`Stunt World`,R0:330,EDGE:36,FEATS:__,LOOPS:r1,LEGS:s1,PADS:l1,LETTERS:u1,start:[0,-184,0],size:366,alley:[3,5],giant:6},roofs:{id:`roofs`,name:`Rooftops`,roofs:p1,FEATS:e0,LOOPS:t0,LEGS:o1(t0),PADS:c1([[-42,-182,0],[42,182,180],[182,-42,270],[-182,42,90],[6,42,90],[-6,-42,270],[-42,6,0],[42,-6,180],[34,210,0],[-34,_1.z+18,180]]),LETTERS:[[`R`,-42,8.5,-88],[`O`,0,28.3,0],[`O`,-176,9.5,0],[`F`,34,11,273],[`S`,d1,9,0]],start:[0,-238,0],size:427,giant:3}},o0=class{constructor(e=`stunt`){let t=this.P=a0[e],{LOOPS:n}=t;this.d3=this.park=!0,this.id=e,this.name=t.name;let r=1+n.length;this.n=r,this.T=new Float64Array(r*3),this.N=new Float64Array(r*3),this.L=new Float64Array(r*3);for(let e=0;e<r;e++)this.N[e*3+1]=1;this.K=new Float64Array(r),this.kn=new Float64Array(r);for(let e=1;e<r;e++)this.kn[e]=1/n[e-1].R;this.up=new Float64Array(r),this.F=[0,...n.map(()=>2)],this.feat=[],this.pads=[],this.strips=[],this.mv=[],this.ice=[],this.s0=0,this.len=1,this.grip=1,this.lp=0,this.aim=0,this.rv=!1,this.o={N:[0,1,0],L:[1,0,0],T:[0,0,1],C:[0,0,0]},this.nn=[0,1,0]}roof(e,t){return this.P.roofs?h1(this.P.roofs,e,t):null}height(e,t){let n=this.P,r=0,i=0;if(n.roofs){let r=h1(n.roofs,e,t);if(!r)return-64;i=r.y}else r=f_(r_(e,t)-330);for(let i of n.FEATS){let n=t1(i,e,t);n>r&&(r=n)}return i+r}normal(e,t,n=this.nn){let r=.06,i,a;if(this.P.roofs){let n=this.height(e,t),o=(e,t)=>{let r=this.height(e,t);return $(r-n)>1?n:r};i=(o(e-r,t)-o(e+r,t))/(2*r),a=(o(e,t-r)-o(e,t+r))/(2*r)}else i=(this.height(e-r,t)-this.height(e+r,t))/(2*r),a=(this.height(e,t-r)-this.height(e,t+r))/(2*r);let o=1/r_(i,1,a);return n[0]=i*o,n[1]=o,n[2]=a*o,n}g(e,t){return t=i_(this.n-1,a_(0,t))*3,[e[t],e[t+1],e[t+2]]}lapS(){return 0}slot(e){return e}at(){let[e,t]=this.P.start;return{p:[e,this.height(e,t),t],T:[0,0,1],N:[0,1,0],L:[1,0,0],i:0}}inLoop(e,t,n,r){let i=this.P.LOOPS[e-1];n-=i.y;let a=t-i.x,o=r-i.z,s=a*i.F[0]+o*i.F[2],c=a*i.L[0]+o*i.L[2],l=i.R,u=Math.atan2(s,l-n);$(u)<.9?c>10.5&&(u+=2*u_):u<0&&(u+=2*u_);let d=this.o,f=s_(u),p=o_(u),m=a1(u)/l,h=1/c_(1+m*m);for(let e=0;e<3;e++){let t=+(e===1);d.T[e]=(i.F[e]*f+t*p+i.L[e]*m)*h,d.N[e]=-i.F[e]*p+t*f,d.L[e]=(i.L[e]-(i.F[e]*f+t*p)*m)*h}if(d.h=l-r_(s,l-n),d.t=(c-i1(u))*h,this.rv&&e===this.lp){d.t=-d.t;for(let e=0;e<3;e++)d.T[e]=-d.T[e],d.L[e]=-d.L[e]}return d.s=u*l,d.th=u,d.i=e,d.f=2,d}project(e,t,n,r=0){if(r>0&&r===this.lp)return this.inLoop(r,e,t,n);let i=this.o;return this.normal(e,n,i.N),i.h=(t-this.height(e,n))*i.N[1],i.t=0,i.s=0,i.i=0,i.f=0,i.T[0]=i.T[1]=i.T[2]=i.L[0]=i.L[1]=i.L[2]=0,i}ground(e,t,n,r,i){let a=this.lp||this.aim;if(a){let r=this.inLoop(a,e,t,n);if($(r.t)<9.1&&r.th>0&&r.th<2*u_&&(this.lp||r.th<.9||r.th>5.38)){i.h=r.h,i.nx=r.N[0],i.ny=r.N[1],i.nz=r.N[2],i.mu=1.04,i.rr=.012,i.k=4,i.y=t-r.h*r.N[1];return}}let o=this.height(e,n),s=this.normal(e,n);i.nx=s[0],i.ny=s[1],i.nz=s[2],i.h=(t-o)*s[1],i.mu=1.04,i.rr=.012,i.k=0,i.y=o}gate(e){let t=e.p,n=e.v;if(this.lp){let n=this.inLoop(this.lp,t[0],t[1],t[2]);(e.drop||n.th<=0||n.th>=2*u_||$(n.h)>6)&&(this.lp=0,this.aim=0)}else this.aim=0,e.drop||this.P.LOOPS.forEach((r,i)=>{if($(t[1]-r.y)>3.5)return;let a=t[0]-r.x,o=t[2]-r.z,s=a*r.F[0]+o*r.F[2],c=a*r.L[0]+o*r.L[2],l=n[0]*r.F[0]+n[2]*r.F[2],u=c>10.5?-1:1,d=s*u,f=r_(n[0],n[2]);$(c-(u<0?21:0))>7.7||d<-14||d>5||l*u<a_(1,f*.55)||(this.aim=i+1,d>0&&(!e.air||t[1]-r.y<1.8)&&(this.lp=this.lq=i+1,this.rv=u<0))})}stunt(e,t,n,r){let i=e.s.m,a=r.F,o=r.T,s=e.R,c=e.v,l=e.w,u=e.p;a.fill(0),o.fill(0),this.gate(e);let d=this.project(u[0],u[1],u[2],this.lp),f=d.i*3;e.ti=d.i,e.tq=e.tq||{},e.tq.s=d.s,e.tq.t=d.t,e.tq.h=d.h,e.tq.f=d.f,e.tq.i=d.i;for(let e=0;e<3;e++)this.N[f+e]=d.N[e],this.T[f+e]=d.T[e],this.L[f+e]=d.L[e];let p=d.N,m=s[1],h=s[4],g=s[7],_=s[2],v=s[5],y=s[8];if(e.stick=!e.drop&&d.f===2&&$(d.h)<3,e.drop&&(e.drop+=n,!e.air&&p[1]>.6&&h>.5&&e.drop>.3&&!e.off&&(e.drop=0)),e.airT=e.air?e.airT+n:0,e.edge=0,e.air&&!e.stick&&e.airT<=n*1.5){c[1]>24&&(c[1]=24);let e=r_(c[0],c[2]);e>66&&(c[0]*=66/e,c[2]*=66/e)}if(e.bst=a_(0,(e.bst||0)-n),!e.air&&!e.stick)for(let t of this.P.PADS){let n=u[0]-t.x,r=u[2]-t.z;if($(n*t.sn+r*t.cs)>t.l||$(n*t.cs-r*t.sn)>t.w+.6||e.vf<2)continue;let o=e.vf<52?36:0;a[0]+=_*o*i,a[1]+=v*o*i,a[2]+=y*o*i,e.bst||(e.pad=1),e.bst=.5}if(e.stick?e.wasSt||(e.wasSt=1,e.sn=0,e.so=0,e.sb=.3):e.wasSt&&(e.wasSt=e.wasLn=0,e.weak=null,!e.drop&&e.vf>14&&(e.sb=.34,e.ev2=[`sling`,0,0])),!e.stick&&!e.drop&&$(t.steer)<.6)for(let n of this.P.LOOPS){if($(u[1]-n.y)>4)continue;let r=u[0]-n.x,s=u[2]-n.z,d=r*n.F[0]+s*n.F[2],f=c[0]*n.F[0]+c[2]*n.F[2],p=f<0?-1:1,m=d*p,h=r*n.L[0]+s*n.L[2]-(p<0?21:0),g=r_(c[0],c[2]);if(m<-46||m>1||$(h)>4||g<12||f*p<g*.88)continue;let v=1-$(t.steer)/.6,b=c[0]*n.L[0]+c[2]*n.L[2],x=K((-h*.8-b)*4,-14,14)*i*v,S=K(-h*.012,-.05,.05),C=n.F[0]*p+n.L[0]*S,w=n.F[2]*p+n.L[2]*S,T=e.s.I[1];a[0]+=n.L[0]*x,a[2]+=n.L[2]*x,o[1]+=T*v*K((y*C-_*w)*46-l[1]*9,-30,30);break}if(e.sb>0&&(e.sb-=n,e.vf<80))for(let e=0;e<3;e++)a[e]+=[_,v,y][e]*34*i;if(e.stick){let r=d.L,u=d.T,f=e.s.I[1];for(let t=0;t<3;t++)a[t]-=p[t]*i*(e.air?16:11);let b=c[0]*r[0]+c[1]*r[1]+c[2]*r[2],x=c[0]*u[0]+c[1]*u[1]+c[2]*u[2]<0?-1:1,S=li(e,d.t,b,t.steer*x,p[1],n);e.al=r[0]*s[0]+r[1]*s[3]+r[2]*s[6]<0?-S:S;let C=Math.atan2((_*r[0]+v*r[1]+y*r[2])*x,(_*u[0]+v*u[1]+y*u[2])*x),w=l[0]*m+l[1]*h+l[2]*g,T=f*K(-C*($(C)>.2?70:34)-w*8,-44,44);o[0]+=m*T,o[1]+=h*T,o[2]+=g*T}else if(e.air&&e.airT>.05&&!e.drop){let n=r_(...c);if(n>6){let r=1/n,u=1-q(2,7,d.h),f=p[0]*u,b=p[1]*u+1-u,x=p[2]*u,S=c[0]*r,C=c[1]*r,w=c[2]*r,T=e.s.I[1],E=5.5,D=4.2;o[0]+=T*((v*w-y*C)*E+(h*x-g*b)*8-l[0]*D),o[1]+=T*((y*S-_*w)*E+(g*f-m*x)*8-l[1]*D+t.steer*1.6),o[2]+=T*((_*C-v*S)*E+(m*b-h*f)*8-l[2]*D);let O=t.steer*8*i,k=1/a_(.2,r_(s[0],s[6]));a[0]+=s[0]*k*O,a[2]+=s[6]*k*O}}if(!e.stick){let t=m*p[0]+h*p[1]+g*p[2];if(t<.82&&(!e.air||d.h<6||e.drop)){let n=e.drop?[0,1,0]:p,r=h*n[2]-g*n[1],i=g*n[0]-m*n[2],a=m*n[1]-h*n[0],s=r_(r,i,a);s<.05&&(r=_,i=v,a=y,s=1);let c=e.s.I[1]*(14+34*(.82-t))/s,u=l[0]*m+l[1]*h+l[2]*g,d=e.s.I[1]*5;o[0]+=r*c-(l[0]-m*u)*d,o[1]+=i*c-(l[1]-h*u)*d,o[2]+=a*c-(l[2]-g*u)*d}if(e.air||t<.7)for(let[e,t,n]of s0){let r=s[0]*e+s[1]*t+s[2]*n,i=s[3]*e+s[4]*t+s[5]*n,d=s[6]*e+s[7]*t+s[8]*n,f=u[0]+r,p=u[2]+d,m=u[1]+i-this.height(f,p);if(m>0||m<-3)continue;let h=this.normal(f,p),g=c[0]+l[1]*d-l[2]*i,_=c[1]+l[2]*r-l[0]*d,v=c[2]+l[0]*i-l[1]*r,y=g*h[0]+_*h[1]+v*h[2],b=K(-m*h[1]*9e4-y*7e3,0,7e4),x=b*.3/(r_(g,_,v)+.5),S=h[0]*b-g*x,C=h[1]*b-_*x,w=h[2]*b-v*x;a[0]+=S,a[1]+=C,a[2]+=w,o[0]+=i*w-d*C,o[1]+=d*S-r*w,o[2]+=r*C-i*S}}}hold(e,t,n){this.lp&&ci.prototype.hold.call(this,e,t,n),e.drop&&(this.lp=0,e.ti=0)}solid(e,t,n){let{LOOPS:r,LEGS:i,roofs:a}=this.P;if(a){let r=this.edge(e,t,n);if(r)return r}else{let t=r_(e,n),r=t-365.4;if(r>0)return[-e/t,-n/t,r]}for(let[r,a,o]of i){if(t-o>24||t<o-1)continue;let i=e-r,s=n-a,c=r_(i,s);if(c<.75&&c>.001)return[i/c,s/c,.75-c]}for(let i=0;i<r.length;i++){if(this.lp===i+1||this.aim===i+1)continue;let a=r[i];if(t-a.y>4||t<a.y-1)continue;let o=e-a.x,s=n-a.z,c=o*a.F[0]+s*a.F[2],l=o*a.L[0]+s*a.L[2];for(let e of[1,-1]){let t=l-(e<0?21:0),n=c*e,r=n-.6,i=8.4-n,o=ui+.5-$(t);if(r<=0||i<=0||o<=0)continue;let s=l_(t)||1;return o<=r&&o<=i?[a.L[0]*s,a.L[2]*s,o]:i<r?[a.F[0]*e,a.F[2]*e,i]:[-a.F[0]*e,-a.F[2]*e,r]}}return null}edge(e,t,n){let r=h1(this.P.roofs,e,n);if(!r)return null;let i=e-r.x,a=n-r.z,o=r.a-$(i),s=r.b-$(a),c=i_(o,s),l=o<s?l_(i):0,u=o<s?0:l_(a);if(t<r.y-.7)return c<9?[l,u,c]:null;for(let[r,i,a,o,s,c]of this.P.boxes||m1){let l=o/2-$(e-r),u=c/2-$(n-a);if(l>0&&u>0&&t<i+s&&t>i-1)return l<u?[l_(e-r),0,l]:[0,l_(n-a),u]}return c<.55&&t<r.y+1.15&&this.height(e,n)-r.y<.6?[-l,-u,.55-c]:null}walls(e,t){this.lp||ci.prototype.firm.call(this,e,t);let n=e.s,r=e.R,i=e.p,a=e.v,o=e.w,[s,c,l]=n.box;if(e.scrape=0,e.wallT=a_(0,(e.wallT||0)-t),!this.lp)for(let t=0;t<4;t++){let u=t<2?s:-c,d=t%2?l:-l,f=r[0]*d+r[2]*u,p=r[3]*d+r[5]*u,m=r[6]*d+r[8]*u,h=this.solid(i[0]+f,i[1]+p,i[2]+m);if(!h)continue;let[g,_,v]=h,y=i_(v*.6,.6);i[0]+=g*y,i[2]+=_*y;let b=_,x=-g;e.wallT=.25,t<2&&(e.wn=[g,0,_,b,0,x]);let S=a[0]+o[1]*m-o[2]*p,C=a[2]+o[0]*p-o[1]*f,w=S*g+C*_;if(w>=0)continue;let T=m*g-f*_,E=-1.2*w/(1/n.m+T*T/n.I[1]),D=S*b+C*x,O=m*b-f*x,k=K(-D/(1/n.m+O*O/n.I[1]),-.16*E,.16*E);a[0]+=(g*E+b*k)/n.m,a[2]+=(_*E+x*k)/n.m;let A=K((T*E+O*k)/n.I[1],-2.8,2.8);o[1]=K(o[1]+A,-3,3),e.scrape=a_(e.scrape,$(D)),-w>e.hit&&(e.hit=-w),(e.hp||=[0,0,0])[0]=i[0]+f,e.hp[1]=i[1]+p,e.hp[2]=i[2]+m}}put(e,t,n,r){this.lp=this.aim=0,e.drop=0,e.stick=!1,e.wasSt=0,e.weak=null;let i=this.normal(t,n,[0,1,0]),a=Math.atan2(-(i[0]*o_(r)+i[2]*s_(r)),i[1]);e.place(t,this.height(t,n),n,r,a),e.p[1]+=.05,e.ti=0}stand(e,t=0){let[n,r,i]=this.P.start;return this.put(e,n+(t?(t+1>>1)*6*(t%2?1:-1):0),r,i),this.at()}free(e,t){let{LOOPS:n,roofs:r,start:i}=this.P;if(r){let n=null,i=1e9;for(let a of r){let r=r_(a_(0,$(e-a.x)-a.a),a_(0,$(t-a.z)-a.b));r<i&&(i=r,n=a)}e=K(e,n.x-n.a+14,n.x+n.a-14),t=K(t,n.z-n.b+14,n.z+n.b-14)}let a=r?0:r_(e,t);a>322&&(e*=322/a,t*=322/a);for(let i=0;i<60;i++){let a=i*2.4,o=i*1.6,s=e+s_(a)*o,c=t+o_(a)*o,l=r?this.roof(s,c)?.y:0,u=(e,t,n)=>$(this.height(e,t)-l)<n;if(l!==void 0&&(r||r_(s,c)<324)&&u(s,c,.05)&&u(s+4,c,.6)&&u(s-4,c,.6)&&u(s,c+4,.6)&&u(s,c-4,.6)&&!(r&&m1.some(e=>$(s-e[0])<e[3]/2+3&&$(c-e[2])<e[5]/2+3))&&!n.some(e=>{let t=s-e.x,n=c-e.z,r=t*e.F[0]+n*e.F[2],i=t*e.L[0]+n*e.L[2];return $(r)<e.R-2&&i>-13&&i<34}))return[s,c]}return[i[0],i[1]]}},s0=[[.7,.72,.5],[-.7,.72,.5],[.65,.72,-.9],[-.65,.72,-.9],[.85,-.12,2.1],[-.85,-.12,2.1],[.85,-.08,-2],[-.85,-.08,-2]],c0=class{constructor(e,t,n){this.w=e,this.c=t,this.L=n,this.i=0}input(e){let t=this.L[this.i%this.L.length],n=e.p;r_(t[0]-n[0],t[1]-n[2])<14&&this.i++;let r=[e.R[2],e.R[8]],i=Math.atan2(t[0]-n[0],t[1]-n[2])-Math.atan2(r[0],r[1]);return i-=2*u_*Math.round(i/(2*u_)),this.w0=e.speed<1.5&&!e.air?(this.w0||0)+1:0,this.w0>250&&(this.rv=430),this.rv>0?(this.rv--,this.w0=0,{throttle:0,brake:1,steer:-Math.sign(i)||1,hb:!1}):{throttle:e.speed>(t[2]||45)?.2:1,brake:$(i)>1&&e.speed>22?.7:0,steer:e.stick?0:K(i*2.2,-1,1),hb:e.air&&!e.stick&&e.airT>.12&&!e.tr&&(this.k=(this.k||0)+1)%2>0,nitro:!!t[3]}}},l0={city:[`1.,.16,.62`,`.42,.22,1.`,`.10,.72,1.`],sea:[`.06,.82,.92`,`.24,.34,1.`,`.78,.22,1.`]},u0=e=>{let[t,n,r]=l0[e];return`vec3 nc(vec3 p){float a=.5+.5*sin(p.x*.0085+p.z*.0062+p.y*.02),b=.5+.5*sin(p.z*.0105-p.x*.0047+2.);return mix(mix(vec3(${t}),vec3(${n}),smoothstep(.15,.8,a)),vec3(${r}),smoothstep(.45,.95,b));}
`},d0=e=>{e.vertexShader=`varying vec3 vW;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vW=(modelMatrix*vec4(position,1.)).xyz;`)},f0=p?1.05:2.1;function p0(e,t){let n=e.def.neon,r=u0(n),i=mr,a=(e,t)=>{let a=i(e);return a.onBeforeCompile=e=>{d0(e),e.fragmentShader=`varying vec3 vW;
`+r+e.fragmentShader.replace(`#include <emissivemap_fragment>`,`totalEmissiveRadiance=nc(vW)*${t.toFixed(2)};`)},a.customProgramCacheKey=()=>`nl`+n+t,a},o=t.road.onBeforeCompile;t.road.envMapIntensity=.8,t.road.onBeforeCompile=t=>{o(t),d0(t),t.uniforms.uT=e.uT,t.fragmentShader=`varying vec3 vW;uniform float uT;
`+r+t.fragmentShader.replace(W?`#include <emissivemap_fragment>`:`#include <roughnessmap_fragment>`,`#include <${W?`emissivemap`:`roughnessmap`}_fragment>
  {diffuseColor.rgb*=vec3(.40,.38,.50);vec3 q=nc(vW);float t=abs(vR.y),fw=fwidth(vR.y);float ed=smoothstep(.13+fw,.06,abs(t-8.02))*min(1.,.16/max(fw,.16));float run=.72+.6*pow(.5+.5*sin(vR.x*.105-uT*9.),6.);
   float dash=smoothstep(.10+fw,.04,t)*step(fract(vR.x/9.),.36)*min(1.,.1/max(fw,.1));float sp=exp(-(8.4-t)*.55)+pud*.35*exp(-(8.4-t)*.16);float sheen=.5+.8*texture2D(nT,vR*vec2(.03,.6)/64.*4.).g;
   totalEmissiveRadiance=q*(ed*run*${(f0*1.15).toFixed(2)}+dash*.8+sp*.34*sheen+diffuseColor.rgb*.5);}`)},t.road.customProgramCacheKey=()=>`nr`+n;let s=z(`concrete`);s.color.setRGB(.15,.14,.22);let c=t.conc.onBeforeCompile;s.onBeforeCompile=e=>{c.call(s,e),d0(e),e.fragmentShader=`varying vec3 vW;
`+r+e.fragmentShader.replace(`#include <emissivemap_fragment>`,`totalEmissiveRadiance=nc(vW)*(diffuseColor.rgb*.9+.012);`)};let l=ur({roughness:.55});return l.onBeforeCompile=e=>{d0(e),e.uniforms.aC={value:cn(`asphalt_worn_c`,!0)},e.uniforms.nT={value:dt()},e.fragmentShader=`varying vec3 vW;uniform sampler2D aC,nT;
`+r+e.fragmentShader.replace(`#include <map_fragment>`,`vec2 p=vW.xz;float n=texture2D(nT,p*.05/64.).g;diffuseColor.rgb=texture2D(aC,p/6.).rgb*vec3(.42,.40,.55)*(.6+.7*n);`).replace(`#include <emissivemap_fragment>`,`{vec2 g=(fract(vW.xz/62.)-.5)*62.;vec2 e=31.-abs(g);float f=fwidth(vW.x)+fwidth(vW.z);
  /* streets between the blocks: kerb light, and lamps every 15 metres */
  float d=min(e.x,e.y);float l=(e.x<e.y?vW.z:vW.x);float lamp=exp(-pow((fract(l/15.)-.5)*15.,2.)*.06-pow(d-5.,2.)*.12);totalEmissiveRadiance=diffuseColor.rgb*mix(vec3(1.,.74,.50),nc(vW)*1.6,.45)*lamp*2.4*exp(-f*.25)+diffuseColor.rgb*nc(vW)*.22;}`)},s.customProgramCacheKey=()=>`nc`+n,l.customProgramCacheKey=()=>`ng`+n,Object.assign(t,{conc:s,land:l,trim:a({color:1315357,roughness:.4},f0),glow:a({color:1315357,roughness:.4},f0*1.2),rose:a({color:1709606,roughness:.4},.9),pad:a({color:1709606,roughness:.4},f0*1.25),line:i({color:9275552,roughness:.7}),kerb:a({color:2761792,roughness:.6},.5),steel:i({color:1776425,roughness:.42,metalness:.55}),seat:i({color:1907244,roughness:.6})})}function m0(e){let t=ri(17),n=e.def.neon,r=n===`sea`,i=[],a=[],o=e.box,s=(e.gx-1)*e.gs,c=(e.gz-1)*e.gs;e.x0+s/2,e.z0+c/2;for(let n=Math.floor(e.x0/62)+1;n<(e.x0+s)/62-1;n++)for(let s=Math.floor(e.z0/62)+1;s<(e.z0+c)/62-1;s++){let c=(n+.5)*62,l=(s+.5)*62,u=Math.max(o[0]-c,c-o[2],o[1]-l,l-o[3],0);if(r&&u<275)continue;let d=1e9;for(let t=-1;t<=1;t++)for(let n=-1;n<=1;n++)d=Math.min(d,e.bil(e.D,c+t*20,l+n*20));if(!r&&d<24||t()<(r?.25:.12))continue;let f=Math.min(1,d/260),p=(16+t()*26+f*(30+t()*95))*(t()<.07?1.7:1),m=18+t()*22,h=18+t()*22,g=t(),_=t()<.55&&p>45,v=(e,t,n,r,o,s=1.8)=>{i.push([e,s+r/2,t,n,r,o]),a.push(g)};_?(v(c,l,m,p*.62,h),v(c+(t()-.5)*5,l+(t()-.5)*5,m*.68,p*.4,h*.68,1.8+p*.6)):v(c,l,m,p,h),p>95&&v(c,l,1.1,18+t()*16,1.1,p)}for(let n of e.extra||[])i.push(n),a.push(t());let l=new nn(1,1,1);l.setAttribute(`aS`,new hn(new Float32Array(a),1));let u=mr({color:2302257,roughness:.38,metalness:.2});u.customProgramCacheKey=()=>`nb`+n,u.onBeforeCompile=e=>{e.vertexShader=`attribute float aS;varying vec3 vW,vN2,vH,vK;varying float vS;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
{vec3 k=vec3(length(instanceMatrix[0].xyz),length(instanceMatrix[1].xyz),length(instanceMatrix[2].xyz));vH=position*k;vK=k*.5;vW=(modelMatrix*instanceMatrix*vec4(position,1.)).xyz;vN2=normal;vS=aS;}`),e.fragmentShader=`varying vec3 vW,vN2,vH,vK;varying float vS;
`+u0(n)+`float h2(vec2 p){return fract(sin(dot(p,vec2(12.9898,78.233)))*43758.5453);}
`+e.fragmentShader.replace(`#include <emissivemap_fragment>`,`if(abs(vN2.y)<.5){vec3 E=vK-abs(vH);bool fx=abs(vN2.x)>.5;float u=fx?vW.z:vW.x,e=fx?E.z:E.x;float ww=1.5+1.1*fract(vS*13.7);vec2 c=vec2(u/ww,vW.y/3.3),id=floor(c),q=fract(c),f=fwidth(c);
   float on=.10+.26*fract(vS*7.3),fl=step(.86,h2(vec2(id.y,vS*91.)));/* some whole floors stay lit */float r=h2(id+vS*37.+(fx?5.:0.));float lit=max(step(1.-on,r),fl*step(.25,r));lit*=step(1.2,e);
   vec2 a=smoothstep(vec2(.10,.30)-f,vec2(.10,.30)+f,q)*smoothstep(vec2(.90,.82)+f,vec2(.90,.82)-f,q);float win=a.x*a.y;float far=smoothstep(.35,1.1,max(f.x,f.y));float v=mix(win*lit*(.18+.95*pow(fract(r*17.),1.6))*(.7+.5*q.y),on*.20,far);
   vec3 tint=mix(vec3(1.,.72,.44),vec3(.62,.78,1.),step(.62,fract(vS*3.7+r*.35)));totalEmissiveRadiance+=tint*v*.62;diffuseColor.rgb*=1.-.55*win*(1.-far);
   float st=step(.60,fract(vS*5.1)),w1=.22+fwidth(e);totalEmissiveRadiance+=nc(vW)*(st*smoothstep(w1,w1*.5,e)*min(1.,.3/w1)+step(.45,fract(vS*9.7))*smoothstep(.32,.18,abs(E.y-1.))*step(0.,vH.y)*step(vN2.y,.5)*step(0.,vW.y-14.))*1.15;
   totalEmissiveRadiance+=nc(vW)*diffuseColor.rgb*.9*exp(-vW.y*.045);}else diffuseColor.rgb*=.4;`)};let d=new V(l,u,i.length),f=new h;return i.forEach((e,t)=>d.setMatrixAt(t,f.makeScale(e[3],e[4],e[5]).setPosition(e[0],e[1],e[2]))),d.frustumCulled=!1,d.matrixAutoUpdate=!1,d}var h0=`vec3 grey(vec3 c){return vec3(dot(c,vec3(.33,.45,.22)));}
`,g0={desert:{trees:0,water:`none`,cars:1,rocks:[560,.8,3.4,0xc98a6c],dust:0,land:`vec3 sand=grey(texture2D(vC,p/5.).rgb)*vec3(2.15,1.30,.86)*(.62+.5*n2);vec3 dune=grey(texture2D(fC,p/9.).rgb)*vec3(3.0,1.72,1.10);vec3 g=mix(sand,dune,smoothstep(.40,.66,n1)*.55);
   vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/13.).rgb);float bd=vP.y*.30+n1*2.2;float b1=texture2D(nT,vec2(bd*.9,.37)/8.).r,b2=smoothstep(.45,.6,fract(bd*.31));c*=mix(vec3(1.75,.86,.56),vec3(2.35,1.45,1.02),b1)*(.80+.34*b2);g=mix(g,c,smoothstep(.90,.70,N.y+.16*(n1-.5)));`,conc:`diffuseColor.rgb*=vec3(1.12,.90,.76);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.21,.14),smoothstep(.50,.72,texture2D(nT,vR*vec2(.10,.34)/64.*3.).g+smoothstep(5.5,8.5,at)*.17)*.55);`,peak:`{float bd=vP.y*.012+n*1.4;vec3 k=mix(vec3(.46,.20,.13),vec3(.62,.36,.25),smoothstep(.3,.7,fract(bd)));diffuseColor.rgb=k*(.5+1.1*n);}`},snow:{trees:1,treeTint:[1.75,1.95,2.05],water:`ice`,rocks:[260,.8,2.6,0x9aa3b5],flakes:`snow`,land:`vec3 g=vec3(.80,.85,.93)*(.86+.22*n2)*(.93+.12*n1);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/12.).rgb)*vec3(.80,.88,1.06);g=mix(g,c,smoothstep(.80,.62,N.y+.20*(n1-.5)));`,conc:`diffuseColor.rgb*=vec3(.94,1.,1.12);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.66,.72,.80),smoothstep(.52,.70,texture2D(nT,vR*vec2(.13,.42)/64.*3.).g+smoothstep(5.8,8.6,at)*.20)*.72);`,peak:`diffuseColor.rgb=mix(vec3(.80,.85,.94),r*vec3(1.05,1.15,1.35),smoothstep(.66,.40,N.y+n*.2));`},ember:{trees:0,water:`lava`,rocks:[520,.8,3.2,4866904],flakes:`ember`,land:`vec3 k=grey(texture2D(cC,p/9.).rgb);vec3 g=k*mix(vec3(.30,.26,.36),vec3(.46,.40,.52),n1);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/10.).rgb)*vec3(.42,.36,.50);g=mix(g,c,smoothstep(.88,.70,N.y));`,glow:`{float a=texture2D(nT,vP.xz*.42/64.).g,b=texture2D(nT,vP.xz*.42/64.+.37).g;float k=1.-smoothstep(.0,.030,abs(a-b));float low=smoothstep(7.,-3.,vP.y);totalEmissiveRadiance+=vec3(1.,.20,.62)*k*low*1.5+vec3(.55,.09,.42)*smoothstep(3.,-5.,vP.y)*.35;}`,conc:`diffuseColor.rgb*=vec3(.46,.42,.54);`,road:`diffuseColor.rgb*=vec3(.80,.77,.90);`,peak:`diffuseColor.rgb=r*vec3(.50,.42,.66)+vec3(.02,.012,.03);`},jungle:{trees:1,few:.35,props:`palm`,treeTint:[.5,1,.42],water:`river`,rocks:[300,.8,3,7305820],hills:1,land:`vec3 gr=texture2D(gC,p/7.).rgb*mix(vec3(.20,.42,.13),vec3(.34,.56,.19),n1),le=texture2D(fC,p/4.6).rgb*vec3(.40,.54,.28);vec3 g=mix(gr,le,smoothstep(.40,.60,n1+.18*(n2-.5)))*(.70+.6*n2);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/11.).rgb)*vec3(.80,.86,.70);c=mix(c,gr*1.15,smoothstep(.42,.66,n2+.35*N.y));g=mix(g,c,smoothstep(.80,.60,N.y+.14*(n1-.5)));vec3 mud=grey(texture2D(vC,p/3.6).rgb)*vec3(.62,.46,.30);g=mix(mud,g,smoothstep(-2.7,-.6,vP.y+n2*1.4));`,conc:`diffuseColor.rgb*=mix(vec3(.70,.78,.62),vec3(.92,.94,.88),.5);`,road:`{float lf=smoothstep(.60,.74,texture2D(nT,vR*vec2(.21,.5)/64.*3.).g*.8+smoothstep(4.8,8.6,at)*.26);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.050,.056,.026),lf*.7);}`,peak:``},dunes:{trees:0,water:`none`,rocks:[60,.8,2.4,0xb98a62],land:`vec3 sn=grey(texture2D(fC,p/8.).rgb);vec3 g=mix(vec3(.62,.37,.19),vec3(.80,.53,.30),smoothstep(.3,.7,n1))*(.80+.42*sn.r)*(.90+.16*n2);float fad=smoothstep(130.,14.,length(vP-cameraPosition)),rp=sin(dot(p,vec2(1.9,.8))*1.9+n1*26.+n2*7.);g*=1.+.11*rp*fad*smoothstep(.55,.9,N.y);g*=mix(.84,1.08,smoothstep(.72,.97,N.y));`,conc:`diffuseColor.rgb*=vec3(1.08,.88,.70);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.33,.18),smoothstep(.50,.74,texture2D(nT,vR*vec2(.09,.30)/64.*3.).g+smoothstep(5.2,8.5,at)*.20)*.66);`,peak:``},salt:{trees:0,water:`mirror`,rocks:null,fn:W?`float plate(vec2 q){return abs(texture2D(nT,q*.9/64.*4.).g-texture2D(nT,q*.9/64.*4.+.37).g)*1.6;}`:`float plate(vec2 q){vec2 i=floor(q),f=fract(q);float a=8.,b=8.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y)),h=fract(sin(vec2(dot(i+o,vec2(127.1,311.7)),dot(i+o,vec2(269.5,183.3))))*43758.5);float d=length(o+h-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`,land:`float fad=smoothstep(260.,40.,length(vP-cameraPosition));float e=1.-smoothstep(.03,.12,plate(p/4.4));vec3 g=mix(vec3(.66,.65,.63),vec3(.80,.80,.80),n1)*(.86+.2*n2);g=mix(g,vec3(.93,.94,.96),e*fad*.85);g*=1.-.10*fad*smoothstep(.12,.22,plate(p/4.4))*(1.-smoothstep(.22,.4,plate(p/4.4)));vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/12.).rgb)*vec3(.86,.74,.70);g=mix(g,c,smoothstep(8.,20.,vP.y+n1*8.));`,conc:`diffuseColor.rgb*=vec3(1.05,1.04,1.04);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.74,.76),smoothstep(.54,.72,texture2D(nT,vR*vec2(.13,.42)/64.*3.).g+smoothstep(6.,8.6,at)*.18)*.62);`,peak:``},toxic:{trees:0,water:`acid`,rocks:[420,.8,3,4147768],flakes:`spore`,land:`vec3 g=grey(texture2D(vC,p/4.).rgb)*mix(vec3(.24,.30,.17),vec3(.42,.42,.24),n1)*(.8+.5*n2);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/10.).rgb)*vec3(.40,.48,.32);g=mix(g,c,smoothstep(.88,.70,N.y));g=mix(vec3(.10,.17,.03),g,smoothstep(-2.8,-.9,vP.y+n2));`,glow:`{float a=texture2D(nT,vP.xz*.36/64.).g,b=texture2D(nT,vP.xz*.36/64.+.37).g;float k=pow(1.-smoothstep(.0,.06,abs(a-b)),2.);float low=smoothstep(2.,-3.,vP.y);totalEmissiveRadiance+=vec3(.16,.62,.05)*k*low*.42+vec3(.12,.46,.03)*smoothstep(1.2,-4.,vP.y)*.6;}`,conc:`diffuseColor.rgb*=vec3(.62,.68,.56);`,road:`diffuseColor.rgb*=vec3(.86,.92,.82);`,peak:``},moon:{trees:0,water:`none`,rocks:[620,.6,3.4,9276818],land:`float s1=grey(texture2D(vC,p/6.).rgb).r,s2=grey(texture2D(fC,p/19.).rgb).r;vec3 g=vec3(.215,.215,.225)*(.45+1.1*s1)*(.75+.7*s2)*mix(.72,1.18,smoothstep(.3,.7,n1));vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/14.).rgb)*vec3(.42,.42,.44);g=mix(g,c,smoothstep(.80,.58,N.y));`,conc:`diffuseColor.rgb*=vec3(.86,.88,.94);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.16,.16,.17),smoothstep(.56,.74,texture2D(nT,vR*vec2(.12,.40)/64.*3.).g+smoothstep(6.,8.6,at)*.16)*.6);`,peak:``},aurora:{trees:1,few:.4,treeTint:[2.3,3,3.5],water:`ice`,rocks:[200,.8,2.6,9414844],flakes:`snow`,props:`crystal`,land:`vec3 g=vec3(.62,.76,.90)*(.84+.24*n2)*(.90+.18*n1);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/12.).rgb)*vec3(.46,.66,.86);g=mix(g,c,smoothstep(.80,.62,N.y+.20*(n1-.5)));`,conc:`diffuseColor.rgb*=vec3(.80,.94,1.10);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.52,.64,.76),smoothstep(.54,.72,texture2D(nT,vR*vec2(.13,.42)/64.*3.).g+smoothstep(5.8,8.6,at)*.20)*.62);`,peak:``},deep:{trees:0,water:`none`,rocks:[420,.8,4.2,0x9a6f86],flakes:`bubble`,props:`kelp`,noPeaks:1,anim:1,land:`vec3 g=mix(vec3(.23,.27,.22),vec3(.36,.36,.27),n1)*(.62+.7*grey(texture2D(vC,p/5.).rgb).r)*(.85+.3*n2);g*=1.+.10*sin(dot(p,vec2(.8,1.7))*1.6+n1*22.)*smoothstep(.8,.96,N.y);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/9.).rgb)*vec3(.44,.56,.50);c=mix(c,vec3(.34,.12,.16)*(.6+n2),smoothstep(.60,.72,n2+.1*n1));g=mix(g,c,smoothstep(.88,.68,N.y+.14*(n1-.5)));`,glow:`{vec2 q=vP.xz*.17/64.;float w=texture2D(nT,q*2.1+uT*.0012).g*.10,a=texture2D(nT,q*2.+w+vec2(uT*.0022,0.)).g,b=texture2D(nT,q*2.3-w-vec2(0.,uT*.0019)+.41).g;float k=pow(clamp(1.-abs(a-b)*7.,0.,1.),3.);totalEmissiveRadiance+=diffuseColor.rgb*vec3(.55,.95,1.)*k*1.5*smoothstep(.3,.9,normalize(vNw).y)*smoothstep(240.,30.,length(vP-cameraPosition));}`,roadGlow:`{vec2 q=vR*.17/64.;float w=texture2D(nT,q*2.1+uT*.0012).g*.10,a=texture2D(nT,q*2.+w+vec2(uT*.0022,0.)).g,b=texture2D(nT,q*2.3-w-vec2(0.,uT*.0019)+.41).g;float k=pow(clamp(1.-abs(a-b)*7.,0.,1.),3.);totalEmissiveRadiance+=vec3(.05,.11,.12)*k;}`,conc:`diffuseColor.rgb*=vec3(.74,.92,.90);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.34,.36,.27),smoothstep(.54,.74,texture2D(nT,vR*vec2(.11,.36)/64.*3.).g+smoothstep(5.6,8.5,at)*.18)*.6);`,peak:``},savanna:{trees:0,water:`none`,rocks:[150,.8,3.6,0xb08a68],land:`vec3 a1=grey(texture2D(gC,p/6.).rgb),a2=grey(texture2D(fC,p/5.).rgb);vec3 g=mix(a1*vec3(1.62,1.28,.74),a2*vec3(1.66,1.38,.88),smoothstep(.35,.65,n1))*(.70+.62*n2);g=mix(g,a1*vec3(.98,1.02,.58),smoothstep(.58,.72,n1+.12*(n2-.5))*.6);float fad=smoothstep(170.,20.,length(vP-cameraPosition));g*=1.+.16*fad*sin(dot(p,vec2(.7,1.1))+n1*30.+n2*12.);vec3 e=grey(texture2D(vC,p/4.).rgb)*vec3(1.28,.84,.56);g=mix(g,e,smoothstep(.62,.74,n2+.25*(1.-N.y))*.7);`,conc:`diffuseColor.rgb*=vec3(1.02,.95,.86);`,road:`/* red sand that wind has blown in from the sides */diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.36,.255,.155),smoothstep(.56,.80,texture2D(nT,vR*vec2(.10,.32)/64.*3.).g+smoothstep(4.6,8.5,at)*.30)*.6*smoothstep(2.2,7.5,at));`,peak:``},tulip:{trees:0,water:`river`,tint:2902620,rocks:null,land:`vec2 tA=p/vec2(88.,66.),tB=floor(tA),tC=abs(fract(tA)-.5)*vec2(88.,66.);float jj=mod(tB.y,2.),im=mod(tB.x,3.),ix=mod(tB.x*2.+tB.y*3.+jj*im,6.);vec3 tD=ix<.5?vec3(.46,.008,.02):ix<1.5?vec3(.70,.36,.006):ix<2.5?vec3(.62,.10,.24):ix<3.5?vec3(.19,.035,.32):ix<4.5?vec3(.62,.60,.52):vec3(.66,.13,.014);
   float rw=mod(tB.x+tB.y,2.)<.5?p.x:p.y,al=mod(tB.x+tB.y,2.)<.5?p.y:p.x,tE=clamp(1.6-fwidth(rw)*1.6,0.,1.),tG=smoothstep(.16,.34,abs(fract(rw/1.7)-.5));vec3 tH=texture2D(gC,p/5.).rgb*vec3(.60,.86,.34);vec2 hq=vec2(rw,al)*3.4,hi=floor(hq);float h1=fract(sin(dot(hi,vec2(12.99,78.23)))*43758.5),dt=length(fract(hq)-.5+(vec2(h1,fract(h1*7.3))-.5)*.4),tK=clamp(1.5-fwidth(rw)*4.5,0.,1.),dots=mix(.45,smoothstep(.52,.20,dt)*(.55+.75*h1),tK);vec3 tF=mix(tD*.78+tH*.10,mix(tH*.75,mix(tH*.45,tD*1.25,mix(.86,smoothstep(.12,.40,dots),tK))*(.72+.6*dots),tG),tE);tF*=.86+.28*n2;float edge=smoothstep(38.8,40.6,tC.x)+smoothstep(28.,29.6,tC.y);vec3 g=mix(tF,tH*(.8+.5*n2),clamp(edge,0.,1.));g=mix(tH*(.7+.5*n2),g,smoothstep(.18,.55,vP.y)*smoothstep(2.4,1.6,vP.y)*smoothstep(.93,.985,N.y));g=mix(grey(texture2D(vC,p/4.).rgb)*vec3(.7,.55,.36),g,smoothstep(-2.6,-.9,vP.y));`,conc:``,road:`diffuseColor.rgb*=vec3(.98,.98,1.02);`,noPeaks:1,peak:``},bamboo:{trees:0,water:`river`,rocks:[260,.8,3.2,8358514],hills:1,land:`vec3 ms=texture2D(gC,p/5.).rgb*mix(vec3(.30,.50,.16),vec3(.46,.60,.24),n1),le=grey(texture2D(fC,p/4.).rgb)*vec3(1.0,.86,.44);vec3 g=mix(ms,le,smoothstep(.42,.64,n1+.24*(n2-.5)))*(.72+.55*n2);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/10.).rgb)*vec3(.74,.80,.70);c=mix(c,ms*1.2,smoothstep(.40,.62,n2+.3*N.y));g=mix(g,c,smoothstep(.80,.60,N.y+.14*(n1-.5)));g=mix(grey(texture2D(vC,p/3.).rgb)*vec3(.5,.48,.42),g,smoothstep(-2.8,-1.,vP.y+n2));`,conc:`diffuseColor.rgb*=vec3(.84,.86,.80);`,road:`{float lf=smoothstep(.60,.74,texture2D(nT,vR*vec2(.21,.5)/64.*3.).g*.85+smoothstep(4.8,8.6,at)*.26);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.15,.14,.065),lf*.6);}`,peak:``},fungi:{trees:0,water:`glow`,rocks:[240,.8,3,3818072],flakes:`mote`,land:`vec3 g=grey(texture2D(fC,p/5.).rgb)*mix(vec3(.30,.62,.56),vec3(.50,.42,.72),n1)*(.8+.7*n2);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/10.).rgb)*vec3(.26,.30,.44);g=mix(g,c,smoothstep(.86,.68,N.y));`,glow:`{float a=texture2D(nT,vP.xz*.5/64.).g,b=texture2D(nT,vP.xz*.5/64.+.37).g;float k=pow(1.-smoothstep(.0,.045,abs(a-b)),2.);float z1=texture2D(nT,vP.xz*.06/64.+.2).g;totalEmissiveRadiance+=mix(vec3(.02,.62,.58),vec3(.46,.12,.80),smoothstep(.4,.6,z1))*k*.30*smoothstep(.50,.66,texture2D(nT,vP.xz*.11/64.+.6).g)*smoothstep(130.,20.,length(vP-cameraPosition));}`,conc:`diffuseColor.rgb*=vec3(.62,.66,.86);`,road:`diffuseColor.rgb*=vec3(.80,.86,1.04);`,peak:``},cave:{trees:0,water:`river`,tint:922144,rocks:[420,.8,3.6,7300224],props:`crystal`,noPeaks:1,flakes:`mote`,land:`vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/11.).rgb);vec3 g=grey(texture2D(vC,p/4.).rgb)*mix(vec3(.42,.38,.50),vec3(.62,.54,.62),n1)*(.8+.5*n2);g=mix(g,c*vec3(.66,.58,.76),smoothstep(.92,.72,N.y));g*=mix(1.,.25,smoothstep(30.,130.,vP.y));`,conc:`diffuseColor.rgb*=vec3(.66,.62,.78);`,road:`diffuseColor.rgb*=vec3(.86,.84,.98);`,peak:``},mars:{trees:0,water:`none`,rocks:[560,.6,3.8,0xb0603c],land:`float s1=grey(texture2D(vC,p/6.).rgb).r,s2=grey(texture2D(fC,p/19.).rgb).r;vec3 g=mix(vec3(.40,.165,.095),vec3(.56,.29,.175),smoothstep(.3,.7,n1))*(.46+1.0*s1)*(.75+.7*s2);float fad=smoothstep(110.,14.,length(vP-cameraPosition));g*=1.+.10*fad*sin(dot(p,vec2(1.3,1.7))*1.4+n1*24.);vec3 c=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/13.).rgb);float bd=fract(vP.y*.16+n1*.8);c*=mix(vec3(1.10,.42,.22),vec3(1.45,.72,.44),smoothstep(.35,.5,bd)*smoothstep(1.,.8,bd));g=mix(g,c,smoothstep(.86,.66,N.y));`,conc:`diffuseColor.rgb*=vec3(1.02,.90,.84);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.40,.16,.08),smoothstep(.50,.74,texture2D(nT,vR*vec2(.10,.34)/64.*3.).g+smoothstep(5.4,8.6,at)*.20)*.62);`,peak:``},candy:{trees:0,water:`river`,tint:0xc85a86,rocks:null,land:`float hz=smoothstep(.35,.65,texture2D(nT,p*.02/64.*4.).g);vec3 g=mix(vec3(.72,.27,.42),mix(vec3(.34,.62,.60),vec3(.78,.60,.34),smoothstep(.45,.55,texture2D(nT,p*.013/64.*4.+.4).g)),hz)*(.88+.2*n2);g=mix(g,vec3(.86,.78,.78),smoothstep(.55,.72,n1+.2*n2)*.5);float fad=smoothstep(95.,18.,length(vP-cameraPosition));{vec2 q=p*1.5,i=floor(q),f=fract(q)-.5;float h1=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),a=h1*6.283;f+=(vec2(fract(h1*17.),fract(h1*31.))-.5)*.4;vec2 d=vec2(f.x*cos(a)+f.y*sin(a),f.y*cos(a)-f.x*sin(a));float s=smoothstep(.075,.045,length(vec2(max(abs(d.x)-.17,0.),d.y)))*step(.35,h1);vec3 sc=h1<.5?vec3(.85,.03,.12):h1<.65?vec3(.05,.45,.75):h1<.8?vec3(.95,.62,.02):h1<.9?vec3(.10,.60,.20):vec3(.45,.10,.75);g=mix(g,sc,s*fad*smoothstep(.8,.9,N.y));}`,steel:0xd96a94,trim:0xf2e4ea,conc:`diffuseColor.rgb=mix(vec3(.80,.77,.76),vec3(.70,.03,.11),smoothstep(.24,.26,abs(fract(vMapUv.x*.75)-.5)));`,road:`diffuseColor.rgb=mix(diffuseColor.rgb*vec3(.92,.80,.86),vec3(.86,.62,.70),smoothstep(5.8,8.6,at)*.35);`,peak:``},marble:{trees:0,water:`sea`,rocks:[170,.8,3.4,0xe4ddcf],noPeaks:1,land:`vec3 gs=mix(texture2D(gC,p/6.).rgb*vec3(.72,.98,.52),grey(texture2D(fC,p/5.).rgb)*vec3(1.35,1.35,.80),smoothstep(.38,.62,n1))*(.76+.5*n2);vec3 rk=grey(texture2D(cC,(abs(N.x)>abs(N.z)?vP.zy:vP.xy)/12.).rgb)*vec3(1.75,1.68,1.56);float bd=smoothstep(.40,.52,fract(vP.y*.22+n1*.9));rk*=.80+.28*bd;vec3 g=mix(gs,rk,smoothstep(.88,.70,N.y+.20*(n1-.5)));vec3 sn=grey(texture2D(vC,p/4.).rgb)*vec3(1.55,1.40,1.12);g=mix(sn,g,smoothstep(-1.6,.9,vP.y+n2*1.6-.6));`,conc:`diffuseColor.rgb*=vec3(1.10,1.07,1.0);`,road:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.57,.48),smoothstep(.54,.74,texture2D(nT,vR*vec2(.13,.38)/64.*3.).g+smoothstep(6.,8.6,at)*.18)*.28);`,peak:``},sky:{trees:0,water:`cloud`,rocks:null,peakY:-900,land:`vec3 g=vec3(.8);`,conc:`diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.74,.73,.80),.55);`,road:``,peak:`diffuseColor.rgb=mix(r*vec3(.62,.52,.78)+vec3(.03,.02,.05),vec3(.80,.74,.86),smoothstep(.55,.85,N.y+n*.3)*.8);`}},_0={autumn:{tree:[9.6,4.1,1.1],water:2763827,land:`g=mix(g,grey(g)*mix(vec3(1.34,1.10,.62),vec3(1.16,.78,.52),smoothstep(.35,.65,n1)),smoothstep(.70,.88,N.y)*.72);`},coast:{tree:null,water:2068380,land:`vec3 sandC=grey(texture2D(vC,p/5.).rgb)*vec3(1.45,1.16,.80)*(.7+.4*n2);g=mix(g,sandC,smoothstep(.70,.88,N.y)*smoothstep(15.,5.,vP.y+n1*9.));`},blossom:{tree:[7,3.3,5.3],water:3814232,land:`g=mix(g,grey(g)*mix(vec3(1.15,.92,1.72),vec3(1.0,1.12,.85),smoothstep(.40,.60,n1)),smoothstep(.70,.88,N.y)*.8);`}};function ev(e){let t=e.th.water;if(t===`none`)return null;let n=(e.gx-1)*e.gs,r=(e.gz-1)*e.gs,i=t===`cloud`||t===`sea`?16e3:0,a=t===`cloud`?-34:t===`mirror`?2.13:t===`lava`||t===`acid`?-3.2:-3.4,o=t===`ice`?mr({color:0xa9c4dc,roughness:.16,metalness:.05,envMapIntensity:1.1}):t===`lava`?ur({color:788240,roughness:1}):t===`acid`?ur({color:659974,roughness:1}):t===`glow`?ur({color:267290,roughness:1}):t===`mirror`?mr({color:0xe8eef6,roughness:.035,metalness:1,envMapIntensity:1}):t===`river`||t===`sea`?mr({color:t===`sea`?814988:e.th.tint??2503978,roughness:.14,metalness:.05,envMapIntensity:1.2}):new re({color:0xffffff});o.onBeforeCompile=n=>{n.uniforms.nT={value:dt()},n.uniforms.uT=e.uT,n.vertexShader=`varying vec3 vP;
`+n.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vP=(modelMatrix*vec4(position,1.)).xyz;`),n.fragmentShader=`varying vec3 vP;uniform sampler2D nT;uniform float uT;
`+n.fragmentShader,t===`ice`&&(n.fragmentShader=n.fragmentShader.replace(`#include <map_fragment>`,`float a=texture2D(nT,vP.xz*.30/64.).g,b=texture2D(nT,vP.xz*.30/64.+.41).g;float cr=1.-smoothstep(.0,.018,abs(a-b));float sn=smoothstep(.50,.62,texture2D(nT,vP.xz*.07/64.+.2).g);diffuseColor.rgb=mix(diffuseColor.rgb*(.62+.5*a),vec3(.82,.88,.95),max(cr*.55,sn*.8));`)),t===`lava`&&(n.fragmentShader=n.fragmentShader.replace(`#include <emissivemap_fragment>`,`{vec2 q=vP.xz*.16/64.;float f=texture2D(nT,q*2.+uT*.0016).g;float a=texture2D(nT,q+vec2(f*.05,uT*.0010)).g,b=texture2D(nT,q*1.9-vec2(uT*.0014,f*.04)).g;float h=smoothstep(.30,.0,abs(a-.5)*3.2)*.85+smoothstep(.52,.70,b)*.8;h*=.75+.25*sin(uT*.7+a*18.);totalEmissiveRadiance+=mix(vec3(.10,.015,.12),mix(vec3(1.05,.10,.55),vec3(1.7,.72,1.0),smoothstep(.7,1.35,h)),smoothstep(.12,.75,h));}`)),t===`acid`&&(n.fragmentShader=n.fragmentShader.replace(`#include <emissivemap_fragment>`,`{vec2 q=vP.xz*.13/64.;float f=texture2D(nT,q*2.+uT*.0011).g;float a=texture2D(nT,q+vec2(f*.05,uT*.0007)).g,b=texture2D(nT,q*1.9-vec2(uT*.0010,f*.04)).g;float h=smoothstep(.34,.0,abs(a-.5)*3.)*.8+smoothstep(.50,.70,b)*.7;h*=.8+.2*sin(uT*.6+a*18.);totalEmissiveRadiance+=mix(vec3(.018,.07,.006),mix(vec3(.14,.62,.03),vec3(.62,1.25,.22),smoothstep(.7,1.3,h)),smoothstep(.10,.8,h));}`)),t===`glow`&&(n.fragmentShader=n.fragmentShader.replace(`#include <emissivemap_fragment>`,`{vec2 q=vP.xz*.15/64.;float f=texture2D(nT,q*2.+uT*.0014).g;float a=texture2D(nT,q+vec2(f*.05,uT*.0009)).g,b=texture2D(nT,q*1.9-vec2(uT*.0012,f*.04)).g;float h=smoothstep(.34,.0,abs(a-.5)*3.)*.8+smoothstep(.52,.72,b)*.6;totalEmissiveRadiance+=mix(vec3(.004,.05,.07),mix(vec3(.02,.42,.52),vec3(.40,1.05,1.0),smoothstep(.7,1.3,h)),smoothstep(.12,.85,h));}`)),t===`sea`&&(n.fragmentShader=n.fragmentShader.replace(`#include <map_fragment>`,`{float d=length(vP.xz-cameraPosition.xz);float a=texture2D(nT,vP.xz*.03/64.).g;diffuseColor.rgb=mix(mix(vec3(.02,.42,.46),vec3(.008,.20,.34),smoothstep(.40,.62,a)),vec3(.006,.13,.27),smoothstep(300.,2600.,d));}`)),(t===`river`||t===`sea`)&&(n.fragmentShader=n.fragmentShader.replace(`#include <normal_fragment_maps>`,`{vec2 w=vP.xz;float d0=length(vP-cameraPosition);vec2 r=texture2D(nT,w*.35/64.+uT*.004).rg+texture2D(nT,w*.9/64.-uT*.007).gr-1.;normal=normalize((viewMatrix*vec4(normalize(vec3(r.x*.2/(1.+d0*.004),1.,r.y*.2/(1.+d0*.004))),0.)).xyz);}`)),t===`cloud`&&(n.fragmentShader=n.fragmentShader.replace(`#include <map_fragment>`,`{vec2 q=vP.xz+uT*2.;float d=length(vP.xz-cameraPosition.xz);float a=texture2D(nT,q*.09/64.).g*.62+texture2D(nT,q*.31/64.+.3).g*.38,b=texture2D(nT,(q+vec2(26.,40.))*.09/64.).g*.62+texture2D(nT,(q+vec2(26.,40.))*.31/64.+.3).g*.38;float l=clamp(.5+(a-b)*5.2,0.,1.);float v=smoothstep(.30,.70,a);diffuseColor.rgb=mix(vec3(.20,.18,.36),vec3(.86,.62,.64),clamp(l*.55+v*.55,0.,1.));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.62,.44,.50),smoothstep(900.,6500.,d));}`))};let s=new ge(i||n,i||r);s.rotateX(-Math.PI/2),s.translate(e.x0+n/2,a,e.z0+r/2);let c=new f(s,o);return c.receiveShadow=!1,i&&(c.frustumCulled=!1),c}async function tv(e){let t=e.th.rocks;if(!t)return;let[n,r,i,a]=t,o=(await cr(`props`)).getObjectByName(`boulder`),s=ri(31),c=(e.gx-1)*e.gs,l=(e.gz-1)*e.gs,u=[],d=p?n*.6|0:n;o.updateWorldMatrix(!0,!0);let f=[];o.traverse(e=>{e.isMesh&&f.push(e)});for(let t=0;t<4e4&&u.length<d;t++){let t=e.x0+s()*c,n=e.z0+s()*l,a=e.bil(e.D,t,n);if(a<17||a>190||s()>.15+.85*Math.exp(-(a-17)/70)||ai(t*.02+9,n*.02,3)<-.05)continue;let o=(r+(i-r)*s()**2.2)*Math.min(1,(a-10)/14),d=e.height(t,n);d<(e.th.water===`none`?-90:e.th.water===`sea`?1:-2.6)||u.push([t,d,n,o])}let m=new Map;for(let e of u){let t=Math.floor(e[0]/380)+`,`+Math.floor(e[2]/380);(m.get(t)||m.set(t,[]).get(t)).push(e)}let g=new h,_=new _n,v=new sr;for(let t of f){let n=t.geometry.clone();for(let e of Object.keys(n.attributes)){let t=n.attributes[e],r=new Float32Array(t.count*t.itemSize);for(let e=0;e<t.count;e++)for(let n=0;n<t.itemSize;n++)r[e*t.itemSize+n]=t.getComponent(e,n);n.setAttribute(e,new j(r,t.itemSize))}n.applyMatrix4(t.matrixWorld);let r=ur({map:t.material.map,roughness:.95,color:a});[`moon`,`salt`,`aurora`,`mars`,`fungi`,`cave`,`marble`].includes(e.def.theme)&&(r.onBeforeCompile=e=>{e.fragmentShader=e.fragmentShader.replace(`#include <map_fragment>`,`#include <map_fragment>
diffuseColor.rgb=diffuse*dot(texture2D(map,vMapUv).rgb,vec3(.34))*1.6;`)});for(let t of m.values()){let i=new V(n,r,t.length);t.forEach(([e,t,n,r],a)=>i.setMatrixAt(a,g.compose(new R(e,t-.18*r,n),_.setFromEuler(v.set(s()*.5-.25,s()*6.28,s()*.5-.25)),new R(r*(.8+s()*.5),r*(.7+s()*.7),r*(.8+s()*.5))))),i.computeBoundingSphere(),i.castShadow=!p,i.receiveShadow=!p,e.scene.add(i)}}}function nv(e){let t=e.th.flakes;if(!t)return;let n=W?260:p?420:900,r=new Float32Array(n*3),i=ri(3),a={ember:`1.,.42,.74`,spore:`.55,1.,.28`,bubble:`.42,.74,.86`,mote:`.55,.95,1.`}[t];for(let e=0;e<n*3;e++)r[e]=i();let o=new P;o.setAttribute(`position`,new j(r,3));let s=t===`snow`,c=new O({transparent:!0,depthWrite:!1,blending:s?1:2,uniforms:{uT:e.uT},vertexShader:`uniform float uT;varying float vA;void main(){vec3 B=vec3(46.,20.,46.);vec3 p=position*B+vec3(sin(uT*.7+position.y*20.)*1.2,uT*${s?`-3.2`:`1.7`}*(.6+position.x),cos(uT*.6+position.x*17.)*1.2);p=mod(p-cameraPosition,B)-B*.5+cameraPosition;vec4 v=viewMatrix*vec4(p,1.);float d=-v.z;vA=smoothstep(1.,4.,d)*smoothstep(23.,14.,d)${s?`*.75`:`*(.35+.65*fract(position.z*31.+uT*.6))`};gl_PointSize=clamp(${s?`95.`:`62.`}*(.5+position.z)/max(d,1.),1.5,${s?`9.`:`6.`});gl_Position=projectionMatrix*v;}`,fragmentShader:`varying float vA;void main(){float r=length(gl_PointCoord-.5);float a=vA*smoothstep(.5,.18,r);if(a<.02)discard;gl_FragColor=vec4(${s?`vec3(.92,.95,1.)`:`vec3(${a})`},a);}`});t===`bubble`&&(c.fragmentShader=`varying float vA;void main(){float r=length(gl_PointCoord-.5);float a=vA*(smoothstep(.5,.44,r)*smoothstep(.28,.44,r)+.12*smoothstep(.5,.4,r)+.8*smoothstep(.12,.02,length(gl_PointCoord-vec2(.36,.34))));if(a<.02)discard;gl_FragColor=vec4(vec3(.42,.74,.86),a);}`);let l=new x(o,c);l.frustumCulled=!1,l.renderOrder=5,e.scene.add(l)}function rv(e){if(e.th.water!==`cloud`)return;let t=document.createElement(`canvas`);t.width=512,t.height=256;let n=t.getContext(`2d`),r=ri(8);for(let e=0;e<150;e++){let e=r()*6.28,t=Math.sqrt(r()),i=256+Math.cos(e)*t*165,a=150+Math.sin(e)*t*52-(1-Math.abs(Math.cos(e)*t))*32,o=22+r()*40,s=Math.min(1,Math.max(0,(200-a)/130)),c=n.createRadialGradient(i,a,0,i,a,o),l=[96+140*s,84+104*s,134+62*s].map(Math.round).join();c.addColorStop(0,`rgba(${l},.32)`),c.addColorStop(1,`rgba(${l},0)`),n.fillStyle=c,n.fillRect(i-o,a-o,o*2,o*2)}let i=new g(t);i.colorSpace=de;let a=[],o=p?64:110,s=(e.gx-1)*e.gs,c=(e.gz-1)*e.gs;for(let t=0;t<6e3&&a.length<o;t++){let t=e.x0+r()*s,n=e.z0+r()*c,i=e.bil(e.D,t,n);if(i<62)continue;let o=(55+r()*120)*Math.min(1.5,.6+i/220);a.push([t,-30+r()*46-o*.08,n,o])}let l=new un,u=new ge(1,.5);l.index=u.index,l.attributes={...u.attributes},a.sort((e,t)=>t[3]-e[3]),l.setAttribute(`inst`,new hn(new Float32Array(a.flat()),4)),l.instanceCount=a.length;let d=new O({transparent:!0,depthWrite:!1,uniforms:{m:{value:i}},vertexShader:`attribute vec4 inst;varying vec2 u;varying float f;void main(){u=uv;vec3 d=cameraPosition-inst.xyz;float l=length(d.xz);vec3 r=vec3(d.z,0.,-d.x)/max(l,1.);vec3 p=inst.xyz+r*position.x*inst.w+vec3(0.,position.y*inst.w,0.);f=smoothstep(45.,130.,l)*smoothstep(3200.,1500.,l);gl_Position=projectionMatrix*viewMatrix*vec4(p,1.);if(f<.01)gl_Position=vec4(2.,2.,2.,1.);}`,fragmentShader:`uniform sampler2D m;varying vec2 u;varying float f;
#include <common>
void main(){vec4 c=texture2D(m,u);c.a*=f*.9;if(c.a<.02)discard;gl_FragColor=c;
#include <tonemapping_fragment>
#include <colorspace_fragment>
}`}),m=new f(l,d);m.frustumCulled=!1,m.renderOrder=3,e.scene.add(m)}function iv(e){ir[e.def.theme]?.(e);let t=e.th.props;if(!t)return;let n=ri(53),r=(e.gx-1)*e.gs,i=(e.gz-1)*e.gs,a=t===`crystal`,o=t===`palm`,s=(a?e.def.theme===`cave`?1500:620:o?4200:1500)*(W?.45:p?.65:1)|0,c=new Map,l=new h,u=new _n,d=new sr,f=0,m,g;for(let t=0;t<12e4&&f<s;t++){let t=e.x0+n()*r,s=e.z0+n()*i,p=e.bil(e.D,t,s);if(p<(a?e.def.theme===`cave`?17:25:o?14:17)||p>230||n()>.12+.88*Math.exp(-(p-17)/(o?110:80))||ai(t*.016+3,s*.016,3)<(a?.02:o?-.08:-.02))continue;let m=e.height(t,s);if(e.th.water===`ice`&&m<-3||o&&m<-2.9)continue;if(o){let e=p<18||n()<.42,r=e?.75+n()*.8:.75+n()*.6,i=(e?`f`:`p`)+(n()*3|0)+Math.floor(t/380)+`,`+Math.floor(s/380);(c.get(i)||c.set(i,[]).get(i)).push(l.compose(new R(t,m-.25,s),u.setFromEuler(d.set((n()-.5)*.14,n()*6.28,(n()-.5)*.14)),new R(r,r*(.85+n()*.4),r)).clone()),f++;continue}let h=Math.floor(t/380)+`,`+Math.floor(s/380),g=c.get(h)||c.set(h,[]).get(h),_=a?3+(n()*4|0):1,v=a?Math.min(1,(p-(e.def.theme===`cave`?11:19))/(e.def.theme===`cave`?16:26))*(.6+n()*n()*2.2):.7+n()*.8;f+=_;for(let e=0;e<_;e++){let r=n()*6.28,i=e?1.6*v*(.6+n()):0,o=a?v*(e?2.5+n()*4:7+n()*3):6+n()*11,c=a?v*(e?.7+n()*.5:1.25):1;g.push(l.compose(new R(t+Math.cos(r)*i,m-.6*v,s+Math.sin(r)*i),u.setFromEuler(a?d.set(Math.sin(r)*(e?.38:.08),n()*6.28,-Math.cos(r)*(e?.38:.08)):d.set(0,n()*6.28,0)),new R(c,o,c)).clone())}}if(o)return ov(e,c);if(a||av(e),a){m=new y(.72,.92,.8,6,1,!0).translate(0,.4,0).toNonIndexed();let t=new pe(.72,.2,6,1,!0).translate(0,.9,0).toNonIndexed(),n=new P;n.setAttribute(`position`,new at([...m.attributes.position.array,...t.attributes.position.array],3)),n.computeVertexNormals(),m=n;let r=e.def.id===`shaft`?[0xffb24a,0xb85a08,`vec3(.70,.34,.06)`]:e.def.theme===`cave`?[0xb48cff,5906368,`vec3(.52,.22,.86)`]:[0x9fd8f4,1863598,`vec3(.16,.50,.62)`];g=mr({color:r[0],roughness:.12,metalness:0,envMapIntensity:1.6,emissive:r[1],emissiveIntensity:e.def.theme===`cave`?1.1:.55}),g.onBeforeCompile=e=>{e.vertexShader=`varying float vH;
`+e.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vH=position.y;`),e.fragmentShader=`varying float vH;
`+e.fragmentShader.replace(`#include <emissivemap_fragment>`,`totalEmissiveRadiance*=mix(2.1,.35,smoothstep(0.,.9,vH));{float fr=1.-abs(dot(normal,normalize(vViewPosition)));totalEmissiveRadiance+=`+r[2]+`*fr*fr;}`)}}else{let t=[],n=[];for(let e=0;e<3;e++){let r=e*2.1,i=Math.cos(r),a=Math.sin(r),o=t.length/3;for(let r=0;r<=7;r++){let s=r/7,c=.85*(1-s*s*.75)*(.72+.28*Math.sin(s*21+e)),l=i*.5*(e?1:.1),u=a*.5*(e?1:.1);if(t.push(l-a*c,s*(1-e*.17),u+i*c,l+a*c,s*(1-e*.17),u-i*c),r){let e=o+r*2;n.push(e-2,e-1,e,e,e-1,e+1)}}}(m=new P).setAttribute(`position`,new at(t,3)),m.setIndex(n),m.computeVertexNormals(),g=ur({color:5929524,roughness:.8,side:2}),g.onBeforeCompile=t=>{t.uniforms.uT=e.uT,t.vertexShader=`uniform float uT;varying float vH;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vH=position.y;
#ifdef USE_INSTANCING
{float k=instanceMatrix[3][0]*.21+instanceMatrix[3][2]*.17;transformed.x+=(sin(uT*.8+k+position.y*3.)*1.3+.8)*position.y*position.y;transformed.z+=cos(uT*.6+k*1.3+position.y*2.5)*position.y*position.y;}
#endif`),t.fragmentShader=`varying float vH;
`+t.fragmentShader.replace(`#include <map_fragment>`,`diffuseColor.rgb*=mix(vec3(.35,.45,.5),vec3(1.25,1.15,.7),vH);`)}}for(let t of c.values()){let n=new V(m,g,t.length);t.forEach((e,t)=>n.setMatrixAt(t,e)),n.computeBoundingSphere(),n.castShadow=!p&&a,n.receiveShadow=!p,e.scene.add(n)}}function av(e){let t=ri(91),n=(e.gx-1)*e.gs,r=(e.gz-1)*e.gs,i=[new Map,new Map],a=new h,o=new _n,s=new sr,c=W?500:p?900:1500,l=0;for(let u=0;u<6e4&&l<c;u++){let c=e.x0+t()*n,u=e.z0+t()*r,d=e.bil(e.D,c,u);if(d<14||d>150||t()>.1+.9*Math.exp(-(d-14)/45)||ai(c*.03+9,u*.03,3)<.02)continue;let f=`f`+(t()*3|0)+Math.floor(c/380)+`,`+Math.floor(u/380),p=i[t()*2|0],m=.7+t()*1.1;(p.get(f)||p.set(f,[]).get(f)).push(a.compose(new R(c,e.height(c,u)-.15,u),o.setFromEuler(s.set(0,t()*6.28,0)),new R(m,m*(1.2+t()),m)).clone()),l++}ov(e,i[0],[2.6,.22,.42]),ov(e,i[1],[1,.42,2.3])}function ov(e,t,n){let r=document.createElement(`canvas`);r.width=128,r.height=512;let i=r.getContext(`2d`),a=ri(77);for(let e=0;e<78;e++){let t=e/78,n=500-t*486,r=62*Math.min(1,.25+t*3.2)*(1-t*.93)**.55;for(let e of[-1,1]){let o=70+a()*60;i.strokeStyle=`rgb(${o*.72|0},${o*.92|0},${o*.4|0})`,i.lineWidth=5.4-t*2,i.lineCap=`round`,i.beginPath(),i.moveTo(64,n),i.quadraticCurveTo(64+e*r*.6,n-r*.3,64+e*r,n-r*(.42+a()*.2)),i.stroke()}}i.strokeStyle=`rgb(116,128,58)`,i.lineWidth=5,i.beginPath(),i.moveTo(64,511),i.lineTo(64,16),i.stroke();let o=new g(r);o.colorSpace=de,o.anisotropy=4;let s=(e,t,r,i,a,o,s,c,l,u)=>{let d=ri(u);for(let u=0;u<i;u++){let f=u/i*6.283+d()*.5,p=.95-u%3/2.4+d()*.2,m=Math.cos(f),h=Math.sin(f),g=a*(.85+d()*.3),_=0,v=0,y=p,b=e.length/3;for(let i=0;i<=5;i++){let u=i/5,d=o*(u<.12?.55:1)*(1-u*.35),f=d*.42;for(let n of[-1,0,1])e.push(c+m*_-h*n*d,s+v-(n?f:0),l+h*_+m*n*d),t.push(.5+n*.5,u);if(y-=(.42+u*.34)*(n?.12:a>2.5?1:.8),_+=Math.cos(y)*g/5,v+=Math.sin(y)*g/5,i){let e=b+i*3;for(let t of[0,1])r.push(e-3+t,e-2+t,e+t,e+t,e-2+t,e+1+t)}}}},c=(e,t,n)=>{let r=new P;return r.setAttribute(`position`,new at(e,3)),r.setAttribute(`uv`,new at(t,2)),r.setIndex(n),r.computeVertexNormals(),r},l=ur({map:o,alphaTest:.45,side:2,roughness:.7,envMapIntensity:p?1.8:1.3});l.color.setRGB(...n||[1,1.12,.78]),l.onBeforeCompile=t=>{t.uniforms.uT=e.uT,t.vertexShader=`uniform float uT;varying float vS;
`+t.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>
vS=uv.y;
#ifdef USE_INSTANCING
{float k=instanceMatrix[3][0]*.3+instanceMatrix[3][2]*.2;transformed.y+=sin(uT*1.5+k+position.x*1.3)*.10*uv.y*uv.y;transformed.x+=sin(uT*.9+k)*.12*uv.y;}
#endif`),t.fragmentShader=`varying float vS;
`+t.fragmentShader.replace(`#include <normal_fragment_begin>`,`vec3 normal=normalize(mix(normalize(vNormal)*sign(normalize(vNormal).y+.001),(viewMatrix*vec4(0.,1.,0.,0.)).xyz,.55));vec3 nonPerturbedNormal=normal;`).replace(`#include <map_fragment>`,`#include <map_fragment>
${n?`diffuseColor.rgb=diffuse*dot(texture2D(map,vMapUv).rgb,vec3(1.));`:``}diffuseColor.rgb*=mix(.45,1.15,smoothstep(0.,.55,vS));`)};let u=ur({map:cn(`bark_c`,!0),roughness:.95});u.color.setRGB(1.15,1.05,.9);let d=[0,1,2].map(e=>{let t=[9.5,12.5,7.5][e],n=[1.4,-1.9,2.4][e],r=[],i=[],a=[];for(let e=0;e<=6;e++){let o=e/6,s=.3*(1-o*.52)+(o<.01?.14:0);for(let c=0;c<=7;c++){let l=c/7*6.283;if(r.push(Math.cos(l)*s+n*o*o,t*o,Math.sin(l)*s),i.push(c/7,o*t*.4),e&&c){let t=e*8+c;a.push(t-7-2,t-1,t-7-1,t-7-1,t-1,t)}}}let o=[],d=[],f=[];s(o,d,f,W?9:13,4.3,.62,t-.1,n,0,5+e);let p=[],m=[],h=[];return s(p,m,h,W?7:10,1.7,.3,.25,0,0,15+e),{p:[[c(r,i,a),u],[c(o,d,f),l]],f:[[c(p,m,h),l]]}});for(let[n,r]of t)for(let[t,i]of d[+n[1]][n[0]]){let a=new V(t,i,r.length);r.forEach((e,t)=>a.setMatrixAt(t,e)),a.computeBoundingSphere(),a.castShadow=!p&&n[0]===`p`,a.receiveShadow=!p,e.scene.add(a)}}export{t_ as C,ng as D,ag as E,sm as O,_g as S,og as T,p_ as _,nv as a,i0 as b,tv as c,m1 as d,n0 as f,m_ as g,c0 as h,rv as i,m0 as l,o0 as m,_0 as n,ev as o,a0 as p,g0 as r,iv as s,h0 as t,p0 as u,f_ as v,hg as w,i1 as x,t1 as y};