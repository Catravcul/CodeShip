import{_ as e,v as t}from"./arboles-polo-Dz5BPrGl.js";import{nt as n}from"./guardianes-DWOv8vLG.js";import{f as r}from"./wendigo-D6gho37h.js";import{a as i,i as a,n as o,r as s}from"./espiritus-Dm-yfrUE.js";import{Ft as c,Ir as l,J as u,Pt as d,T as f,a as p,g as m,nt as h,or as g,tn as ee}from"./looks-CiFppes8.js";var _={borde:16765066,dentro:13133084},v={borde:11855103,dentro:3112928},te={borde:13154559,dentro:5914576},ne={borde:9434367,dentro:1341624},re={borde:15004927,dentro:5929192},ie={borde:12910552,dentro:2072440},y={borde:16763120,dentro:10108880},b={borde:14221210,dentro:4889130},x={"dragon-sabana":{luz:_,rayos:5,ondas:0,grueso:.07,fantasmas:[`volcan`,`acacia`,`kopje`,`tornado`,`laguna`]},"dragon-hielo":{luz:v,rayos:0,ondas:4,grueso:.07,fantasmas:[`montana`,`parhelio`,`iceberg`,`aurora`,`iceberg`]},kraken:{luz:te,rayos:4,ondas:3,grueso:.14,fantasmas:[`arbol`,`remolino`,`ola`,`agujero-negro`]},ichthyotitan:{luz:ne,rayos:0,ondas:5,grueso:.08,fantasmas:[`volcan`,`corriente`,`remolino`,`chimeneas`]},dragon:{luz:re,rayos:8,ondas:0,grueso:.07,fantasmas:[`arcoiris`,`nube`,`montana`,`nube`]},quetzalcoatlus:{luz:ie,rayos:0,ondas:3,grueso:.06,fantasmas:[`volcan`,`ola`,`arbol`,`tornado`,`laguna`]},"dragon-oasis":{luz:y,rayos:0,ondas:4,grueso:.05,fantasmas:[`arbol`,`cristales`,`cascada`,`laguna`,`estalactitas`]},"tiranosaurio-colosal":{luz:b,rayos:0,ondas:4,grueso:.07,fantasmas:[`arbol`,`montana`,`rio`,`volcan`,`laguna`]},anaconda:{luz:b,rayos:0,ondas:2,grueso:.035,fantasmas:[`arbol`,`rio`,`nube`,`arcoiris`,`laguna`]},"catastrofe-sabana":{luz:_,rayos:3,ondas:0,grueso:.3,fantasmas:[`tornado`,`kopje`,`acacia`,`volcan`]},"catastrofe-polo-dragon":{luz:v,rayos:0,ondas:2,grueso:.3,fantasmas:[`iceberg`,`montana`,`parhelio`,`aurora`]},"catastrofe-reino":{luz:re,rayos:5,ondas:0,grueso:.3,fantasmas:[`nube`,`arcoiris`,`montana`]},"catastrofe-fondo":{luz:ne,rayos:0,ondas:3,grueso:.3,fantasmas:[`corriente`,`chimeneas`,`remolino`,`volcan`]},"catastrofe-oasis":{luz:y,rayos:0,ondas:2,grueso:.3,fantasmas:[`cristales`,`estalactitas`,`arbol`,`cascada`]},"catastrofe-earth-medium":{luz:b,rayos:0,ondas:2,grueso:.3,fantasmas:[`nube`,`arbol`,`montana`,`rio`]},"catastrofe-selva":{luz:b,rayos:0,ondas:2,grueso:.3,fantasmas:[`arbol`,`nube`,`rio`,`laguna`]}},ae={sabana:`dragon-sabana`,"polo-dragon":`dragon-hielo`,nave:`kraken`,fondo:`ichthyotitan`,reino:`dragon`,isla:`quetzalcoatlus`,oasis:`dragon-oasis`,selva:`anaconda`,"earth-medium":`tiranosaurio-colosal`},oe=e=>x[e],S=e,C=S*(1-t),w=e=>Math.min(1,Math.max(0,Math.log(C/e)/Math.log(16*C/S))),T=(e,t,n)=>{let r=Math.min(1,Math.max(0,(n-e)/(t-e)));return r*r*(3-2*r)},se=e=>({aura:T(0,.5,e),emite:T(.25,.75,e),fantasmas:T(.5,1,e)});function ce(e,t,n,r=3){let i=Math.log(t/e),a=Math.log(16)/r*n;return Math.abs(i)<=a?t:e*Math.exp(Math.sign(i)*a)}var le={tornado:`un tornado`,acacia:`una acacia`,kopje:`un kopje de piedras`,volcan:`un volcán`,laguna:`una laguna`,iceberg:`un iceberg`,montana:`una montaña`,aurora:`una aurora`,parhelio:`un halo de sol`,remolino:`un remolino`,"agujero-negro":`un agujero negro`,arbol:`un árbol gigante`,ola:`una ola`,chimeneas:`unas chimeneas hidrotermales`,corriente:`una corriente`,nube:`una nube`,arcoiris:`un arcoíris`,rio:`un río`,cascada:`una cascada`,estalactitas:`unas estalactitas`,cristales:`unos cristales`},ue=[{u:.5,lado:.03,alto:.1,talla:.31},{u:.66,lado:.36,alto:-.02,talla:.27},{u:.72,lado:-.36,alto:-.02,talla:.27},{u:1,lado:0,alto:.06,talla:.25},{u:.3,lado:-.52,alto:-.02,talla:.25}];function E(e,t){let n=e.length-1,r=Math.min(Math.max(t,0),1)*n,i=Math.min(Math.floor(r),n-1),a=r-i,o=t=>e[Math.min(Math.max(t,0),n)],[s,c,l,u]=[o(i-1),o(i),o(i+1),o(i+2)],d=e=>.5*(2*c[e]+(l[e]-s[e])*a+(2*s[e]-5*c[e]+4*l[e]-u[e])*a*a+(3*c[e]-s[e]-3*l[e]+u[e])*a*a*a);return{x:d(`x`),y:d(`y`),z:d(`z`)}}function de(e,t,n,r,i,a=1){let o=E(r,e.u),s=E(r,e.u-.06),c=E(r,e.u+.06),l=Math.hypot(s.x-c.x,s.z-c.z)||1,[u,d]=[(s.x-c.x)/l,(s.z-c.z)/l],f=i*(e.lado+.012*Math.sin(n*.23+t*2.4));return{x:o.x+d*f,y:o.y+i*a*(e.alto+.01*Math.sin(n*.31+t*1.7)),z:o.z-u*f,giro:Math.atan2(-d,u)+.12*Math.sin(n*.17+t),talla:i*a*e.talla}}var D=Math.PI*2,{sin:O,cos:k,abs:A,min:j,max:M,hypot:fe,pow:N,exp:pe}=Math,P=(e,t=0,n=1)=>j(n,M(t,e)),F=(e,t,n)=>{let r=P((n-e)/(t-e));return r*r*(3-2*r)},I=e=>{let t=O(e*127.1+11.7)*43758.5453;return t-Math.floor(t)},L=(e,t=10)=>N(.5+.5*k(e),t);function R(e,t,n,r=!1){let i=[],a=[],o=[];for(let r=0;r<=t;r++)for(let s=0;s<=e;s++){let c=n(s/e,r/t);if(i.push(...c.p),a.push(P(c.r),P(c.g??0),c.z??0,c.w??0),s===e||r===t)continue;let l=r*(e+1)+s,u=l+e+1;o.push(l,l+1,u,l+1,u+1,u)}let s=new m;if(s.setAttribute(`position`,new u(i,3)),s.setAttribute(`aC`,new u(a,4)),s.setIndex(o),s.computeVertexNormals(),r){let n=s.getAttribute(`normal`);for(let r=0;r<=t;r++){let[t,i]=[r*(e+1),r*(e+1)+e],a=new l(n.getX(t)+n.getX(i),n.getY(t)+n.getY(i),n.getZ(t)+n.getZ(i)).normalize();n.setXYZ(t,a.x,a.y,a.z),n.setXYZ(i,a.x,a.y,a.z)}}return s}var z=(...e)=>p([...e]);function B(e){let t=e.toNonIndexed();return t.computeVertexNormals(),t.setIndex([...Array(t.getAttribute(`position`).count).keys()]),t}function V(e,t,n,r=10,i=12){return R(r,i,(r,i)=>{let[a,o]=[e(M(0,i-.01)),e(j(1,i+.01))],s=new l(o[0]-a[0],o[1]-a[1],o[2]-a[2]).normalize(),c=new l(1,0,.001).addScaledVector(s,-s.x).normalize(),u=new l().crossVectors(c,s),[d,f]=[e(i),t(i)],[p,m]=[O(r*D)*f,k(r*D)*f];return{p:[d[0]+c.x*m+u.x*p,d[1]+c.y*m+u.y*p,d[2]+c.z*m+u.z*p],...n(r,i)}},!0)}function H(e,t,n,r,i,a=18,o=12){return R(a,o,(a,o)=>{let[s,c]=[a*D,o*Math.PI],[l,u,d]=[k(s)*O(c),-k(c),-O(s)*O(c)],f=1+n*(O(l*4.1+r)*k(d*3.7+r*1.3)+.6*O(u*5.3+l*3.1+r*2)),p=[e[0]+l*t[0]*f,e[1]+u*t[1]*f,e[2]+d*t[2]*f];return{p,...i(p[1])}},!0)}function U(e,t,n,r,i=0,a=0,o=0,s=1){return R(52,18,(c,l)=>{let u=c*D,d=1-l,f=u*n+1.6*O(l*5+r)+r,p=.5+.5*k(f)+.35*k(u*(n*2+1)+r*3+l*7),m=t*(i+(1-i)*N(d,1.15))*(1+.42*(p-.6)*F(0,.35,d)),h=e*(l+.05*(p-.5)*d*l*4-(i&&l===1?.07:0)),g=L((l-.62-.07*O(f*2))*9,40)*+!i;return{p:[a+k(u)*m,h,o-O(u)*m],r:d*s,g:M(L(f,14)*F(.02,.2,d)*.9,g)}},!0)}var W=(e,t,n,r,i)=>z(...Array.from({length:7},(a,o)=>{let s=o/6,c=n+(r-n)*s;return H([e[0]+.3*t*s*s+.35*c*O(o*2.4+i),e[1]+t*s,e[2]+.35*c*k(o*2.1+i)],[c*1.1,c*.9,c],.1,o*1.9+i,()=>({r:.1+.55*s}),12,8)}));function G(e,t,n){return R(44,12,(r,i)=>{let a=r*D,o=1+.12*O(a*3+1)+.06*O(a*5);return{p:[k(a)*e*i*o,n+.006*k(i*26),-O(a)*t*i*o],r:.05+.2*i,g:M(L(i*26,8)*.7,+(i>.97)),w:.02+i}},!0)}var K=(e,t,n,r=0)=>H(e,[t*(1+.3*I(n)),t*(.7+.3*I(n+1)),t*(.9+.3*I(n+2))],.12,n*3.3,e=>({r:r||P(.75-e*.9)}),14,9);function me(e,t,n,r,i,a=0){return B(R(6,3,(o,s)=>{let c=o*D,l=[1,1,.94,0][Math.round(s*3)]*n,u=[0,.4,.76,1][Math.round(s*3)];return{p:[e[0]+k(c)*l+r*u*t,e[1]+u*t,e[2]-O(c)*l+i*u*t],r:a||.8*(1-u)}}))}var he={tornado:()=>{let e=e=>[.13*O(e*3.4)*(1-e*.5),e,.06*O(e*4.6+1)],t=e=>.025+.38*N(e,1.9),n=(n,r,i)=>R(36,34,(a,o)=>{let s=a*D,[c,l,u]=e(o),d=t(o)*n*(1+.07*O(o*34+s*2+r));return{p:[c+k(s)*d,l,u-O(s)*d],r:i+.72*N(o,1.6),g:L(s+o*26+r,7)*.8,w:.02+o}},!0),r=H([0,.05,0],[.2,.07,.2],.2,4,e=>({r:.3+e*2}));return z(n(1,0,0),n(1.28,2,.35),r)},acacia:()=>{let e=(e,t,n,r,i)=>V(i=>[e*i*i,r+(t-r)*i,n*i*i],e=>i*(1-.6*e),(e,n)=>({r:.75-.6*(r+(t-r)*n),g:L(e*D*3,6)*.5})),t=(e,t,n,r,i)=>R(34,12,(a,o)=>{let[s,c]=[a*D,o*Math.PI],l=r*O(c)*(1+.1*O(s*7+i)+.05*O(s*13));return{p:[e+k(s)*l,t-k(c)*(c>Math.PI/2?.07:.045)+.016*O(s*9+o*11+i),n-O(s)*l],r:.08+(o<.4?.12:0),g:L(s*9+o*6,5)*L(o*15,2)*.7}},!0);return z(e(.05,.6,0,0,.05),e(.36,.8,.08,.3,.028),e(-.34,.86,-.06,.34,.028),e(.03,.94,-.16,.45,.024),t(.34,.82,.08,.3,0),t(-.32,.88,-.06,.32,2),t(.02,.96,-.14,.3,4))},kopje:()=>z(...[[0,.2,0,.27],[.32,.14,.08,.2],[-.31,.16,.02,.21],[.12,.17,.3,.17],[-.12,.15,-.28,.18],[-.12,.5,.02,.21],[.17,.47,.02,.16],[-.02,.8,0,.17]].map(([e,t,n,r],i)=>K([e,t,n],r,i+1))),volcan:()=>z(U(.66,.62,7,1,.17),W([0,.6,0],.5,.08,.2,1),H([0,.6,0],[.09,.03,.09],0,0,()=>({r:.02,g:1})),...[.5,3.6].map(e=>V(t=>{let n=.11+.36*t,r=e+.25*O(t*6);return[k(r)*n,.63*(1-t*.82)+.03,O(r)*n]},e=>.018*(1-.5*e),(e,t)=>({r:t*.5,g:1,w:.02+t}),6,16))),laguna:()=>z(G(.5,.36,.08),...Array.from({length:11},(e,t)=>{let n=t/11*D+I(t)*.3;return K([k(n)*.55,.07,-O(n)*.41],.05+.04*I(t+20),t+9,.25)}),...Array.from({length:12},(e,t)=>{let n=.4+t%2*2.6+I(t)*.8,[r,i,a]=[k(n)*.5,-O(n)*.37,.2+.2*I(t+5)];return V(e=>[r+(I(t+7)-.5)*.2*e*e,.06+a*e,i],e=>.009*(1-e*.8),(e,t)=>({r:.5-.4*t,g:.6}),4,5)})),iceberg:()=>{let e=R(9,6,(e,t)=>{let[n,r]=[Math.round(e*9)%9,Math.round(t*6)],i=(n+.4*I(n*7+r))/9*D,a=[.02,.3,.46,.5,.36,.2,0][r]*(.78+.44*I(n*3+r*11)),o=[0,.14,.34,.5,.72,.9,1][r]+(r&&r<6?.1*(I(n+r*17)-.5):0);return{p:[k(i)*a+(r===6?.08:0),o,-O(i)*a*.8],r:1-o}}),t=R(40,3,(e,t)=>{let n=e*D,r=.52+.2*t;return{p:[k(n)*r,.45+.01*O(n*6),-O(n)*r*.8],r:.2+.4*t,g:t<.1?.8:0,w:.02+t}},!0);return z(B(e),t)},montana:()=>z(U(1,.5,5,.6),U(.66,.36,5,2.2,0,.4,.06),U(.56,.34,4,4,0,-.4,.02)),aurora:()=>z(...[0,1,2].map(e=>R(90,8,(t,n)=>{let r=(t-.5)*1.7,i=.13*O(r*5+e*2)+.05*O(r*13+e),a=(.45+.3*A(O(r*9+e*1.7))+.16*O(r*31+e))*(1-1.1*N(A(t-.5)*2,4));return{p:[r,.12*e+.1*O(r*3+e)+n*a,i+(e-1)*.16],r:M(n*.95,N(A(t-.5)*2,3)*.9),g:M(L(r*44+e,3)*.7,+(n<.06)),z:.42+.4*n*n}}))),parhelio:()=>{let e=(e,t,n)=>R(72,5,(r,i)=>{let a=r*D,o=e+t*i;return{p:[k(a)*o,.5+O(a)*o,0],r:n+.25*A(O(a)),g:i<.1?.8:0,z:.02+.6*i}}),t=(e,t)=>H([e,.5,0],[t,t,t*.3],0,0,()=>({r:.05,g:.9})),n=R(40,2,(e,t)=>({p:[(e-.5)*1.5,.5+.012*(t-.5),0],r:A(e-.5)*1.7,g:.8})),r=R(40,3,(e,t)=>{let n=(e-.5)*1.5;return{p:[O(n)*.42,1.36-k(n)*(.44+.05*t),0],r:A(e-.5)*1.8,g:t<.1?.7:0,z:.02+.6*t}});return z(e(.38,.07,.05),t(0,.09),t(-.415,.055),t(.415,.055),n,r)},remolino:()=>z(...[1,1.25].map((e,t)=>R(48,26,(n,r)=>{let i=n*D,a=(.03+.5*r)*(t?1+.05*O(i*3):1);return{p:[k(i)*a,(.62-.6*pe(-r*4.2))*e-t*.13+.015*O(i*2+r*20),-O(i)*a],r:t*.4+.6*N(r,3),g:L(i*2-9*Math.log(.08+r),6)*.95,w:1.02-r}},!0))),"agujero-negro":()=>z(R(80,14,(e,t)=>{let n=e*D,r=.23+.32*t;return{p:[k(n)*r,.5+.12*k(n)*r,-O(n)*r],r:.02+.85*t*t,g:L(t*40+.8*O(n*2),4)*.8,w:1.02-t}}),R(72,5,(e,t)=>{let n=e*D,r=.2+.075*t;return{p:[k(n)*r,.5+O(n)*r,.02],r:.05+.6*t,g:+(t<.25),w:.02+e}}),H([0,.5,0],[.17,.17,.17],0,0,()=>({r:.01}),28,18)),arbol:()=>{let e=(e,t,n,r,i)=>V(i=>[e*i*i,r+(t-r)*i,n*i*i],e=>i*(1-.62*e),(e,n)=>({r:.5-.4*(r+(t-r)*n),g:L(e*D*3+n*4,5)*.7}),10,10),t=(e,t)=>V(n=>[k(e)*t*n,.14*N(1-n,2)-.12*n,O(e)*t*n],e=>.05*(1-e*.85),(e,t)=>({r:.35+.6*t,g:.3}),8,8),n=([e,t,n,r],i)=>H([e,t,n],[r*1.15,r*.8,r],.13,i*2.1,()=>({r:.1,g:0}),20,12);return z(e(.03,.72,0,0,.075),e(.3,.66,.1,.32,.035),e(-.3,.7,-.05,.36,.035),e(.05,.78,-.26,.4,.03),...[.3,1.5,2.7,3.9,5.1].map((e,n)=>t(e,.3+n%2*.08)),...[[0,.86,0,.2],[.3,.74,.1,.19],[-.31,.77,-.04,.2],[.06,.8,-.26,.18],[-.08,.76,.24,.18],[.16,.92,.02,.14]].map(n))},ola:()=>z(...[0,1].map(e=>R(44,26,(t,n)=>{let r=(t-.5)*1.5,i=N(k((t-.5)*Math.PI),.7)*(.9+.1*O(r*7)),a=n<.5?0:(n-.5)*2,o=a*4.1,s=n<.5?.7*N(n*2,1.7):.7+.24*O(o)*(1-.35*a)-.05*a,c=n<.5?-.5+.5*n*2:.24*(1-k(o))*(1-.35*a);return{p:[r,(s+e*.035)*i,(c-e*.05)*(.5+.5*i)],r:M(.75*(1-F(0,.5,n)),N(A(t-.5)*2,3)),g:M(L(r*26+n*5+2*O(r*5),7)*.6*F(.15,.6,n),+(n>.95))}})),...Array.from({length:9},(e,t)=>H([(I(t)-.5)*1.1,.45+.35*I(t+3),.42+.2*I(t+6)],[.02,.02,.02],0,0,()=>({r:.15,g:.7}),8,6))),chimeneas:()=>{let e=(e,t,n,r,i)=>[V(r=>[e+.03*O(r*8+i),n*r,t+.02*O(r*6+i*2)],e=>r*(1-.55*e)*(1+.2*O(e*23+i)+.1*O(e*41)),(e,t)=>({r:.7-.6*t*n*1.4,g:M(L(t*23+i+O(e*D*2),5)*.6,+(t>.96))}),12,20),W([e+.03*O(8+i),n,t],.42,r*.45,.12,i)];return z(...e(0,0,.58,.12,1),...e(.26,.08,.4,.09,3),...e(-.25,.05,.46,.095,5),K([.12,.03,.18],.09,3,.45),K([-.12,.03,.16],.08,5,.45))},corriente:()=>z(...[0,1,2,3].map(e=>R(64,4,(t,n)=>{let r=t*7+e*D/4,i=.12+.05*O(t*9+e),a=.09*O(Math.PI*P(t,.02,.98))*(n-.5)*2;return{p:[(t-.5)*1.6,.5+.14*O(t*5)+O(r)*i+a*k(r*.7),k(r)*i+a*O(r*.7)],r:N(A(t-.5)*2,2)*.9,g:A(n-.5)>.4?.9:0,w:.02+t*1.6}}))),nube:()=>z(...[[0,.42,0,.3],[.32,.36,.05,.24],[-.33,.35,.02,.25],[.58,.28,0,.16],[-.58,.27,.02,.17],[.13,.62,-.02,.22],[-.17,.58,.04,.2],[.05,.32,.24,.2],[-.02,.33,-.24,.21]].map(([e,t,n,r],i)=>H([e,t,n],[r,r*.86,r*.9],.09,i*1.7,e=>({r:P(.62-e*.9)}),20,14))),arcoiris:()=>z(...[-.022,.022].map(e=>R(64,14,(t,n)=>{let r=Math.PI*(.02+.96*t),i=.62+.2*n;return{p:[k(r)*i,O(r)*i*1.05,e],r:N(A(t-.5)*2,5)*.8,g:n<.04||n>.96?.55:0,z:.78-.76*n}})),...[-.72,.72].flatMap((e,t)=>[[0,.05,.15],[.14,.02,.11],[-.14,.02,.11]].map(([n,r,i],a)=>H([e+n,r,0],[i,i*.75,i*.8],.09,a+t*3,e=>({r:P(.5-e*2)}),14,10)))),rio:()=>{let e=e=>[(e-.5)*1.7,.55-.45*e,.24*O(e*9)*(.5+e*.7)];return z(...[0,1].map(t=>R(80,6,(n,r)=>{let[i,a,o]=e(n),s=(.05+.13*n)*(t?1.35:1)*(r-.5)*2;return{p:[i+s*.35*k(n*9),a-t*.05+.012*O(r*9+n*40),o+s],r:M(N(A(n-.5)*2,3),t*.45),g:M(+(A(r-.5)>.42),L(r*19+1.5*O(n*22),5)*.5),w:.02+n*2}})),...[.2,.42,.63,.8].map((t,n)=>{let[r,i,a]=e(t);return K([r,i+.01,a+(n%2?.13:-.13)],.045,n+2,.2)}))},cascada:()=>{let e=e=>R(30,28,(t,n)=>{let r=(t-.5)*(.42+.14*n)*(1-.12*e),i=j(1,n*5);return{p:[r,.95-.05*i*i-.82*M(0,n-.12),-.16+.2*i+.05*n+.012*O(r*60+n*4)+e*.05],r:.06+.3*n*n+e*.25,g:L(r*62+2*O(n*5),3)*.75,w:.02+n*1.4}}),t=[-1,1].flatMap(e=>[0,1,2,3].map(t=>K([e*(.32+.05*I(t)),.16+.24*t,-.08],.15,t+4+e,.35)));return z(e(0),e(1),...t,...[0,1,2,3,4].map(e=>H([(e-2)*.14,.09,.12],[.12,.08,.1],.2,e,e=>({r:.35+e*2.4}),12,8)),G(.42,.26,.03))},estalactitas:()=>{let e=(e,t,n,r,i,a)=>V(r=>[e+.01*O(r*9+a),i?.94-n*r:.05+n*r,t],e=>r*N(1-e,.8)*(1+.13*O(e*24+a))+.002,(e,t)=>({r:.72*(1-t),g:M(L(t*24+a,5)*.55,L(e*D*3,7)*.4)}),12,20);return z(R(40,4,(e,t)=>{let n=e*D,r=.55*t*(1+.12*O(n*5));return{p:[k(n)*r,.95+.03*k(n*4+t*5),-O(n)*r*.6],r:.45+.5*t}},!0),...[[0,0,.62,.1],[.24,.07,.42,.075],[-.23,.05,.5,.08],[.4,-.05,.27,.055],[-.41,-.03,.31,.06],[.1,-.17,.35,.06],[-.1,.18,.28,.055]].map(([t,n,r,i],a)=>e(t,n,r,i,!0,a)),...[[.02,0,.24,.1],[.25,.06,.32,.09],[-.22,.05,.27,.085]].map(([t,n,r,i],a)=>e(t,n,r,i,!1,a+9)))},cristales:()=>z(...[[0,0,.98,.12,.03,0],[.17,.05,.72,.09,.3,.06],[-.18,.04,.78,.095,-.28,.05],[.05,-.16,.6,.08,.1,-.36],[-.05,.18,.5,.075,-.08,.42],[.3,-.03,.42,.06,.6,-.05],[-.31,-.02,.45,.065,-.6,-.08]].map(([e,t,n,r,i,a])=>me([e,0,t],n,r,i,a)),K([0,0,0],.24,2,.5))},ge=new Map;function _e(e){let t=ge.get(e);return t||ge.set(e,t=he[e]()),t}function ve(e){return p(e.map((e,t)=>{let n=_e(e).clone();return n.setAttribute(`aI`,new u(new Float32Array(n.getAttribute(`position`).count).fill(t),1)),n}))}var ye=8,be={guardia:1,descanso:.45},q=`
uniform vec3 uE[${ye}];
uniform float uL, uGrueso;
vec3 nodo(int i) { return uE[clamp(i, 0, 7)]; }
vec3 lomo(float u) {
  float s = clamp(u, 0., 1.) * 7.; int i = int(min(floor(s), 6.)); float f = s - float(i);
  vec3 a = nodo(i - 1), b = nodo(i), c = nodo(i + 1), d = nodo(i + 2);
  return .5 * (2. * b + (c - a) * f + (2. * a - 5. * b + 4. * c - d) * f * f + (3. * b - a - 3. * c + d) * f * f * f);
}
void marco(float u, out vec3 x, out vec3 y) {
  vec3 t = normalize(lomo(u + .03) - lomo(u - .03) + 1e-6);
  vec3 r = abs(t.y) > .85 ? vec3(0., 0., 1.) : vec3(0., 1., 0.);
  x = normalize(cross(t, r)); y = cross(x, t);
}
float h1(float n) { return fract(sin(n * 127.1) * 43758.5453); }
// Its length as the camera has it (a catalogue shows it small).
float largo() { return uL * length(modelViewMatrix[0].xyz); }
// A ribbon's edge: across the line from p to q as the camera sees it.
vec2 canto(vec4 p, vec4 q) { vec2 t = normalize(q.xy / -q.z - p.xy / -p.z + 1e-7); return vec2(-t.y, t.x); }
`,J={pv:`#include <common>
#include <logdepthbuf_pars_vertex>
varying float vD;`,v:`#include <logdepthbuf_vertex>
vD = gl_Position.w / largo();`,pf:`#include <common>
#include <logdepthbuf_pars_fragment>
varying float vD;
uniform float uNiebla;
#define FUERZA (uK * smoothstep(.03, .15, vD) * exp(-uNiebla * uNiebla * vD * vD))`,f:`#include <logdepthbuf_fragment>`},Y=(e,t,n,r={})=>new g({...s,side:2,uniforms:e,vertexShader:t,fragmentShader:n,...r});function X(e,t){let n=[],r=[];for(let i=0;i<e;i++)for(let e=0;e<=t;e++){if(n.push(e/t,-1,i,e/t,1,i),e===t)continue;let a=2*(i*(t+1)+e);r.push(a,a+1,a+2,a+1,a+3,a+2)}let i=new m;return i.setAttribute(`position`,new u(n,3)),i.setIndex(r),i}var xe=e=>Y(e,`
    ${J.pv}
    ${q}
    varying float vS, vL;
    void main() {
      float s = position.x;
      vec4 p = modelViewMatrix * vec4(lomo(s), 1.), q = modelViewMatrix * vec4(lomo(s + .02), 1.), o = modelViewMatrix * vec4(lomo(s - .02), 1.);
      p.xy += canto(o, q) * position.y * largo() * uGrueso * 2.6 * (.35 + .65 * sin(3.1416 * clamp(s * .9 + .08, 0., 1.)));
      // Behind it, so that it never washes its body.
      p.xyz *= 1. + largo() * uGrueso * 1.4 / max(length(p.xyz), 1e-3);
      vS = s; vL = position.y;
      gl_Position = projectionMatrix * p;
      ${J.v}
    }`,`
    ${J.pf}
    ${o}
    uniform float uT, uK;
    uniform vec3 uBorde, uDentro;
    varying float vS, vL;
    void main() {
      ${J.f}
      float n = rr(vec3(vS * 14. + uT * .35, vL * 3., uT * .3));
      float a = pow(1. - vL * vL, 2.) * smoothstep(0., .1, vS) * smoothstep(1., .82, vS) * (.45 + .75 * n) * FUERZA;
      gl_FragColor = vec4((uDentro * .62 + uBorde * .22 * pow(1. - abs(vL), 3.)) * a, a * .30);
      #include <colorspace_fragment>
    }`),Se=e=>Y(e,`
    ${J.pv}
    ${q}
    uniform float uT;
    varying float vS, vL, vF;
    vec3 donde(float s, float i) {
      float u0 = h1(i + 3.) * .62, u = u0 + s * (.25 + .3 * h1(i + 5.));
      float g = h1(i + 7.) < .5 ? -1. : 1., a = h1(i) * 6.2832 + g * s * (2.5 + 3.5 * h1(i + 11.)) + .3 * sin(uT * .5 + i + s * 5.);
      float r = uGrueso * (.75 + 1.3 * sin(3.1416 * min(1., s * 1.1)) * (.5 + .8 * h1(i + 13.)) + 1.1 * s * s * h1(i + 17.));
      vec3 x, y; marco(u, x, y);
      return lomo(u) + (x * cos(a) + y * sin(a)) * r * uL;
    }
    void main() {
      float s = position.x, i = position.z;
      vec4 p = modelViewMatrix * vec4(donde(s, i), 1.), q = modelViewMatrix * vec4(donde(s + .012, i), 1.);
      p.xy += canto(p, q) * position.y * largo() * (.0012 + .0042 * h1(i + 19.)) * sin(3.1416 * s) * (1. + .6 * sin(s * 9. + i + uT));
      vS = s; vL = position.y; vF = h1(i + 23.);
      gl_Position = projectionMatrix * p;
      ${J.v}
    }`,`
    ${J.pf}
    uniform float uT, uK;
    uniform vec3 uBorde, uDentro;
    varying float vS, vL, vF;
    void main() {
      ${J.f}
      float nervio = smoothstep(.45, .0, abs(abs(vL) - .72)), velo = 1. - vL * vL, corre = .5 + .5 * sin(vS * 9. - uT * (1.2 + vF) + vF * 30.);
      float a = FUERZA * smoothstep(0., .14, vS) * smoothstep(1., .55, vS) * (.3 + .6 * corre);
      gl_FragColor = vec4((uBorde * nervio * .8 + uDentro * velo * .7) * a, a * (.2 + .35 * nervio));
      #include <colorspace_fragment>
    }`),Ce=e=>Y(e,`
    ${J.pv}
    ${q}
    uniform float uT;
    varying float vS, vL, vA;
    vec3 quiebra(float s, float k) { float j = floor(s * 14.), f = fract(s * 14.);
      vec3 a = vec3(h1(k + j), h1(k + j + 40.), h1(k + j + 80.)), b = vec3(h1(k + j + 1.), h1(k + j + 41.), h1(k + j + 81.)); return mix(a, b, f) - .5; }
    vec3 donde(float s, float k, float hijo) {
      float u = .1 + .8 * h1(k + 2.), a = 6.2832 * h1(k + 4.), l = uGrueso * (1.8 + 2.6 * h1(k + 6.));
      vec3 x, y; marco(u, x, y);
      vec3 d = x * cos(a) + y * sin(a), t = normalize(lomo(u + .05) - lomo(u - .05)), o = lomo(u) + d * uGrueso * .5 * uL;
      vec3 e = d * l + t * uGrueso * 2.6 * (h1(k + 8.) - .5);
      float r = hijo > .5 ? .45 + s * .4 : s;
      vec3 p = o + (e * r + quiebra(r, k) * uGrueso * 1.1 * sin(3.1416 * min(r + .06, 1.))) * uL;
      if (hijo > .5) p += (x * sin(a + 1.) + t) * s * uGrueso * .9 * uL + quiebra(s, k + 200.) * uGrueso * .5 * uL * s;
      return p;
    }
    void main() {
      float s = position.x, b = floor(position.z / 2.), hijo = mod(position.z, 2.);
      float ritmo = uT * (.55 + .5 * h1(b + 60.)) + h1(b) * 9., vez = floor(ritmo), k = b * 17.3 + mod(vez, 97.) * 3.7, vive = fract(ritmo);
      vec4 p = modelViewMatrix * vec4(donde(s, k, hijo), 1.), q = modelViewMatrix * vec4(donde(s + .02, k, hijo), 1.);
      p.xy += canto(p, q) * position.y * largo() * .013 * (1.05 - s) * (hijo > .5 ? .55 : 1.);
      // Two flickers and out.
      vA = smoothstep(0., .02, vive) * smoothstep(.34, .05, vive) * (.55 + .45 * step(.5, fract(vive * 22.)));
      vS = s; vL = position.y;
      gl_Position = vA < .01 ? vec4(2., 2., 2., 1.) : projectionMatrix * p;
      ${J.v}
    }`,`
    ${J.pf}
    uniform float uK;
    uniform vec3 uBorde, uDentro;
    varying float vS, vL, vA;
    void main() {
      ${J.f}
      float nucleo = smoothstep(.22, .06, abs(vL)), brillo = pow(1. - abs(vL), 2.);
      float a = vA * FUERZA * smoothstep(1., .8, vS);
      gl_FragColor = vec4((vec3(1.) * nucleo * 1.2 + uBorde * brillo * .8 + uDentro * brillo * .6) * a, a * max(nucleo, brillo * .5));
      #include <colorspace_fragment>
    }`),we=(e,t)=>Y({...e,uN:{value:t}},`
    ${J.pv}
    ${q}
    uniform float uT, uN;
    varying float vL, vA, vS;
    void main() {
      float u = fract(uT * .055 + position.z / uN), a = position.x * 6.2832, w = position.y;
      vec3 x, y; marco(u, x, y);
      float r = uGrueso * (1.15 + 1.5 * u + .1 * sin(a * 5. + uT * 1.3 + position.z * 2.));
      vec3 t = normalize(lomo(u + .03) - lomo(u - .03));
      vec3 p = lomo(u) + ((x * cos(a) + y * sin(a)) * r + t * w * uGrueso * .3) * uL;
      vL = w; vS = a; vA = smoothstep(0., .15, u) * smoothstep(1., .55, u);
      gl_Position = projectionMatrix * modelViewMatrix * vec4(p, 1.);
      ${J.v}
    }`,`
    ${J.pf}
    uniform float uT, uK;
    uniform vec3 uBorde, uDentro;
    varying float vL, vA, vS;
    void main() {
      ${J.f}
      float filo = smoothstep(.16, .0, abs(vL + .55)), cola = smoothstep(1., -.55, vL) * step(-.6, vL);
      float a = vA * FUERZA * (.65 + .35 * sin(vS * 3. + uT));
      gl_FragColor = vec4((uBorde * filo * .95 + uDentro * cola * .5) * a, a * (filo * .5 + cola * .16));
      #include <colorspace_fragment>
    }`),Te=e=>Y(e,`
    ${J.pv}
    ${q}
    uniform float uT;
    varying float vA;
    void main() {
      float k = fract(position.y + uT * (.02 + .04 * position.z)), a = position.x * 6.2832 + uT * .1 + k * 2.;
      vec3 x, y; marco(position.z, x, y);
      vec3 p = lomo(position.z) + (x * cos(a) + y * sin(a)) * uGrueso * (.7 + 3.2 * k) * uL;
      vec4 q = modelViewMatrix * vec4(p, 1.);
      vA = sin(3.1416 * k) * (.4 + .6 * sin(uT * 4. + position.x * 90.));
      gl_Position = projectionMatrix * q;
      gl_PointSize = clamp(largo() * (.002 + .003 * position.x) * projectionMatrix[1][1] * 500. / -q.z, 1., 6.);
      ${J.v}
    }`,`
    ${J.pf}
    uniform float uK;
    uniform vec3 uBorde;
    varying float vA;
    void main() {
      ${J.f}
      float a = smoothstep(.5, .1, length(gl_PointCoord - .5)) * max(vA, 0.) * FUERZA;
      gl_FragColor = vec4(uBorde * a, a * .5);
      #include <colorspace_fragment>
    }`),Ee=(e,t,n)=>Y(e,`
    ${J.pv}
    attribute vec4 aC;
    attribute float aI;
    uniform mat4 uM[${t}];
    uniform float uT, uL;
    float largo() { return uL * length(modelViewMatrix[0].xyz); }
    varying vec3 vN, vV, vP;
    varying vec4 vC;
    void main() {
      mat4 m = uM[int(aI + .5)];
      vC = aC; vP = position + aI * 3.7;
      float s = smoothstep(.4, 1., aC.x);
      vec3 p = position + s * vec3(sin(uT * .7 + position.y * 5. + aI), .4 * sin(uT * .5 + position.z * 4.), cos(uT * .6 + position.y * 4. + aI)) * .035;
      vec4 q = modelViewMatrix * m * vec4(p, 1.);
      vN = normalMatrix * mat3(m) * normal; vV = -q.xyz;
      gl_Position = projectionMatrix * q;
      ${J.v}
    }`,`
    ${J.pf}
    ${o}
    uniform float uT, uK;
    uniform vec3 uBorde, uDentro;
    varying vec3 vN, vV, vP;
    varying vec4 vC;
    void main() {
      ${J.f}
      float c = abs(dot(normalize(vN), normalize(vV)));
      float n = rr(vP * 6. + vec3(0., -uT * .3, 0.));
      float queda = (1. - smoothstep(.42, .92, vC.x + (n - .5) * .3)) * smoothstep(.03, .15, vD) * exp(-uNiebla * uNiebla * vD * vD);
      #ifdef FONDO
      if (queda < .25) discard;
      gl_FragColor = vec4(0.);
      #else
      float px = length(fwidth(vP));
      float r1 = rr(vP * vec3(7., 5., 6.) + vec3(0., -uT * .2, 0.)) - .5, d1 = abs(r1) * px / max(fwidth(r1), 1e-4);
      float hebra = smoothstep(.007 + px, .001, d1) * smoothstep(.35, .75, n + .15);
      float filo = 1. - smoothstep(.05, .32 + fwidth(c) * 1.5, c), halo = pow(1. - c, 2.);
      float corre = step(.01, vC.w) * smoothstep(.55, 1., sin(vC.w * 34. - uT * 3.2 + n * 5.));
      float linea = max(max(filo, smoothstep(.35, .75, vC.y) * .75), max(hebra * .25, corre * .45));
      // The rainbow's: red outside … violet inside.
      vec3 iris = clamp(abs(mod(vC.z * 6. + vec3(0., 4., 2.), 6.) - 3.) - 1., 0., 1.);
      float ir = step(.01, vC.z);
      vec3 borde = mix(uBorde, mix(iris, vec3(1.), .25), ir), dentro = mix(uDentro, iris, ir);
      float a = queda * uK;
      vec3 col = dentro * (.10 + .16 * n + .6 * halo + .42 * ir) + borde * linea * .9;
      gl_FragColor = vec4(col * a, a * min(1., .34 + .5 * linea + .2 * ir));
      #endif
      #include <colorspace_fragment>
    }`,n?{defines:{FONDO:1},depthWrite:!0,colorWrite:!1}:{}),Z=class{o;root=new h;comunes;e=Array.from({length:ye},()=>new l);m;fuerza;energia;capas={aura:{value:1},emite:{value:1},fantasmas:{value:1}};fondo;constructor(e){this.o=e;let{poder:t}=e;this.root.name=`poder`,this.root.visible=!1,this.energia=e.energia??1,this.m=t.fantasmas.map(()=>new d);let n=this.comunes={uT:{value:0},uK:this.capas.aura,uL:{value:e.largo},uGrueso:{value:t.grueso},uNiebla:{value:0},uE:{value:this.e},uM:{value:this.m},uBorde:{value:new f(t.luz.borde)},uDentro:{value:new f(t.luz.dentro)}},r={...n,uK:this.capas.emite},i={...n,uK:this.capas.fantasmas},a=(t,n,r,i)=>{let a=t===`chispas`?new ee(n,r):new c(n,r);a.name=`poder-${t}`,a.renderOrder=i+(e.orden??0),a.frustumCulled=!1,this.root.add(a),t===`fantasmas-fondo`&&(this.fondo=a)},o=t.fantasmas.length;a(`halo`,X(1,40),xe(n),1);let s=ve(t.fantasmas);a(`fantasmas-fondo`,s,Ee(i,o,!0),2),a(`fantasmas`,s,Ee(i,o,!1),3),a(`hebras`,X(e.ligero?10:26,40),Se(n),4),t.ondas&&a(`ondas`,X(t.ondas,48),we(r,t.ondas),4),t.rayos&&a(`rayos`,X(t.rayos*2,42),Ce(r),5);let l=[];for(let t=0;t<(e.ligero?40:140);t++)l.push(t*.6180339%1,t*.7548777%1,t*.5698403%1);a(`chispas`,new m().setAttribute(`position`,new u(l,3)),Te(n),4)}acompana(e,t,n,r=0){this.comunes.uNiebla.value=r*this.o.largo;let i=be[n?`descanso`:`guardia`];this.fuerza=this.fuerza===void 0?i:this.fuerza+(i-this.fuerza)*Math.min(1,t*.6),this.update(e,this.fuerza)}update(e,t=1){let{o:n,e:r}=this,o=se(this.energia);if(this.root.visible=t*o.aura>.004&&n.espina(r),this.root.visible){this.root.position.copy(r[4]);for(let e of r)e.sub(this.root.position);this.comunes.uT.value=e;for(let e of[`aura`,`emite`,`fantasmas`])this.capas[e].value=t*o[e];this.fondo.visible=t*o.fantasmas>.3,this.m.forEach((t,o)=>{if(n.depie){let s=i(a[o],o,e,n.largo),c=r[7];t.makeRotationY(s.rumbo*.4).scale(De.setScalar(s.talla)).setPosition(c.x+s.x*1.25,c.y+s.y,c.z+s.z)}else{let i=de(ue[o],o,e,r,n.largo,n.cabe);t.makeRotationY(i.giro).scale(De.setScalar(i.talla)).setPosition(i.x,i.y,i.z)}})}}dispose(){this.root.traverse(e=>{let t=e;t.geometry&&(t.geometry.dispose(),t.material.dispose())}),this.root.removeFromParent()}},De=new l;function Oe(e,t,n=0){let r,i=t.map(()=>new l),a=new d;return o=>{if(!r){let n=t.map(t=>e.getObjectByName(t));if(n.some(e=>!e))return!1;r=n}if(r.forEach((e,t)=>e.getWorldPosition(i[t])),e.parent)for(let t of i)t.applyMatrix4(a.copy(e.parent.matrixWorld).invert());return ke(n?[...i,i[i.length-1].clone().lerp(i[i.length-2],-n)]:i,o),!0}}function ke(e,t){t.forEach((n,r)=>{let i=r/(t.length-1)*(e.length-1),a=Math.min(Math.floor(i),e.length-2);n.lerpVectors(e[a],e[a+1],i-a)})}var Q=[`craneo`,`cuello`,`columna-0`,`columna-1`,`cola-0`],Ae={"dragon-sabana":[`cabeza`,`cuello2`,`pecho`,`vientre`,`cadera`,`cola5`,`cola10`,`cola15`,`cola20`],"dragon-hielo":[...Q,`cola-2`,`cola-4`,`cola-6`,`cola-7`],dragon:[...Q,`cola-2`,`cola-4`,`cola-6`,`cola-7`],quetzalcoatlus:Q,ichthyotitan:[...Q,`cola-2`,`aleta-caudal`],"dragon-oasis":[`cabeza`,`cuello`,`vientre`,`cola4`,`cola8`,`cola12`,`cola16`,`cola19`,`cola22`]},je=.45,Me=t=>t===`dragon-oasis`?r.value:e,$={cabe:.5,fuerza:.85};function Ne(e,t,n){let r=Me(e);return new Z({poder:x[n&&ae[n]||e],largo:r,...n?{cabe:$.cabe,ligero:!0}:{energia:w(r),...e===`dragon-oasis`?{cabe:je}:{}},espina:Oe(t,Ae[e],e===`quetzalcoatlus`?5:0)})}function Pe(e,t){let n=ae[e];if(!n)return;let r=Fe(t,8);return new Z({poder:x[n],largo:r[0].z-r[7].z,cabe:$.cabe,ligero:!0,espina:e=>(e.forEach((e,t)=>e.copy(r[Math.min(t,r.length-1)])),!0)})}function Fe(e,t){e.computeBoundingBox();let{min:n,max:r}=e.boundingBox,i=e.getAttribute(`position`),a=(r.z-n.z)/(t-1),o=(r.x-n.x)*.12,s=Array.from({length:t},(e,t)=>new l(0,0,r.z-a*t)),c=(e,t,n=o)=>{let r=s[e],[c,l,u]=[0,0,0];for(let e=0;e<i.count;e++)Math.abs(i.getZ(e)-r.z)<=a/2&&Math.abs(i.getX(e)-t.x)<=o&&Math.abs(i.getY(e)-t.y)<=n&&(c+=i.getX(e),l+=i.getY(e),u++);r.x=u?c/u:t.x,r.y=u?l/u:t.y},u=t>>1;c(u,new l,1/0);let d=(e,t)=>{let n=s[e+t];c(e,Math.abs(e-u)>1?n.clone().multiplyScalar(2).sub(s[e+2*t]):n)};for(let e=u-1;e>=0;e--)d(e,1);for(let e=u+1;e<t;e++)d(e,-1);return s}var Ie=e=>new Z({poder:x.kraken,largo:2.8*n.manto.largo,energia:w(n.total),orden:-8,espina:t=>e.espina(t)}),Le=t=>new Z({poder:x.anaconda,largo:e,energia:w(e),cabe:.7,espina:e=>t.espina(e)});export{Pe as a,le as c,w as d,oe as f,Ie as i,S as l,Le as n,Z as o,Ne as r,ke as s,$ as t,ce as u};