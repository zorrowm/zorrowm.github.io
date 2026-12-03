import{G as e,I as t,P as n,R as r,W as i,_ as a,c as o,d as s,f as c,g as l,h as u,l as d,r as f,u as p,w as m}from"./runtime-core.esm-bundler-ClRpsh6w.js";import{b as h,ct as g,j as _,pt as v,vt as y}from"./reactivity.esm-bundler-DKPwK1Lr.js";import{d as b,t as x}from"./QBtn-Bel_dOFp.js";import{a as S,o as C}from"./index-BkQpTtod.js";import{t as w}from"./copy-to-clipboard-Ck4q4fKy.js";import{r as T,t as E}from"./presets-8m_VLIzv.js";var D=y(v(((e,t)=>{function n(e){return e instanceof Map?e.clear=e.delete=e.set=function(){throw Error(`map is read-only`)}:e instanceof Set&&(e.add=e.clear=e.delete=function(){throw Error(`set is read-only`)}),Object.freeze(e),Object.getOwnPropertyNames(e).forEach(t=>{let r=e[t],i=typeof r;i!==`object`&&i!==`function`||Object.isFrozen(r)||n(r)}),e}var r=class{constructor(e){e.data===void 0&&(e.data={}),this.data=e.data,this.isMatchIgnored=!1}ignoreMatch(){this.isMatchIgnored=!0}};function i(e){return e.replace(/&/g,`&amp;`).replace(/</g,`&lt;`).replace(/>/g,`&gt;`).replace(/"/g,`&quot;`).replace(/'/g,`&#x27;`)}function a(e,...t){let n=Object.create(null);for(let t in e)n[t]=e[t];return t.forEach(function(e){for(let t in e)n[t]=e[t]}),n}var o=`</span>`,s=e=>!!e.scope,c=(e,{prefix:t})=>{if(e.startsWith(`language:`))return e.replace(`language:`,`language-`);if(e.includes(`.`)){let n=e.split(`.`);return[`${t}${n.shift()}`,...n.map((e,t)=>`${e}${`_`.repeat(t+1)}`)].join(` `)}return`${t}${e}`},l=class{constructor(e,t){this.buffer=``,this.classPrefix=t.classPrefix,e.walk(this)}addText(e){this.buffer+=i(e)}openNode(e){if(!s(e))return;let t=c(e.scope,{prefix:this.classPrefix});this.span(t)}closeNode(e){s(e)&&(this.buffer+=o)}value(){return this.buffer}span(e){this.buffer+=`<span class="${e}">`}},u=(e={})=>{let t={children:[]};return Object.assign(t,e),t},d=class e{constructor(){this.rootNode=u(),this.stack=[this.rootNode]}get top(){return this.stack[this.stack.length-1]}get root(){return this.rootNode}add(e){this.top.children.push(e)}openNode(e){let t=u({scope:e});this.add(t),this.stack.push(t)}closeNode(){if(this.stack.length>1)return this.stack.pop()}closeAllNodes(){for(;this.closeNode(););}toJSON(){return JSON.stringify(this.rootNode,null,4)}walk(e){return this.constructor._walk(e,this.rootNode)}static _walk(e,t){return typeof t==`string`?e.addText(t):t.children&&(e.openNode(t),t.children.forEach(t=>this._walk(e,t)),e.closeNode(t)),e}static _collapse(t){typeof t!=`string`&&t.children&&(t.children.every(e=>typeof e==`string`)?t.children=[t.children.join(``)]:t.children.forEach(t=>{e._collapse(t)}))}},f=class extends d{constructor(e){super(),this.options=e}addText(e){e!==``&&this.add(e)}startScope(e){this.openNode(e)}endScope(){this.closeNode()}__addSublanguage(e,t){let n=e.root;t&&(n.scope=`language:${t}`),this.add(n)}toHTML(){return new l(this,this.options).value()}finalize(){return this.closeAllNodes(),!0}};function p(e){return e?typeof e==`string`?e:e.source:null}function m(e){return _(`(?=`,e,`)`)}function h(e){return _(`(?:`,e,`)*`)}function g(e){return _(`(?:`,e,`)?`)}function _(...e){return e.map(e=>p(e)).join(``)}function v(e){let t=e[e.length-1];return typeof t==`object`&&t.constructor===Object?(e.splice(e.length-1,1),t):{}}function y(...e){return`(`+(v(e).capture?``:`?:`)+e.map(e=>p(e)).join(`|`)+`)`}function b(e){return RegExp(e.toString()+`|`).exec(``).length-1}function x(e,t){let n=e&&e.exec(t);return n&&n.index===0}var S=new RegExp(y(/\[(?:[^\\\]]|\\.)*\]/,/\(\?<(?![=!])[^>]+>/,/\(\?'[^']+'/,/\(\??/,/\\([1-9][0-9]*)/,/\\./));function C(e,{joinWith:t}){let n=0;return e.map(e=>{n+=1;let t=n,r=p(e),i=``;for(;r.length>0;){let e=S.exec(r);if(!e){i+=r;break}i+=r.substring(0,e.index),r=r.substring(e.index+e[0].length),e[0][0]===`\\`&&e[1]?i+=`\\`+String(Number(e[1])+t):(i+=e[0],(e[0]===`(`||/^\(\?[<']/.test(e[0]))&&n++)}return i}).map(e=>`(${e})`).join(t)}var w=/\b\B/,T=`[a-zA-Z]\\w*`,E=`[a-zA-Z_]\\w*`,D=`\\b\\d+(\\.\\d+)?`,O=`(-?)(\\b0[xX][a-fA-F0-9]+|(\\b\\d+(\\.\\d*)?|\\.\\d+)([eE][-+]?\\d+)?)`,k=`\\b(0b[01]+)`,A=`!|!=|!==|%|%=|&|&&|&=|\\*|\\*=|\\+|\\+=|,|-|-=|/=|/|:|;|<<|<<=|<=|<|===|==|=|>>>=|>>=|>=|>>>|>>|>|\\?|\\[|\\{|\\(|\\^|\\^=|\\||\\|=|\\|\\||~`,j=(e={})=>{let t=/^#![ ]*\//;return e.binary&&(e.begin=_(t,/.*\b/,e.binary,/\b.*/)),a({scope:`meta`,begin:t,end:/$/,relevance:0,"on:begin":(e,t)=>{e.index!==0&&t.ignoreMatch()}},e)},M={begin:`\\\\[\\s\\S]`,relevance:0},N={scope:`string`,begin:`'`,end:`'`,illegal:`\\n`,contains:[M]},P={scope:`string`,begin:`"`,end:`"`,illegal:`\\n`,contains:[M]},F={begin:/\b(a|an|the|are|I'm|isn't|don't|doesn't|won't|but|just|should|pretty|simply|enough|gonna|going|wtf|so|such|will|you|your|they|like|more)\b/},I=function(e,t,n={}){let r=a({scope:`comment`,begin:e,end:t,contains:[]},n);r.contains.push({scope:`doctag`,begin:`[ ]*(?=(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):)`,end:/(TODO|FIXME|NOTE|BUG|OPTIMIZE|HACK|XXX):/,excludeBegin:!0,relevance:0});let i=y(`I`,`a`,`is`,`so`,`us`,`to`,`at`,`if`,`in`,`it`,`on`,/[A-Za-z]+['](d|ve|re|ll|t|s|n)/,/[A-Za-z]+[-][a-z]+/,/[A-Za-z][a-z]{2,}/);return r.contains.push({begin:_(/[ ]+/,`(`,i,/[.]?[:]?([.][ ]|[ ])/,`){3}`)}),r},L=I(`//`,`$`),R=I(`/\\*`,`\\*/`),z=I(`#`,`$`),B=Object.freeze({__proto__:null,APOS_STRING_MODE:N,BACKSLASH_ESCAPE:M,BINARY_NUMBER_MODE:{scope:`number`,begin:k,relevance:0},BINARY_NUMBER_RE:k,COMMENT:I,C_BLOCK_COMMENT_MODE:R,C_LINE_COMMENT_MODE:L,C_NUMBER_MODE:{scope:`number`,begin:O,relevance:0},C_NUMBER_RE:O,END_SAME_AS_BEGIN:function(e){return Object.assign(e,{"on:begin":(e,t)=>{t.data._beginMatch=e[1]},"on:end":(e,t)=>{t.data._beginMatch!==e[1]&&t.ignoreMatch()}})},HASH_COMMENT_MODE:z,IDENT_RE:T,MATCH_NOTHING_RE:w,METHOD_GUARD:{begin:`\\.\\s*[a-zA-Z_]\\w*`,relevance:0},NUMBER_MODE:{scope:`number`,begin:D,relevance:0},NUMBER_RE:D,PHRASAL_WORDS_MODE:F,QUOTE_STRING_MODE:P,REGEXP_MODE:{scope:`regexp`,begin:/\/(?=[^/\n]*\/)/,end:/\/[gimuy]*/,contains:[M,{begin:/\[/,end:/\]/,relevance:0,contains:[M]}]},RE_STARTERS_RE:A,SHEBANG:j,TITLE_MODE:{scope:`title`,begin:T,relevance:0},UNDERSCORE_IDENT_RE:E,UNDERSCORE_TITLE_MODE:{scope:`title`,begin:E,relevance:0}});function V(e,t){e.input[e.index-1]===`.`&&t.ignoreMatch()}function H(e,t){e.className!==void 0&&(e.scope=e.className,delete e.className)}function ee(e,t){t&&e.beginKeywords&&(e.begin=`\\b(`+e.beginKeywords.split(` `).join(`|`)+`)(?!\\.)(?=\\b|\\s)`,e.__beforeBegin=V,e.keywords=e.keywords||e.beginKeywords,delete e.beginKeywords,e.relevance===void 0&&(e.relevance=0))}function te(e,t){Array.isArray(e.illegal)&&(e.illegal=y(...e.illegal))}function ne(e,t){if(e.match){if(e.begin||e.end)throw Error(`begin & end are not supported with match`);e.begin=e.match,delete e.match}}function re(e,t){e.relevance===void 0&&(e.relevance=1)}var U=(e,t)=>{if(!e.beforeMatch)return;if(e.starts)throw Error(`beforeMatch cannot be used with starts`);let n=Object.assign({},e);Object.keys(e).forEach(t=>{delete e[t]}),e.keywords=n.keywords,e.begin=_(n.beforeMatch,m(n.begin)),e.starts={relevance:0,contains:[Object.assign(n,{endsParent:!0})]},e.relevance=0,delete n.beforeMatch},ie=[`of`,`and`,`for`,`in`,`not`,`or`,`if`,`then`,`parent`,`list`,`value`],ae=`keyword`;function W(e,t,n=ae){let r=Object.create(null);return typeof e==`string`?i(n,e.split(` `)):Array.isArray(e)?i(n,e):Object.keys(e).forEach(function(n){Object.assign(r,W(e[n],t,n))}),r;function i(e,n){t&&(n=n.map(e=>e.toLowerCase())),n.forEach(function(t){let n=t.split(`|`);r[n[0]]=[e,oe(n[0],n[1])]})}}function oe(e,t){return t?Number(t):+!se(e)}function se(e){return ie.includes(e.toLowerCase())}var G={},K=e=>{console.error(e)},q=(e,...t)=>{console.log(`WARN: ${e}`,...t)},J=(e,t)=>{G[`${e}/${t}`]||(console.log(`Deprecated as of ${e}. ${t}`),G[`${e}/${t}`]=!0)},Y=Error();function X(e,t,{key:n}){let r=0,i=e[n],a={},o={};for(let e=1;e<=t.length;e++)o[e+r]=i[e],a[e+r]=!0,r+=b(t[e-1]);e[n]=o,e[n]._emit=a,e[n]._multi=!0}function ce(e){if(Array.isArray(e.begin)){if(e.skip||e.excludeBegin||e.returnBegin)throw K(`skip, excludeBegin, returnBegin not compatible with beginScope: {}`),Y;if(typeof e.beginScope!=`object`||e.beginScope===null)throw K(`beginScope must be object`),Y;X(e,e.begin,{key:`beginScope`}),e.begin=C(e.begin,{joinWith:``})}}function le(e){if(Array.isArray(e.end)){if(e.skip||e.excludeEnd||e.returnEnd)throw K(`skip, excludeEnd, returnEnd not compatible with endScope: {}`),Y;if(typeof e.endScope!=`object`||e.endScope===null)throw K(`endScope must be object`),Y;X(e,e.end,{key:`endScope`}),e.end=C(e.end,{joinWith:``})}}function ue(e){e.scope&&typeof e.scope==`object`&&e.scope!==null&&(e.beginScope=e.scope,delete e.scope)}function de(e){ue(e),typeof e.beginScope==`string`&&(e.beginScope={_wrap:e.beginScope}),typeof e.endScope==`string`&&(e.endScope={_wrap:e.endScope}),ce(e),le(e)}function fe(e){function t(t,n){return new RegExp(p(t),`m`+(e.case_insensitive?`i`:``)+(e.unicodeRegex?`u`:``)+(n?`g`:``))}class n{constructor(){this.matchIndexes={},this.regexes=[],this.matchAt=1,this.position=0}addRule(e,t){t.position=this.position++,this.matchIndexes[this.matchAt]=t,this.regexes.push([t,e]),this.matchAt+=b(e)+1}compile(){this.regexes.length===0&&(this.exec=()=>null);let e=this.regexes.map(e=>e[1]);this.matcherRe=t(C(e,{joinWith:`|`}),!0),this.lastIndex=0}exec(e){this.matcherRe.lastIndex=this.lastIndex;let t=this.matcherRe.exec(e);if(!t)return null;let n=t.findIndex((e,t)=>t>0&&e!==void 0),r=this.matchIndexes[n];return t.splice(0,n),Object.assign(t,r)}}class r{constructor(){this.rules=[],this.multiRegexes=[],this.count=0,this.lastIndex=0,this.regexIndex=0}getMatcher(e){if(this.multiRegexes[e])return this.multiRegexes[e];let t=new n;return this.rules.slice(e).forEach(([e,n])=>t.addRule(e,n)),t.compile(),this.multiRegexes[e]=t,t}resumingScanAtSamePosition(){return this.regexIndex!==0}considerAll(){this.regexIndex=0}addRule(e,t){this.rules.push([e,t]),t.type===`begin`&&this.count++}exec(e){let t=this.getMatcher(this.regexIndex);t.lastIndex=this.lastIndex;let n=t.exec(e);if(this.resumingScanAtSamePosition()&&!(n&&n.index===this.lastIndex)){let t=this.getMatcher(0);t.lastIndex=this.lastIndex+1,n=t.exec(e)}return n&&(this.regexIndex+=n.position+1,this.regexIndex===this.count&&this.considerAll()),n}}function i(e){let t=new r;return e.contains.forEach(e=>t.addRule(e.begin,{rule:e,type:`begin`})),e.terminatorEnd&&t.addRule(e.terminatorEnd,{type:`end`}),e.illegal&&t.addRule(e.illegal,{type:`illegal`}),t}function o(n,r){let a=n;if(n.isCompiled)return a;[H,ne,de,U].forEach(e=>e(n,r)),e.compilerExtensions.forEach(e=>e(n,r)),n.__beforeBegin=null,[ee,te,re].forEach(e=>e(n,r)),n.isCompiled=!0;let s=null;return typeof n.keywords==`object`&&n.keywords.$pattern&&(n.keywords=Object.assign({},n.keywords),s=n.keywords.$pattern,delete n.keywords.$pattern),s||=/\w+/,n.keywords&&=W(n.keywords,e.case_insensitive),a.keywordPatternRe=t(s,!0),r&&(n.begin||=/\B|\b/,a.beginRe=t(a.begin),!n.end&&!n.endsWithParent&&(n.end=/\B|\b/),n.end&&(a.endRe=t(a.end)),a.terminatorEnd=p(a.end)||``,n.endsWithParent&&r.terminatorEnd&&(a.terminatorEnd+=(n.end?`|`:``)+r.terminatorEnd)),n.illegal&&(a.illegalRe=t(n.illegal)),n.contains||=[],n.contains=[].concat(...n.contains.map(function(e){return pe(e===`self`?n:e)})),n.contains.forEach(function(e){o(e,a)}),n.starts&&o(n.starts,r),a.matcher=i(a),a}if(e.compilerExtensions||=[],e.contains&&e.contains.includes(`self`))throw Error("ERR: contains `self` is not supported at the top-level of a language.  See documentation.");return e.classNameAliases=a(e.classNameAliases||{}),o(e)}function Z(e){return e?e.endsWithParent||Z(e.starts):!1}function pe(e){return e.variants&&!e.cachedVariants&&(e.cachedVariants=e.variants.map(function(t){return a(e,{variants:null},t)})),e.cachedVariants?e.cachedVariants:Z(e)?a(e,{starts:e.starts?a(e.starts):null}):Object.isFrozen(e)?a(e):e}var me=`11.12.0`,he=class extends Error{constructor(e,t){super(e),this.name=`HTMLInjectionError`,this.html=t}},Q=i,ge=a,_e=Symbol(`nomatch`),ve=7,ye=function(e){let t=Object.create(null),i=Object.create(null),a=[],o=!0,s=`Could not find the language '{}', did you forget to load/include a language module?`,c={disableAutodetect:!0,name:`Plain text`,contains:[]},l={ignoreUnescapedHTML:!1,throwUnescapedHTML:!1,noHighlightRe:/^(no-?highlight)$/i,languageDetectRe:/\blang(?:uage)?-([\w-]+)\b/i,classPrefix:`hljs-`,cssSelector:`pre code`,languages:null,__emitter:f};function u(e){return l.noHighlightRe.test(e)}function d(e){let t=e.className+` `;t+=e.parentNode?e.parentNode.className:``;let n=l.languageDetectRe.exec(t);if(n){let t=N(n[1]);return t||(q(s.replace(`{}`,n[1])),q(`Falling back to no-highlight mode for this block.`,e)),t?n[1]:`no-highlight`}return t.split(/\s+/).find(e=>u(e)||N(e))}function p(e,t,n){let r=``,i=``;typeof t==`object`?(r=e,n=t.ignoreIllegals,i=t.language):(J(`10.7.0`,`highlight(lang, code, ...args) has been deprecated.`),J(`10.7.0`,`Please use highlight(code, options) instead.
https://github.com/highlightjs/highlight.js/issues/2277`),i=e,r=t),n===void 0&&(n=!0);let a={code:r,language:i};z(`before:highlight`,a);let o=a.result?a.result:v(a.language,a.code,n);return o.code=a.code,z(`after:highlight`,o),o}function v(e,n,i,a){let c=Object.create(null);function u(e,t){return e.keywords[t]}function d(){if(!A.keywords){M.addText(P);return}let e=0;A.keywordPatternRe.lastIndex=0;let t=A.keywordPatternRe.exec(P),n=``;for(;t;){n+=P.substring(e,t.index);let r=D.case_insensitive?t[0].toLowerCase():t[0],i=u(A,r);if(i){let[e,a]=i;if(M.addText(n),n=``,c[r]=(c[r]||0)+1,c[r]<=ve&&(F+=a),e.startsWith(`_`))n+=t[0];else{let n=D.classNameAliases[e]||e;m(t[0],n)}}else n+=t[0];e=A.keywordPatternRe.lastIndex,t=A.keywordPatternRe.exec(P)}n+=P.substring(e),M.addText(n)}function f(){if(P===``)return;let e=null;if(typeof A.subLanguage==`string`){if(!t[A.subLanguage]){M.addText(P);return}e=v(A.subLanguage,P,!0,j[A.subLanguage]),j[A.subLanguage]=e._top}else e=S(P,A.subLanguage.length?A.subLanguage:null);A.relevance>0&&(F+=e.relevance),M.__addSublanguage(e._emitter,e.language)}function p(){A.subLanguage==null?d():f(),P=``}function m(e,t){e!==``&&(M.startScope(t),M.addText(e),M.endScope())}function h(e,t){let n=1,r=t.length-1;for(;n<=r;){if(!e._emit[n]){n++;continue}let r=D.classNameAliases[e[n]]||e[n],i=t[n];r?m(i,r):(P=i,d(),P=``),n++}}function g(e,t){return e.scope&&typeof e.scope==`string`&&M.openNode(D.classNameAliases[e.scope]||e.scope),e.beginScope&&(e.beginScope._wrap?(m(P,D.classNameAliases[e.beginScope._wrap]||e.beginScope._wrap),P=``):e.beginScope._multi&&(h(e.beginScope,t),P=``)),A=Object.create(e,{parent:{value:A}}),A}function _(e,t,n){let i=x(e.endRe,n);if(i){if(e[`on:end`]){let n=new r(e);e[`on:end`](t,n),n.isMatchIgnored&&(i=!1)}if(i){for(;e.endsParent&&e.parent;)e=e.parent;return e}}if(e.endsWithParent)return _(e.parent,t,n)}function y(e){return A.matcher.regexIndex===0?(P+=e[0],1):(R=!0,0)}function b(e){let t=e[0],n=e.rule,i=new r(n),a=[n.__beforeBegin,n[`on:begin`]];for(let n of a)if(n&&(n(e,i),i.isMatchIgnored))return y(t);return n.skip?P+=t:(n.excludeBegin&&(P+=t),p(),!n.returnBegin&&!n.excludeBegin&&(P=t)),g(n,e),n.returnBegin?0:t.length}function C(e){let t=e[0],r=n.substring(e.index),i=_(A,e,r);if(!i)return _e;let a=A;A.endScope&&A.endScope._wrap?(p(),m(t,A.endScope._wrap)):A.endScope&&A.endScope._multi?(p(),h(A.endScope,e)):a.skip?P+=t:(a.returnEnd||a.excludeEnd||(P+=t),p(),a.excludeEnd&&(P=t));do A.scope&&M.closeNode(),!A.skip&&!A.subLanguage&&(F+=A.relevance),A=A.parent;while(A!==i.parent);return i.starts&&g(i.starts,e),a.returnEnd?0:t.length}function w(){let e=[];for(let t=A;t!==D;t=t.parent)t.scope&&e.unshift(t.scope);e.forEach(e=>M.openNode(e))}let T={};function E(t,r){let a=r&&r[0];if(P+=t,a==null)return p(),0;if(T.type===`begin`&&r.type===`end`&&T.index===r.index&&a===``){if(P+=n.slice(r.index,r.index+1),!o){let t=Error(`0 width match regex (${e})`);throw t.languageName=e,t.badRule=T.rule,t}return 1}if(T=r,r.type===`begin`)return b(r);if(r.type===`illegal`&&!i){let e=Error(`Illegal lexeme "`+a+`" for mode "`+(A.scope||`<unnamed>`)+`"`);throw e.mode=A,e}if(r.type===`end`){let e=C(r);if(e!==_e)return e}if(r.type===`illegal`&&a===``)return r.index===n.length||(P+=`
`),1;if(L>1e5&&L>r.index*3)throw Error(`potential infinite loop, way more iterations than matches`);return P+=a,a.length}let D=N(e);if(!D)throw K(s.replace(`{}`,e)),Error(`Unknown language: "`+e+`"`);let O=fe(D),k=``,A=a||O,j={},M=new l.__emitter(l);w();let P=``,F=0,I=0,L=0,R=!1;try{if(D.__emitTokens)D.__emitTokens(n,M);else{for(A.matcher.considerAll();;){L++,R?R=!1:A.matcher.considerAll(),A.matcher.lastIndex=I;let e=A.matcher.exec(n);if(!e)break;let t=E(n.substring(I,e.index),e);I=e.index+t}E(n.substring(I))}return M.finalize(),k=M.toHTML(),{language:e,value:k,relevance:F,illegal:!1,_emitter:M,_top:A}}catch(t){if(t.message&&t.message.includes(`Illegal`))return{language:e,value:Q(n),illegal:!0,relevance:0,_illegalBy:{message:t.message,index:I,context:n.slice(I-100,I+100),mode:t.mode,resultSoFar:k},_emitter:M};if(o)return{language:e,value:Q(n),illegal:!1,relevance:0,errorRaised:t,_emitter:M,_top:A};throw t}}function b(e){let t={value:Q(e),illegal:!1,relevance:0,_top:c,_emitter:new l.__emitter(l)};return t._emitter.addText(e),t}function S(e,n){n=n||l.languages||Object.keys(t);let r=b(e),i=n.filter(N).filter(F).map(t=>v(t,e,!1));i.unshift(r);let[a,o]=i.sort((e,t)=>{if(e.relevance!==t.relevance)return t.relevance-e.relevance;if(e.language&&t.language){if(N(e.language).supersetOf===t.language)return 1;if(N(t.language).supersetOf===e.language)return-1}return 0}),s=a;return s.secondBest=o,s}function C(e,t,n){let r=t&&i[t]||n;e.classList.add(`hljs`),e.classList.add(`language-${r}`)}function w(e){let t=null,n=d(e);if(u(n))return;if(z(`before:highlightElement`,{el:e,language:n}),e.dataset.highlighted){console.log("Element previously highlighted. To highlight again, first unset `dataset.highlighted`.",e);return}if(e.children.length>0&&(l.ignoreUnescapedHTML||(console.warn(`One of your code blocks includes unescaped HTML. This is a potentially serious security risk.`),console.warn(`https://github.com/highlightjs/highlight.js/wiki/security`),console.warn(`The element with unescaped HTML:`),console.warn(e)),l.throwUnescapedHTML))throw new he(`One of your code blocks includes unescaped HTML.`,e.innerHTML);t=e;let r=t.textContent,i=n?p(r,{language:n,ignoreIllegals:!0}):S(r);e.innerHTML=i.value,e.dataset.highlighted=`yes`,C(e,n,i.language),e.result={language:i.language,re:i.relevance,relevance:i.relevance},i.secondBest&&(e.secondBest={language:i.secondBest.language,relevance:i.secondBest.relevance}),z(`after:highlightElement`,{el:e,result:i,text:r})}function T(e){l=ge(l,e)}let E=()=>{k(),J(`10.6.0`,`initHighlighting() deprecated.  Use highlightAll() now.`)};function D(){k(),J(`10.6.0`,`initHighlightingOnLoad() deprecated.  Use highlightAll() now.`)}let O=!1;function k(){function e(){k()}document.readyState===`loading`?(O||window.addEventListener(`DOMContentLoaded`,e,!1),O=!0):document.querySelectorAll(l.cssSelector).forEach(w)}function A(n,r){let i=null;try{i=r(e)}catch(e){if(K(`Language definition for '{}' could not be registered.`.replace(`{}`,n)),o)K(e);else throw e;i=c}i.name||(i.name=n),t[n]=i,i.rawDefinition=r.bind(null,e),i.aliases&&P(i.aliases,{languageName:n})}function j(e){delete t[e];for(let t of Object.keys(i))i[t]===e&&delete i[t]}function M(){return Object.keys(t)}function N(e){return e=(e||``).toLowerCase(),t[e]||t[i[e]]}function P(e,{languageName:t}){typeof e==`string`&&(e=[e]),e.forEach(e=>{i[e.toLowerCase()]=t})}function F(e){let t=N(e);return t&&!t.disableAutodetect}function I(e){e[`before:highlightBlock`]&&!e[`before:highlightElement`]&&(e[`before:highlightElement`]=t=>{e[`before:highlightBlock`](Object.assign({block:t.el},t))}),e[`after:highlightBlock`]&&!e[`after:highlightElement`]&&(e[`after:highlightElement`]=t=>{e[`after:highlightBlock`](Object.assign({block:t.el},t))})}function L(e){I(e),a.push(e)}function R(e){let t=a.indexOf(e);t!==-1&&a.splice(t,1)}function z(e,t){let n=e;a.forEach(function(e){e[n]&&e[n](t)})}function V(e){return J(`10.7.0`,`highlightBlock will be removed entirely in v12.0`),J(`10.7.0`,`Please use highlightElement now.`),w(e)}Object.assign(e,{highlight:p,highlightAuto:S,highlightAll:k,highlightElement:w,highlightBlock:V,configure:T,initHighlighting:E,initHighlightingOnLoad:D,registerLanguage:A,unregisterLanguage:j,listLanguages:M,getLanguage:N,registerAliases:P,autoDetection:F,inherit:ge,addPlugin:L,removePlugin:R}),e.debugMode=function(){o=!1},e.safeMode=function(){o=!0},e.versionString=me,e.regex={concat:_,lookahead:m,either:y,optional:g,anyNumberOfTimes:h};for(let e in B)typeof B[e]==`object`&&n(B[e]);return Object.assign(e,B),e},$=ye({});$.newInstance=()=>ye({}),t.exports=$,$.HighlightJS=$,$.default=$}))()).default,O=`[A-Za-z$_][0-9A-Za-z$_]*`,k=`as.in.of.if.for.while.finally.var.new.function.do.return.void.else.break.catch.instanceof.with.throw.case.default.try.switch.continue.typeof.delete.let.yield.const.class.debugger.async.await.static.import.from.export.extends.using`.split(`.`),A=[`true`,`false`,`null`,`undefined`,`NaN`,`Infinity`],j=`Object.Function.Boolean.Symbol.Math.Date.Number.BigInt.String.RegExp.Array.Float32Array.Float64Array.Int8Array.Uint8Array.Uint8ClampedArray.Int16Array.Int32Array.Uint16Array.Uint32Array.BigInt64Array.BigUint64Array.Set.Map.WeakSet.WeakMap.ArrayBuffer.SharedArrayBuffer.Atomics.DataView.JSON.Promise.Generator.GeneratorFunction.AsyncFunction.Reflect.Proxy.Intl.WebAssembly`.split(`.`),M=[`Error`,`EvalError`,`InternalError`,`RangeError`,`ReferenceError`,`SyntaxError`,`TypeError`,`URIError`],N=[`setInterval`,`setTimeout`,`clearInterval`,`clearTimeout`,`require`,`exports`,`eval`,`isFinite`,`isNaN`,`parseFloat`,`parseInt`,`decodeURI`,`decodeURIComponent`,`encodeURI`,`encodeURIComponent`,`escape`,`unescape`],P=[`arguments`,`this`,`super`,`console`,`window`,`document`,`localStorage`,`sessionStorage`,`module`,`self`,`global`],F=[].concat(N,j,M);function I(e){let t=e.regex,n=(e,{after:t})=>{let n=`</`+e[0].slice(1);return e.input.indexOf(n,t)!==-1},r=O,i={begin:`<>`,end:`</>`},a=/<[A-Za-z0-9\\._:-]+\s*\/>/,o={begin:/<[A-Za-z0-9\\._:-]+/,end:/\/[A-Za-z0-9\\._:-]+>|\/>/,isTrulyOpeningTag:(e,t)=>{let r=e[0].length+e.index,i=e.input[r];if(i===`<`||i===`,`){t.ignoreMatch();return}i===`>`&&(n(e,{after:r})||t.ignoreMatch());let a,o=e.input.substring(r);((a=o.match(/^\s*=/))||(a=o.match(/^\s+extends\s+/))&&a.index===0)&&t.ignoreMatch()}},s={$pattern:O,keyword:k,literal:A,built_in:F,"variable.language":P},c=`[0-9](_?[0-9])*`,l=`\\.(${c})`,u=`0|[1-9](_?[0-9])*|0[0-7]*[89][0-9]*`,d={className:`number`,variants:[{begin:`(\\b(${u})((${l})|\\.)?|(${l}))[eE][+-]?(${c})\\b`},{begin:`\\b(${u})\\b((${l})\\b|\\.)?|(${l})\\b`},{begin:`\\b(0|[1-9](_?[0-9])*)n\\b`},{begin:`\\b0[xX][0-9a-fA-F](_?[0-9a-fA-F])*n?\\b`},{begin:`\\b0[bB][0-1](_?[0-1])*n?\\b`},{begin:`\\b0[oO][0-7](_?[0-7])*n?\\b`},{begin:`\\b0[0-7]+n?\\b`}],relevance:0},f={className:`subst`,begin:`\\$\\{`,end:`\\}`,keywords:s,contains:[]},p={begin:".?html`",end:``,starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,f],subLanguage:`xml`}},m={begin:".?css`",end:``,starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,f],subLanguage:`css`}},h={begin:".?gql`",end:``,starts:{end:"`",returnEnd:!1,contains:[e.BACKSLASH_ESCAPE,f],subLanguage:`graphql`}},g={className:`string`,begin:"`",end:"`",contains:[e.BACKSLASH_ESCAPE,f]},_={className:`comment`,variants:[e.COMMENT(/\/\*\*(?!\/)/,`\\*/`,{relevance:0,contains:[{begin:`(?=@[A-Za-z]+)`,relevance:0,contains:[{className:`doctag`,begin:`@[A-Za-z]+`},{className:`type`,begin:`\\{`,end:`\\}`,excludeEnd:!0,excludeBegin:!0,relevance:0},{className:`variable`,begin:r+`(?=\\s*(-)|$)`,endsParent:!0,relevance:0},{begin:/(?=[^\n])\s/,relevance:0}]}]}),e.C_BLOCK_COMMENT_MODE,e.C_LINE_COMMENT_MODE]},v=[e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,p,m,h,g,{match:/\$\d+/},d];f.contains=v.concat({begin:/\{/,end:/\}/,keywords:s,contains:[`self`].concat(v)});let y=[].concat(_,f.contains),b=y.concat([{begin:/(\s*)\(/,end:/\)/,keywords:s,contains:[`self`].concat(y)}]),x={className:`params`,begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:s,contains:b},S={variants:[{match:[/class/,/\s+/,r,/\s+/,/extends/,/\s+/,t.concat(r,`(`,t.concat(/\./,r),`)*`)],scope:{1:`keyword`,3:`title.class`,5:`keyword`,7:`title.class.inherited`}},{match:[/class/,/\s+/,r],scope:{1:`keyword`,3:`title.class`}}]},C={relevance:0,match:t.either(/\bJSON/,/\b[A-Z][a-z]+([A-Z][a-z]*|\d)*/,/\b[A-Z]{2,}([A-Z][a-z]+|\d)+([A-Z][a-z]*)*/,/\b[A-Z]{2,}[a-z]+([A-Z][a-z]+|\d)*([A-Z][a-z]*)*/),className:`title.class`,keywords:{_:[...j,...M]}},w={label:`use_strict`,className:`meta`,relevance:10,begin:/^\s*['"]use (strict|asm)['"]/},T={variants:[{match:[/function/,/\s+/,r,/(?=\s*\()/]},{match:[/function/,/\s*(?=\()/]}],className:{1:`keyword`,3:`title.function`},label:`func.def`,contains:[x],illegal:/%/},E={relevance:0,match:/\b[A-Z][A-Z_0-9]+\b/,className:`variable.constant`};function D(e){return t.concat(`(?!`,e.join(`|`),`)`)}let I={match:t.concat(/\b/,D([...N,`super`,`import`,`await`].map(e=>`${e}\\s*\\(`)),r,t.lookahead(/\s*\(/)),className:`title.function`,relevance:0},L={begin:t.concat(/\./,t.lookahead(t.concat(r,/(?![0-9A-Za-z$_(])/))),end:r,excludeBegin:!0,keywords:`prototype`,className:`property`,relevance:0},R={match:[/get|set/,/\s+/,r,/(?=\()/],className:{1:`keyword`,3:`title.function`},contains:[{begin:/\(\)/},x]},z=`(\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)|`+e.UNDERSCORE_IDENT_RE+`)\\s*=>`,B={match:[/const|var|let/,/\s+/,r,/\s*/,/=\s*/,/(async\s*)?/,t.lookahead(z)],keywords:`async`,className:{1:`keyword`,3:`title.function`},contains:[x]};return{name:`JavaScript`,aliases:[`js`,`jsx`,`mjs`,`cjs`],keywords:s,exports:{PARAMS_CONTAINS:b,CLASS_REFERENCE:C},illegal:/#(?![$_A-Za-z])/,contains:[e.SHEBANG({label:`shebang`,binary:`node`,relevance:5}),w,e.APOS_STRING_MODE,e.QUOTE_STRING_MODE,p,m,h,g,_,{match:/\$\d+/},d,C,{scope:`attr`,match:r+t.lookahead(`:`),relevance:0},B,{begin:`(`+e.RE_STARTERS_RE+`|\\b(case|return|throw)\\b)\\s*`,keywords:`return throw case`,relevance:0,contains:[_,e.REGEXP_MODE,{className:`function`,begin:z,returnBegin:!0,end:`\\s*=>`,contains:[{className:`params`,variants:[{begin:e.UNDERSCORE_IDENT_RE,relevance:0},{className:null,begin:/\(\s*\)/,skip:!0},{begin:/(\s*)\(/,end:/\)/,excludeBegin:!0,excludeEnd:!0,keywords:s,contains:b}]}]},{begin:/,/,relevance:0},{match:/\s+/,relevance:0},{variants:[{begin:i.begin,end:i.end},{match:a},{begin:o.begin,"on:begin":o.isTrulyOpeningTag,end:o.end}],subLanguage:`xml`,contains:[{begin:o.begin,end:o.end,skip:!0,contains:[`self`]}]}]},T,{beginKeywords:`while if switch catch for`},{begin:`\\b(?!function)`+e.UNDERSCORE_IDENT_RE+`\\([^()]*(\\([^()]*(\\([^()]*\\)[^()]*)*\\)[^()]*)*\\)\\s*\\{`,returnBegin:!0,label:`func.def`,contains:[x,e.inherit(e.TITLE_MODE,{begin:r,className:`title.function`})]},{match:/\.\.\./,relevance:0},L,{match:`\\$`+r,relevance:0},{match:[/\bconstructor(?=\s*\()/],className:{1:`title.function`},contains:[x]},I,E,S,R,{match:/\$[(.]/}]}}function L(e){let t=e.regex,n=I(e),r=O,i=[`any`,`void`,`number`,`boolean`,`string`,`object`,`never`,`symbol`,`bigint`,`unknown`],a={begin:[/namespace/,/\s+/,e.IDENT_RE],beginScope:{1:`keyword`,3:`title.class`}},o={beginKeywords:`interface`,end:/\{/,excludeEnd:!0,keywords:{keyword:`interface extends`,built_in:i},contains:[n.exports.CLASS_REFERENCE]},s={className:`meta`,relevance:10,begin:/^\s*['"]use strict['"]/},c={$pattern:O,keyword:k.concat([`type`,`interface`,`public`,`private`,`protected`,`implements`,`declare`,`abstract`,`readonly`,`enum`,`override`,`satisfies`]),literal:A,built_in:F.concat(i),"variable.language":P},l={className:`meta`,begin:`@`+r},u=(e,t,n)=>{let r=e.contains.findIndex(e=>e.label===t);if(r===-1)throw Error(`can not find mode to replace`);e.contains.splice(r,1,n)};Object.assign(n.keywords,c),n.exports.PARAMS_CONTAINS.push(l);let d=n.contains.find(e=>e.scope===`attr`),f=Object.assign({},d,{match:t.concat(r,t.lookahead(/\s*\?:/))});n.exports.PARAMS_CONTAINS.push([n.exports.CLASS_REFERENCE,d,f]),n.contains=n.contains.concat([l,a,o,f]),u(n,`shebang`,e.SHEBANG()),u(n,`use_strict`,s);let p=n.contains.find(e=>e.label===`func.def`);return p.relevance=0,Object.assign(n,{name:`TypeScript`,aliases:[`ts`,`tsx`,`mts`,`cts`]}),n}var R=`import { Map, addProtocol, removeProtocol } from "maplibre-gl";
import { PMTiles, Protocol, FileSource } from "pmtiles";
import "maplibre-gl/dist/maplibre-gl.css";

/** 独立页面示例；调用返回的 destroy 释放地图与协议。 */
export async function run(
  container: HTMLElement,
  input: string | File = "https://latest.protomaps.com/v4.pmtiles",
) {
  const archive = new PMTiles(typeof input === "string" ? input : new FileSource(input));
  const header = await archive.getHeader();
  const protocol = new Protocol();
  protocol.add(archive);
  addProtocol("pmtiles", protocol.tile);
  const key = archive.source.getKey();
  const map = new Map({
    container,
    center: [header.centerLon, header.centerLat],
    zoom: header.centerZoom,
    style: {
      version: 8,
      sources: { archive: { type: "vector", url: \`pmtiles://\${key}\` } },
      layers: [
        {
          id: "earth",
          type: "fill",
          source: "archive",
          "source-layer": "earth",
          paint: { "fill-color": "#d8ddcb" },
        },
      ],
    },
  });
  return {
    map,
    destroy() {
      map.remove();
      protocol.tiles.delete(key);
      removeProtocol("pmtiles");
    },
  };
}
`,z=`import { Map, addProtocol, removeProtocol } from "maplibre-gl";
import { PMTiles, Protocol, FileSource } from "pmtiles";
import "maplibre-gl/dist/maplibre-gl.css";

/** 独立页面示例；调用返回的 destroy 释放地图与协议。 */
export async function run(
  container: HTMLElement,
  input: string | File = "https://air.mtn.tw/flowers.pmtiles",
) {
  const archive = new PMTiles(typeof input === "string" ? input : new FileSource(input));
  const header = await archive.getHeader();
  const protocol = new Protocol();
  protocol.add(archive);
  addProtocol("pmtiles", protocol.tile);
  const key = archive.source.getKey();
  const map = new Map({
    container,
    center: [header.centerLon, header.centerLat],
    zoom: header.centerZoom,
    style: {
      version: 8,
      sources: { archive: { type: "raster", url: \`pmtiles://\${key}\`, tileSize: 256 } },
      layers: [{ id: "imagery", type: "raster", source: "archive" }],
    },
  });
  return {
    map,
    destroy() {
      map.remove();
      protocol.tiles.delete(key);
      removeProtocol("pmtiles");
    },
  };
}
`,B=`import { XMap } from "xgis-ol";
import { FileSource, type Source } from "pmtiles";
import "ol/ol.css";
import VectorTileLayer from "ol/layer/VectorTile.js";
import { PMTilesVectorSource } from "ol-pmtiles";
import { Style, Fill, Stroke } from "ol/style.js";

/** container 必须已挂到文档且具有非零尺寸；本地可传 new FileSource(file)。 */
export function run(
  container: HTMLElement,
  input: string | Source = "https://latest.protomaps.com/v4.pmtiles",
) {
  container.id ||= \`map-\${crypto.randomUUID()}\`;
  const xmap = new XMap(container.id, container.id, false);
  xmap.initMapView({ projection: "EPSG:3857", center: [121, 24], zoom: 8 });
  const source = new PMTilesVectorSource({
    url: input as string /* ol-pmtiles 2.0.2 的运行时支持 Source；上游声明错误地与 string 取交集。 */,
  });
  const layer = new VectorTileLayer({
    source,
    style: new Style({
      fill: new Fill({ color: "#d8ddcb" }),
      stroke: new Stroke({ color: "#986015", width: 1 }),
    }),
  });
  xmap.map.addLayer(layer);
  return {
    xmap,
    destroy() {
      xmap.map.removeLayer(layer);
      layer.dispose();
      source.dispose();
      xmap.dispose();
    },
  };
}
export const localSource = (file: File) => new FileSource(file);
`,V=`import { XMap } from "xgis-ol";
import { FileSource, type Source } from "pmtiles";
import "ol/ol.css";
import WebGLTile from "ol/layer/WebGLTile.js";
import { PMTilesRasterSource } from "ol-pmtiles";

/** container 必须已挂到文档且具有非零尺寸；本地可传 new FileSource(file)。 */
export function run(
  container: HTMLElement,
  input: string | Source = "https://air.mtn.tw/flowers.pmtiles",
) {
  container.id ||= \`map-\${crypto.randomUUID()}\`;
  const xmap = new XMap(container.id, container.id, false);
  xmap.initMapView({ projection: "EPSG:3857", center: [121, 24], zoom: 8 });
  const source = new PMTilesRasterSource({ url: input, tileSize: 256 });
  const layer = new WebGLTile({ source });
  xmap.map.addLayer(layer);
  return {
    xmap,
    destroy() {
      xmap.map.removeLayer(layer);
      layer.dispose();
      source.dispose();
      xmap.dispose();
    },
  };
}
export const localSource = (file: File) => new FileSource(file);
`,H=`import { Cesium } from "xgis-cesium";
import { PMTiles, FileSource } from "pmtiles";
import { addPmtilesVectorLayer } from "../../gis/cesium-pmtiles";
import "xgis-cesium/dist/index.css";

export async function run(
  container: HTMLElement,
  input: string | File = "https://latest.protomaps.com/v4.pmtiles",
) {
  const archive = new PMTiles(typeof input === "string" ? input : new FileSource(input));
  const header = await archive.getHeader();
  const viewer = new Cesium.Viewer(container, {
    baseLayer: false,
    baseLayerPicker: false,
    animation: false,
    timeline: false,
  });
  viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(header.centerLon, header.centerLat, 100000),
  });
  const layer = addPmtilesVectorLayer(viewer, {
    archive,
    sourceId: "archive",
    resourceBaseUrl: new URL("cesium-pmtiles/", document.baseURI).href,
    style: {
      version: 8,
      sources: { archive: { type: "vector", url: \`pmtiles://\${archive.source.getKey()}\` } },
      layers: [
        {
          id: "earth",
          type: "fill",
          source: "archive",
          "source-layer": "earth",
          paint: { "fill-color": "#d8ddcb" },
        },
      ],
    },
  });
  try {
    await layer.ready;
  } catch (error) {
    layer.destroy();
    viewer.destroy();
    throw error;
  }
  return {
    viewer,
    destroy() {
      layer.destroy();
      viewer.destroy();
    },
  };
}
`,ee=`import { Cesium } from "xgis-cesium";
import { PMTiles, FileSource } from "pmtiles";
import { addPmtilesRasterLayer } from "../../gis/cesium-pmtiles";
import "xgis-cesium/dist/index.css";

export async function run(
  container: HTMLElement,
  input: string | File = "https://air.mtn.tw/flowers.pmtiles",
) {
  const archive = new PMTiles(typeof input === "string" ? input : new FileSource(input));
  const header = await archive.getHeader();
  const viewer = new Cesium.Viewer(container, {
    baseLayer: false,
    baseLayerPicker: false,
    animation: false,
    timeline: false,
  });
  viewer.camera.setView({
    destination: Cesium.Cartesian3.fromDegrees(header.centerLon, header.centerLat, 100000),
  });
  const layer = addPmtilesRasterLayer(viewer, { archive });
  try {
    await layer.ready;
  } catch (error) {
    layer.destroy();
    viewer.destroy();
    throw error;
  }
  return {
    viewer,
    destroy() {
      layer.destroy();
      viewer.destroy();
    },
  };
}
`,te=`import { PMTiles, FileSource } from "pmtiles";

// file 来自 <input type="file"> 或拖放，保持在浏览器中分片读取。
export function openLocal(file: File) {
  return new PMTiles(new FileSource(file));
}
// MapLibre：protocol.add(archive)，source.url 使用 archive.source.getKey()。
// OpenLayers：url 传入 new FileSource(file)，其类型为 Source。
// Cesium：把 archive 直接传给 addPmtilesVectorLayer / addPmtilesRasterLayer。
`,ne={class:`api-page`},re={class:`api-header`},U={class:`api-layout`},ie={class:`api-engines`,"aria-label":`引擎文档`},ae={class:`api-content`},W={class:`api-intro`},oe={id:`quickstart`},se={class:`api-actions`},G={id:`install`},K={class:`code-block`},q={tabindex:`0`},J={key:0},Y={key:1},X=[`id`],ce={key:0},le={key:1},ue={class:`code-block`},de={tabindex:`0`},fe=[`innerHTML`],Z={class:`copy-feedback`,role:`status`},pe={class:`api-toc`,"aria-label":`本页目录`},me=a({__name:`PmtilesApiExamplesPage`,setup(a){D.registerLanguage(`typescript`,L);let v=S(),y=C(),O=h(``),k=o(()=>T(v.params.engine)?v.params.engine:`maplibre`),A=o(()=>E.find(e=>e.value===k.value).label),j={maplibre:[R,z],openlayers:[B,V],cesium:[H,ee]},M=[{id:`quickstart`,label:`快速示例`},{id:`install`,label:`安装依赖`},{id:`vector`,label:`矢量瓦片`},{id:`raster`,label:`栅格瓦片`},{id:`local`,label:`本地文件`},{id:`cleanup`,label:`资源清理`}],N=o(()=>[{id:`vector`,label:`矢量瓦片`,code:j[k.value][0]},{id:`raster`,label:`栅格瓦片`,code:j[k.value][1]},{id:`local`,label:`本地文件`,code:te}].map(e=>({...e,html:D.highlight(e.code,{language:`typescript`}).value}))),P=o(()=>({maplibre:`pnpm add maplibre-gl pmtiles`,openlayers:`pnpm add xgis-ol ol@10.11.0 ol-pmtiles@2.0.2 pmtiles`,cesium:`pnpm add xgis-cesium@0.5.1 pmtiles
pnpm add -D vite-plugin-xgis-cesium@0.0.6`})[k.value]);async function F(e){try{await w(e),O.value=`代码已复制`}catch{O.value=`复制失败，请选择代码手动复制。`}}function I(e){return{path:`/api-examples/${k.value}`,query:{section:e}}}return i(()=>v.query.section,async()=>{await m();let e=v.query.section;typeof e==`string`&&M.some(t=>t.id===e)&&document.getElementById(e)?.scrollIntoView({block:`start`})},{immediate:!0}),i(()=>v.params.engine,()=>{O.value=``,T(v.params.engine)||y.replace(`/api-examples/maplibre`)},{immediate:!0}),(i,a)=>{let o=r(`router-link`);return n(),c(`main`,ne,[d(`header`,re,[l(o,{to:`/`,class:`brand`},{default:e(()=>[l(b,{name:`layers`,size:`26px`}),a[1]||=d(`strong`,null,`PMTiles 浏览器`,-1)]),_:1}),l(x,{flat:``,"no-caps":``,icon:`west`,label:`返回浏览器`,to:`/`})]),d(`div`,U,[d(`nav`,ie,[a[2]||=d(`h2`,null,`API 示例`,-1),(n(!0),c(f,null,t(_(E),t=>(n(),p(o,{key:t.value,to:`/api-examples/${t.value}`,"aria-current":k.value===t.value?`page`:void 0},{default:e(()=>[u(g(t.label),1)]),_:2},1032,[`to`,`aria-current`]))),128))]),d(`article`,ae,[d(`h1`,null,`PMTiles for `+g(A.value),1),d(`p`,W,`在 `+g(A.value)+` 中按需读取在线或本地地图档案。`,1),d(`section`,oe,[a[3]||=d(`h2`,null,`快速示例`,-1),a[4]||=d(`p`,null,`在新标签页打开工作台，当前地图会话继续保留。`,-1),d(`div`,se,[l(x,{outline:``,"no-caps":``,icon:`open_in_new`,label:`运行矢量示例`,href:`#/map?example=v4&engine=${k.value}`,target:`_blank`,rel:`noopener`},null,8,[`href`]),l(x,{outline:``,"no-caps":``,icon:`open_in_new`,label:`运行栅格示例`,href:`#/map?example=flowers&engine=${k.value}`,target:`_blank`,rel:`noopener`},null,8,[`href`])])]),d(`section`,G,[a[5]||=d(`h2`,null,`安装依赖`,-1),d(`div`,K,[l(x,{flat:``,dense:``,icon:`content_copy`,"aria-label":`复制安装命令`,onClick:a[0]||=e=>F(P.value)}),d(`pre`,q,[d(`code`,null,g(P.value),1)])]),k.value===`cesium`?(n(),c(`p`,J,` 复制本项目 src/gis/cesium-pmtiles 独立模块，并在 public/cesium-pmtiles/ 部署 VectorTileExtension.esm.js 与 VectorTileExtension-min.js。Quasar 配置启用 vite-plugin-xgis-cesium，以部署 Cesium Assets、Workers 和配套资源。扩展资源地址通过 resourceBaseUrl 指定。 `)):s(``,!0),k.value===`openlayers`?(n(),c(`p`,Y,` OpenLayers 使用原生几何样式。生产接入应处理 source 的 tileloaderror，并在档案读取失败时显示诊断。 `)):s(``,!0)]),(n(!0),c(f,null,t(N.value,e=>(n(),c(`section`,{id:e.id,key:e.id},[d(`h2`,null,g(e.label),1),e.id===`vector`?(n(),c(`p`,ce,` source-layer 必须与档案中的实际图层名称对应。此处使用 v4.pmtiles 的 earth 图层。 `)):s(``,!0),e.id===`raster`?(n(),c(`p`,le,` 示例使用 flowers.pmtiles。其它栅格应从元数据或图像样本取得 tileSize。 `)):s(``,!0),d(`div`,ue,[l(x,{flat:``,dense:``,icon:`content_copy`,"aria-label":`复制${e.label}代码`,onClick:t=>F(e.code)},null,8,[`aria-label`,`onClick`]),d(`pre`,de,[d(`code`,{class:`hljs`,innerHTML:e.html},null,8,fe)])])],8,X))),128)),a[6]||=d(`section`,{id:`cleanup`},[d(`h2`,null,`资源清理`),d(`p`,null,` 离开页面时调用示例返回的 destroy()。工作台使用引用计数保护同档案的并行候选地图；独立 MapLibre 示例拥有自己的全局协议，仅用于单地图页面。Cesium 图层句柄的 destroy() 可重复调用，图层与 Viewer 分别释放。 `),d(`p`,null,` 在线服务需要支持 Range、206 Partial Content 与跨域访问；本地 FileSource 无需上传。远程字体、图标及其它样式资源仍需要网络。 `)],-1),d(`p`,Z,g(O.value),1)]),d(`nav`,pe,[a[7]||=d(`h2`,null,`本页目录`,-1),(n(),c(f,null,t(M,t=>l(o,{key:t.id,to:I(t.id)},{default:e(()=>[u(g(t.label),1)]),_:2},1032,[`to`])),64))])])])}}});export{me as default};