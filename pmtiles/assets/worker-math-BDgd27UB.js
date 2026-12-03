var t = Object.create, e = Object.defineProperty, n = Object.getOwnPropertyDescriptor, r = Object.getOwnPropertyNames, i = Object.getPrototypeOf, o = Object.prototype.hasOwnProperty, a = (t, e) => () => (e || (t((e = { exports: {} }).exports, e, e.exports), t = null), e.exports), s = (a, s, u) => (u = null != a ? t(i(a)) : {}, ((t, i, a, s) => {
	if (i && "object" == typeof i || "function" == typeof i) for (var u, c = r(i), l = 0, h = c.length; l < h; l++) u = c[l], o.call(t, u) || void 0 === u || e(t, u, {
		get: ((t) => i[t]).bind(null, u),
		enumerable: !(s = n(i, u)) || s.enumerable
	});
	return t;
})(!s && a && a.__esModule && o.call(a, "default") ? u : e(u, "default", {
	value: a,
	enumerable: !0
}), a)), u = ((t) => "undefined" != typeof require ? require : "undefined" != typeof Proxy ? new Proxy(t, { get: (t, e) => ("undefined" != typeof require ? require : t)[e] }) : t)(function(t) {
	if ("undefined" != typeof require) return require.apply(this, arguments);
	throw Error("Calling `require` for \"" + t + "\" in an environment that doesn't expose the `require` function. See https://rolldown.rs/in-depth/bundling-cjs#require-external-modules for more details.");
});
/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: Apache-2.0
*/ const c = Symbol("Comlink.proxy"), l = Symbol("Comlink.endpoint"), h = Symbol("Comlink.releaseProxy"), f = Symbol("Comlink.finalizer"), p = Symbol("Comlink.thrown"), d = (t) => "object" == typeof t && null !== t || "function" == typeof t, m = /* @__PURE__ */ new Map([["proxy", {
	canHandle: (t) => d(t) && t[c],
	serialize(t) {
		const { port1: e, port2: n } = new MessageChannel();
		return y(t, e), [n, [n]];
	},
	deserialize: (t) => (t.start(), function(t) {
		const e = /* @__PURE__ */ new Map();
		return t.addEventListener("message", function(t) {
			const { data: n } = t;
			if (!n || !n.id) return;
			const r = e.get(n.id);
			if (r) try {
				r(n);
			} finally {
				e.delete(n.id);
			}
		}), b(t, e, [], void 0);
	}(t))
}], ["throw", {
	canHandle: (t) => d(t) && p in t,
	serialize({ value: t }) {
		let e;
		return e = t instanceof Error ? {
			isError: !0,
			value: {
				message: t.message,
				name: t.name,
				stack: t.stack
			}
		} : {
			isError: !1,
			value: t
		}, [e, []];
	},
	deserialize(t) {
		if (t.isError) throw Object.assign(new Error(t.value.message), t.value);
		throw t.value;
	}
}]]);
function y(t, e = globalThis, n = ["*"]) {
	e.addEventListener("message", function r(i) {
		if (!i || !i.data) return;
		if (!function(t, e) {
			for (const n of t) {
				if (e === n || "*" === n) return !0;
				if (n instanceof RegExp && n.test(e)) return !0;
			}
			return !1;
		}(n, i.origin)) return void console.warn(`Invalid origin '${i.origin}' for comlink proxy`);
		const { id: o, type: a, path: s } = Object.assign({ path: [] }, i.data), u = (i.data.argumentList || []).map(R);
		let l;
		try {
			const e = s.slice(0, -1).reduce((t, e) => t[e], t), n = s.reduce((t, e) => t[e], t);
			switch (a) {
				case "GET":
					l = n;
					break;
				case "SET":
					e[s.slice(-1)[0]] = R(i.data.value), l = !0;
					break;
				case "APPLY":
					l = n.apply(e, u);
					break;
				case "CONSTRUCT":
					l = function(t) {
						return Object.assign(t, { [c]: !0 });
					}(new n(...u));
					break;
				case "ENDPOINT":
					{
						const { port1: e, port2: n } = new MessageChannel();
						y(t, n), l = function(t, e) {
							return x.set(t, e), t;
						}(e, [e]);
					}
					break;
				case "RELEASE":
					l = void 0;
					break;
				default: return;
			}
		} catch (t) {
			l = {
				value: t,
				[p]: 0
			};
		}
		Promise.resolve(l).catch((t) => ({
			value: t,
			[p]: 0
		})).then((n) => {
			const [i, s] = A(n);
			e.postMessage(Object.assign(Object.assign({}, i), { id: o }), s), "RELEASE" === a && (e.removeEventListener("message", r), g(e), f in t && "function" == typeof t[f] && t[f]());
		}).catch((t) => {
			const [n, r] = A({
				value: /* @__PURE__ */ new TypeError("Unserializable return value"),
				[p]: 0
			});
			e.postMessage(Object.assign(Object.assign({}, n), { id: o }), r);
		});
	}), e.start && e.start();
}
function g(t) {
	(function(t) {
		return "MessagePort" === t.constructor.name;
	})(t) && t.close();
}
function w(t) {
	if (t) throw new Error("Proxy has been released and is not useable");
}
function E(t) {
	return S(t, /* @__PURE__ */ new Map(), { type: "RELEASE" }).then(() => {
		g(t);
	});
}
const O = /* @__PURE__ */ new WeakMap(), _ = "FinalizationRegistry" in globalThis && new FinalizationRegistry((t) => {
	const e = (O.get(t) || 0) - 1;
	O.set(t, e), 0 === e && E(t);
});
function b(t, e, n = [], r = function() {}) {
	let i = !1;
	const o = new Proxy(r, {
		get(r, a) {
			if (w(i), a === h) return () => {
				(function(t) {
					_ && _.unregister(t);
				})(o), E(t), e.clear(), i = !0;
			};
			if ("then" === a) {
				if (0 === n.length) return { then: () => o };
				const r = S(t, e, {
					type: "GET",
					path: n.map((t) => t.toString())
				}).then(R);
				return r.then.bind(r);
			}
			return b(t, e, [...n, a]);
		},
		set(r, o, a) {
			w(i);
			const [s, u] = A(a);
			return S(t, e, {
				type: "SET",
				path: [...n, o].map((t) => t.toString()),
				value: s
			}, u).then(R);
		},
		apply(r, o, a) {
			w(i);
			const s = n[n.length - 1];
			if (s === l) return S(t, e, { type: "ENDPOINT" }).then(R);
			if ("bind" === s) return b(t, e, n.slice(0, -1));
			const [u, c] = T(a);
			return S(t, e, {
				type: "APPLY",
				path: n.map((t) => t.toString()),
				argumentList: u
			}, c).then(R);
		},
		construct(r, o) {
			w(i);
			const [a, s] = T(o);
			return S(t, e, {
				type: "CONSTRUCT",
				path: n.map((t) => t.toString()),
				argumentList: a
			}, s).then(R);
		}
	});
	return function(t, e) {
		const n = (O.get(e) || 0) + 1;
		O.set(e, n), _ && _.register(t, e, t);
	}(o, t), o;
}
function T(t) {
	const e = t.map(A);
	return [e.map((t) => t[0]), (n = e.map((t) => t[1]), Array.prototype.concat.apply([], n))];
	var n;
}
const x = /* @__PURE__ */ new WeakMap();
function A(t) {
	for (const [e, n] of m) if (n.canHandle(t)) {
		const [r, i] = n.serialize(t);
		return [{
			type: "HANDLER",
			name: e,
			value: r
		}, i];
	}
	return [{
		type: "RAW",
		value: t
	}, x.get(t) || []];
}
function R(t) {
	switch (t.type) {
		case "HANDLER": return m.get(t.name).deserialize(t.value);
		case "RAW": return t.value;
	}
}
function S(t, e, n, r) {
	return new Promise((i) => {
		const o = new Array(4).fill(0).map(() => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(16)).join("-");
		e.set(o, i), t.start && t.start(), t.postMessage(Object.assign({ id: o }, n), r);
	});
}
const I = {
	NONE: 0,
	GEODESIC: 1,
	RHUMB: 2
};
function N(t) {
	return null != t;
}
function v(t) {
	let e;
	this.name = "DeveloperError", this.message = t;
	try {
		throw new Error();
	} catch (t) {
		e = t.stack;
	}
	this.stack = e;
}
Object.freeze(I), N(Object.create) && (v.prototype = Object.create(Error.prototype), v.prototype.constructor = v), v.prototype.toString = function() {
	let t = `${this.name}: ${this.message}`;
	return N(this.stack) && (t += `\n${this.stack.toString()}`), t;
}, v.throwInstantiationError = function() {
	throw new v("This function defines an interface and should not be called directly.");
};
const M = {};
function P(t, e, n) {
	return `Expected ${n} to be typeof ${e}, actual typeof was ${t}`;
}
M.typeOf = {}, M.defined = function(t, e) {
	if (!N(e)) throw new v(function(t) {
		return `${t} is required, actual value was undefined`;
	}(t));
}, M.typeOf.func = function(t, e) {
	if ("function" != typeof e) throw new v(P(typeof e, "function", t));
}, M.typeOf.string = function(t, e) {
	if ("string" != typeof e) throw new v(P(typeof e, "string", t));
}, M.typeOf.number = function(t, e) {
	if ("number" != typeof e) throw new v(P(typeof e, "number", t));
}, M.typeOf.number.lessThan = function(t, e, n) {
	if (M.typeOf.number(t, e), e >= n) throw new v(`Expected ${t} to be less than ${n}, actual value was ${e}`);
}, M.typeOf.number.lessThanOrEquals = function(t, e, n) {
	if (M.typeOf.number(t, e), e > n) throw new v(`Expected ${t} to be less than or equal to ${n}, actual value was ${e}`);
}, M.typeOf.number.greaterThan = function(t, e, n) {
	if (M.typeOf.number(t, e), e <= n) throw new v(`Expected ${t} to be greater than ${n}, actual value was ${e}`);
}, M.typeOf.number.greaterThanOrEquals = function(t, e, n) {
	if (M.typeOf.number(t, e), e < n) throw new v(`Expected ${t} to be greater than or equal to ${n}, actual value was ${e}`);
}, M.typeOf.object = function(t, e) {
	if ("object" != typeof e) throw new v(P(typeof e, "object", t));
}, M.typeOf.bool = function(t, e) {
	if ("boolean" != typeof e) throw new v(P(typeof e, "boolean", t));
}, M.typeOf.bigint = function(t, e) {
	if ("bigint" != typeof e) throw new v(P(typeof e, "bigint", t));
}, M.typeOf.number.equals = function(t, e, n, r) {
	if (M.typeOf.number(t, n), M.typeOf.number(e, r), n !== r) throw new v(`${t} must be equal to ${e}, the actual values are ${n} and ${r}`);
};
var C = s(a((t, e) => {
	var n = function(t) {
		null == t && (t = (/* @__PURE__ */ new Date()).getTime()), this.N = 624, this.M = 397, this.MATRIX_A = 2567483615, this.UPPER_MASK = 2147483648, this.LOWER_MASK = 2147483647, this.mt = new Array(this.N), this.mti = this.N + 1, t.constructor == Array ? this.init_by_array(t, t.length) : this.init_seed(t);
	};
	n.prototype.init_seed = function(t) {
		for (this.mt[0] = t >>> 0, this.mti = 1; this.mti < this.N; this.mti++) t = this.mt[this.mti - 1] ^ this.mt[this.mti - 1] >>> 30, this.mt[this.mti] = (1812433253 * ((4294901760 & t) >>> 16) << 16) + 1812433253 * (65535 & t) + this.mti, this.mt[this.mti] >>>= 0;
	}, n.prototype.init_by_array = function(t, e) {
		var n, r, i;
		for (this.init_seed(19650218), n = 1, r = 0, i = this.N > e ? this.N : e; i; i--) {
			var o = this.mt[n - 1] ^ this.mt[n - 1] >>> 30;
			this.mt[n] = (this.mt[n] ^ (1664525 * ((4294901760 & o) >>> 16) << 16) + 1664525 * (65535 & o)) + t[r] + r, this.mt[n] >>>= 0, r++, ++n >= this.N && (this.mt[0] = this.mt[this.N - 1], n = 1), r >= e && (r = 0);
		}
		for (i = this.N - 1; i; i--) o = this.mt[n - 1] ^ this.mt[n - 1] >>> 30, this.mt[n] = (this.mt[n] ^ (1566083941 * ((4294901760 & o) >>> 16) << 16) + 1566083941 * (65535 & o)) - n, this.mt[n] >>>= 0, ++n >= this.N && (this.mt[0] = this.mt[this.N - 1], n = 1);
		this.mt[0] = 2147483648;
	}, n.prototype.random_int = function() {
		var t, e = new Array(0, this.MATRIX_A);
		if (this.mti >= this.N) {
			var n;
			for (this.mti == this.N + 1 && this.init_seed(5489), n = 0; n < this.N - this.M; n++) t = this.mt[n] & this.UPPER_MASK | this.mt[n + 1] & this.LOWER_MASK, this.mt[n] = this.mt[n + this.M] ^ t >>> 1 ^ e[1 & t];
			for (; n < this.N - 1; n++) t = this.mt[n] & this.UPPER_MASK | this.mt[n + 1] & this.LOWER_MASK, this.mt[n] = this.mt[n + (this.M - this.N)] ^ t >>> 1 ^ e[1 & t];
			t = this.mt[this.N - 1] & this.UPPER_MASK | this.mt[0] & this.LOWER_MASK, this.mt[this.N - 1] = this.mt[this.M - 1] ^ t >>> 1 ^ e[1 & t], this.mti = 0;
		}
		return t = this.mt[this.mti++], t ^= t >>> 11, t ^= t << 7 & 2636928640, t ^= t << 15 & 4022730752, (t ^= t >>> 18) >>> 0;
	}, n.prototype.random_int31 = function() {
		return this.random_int() >>> 1;
	}, n.prototype.random_incl = function() {
		return this.random_int() * (1 / 4294967295);
	}, n.prototype.random = function() {
		return this.random_int() * (1 / 4294967296);
	}, n.prototype.random_excl = function() {
		return (this.random_int() + .5) * (1 / 4294967296);
	}, n.prototype.random_long = function() {
		return (67108864 * (this.random_int() >>> 5) + (this.random_int() >>> 6)) * (1 / 9007199254740992);
	}, e.exports = n;
})(), 1);
const q = {
	EPSILON1: .1,
	EPSILON2: .01,
	EPSILON3: .001,
	EPSILON4: 1e-4,
	EPSILON5: 1e-5,
	EPSILON6: 1e-6,
	EPSILON7: 1e-7,
	EPSILON8: 1e-8,
	EPSILON9: 1e-9,
	EPSILON10: 1e-10,
	EPSILON11: 1e-11,
	EPSILON12: 1e-12,
	EPSILON13: 1e-13,
	EPSILON14: 1e-14,
	EPSILON15: 1e-15,
	EPSILON16: 1e-16,
	EPSILON17: 1e-17,
	EPSILON18: 1e-18,
	EPSILON19: 1e-19,
	EPSILON20: 1e-20,
	EPSILON21: 1e-21,
	GRAVITATIONALPARAMETER: 3986004418e5,
	SOLAR_RADIUS: 6955e5,
	LUNAR_RADIUS: 1737400,
	SIXTY_FOUR_KILOBYTES: 65536,
	FOUR_GIGABYTES: 4294967296
};
q.sign = Math.sign ?? function(t) {
	return 0 === (t = +t) || t != t ? t : t > 0 ? 1 : -1;
}, q.signNotZero = function(t) {
	return t < 0 ? -1 : 1;
}, q.toSNorm = function(t, e) {
	return e = e ?? 255, Math.round((.5 * q.clamp(t, -1, 1) + .5) * e);
}, q.fromSNorm = function(t, e) {
	return e = e ?? 255, q.clamp(t, 0, e) / e * 2 - 1;
}, q.normalize = function(t, e, n) {
	return 0 === (n = Math.max(n - e, 0)) ? 0 : q.clamp((t - e) / n, 0, 1);
}, q.sinh = Math.sinh ?? function(t) {
	return (Math.exp(t) - Math.exp(-t)) / 2;
}, q.cosh = Math.cosh ?? function(t) {
	return (Math.exp(t) + Math.exp(-t)) / 2;
}, q.lerp = function(t, e, n) {
	return (1 - n) * t + n * e;
}, q.smoothDamp = function(t, e, n, r = 0, i = Number.POSITIVE_INFINITY, o = 1e-4, a = {}) {
	M.typeOf.number("p", t), M.typeOf.number("q", e), M.typeOf.number("velocity", n), M.typeOf.number.greaterThanOrEquals("deltaTime", r, 0), M.typeOf.number.greaterThanOrEquals("maximumSpeed", i, 0), M.typeOf.number.greaterThanOrEquals("smoothTime", o, 1e-4), M.typeOf.object("result", a);
	const s = 2 / (o = Math.max(1e-4, o)), u = s * r, c = 1 / (1 + u + .48 * u * u + .235 * u * u * u), l = i * o;
	let h = t - e;
	h = q.clamp(h, -l, l);
	const f = t - h, p = (n + s * h) * r;
	return n = (n - s * p) * c, a.value = f + (h + p) * c, a.velocity = n, a;
}, q.PI = Math.PI, q.ONE_OVER_PI = 1 / Math.PI, q.PI_OVER_TWO = Math.PI / 2, q.PI_OVER_THREE = Math.PI / 3, q.PI_OVER_FOUR = Math.PI / 4, q.PI_OVER_SIX = Math.PI / 6, q.THREE_PI_OVER_TWO = 3 * Math.PI / 2, q.TWO_PI = 2 * Math.PI, q.ONE_OVER_TWO_PI = 1 / (2 * Math.PI), q.RADIANS_PER_DEGREE = Math.PI / 180, q.DEGREES_PER_RADIAN = 180 / Math.PI, q.RADIANS_PER_ARCSECOND = q.RADIANS_PER_DEGREE / 3600, q.toRadians = function(t) {
	if (!N(t)) throw new v("degrees is required.");
	return t * q.RADIANS_PER_DEGREE;
}, q.toDegrees = function(t) {
	if (!N(t)) throw new v("radians is required.");
	return t * q.DEGREES_PER_RADIAN;
}, q.convertLongitudeRange = function(t) {
	if (!N(t)) throw new v("angle is required.");
	const e = q.TWO_PI, n = t - Math.floor(t / e) * e;
	return n < -Math.PI ? n + e : n >= Math.PI ? n - e : n;
}, q.clampToLatitudeRange = function(t) {
	if (!N(t)) throw new v("angle is required.");
	return q.clamp(t, -1 * q.PI_OVER_TWO, q.PI_OVER_TWO);
}, q.negativePiToPi = function(t) {
	if (!N(t)) throw new v("angle is required.");
	return t >= -q.PI && t <= q.PI ? t : q.zeroToTwoPi(t + q.PI) - q.PI;
}, q.zeroToTwoPi = function(t) {
	if (!N(t)) throw new v("angle is required.");
	if (t >= 0 && t <= q.TWO_PI) return t;
	const e = q.mod(t, q.TWO_PI);
	return Math.abs(e) < q.EPSILON14 && Math.abs(t) > q.EPSILON14 ? q.TWO_PI : e;
}, q.mod = function(t, e) {
	if (!N(t)) throw new v("m is required.");
	if (!N(e)) throw new v("n is required.");
	if (0 === e) throw new v("divisor cannot be 0.");
	return q.sign(t) === q.sign(e) && Math.abs(t) < Math.abs(e) ? t : (t % e + e) % e;
}, q.equalsEpsilon = function(t, e, n, r) {
	if (!N(t)) throw new v("left is required.");
	if (!N(e)) throw new v("right is required.");
	n = n ?? 0, r = r ?? n;
	const i = Math.abs(t - e);
	return i <= r || i <= n * Math.max(Math.abs(t), Math.abs(e));
}, q.lessThan = function(t, e, n) {
	if (!N(t)) throw new v("first is required.");
	if (!N(e)) throw new v("second is required.");
	if (!N(n)) throw new v("absoluteEpsilon is required.");
	return t - e < -n;
}, q.lessThanOrEquals = function(t, e, n) {
	if (!N(t)) throw new v("first is required.");
	if (!N(e)) throw new v("second is required.");
	if (!N(n)) throw new v("absoluteEpsilon is required.");
	return t - e < n;
}, q.greaterThan = function(t, e, n) {
	if (!N(t)) throw new v("first is required.");
	if (!N(e)) throw new v("second is required.");
	if (!N(n)) throw new v("absoluteEpsilon is required.");
	return t - e > n;
}, q.greaterThanOrEquals = function(t, e, n) {
	if (!N(t)) throw new v("first is required.");
	if (!N(e)) throw new v("second is required.");
	if (!N(n)) throw new v("absoluteEpsilon is required.");
	return t - e > -n;
};
const L = [1];
q.factorial = function(t) {
	if ("number" != typeof t || t < 0) throw new v("A number greater than or equal to 0 is required.");
	const e = L.length;
	if (t >= e) {
		let n = L[e - 1];
		for (let r = e; r <= t; r++) {
			const t = n * r;
			L.push(t), n = t;
		}
	}
	return L[t];
}, q.incrementWrap = function(t, e, n) {
	if (n = n ?? 0, !N(t)) throw new v("n is required.");
	if (e <= n) throw new v("maximumValue must be greater than minimumValue.");
	return ++t > e && (t = n), t;
}, q.isPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 4294967295) throw new v("A number between 0 and (2^32)-1 is required.");
	return 0 !== t && !(t & t - 1);
}, q.nextPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 2147483648) throw new v("A number between 0 and 2^31 is required.");
	return --t, t |= t >> 1, t |= t >> 2, t |= t >> 4, t |= t >> 8, t |= t >> 16, ++t;
}, q.previousPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 4294967295) throw new v("A number between 0 and (2^32)-1 is required.");
	return t |= t >> 1, t |= t >> 2, t |= t >> 4, t |= t >> 8, t |= t >> 16, ((t |= t >> 32) >>> 0) - (t >>> 1);
}, q.clamp = function(t, e, n) {
	return M.typeOf.number("value", t), M.typeOf.number("min", e), M.typeOf.number("max", n), t < e ? e : t > n ? n : t;
};
let U = new C.default();
q.setRandomNumberSeed = function(t) {
	if (!N(t)) throw new v("seed is required.");
	U = new C.default(t);
}, q.nextRandomNumber = function() {
	return U.random();
}, q.randomBetween = function(t, e) {
	return q.nextRandomNumber() * (e - t) + t;
}, q.acosClamped = function(t) {
	if (!N(t)) throw new v("value is required.");
	return Math.acos(q.clamp(t, -1, 1));
}, q.asinClamped = function(t) {
	if (!N(t)) throw new v("value is required.");
	return Math.asin(q.clamp(t, -1, 1));
}, q.chordLength = function(t, e) {
	if (!N(t)) throw new v("angle is required.");
	if (!N(e)) throw new v("radius is required.");
	return 2 * e * Math.sin(.5 * t);
}, q.logBase = function(t, e) {
	if (!N(t)) throw new v("number is required.");
	if (!N(e)) throw new v("base is required.");
	return Math.log(t) / Math.log(e);
}, q.cbrt = Math.cbrt ?? function(t) {
	const e = Math.pow(Math.abs(t), 1 / 3);
	return t < 0 ? -e : e;
}, q.log2 = Math.log2 ?? function(t) {
	return Math.log(t) * Math.LOG2E;
}, q.fog = function(t, e) {
	const n = t * e;
	return 1 - Math.exp(-n * n);
}, q.fastApproximateAtan = function(t) {
	return M.typeOf.number("x", t), t * (-.1784 * Math.abs(t) - .0663 * t * t + 1.0301);
}, q.fastApproximateAtan2 = function(t, e) {
	let n;
	M.typeOf.number("x", t), M.typeOf.number("y", e);
	let r = Math.abs(t);
	n = Math.abs(e);
	const i = Math.max(r, n);
	n = Math.min(r, n);
	const o = n / i;
	if (isNaN(o)) throw new v("either x or y must be nonzero");
	return r = q.fastApproximateAtan(o), r = Math.abs(e) > Math.abs(t) ? q.PI_OVER_TWO - r : r, r = t < 0 ? q.PI - r : r, r = e < 0 ? -r : r, r;
};
var D = class t {
	constructor(t, e) {
		this.x = t ?? 0, this.y = e ?? 0;
	}
	static fromElements(e, n, r) {
		return N(r) ? (r.x = e, r.y = n, r) : new t(e, n);
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.x = e.x, n.y = e.y, n) : new t(e.x, e.y);
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t.x, e[n] = t.y, e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), r.x = e[n++], r.y = e[n], r;
	}
	static packArray(e, n) {
		M.defined("array", e);
		const r = e.length, i = 2 * r;
		if (N(n)) {
			if (!Array.isArray(n) && n.length !== i) throw new v("If result is a typed array, it must have exactly array.length * 2 elements");
			n.length !== i && (n.length = i);
		} else n = new Array(i);
		for (let o = 0; o < r; ++o) t.pack(e[o], n, 2 * o);
		return n;
	}
	static unpackArray(e, n) {
		if (M.defined("array", e), M.typeOf.number.greaterThanOrEquals("array.length", e.length, 2), e.length % 2 != 0) throw new v("array length must be a multiple of 2.");
		const r = e.length;
		N(n) ? n.length = r / 2 : n = new Array(r / 2);
		for (let i = 0; i < r; i += 2) {
			const r = i / 2;
			n[r] = t.unpack(e, i, n[r]);
		}
		return n;
	}
	static maximumComponent(t) {
		return M.typeOf.object("cartesian", t), Math.max(t.x, t.y);
	}
	static minimumComponent(t) {
		return M.typeOf.object("cartesian", t), Math.min(t.x, t.y);
	}
	static minimumByComponent(t, e, n) {
		return M.typeOf.object("first", t), M.typeOf.object("second", e), M.typeOf.object("result", n), n.x = Math.min(t.x, e.x), n.y = Math.min(t.y, e.y), n;
	}
	static maximumByComponent(t, e, n) {
		return M.typeOf.object("first", t), M.typeOf.object("second", e), M.typeOf.object("result", n), n.x = Math.max(t.x, e.x), n.y = Math.max(t.y, e.y), n;
	}
	static clamp(t, e, n, r) {
		M.typeOf.object("value", t), M.typeOf.object("min", e), M.typeOf.object("max", n), M.typeOf.object("result", r);
		const i = q.clamp(t.x, e.x, n.x), o = q.clamp(t.y, e.y, n.y);
		return r.x = i, r.y = o, r;
	}
	static magnitudeSquared(t) {
		return M.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, n) {
		return M.typeOf.object("left", e), M.typeOf.object("right", n), t.subtract(e, n, z), t.magnitude(z);
	}
	static distanceSquared(e, n) {
		return M.typeOf.object("left", e), M.typeOf.object("right", n), t.subtract(e, n, z), t.magnitudeSquared(z);
	}
	static normalize(e, n) {
		M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = t.magnitude(e);
		if (n.x = e.x / r, n.y = e.y / r, isNaN(n.x) || isNaN(n.y)) throw new v("normalized result is not a number");
		return n;
	}
	static dot(t, e) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), t.x * e.x + t.y * e.y;
	}
	static cross(t, e) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), t.x * e.y - t.y * e.x;
	}
	static multiplyComponents(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x * e.x, n.y = t.y * e.y, n;
	}
	static divideComponents(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x / e.x, n.y = t.y / e.y, n;
	}
	static add(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x + e.x, n.y = t.y + e.y, n;
	}
	static subtract(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x - e.x, n.y = t.y - e.y, n;
	}
	static multiplyByScalar(t, e, n) {
		return M.typeOf.object("cartesian", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n.x = t.x * e, n.y = t.y * e, n;
	}
	static divideByScalar(t, e, n) {
		return M.typeOf.object("cartesian", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n.x = t.x / e, n.y = t.y / e, n;
	}
	static negate(t, e) {
		return M.typeOf.object("cartesian", t), M.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e;
	}
	static abs(t, e) {
		return M.typeOf.object("cartesian", t), M.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e;
	}
	static lerp(e, n, r, i) {
		return M.typeOf.object("start", e), M.typeOf.object("end", n), M.typeOf.number("t", r), M.typeOf.object("result", i), t.multiplyByScalar(n, r, j), i = t.multiplyByScalar(e, 1 - r, i), t.add(j, i, i);
	}
	static angleBetween(e, n) {
		return M.typeOf.object("left", e), M.typeOf.object("right", n), t.normalize(e, F), t.normalize(n, B), q.acosClamped(t.dot(F, B));
	}
	static mostOrthogonalAxis(e, n) {
		M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = t.normalize(e, G);
		return t.abs(r, r), r.x <= r.y ? t.clone(t.UNIT_X, n) : t.clone(t.UNIT_Y, n);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t.x === e.x && t.y === e.y;
	}
	static equalsArray(t, e, n) {
		return t.x === e[n] && t.y === e[n + 1];
	}
	static equalsEpsilon(t, e, n, r) {
		return t === e || N(t) && N(e) && q.equalsEpsilon(t.x, e.x, n, r) && q.equalsEpsilon(t.y, e.y, n, r);
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, n, r) {
		return t.equalsEpsilon(this, e, n, r);
	}
	toString() {
		return `(${this.x}, ${this.y})`;
	}
};
D.fromCartesian3 = D.clone, D.fromCartesian4 = D.clone, D.packedLength = 2, D.fromArray = D.unpack;
const z = new D(), j = new D(), F = new D(), B = new D(), G = new D();
D.ZERO = Object.freeze(new D(0, 0)), D.ONE = Object.freeze(new D(1, 1)), D.UNIT_X = Object.freeze(new D(1, 0)), D.UNIT_Y = Object.freeze(new D(0, 1));
var k = class t {
	constructor(t, e, n) {
		this.x = t ?? 0, this.y = e ?? 0, this.z = n ?? 0;
	}
	static fromSpherical(e, n) {
		M.typeOf.object("spherical", e), N(n) || (n = new t());
		const r = e.clock, i = e.cone, o = e.magnitude ?? 1, a = o * Math.sin(i);
		return n.x = a * Math.cos(r), n.y = a * Math.sin(r), n.z = o * Math.cos(i), n;
	}
	static fromElements(e, n, r, i) {
		return N(i) ? (i.x = e, i.y = n, i.z = r, i) : new t(e, n, r);
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.x = e.x, n.y = e.y, n.z = e.z, n) : new t(e.x, e.y, e.z);
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t.x, e[n++] = t.y, e[n] = t.z, e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), r.x = e[n++], r.y = e[n++], r.z = e[n], r;
	}
	static packArray(e, n) {
		M.defined("array", e);
		const r = e.length, i = 3 * r;
		if (N(n)) {
			if (!Array.isArray(n) && n.length !== i) throw new v("If result is a typed array, it must have exactly array.length * 3 elements");
			n.length !== i && (n.length = i);
		} else n = new Array(i);
		for (let o = 0; o < r; ++o) t.pack(e[o], n, 3 * o);
		return n;
	}
	static unpackArray(e, n) {
		if (M.defined("array", e), M.typeOf.number.greaterThanOrEquals("array.length", e.length, 3), e.length % 3 != 0) throw new v("array length must be a multiple of 3.");
		const r = e.length;
		N(n) ? n.length = r / 3 : n = new Array(r / 3);
		for (let i = 0; i < r; i += 3) {
			const r = i / 3;
			n[r] = t.unpack(e, i, n[r]);
		}
		return n;
	}
	static maximumComponent(t) {
		return M.typeOf.object("cartesian", t), Math.max(t.x, t.y, t.z);
	}
	static minimumComponent(t) {
		return M.typeOf.object("cartesian", t), Math.min(t.x, t.y, t.z);
	}
	static minimumByComponent(t, e, n) {
		return M.typeOf.object("first", t), M.typeOf.object("second", e), M.typeOf.object("result", n), n.x = Math.min(t.x, e.x), n.y = Math.min(t.y, e.y), n.z = Math.min(t.z, e.z), n;
	}
	static maximumByComponent(t, e, n) {
		return M.typeOf.object("first", t), M.typeOf.object("second", e), M.typeOf.object("result", n), n.x = Math.max(t.x, e.x), n.y = Math.max(t.y, e.y), n.z = Math.max(t.z, e.z), n;
	}
	static clamp(t, e, n, r) {
		M.typeOf.object("value", t), M.typeOf.object("min", e), M.typeOf.object("max", n), M.typeOf.object("result", r);
		const i = q.clamp(t.x, e.x, n.x), o = q.clamp(t.y, e.y, n.y), a = q.clamp(t.z, e.z, n.z);
		return r.x = i, r.y = o, r.z = a, r;
	}
	static magnitudeSquared(t) {
		return M.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y + t.z * t.z;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, n) {
		return M.typeOf.object("left", e), M.typeOf.object("right", n), t.subtract(e, n, W), t.magnitude(W);
	}
	static distanceSquared(e, n) {
		return M.typeOf.object("left", e), M.typeOf.object("right", n), t.subtract(e, n, W), t.magnitudeSquared(W);
	}
	static normalize(e, n) {
		M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = t.magnitude(e);
		if (n.x = e.x / r, n.y = e.y / r, n.z = e.z / r, isNaN(n.x) || isNaN(n.y) || isNaN(n.z)) throw new v("normalized result is not a number");
		return n;
	}
	static dot(t, e) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z;
	}
	static multiplyComponents(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x * e.x, n.y = t.y * e.y, n.z = t.z * e.z, n;
	}
	static divideComponents(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x / e.x, n.y = t.y / e.y, n.z = t.z / e.z, n;
	}
	static add(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x + e.x, n.y = t.y + e.y, n.z = t.z + e.z, n;
	}
	static subtract(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x - e.x, n.y = t.y - e.y, n.z = t.z - e.z, n;
	}
	static multiplyByScalar(t, e, n) {
		return M.typeOf.object("cartesian", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n.x = t.x * e, n.y = t.y * e, n.z = t.z * e, n;
	}
	static divideByScalar(t, e, n) {
		return M.typeOf.object("cartesian", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n.x = t.x / e, n.y = t.y / e, n.z = t.z / e, n;
	}
	static negate(t, e) {
		return M.typeOf.object("cartesian", t), M.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e;
	}
	static abs(t, e) {
		return M.typeOf.object("cartesian", t), M.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e.z = Math.abs(t.z), e;
	}
	static lerp(e, n, r, i) {
		return M.typeOf.object("start", e), M.typeOf.object("end", n), M.typeOf.number("t", r), M.typeOf.object("result", i), t.multiplyByScalar(n, r, H), i = t.multiplyByScalar(e, 1 - r, i), t.add(H, i, i);
	}
	static angleBetween(e, n) {
		M.typeOf.object("left", e), M.typeOf.object("right", n), t.normalize(e, V), t.normalize(n, X);
		const r = t.dot(V, X), i = t.magnitude(t.cross(V, X, V));
		return Math.atan2(i, r);
	}
	static mostOrthogonalAxis(e, n) {
		M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = t.normalize(e, Y);
		return t.abs(r, r), r.x <= r.y ? r.x <= r.z ? t.clone(t.UNIT_X, n) : t.clone(t.UNIT_Z, n) : r.y <= r.z ? t.clone(t.UNIT_Y, n) : t.clone(t.UNIT_Z, n);
	}
	static projectVector(e, n, r) {
		M.defined("a", e), M.defined("b", n), M.defined("result", r);
		const i = t.dot(e, n) / t.dot(n, n);
		return t.multiplyByScalar(n, i, r);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t.x === e.x && t.y === e.y && t.z === e.z;
	}
	static equalsArray(t, e, n) {
		return t.x === e[n] && t.y === e[n + 1] && t.z === e[n + 2];
	}
	static equalsEpsilon(t, e, n, r) {
		return t === e || N(t) && N(e) && q.equalsEpsilon(t.x, e.x, n, r) && q.equalsEpsilon(t.y, e.y, n, r) && q.equalsEpsilon(t.z, e.z, n, r);
	}
	static cross(t, e, n) {
		M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n);
		const r = t.x, i = t.y, o = t.z, a = e.x, s = e.y, u = e.z, c = i * u - o * s, l = o * a - r * u, h = r * s - i * a;
		return n.x = c, n.y = l, n.z = h, n;
	}
	static midpoint(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = .5 * (t.x + e.x), n.y = .5 * (t.y + e.y), n.z = .5 * (t.z + e.z), n;
	}
	static fromDegrees(e, n, r, i, o) {
		return M.typeOf.number("longitude", e), M.typeOf.number("latitude", n), e = q.toRadians(e), n = q.toRadians(n), t.fromRadians(e, n, r, i, o);
	}
	static fromRadians(e, n, r, i, o) {
		M.typeOf.number("longitude", e), M.typeOf.number("latitude", n), r = r ?? 0;
		const a = N(i) ? i.radiiSquared : t._ellipsoidRadiiSquared, s = Math.cos(n);
		$.x = s * Math.cos(e), $.y = s * Math.sin(e), $.z = Math.sin(n), $ = t.normalize($, $), t.multiplyComponents(a, $, Z);
		const u = Math.sqrt(t.dot($, Z));
		return Z = t.divideByScalar(Z, u, Z), $ = t.multiplyByScalar($, r, $), N(o) || (o = new t()), t.add(Z, $, o);
	}
	static fromDegreesArray(e, n, r) {
		if (M.defined("coordinates", e), e.length < 2 || e.length % 2 != 0) throw new v("the number of coordinates must be a multiple of 2 and at least 2");
		const i = e.length;
		N(r) ? r.length = i / 2 : r = new Array(i / 2);
		for (let o = 0; o < i; o += 2) {
			const i = e[o], a = e[o + 1], s = o / 2;
			r[s] = t.fromDegrees(i, a, 0, n, r[s]);
		}
		return r;
	}
	static fromRadiansArray(e, n, r) {
		if (M.defined("coordinates", e), e.length < 2 || e.length % 2 != 0) throw new v("the number of coordinates must be a multiple of 2 and at least 2");
		const i = e.length;
		N(r) ? r.length = i / 2 : r = new Array(i / 2);
		for (let o = 0; o < i; o += 2) {
			const i = e[o], a = e[o + 1], s = o / 2;
			r[s] = t.fromRadians(i, a, 0, n, r[s]);
		}
		return r;
	}
	static fromDegreesArrayHeights(e, n, r) {
		if (M.defined("coordinates", e), e.length < 3 || e.length % 3 != 0) throw new v("the number of coordinates must be a multiple of 3 and at least 3");
		const i = e.length;
		N(r) ? r.length = i / 3 : r = new Array(i / 3);
		for (let o = 0; o < i; o += 3) {
			const i = e[o], a = e[o + 1], s = e[o + 2], u = o / 3;
			r[u] = t.fromDegrees(i, a, s, n, r[u]);
		}
		return r;
	}
	static fromRadiansArrayHeights(e, n, r) {
		if (M.defined("coordinates", e), e.length < 3 || e.length % 3 != 0) throw new v("the number of coordinates must be a multiple of 3 and at least 3");
		const i = e.length;
		N(r) ? r.length = i / 3 : r = new Array(i / 3);
		for (let o = 0; o < i; o += 3) {
			const i = e[o], a = e[o + 1], s = e[o + 2], u = o / 3;
			r[u] = t.fromRadians(i, a, s, n, r[u]);
		}
		return r;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, n, r) {
		return t.equalsEpsilon(this, e, n, r);
	}
	toString() {
		return `(${this.x}, ${this.y}, ${this.z})`;
	}
};
k.fromCartesian4 = k.clone, k.packedLength = 3, k.fromArray = k.unpack;
const W = new k(), H = new k(), V = new k(), X = new k(), Y = new k();
let $ = new k(), Z = new k();
k._ellipsoidRadiiSquared = new k(40680631590769, 40680631590769, 40408299984661.445), k.ZERO = Object.freeze(new k(0, 0, 0)), k.ONE = Object.freeze(new k(1, 1, 1)), k.UNIT_X = Object.freeze(new k(1, 0, 0)), k.UNIT_Y = Object.freeze(new k(0, 1, 0)), k.UNIT_Z = Object.freeze(new k(0, 0, 1));
const Q = {
	DEPTH_BUFFER_BIT: 256,
	STENCIL_BUFFER_BIT: 1024,
	COLOR_BUFFER_BIT: 16384,
	POINTS: 0,
	LINES: 1,
	LINE_LOOP: 2,
	LINE_STRIP: 3,
	TRIANGLES: 4,
	TRIANGLE_STRIP: 5,
	TRIANGLE_FAN: 6,
	ZERO: 0,
	ONE: 1,
	SRC_COLOR: 768,
	ONE_MINUS_SRC_COLOR: 769,
	SRC_ALPHA: 770,
	ONE_MINUS_SRC_ALPHA: 771,
	DST_ALPHA: 772,
	ONE_MINUS_DST_ALPHA: 773,
	DST_COLOR: 774,
	ONE_MINUS_DST_COLOR: 775,
	SRC_ALPHA_SATURATE: 776,
	FUNC_ADD: 32774,
	BLEND_EQUATION: 32777,
	BLEND_EQUATION_RGB: 32777,
	BLEND_EQUATION_ALPHA: 34877,
	FUNC_SUBTRACT: 32778,
	FUNC_REVERSE_SUBTRACT: 32779,
	BLEND_DST_RGB: 32968,
	BLEND_SRC_RGB: 32969,
	BLEND_DST_ALPHA: 32970,
	BLEND_SRC_ALPHA: 32971,
	CONSTANT_COLOR: 32769,
	ONE_MINUS_CONSTANT_COLOR: 32770,
	CONSTANT_ALPHA: 32771,
	ONE_MINUS_CONSTANT_ALPHA: 32772,
	BLEND_COLOR: 32773,
	ARRAY_BUFFER: 34962,
	ELEMENT_ARRAY_BUFFER: 34963,
	ARRAY_BUFFER_BINDING: 34964,
	ELEMENT_ARRAY_BUFFER_BINDING: 34965,
	STREAM_DRAW: 35040,
	STATIC_DRAW: 35044,
	DYNAMIC_DRAW: 35048,
	BUFFER_SIZE: 34660,
	BUFFER_USAGE: 34661,
	CURRENT_VERTEX_ATTRIB: 34342,
	FRONT: 1028,
	BACK: 1029,
	FRONT_AND_BACK: 1032,
	CULL_FACE: 2884,
	BLEND: 3042,
	DITHER: 3024,
	STENCIL_TEST: 2960,
	DEPTH_TEST: 2929,
	SCISSOR_TEST: 3089,
	POLYGON_OFFSET_FILL: 32823,
	SAMPLE_ALPHA_TO_COVERAGE: 32926,
	SAMPLE_COVERAGE: 32928,
	NO_ERROR: 0,
	INVALID_ENUM: 1280,
	INVALID_VALUE: 1281,
	INVALID_OPERATION: 1282,
	OUT_OF_MEMORY: 1285,
	CW: 2304,
	CCW: 2305,
	LINE_WIDTH: 2849,
	ALIASED_POINT_SIZE_RANGE: 33901,
	ALIASED_LINE_WIDTH_RANGE: 33902,
	CULL_FACE_MODE: 2885,
	FRONT_FACE: 2886,
	DEPTH_RANGE: 2928,
	DEPTH_WRITEMASK: 2930,
	DEPTH_CLEAR_VALUE: 2931,
	DEPTH_FUNC: 2932,
	STENCIL_CLEAR_VALUE: 2961,
	STENCIL_FUNC: 2962,
	STENCIL_FAIL: 2964,
	STENCIL_PASS_DEPTH_FAIL: 2965,
	STENCIL_PASS_DEPTH_PASS: 2966,
	STENCIL_REF: 2967,
	STENCIL_VALUE_MASK: 2963,
	STENCIL_WRITEMASK: 2968,
	STENCIL_BACK_FUNC: 34816,
	STENCIL_BACK_FAIL: 34817,
	STENCIL_BACK_PASS_DEPTH_FAIL: 34818,
	STENCIL_BACK_PASS_DEPTH_PASS: 34819,
	STENCIL_BACK_REF: 36003,
	STENCIL_BACK_VALUE_MASK: 36004,
	STENCIL_BACK_WRITEMASK: 36005,
	VIEWPORT: 2978,
	SCISSOR_BOX: 3088,
	COLOR_CLEAR_VALUE: 3106,
	COLOR_WRITEMASK: 3107,
	UNPACK_ALIGNMENT: 3317,
	PACK_ALIGNMENT: 3333,
	MAX_TEXTURE_SIZE: 3379,
	MAX_VIEWPORT_DIMS: 3386,
	SUBPIXEL_BITS: 3408,
	RED_BITS: 3410,
	GREEN_BITS: 3411,
	BLUE_BITS: 3412,
	ALPHA_BITS: 3413,
	DEPTH_BITS: 3414,
	STENCIL_BITS: 3415,
	POLYGON_OFFSET_UNITS: 10752,
	POLYGON_OFFSET_FACTOR: 32824,
	TEXTURE_BINDING_2D: 32873,
	SAMPLE_BUFFERS: 32936,
	SAMPLES: 32937,
	SAMPLE_COVERAGE_VALUE: 32938,
	SAMPLE_COVERAGE_INVERT: 32939,
	COMPRESSED_TEXTURE_FORMATS: 34467,
	DONT_CARE: 4352,
	FASTEST: 4353,
	NICEST: 4354,
	GENERATE_MIPMAP_HINT: 33170,
	BYTE: 5120,
	UNSIGNED_BYTE: 5121,
	SHORT: 5122,
	UNSIGNED_SHORT: 5123,
	INT: 5124,
	UNSIGNED_INT: 5125,
	FLOAT: 5126,
	DEPTH_COMPONENT: 6402,
	ALPHA: 6406,
	RGB: 6407,
	RGBA: 6408,
	LUMINANCE: 6409,
	LUMINANCE_ALPHA: 6410,
	UNSIGNED_SHORT_4_4_4_4: 32819,
	UNSIGNED_SHORT_5_5_5_1: 32820,
	UNSIGNED_SHORT_5_6_5: 33635,
	FRAGMENT_SHADER: 35632,
	VERTEX_SHADER: 35633,
	MAX_VERTEX_ATTRIBS: 34921,
	MAX_VERTEX_UNIFORM_VECTORS: 36347,
	MAX_VARYING_VECTORS: 36348,
	MAX_COMBINED_TEXTURE_IMAGE_UNITS: 35661,
	MAX_VERTEX_TEXTURE_IMAGE_UNITS: 35660,
	MAX_TEXTURE_IMAGE_UNITS: 34930,
	MAX_FRAGMENT_UNIFORM_VECTORS: 36349,
	SHADER_TYPE: 35663,
	DELETE_STATUS: 35712,
	LINK_STATUS: 35714,
	VALIDATE_STATUS: 35715,
	ATTACHED_SHADERS: 35717,
	ACTIVE_UNIFORMS: 35718,
	ACTIVE_ATTRIBUTES: 35721,
	SHADING_LANGUAGE_VERSION: 35724,
	CURRENT_PROGRAM: 35725,
	NEVER: 512,
	LESS: 513,
	EQUAL: 514,
	LEQUAL: 515,
	GREATER: 516,
	NOTEQUAL: 517,
	GEQUAL: 518,
	ALWAYS: 519,
	KEEP: 7680,
	REPLACE: 7681,
	INCR: 7682,
	DECR: 7683,
	INVERT: 5386,
	INCR_WRAP: 34055,
	DECR_WRAP: 34056,
	VENDOR: 7936,
	RENDERER: 7937,
	VERSION: 7938,
	NEAREST: 9728,
	LINEAR: 9729,
	NEAREST_MIPMAP_NEAREST: 9984,
	LINEAR_MIPMAP_NEAREST: 9985,
	NEAREST_MIPMAP_LINEAR: 9986,
	LINEAR_MIPMAP_LINEAR: 9987,
	TEXTURE_MAG_FILTER: 10240,
	TEXTURE_MIN_FILTER: 10241,
	TEXTURE_WRAP_S: 10242,
	TEXTURE_WRAP_T: 10243,
	TEXTURE_2D: 3553,
	TEXTURE: 5890,
	TEXTURE_CUBE_MAP: 34067,
	TEXTURE_BINDING_CUBE_MAP: 34068,
	TEXTURE_CUBE_MAP_POSITIVE_X: 34069,
	TEXTURE_CUBE_MAP_NEGATIVE_X: 34070,
	TEXTURE_CUBE_MAP_POSITIVE_Y: 34071,
	TEXTURE_CUBE_MAP_NEGATIVE_Y: 34072,
	TEXTURE_CUBE_MAP_POSITIVE_Z: 34073,
	TEXTURE_CUBE_MAP_NEGATIVE_Z: 34074,
	MAX_CUBE_MAP_TEXTURE_SIZE: 34076,
	TEXTURE0: 33984,
	TEXTURE1: 33985,
	TEXTURE2: 33986,
	TEXTURE3: 33987,
	TEXTURE4: 33988,
	TEXTURE5: 33989,
	TEXTURE6: 33990,
	TEXTURE7: 33991,
	TEXTURE8: 33992,
	TEXTURE9: 33993,
	TEXTURE10: 33994,
	TEXTURE11: 33995,
	TEXTURE12: 33996,
	TEXTURE13: 33997,
	TEXTURE14: 33998,
	TEXTURE15: 33999,
	TEXTURE16: 34e3,
	TEXTURE17: 34001,
	TEXTURE18: 34002,
	TEXTURE19: 34003,
	TEXTURE20: 34004,
	TEXTURE21: 34005,
	TEXTURE22: 34006,
	TEXTURE23: 34007,
	TEXTURE24: 34008,
	TEXTURE25: 34009,
	TEXTURE26: 34010,
	TEXTURE27: 34011,
	TEXTURE28: 34012,
	TEXTURE29: 34013,
	TEXTURE30: 34014,
	TEXTURE31: 34015,
	ACTIVE_TEXTURE: 34016,
	REPEAT: 10497,
	CLAMP_TO_EDGE: 33071,
	MIRRORED_REPEAT: 33648,
	FLOAT_VEC2: 35664,
	FLOAT_VEC3: 35665,
	FLOAT_VEC4: 35666,
	INT_VEC2: 35667,
	INT_VEC3: 35668,
	INT_VEC4: 35669,
	BOOL: 35670,
	BOOL_VEC2: 35671,
	BOOL_VEC3: 35672,
	BOOL_VEC4: 35673,
	FLOAT_MAT2: 35674,
	FLOAT_MAT3: 35675,
	FLOAT_MAT4: 35676,
	SAMPLER_2D: 35678,
	SAMPLER_CUBE: 35680,
	VERTEX_ATTRIB_ARRAY_ENABLED: 34338,
	VERTEX_ATTRIB_ARRAY_SIZE: 34339,
	VERTEX_ATTRIB_ARRAY_STRIDE: 34340,
	VERTEX_ATTRIB_ARRAY_TYPE: 34341,
	VERTEX_ATTRIB_ARRAY_NORMALIZED: 34922,
	VERTEX_ATTRIB_ARRAY_POINTER: 34373,
	VERTEX_ATTRIB_ARRAY_BUFFER_BINDING: 34975,
	IMPLEMENTATION_COLOR_READ_TYPE: 35738,
	IMPLEMENTATION_COLOR_READ_FORMAT: 35739,
	COMPILE_STATUS: 35713,
	LOW_FLOAT: 36336,
	MEDIUM_FLOAT: 36337,
	HIGH_FLOAT: 36338,
	LOW_INT: 36339,
	MEDIUM_INT: 36340,
	HIGH_INT: 36341,
	FRAMEBUFFER: 36160,
	RENDERBUFFER: 36161,
	RGBA4: 32854,
	RGB5_A1: 32855,
	RGB565: 36194,
	DEPTH_COMPONENT16: 33189,
	STENCIL_INDEX: 6401,
	STENCIL_INDEX8: 36168,
	DEPTH_STENCIL: 34041,
	RENDERBUFFER_WIDTH: 36162,
	RENDERBUFFER_HEIGHT: 36163,
	RENDERBUFFER_INTERNAL_FORMAT: 36164,
	RENDERBUFFER_RED_SIZE: 36176,
	RENDERBUFFER_GREEN_SIZE: 36177,
	RENDERBUFFER_BLUE_SIZE: 36178,
	RENDERBUFFER_ALPHA_SIZE: 36179,
	RENDERBUFFER_DEPTH_SIZE: 36180,
	RENDERBUFFER_STENCIL_SIZE: 36181,
	FRAMEBUFFER_ATTACHMENT_OBJECT_TYPE: 36048,
	FRAMEBUFFER_ATTACHMENT_OBJECT_NAME: 36049,
	FRAMEBUFFER_ATTACHMENT_TEXTURE_LEVEL: 36050,
	FRAMEBUFFER_ATTACHMENT_TEXTURE_CUBE_MAP_FACE: 36051,
	COLOR_ATTACHMENT0: 36064,
	DEPTH_ATTACHMENT: 36096,
	STENCIL_ATTACHMENT: 36128,
	DEPTH_STENCIL_ATTACHMENT: 33306,
	NONE: 0,
	FRAMEBUFFER_COMPLETE: 36053,
	FRAMEBUFFER_INCOMPLETE_ATTACHMENT: 36054,
	FRAMEBUFFER_INCOMPLETE_MISSING_ATTACHMENT: 36055,
	FRAMEBUFFER_INCOMPLETE_DIMENSIONS: 36057,
	FRAMEBUFFER_UNSUPPORTED: 36061,
	FRAMEBUFFER_BINDING: 36006,
	RENDERBUFFER_BINDING: 36007,
	MAX_RENDERBUFFER_SIZE: 34024,
	INVALID_FRAMEBUFFER_OPERATION: 1286,
	UNPACK_FLIP_Y_WEBGL: 37440,
	UNPACK_PREMULTIPLY_ALPHA_WEBGL: 37441,
	CONTEXT_LOST_WEBGL: 37442,
	UNPACK_COLORSPACE_CONVERSION_WEBGL: 37443,
	BROWSER_DEFAULT_WEBGL: 37444,
	COMPRESSED_RGB_S3TC_DXT1_EXT: 33776,
	COMPRESSED_RGBA_S3TC_DXT1_EXT: 33777,
	COMPRESSED_RGBA_S3TC_DXT3_EXT: 33778,
	COMPRESSED_RGBA_S3TC_DXT5_EXT: 33779,
	COMPRESSED_RGB_PVRTC_4BPPV1_IMG: 35840,
	COMPRESSED_RGB_PVRTC_2BPPV1_IMG: 35841,
	COMPRESSED_RGBA_PVRTC_4BPPV1_IMG: 35842,
	COMPRESSED_RGBA_PVRTC_2BPPV1_IMG: 35843,
	COMPRESSED_RGBA_ASTC_4x4_WEBGL: 37808,
	COMPRESSED_RGB_ETC1_WEBGL: 36196,
	COMPRESSED_RGBA_BPTC_UNORM: 36492,
	HALF_FLOAT_OES: 36193,
	DOUBLE: 5130,
	READ_BUFFER: 3074,
	UNPACK_ROW_LENGTH: 3314,
	UNPACK_SKIP_ROWS: 3315,
	UNPACK_SKIP_PIXELS: 3316,
	PACK_ROW_LENGTH: 3330,
	PACK_SKIP_ROWS: 3331,
	PACK_SKIP_PIXELS: 3332,
	COLOR: 6144,
	DEPTH: 6145,
	STENCIL: 6146,
	RED: 6403,
	RGB8: 32849,
	RGBA8: 32856,
	RGB10_A2: 32857,
	TEXTURE_BINDING_3D: 32874,
	UNPACK_SKIP_IMAGES: 32877,
	UNPACK_IMAGE_HEIGHT: 32878,
	TEXTURE_3D: 32879,
	TEXTURE_WRAP_R: 32882,
	MAX_3D_TEXTURE_SIZE: 32883,
	UNSIGNED_INT_2_10_10_10_REV: 33640,
	MAX_ELEMENTS_VERTICES: 33e3,
	MAX_ELEMENTS_INDICES: 33001,
	TEXTURE_MIN_LOD: 33082,
	TEXTURE_MAX_LOD: 33083,
	TEXTURE_BASE_LEVEL: 33084,
	TEXTURE_MAX_LEVEL: 33085,
	MIN: 32775,
	MAX: 32776,
	DEPTH_COMPONENT24: 33190,
	MAX_TEXTURE_LOD_BIAS: 34045,
	TEXTURE_COMPARE_MODE: 34892,
	TEXTURE_COMPARE_FUNC: 34893,
	CURRENT_QUERY: 34917,
	QUERY_RESULT: 34918,
	QUERY_RESULT_AVAILABLE: 34919,
	STREAM_READ: 35041,
	STREAM_COPY: 35042,
	STATIC_READ: 35045,
	STATIC_COPY: 35046,
	DYNAMIC_READ: 35049,
	DYNAMIC_COPY: 35050,
	MAX_DRAW_BUFFERS: 34852,
	DRAW_BUFFER0: 34853,
	DRAW_BUFFER1: 34854,
	DRAW_BUFFER2: 34855,
	DRAW_BUFFER3: 34856,
	DRAW_BUFFER4: 34857,
	DRAW_BUFFER5: 34858,
	DRAW_BUFFER6: 34859,
	DRAW_BUFFER7: 34860,
	DRAW_BUFFER8: 34861,
	DRAW_BUFFER9: 34862,
	DRAW_BUFFER10: 34863,
	DRAW_BUFFER11: 34864,
	DRAW_BUFFER12: 34865,
	DRAW_BUFFER13: 34866,
	DRAW_BUFFER14: 34867,
	DRAW_BUFFER15: 34868,
	MAX_FRAGMENT_UNIFORM_COMPONENTS: 35657,
	MAX_VERTEX_UNIFORM_COMPONENTS: 35658,
	SAMPLER_3D: 35679,
	SAMPLER_2D_SHADOW: 35682,
	FRAGMENT_SHADER_DERIVATIVE_HINT: 35723,
	PIXEL_PACK_BUFFER: 35051,
	PIXEL_UNPACK_BUFFER: 35052,
	PIXEL_PACK_BUFFER_BINDING: 35053,
	PIXEL_UNPACK_BUFFER_BINDING: 35055,
	FLOAT_MAT2x3: 35685,
	FLOAT_MAT2x4: 35686,
	FLOAT_MAT3x2: 35687,
	FLOAT_MAT3x4: 35688,
	FLOAT_MAT4x2: 35689,
	FLOAT_MAT4x3: 35690,
	SRGB: 35904,
	SRGB8: 35905,
	SRGB8_ALPHA8: 35907,
	COMPARE_REF_TO_TEXTURE: 34894,
	RGBA32F: 34836,
	RGB32F: 34837,
	RGBA16F: 34842,
	RGB16F: 34843,
	VERTEX_ATTRIB_ARRAY_INTEGER: 35069,
	MAX_ARRAY_TEXTURE_LAYERS: 35071,
	MIN_PROGRAM_TEXEL_OFFSET: 35076,
	MAX_PROGRAM_TEXEL_OFFSET: 35077,
	MAX_VARYING_COMPONENTS: 35659,
	TEXTURE_2D_ARRAY: 35866,
	TEXTURE_BINDING_2D_ARRAY: 35869,
	R11F_G11F_B10F: 35898,
	UNSIGNED_INT_10F_11F_11F_REV: 35899,
	RGB9_E5: 35901,
	UNSIGNED_INT_5_9_9_9_REV: 35902,
	TRANSFORM_FEEDBACK_BUFFER_MODE: 35967,
	MAX_TRANSFORM_FEEDBACK_SEPARATE_COMPONENTS: 35968,
	TRANSFORM_FEEDBACK_VARYINGS: 35971,
	TRANSFORM_FEEDBACK_BUFFER_START: 35972,
	TRANSFORM_FEEDBACK_BUFFER_SIZE: 35973,
	TRANSFORM_FEEDBACK_PRIMITIVES_WRITTEN: 35976,
	RASTERIZER_DISCARD: 35977,
	MAX_TRANSFORM_FEEDBACK_INTERLEAVED_COMPONENTS: 35978,
	MAX_TRANSFORM_FEEDBACK_SEPARATE_ATTRIBS: 35979,
	INTERLEAVED_ATTRIBS: 35980,
	SEPARATE_ATTRIBS: 35981,
	TRANSFORM_FEEDBACK_BUFFER: 35982,
	TRANSFORM_FEEDBACK_BUFFER_BINDING: 35983,
	RGBA32UI: 36208,
	RGB32UI: 36209,
	RGBA16UI: 36214,
	RGB16UI: 36215,
	RGBA8UI: 36220,
	RGB8UI: 36221,
	RGBA32I: 36226,
	RGB32I: 36227,
	RGBA16I: 36232,
	RGB16I: 36233,
	RGBA8I: 36238,
	RGB8I: 36239,
	RED_INTEGER: 36244,
	RGB_INTEGER: 36248,
	RGBA_INTEGER: 36249,
	SAMPLER_2D_ARRAY: 36289,
	SAMPLER_2D_ARRAY_SHADOW: 36292,
	SAMPLER_CUBE_SHADOW: 36293,
	UNSIGNED_INT_VEC2: 36294,
	UNSIGNED_INT_VEC3: 36295,
	UNSIGNED_INT_VEC4: 36296,
	INT_SAMPLER_2D: 36298,
	INT_SAMPLER_3D: 36299,
	INT_SAMPLER_CUBE: 36300,
	INT_SAMPLER_2D_ARRAY: 36303,
	UNSIGNED_INT_SAMPLER_2D: 36306,
	UNSIGNED_INT_SAMPLER_3D: 36307,
	UNSIGNED_INT_SAMPLER_CUBE: 36308,
	UNSIGNED_INT_SAMPLER_2D_ARRAY: 36311,
	DEPTH_COMPONENT32F: 36012,
	DEPTH32F_STENCIL8: 36013,
	FLOAT_32_UNSIGNED_INT_24_8_REV: 36269,
	FRAMEBUFFER_ATTACHMENT_COLOR_ENCODING: 33296,
	FRAMEBUFFER_ATTACHMENT_COMPONENT_TYPE: 33297,
	FRAMEBUFFER_ATTACHMENT_RED_SIZE: 33298,
	FRAMEBUFFER_ATTACHMENT_GREEN_SIZE: 33299,
	FRAMEBUFFER_ATTACHMENT_BLUE_SIZE: 33300,
	FRAMEBUFFER_ATTACHMENT_ALPHA_SIZE: 33301,
	FRAMEBUFFER_ATTACHMENT_DEPTH_SIZE: 33302,
	FRAMEBUFFER_ATTACHMENT_STENCIL_SIZE: 33303,
	FRAMEBUFFER_DEFAULT: 33304,
	UNSIGNED_INT_24_8: 34042,
	DEPTH24_STENCIL8: 35056,
	UNSIGNED_NORMALIZED: 35863,
	DRAW_FRAMEBUFFER_BINDING: 36006,
	READ_FRAMEBUFFER: 36008,
	DRAW_FRAMEBUFFER: 36009,
	READ_FRAMEBUFFER_BINDING: 36010,
	RENDERBUFFER_SAMPLES: 36011,
	FRAMEBUFFER_ATTACHMENT_TEXTURE_LAYER: 36052,
	MAX_COLOR_ATTACHMENTS: 36063,
	COLOR_ATTACHMENT1: 36065,
	COLOR_ATTACHMENT2: 36066,
	COLOR_ATTACHMENT3: 36067,
	COLOR_ATTACHMENT4: 36068,
	COLOR_ATTACHMENT5: 36069,
	COLOR_ATTACHMENT6: 36070,
	COLOR_ATTACHMENT7: 36071,
	COLOR_ATTACHMENT8: 36072,
	COLOR_ATTACHMENT9: 36073,
	COLOR_ATTACHMENT10: 36074,
	COLOR_ATTACHMENT11: 36075,
	COLOR_ATTACHMENT12: 36076,
	COLOR_ATTACHMENT13: 36077,
	COLOR_ATTACHMENT14: 36078,
	COLOR_ATTACHMENT15: 36079,
	FRAMEBUFFER_INCOMPLETE_MULTISAMPLE: 36182,
	MAX_SAMPLES: 36183,
	HALF_FLOAT: 5131,
	RG: 33319,
	RG_INTEGER: 33320,
	R8: 33321,
	RG8: 33323,
	R16F: 33325,
	R32F: 33326,
	RG16F: 33327,
	RG32F: 33328,
	R8I: 33329,
	R8UI: 33330,
	R16I: 33331,
	R16UI: 33332,
	R32I: 33333,
	R32UI: 33334,
	RG8I: 33335,
	RG8UI: 33336,
	RG16I: 33337,
	RG16UI: 33338,
	RG32I: 33339,
	RG32UI: 33340,
	VERTEX_ARRAY_BINDING: 34229,
	R8_SNORM: 36756,
	RG8_SNORM: 36757,
	RGB8_SNORM: 36758,
	RGBA8_SNORM: 36759,
	SIGNED_NORMALIZED: 36764,
	COPY_READ_BUFFER: 36662,
	COPY_WRITE_BUFFER: 36663,
	COPY_READ_BUFFER_BINDING: 36662,
	COPY_WRITE_BUFFER_BINDING: 36663,
	UNIFORM_BUFFER: 35345,
	UNIFORM_BUFFER_BINDING: 35368,
	UNIFORM_BUFFER_START: 35369,
	UNIFORM_BUFFER_SIZE: 35370,
	MAX_VERTEX_UNIFORM_BLOCKS: 35371,
	MAX_FRAGMENT_UNIFORM_BLOCKS: 35373,
	MAX_COMBINED_UNIFORM_BLOCKS: 35374,
	MAX_UNIFORM_BUFFER_BINDINGS: 35375,
	MAX_UNIFORM_BLOCK_SIZE: 35376,
	MAX_COMBINED_VERTEX_UNIFORM_COMPONENTS: 35377,
	MAX_COMBINED_FRAGMENT_UNIFORM_COMPONENTS: 35379,
	UNIFORM_BUFFER_OFFSET_ALIGNMENT: 35380,
	ACTIVE_UNIFORM_BLOCKS: 35382,
	UNIFORM_TYPE: 35383,
	UNIFORM_SIZE: 35384,
	UNIFORM_BLOCK_INDEX: 35386,
	UNIFORM_OFFSET: 35387,
	UNIFORM_ARRAY_STRIDE: 35388,
	UNIFORM_MATRIX_STRIDE: 35389,
	UNIFORM_IS_ROW_MAJOR: 35390,
	UNIFORM_BLOCK_BINDING: 35391,
	UNIFORM_BLOCK_DATA_SIZE: 35392,
	UNIFORM_BLOCK_ACTIVE_UNIFORMS: 35394,
	UNIFORM_BLOCK_ACTIVE_UNIFORM_INDICES: 35395,
	UNIFORM_BLOCK_REFERENCED_BY_VERTEX_SHADER: 35396,
	UNIFORM_BLOCK_REFERENCED_BY_FRAGMENT_SHADER: 35398,
	INVALID_INDEX: 4294967295,
	MAX_VERTEX_OUTPUT_COMPONENTS: 37154,
	MAX_FRAGMENT_INPUT_COMPONENTS: 37157,
	MAX_SERVER_WAIT_TIMEOUT: 37137,
	OBJECT_TYPE: 37138,
	SYNC_CONDITION: 37139,
	SYNC_STATUS: 37140,
	SYNC_FLAGS: 37141,
	SYNC_FENCE: 37142,
	SYNC_GPU_COMMANDS_COMPLETE: 37143,
	UNSIGNALED: 37144,
	SIGNALED: 37145,
	ALREADY_SIGNALED: 37146,
	TIMEOUT_EXPIRED: 37147,
	CONDITION_SATISFIED: 37148,
	WAIT_FAILED: 37149,
	SYNC_FLUSH_COMMANDS_BIT: 1,
	VERTEX_ATTRIB_ARRAY_DIVISOR: 35070,
	ANY_SAMPLES_PASSED: 35887,
	ANY_SAMPLES_PASSED_CONSERVATIVE: 36202,
	SAMPLER_BINDING: 35097,
	RGB10_A2UI: 36975,
	INT_2_10_10_10_REV: 36255,
	TRANSFORM_FEEDBACK: 36386,
	TRANSFORM_FEEDBACK_PAUSED: 36387,
	TRANSFORM_FEEDBACK_ACTIVE: 36388,
	TRANSFORM_FEEDBACK_BINDING: 36389,
	COMPRESSED_R11_EAC: 37488,
	COMPRESSED_SIGNED_R11_EAC: 37489,
	COMPRESSED_RG11_EAC: 37490,
	COMPRESSED_SIGNED_RG11_EAC: 37491,
	COMPRESSED_RGB8_ETC2: 37492,
	COMPRESSED_SRGB8_ETC2: 37493,
	COMPRESSED_RGB8_PUNCHTHROUGH_ALPHA1_ETC2: 37494,
	COMPRESSED_SRGB8_PUNCHTHROUGH_ALPHA1_ETC2: 37495,
	COMPRESSED_RGBA8_ETC2_EAC: 37496,
	COMPRESSED_SRGB8_ALPHA8_ETC2_EAC: 37497,
	TEXTURE_IMMUTABLE_FORMAT: 37167,
	MAX_ELEMENT_INDEX: 36203,
	TEXTURE_IMMUTABLE_LEVELS: 33503,
	MAX_TEXTURE_MAX_ANISOTROPY_EXT: 34047
};
Object.freeze(Q);
const K = {
	BYTE: Q.BYTE,
	UNSIGNED_BYTE: Q.UNSIGNED_BYTE,
	SHORT: Q.SHORT,
	UNSIGNED_SHORT: Q.UNSIGNED_SHORT,
	INT: Q.INT,
	UNSIGNED_INT: Q.UNSIGNED_INT,
	FLOAT: Q.FLOAT,
	DOUBLE: Q.DOUBLE,
	getSizeInBytes: function(t) {
		if (!N(t)) throw new v("value is required.");
		switch (t) {
			case K.BYTE: return Int8Array.BYTES_PER_ELEMENT;
			case K.UNSIGNED_BYTE: return Uint8Array.BYTES_PER_ELEMENT;
			case K.SHORT: return Int16Array.BYTES_PER_ELEMENT;
			case K.UNSIGNED_SHORT: return Uint16Array.BYTES_PER_ELEMENT;
			case K.INT: return Int32Array.BYTES_PER_ELEMENT;
			case K.UNSIGNED_INT: return Uint32Array.BYTES_PER_ELEMENT;
			case K.FLOAT: return Float32Array.BYTES_PER_ELEMENT;
			case K.DOUBLE: return Float64Array.BYTES_PER_ELEMENT;
			default: throw new v("componentDatatype is not a valid value.");
		}
	},
	fromTypedArray: function(t) {
		if (t instanceof Int8Array) return K.BYTE;
		if (t instanceof Uint8Array) return K.UNSIGNED_BYTE;
		if (t instanceof Int16Array) return K.SHORT;
		if (t instanceof Uint16Array) return K.UNSIGNED_SHORT;
		if (t instanceof Int32Array) return K.INT;
		if (t instanceof Uint32Array) return K.UNSIGNED_INT;
		if (t instanceof Float32Array) return K.FLOAT;
		if (t instanceof Float64Array) return K.DOUBLE;
		throw new v("array must be an Int8Array, Uint8Array, Int16Array, Uint16Array, Int32Array, Uint32Array, Float32Array, or Float64Array.");
	},
	validate: function(t) {
		return N(t) && (t === K.BYTE || t === K.UNSIGNED_BYTE || t === K.SHORT || t === K.UNSIGNED_SHORT || t === K.INT || t === K.UNSIGNED_INT || t === K.FLOAT || t === K.DOUBLE);
	},
	createTypedArray: function(t, e) {
		if (!N(t)) throw new v("componentDatatype is required.");
		if (!N(e)) throw new v("valuesOrLength is required.");
		switch (t) {
			case K.BYTE: return new Int8Array(e);
			case K.UNSIGNED_BYTE: return new Uint8Array(e);
			case K.SHORT: return new Int16Array(e);
			case K.UNSIGNED_SHORT: return new Uint16Array(e);
			case K.INT: return new Int32Array(e);
			case K.UNSIGNED_INT: return new Uint32Array(e);
			case K.FLOAT: return new Float32Array(e);
			case K.DOUBLE: return new Float64Array(e);
			default: throw new v("componentDatatype is not a valid value.");
		}
	},
	createArrayBufferView: function(t, e, n, r) {
		if (!N(t)) throw new v("componentDatatype is required.");
		if (!N(e)) throw new v("buffer is required.");
		switch (n = n ?? 0, r = r ?? (e.byteLength - n) / K.getSizeInBytes(t), t) {
			case K.BYTE: return new Int8Array(e, n, r);
			case K.UNSIGNED_BYTE: return new Uint8Array(e, n, r);
			case K.SHORT: return new Int16Array(e, n, r);
			case K.UNSIGNED_SHORT: return new Uint16Array(e, n, r);
			case K.INT: return new Int32Array(e, n, r);
			case K.UNSIGNED_INT: return new Uint32Array(e, n, r);
			case K.FLOAT: return new Float32Array(e, n, r);
			case K.DOUBLE: return new Float64Array(e, n, r);
			default: throw new v("componentDatatype is not a valid value.");
		}
	},
	fromName: function(t) {
		switch (t) {
			case "BYTE": return K.BYTE;
			case "UNSIGNED_BYTE": return K.UNSIGNED_BYTE;
			case "SHORT": return K.SHORT;
			case "UNSIGNED_SHORT": return K.UNSIGNED_SHORT;
			case "INT": return K.INT;
			case "UNSIGNED_INT": return K.UNSIGNED_INT;
			case "FLOAT": return K.FLOAT;
			case "DOUBLE": return K.DOUBLE;
			default: throw new v("name is not a valid value.");
		}
	},
	dequantize: function(t, e) {
		switch (e) {
			case K.BYTE: return Math.max(t / 127, -1);
			case K.UNSIGNED_BYTE: return t / 255;
			case K.SHORT: return Math.max(t / 32767, -1);
			case K.UNSIGNED_SHORT: return t / 65535;
			case K.INT: return Math.max(t / 2147483647, -1);
			case K.UNSIGNED_INT: return t / 4294967295;
			default: throw new v("componentDatatype is not a valid integer type for dequantization.");
		}
	}
};
Object.freeze(K);
var J = class t {
	constructor(t, e, n, r) {
		this.x = t ?? 0, this.y = e ?? 0, this.z = n ?? 0, this.w = r ?? 0;
	}
	static fromElements(e, n, r, i, o) {
		return N(o) ? (o.x = e, o.y = n, o.z = r, o.w = i, o) : new t(e, n, r, i);
	}
	static fromColor(e, n) {
		return M.typeOf.object("color", e), N(n) ? (n.x = e.red, n.y = e.green, n.z = e.blue, n.w = e.alpha, n) : new t(e.red, e.green, e.blue, e.alpha);
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.x = e.x, n.y = e.y, n.z = e.z, n.w = e.w, n) : new t(e.x, e.y, e.z, e.w);
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t.x, e[n++] = t.y, e[n++] = t.z, e[n] = t.w, e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), r.x = e[n++], r.y = e[n++], r.z = e[n++], r.w = e[n], r;
	}
	static packArray(e, n) {
		M.defined("array", e);
		const r = e.length, i = 4 * r;
		if (N(n)) {
			if (!Array.isArray(n) && n.length !== i) throw new v("If result is a typed array, it must have exactly array.length * 4 elements");
			n.length !== i && (n.length = i);
		} else n = new Array(i);
		for (let o = 0; o < r; ++o) t.pack(e[o], n, 4 * o);
		return n;
	}
	static unpackArray(e, n) {
		if (M.defined("array", e), M.typeOf.number.greaterThanOrEquals("array.length", e.length, 4), e.length % 4 != 0) throw new v("array length must be a multiple of 4.");
		const r = e.length;
		N(n) ? n.length = r / 4 : n = new Array(r / 4);
		for (let i = 0; i < r; i += 4) {
			const r = i / 4;
			n[r] = t.unpack(e, i, n[r]);
		}
		return n;
	}
	static maximumComponent(t) {
		return M.typeOf.object("cartesian", t), Math.max(t.x, t.y, t.z, t.w);
	}
	static minimumComponent(t) {
		return M.typeOf.object("cartesian", t), Math.min(t.x, t.y, t.z, t.w);
	}
	static minimumByComponent(t, e, n) {
		return M.typeOf.object("first", t), M.typeOf.object("second", e), M.typeOf.object("result", n), n.x = Math.min(t.x, e.x), n.y = Math.min(t.y, e.y), n.z = Math.min(t.z, e.z), n.w = Math.min(t.w, e.w), n;
	}
	static maximumByComponent(t, e, n) {
		return M.typeOf.object("first", t), M.typeOf.object("second", e), M.typeOf.object("result", n), n.x = Math.max(t.x, e.x), n.y = Math.max(t.y, e.y), n.z = Math.max(t.z, e.z), n.w = Math.max(t.w, e.w), n;
	}
	static clamp(t, e, n, r) {
		M.typeOf.object("value", t), M.typeOf.object("min", e), M.typeOf.object("max", n), M.typeOf.object("result", r);
		const i = q.clamp(t.x, e.x, n.x), o = q.clamp(t.y, e.y, n.y), a = q.clamp(t.z, e.z, n.z), s = q.clamp(t.w, e.w, n.w);
		return r.x = i, r.y = o, r.z = a, r.w = s, r;
	}
	static magnitudeSquared(t) {
		return M.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y + t.z * t.z + t.w * t.w;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, n) {
		return M.typeOf.object("left", e), M.typeOf.object("right", n), t.subtract(e, n, tt), t.magnitude(tt);
	}
	static distanceSquared(e, n) {
		return M.typeOf.object("left", e), M.typeOf.object("right", n), t.subtract(e, n, tt), t.magnitudeSquared(tt);
	}
	static normalize(e, n) {
		M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = t.magnitude(e);
		if (n.x = e.x / r, n.y = e.y / r, n.z = e.z / r, n.w = e.w / r, isNaN(n.x) || isNaN(n.y) || isNaN(n.z) || isNaN(n.w)) throw new v("normalized result is not a number");
		return n;
	}
	static dot(t, e) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z + t.w * e.w;
	}
	static multiplyComponents(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x * e.x, n.y = t.y * e.y, n.z = t.z * e.z, n.w = t.w * e.w, n;
	}
	static divideComponents(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x / e.x, n.y = t.y / e.y, n.z = t.z / e.z, n.w = t.w / e.w, n;
	}
	static add(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x + e.x, n.y = t.y + e.y, n.z = t.z + e.z, n.w = t.w + e.w, n;
	}
	static subtract(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x - e.x, n.y = t.y - e.y, n.z = t.z - e.z, n.w = t.w - e.w, n;
	}
	static multiplyByScalar(t, e, n) {
		return M.typeOf.object("cartesian", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n.x = t.x * e, n.y = t.y * e, n.z = t.z * e, n.w = t.w * e, n;
	}
	static divideByScalar(t, e, n) {
		return M.typeOf.object("cartesian", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n.x = t.x / e, n.y = t.y / e, n.z = t.z / e, n.w = t.w / e, n;
	}
	static negate(t, e) {
		return M.typeOf.object("cartesian", t), M.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = -t.w, e;
	}
	static abs(t, e) {
		return M.typeOf.object("cartesian", t), M.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e.z = Math.abs(t.z), e.w = Math.abs(t.w), e;
	}
	static lerp(e, n, r, i) {
		return M.typeOf.object("start", e), M.typeOf.object("end", n), M.typeOf.number("t", r), M.typeOf.object("result", i), t.multiplyByScalar(n, r, et), i = t.multiplyByScalar(e, 1 - r, i), t.add(et, i, i);
	}
	static mostOrthogonalAxis(e, n) {
		M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = t.normalize(e, nt);
		return t.abs(r, r), r.x <= r.y ? r.x <= r.z ? r.x <= r.w ? t.clone(t.UNIT_X, n) : t.clone(t.UNIT_W, n) : r.z <= r.w ? t.clone(t.UNIT_Z, n) : t.clone(t.UNIT_W, n) : r.y <= r.z ? r.y <= r.w ? t.clone(t.UNIT_Y, n) : t.clone(t.UNIT_W, n) : r.z <= r.w ? t.clone(t.UNIT_Z, n) : t.clone(t.UNIT_W, n);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t.x === e.x && t.y === e.y && t.z === e.z && t.w === e.w;
	}
	static equalsArray(t, e, n) {
		return t.x === e[n] && t.y === e[n + 1] && t.z === e[n + 2] && t.w === e[n + 3];
	}
	static equalsEpsilon(t, e, n, r) {
		return t === e || N(t) && N(e) && q.equalsEpsilon(t.x, e.x, n, r) && q.equalsEpsilon(t.y, e.y, n, r) && q.equalsEpsilon(t.z, e.z, n, r) && q.equalsEpsilon(t.w, e.w, n, r);
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, n, r) {
		return t.equalsEpsilon(this, e, n, r);
	}
	toString() {
		return `(${this.x}, ${this.y}, ${this.z}, ${this.w})`;
	}
	static packFloat(e, n) {
		return M.typeOf.number("value", e), N(n) || (n = new t()), rt[0] = e, at ? (n.x = it[0], n.y = it[1], n.z = it[2], n.w = it[3]) : (n.x = it[3], n.y = it[2], n.z = it[1], n.w = it[0]), n;
	}
	static unpackFloat(t) {
		return M.typeOf.object("packedFloat", t), at ? (it[0] = t.x, it[1] = t.y, it[2] = t.z, it[3] = t.w) : (it[0] = t.w, it[1] = t.z, it[2] = t.y, it[3] = t.x), rt[0];
	}
};
J.packedLength = 4, J.fromArray = J.unpack;
const tt = new J(), et = new J(), nt = new J();
J.ZERO = Object.freeze(new J(0, 0, 0, 0)), J.ONE = Object.freeze(new J(1, 1, 1, 1)), J.UNIT_X = Object.freeze(new J(1, 0, 0, 0)), J.UNIT_Y = Object.freeze(new J(0, 1, 0, 0)), J.UNIT_Z = Object.freeze(new J(0, 0, 1, 0)), J.UNIT_W = Object.freeze(new J(0, 0, 0, 1));
const rt = /* @__PURE__ */ new Float32Array(1), it = new Uint8Array(rt.buffer), ot = new Uint32Array([287454020]), at = 68 === new Uint8Array(ot.buffer)[0];
var st = class t {
	constructor(t, e, n, r) {
		this[0] = t ?? 0, this[1] = n ?? 0, this[2] = e ?? 0, this[3] = r ?? 0;
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t[0], e[n++] = t[1], e[n++] = t[2], e[n] = t[3], e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), r[0] = e[n++], r[1] = e[n++], r[2] = e[n++], r[3] = e[n], r;
	}
	static packArray(e, n) {
		M.defined("array", e);
		const r = e.length, i = 4 * r;
		if (N(n)) {
			if (!Array.isArray(n) && n.length !== i) throw new v("If result is a typed array, it must have exactly array.length * 4 elements");
			n.length !== i && (n.length = i);
		} else n = new Array(i);
		for (let o = 0; o < r; ++o) t.pack(e[o], n, 4 * o);
		return n;
	}
	static unpackArray(e, n) {
		if (M.defined("array", e), M.typeOf.number.greaterThanOrEquals("array.length", e.length, 4), e.length % 4 != 0) throw new v("array length must be a multiple of 4.");
		const r = e.length;
		N(n) ? n.length = r / 4 : n = new Array(r / 4);
		for (let i = 0; i < r; i += 4) {
			const r = i / 4;
			n[r] = t.unpack(e, i, n[r]);
		}
		return n;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n[0] = e[0], n[1] = e[1], n[2] = e[2], n[3] = e[3], n) : new t(e[0], e[2], e[1], e[3]);
	}
	static fromColumnMajorArray(e, n) {
		return M.defined("values", e), t.clone(e, n);
	}
	static fromRowMajorArray(e, n) {
		return M.defined("values", e), N(n) ? (n[0] = e[0], n[1] = e[2], n[2] = e[1], n[3] = e[3], n) : new t(e[0], e[1], e[2], e[3]);
	}
	static fromScale(e, n) {
		return M.typeOf.object("scale", e), N(n) ? (n[0] = e.x, n[1] = 0, n[2] = 0, n[3] = e.y, n) : new t(e.x, 0, 0, e.y);
	}
	static fromUniformScale(e, n) {
		return M.typeOf.number("scale", e), N(n) ? (n[0] = e, n[1] = 0, n[2] = 0, n[3] = e, n) : new t(e, 0, 0, e);
	}
	static fromRotation(e, n) {
		M.typeOf.number("angle", e);
		const r = Math.cos(e), i = Math.sin(e);
		return N(n) ? (n[0] = r, n[1] = i, n[2] = -i, n[3] = r, n) : new t(r, -i, i, r);
	}
	static toArray(t, e) {
		return M.typeOf.object("matrix", t), N(e) ? (e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e) : [
			t[0],
			t[1],
			t[2],
			t[3]
		];
	}
	static getElementIndex(t, e) {
		return M.typeOf.number.greaterThanOrEquals("row", e, 0), M.typeOf.number.lessThanOrEquals("row", e, 1), M.typeOf.number.greaterThanOrEquals("column", t, 0), M.typeOf.number.lessThanOrEquals("column", t, 1), 2 * t + e;
	}
	static getColumn(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.number.greaterThanOrEquals("index", e, 0), M.typeOf.number.lessThanOrEquals("index", e, 1), M.typeOf.object("result", n);
		const r = 2 * e, i = t[r], o = t[r + 1];
		return n.x = i, n.y = o, n;
	}
	static setColumn(e, n, r, i) {
		M.typeOf.object("matrix", e), M.typeOf.number.greaterThanOrEquals("index", n, 0), M.typeOf.number.lessThanOrEquals("index", n, 1), M.typeOf.object("cartesian", r), M.typeOf.object("result", i);
		const o = 2 * n;
		return (i = t.clone(e, i))[o] = r.x, i[o + 1] = r.y, i;
	}
	static getRow(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.number.greaterThanOrEquals("index", e, 0), M.typeOf.number.lessThanOrEquals("index", e, 1), M.typeOf.object("result", n);
		const r = t[e], i = t[e + 2];
		return n.x = r, n.y = i, n;
	}
	static setRow(e, n, r, i) {
		return M.typeOf.object("matrix", e), M.typeOf.number.greaterThanOrEquals("index", n, 0), M.typeOf.number.lessThanOrEquals("index", n, 1), M.typeOf.object("cartesian", r), M.typeOf.object("result", i), (i = t.clone(e, i))[n] = r.x, i[n + 2] = r.y, i;
	}
	static setScale(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.object("scale", n), M.typeOf.object("result", r);
		const i = t.getScale(e, ut), o = n.x / i.x, a = n.y / i.y;
		return r[0] = e[0] * o, r[1] = e[1] * o, r[2] = e[2] * a, r[3] = e[3] * a, r;
	}
	static setUniformScale(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.number("scale", n), M.typeOf.object("result", r);
		const i = t.getScale(e, ct), o = n / i.x, a = n / i.y;
		return r[0] = e[0] * o, r[1] = e[1] * o, r[2] = e[2] * a, r[3] = e[3] * a, r;
	}
	static getScale(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e.x = D.magnitude(D.fromElements(t[0], t[1], lt)), e.y = D.magnitude(D.fromElements(t[2], t[3], lt)), e;
	}
	static getMaximumScale(e) {
		return t.getScale(e, ht), D.maximumComponent(ht);
	}
	static setRotation(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.object("result", r);
		const i = t.getScale(e, ft);
		return r[0] = n[0] * i.x, r[1] = n[1] * i.x, r[2] = n[2] * i.y, r[3] = n[3] * i.y, r;
	}
	static getRotation(e, n) {
		M.typeOf.object("matrix", e), M.typeOf.object("result", n);
		const r = t.getScale(e, pt);
		return n[0] = e[0] / r.x, n[1] = e[1] / r.x, n[2] = e[2] / r.y, n[3] = e[3] / r.y, n;
	}
	static multiply(t, e, n) {
		M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n);
		const r = t[0] * e[0] + t[2] * e[1], i = t[0] * e[2] + t[2] * e[3], o = t[1] * e[0] + t[3] * e[1], a = t[1] * e[2] + t[3] * e[3];
		return n[0] = r, n[1] = o, n[2] = i, n[3] = a, n;
	}
	static add(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n[0] = t[0] + e[0], n[1] = t[1] + e[1], n[2] = t[2] + e[2], n[3] = t[3] + e[3], n;
	}
	static subtract(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n[0] = t[0] - e[0], n[1] = t[1] - e[1], n[2] = t[2] - e[2], n[3] = t[3] - e[3], n;
	}
	static multiplyByVector(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = t[0] * e.x + t[2] * e.y, i = t[1] * e.x + t[3] * e.y;
		return n.x = r, n.y = i, n;
	}
	static multiplyByScalar(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n[0] = t[0] * e, n[1] = t[1] * e, n[2] = t[2] * e, n[3] = t[3] * e, n;
	}
	static multiplyByScale(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.object("scale", e), M.typeOf.object("result", n), n[0] = t[0] * e.x, n[1] = t[1] * e.x, n[2] = t[2] * e.y, n[3] = t[3] * e.y, n;
	}
	static multiplyByUniformScale(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.number("scale", e), M.typeOf.object("result", n), n[0] = t[0] * e, n[1] = t[1] * e, n[2] = t[2] * e, n[3] = t[3] * e, n;
	}
	static negate(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e[0] = -t[0], e[1] = -t[1], e[2] = -t[2], e[3] = -t[3], e;
	}
	static transpose(t, e) {
		M.typeOf.object("matrix", t), M.typeOf.object("result", e);
		const n = t[0], r = t[2], i = t[1], o = t[3];
		return e[0] = n, e[1] = r, e[2] = i, e[3] = o, e;
	}
	static abs(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e[0] = Math.abs(t[0]), e[1] = Math.abs(t[1]), e[2] = Math.abs(t[2]), e[3] = Math.abs(t[3]), e;
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3];
	}
	static equalsArray(t, e, n) {
		return t[0] === e[n] && t[1] === e[n + 1] && t[2] === e[n + 2] && t[3] === e[n + 3];
	}
	static equalsEpsilon(t, e, n) {
		return n = n ?? 0, t === e || N(t) && N(e) && Math.abs(t[0] - e[0]) <= n && Math.abs(t[1] - e[1]) <= n && Math.abs(t[2] - e[2]) <= n && Math.abs(t[3] - e[3]) <= n;
	}
	get length() {
		return t.packedLength;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, n) {
		return t.equalsEpsilon(this, e, n);
	}
	toString() {
		return `(${this[0]}, ${this[2]})\n(${this[1]}, ${this[3]})`;
	}
};
st.packedLength = 4, st.fromArray = st.unpack, st.IDENTITY = Object.freeze(new st(1, 0, 0, 1)), st.ZERO = Object.freeze(new st(0, 0, 0, 0)), st.COLUMN0ROW0 = 0, st.COLUMN0ROW1 = 1, st.COLUMN1ROW0 = 2, st.COLUMN1ROW1 = 3;
const ut = new D(), ct = new D(), lt = new D(), ht = new D(), ft = new D(), pt = new D();
var dt = class t {
	constructor(t, e, n, r, i, o, a, s, u) {
		this[0] = t ?? 0, this[1] = r ?? 0, this[2] = a ?? 0, this[3] = e ?? 0, this[4] = i ?? 0, this[5] = s ?? 0, this[6] = n ?? 0, this[7] = o ?? 0, this[8] = u ?? 0;
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t[0], e[n++] = t[1], e[n++] = t[2], e[n++] = t[3], e[n++] = t[4], e[n++] = t[5], e[n++] = t[6], e[n++] = t[7], e[n] = t[8], e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), r[0] = e[n++], r[1] = e[n++], r[2] = e[n++], r[3] = e[n++], r[4] = e[n++], r[5] = e[n++], r[6] = e[n++], r[7] = e[n++], r[8] = e[n], r;
	}
	static packArray(e, n) {
		M.defined("array", e);
		const r = e.length, i = 9 * r;
		if (N(n)) {
			if (!Array.isArray(n) && n.length !== i) throw new v("If result is a typed array, it must have exactly array.length * 9 elements");
			n.length !== i && (n.length = i);
		} else n = new Array(i);
		for (let o = 0; o < r; ++o) t.pack(e[o], n, 9 * o);
		return n;
	}
	static unpackArray(e, n) {
		if (M.defined("array", e), M.typeOf.number.greaterThanOrEquals("array.length", e.length, 9), e.length % 9 != 0) throw new v("array length must be a multiple of 9.");
		const r = e.length;
		N(n) ? n.length = r / 9 : n = new Array(r / 9);
		for (let i = 0; i < r; i += 9) {
			const r = i / 9;
			n[r] = t.unpack(e, i, n[r]);
		}
		return n;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n[0] = e[0], n[1] = e[1], n[2] = e[2], n[3] = e[3], n[4] = e[4], n[5] = e[5], n[6] = e[6], n[7] = e[7], n[8] = e[8], n) : new t(e[0], e[3], e[6], e[1], e[4], e[7], e[2], e[5], e[8]);
	}
	static fromColumnMajorArray(e, n) {
		return M.defined("values", e), t.clone(e, n);
	}
	static fromRowMajorArray(e, n) {
		return M.defined("values", e), N(n) ? (n[0] = e[0], n[1] = e[3], n[2] = e[6], n[3] = e[1], n[4] = e[4], n[5] = e[7], n[6] = e[2], n[7] = e[5], n[8] = e[8], n) : new t(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8]);
	}
	static fromQuaternion(e, n) {
		M.typeOf.object("quaternion", e);
		const r = e.x * e.x, i = e.x * e.y, o = e.x * e.z, a = e.x * e.w, s = e.y * e.y, u = e.y * e.z, c = e.y * e.w, l = e.z * e.z, h = e.z * e.w, f = e.w * e.w, p = r - s - l + f, d = 2 * (i - h), m = 2 * (o + c), y = 2 * (i + h), g = -r + s - l + f, w = 2 * (u - a), E = 2 * (o - c), O = 2 * (u + a), _ = -r - s + l + f;
		return N(n) ? (n[0] = p, n[1] = y, n[2] = E, n[3] = d, n[4] = g, n[5] = O, n[6] = m, n[7] = w, n[8] = _, n) : new t(p, d, m, y, g, w, E, O, _);
	}
	static fromHeadingPitchRoll(e, n) {
		M.typeOf.object("headingPitchRoll", e);
		const r = Math.cos(-e.pitch), i = Math.cos(-e.heading), o = Math.cos(e.roll), a = Math.sin(-e.pitch), s = Math.sin(-e.heading), u = Math.sin(e.roll), c = r * i, l = -o * s + u * a * i, h = u * s + o * a * i, f = r * s, p = o * i + u * a * s, d = -u * i + o * a * s, m = -a, y = u * r, g = o * r;
		return N(n) ? (n[0] = c, n[1] = f, n[2] = m, n[3] = l, n[4] = p, n[5] = y, n[6] = h, n[7] = d, n[8] = g, n) : new t(c, l, h, f, p, d, m, y, g);
	}
	static fromScale(e, n) {
		return M.typeOf.object("scale", e), N(n) ? (n[0] = e.x, n[1] = 0, n[2] = 0, n[3] = 0, n[4] = e.y, n[5] = 0, n[6] = 0, n[7] = 0, n[8] = e.z, n) : new t(e.x, 0, 0, 0, e.y, 0, 0, 0, e.z);
	}
	static fromUniformScale(e, n) {
		return M.typeOf.number("scale", e), N(n) ? (n[0] = e, n[1] = 0, n[2] = 0, n[3] = 0, n[4] = e, n[5] = 0, n[6] = 0, n[7] = 0, n[8] = e, n) : new t(e, 0, 0, 0, e, 0, 0, 0, e);
	}
	static fromCrossProduct(e, n) {
		return M.typeOf.object("vector", e), N(n) ? (n[0] = 0, n[1] = e.z, n[2] = -e.y, n[3] = -e.z, n[4] = 0, n[5] = e.x, n[6] = e.y, n[7] = -e.x, n[8] = 0, n) : new t(0, -e.z, e.y, e.z, 0, -e.x, -e.y, e.x, 0);
	}
	static fromRotationX(e, n) {
		M.typeOf.number("angle", e);
		const r = Math.cos(e), i = Math.sin(e);
		return N(n) ? (n[0] = 1, n[1] = 0, n[2] = 0, n[3] = 0, n[4] = r, n[5] = i, n[6] = 0, n[7] = -i, n[8] = r, n) : new t(1, 0, 0, 0, r, -i, 0, i, r);
	}
	static fromRotationY(e, n) {
		M.typeOf.number("angle", e);
		const r = Math.cos(e), i = Math.sin(e);
		return N(n) ? (n[0] = r, n[1] = 0, n[2] = -i, n[3] = 0, n[4] = 1, n[5] = 0, n[6] = i, n[7] = 0, n[8] = r, n) : new t(r, 0, i, 0, 1, 0, -i, 0, r);
	}
	static fromRotationZ(e, n) {
		M.typeOf.number("angle", e);
		const r = Math.cos(e), i = Math.sin(e);
		return N(n) ? (n[0] = r, n[1] = i, n[2] = 0, n[3] = -i, n[4] = r, n[5] = 0, n[6] = 0, n[7] = 0, n[8] = 1, n) : new t(r, -i, 0, i, r, 0, 0, 0, 1);
	}
	static toArray(t, e) {
		return M.typeOf.object("matrix", t), N(e) ? (e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e[8] = t[8], e) : [
			t[0],
			t[1],
			t[2],
			t[3],
			t[4],
			t[5],
			t[6],
			t[7],
			t[8]
		];
	}
	static getElementIndex(t, e) {
		return M.typeOf.number.greaterThanOrEquals("row", e, 0), M.typeOf.number.lessThanOrEquals("row", e, 2), M.typeOf.number.greaterThanOrEquals("column", t, 0), M.typeOf.number.lessThanOrEquals("column", t, 2), 3 * t + e;
	}
	static getColumn(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.number.greaterThanOrEquals("index", e, 0), M.typeOf.number.lessThanOrEquals("index", e, 2), M.typeOf.object("result", n);
		const r = 3 * e, i = t[r], o = t[r + 1], a = t[r + 2];
		return n.x = i, n.y = o, n.z = a, n;
	}
	static setColumn(e, n, r, i) {
		M.typeOf.object("matrix", e), M.typeOf.number.greaterThanOrEquals("index", n, 0), M.typeOf.number.lessThanOrEquals("index", n, 2), M.typeOf.object("cartesian", r), M.typeOf.object("result", i);
		const o = 3 * n;
		return (i = t.clone(e, i))[o] = r.x, i[o + 1] = r.y, i[o + 2] = r.z, i;
	}
	static getRow(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.number.greaterThanOrEquals("index", e, 0), M.typeOf.number.lessThanOrEquals("index", e, 2), M.typeOf.object("result", n);
		const r = t[e], i = t[e + 3], o = t[e + 6];
		return n.x = r, n.y = i, n.z = o, n;
	}
	static setRow(e, n, r, i) {
		return M.typeOf.object("matrix", e), M.typeOf.number.greaterThanOrEquals("index", n, 0), M.typeOf.number.lessThanOrEquals("index", n, 2), M.typeOf.object("cartesian", r), M.typeOf.object("result", i), (i = t.clone(e, i))[n] = r.x, i[n + 3] = r.y, i[n + 6] = r.z, i;
	}
	static setScale(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.object("scale", n), M.typeOf.object("result", r);
		const i = t.getScale(e, mt), o = n.x / i.x, a = n.y / i.y, s = n.z / i.z;
		return r[0] = e[0] * o, r[1] = e[1] * o, r[2] = e[2] * o, r[3] = e[3] * a, r[4] = e[4] * a, r[5] = e[5] * a, r[6] = e[6] * s, r[7] = e[7] * s, r[8] = e[8] * s, r;
	}
	static setUniformScale(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.number("scale", n), M.typeOf.object("result", r);
		const i = t.getScale(e, yt), o = n / i.x, a = n / i.y, s = n / i.z;
		return r[0] = e[0] * o, r[1] = e[1] * o, r[2] = e[2] * o, r[3] = e[3] * a, r[4] = e[4] * a, r[5] = e[5] * a, r[6] = e[6] * s, r[7] = e[7] * s, r[8] = e[8] * s, r;
	}
	static getScale(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e.x = k.magnitude(k.fromElements(t[0], t[1], t[2], gt)), e.y = k.magnitude(k.fromElements(t[3], t[4], t[5], gt)), e.z = k.magnitude(k.fromElements(t[6], t[7], t[8], gt)), e;
	}
	static getMaximumScale(e) {
		return t.getScale(e, wt), k.maximumComponent(wt);
	}
	static setRotation(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.object("result", r);
		const i = t.getScale(e, Et);
		return r[0] = n[0] * i.x, r[1] = n[1] * i.x, r[2] = n[2] * i.x, r[3] = n[3] * i.y, r[4] = n[4] * i.y, r[5] = n[5] * i.y, r[6] = n[6] * i.z, r[7] = n[7] * i.z, r[8] = n[8] * i.z, r;
	}
	static getRotation(e, n) {
		M.typeOf.object("matrix", e), M.typeOf.object("result", n);
		const r = t.getScale(e, Ot);
		return n[0] = e[0] / r.x, n[1] = e[1] / r.x, n[2] = e[2] / r.x, n[3] = e[3] / r.y, n[4] = e[4] / r.y, n[5] = e[5] / r.y, n[6] = e[6] / r.z, n[7] = e[7] / r.z, n[8] = e[8] / r.z, n;
	}
	static multiply(t, e, n) {
		M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n);
		const r = t[0] * e[0] + t[3] * e[1] + t[6] * e[2], i = t[1] * e[0] + t[4] * e[1] + t[7] * e[2], o = t[2] * e[0] + t[5] * e[1] + t[8] * e[2], a = t[0] * e[3] + t[3] * e[4] + t[6] * e[5], s = t[1] * e[3] + t[4] * e[4] + t[7] * e[5], u = t[2] * e[3] + t[5] * e[4] + t[8] * e[5], c = t[0] * e[6] + t[3] * e[7] + t[6] * e[8], l = t[1] * e[6] + t[4] * e[7] + t[7] * e[8], h = t[2] * e[6] + t[5] * e[7] + t[8] * e[8];
		return n[0] = r, n[1] = i, n[2] = o, n[3] = a, n[4] = s, n[5] = u, n[6] = c, n[7] = l, n[8] = h, n;
	}
	static add(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n[0] = t[0] + e[0], n[1] = t[1] + e[1], n[2] = t[2] + e[2], n[3] = t[3] + e[3], n[4] = t[4] + e[4], n[5] = t[5] + e[5], n[6] = t[6] + e[6], n[7] = t[7] + e[7], n[8] = t[8] + e[8], n;
	}
	static subtract(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n[0] = t[0] - e[0], n[1] = t[1] - e[1], n[2] = t[2] - e[2], n[3] = t[3] - e[3], n[4] = t[4] - e[4], n[5] = t[5] - e[5], n[6] = t[6] - e[6], n[7] = t[7] - e[7], n[8] = t[8] - e[8], n;
	}
	static multiplyByVector(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = e.x, i = e.y, o = e.z, a = t[0] * r + t[3] * i + t[6] * o, s = t[1] * r + t[4] * i + t[7] * o, u = t[2] * r + t[5] * i + t[8] * o;
		return n.x = a, n.y = s, n.z = u, n;
	}
	static multiplyByScalar(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n[0] = t[0] * e, n[1] = t[1] * e, n[2] = t[2] * e, n[3] = t[3] * e, n[4] = t[4] * e, n[5] = t[5] * e, n[6] = t[6] * e, n[7] = t[7] * e, n[8] = t[8] * e, n;
	}
	static multiplyByScale(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.object("scale", e), M.typeOf.object("result", n), n[0] = t[0] * e.x, n[1] = t[1] * e.x, n[2] = t[2] * e.x, n[3] = t[3] * e.y, n[4] = t[4] * e.y, n[5] = t[5] * e.y, n[6] = t[6] * e.z, n[7] = t[7] * e.z, n[8] = t[8] * e.z, n;
	}
	static multiplyByUniformScale(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.number("scale", e), M.typeOf.object("result", n), n[0] = t[0] * e, n[1] = t[1] * e, n[2] = t[2] * e, n[3] = t[3] * e, n[4] = t[4] * e, n[5] = t[5] * e, n[6] = t[6] * e, n[7] = t[7] * e, n[8] = t[8] * e, n;
	}
	static negate(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e[0] = -t[0], e[1] = -t[1], e[2] = -t[2], e[3] = -t[3], e[4] = -t[4], e[5] = -t[5], e[6] = -t[6], e[7] = -t[7], e[8] = -t[8], e;
	}
	static transpose(t, e) {
		M.typeOf.object("matrix", t), M.typeOf.object("result", e);
		const n = t[0], r = t[3], i = t[6], o = t[1], a = t[4], s = t[7], u = t[2], c = t[5], l = t[8];
		return e[0] = n, e[1] = r, e[2] = i, e[3] = o, e[4] = a, e[5] = s, e[6] = u, e[7] = c, e[8] = l, e;
	}
	static computeEigenDecomposition(e, n) {
		M.typeOf.object("matrix", e);
		const r = q.EPSILON20;
		let i = 0, o = 0;
		N(n) || (n = {});
		const a = n.unitary = t.clone(t.IDENTITY, n.unitary), s = n.diagonal = t.clone(e, n.diagonal), u = r * function(t) {
			let e = 0;
			for (let n = 0; n < 9; ++n) {
				const r = t[n];
				e += r * r;
			}
			return Math.sqrt(e);
		}(s);
		for (; o < 10 && Rt(s) > u;) St(s, _t), t.transpose(_t, bt), t.multiply(s, _t, s), t.multiply(bt, s, s), t.multiply(a, _t, a), ++i > 2 && (++o, i = 0);
		return n;
	}
	static abs(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e[0] = Math.abs(t[0]), e[1] = Math.abs(t[1]), e[2] = Math.abs(t[2]), e[3] = Math.abs(t[3]), e[4] = Math.abs(t[4]), e[5] = Math.abs(t[5]), e[6] = Math.abs(t[6]), e[7] = Math.abs(t[7]), e[8] = Math.abs(t[8]), e;
	}
	static determinant(t) {
		M.typeOf.object("matrix", t);
		const e = t[0], n = t[3], r = t[6], i = t[1], o = t[4], a = t[7], s = t[2], u = t[5], c = t[8];
		return e * (o * c - u * a) + i * (u * r - n * c) + s * (n * a - o * r);
	}
	static inverse(e, n) {
		M.typeOf.object("matrix", e), M.typeOf.object("result", n);
		const r = e[0], i = e[1], o = e[2], a = e[3], s = e[4], u = e[5], c = e[6], l = e[7], h = e[8], f = t.determinant(e);
		if (Math.abs(f) <= q.EPSILON15) throw new v("matrix is not invertible");
		n[0] = s * h - l * u, n[1] = l * o - i * h, n[2] = i * u - s * o, n[3] = c * u - a * h, n[4] = r * h - c * o, n[5] = a * o - r * u, n[6] = a * l - c * s, n[7] = c * i - r * l, n[8] = r * s - a * i;
		const p = 1 / f;
		return t.multiplyByScalar(n, p, n);
	}
	static inverseTranspose(e, n) {
		return M.typeOf.object("matrix", e), M.typeOf.object("result", n), t.inverse(t.transpose(e, Tt), n);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[7] === e[7] && t[8] === e[8];
	}
	static equalsEpsilon(t, e, n) {
		return n = n ?? 0, t === e || N(t) && N(e) && Math.abs(t[0] - e[0]) <= n && Math.abs(t[1] - e[1]) <= n && Math.abs(t[2] - e[2]) <= n && Math.abs(t[3] - e[3]) <= n && Math.abs(t[4] - e[4]) <= n && Math.abs(t[5] - e[5]) <= n && Math.abs(t[6] - e[6]) <= n && Math.abs(t[7] - e[7]) <= n && Math.abs(t[8] - e[8]) <= n;
	}
	get length() {
		return t.packedLength;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	static equalsArray(t, e, n) {
		return t[0] === e[n] && t[1] === e[n + 1] && t[2] === e[n + 2] && t[3] === e[n + 3] && t[4] === e[n + 4] && t[5] === e[n + 5] && t[6] === e[n + 6] && t[7] === e[n + 7] && t[8] === e[n + 8];
	}
	equalsEpsilon(e, n) {
		return t.equalsEpsilon(this, e, n);
	}
	toString() {
		return `(${this[0]}, ${this[3]}, ${this[6]})\n(${this[1]}, ${this[4]}, ${this[7]})\n(${this[2]}, ${this[5]}, ${this[8]})`;
	}
};
dt.packedLength = 9, dt.fromArray = dt.unpack, dt.IDENTITY = Object.freeze(new dt(1, 0, 0, 0, 1, 0, 0, 0, 1)), dt.ZERO = Object.freeze(new dt(0, 0, 0, 0, 0, 0, 0, 0, 0)), dt.COLUMN0ROW0 = 0, dt.COLUMN0ROW1 = 1, dt.COLUMN0ROW2 = 2, dt.COLUMN1ROW0 = 3, dt.COLUMN1ROW1 = 4, dt.COLUMN1ROW2 = 5, dt.COLUMN2ROW0 = 6, dt.COLUMN2ROW1 = 7, dt.COLUMN2ROW2 = 8;
const mt = new k(), yt = new k(), gt = new k(), wt = new k(), Et = new k(), Ot = new k(), _t = new dt(), bt = new dt(), Tt = new dt(), xt = [
	1,
	0,
	0
], At = [
	2,
	2,
	1
];
function Rt(t) {
	let e = 0;
	for (let n = 0; n < 3; ++n) {
		const r = t[dt.getElementIndex(At[n], xt[n])];
		e += 2 * r * r;
	}
	return Math.sqrt(e);
}
function St(t, e) {
	const n = q.EPSILON15;
	let r = 0, i = 1;
	for (let c = 0; c < 3; ++c) {
		const e = Math.abs(t[dt.getElementIndex(At[c], xt[c])]);
		e > r && (i = c, r = e);
	}
	let o = 1, a = 0;
	const s = xt[i], u = At[i];
	if (Math.abs(t[dt.getElementIndex(u, s)]) > n) {
		const e = (t[dt.getElementIndex(u, u)] - t[dt.getElementIndex(s, s)]) / 2 / t[dt.getElementIndex(u, s)];
		let n;
		n = e < 0 ? -1 / (-e + Math.sqrt(1 + e * e)) : 1 / (e + Math.sqrt(1 + e * e)), o = 1 / Math.sqrt(1 + n * n), a = n * o;
	}
	return (e = dt.clone(dt.IDENTITY, e))[dt.getElementIndex(s, s)] = e[dt.getElementIndex(u, u)] = o, e[dt.getElementIndex(u, s)] = a, e[dt.getElementIndex(s, u)] = -a, e;
}
const It = {};
function Nt(t) {
	let e;
	this.name = "RuntimeError", this.message = t;
	try {
		throw new Error();
	} catch (t) {
		e = t.stack;
	}
	this.stack = e;
}
It.EMPTY_OBJECT = Object.freeze({}), It.EMPTY_ARRAY = Object.freeze([]), N(Object.create) && (Nt.prototype = Object.create(Error.prototype), Nt.prototype.constructor = Nt), Nt.prototype.toString = function() {
	let t = `${this.name}: ${this.message}`;
	return N(this.stack) && (t += `\n${this.stack.toString()}`), t;
};
const vt = {};
function Mt(t, e) {
	if (!N(t)) throw new v("identifier is required.");
	N(vt[t]) || (vt[t] = !0, console.warn(e ?? t));
}
Mt.geometryOutlines = "Entity geometry outlines are unsupported on terrain. Outlines will be disabled. To enable outlines, disable geometry terrain clamping by explicitly setting height to 0.", Mt.geometryZIndex = "Entity geometry with zIndex are unsupported when height or extrudedHeight are defined.  zIndex will be ignored", Mt.geometryHeightReference = "Entity corridor, ellipse, polygon or rectangle with heightReference must also have a defined height.  heightReference will be ignored", Mt.geometryExtrudedHeightReference = "Entity corridor, ellipse, polygon or rectangle with extrudedHeightReference must also have a defined extrudedHeight.  extrudedHeightReference will be ignored";
var Pt = class t {
	constructor(t, e, n, r, i, o, a, s, u, c, l, h, f, p, d, m) {
		this[0] = t ?? 0, this[1] = i ?? 0, this[2] = u ?? 0, this[3] = f ?? 0, this[4] = e ?? 0, this[5] = o ?? 0, this[6] = c ?? 0, this[7] = p ?? 0, this[8] = n ?? 0, this[9] = a ?? 0, this[10] = l ?? 0, this[11] = d ?? 0, this[12] = r ?? 0, this[13] = s ?? 0, this[14] = h ?? 0, this[15] = m ?? 0;
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t[0], e[n++] = t[1], e[n++] = t[2], e[n++] = t[3], e[n++] = t[4], e[n++] = t[5], e[n++] = t[6], e[n++] = t[7], e[n++] = t[8], e[n++] = t[9], e[n++] = t[10], e[n++] = t[11], e[n++] = t[12], e[n++] = t[13], e[n++] = t[14], e[n] = t[15], e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), r[0] = e[n++], r[1] = e[n++], r[2] = e[n++], r[3] = e[n++], r[4] = e[n++], r[5] = e[n++], r[6] = e[n++], r[7] = e[n++], r[8] = e[n++], r[9] = e[n++], r[10] = e[n++], r[11] = e[n++], r[12] = e[n++], r[13] = e[n++], r[14] = e[n++], r[15] = e[n], r;
	}
	static packArray(e, n) {
		M.defined("array", e);
		const r = e.length, i = 16 * r;
		if (N(n)) {
			if (!Array.isArray(n) && n.length !== i) throw new v("If result is a typed array, it must have exactly array.length * 16 elements");
			n.length !== i && (n.length = i);
		} else n = new Array(i);
		for (let o = 0; o < r; ++o) t.pack(e[o], n, 16 * o);
		return n;
	}
	static unpackArray(e, n) {
		if (M.defined("array", e), M.typeOf.number.greaterThanOrEquals("array.length", e.length, 16), e.length % 16 != 0) throw new v("array length must be a multiple of 16.");
		const r = e.length;
		N(n) ? n.length = r / 16 : n = new Array(r / 16);
		for (let i = 0; i < r; i += 16) {
			const r = i / 16;
			n[r] = t.unpack(e, i, n[r]);
		}
		return n;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n[0] = e[0], n[1] = e[1], n[2] = e[2], n[3] = e[3], n[4] = e[4], n[5] = e[5], n[6] = e[6], n[7] = e[7], n[8] = e[8], n[9] = e[9], n[10] = e[10], n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n) : new t(e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14], e[3], e[7], e[11], e[15]);
	}
	static fromColumnMajorArray(e, n) {
		return M.defined("values", e), t.clone(e, n);
	}
	static fromRowMajorArray(e, n) {
		return M.defined("values", e), N(n) ? (n[0] = e[0], n[1] = e[4], n[2] = e[8], n[3] = e[12], n[4] = e[1], n[5] = e[5], n[6] = e[9], n[7] = e[13], n[8] = e[2], n[9] = e[6], n[10] = e[10], n[11] = e[14], n[12] = e[3], n[13] = e[7], n[14] = e[11], n[15] = e[15], n) : new t(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14], e[15]);
	}
	static fromRotationTranslation(e, n, r) {
		return M.typeOf.object("rotation", e), n = n ?? k.ZERO, N(r) ? (r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = 0, r[4] = e[3], r[5] = e[4], r[6] = e[5], r[7] = 0, r[8] = e[6], r[9] = e[7], r[10] = e[8], r[11] = 0, r[12] = n.x, r[13] = n.y, r[14] = n.z, r[15] = 1, r) : new t(e[0], e[3], e[6], n.x, e[1], e[4], e[7], n.y, e[2], e[5], e[8], n.z, 0, 0, 0, 1);
	}
	static fromTranslationQuaternionRotationScale(e, n, r, i) {
		M.typeOf.object("translation", e), M.typeOf.object("rotation", n), M.typeOf.object("scale", r), N(i) || (i = new t());
		const o = r.x, a = r.y, s = r.z, u = n.x * n.x, c = n.x * n.y, l = n.x * n.z, h = n.x * n.w, f = n.y * n.y, p = n.y * n.z, d = n.y * n.w, m = n.z * n.z, y = n.z * n.w, g = n.w * n.w, w = u - f - m + g, E = 2 * (c - y), O = 2 * (l + d), _ = 2 * (c + y), b = -u + f - m + g, T = 2 * (p - h), x = 2 * (l - d), A = 2 * (p + h), R = -u - f + m + g;
		return i[0] = w * o, i[1] = _ * o, i[2] = x * o, i[3] = 0, i[4] = E * a, i[5] = b * a, i[6] = A * a, i[7] = 0, i[8] = O * s, i[9] = T * s, i[10] = R * s, i[11] = 0, i[12] = e.x, i[13] = e.y, i[14] = e.z, i[15] = 1, i;
	}
	static fromTranslationRotationScale(e, n) {
		return M.typeOf.object("translationRotationScale", e), t.fromTranslationQuaternionRotationScale(e.translation, e.rotation, e.scale, n);
	}
	static fromTranslation(e, n) {
		return M.typeOf.object("translation", e), t.fromRotationTranslation(dt.IDENTITY, e, n);
	}
	static fromScale(e, n) {
		return M.typeOf.object("scale", e), N(n) ? (n[0] = e.x, n[1] = 0, n[2] = 0, n[3] = 0, n[4] = 0, n[5] = e.y, n[6] = 0, n[7] = 0, n[8] = 0, n[9] = 0, n[10] = e.z, n[11] = 0, n[12] = 0, n[13] = 0, n[14] = 0, n[15] = 1, n) : new t(e.x, 0, 0, 0, 0, e.y, 0, 0, 0, 0, e.z, 0, 0, 0, 0, 1);
	}
	static fromUniformScale(e, n) {
		return M.typeOf.number("scale", e), N(n) ? (n[0] = e, n[1] = 0, n[2] = 0, n[3] = 0, n[4] = 0, n[5] = e, n[6] = 0, n[7] = 0, n[8] = 0, n[9] = 0, n[10] = e, n[11] = 0, n[12] = 0, n[13] = 0, n[14] = 0, n[15] = 1, n) : new t(e, 0, 0, 0, 0, e, 0, 0, 0, 0, e, 0, 0, 0, 0, 1);
	}
	static fromRotation(e, n) {
		return M.typeOf.object("rotation", e), N(n) || (n = new t()), n[0] = e[0], n[1] = e[1], n[2] = e[2], n[3] = 0, n[4] = e[3], n[5] = e[4], n[6] = e[5], n[7] = 0, n[8] = e[6], n[9] = e[7], n[10] = e[8], n[11] = 0, n[12] = 0, n[13] = 0, n[14] = 0, n[15] = 1, n;
	}
	static fromCamera(e, n) {
		(function(t, e) {
			if (!N(t) || !N(e)) throw new v("identifier and message are required.");
			Mt(t, e);
		})("Matrix4.fromCamera", "This method has been deprecated and will be removed in Cesium 1.151. Use Camera.prototype.viewMatrix instead."), M.typeOf.object("camera", e);
		const r = e.position, i = e.direction, o = e.up;
		M.typeOf.object("camera.position", r), M.typeOf.object("camera.direction", i), M.typeOf.object("camera.up", o), k.normalize(i, Ct), k.normalize(k.cross(Ct, o, qt), qt), k.normalize(k.cross(qt, Ct, Lt), Lt);
		const a = qt.x, s = qt.y, u = qt.z, c = Ct.x, l = Ct.y, h = Ct.z, f = Lt.x, p = Lt.y, d = Lt.z, m = r.x, y = r.y, g = r.z, w = a * -m + s * -y + u * -g, E = f * -m + p * -y + d * -g, O = c * m + l * y + h * g;
		return N(n) ? (n[0] = a, n[1] = f, n[2] = -c, n[3] = 0, n[4] = s, n[5] = p, n[6] = -l, n[7] = 0, n[8] = u, n[9] = d, n[10] = -h, n[11] = 0, n[12] = w, n[13] = E, n[14] = O, n[15] = 1, n) : new t(a, s, u, w, f, p, d, E, -c, -l, -h, O, 0, 0, 0, 1);
	}
	static computePerspectiveFieldOfView(t, e, n, r, i) {
		M.typeOf.number.greaterThan("fovY", t, 0), M.typeOf.number.lessThan("fovY", t, Math.PI), M.typeOf.number.greaterThan("near", n, 0), M.typeOf.number.greaterThan("far", r, 0), M.typeOf.object("result", i);
		const o = 1 / Math.tan(.5 * t), a = o / e, s = (r + n) / (n - r), u = 2 * r * n / (n - r);
		return i[0] = a, i[1] = 0, i[2] = 0, i[3] = 0, i[4] = 0, i[5] = o, i[6] = 0, i[7] = 0, i[8] = 0, i[9] = 0, i[10] = s, i[11] = -1, i[12] = 0, i[13] = 0, i[14] = u, i[15] = 0, i;
	}
	static computeOrthographicOffCenter(t, e, n, r, i, o, a) {
		M.typeOf.number("left", t), M.typeOf.number("right", e), M.typeOf.number("bottom", n), M.typeOf.number("top", r), M.typeOf.number("near", i), M.typeOf.number("far", o), M.typeOf.object("result", a);
		let s = 1 / (e - t), u = 1 / (r - n), c = 1 / (o - i);
		const l = -(e + t) * s, h = -(r + n) * u, f = -(o + i) * c;
		return s *= 2, u *= 2, c *= -2, a[0] = s, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = u, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = c, a[11] = 0, a[12] = l, a[13] = h, a[14] = f, a[15] = 1, a;
	}
	static computePerspectiveOffCenter(t, e, n, r, i, o, a) {
		M.typeOf.number("left", t), M.typeOf.number("right", e), M.typeOf.number("bottom", n), M.typeOf.number("top", r), M.typeOf.number("near", i), M.typeOf.number("far", o), M.typeOf.object("result", a);
		const s = 2 * i / (e - t), u = 2 * i / (r - n), c = (e + t) / (e - t), l = (r + n) / (r - n), h = -(o + i) / (o - i), f = -2 * o * i / (o - i);
		return a[0] = s, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = u, a[6] = 0, a[7] = 0, a[8] = c, a[9] = l, a[10] = h, a[11] = -1, a[12] = 0, a[13] = 0, a[14] = f, a[15] = 0, a;
	}
	static computeInfinitePerspectiveOffCenter(t, e, n, r, i, o) {
		M.typeOf.number("left", t), M.typeOf.number("right", e), M.typeOf.number("bottom", n), M.typeOf.number("top", r), M.typeOf.number("near", i), M.typeOf.object("result", o);
		const a = 2 * i / (e - t), s = 2 * i / (r - n), u = (e + t) / (e - t), c = (r + n) / (r - n), l = -2 * i;
		return o[0] = a, o[1] = 0, o[2] = 0, o[3] = 0, o[4] = 0, o[5] = s, o[6] = 0, o[7] = 0, o[8] = u, o[9] = c, o[10] = -1, o[11] = -1, o[12] = 0, o[13] = 0, o[14] = l, o[15] = 0, o;
	}
	static computeViewportTransformation(e, n, r, i) {
		N(i) || (i = new t());
		const o = (e = e ?? It.EMPTY_OBJECT).x ?? 0, a = e.y ?? 0;
		n = n ?? 0;
		const s = .5 * (e.width ?? 0), u = .5 * (e.height ?? 0), c = .5 * ((r = r ?? 1) - n), l = s, h = u, f = c, p = o + s, d = a + u, m = n + c;
		return i[0] = l, i[1] = 0, i[2] = 0, i[3] = 0, i[4] = 0, i[5] = h, i[6] = 0, i[7] = 0, i[8] = 0, i[9] = 0, i[10] = f, i[11] = 0, i[12] = p, i[13] = d, i[14] = m, i[15] = 1, i;
	}
	static computeView(t, e, n, r, i) {
		return M.typeOf.object("position", t), M.typeOf.object("direction", e), M.typeOf.object("up", n), M.typeOf.object("right", r), M.typeOf.object("result", i), i[0] = r.x, i[1] = n.x, i[2] = -e.x, i[3] = 0, i[4] = r.y, i[5] = n.y, i[6] = -e.y, i[7] = 0, i[8] = r.z, i[9] = n.z, i[10] = -e.z, i[11] = 0, i[12] = -k.dot(r, t), i[13] = -k.dot(n, t), i[14] = k.dot(e, t), i[15] = 1, i;
	}
	static toArray(t, e) {
		return M.typeOf.object("matrix", t), N(e) ? (e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e[8] = t[8], e[9] = t[9], e[10] = t[10], e[11] = t[11], e[12] = t[12], e[13] = t[13], e[14] = t[14], e[15] = t[15], e) : [
			t[0],
			t[1],
			t[2],
			t[3],
			t[4],
			t[5],
			t[6],
			t[7],
			t[8],
			t[9],
			t[10],
			t[11],
			t[12],
			t[13],
			t[14],
			t[15]
		];
	}
	static getElementIndex(t, e) {
		return M.typeOf.number.greaterThanOrEquals("row", e, 0), M.typeOf.number.lessThanOrEquals("row", e, 3), M.typeOf.number.greaterThanOrEquals("column", t, 0), M.typeOf.number.lessThanOrEquals("column", t, 3), 4 * t + e;
	}
	static getColumn(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.number.greaterThanOrEquals("index", e, 0), M.typeOf.number.lessThanOrEquals("index", e, 3), M.typeOf.object("result", n);
		const r = 4 * e, i = t[r], o = t[r + 1], a = t[r + 2], s = t[r + 3];
		return n.x = i, n.y = o, n.z = a, n.w = s, n;
	}
	static setColumn(e, n, r, i) {
		M.typeOf.object("matrix", e), M.typeOf.number.greaterThanOrEquals("index", n, 0), M.typeOf.number.lessThanOrEquals("index", n, 3), M.typeOf.object("cartesian", r), M.typeOf.object("result", i);
		const o = 4 * n;
		return (i = t.clone(e, i))[o] = r.x, i[o + 1] = r.y, i[o + 2] = r.z, i[o + 3] = r.w, i;
	}
	static getRow(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.number.greaterThanOrEquals("index", e, 0), M.typeOf.number.lessThanOrEquals("index", e, 3), M.typeOf.object("result", n);
		const r = t[e], i = t[e + 4], o = t[e + 8], a = t[e + 12];
		return n.x = r, n.y = i, n.z = o, n.w = a, n;
	}
	static setRow(e, n, r, i) {
		return M.typeOf.object("matrix", e), M.typeOf.number.greaterThanOrEquals("index", n, 0), M.typeOf.number.lessThanOrEquals("index", n, 3), M.typeOf.object("cartesian", r), M.typeOf.object("result", i), (i = t.clone(e, i))[n] = r.x, i[n + 4] = r.y, i[n + 8] = r.z, i[n + 12] = r.w, i;
	}
	static setTranslation(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.object("translation", e), M.typeOf.object("result", n), n[0] = t[0], n[1] = t[1], n[2] = t[2], n[3] = t[3], n[4] = t[4], n[5] = t[5], n[6] = t[6], n[7] = t[7], n[8] = t[8], n[9] = t[9], n[10] = t[10], n[11] = t[11], n[12] = e.x, n[13] = e.y, n[14] = e.z, n[15] = t[15], n;
	}
	static setScale(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.object("scale", n), M.typeOf.object("result", r);
		const i = t.getScale(e, Ut), o = n.x / i.x, a = n.y / i.y, s = n.z / i.z;
		return r[0] = e[0] * o, r[1] = e[1] * o, r[2] = e[2] * o, r[3] = e[3], r[4] = e[4] * a, r[5] = e[5] * a, r[6] = e[6] * a, r[7] = e[7], r[8] = e[8] * s, r[9] = e[9] * s, r[10] = e[10] * s, r[11] = e[11], r[12] = e[12], r[13] = e[13], r[14] = e[14], r[15] = e[15], r;
	}
	static setUniformScale(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.number("scale", n), M.typeOf.object("result", r);
		const i = t.getScale(e, Dt), o = n / i.x, a = n / i.y, s = n / i.z;
		return r[0] = e[0] * o, r[1] = e[1] * o, r[2] = e[2] * o, r[3] = e[3], r[4] = e[4] * a, r[5] = e[5] * a, r[6] = e[6] * a, r[7] = e[7], r[8] = e[8] * s, r[9] = e[9] * s, r[10] = e[10] * s, r[11] = e[11], r[12] = e[12], r[13] = e[13], r[14] = e[14], r[15] = e[15], r;
	}
	static getScale(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e.x = k.magnitude(k.fromElements(t[0], t[1], t[2], zt)), e.y = k.magnitude(k.fromElements(t[4], t[5], t[6], zt)), e.z = k.magnitude(k.fromElements(t[8], t[9], t[10], zt)), e;
	}
	static getMaximumScale(e) {
		return t.getScale(e, jt), k.maximumComponent(jt);
	}
	static setRotation(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.object("result", r);
		const i = t.getScale(e, Ft);
		return r[0] = n[0] * i.x, r[1] = n[1] * i.x, r[2] = n[2] * i.x, r[3] = e[3], r[4] = n[3] * i.y, r[5] = n[4] * i.y, r[6] = n[5] * i.y, r[7] = e[7], r[8] = n[6] * i.z, r[9] = n[7] * i.z, r[10] = n[8] * i.z, r[11] = e[11], r[12] = e[12], r[13] = e[13], r[14] = e[14], r[15] = e[15], r;
	}
	static getRotation(e, n) {
		M.typeOf.object("matrix", e), M.typeOf.object("result", n);
		const r = t.getScale(e, Bt);
		return n[0] = e[0] / r.x, n[1] = e[1] / r.x, n[2] = e[2] / r.x, n[3] = e[4] / r.y, n[4] = e[5] / r.y, n[5] = e[6] / r.y, n[6] = e[8] / r.z, n[7] = e[9] / r.z, n[8] = e[10] / r.z, n;
	}
	static multiply(t, e, n) {
		M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n);
		const r = t[0], i = t[1], o = t[2], a = t[3], s = t[4], u = t[5], c = t[6], l = t[7], h = t[8], f = t[9], p = t[10], d = t[11], m = t[12], y = t[13], g = t[14], w = t[15], E = e[0], O = e[1], _ = e[2], b = e[3], T = e[4], x = e[5], A = e[6], R = e[7], S = e[8], I = e[9], N = e[10], v = e[11], P = e[12], C = e[13], q = e[14], L = e[15], U = r * E + s * O + h * _ + m * b, D = i * E + u * O + f * _ + y * b, z = o * E + c * O + p * _ + g * b, j = a * E + l * O + d * _ + w * b, F = r * T + s * x + h * A + m * R, B = i * T + u * x + f * A + y * R, G = o * T + c * x + p * A + g * R, k = a * T + l * x + d * A + w * R, W = r * S + s * I + h * N + m * v, H = i * S + u * I + f * N + y * v, V = o * S + c * I + p * N + g * v, X = a * S + l * I + d * N + w * v, Y = r * P + s * C + h * q + m * L, $ = i * P + u * C + f * q + y * L, Z = o * P + c * C + p * q + g * L, Q = a * P + l * C + d * q + w * L;
		return n[0] = U, n[1] = D, n[2] = z, n[3] = j, n[4] = F, n[5] = B, n[6] = G, n[7] = k, n[8] = W, n[9] = H, n[10] = V, n[11] = X, n[12] = Y, n[13] = $, n[14] = Z, n[15] = Q, n;
	}
	static add(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n[0] = t[0] + e[0], n[1] = t[1] + e[1], n[2] = t[2] + e[2], n[3] = t[3] + e[3], n[4] = t[4] + e[4], n[5] = t[5] + e[5], n[6] = t[6] + e[6], n[7] = t[7] + e[7], n[8] = t[8] + e[8], n[9] = t[9] + e[9], n[10] = t[10] + e[10], n[11] = t[11] + e[11], n[12] = t[12] + e[12], n[13] = t[13] + e[13], n[14] = t[14] + e[14], n[15] = t[15] + e[15], n;
	}
	static subtract(t, e, n) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n[0] = t[0] - e[0], n[1] = t[1] - e[1], n[2] = t[2] - e[2], n[3] = t[3] - e[3], n[4] = t[4] - e[4], n[5] = t[5] - e[5], n[6] = t[6] - e[6], n[7] = t[7] - e[7], n[8] = t[8] - e[8], n[9] = t[9] - e[9], n[10] = t[10] - e[10], n[11] = t[11] - e[11], n[12] = t[12] - e[12], n[13] = t[13] - e[13], n[14] = t[14] - e[14], n[15] = t[15] - e[15], n;
	}
	static multiplyTransformation(t, e, n) {
		M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n);
		const r = t[0], i = t[1], o = t[2], a = t[4], s = t[5], u = t[6], c = t[8], l = t[9], h = t[10], f = t[12], p = t[13], d = t[14], m = e[0], y = e[1], g = e[2], w = e[4], E = e[5], O = e[6], _ = e[8], b = e[9], T = e[10], x = e[12], A = e[13], R = e[14], S = r * m + a * y + c * g, I = i * m + s * y + l * g, N = o * m + u * y + h * g, v = r * w + a * E + c * O, P = i * w + s * E + l * O, C = o * w + u * E + h * O, q = r * _ + a * b + c * T, L = i * _ + s * b + l * T, U = o * _ + u * b + h * T, D = r * x + a * A + c * R + f, z = i * x + s * A + l * R + p, j = o * x + u * A + h * R + d;
		return n[0] = S, n[1] = I, n[2] = N, n[3] = 0, n[4] = v, n[5] = P, n[6] = C, n[7] = 0, n[8] = q, n[9] = L, n[10] = U, n[11] = 0, n[12] = D, n[13] = z, n[14] = j, n[15] = 1, n;
	}
	static multiplyByMatrix3(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.object("rotation", e), M.typeOf.object("result", n);
		const r = t[0], i = t[1], o = t[2], a = t[4], s = t[5], u = t[6], c = t[8], l = t[9], h = t[10], f = e[0], p = e[1], d = e[2], m = e[3], y = e[4], g = e[5], w = e[6], E = e[7], O = e[8], _ = r * f + a * p + c * d, b = i * f + s * p + l * d, T = o * f + u * p + h * d, x = r * m + a * y + c * g, A = i * m + s * y + l * g, R = o * m + u * y + h * g, S = r * w + a * E + c * O, I = i * w + s * E + l * O, N = o * w + u * E + h * O;
		return n[0] = _, n[1] = b, n[2] = T, n[3] = 0, n[4] = x, n[5] = A, n[6] = R, n[7] = 0, n[8] = S, n[9] = I, n[10] = N, n[11] = 0, n[12] = t[12], n[13] = t[13], n[14] = t[14], n[15] = t[15], n;
	}
	static multiplyByTranslation(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.object("translation", e), M.typeOf.object("result", n);
		const r = e.x, i = e.y, o = e.z, a = r * t[0] + i * t[4] + o * t[8] + t[12], s = r * t[1] + i * t[5] + o * t[9] + t[13], u = r * t[2] + i * t[6] + o * t[10] + t[14];
		return n[0] = t[0], n[1] = t[1], n[2] = t[2], n[3] = t[3], n[4] = t[4], n[5] = t[5], n[6] = t[6], n[7] = t[7], n[8] = t[8], n[9] = t[9], n[10] = t[10], n[11] = t[11], n[12] = a, n[13] = s, n[14] = u, n[15] = t[15], n;
	}
	static multiplyByScale(e, n, r) {
		M.typeOf.object("matrix", e), M.typeOf.object("scale", n), M.typeOf.object("result", r);
		const i = n.x, o = n.y, a = n.z;
		return 1 === i && 1 === o && 1 === a ? t.clone(e, r) : (r[0] = i * e[0], r[1] = i * e[1], r[2] = i * e[2], r[3] = e[3], r[4] = o * e[4], r[5] = o * e[5], r[6] = o * e[6], r[7] = e[7], r[8] = a * e[8], r[9] = a * e[9], r[10] = a * e[10], r[11] = e[11], r[12] = e[12], r[13] = e[13], r[14] = e[14], r[15] = e[15], r);
	}
	static multiplyByUniformScale(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.number("scale", e), M.typeOf.object("result", n), n[0] = t[0] * e, n[1] = t[1] * e, n[2] = t[2] * e, n[3] = t[3], n[4] = t[4] * e, n[5] = t[5] * e, n[6] = t[6] * e, n[7] = t[7], n[8] = t[8] * e, n[9] = t[9] * e, n[10] = t[10] * e, n[11] = t[11], n[12] = t[12], n[13] = t[13], n[14] = t[14], n[15] = t[15], n;
	}
	static multiplyByVector(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = e.x, i = e.y, o = e.z, a = e.w, s = t[0] * r + t[4] * i + t[8] * o + t[12] * a, u = t[1] * r + t[5] * i + t[9] * o + t[13] * a, c = t[2] * r + t[6] * i + t[10] * o + t[14] * a, l = t[3] * r + t[7] * i + t[11] * o + t[15] * a;
		return n.x = s, n.y = u, n.z = c, n.w = l, n;
	}
	static multiplyByPointAsVector(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = e.x, i = e.y, o = e.z, a = t[0] * r + t[4] * i + t[8] * o, s = t[1] * r + t[5] * i + t[9] * o, u = t[2] * r + t[6] * i + t[10] * o;
		return n.x = a, n.y = s, n.z = u, n;
	}
	static multiplyByPoint(t, e, n) {
		M.typeOf.object("matrix", t), M.typeOf.object("cartesian", e), M.typeOf.object("result", n);
		const r = e.x, i = e.y, o = e.z, a = t[0] * r + t[4] * i + t[8] * o + t[12], s = t[1] * r + t[5] * i + t[9] * o + t[13], u = t[2] * r + t[6] * i + t[10] * o + t[14];
		return n.x = a, n.y = s, n.z = u, n;
	}
	static multiplyByScalar(t, e, n) {
		return M.typeOf.object("matrix", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n[0] = t[0] * e, n[1] = t[1] * e, n[2] = t[2] * e, n[3] = t[3] * e, n[4] = t[4] * e, n[5] = t[5] * e, n[6] = t[6] * e, n[7] = t[7] * e, n[8] = t[8] * e, n[9] = t[9] * e, n[10] = t[10] * e, n[11] = t[11] * e, n[12] = t[12] * e, n[13] = t[13] * e, n[14] = t[14] * e, n[15] = t[15] * e, n;
	}
	static negate(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e[0] = -t[0], e[1] = -t[1], e[2] = -t[2], e[3] = -t[3], e[4] = -t[4], e[5] = -t[5], e[6] = -t[6], e[7] = -t[7], e[8] = -t[8], e[9] = -t[9], e[10] = -t[10], e[11] = -t[11], e[12] = -t[12], e[13] = -t[13], e[14] = -t[14], e[15] = -t[15], e;
	}
	static transpose(t, e) {
		M.typeOf.object("matrix", t), M.typeOf.object("result", e);
		const n = t[1], r = t[2], i = t[3], o = t[6], a = t[7], s = t[11];
		return e[0] = t[0], e[1] = t[4], e[2] = t[8], e[3] = t[12], e[4] = n, e[5] = t[5], e[6] = t[9], e[7] = t[13], e[8] = r, e[9] = o, e[10] = t[10], e[11] = t[14], e[12] = i, e[13] = a, e[14] = s, e[15] = t[15], e;
	}
	static abs(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e[0] = Math.abs(t[0]), e[1] = Math.abs(t[1]), e[2] = Math.abs(t[2]), e[3] = Math.abs(t[3]), e[4] = Math.abs(t[4]), e[5] = Math.abs(t[5]), e[6] = Math.abs(t[6]), e[7] = Math.abs(t[7]), e[8] = Math.abs(t[8]), e[9] = Math.abs(t[9]), e[10] = Math.abs(t[10]), e[11] = Math.abs(t[11]), e[12] = Math.abs(t[12]), e[13] = Math.abs(t[13]), e[14] = Math.abs(t[14]), e[15] = Math.abs(t[15]), e;
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t[12] === e[12] && t[13] === e[13] && t[14] === e[14] && t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[8] === e[8] && t[9] === e[9] && t[10] === e[10] && t[3] === e[3] && t[7] === e[7] && t[11] === e[11] && t[15] === e[15];
	}
	static equalsEpsilon(t, e, n) {
		return n = n ?? 0, t === e || N(t) && N(e) && Math.abs(t[0] - e[0]) <= n && Math.abs(t[1] - e[1]) <= n && Math.abs(t[2] - e[2]) <= n && Math.abs(t[3] - e[3]) <= n && Math.abs(t[4] - e[4]) <= n && Math.abs(t[5] - e[5]) <= n && Math.abs(t[6] - e[6]) <= n && Math.abs(t[7] - e[7]) <= n && Math.abs(t[8] - e[8]) <= n && Math.abs(t[9] - e[9]) <= n && Math.abs(t[10] - e[10]) <= n && Math.abs(t[11] - e[11]) <= n && Math.abs(t[12] - e[12]) <= n && Math.abs(t[13] - e[13]) <= n && Math.abs(t[14] - e[14]) <= n && Math.abs(t[15] - e[15]) <= n;
	}
	static getTranslation(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e.x = t[12], e.y = t[13], e.z = t[14], e;
	}
	static getMatrix3(t, e) {
		return M.typeOf.object("matrix", t), M.typeOf.object("result", e), e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[4], e[4] = t[5], e[5] = t[6], e[6] = t[8], e[7] = t[9], e[8] = t[10], e;
	}
	static inverse(e, n) {
		M.typeOf.object("matrix", e), M.typeOf.object("result", n);
		const r = e[0], i = e[4], o = e[8], a = e[12], s = e[1], u = e[5], c = e[9], l = e[13], h = e[2], f = e[6], p = e[10], d = e[14], m = e[3], y = e[7], g = e[11], w = e[15];
		let E = p * w, O = d * g, _ = f * w, b = d * y, T = f * g, x = p * y, A = h * w, R = d * m, S = h * g, I = p * m, N = h * y, v = f * m;
		const P = E * u + b * c + T * l - (O * u + _ * c + x * l), C = O * s + A * c + I * l - (E * s + R * c + S * l), L = _ * s + R * u + N * l - (b * s + A * u + v * l), U = x * s + S * u + v * c - (T * s + I * u + N * c), D = O * i + _ * o + x * a - (E * i + b * o + T * a), z = E * r + R * o + S * a - (O * r + A * o + I * a), j = b * r + A * i + v * a - (_ * r + R * i + N * a), F = T * r + I * i + N * o - (x * r + S * i + v * o);
		E = o * l, O = a * c, _ = i * l, b = a * u, T = i * c, x = o * u, A = r * l, R = a * s, S = r * c, I = o * s, N = r * u, v = i * s;
		const B = E * y + b * g + T * w - (O * y + _ * g + x * w), G = O * m + A * g + I * w - (E * m + R * g + S * w), k = _ * m + R * y + N * w - (b * m + A * y + v * w), W = x * m + S * y + v * g - (T * m + I * y + N * g), H = _ * p + x * d + O * f - (T * d + E * f + b * p), V = S * d + E * h + R * p - (A * p + I * d + O * h), X = A * f + v * d + b * h - (N * d + _ * h + R * f), Y = N * p + T * h + I * f - (S * f + v * p + x * h);
		let $ = r * P + i * C + o * L + a * U;
		if (Math.abs($) < q.EPSILON21) {
			if (dt.equalsEpsilon(t.getMatrix3(e, Gt), kt, q.EPSILON7) && J.equals(t.getRow(e, 3, Wt), Ht)) return n[0] = 0, n[1] = 0, n[2] = 0, n[3] = 0, n[4] = 0, n[5] = 0, n[6] = 0, n[7] = 0, n[8] = 0, n[9] = 0, n[10] = 0, n[11] = 0, n[12] = -e[12], n[13] = -e[13], n[14] = -e[14], n[15] = 1, n;
			throw new Nt("matrix is not invertible because its determinate is zero.");
		}
		return $ = 1 / $, n[0] = P * $, n[1] = C * $, n[2] = L * $, n[3] = U * $, n[4] = D * $, n[5] = z * $, n[6] = j * $, n[7] = F * $, n[8] = B * $, n[9] = G * $, n[10] = k * $, n[11] = W * $, n[12] = H * $, n[13] = V * $, n[14] = X * $, n[15] = Y * $, n;
	}
	static inverseTransformation(t, e) {
		M.typeOf.object("matrix", t), M.typeOf.object("result", e);
		const n = t[0], r = t[1], i = t[2], o = t[4], a = t[5], s = t[6], u = t[8], c = t[9], l = t[10], h = t[12], f = t[13], p = t[14], d = -n * h - r * f - i * p, m = -o * h - a * f - s * p, y = -u * h - c * f - l * p;
		return e[0] = n, e[1] = o, e[2] = u, e[3] = 0, e[4] = r, e[5] = a, e[6] = c, e[7] = 0, e[8] = i, e[9] = s, e[10] = l, e[11] = 0, e[12] = d, e[13] = m, e[14] = y, e[15] = 1, e;
	}
	static inverseTranspose(e, n) {
		return M.typeOf.object("matrix", e), M.typeOf.object("result", n), t.inverse(t.transpose(e, Vt), n);
	}
	get length() {
		return t.packedLength;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	static equalsArray(t, e, n) {
		return t[0] === e[n] && t[1] === e[n + 1] && t[2] === e[n + 2] && t[3] === e[n + 3] && t[4] === e[n + 4] && t[5] === e[n + 5] && t[6] === e[n + 6] && t[7] === e[n + 7] && t[8] === e[n + 8] && t[9] === e[n + 9] && t[10] === e[n + 10] && t[11] === e[n + 11] && t[12] === e[n + 12] && t[13] === e[n + 13] && t[14] === e[n + 14] && t[15] === e[n + 15];
	}
	equalsEpsilon(e, n) {
		return t.equalsEpsilon(this, e, n);
	}
	toString() {
		return `(${this[0]}, ${this[4]}, ${this[8]}, ${this[12]})\n(${this[1]}, ${this[5]}, ${this[9]}, ${this[13]})\n(${this[2]}, ${this[6]}, ${this[10]}, ${this[14]})\n(${this[3]}, ${this[7]}, ${this[11]}, ${this[15]})`;
	}
};
Pt.packedLength = 16, Pt.fromArray = Pt.unpack, Pt.IDENTITY = Object.freeze(new Pt(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)), Pt.ZERO = Object.freeze(new Pt(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)), Pt.COLUMN0ROW0 = 0, Pt.COLUMN0ROW1 = 1, Pt.COLUMN0ROW2 = 2, Pt.COLUMN0ROW3 = 3, Pt.COLUMN1ROW0 = 4, Pt.COLUMN1ROW1 = 5, Pt.COLUMN1ROW2 = 6, Pt.COLUMN1ROW3 = 7, Pt.COLUMN2ROW0 = 8, Pt.COLUMN2ROW1 = 9, Pt.COLUMN2ROW2 = 10, Pt.COLUMN2ROW3 = 11, Pt.COLUMN3ROW0 = 12, Pt.COLUMN3ROW1 = 13, Pt.COLUMN3ROW2 = 14, Pt.COLUMN3ROW3 = 15;
const Ct = new k(), qt = new k(), Lt = new k(), Ut = new k(), Dt = new k(), zt = new k(), jt = new k(), Ft = new k(), Bt = new k(), Gt = new dt(), kt = new dt(), Wt = new J(), Ht = new J(0, 0, 0, 1), Vt = new Pt(), Xt = {
	SCALAR: "SCALAR",
	VEC2: "VEC2",
	VEC3: "VEC3",
	VEC4: "VEC4",
	MAT2: "MAT2",
	MAT3: "MAT3",
	MAT4: "MAT4",
	getMathType: function(t) {
		switch (t) {
			case Xt.SCALAR: return Number;
			case Xt.VEC2: return D;
			case Xt.VEC3: return k;
			case Xt.VEC4: return J;
			case Xt.MAT2: return st;
			case Xt.MAT3: return dt;
			case Xt.MAT4: return Pt;
			default: throw new v("attributeType is not a valid value.");
		}
	},
	getNumberOfComponents: function(t) {
		switch (t) {
			case Xt.SCALAR: return 1;
			case Xt.VEC2: return 2;
			case Xt.VEC3: return 3;
			case Xt.VEC4:
			case Xt.MAT2: return 4;
			case Xt.MAT3: return 9;
			case Xt.MAT4: return 16;
			default: throw new v("attributeType is not a valid value.");
		}
	},
	getAttributeLocationCount: function(t) {
		switch (t) {
			case Xt.SCALAR:
			case Xt.VEC2:
			case Xt.VEC3:
			case Xt.VEC4: return 1;
			case Xt.MAT2: return 2;
			case Xt.MAT3: return 3;
			case Xt.MAT4: return 4;
			default: throw new v("attributeType is not a valid value.");
		}
	},
	getGlslType: function(t) {
		switch (M.typeOf.string("attributeType", t), t) {
			case Xt.SCALAR: return "float";
			case Xt.VEC2: return "vec2";
			case Xt.VEC3: return "vec3";
			case Xt.VEC4: return "vec4";
			case Xt.MAT2: return "mat2";
			case Xt.MAT3: return "mat3";
			case Xt.MAT4: return "mat4";
			default: throw new v("attributeType is not a valid value.");
		}
	}
};
Object.freeze(Xt);
const Yt = 1 / 256, $t = {
	octEncodeInRange: function(t, e, n) {
		M.defined("vector", t), M.defined("result", n);
		const r = k.magnitudeSquared(t);
		if (Math.abs(r - 1) > q.EPSILON6) throw new v("vector must be normalized.");
		if (n.x = t.x / (Math.abs(t.x) + Math.abs(t.y) + Math.abs(t.z)), n.y = t.y / (Math.abs(t.x) + Math.abs(t.y) + Math.abs(t.z)), t.z < 0) {
			const t = n.x, e = n.y;
			n.x = (1 - Math.abs(e)) * q.signNotZero(t), n.y = (1 - Math.abs(t)) * q.signNotZero(e);
		}
		return n.x = q.toSNorm(n.x, e), n.y = q.toSNorm(n.y, e), n;
	},
	octEncode: function(t, e) {
		return $t.octEncodeInRange(t, 255, e);
	}
}, Zt = new D(), Qt = /* @__PURE__ */ new Uint8Array(1);
function Kt(t) {
	return Qt[0] = t, Qt[0];
}
$t.octEncodeToCartesian4 = function(t, e) {
	return $t.octEncodeInRange(t, 65535, Zt), e.x = Kt(Zt.x * Yt), e.y = Kt(Zt.x), e.z = Kt(Zt.y * Yt), e.w = Kt(Zt.y), e;
}, $t.octDecodeInRange = function(t, e, n, r) {
	if (M.defined("result", r), t < 0 || t > n || e < 0 || e > n) throw new v(`x and y must be unsigned normalized integers between 0 and ${n}`);
	if (r.x = q.fromSNorm(t, n), r.y = q.fromSNorm(e, n), r.z = 1 - (Math.abs(r.x) + Math.abs(r.y)), r.z < 0) {
		const t = r.x;
		r.x = (1 - Math.abs(r.y)) * q.signNotZero(t), r.y = (1 - Math.abs(t)) * q.signNotZero(r.y);
	}
	return k.normalize(r, r);
}, $t.octDecode = function(t, e, n) {
	return $t.octDecodeInRange(t, e, 255, n);
}, $t.octDecodeFromCartesian4 = function(t, e) {
	M.typeOf.object("encoded", t), M.typeOf.object("result", e);
	const n = t.x, r = t.y, i = t.z, o = t.w;
	if (n < 0 || n > 255 || r < 0 || r > 255 || i < 0 || i > 255 || o < 0 || o > 255) throw new v("x, y, z, and w must be unsigned normalized integers between 0 and 255");
	const a = 256 * n + r, s = 256 * i + o;
	return $t.octDecodeInRange(a, s, 65535, e);
}, $t.octPackFloat = function(t) {
	return M.defined("encoded", t), 256 * t.x + t.y;
};
const Jt = new D();
function te(t) {
	return t >> 1 ^ -(1 & t);
}
$t.octEncodeFloat = function(t) {
	return $t.octEncode(t, Jt), $t.octPackFloat(Jt);
}, $t.octDecodeFloat = function(t, e) {
	M.defined("value", t);
	const n = t / 256, r = Math.floor(n), i = 256 * (n - r);
	return $t.octDecode(r, i, e);
}, $t.octPack = function(t, e, n, r) {
	M.defined("v1", t), M.defined("v2", e), M.defined("v3", n), M.defined("result", r);
	const i = $t.octEncodeFloat(t), o = $t.octEncodeFloat(e), a = $t.octEncode(n, Jt);
	return r.x = 65536 * a.x + i, r.y = 65536 * a.y + o, r;
}, $t.octUnpack = function(t, e, n, r) {
	M.defined("packed", t), M.defined("v1", e), M.defined("v2", n), M.defined("v3", r);
	let i = t.x / 65536;
	const o = Math.floor(i), a = 65536 * (i - o);
	i = t.y / 65536;
	const s = Math.floor(i), u = 65536 * (i - s);
	$t.octDecodeFloat(a, e), $t.octDecodeFloat(u, n), $t.octDecode(o, s, r);
}, $t.compressTextureCoordinates = function(t) {
	return M.defined("textureCoordinates", t), 4096 * (4095 * t.x | 0) + (4095 * t.y | 0);
}, $t.decompressTextureCoordinates = function(t, e) {
	M.defined("compressed", t), M.defined("result", e);
	const n = t / 4096, r = Math.floor(n);
	return e.x = r / 4095, e.y = (t - 4096 * r) / 4095, e;
}, $t.zigZagDeltaDecode = function(t, e, n) {
	M.defined("uBuffer", t), M.defined("vBuffer", e), M.typeOf.number.equals("uBuffer.length", "vBuffer.length", t.length, e.length), N(n) && M.typeOf.number.equals("uBuffer.length", "heightBuffer.length", t.length, n.length);
	const r = t.length;
	let i = 0, o = 0, a = 0;
	for (let s = 0; s < r; ++s) i += te(t[s]), o += te(e[s]), t[s] = i, e[s] = o, N(n) && (a += te(n[s]), n[s] = a);
}, $t.dequantize = function(t, e, n, r) {
	M.defined("typedArray", t), M.defined("componentDatatype", e), M.defined("type", n), M.defined("count", r);
	const i = Xt.getNumberOfComponents(n);
	let o;
	switch (e) {
		case K.BYTE:
			o = 127;
			break;
		case K.UNSIGNED_BYTE:
			o = 255;
			break;
		case K.SHORT:
			o = 32767;
			break;
		case K.UNSIGNED_SHORT:
			o = 65535;
			break;
		case K.INT:
			o = 2147483647;
			break;
		case K.UNSIGNED_INT:
			o = 4294967295;
			break;
		default: throw new v(`Cannot dequantize component datatype: ${e}`);
	}
	const a = new Float32Array(r * i);
	for (let s = 0; s < r; s++) for (let e = 0; e < i; e++) {
		const n = s * i + e;
		a[n] = Math.max(t[n] / o, -1);
	}
	return a;
}, $t.encodeRGB8 = function(t) {
	return M.typeOf.object("color", t), 65536 * Math.round(q.clamp(255 * t.red, 0, 255)) + 256 * Math.round(q.clamp(255 * t.green, 0, 255)) + Math.round(q.clamp(255 * t.blue, 0, 255));
}, $t.decodeRGB8 = function(t, e) {
	return M.typeOf.number("encoded", t), M.typeOf.object("result", e), t = Math.floor(t), e.red = (t >> 16 & 255) / 255, e.green = (t >> 8 & 255) / 255, e.blue = (255 & t) / 255, e;
}, $t.decodeRGB565 = function(t, e) {
	M.defined("typedArray", t);
	const n = 3 * t.length;
	N(e) && M.typeOf.number.equals("result.length", "typedArray.length * 3", e.length, n);
	const r = t.length;
	N(e) || (e = new Float32Array(3 * r));
	const i = 1 / 31, o = 1 / 63;
	for (let a = 0; a < r; a++) {
		const n = t[a], r = n >> 11, s = n >> 5 & 63, u = 31 & n, c = 3 * a;
		e[c] = r * i, e[c + 1] = s * o, e[c + 2] = u * i;
	}
	return e;
};
const ee = {
	OUTSIDE: -1,
	INTERSECTING: 0,
	INSIDE: 1
};
Object.freeze(ee);
let ne = new k();
var re = class t {
	constructor(t, e, n) {
		this.minimum = k.clone(t ?? k.ZERO), this.maximum = k.clone(e ?? k.ZERO), n = N(n) ? k.clone(n) : k.midpoint(this.minimum, this.maximum, new k()), this.center = n;
	}
	static fromCorners(e, n, r) {
		return M.defined("minimum", e), M.defined("maximum", n), N(r) || (r = new t()), r.minimum = k.clone(e, r.minimum), r.maximum = k.clone(n, r.maximum), r.center = k.midpoint(e, n, r.center), r;
	}
	static fromPoints(e, n) {
		if (N(n) || (n = new t()), !N(e) || 0 === e.length) return n.minimum = k.clone(k.ZERO, n.minimum), n.maximum = k.clone(k.ZERO, n.maximum), n.center = k.clone(k.ZERO, n.center), n;
		let r = e[0].x, i = e[0].y, o = e[0].z, a = e[0].x, s = e[0].y, u = e[0].z;
		const c = e.length;
		for (let t = 1; t < c; t++) {
			const n = e[t], c = n.x, l = n.y, h = n.z;
			r = Math.min(c, r), a = Math.max(c, a), i = Math.min(l, i), s = Math.max(l, s), o = Math.min(h, o), u = Math.max(h, u);
		}
		const l = n.minimum;
		l.x = r, l.y = i, l.z = o;
		const h = n.maximum;
		return h.x = a, h.y = s, h.z = u, n.center = k.midpoint(l, h, n.center), n;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.minimum = k.clone(e.minimum, n.minimum), n.maximum = k.clone(e.maximum, n.maximum), n.center = k.clone(e.center, n.center), n) : new t(e.minimum, e.maximum, e.center);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && k.equals(t.center, e.center) && k.equals(t.minimum, e.minimum) && k.equals(t.maximum, e.maximum);
	}
	static intersectPlane(t, e) {
		M.defined("box", t), M.defined("plane", e), ne = k.subtract(t.maximum, t.minimum, ne);
		const n = k.multiplyByScalar(ne, .5, ne), r = e.normal, i = n.x * Math.abs(r.x) + n.y * Math.abs(r.y) + n.z * Math.abs(r.z), o = k.dot(t.center, r) + e.distance;
		return o - i > 0 ? ee.INSIDE : o + i < 0 ? ee.OUTSIDE : ee.INTERSECTING;
	}
	static intersectAxisAlignedBoundingBox(t, e) {
		return M.defined("box", t), M.defined("other", e), t.minimum.x <= e.maximum.x && t.maximum.x >= e.minimum.x && t.minimum.y <= e.maximum.y && t.maximum.y >= e.minimum.y && t.minimum.z <= e.maximum.z && t.maximum.z >= e.minimum.z;
	}
	clone(e) {
		return t.clone(this, e);
	}
	intersectPlane(e) {
		return t.intersectPlane(this, e);
	}
	intersectAxisAlignedBoundingBox(e) {
		return t.intersectAxisAlignedBoundingBox(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
};
const ie = new k(), oe = new k();
function ae(t, e, n, r, i) {
	if (!N(t)) throw new v("cartesian is required.");
	if (!N(e)) throw new v("oneOverRadii is required.");
	if (!N(n)) throw new v("oneOverRadiiSquared is required.");
	if (!N(r)) throw new v("centerToleranceSquared is required.");
	const o = t.x, a = t.y, s = t.z, u = e.x, c = e.y, l = e.z, h = o * o * u * u, f = a * a * c * c, p = s * s * l * l, d = h + f + p, m = Math.sqrt(1 / d), y = k.multiplyByScalar(t, m, ie);
	if (d < r) return isFinite(m) ? k.clone(y, i) : void 0;
	const g = n.x, w = n.y, E = n.z, O = oe;
	O.x = y.x * g * 2, O.y = y.y * w * 2, O.z = y.z * E * 2;
	let _, b, T, x, A, R, S, I, M, P, C, L = (1 - m) * k.magnitude(t) / (.5 * k.magnitude(O)), U = 0;
	do
		L -= U, T = 1 / (1 + L * g), x = 1 / (1 + L * w), A = 1 / (1 + L * E), R = T * T, S = x * x, I = A * A, M = R * T, P = S * x, C = I * A, _ = h * R + f * S + p * I - 1, b = h * M * g + f * P * w + p * C * E, U = _ / (-2 * b);
	while (Math.abs(_) > q.EPSILON12);
	return N(i) ? (i.x = o * T, i.y = a * x, i.z = s * A, i) : new k(o * T, a * x, s * A);
}
var se = class t {
	constructor(t, e, n) {
		this.longitude = t ?? 0, this.latitude = e ?? 0, this.height = n ?? 0;
	}
	static fromRadians(e, n, r, i) {
		return M.typeOf.number("longitude", e), M.typeOf.number("latitude", n), r = r ?? 0, N(i) ? (i.longitude = e, i.latitude = n, i.height = r, i) : new t(e, n, r);
	}
	static fromDegrees(e, n, r, i) {
		return M.typeOf.number("longitude", e), M.typeOf.number("latitude", n), e = q.toRadians(e), n = q.toRadians(n), t.fromRadians(e, n, r, i);
	}
	static fromCartesian(e, n, r) {
		const i = N(n) ? n.oneOverRadii : t._ellipsoidOneOverRadii, o = N(n) ? n.oneOverRadiiSquared : t._ellipsoidOneOverRadiiSquared, a = ae(e, i, o, N(n) ? n._centerToleranceSquared : t._ellipsoidCenterToleranceSquared, ce);
		if (!N(a)) return;
		let s = k.multiplyComponents(a, o, ue);
		s = k.normalize(s, s);
		const u = k.subtract(e, a, le), c = Math.atan2(s.y, s.x), l = Math.asin(s.z), h = q.sign(k.dot(u, e)) * k.magnitude(u);
		return N(r) ? (r.longitude = c, r.latitude = l, r.height = h, r) : new t(c, l, h);
	}
	static toCartesian(t, e, n) {
		return M.defined("cartographic", t), k.fromRadians(t.longitude, t.latitude, t.height, e, n);
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.longitude = e.longitude, n.latitude = e.latitude, n.height = e.height, n) : new t(e.longitude, e.latitude, e.height);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t.longitude === e.longitude && t.latitude === e.latitude && t.height === e.height;
	}
	static equalsEpsilon(t, e, n) {
		return n = n ?? 0, t === e || N(t) && N(e) && Math.abs(t.longitude - e.longitude) <= n && Math.abs(t.latitude - e.latitude) <= n && Math.abs(t.height - e.height) <= n;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, n) {
		return t.equalsEpsilon(this, e, n);
	}
	toString() {
		return `(${this.longitude}, ${this.latitude}, ${this.height})`;
	}
	static _ellipsoidOneOverRadii = new k(1 / 6378137, 1 / 6378137, 1 / 6356752.314245179);
	static _ellipsoidOneOverRadiiSquared = new k(1 / 40680631590769, 1 / 40680631590769, 1 / 40408299984661.445);
	static _ellipsoidCenterToleranceSquared = q.EPSILON1;
};
se.ZERO = Object.freeze(new se(0, 0, 0));
const ue = new k(), ce = new k(), le = new k();
function he(t, e, n, r) {
	e = e ?? 0, n = n ?? 0, r = r ?? 0, M.typeOf.number.greaterThanOrEquals("x", e, 0), M.typeOf.number.greaterThanOrEquals("y", n, 0), M.typeOf.number.greaterThanOrEquals("z", r, 0), t._radii = new k(e, n, r), t._radiiSquared = new k(e * e, n * n, r * r), t._radiiToTheFourth = new k(e * e * e * e, n * n * n * n, r * r * r * r), t._oneOverRadii = new k(0 === e ? 0 : 1 / e, 0 === n ? 0 : 1 / n, 0 === r ? 0 : 1 / r), t._oneOverRadiiSquared = new k(0 === e ? 0 : 1 / (e * e), 0 === n ? 0 : 1 / (n * n), 0 === r ? 0 : 1 / (r * r)), t._minimumRadius = Math.min(e, n, r), t._maximumRadius = Math.max(e, n, r), t._centerToleranceSquared = q.EPSILON1, 0 !== t._radiiSquared.z && (t._squaredXOverSquaredZ = t._radiiSquared.x / t._radiiSquared.z);
}
var fe = class t {
	constructor(t, e, n) {
		this._radii = void 0, this._radiiSquared = void 0, this._radiiToTheFourth = void 0, this._oneOverRadii = void 0, this._oneOverRadiiSquared = void 0, this._minimumRadius = void 0, this._maximumRadius = void 0, this._centerToleranceSquared = void 0, this._squaredXOverSquaredZ = void 0, he(this, t, e, n);
	}
	get radii() {
		return this._radii;
	}
	get radiiSquared() {
		return this._radiiSquared;
	}
	get radiiToTheFourth() {
		return this._radiiToTheFourth;
	}
	get oneOverRadii() {
		return this._oneOverRadii;
	}
	get oneOverRadiiSquared() {
		return this._oneOverRadiiSquared;
	}
	get minimumRadius() {
		return this._minimumRadius;
	}
	get maximumRadius() {
		return this._maximumRadius;
	}
	static clone(e, n) {
		if (!N(e)) return;
		const r = e._radii;
		return N(n) ? (k.clone(r, n._radii), k.clone(e._radiiSquared, n._radiiSquared), k.clone(e._radiiToTheFourth, n._radiiToTheFourth), k.clone(e._oneOverRadii, n._oneOverRadii), k.clone(e._oneOverRadiiSquared, n._oneOverRadiiSquared), n._minimumRadius = e._minimumRadius, n._maximumRadius = e._maximumRadius, n._centerToleranceSquared = e._centerToleranceSquared, n) : new t(r.x, r.y, r.z);
	}
	static fromCartesian3(e, n) {
		return N(n) || (n = new t()), N(e) ? (he(n, e.x, e.y, e.z), n) : n;
	}
	static get default() {
		return t._default;
	}
	static set default(e) {
		M.typeOf.object("value", e), t._default = e, k._ellipsoidRadiiSquared = e.radiiSquared, se._ellipsoidOneOverRadii = e.oneOverRadii, se._ellipsoidOneOverRadiiSquared = e.oneOverRadiiSquared, se._ellipsoidCenterToleranceSquared = e._centerToleranceSquared;
	}
	clone(e) {
		return t.clone(this, e);
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, k.pack(t._radii, e, n), e;
	}
	static unpack(e, n, r) {
		M.defined("array", e), n = n ?? 0;
		const i = k.unpack(e, n);
		return t.fromCartesian3(i, r);
	}
	geodeticSurfaceNormalCartographic(t, e) {
		M.typeOf.object("cartographic", t);
		const n = t.longitude, r = t.latitude, i = Math.cos(r), o = i * Math.cos(n), a = i * Math.sin(n), s = Math.sin(r);
		return N(e) || (e = new k()), e.x = o, e.y = a, e.z = s, k.normalize(e, e);
	}
	geodeticSurfaceNormal(t, e) {
		if (M.typeOf.object("cartesian", t), isNaN(t.x) || isNaN(t.y) || isNaN(t.z)) throw new v("cartesian has a NaN component");
		if (!k.equalsEpsilon(t, k.ZERO, q.EPSILON14)) return N(e) || (e = new k()), e = k.multiplyComponents(t, this._oneOverRadiiSquared, e), k.normalize(e, e);
	}
	cartographicToCartesian(t, e) {
		const n = pe, r = de;
		this.geodeticSurfaceNormalCartographic(t, n), k.multiplyComponents(this._radiiSquared, n, r);
		const i = Math.sqrt(k.dot(n, r));
		return k.divideByScalar(r, i, r), k.multiplyByScalar(n, t.height, n), N(e) || (e = new k()), k.add(r, n, e);
	}
	cartographicArrayToCartesianArray(t, e) {
		M.defined("cartographics", t);
		const n = t.length;
		N(e) ? e.length = n : e = new Array(n);
		for (let r = 0; r < n; r++) e[r] = this.cartographicToCartesian(t[r], e[r]);
		return e;
	}
	cartesianToCartographic(t, e) {
		const n = this.scaleToGeodeticSurface(t, ye);
		if (!N(n)) return;
		const r = this.geodeticSurfaceNormal(n, me), i = k.subtract(t, n, ge), o = Math.atan2(r.y, r.x), a = Math.asin(r.z), s = q.sign(k.dot(i, t)) * k.magnitude(i);
		return N(e) ? (e.longitude = o, e.latitude = a, e.height = s, e) : new se(o, a, s);
	}
	cartesianArrayToCartographicArray(t, e) {
		M.defined("cartesians", t);
		const n = t.length;
		N(e) ? e.length = n : e = new Array(n);
		for (let r = 0; r < n; ++r) e[r] = this.cartesianToCartographic(t[r], e[r]);
		return e;
	}
	scaleToGeodeticSurface(t, e) {
		return ae(t, this._oneOverRadii, this._oneOverRadiiSquared, this._centerToleranceSquared, e);
	}
	scaleToGeocentricSurface(t, e) {
		M.typeOf.object("cartesian", t), N(e) || (e = new k());
		const n = t.x, r = t.y, i = t.z, o = this._oneOverRadiiSquared, a = 1 / Math.sqrt(n * n * o.x + r * r * o.y + i * i * o.z);
		return k.multiplyByScalar(t, a, e);
	}
	transformPositionToScaledSpace(t, e) {
		return N(e) || (e = new k()), k.multiplyComponents(t, this._oneOverRadii, e);
	}
	transformPositionFromScaledSpace(t, e) {
		return N(e) || (e = new k()), k.multiplyComponents(t, this._radii, e);
	}
	equals(t) {
		return this === t || N(t) && k.equals(this._radii, t._radii);
	}
	toString() {
		return this._radii.toString();
	}
	getSurfaceNormalIntersectionWithZAxis(t, e, n) {
		if (M.typeOf.object("position", t), !q.equalsEpsilon(this._radii.x, this._radii.y, q.EPSILON15)) throw new v("Ellipsoid must be an ellipsoid of revolution (radii.x == radii.y)");
		M.typeOf.number.greaterThan("Ellipsoid.radii.z", this._radii.z, 0), e = e ?? 0;
		const r = this._squaredXOverSquaredZ;
		if (N(n) || (n = new k()), n.x = 0, n.y = 0, n.z = t.z * (1 - r), !(Math.abs(n.z) >= this._radii.z - e)) return n;
	}
	getLocalCurvature(t, e) {
		M.typeOf.object("surfacePosition", t), N(e) || (e = new D());
		const n = this.getSurfaceNormalIntersectionWithZAxis(t, 0, we), r = k.distance(t, n), i = r * (this.minimumRadius * r / this.maximumRadius ** 2) ** 2;
		return D.fromElements(1 / r, 1 / i, e);
	}
	surfaceArea(t) {
		M.typeOf.object("rectangle", t);
		const e = t.west;
		let n = t.east;
		const r = t.south, i = t.north;
		for (; n < e;) n += q.TWO_PI;
		const o = this._radiiSquared, a = o.x, s = o.y, u = o.z, c = a * s;
		return _e(r, i, function(t) {
			const r = Math.cos(t), i = Math.sin(t);
			return Math.cos(t) * _e(e, n, function(t) {
				const e = Math.cos(t), n = Math.sin(t);
				return Math.sqrt(c * i * i + u * (s * e * e + a * n * n) * r * r);
			});
		});
	}
};
fe.WGS84 = Object.freeze(new fe(6378137, 6378137, 6356752.314245179)), fe.UNIT_SPHERE = Object.freeze(new fe(1, 1, 1)), fe.MOON = Object.freeze(new fe(q.LUNAR_RADIUS, q.LUNAR_RADIUS, q.LUNAR_RADIUS)), fe.MARS = Object.freeze(new fe(3396190, 3396190, 3376200)), fe._default = fe.WGS84, fe.packedLength = k.packedLength, fe.prototype.geocentricSurfaceNormal = k.normalize;
const pe = new k(), de = new k(), me = new k(), ye = new k(), ge = new k(), we = new k(), Ee = [
	.14887433898163,
	.43339539412925,
	.67940956829902,
	.86506336668898,
	.97390652851717,
	0
], Oe = [
	.29552422471475,
	.26926671930999,
	.21908636251598,
	.14945134915058,
	.066671344308684,
	0
];
function _e(t, e, n) {
	M.typeOf.number("a", t), M.typeOf.number("b", e), M.typeOf.func("func", n);
	const r = .5 * (e + t), i = .5 * (e - t);
	let o = 0;
	for (let a = 0; a < 5; a++) {
		const t = i * Ee[a];
		o += Oe[a] * (n(r + t) + n(r - t));
	}
	return o *= i, o;
}
var be = class {
	constructor(t) {
		this._ellipsoid = t ?? fe.default, this._semimajorAxis = this._ellipsoid.maximumRadius, this._oneOverSemimajorAxis = 1 / this._semimajorAxis;
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	project(t, e) {
		const n = this._semimajorAxis, r = t.longitude * n, i = t.latitude * n, o = t.height;
		return N(e) ? (e.x = r, e.y = i, e.z = o, e) : new k(r, i, o);
	}
	unproject(t, e) {
		if (!N(t)) throw new v("cartesian is required");
		const n = this._oneOverSemimajorAxis, r = t.x * n, i = t.y * n, o = t.z;
		return N(e) ? (e.longitude = r, e.latitude = i, e.height = o, e) : new se(r, i, o);
	}
}, Te = class t {
	constructor(t, e, n) {
		this.heading = t ?? 0, this.pitch = e ?? 0, this.roll = n ?? 0;
	}
	static fromQuaternion(e, n) {
		if (!N(e)) throw new v("quaternion is required");
		N(n) || (n = new t());
		const r = 2 * (e.w * e.y - e.z * e.x), i = 1 - 2 * (e.x * e.x + e.y * e.y), o = 2 * (e.w * e.x + e.y * e.z), a = 1 - 2 * (e.y * e.y + e.z * e.z), s = 2 * (e.w * e.z + e.x * e.y);
		return n.heading = -Math.atan2(s, a), n.roll = Math.atan2(o, i), n.pitch = -q.asinClamped(r), n;
	}
	static fromDegrees(e, n, r, i) {
		if (!N(e)) throw new v("heading is required");
		if (!N(n)) throw new v("pitch is required");
		if (!N(r)) throw new v("roll is required");
		return N(i) || (i = new t()), i.heading = e * q.RADIANS_PER_DEGREE, i.pitch = n * q.RADIANS_PER_DEGREE, i.roll = r * q.RADIANS_PER_DEGREE, i;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.heading = e.heading, n.pitch = e.pitch, n.roll = e.roll, n) : new t(e.heading, e.pitch, e.roll);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t.heading === e.heading && t.pitch === e.pitch && t.roll === e.roll;
	}
	static equalsEpsilon(t, e, n, r) {
		return t === e || N(t) && N(e) && q.equalsEpsilon(t.heading, e.heading, n, r) && q.equalsEpsilon(t.pitch, e.pitch, n, r) && q.equalsEpsilon(t.roll, e.roll, n, r);
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, n, r) {
		return t.equalsEpsilon(this, e, n, r);
	}
	toString() {
		return `(${this.heading}, ${this.pitch}, ${this.roll})`;
	}
};
function xe(t, e, n, r) {
	this.x = t ?? 0, this.y = e ?? 0, this.z = n ?? 0, this.w = r ?? 0;
}
let Ae = new k();
xe.fromAxisAngle = function(t, e, n) {
	M.typeOf.object("axis", t), M.typeOf.number("angle", e);
	const r = e / 2, i = Math.sin(r);
	Ae = k.normalize(t, Ae);
	const o = Ae.x * i, a = Ae.y * i, s = Ae.z * i, u = Math.cos(r);
	return N(n) ? (n.x = o, n.y = a, n.z = s, n.w = u, n) : new xe(o, a, s, u);
};
const Re = [
	1,
	2,
	0
], Se = new Array(3);
xe.fromRotationMatrix = function(t, e) {
	let n, r, i, o, a;
	M.typeOf.object("matrix", t);
	const s = t[dt.COLUMN0ROW0], u = t[dt.COLUMN1ROW1], c = t[dt.COLUMN2ROW2], l = s + u + c;
	if (l > 0) n = Math.sqrt(l + 1), a = .5 * n, n = .5 / n, r = (t[dt.COLUMN1ROW2] - t[dt.COLUMN2ROW1]) * n, i = (t[dt.COLUMN2ROW0] - t[dt.COLUMN0ROW2]) * n, o = (t[dt.COLUMN0ROW1] - t[dt.COLUMN1ROW0]) * n;
	else {
		const e = Re;
		let l = 0;
		u > s && (l = 1), c > s && c > u && (l = 2);
		const h = e[l], f = e[h];
		n = Math.sqrt(t[dt.getElementIndex(l, l)] - t[dt.getElementIndex(h, h)] - t[dt.getElementIndex(f, f)] + 1);
		const p = Se;
		p[l] = .5 * n, n = .5 / n, a = (t[dt.getElementIndex(f, h)] - t[dt.getElementIndex(h, f)]) * n, p[h] = (t[dt.getElementIndex(h, l)] + t[dt.getElementIndex(l, h)]) * n, p[f] = (t[dt.getElementIndex(f, l)] + t[dt.getElementIndex(l, f)]) * n, r = -p[0], i = -p[1], o = -p[2];
	}
	return N(e) ? (e.x = r, e.y = i, e.z = o, e.w = a, e) : new xe(r, i, o, a);
};
const Ie = new xe();
let Ne = new xe(), ve = new xe(), Me = new xe();
xe.fromHeadingPitchRoll = function(t, e) {
	return M.typeOf.object("headingPitchRoll", t), Me = xe.fromAxisAngle(k.UNIT_X, t.roll, Ie), ve = xe.fromAxisAngle(k.UNIT_Y, -t.pitch, e), e = xe.multiply(ve, Me, ve), Ne = xe.fromAxisAngle(k.UNIT_Z, -t.heading, Ie), xe.multiply(Ne, e, e);
};
const Pe = new k(), Ce = new k(), qe = new xe(), Le = new xe(), Ue = new xe();
xe.packedLength = 4, xe.pack = function(t, e, n) {
	return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t.x, e[n++] = t.y, e[n++] = t.z, e[n] = t.w, e;
}, xe.unpack = function(t, e, n) {
	return M.defined("array", t), e = e ?? 0, N(n) || (n = new xe()), n.x = t[e], n.y = t[e + 1], n.z = t[e + 2], n.w = t[e + 3], n;
}, xe.packedInterpolationLength = 3, xe.convertPackedArrayForInterpolation = function(t, e, n, r) {
	xe.unpack(t, 4 * n, Ue), xe.conjugate(Ue, Ue);
	for (let i = 0, o = n - e + 1; i < o; i++) {
		const n = 3 * i;
		xe.unpack(t, 4 * (e + i), qe), xe.multiply(qe, Ue, qe), qe.w < 0 && xe.negate(qe, qe), xe.computeAxis(qe, Pe);
		const o = xe.computeAngle(qe);
		N(r) || (r = []), r[n] = Pe.x * o, r[n + 1] = Pe.y * o, r[n + 2] = Pe.z * o;
	}
}, xe.unpackInterpolationResult = function(t, e, n, r, i) {
	N(i) || (i = new xe()), k.fromArray(t, 0, Ce);
	const o = k.magnitude(Ce);
	return xe.unpack(e, 4 * r, Le), 0 === o ? xe.clone(xe.IDENTITY, qe) : xe.fromAxisAngle(Ce, o, qe), xe.multiply(qe, Le, i);
}, xe.clone = function(t, e) {
	if (N(t)) return N(e) ? (e.x = t.x, e.y = t.y, e.z = t.z, e.w = t.w, e) : new xe(t.x, t.y, t.z, t.w);
}, xe.conjugate = function(t, e) {
	return M.typeOf.object("quaternion", t), M.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = t.w, e;
}, xe.magnitudeSquared = function(t) {
	return M.typeOf.object("quaternion", t), t.x * t.x + t.y * t.y + t.z * t.z + t.w * t.w;
}, xe.magnitude = function(t) {
	return Math.sqrt(xe.magnitudeSquared(t));
}, xe.normalize = function(t, e) {
	M.typeOf.object("result", e);
	const n = 1 / xe.magnitude(t), r = t.x * n, i = t.y * n, o = t.z * n, a = t.w * n;
	return e.x = r, e.y = i, e.z = o, e.w = a, e;
}, xe.inverse = function(t, e) {
	M.typeOf.object("result", e);
	const n = xe.magnitudeSquared(t);
	return e = xe.conjugate(t, e), xe.multiplyByScalar(e, 1 / n, e);
}, xe.add = function(t, e, n) {
	return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x + e.x, n.y = t.y + e.y, n.z = t.z + e.z, n.w = t.w + e.w, n;
}, xe.subtract = function(t, e, n) {
	return M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n), n.x = t.x - e.x, n.y = t.y - e.y, n.z = t.z - e.z, n.w = t.w - e.w, n;
}, xe.negate = function(t, e) {
	return M.typeOf.object("quaternion", t), M.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = -t.w, e;
}, xe.dot = function(t, e) {
	return M.typeOf.object("left", t), M.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z + t.w * e.w;
}, xe.multiply = function(t, e, n) {
	M.typeOf.object("left", t), M.typeOf.object("right", e), M.typeOf.object("result", n);
	const r = t.x, i = t.y, o = t.z, a = t.w, s = e.x, u = e.y, c = e.z, l = e.w, h = a * s + r * l + i * c - o * u, f = a * u - r * c + i * l + o * s, p = a * c + r * u - i * s + o * l, d = a * l - r * s - i * u - o * c;
	return n.x = h, n.y = f, n.z = p, n.w = d, n;
}, xe.multiplyByScalar = function(t, e, n) {
	return M.typeOf.object("quaternion", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n.x = t.x * e, n.y = t.y * e, n.z = t.z * e, n.w = t.w * e, n;
}, xe.divideByScalar = function(t, e, n) {
	return M.typeOf.object("quaternion", t), M.typeOf.number("scalar", e), M.typeOf.object("result", n), n.x = t.x / e, n.y = t.y / e, n.z = t.z / e, n.w = t.w / e, n;
}, xe.computeAxis = function(t, e) {
	M.typeOf.object("quaternion", t), M.typeOf.object("result", e);
	const n = t.w;
	if (Math.abs(n - 1) < q.EPSILON6 || Math.abs(n + 1) < q.EPSILON6) return e.x = 1, e.y = e.z = 0, e;
	const r = 1 / Math.sqrt(1 - n * n);
	return e.x = t.x * r, e.y = t.y * r, e.z = t.z * r, e;
}, xe.computeAngle = function(t) {
	return M.typeOf.object("quaternion", t), Math.abs(t.w - 1) < q.EPSILON6 ? 0 : 2 * Math.acos(t.w);
};
let De = new xe();
xe.lerp = function(t, e, n, r) {
	return M.typeOf.object("start", t), M.typeOf.object("end", e), M.typeOf.number("t", n), M.typeOf.object("result", r), De = xe.multiplyByScalar(e, n, De), r = xe.multiplyByScalar(t, 1 - n, r), xe.add(De, r, r);
};
let ze = new xe(), je = new xe(), Fe = new xe();
xe.slerp = function(t, e, n, r) {
	M.typeOf.object("start", t), M.typeOf.object("end", e), M.typeOf.number("t", n), M.typeOf.object("result", r);
	let i = xe.dot(t, e), o = e;
	if (i < 0 && (i = -i, o = ze = xe.negate(e, ze)), 1 - i < q.EPSILON6) return xe.lerp(t, o, n, r);
	const a = Math.acos(i);
	return je = xe.multiplyByScalar(t, Math.sin((1 - n) * a), je), Fe = xe.multiplyByScalar(o, Math.sin(n * a), Fe), r = xe.add(je, Fe, r), xe.multiplyByScalar(r, 1 / Math.sin(a), r);
}, xe.log = function(t, e) {
	M.typeOf.object("quaternion", t), M.typeOf.object("result", e);
	const n = q.acosClamped(t.w);
	let r = 0;
	return 0 !== n && (r = n / Math.sin(n)), k.multiplyByScalar(t, r, e);
}, xe.exp = function(t, e) {
	M.typeOf.object("cartesian", t), M.typeOf.object("result", e);
	const n = k.magnitude(t);
	let r = 0;
	return 0 !== n && (r = Math.sin(n) / n), e.x = t.x * r, e.y = t.y * r, e.z = t.z * r, e.w = Math.cos(n), e;
};
const Be = new k(), Ge = new k(), ke = new xe(), We = new xe();
xe.computeInnerQuadrangle = function(t, e, n, r) {
	M.typeOf.object("q0", t), M.typeOf.object("q1", e), M.typeOf.object("q2", n), M.typeOf.object("result", r);
	const i = xe.conjugate(e, ke);
	xe.multiply(i, n, We);
	const o = xe.log(We, Be);
	xe.multiply(i, t, We);
	const a = xe.log(We, Ge);
	return k.add(o, a, o), k.multiplyByScalar(o, .25, o), k.negate(o, o), xe.exp(o, ke), xe.multiply(e, ke, r);
}, xe.squad = function(t, e, n, r, i, o) {
	M.typeOf.object("q0", t), M.typeOf.object("q1", e), M.typeOf.object("s0", n), M.typeOf.object("s1", r), M.typeOf.number("t", i), M.typeOf.object("result", o);
	const a = xe.slerp(t, e, i, ke), s = xe.slerp(n, r, i, We);
	return xe.slerp(a, s, 2 * i * (1 - i), o);
};
const He = new xe(), Ve = 1.9011074535173003, Xe = /* @__PURE__ */ new Float32Array(8), Ye = /* @__PURE__ */ new Float32Array(8), $e = /* @__PURE__ */ new Float32Array(8), Ze = /* @__PURE__ */ new Float32Array(8);
for (let mf = 0; mf < 7; ++mf) {
	const t = mf + 1, e = 2 * t + 1;
	Xe[mf] = 1 / (t * e), Ye[mf] = t / e;
}
Xe[7] = Ve / 136, Ye[7] = 8 * Ve / 17, xe.fastSlerp = function(t, e, n, r) {
	M.typeOf.object("start", t), M.typeOf.object("end", e), M.typeOf.number("t", n), M.typeOf.object("result", r);
	let i, o = xe.dot(t, e);
	o >= 0 ? i = 1 : (i = -1, o = -o);
	const a = o - 1, s = 1 - n, u = n * n, c = s * s;
	for (let p = 7; p >= 0; --p) $e[p] = (Xe[p] * u - Ye[p]) * a, Ze[p] = (Xe[p] * c - Ye[p]) * a;
	const l = i * n * (1 + $e[0] * (1 + $e[1] * (1 + $e[2] * (1 + $e[3] * (1 + $e[4] * (1 + $e[5] * (1 + $e[6] * (1 + $e[7])))))))), h = s * (1 + Ze[0] * (1 + Ze[1] * (1 + Ze[2] * (1 + Ze[3] * (1 + Ze[4] * (1 + Ze[5] * (1 + Ze[6] * (1 + Ze[7])))))))), f = xe.multiplyByScalar(t, h, He);
	return xe.multiplyByScalar(e, l, r), xe.add(f, r, r);
}, xe.fastSquad = function(t, e, n, r, i, o) {
	M.typeOf.object("q0", t), M.typeOf.object("q1", e), M.typeOf.object("s0", n), M.typeOf.object("s1", r), M.typeOf.number("t", i), M.typeOf.object("result", o);
	const a = xe.fastSlerp(t, e, i, ke), s = xe.fastSlerp(n, r, i, We);
	return xe.fastSlerp(a, s, 2 * i * (1 - i), o);
}, xe.equals = function(t, e) {
	return t === e || N(t) && N(e) && t.x === e.x && t.y === e.y && t.z === e.z && t.w === e.w;
}, xe.equalsEpsilon = function(t, e, n) {
	return n = n ?? 0, t === e || N(t) && N(e) && Math.abs(t.x - e.x) <= n && Math.abs(t.y - e.y) <= n && Math.abs(t.z - e.z) <= n && Math.abs(t.w - e.w) <= n;
}, xe.ZERO = Object.freeze(new xe(0, 0, 0, 0)), xe.IDENTITY = Object.freeze(new xe(0, 0, 0, 1)), xe.prototype.clone = function(t) {
	return xe.clone(this, t);
}, xe.prototype.equals = function(t) {
	return xe.equals(this, t);
}, xe.prototype.equalsEpsilon = function(t, e) {
	return xe.equalsEpsilon(this, t, e);
}, xe.prototype.toString = function() {
	return `(${this.x}, ${this.y}, ${this.z}, ${this.w})`;
};
const Qe = {}, Ke = {
	up: {
		south: "east",
		north: "west",
		west: "south",
		east: "north"
	},
	down: {
		south: "west",
		north: "east",
		west: "north",
		east: "south"
	},
	south: {
		up: "west",
		down: "east",
		west: "down",
		east: "up"
	},
	north: {
		up: "east",
		down: "west",
		west: "up",
		east: "down"
	},
	west: {
		up: "north",
		down: "south",
		north: "down",
		south: "up"
	},
	east: {
		up: "south",
		down: "north",
		north: "up",
		south: "down"
	}
}, Je = {
	north: [
		-1,
		0,
		0
	],
	east: [
		0,
		1,
		0
	],
	up: [
		0,
		0,
		1
	],
	south: [
		1,
		0,
		0
	],
	west: [
		0,
		-1,
		0
	],
	down: [
		0,
		0,
		-1
	]
}, tn = {}, en = {
	east: new k(),
	north: new k(),
	up: new k(),
	west: new k(),
	south: new k(),
	down: new k()
};
let nn = new k(), rn = new k(), on = new k();
Qe.localFrameToFixedFrameGenerator = function(t, e) {
	if (!Ke.hasOwnProperty(t) || !Ke[t].hasOwnProperty(e)) throw new v("firstAxis and secondAxis must be east, north, up, west, south or down.");
	const n = Ke[t][e], r = t + e;
	if (N(tn[r])) return tn[r];
	const i = function(r, i, o) {
		if (!N(r)) throw new v("origin is required.");
		if (isNaN(r.x) || isNaN(r.y) || isNaN(r.z)) throw new v("origin has a NaN component");
		if (N(o) || (o = new Pt()), k.equalsEpsilon(r, k.ZERO, q.EPSILON14)) k.unpack(Je[t], 0, nn), k.unpack(Je[e], 0, rn), k.unpack(Je[n], 0, on);
		else if (q.equalsEpsilon(r.x, 0, q.EPSILON14) && q.equalsEpsilon(r.y, 0, q.EPSILON14)) {
			const i = q.sign(r.z);
			k.unpack(Je[t], 0, nn), "east" !== t && "west" !== t && k.multiplyByScalar(nn, i, nn), k.unpack(Je[e], 0, rn), "east" !== e && "west" !== e && k.multiplyByScalar(rn, i, rn), k.unpack(Je[n], 0, on), "east" !== n && "west" !== n && k.multiplyByScalar(on, i, on);
		} else {
			(i = i ?? fe.default).geodeticSurfaceNormal(r, en.up);
			const o = en.up, a = en.east;
			a.x = -r.y, a.y = r.x, a.z = 0, k.normalize(a, en.east), k.cross(o, a, en.north), k.multiplyByScalar(en.up, -1, en.down), k.multiplyByScalar(en.east, -1, en.west), k.multiplyByScalar(en.north, -1, en.south), nn = en[t], rn = en[e], on = en[n];
		}
		return o[0] = nn.x, o[1] = nn.y, o[2] = nn.z, o[3] = 0, o[4] = rn.x, o[5] = rn.y, o[6] = rn.z, o[7] = 0, o[8] = on.x, o[9] = on.y, o[10] = on.z, o[11] = 0, o[12] = r.x, o[13] = r.y, o[14] = r.z, o[15] = 1, o;
	};
	return tn[r] = i, i;
}, Qe.eastNorthUpToFixedFrame = Qe.localFrameToFixedFrameGenerator("east", "north"), Qe.northEastDownToFixedFrame = Qe.localFrameToFixedFrameGenerator("north", "east"), Qe.northUpEastToFixedFrame = Qe.localFrameToFixedFrameGenerator("north", "up"), Qe.northWestUpToFixedFrame = Qe.localFrameToFixedFrameGenerator("north", "west");
const an = new xe(), sn = new k(1, 1, 1), un = new Pt();
Qe.headingPitchRollToFixedFrame = function(t, e, n, r, i) {
	M.typeOf.object("HeadingPitchRoll", e), r = r ?? Qe.eastNorthUpToFixedFrame;
	const o = xe.fromHeadingPitchRoll(e, an), a = Pt.fromTranslationQuaternionRotationScale(k.ZERO, o, sn, un);
	return i = r(t, n, i), Pt.multiply(i, a, i);
};
const cn = new Pt(), ln = new dt();
Qe.headingPitchRollQuaternion = function(t, e, n, r, i) {
	M.typeOf.object("HeadingPitchRoll", e);
	const o = Qe.headingPitchRollToFixedFrame(t, e, n, r, cn), a = Pt.getMatrix3(o, ln);
	return xe.fromRotationMatrix(a, i);
};
const hn = new k(1, 1, 1), fn = new k(), pn = new Pt(), dn = new Pt(), mn = new dt(), yn = new xe();
Qe.fixedFrameToHeadingPitchRoll = function(t, e, n, r) {
	M.defined("transform", t), e = e ?? fe.default, n = n ?? Qe.eastNorthUpToFixedFrame, N(r) || (r = new Te());
	const i = Pt.getTranslation(t, fn);
	if (k.equals(i, k.ZERO)) return r.heading = 0, r.pitch = 0, r.roll = 0, r;
	let o = Pt.inverseTransformation(n(i, e, pn), pn), a = Pt.setScale(t, hn, dn);
	a = Pt.setTranslation(a, k.ZERO, a), o = Pt.multiply(o, a, o);
	let s = xe.fromRotationMatrix(Pt.getMatrix3(o, mn), yn);
	return s = xe.normalize(s, s), Te.fromQuaternion(s, r);
};
const gn = new J();
Qe.pointToWindowCoordinates = function(t, e, n, r) {
	return (r = Qe.pointToGLWindowCoordinates(t, e, n, r)).y = 2 * e[5] - r.y, r;
}, Qe.pointToGLWindowCoordinates = function(t, e, n, r) {
	if (!N(t)) throw new v("modelViewProjectionMatrix is required.");
	if (!N(e)) throw new v("viewportTransformation is required.");
	if (!N(n)) throw new v("point is required.");
	N(r) || (r = new D());
	const i = gn;
	return Pt.multiplyByVector(t, J.fromElements(n.x, n.y, n.z, 1, i), i), J.multiplyByScalar(i, 1 / i.w, i), Pt.multiplyByVector(e, i, i), D.fromCartesian4(i, r);
};
const wn = new k(), En = new k(), On = new k();
Qe.rotationMatrixFromPositionVelocity = function(t, e, n, r) {
	if (!N(t)) throw new v("position is required.");
	if (!N(e)) throw new v("velocity is required.");
	const i = (n ?? fe.default).geodeticSurfaceNormal(t, wn);
	let o = k.cross(e, i, En);
	k.equalsEpsilon(o, k.ZERO, q.EPSILON6) && (o = k.clone(k.UNIT_X, o));
	const a = k.cross(o, e, On);
	return k.normalize(a, a), k.cross(e, a, o), k.negate(o, o), k.normalize(o, o), N(r) || (r = new dt()), r[0] = e.x, r[1] = e.y, r[2] = e.z, r[3] = o.x, r[4] = o.y, r[5] = o.z, r[6] = a.x, r[7] = a.y, r[8] = a.z, r;
}, Qe.SWIZZLE_3D_TO_2D_MATRIX = Object.freeze(new Pt(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
const _n = new se(), bn = new k(), Tn = new k(), xn = new dt(), An = new Pt(), Rn = new Pt();
Qe.basisTo2D = function(t, e, n) {
	if (!N(t)) throw new v("projection is required.");
	if (!N(e)) throw new v("matrix is required.");
	if (!N(n)) throw new v("result is required.");
	const r = Pt.getTranslation(e, Tn), i = t.ellipsoid;
	let o;
	if (k.equals(r, k.ZERO)) o = k.clone(k.ZERO, bn);
	else {
		const e = i.cartesianToCartographic(r, _n);
		o = t.project(e, bn), k.fromElements(o.z, o.x, o.y, o);
	}
	const a = Qe.eastNorthUpToFixedFrame(r, i, An), s = Pt.inverseTransformation(a, Rn), u = Pt.getMatrix3(e, xn), c = Pt.multiplyByMatrix3(s, u, n);
	return Pt.multiply(Qe.SWIZZLE_3D_TO_2D_MATRIX, c, n), Pt.setTranslation(n, o, n), n;
}, Qe.ellipsoidTo2DModelMatrix = function(t, e, n) {
	if (!N(t)) throw new v("projection is required.");
	if (!N(e)) throw new v("center is required.");
	if (!N(n)) throw new v("result is required.");
	const r = t.ellipsoid, i = Qe.eastNorthUpToFixedFrame(e, r, An), o = Pt.inverseTransformation(i, Rn), a = r.cartesianToCartographic(e, _n), s = t.project(a, bn);
	k.fromElements(s.z, s.x, s.y, s);
	const u = Pt.fromTranslation(s, An);
	return Pt.multiply(Qe.SWIZZLE_3D_TO_2D_MATRIX, o, n), Pt.multiply(u, n, n), n;
};
var Sn = class t {
	constructor(t, e, n, r) {
		this.west = t ?? 0, this.south = e ?? 0, this.east = n ?? 0, this.north = r ?? 0;
	}
	get width() {
		return t.computeWidth(this);
	}
	get height() {
		return t.computeHeight(this);
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t.west, e[n++] = t.south, e[n++] = t.east, e[n] = t.north, e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), r.west = e[n++], r.south = e[n++], r.east = e[n++], r.north = e[n], r;
	}
	static computeWidth(t) {
		M.typeOf.object("rectangle", t);
		let e = t.east;
		const n = t.west;
		return e < n && (e += q.TWO_PI), e - n;
	}
	static computeHeight(t) {
		return M.typeOf.object("rectangle", t), t.north - t.south;
	}
	static fromDegrees(e, n, r, i, o) {
		return e = q.toRadians(e ?? 0), n = q.toRadians(n ?? 0), r = q.toRadians(r ?? 0), i = q.toRadians(i ?? 0), N(o) ? (o.west = e, o.south = n, o.east = r, o.north = i, o) : new t(e, n, r, i);
	}
	static fromRadians(e, n, r, i, o) {
		return N(o) ? (o.west = e ?? 0, o.south = n ?? 0, o.east = r ?? 0, o.north = i ?? 0, o) : new t(e, n, r, i);
	}
	static fromCartographicArray(e, n) {
		M.defined("cartographics", e);
		let r = Number.MAX_VALUE, i = -Number.MAX_VALUE, o = Number.MAX_VALUE, a = -Number.MAX_VALUE, s = Number.MAX_VALUE, u = -Number.MAX_VALUE;
		for (let t = 0, c = e.length; t < c; t++) {
			const n = e[t];
			r = Math.min(r, n.longitude), i = Math.max(i, n.longitude), s = Math.min(s, n.latitude), u = Math.max(u, n.latitude);
			const c = n.longitude >= 0 ? n.longitude : n.longitude + q.TWO_PI;
			o = Math.min(o, c), a = Math.max(a, c);
		}
		return i - r > a - o && (r = o, i = a, i > q.PI && (i -= q.TWO_PI), r > q.PI && (r -= q.TWO_PI)), N(n) ? (n.west = r, n.south = s, n.east = i, n.north = u, n) : new t(r, s, i, u);
	}
	static fromCartesianArray(e, n, r) {
		M.defined("cartesians", e), n = n ?? fe.default;
		let i = Number.MAX_VALUE, o = -Number.MAX_VALUE, a = Number.MAX_VALUE, s = -Number.MAX_VALUE, u = Number.MAX_VALUE, c = -Number.MAX_VALUE;
		for (let t = 0, l = e.length; t < l; t++) {
			const r = n.cartesianToCartographic(e[t]);
			i = Math.min(i, r.longitude), o = Math.max(o, r.longitude), u = Math.min(u, r.latitude), c = Math.max(c, r.latitude);
			const l = r.longitude >= 0 ? r.longitude : r.longitude + q.TWO_PI;
			a = Math.min(a, l), s = Math.max(s, l);
		}
		return o - i > s - a && (i = a, o = s, o > q.PI && (o -= q.TWO_PI), i > q.PI && (i -= q.TWO_PI)), N(r) ? (r.west = i, r.south = u, r.east = o, r.north = c, r) : new t(i, u, o, c);
	}
	static fromBoundingSphere(e, n, r) {
		M.typeOf.object("boundingSphere", e);
		const i = e.center, o = e.radius;
		if (N(n) || (n = fe.default), N(r) || (r = new t()), k.equals(i, k.ZERO)) return t.clone(t.MAX_VALUE, r), r;
		const a = Qe.eastNorthUpToFixedFrame(i, n, In), s = Pt.multiplyByPointAsVector(a, k.UNIT_X, Nn);
		k.normalize(s, s);
		const u = Pt.multiplyByPointAsVector(a, k.UNIT_Y, vn);
		k.normalize(u, u), k.multiplyByScalar(u, o, u), k.multiplyByScalar(s, o, s);
		const c = k.negate(u, Pn), l = k.negate(s, Mn), h = Cn;
		let f = h[0];
		return k.add(i, u, f), f = h[1], k.add(i, l, f), f = h[2], k.add(i, c, f), f = h[3], k.add(i, s, f), h[4] = i, t.fromCartesianArray(h, n, r);
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.west = e.west, n.south = e.south, n.east = e.east, n.north = e.north, n) : new t(e.west, e.south, e.east, e.north);
	}
	static equalsEpsilon(t, e, n) {
		return n = n ?? 0, t === e || N(t) && N(e) && Math.abs(t.west - e.west) <= n && Math.abs(t.south - e.south) <= n && Math.abs(t.east - e.east) <= n && Math.abs(t.north - e.north) <= n;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t.west === e.west && t.south === e.south && t.east === e.east && t.north === e.north;
	}
	equalsEpsilon(e, n) {
		return t.equalsEpsilon(this, e, n);
	}
	static _validate(t) {
		M.typeOf.object("rectangle", t);
		const e = t.north;
		M.typeOf.number.greaterThanOrEquals("north", e, -q.PI_OVER_TWO), M.typeOf.number.lessThanOrEquals("north", e, q.PI_OVER_TWO);
		const n = t.south;
		M.typeOf.number.greaterThanOrEquals("south", n, -q.PI_OVER_TWO), M.typeOf.number.lessThanOrEquals("south", n, q.PI_OVER_TWO);
		const r = t.west;
		M.typeOf.number.greaterThanOrEquals("west", r, -Math.PI), M.typeOf.number.lessThanOrEquals("west", r, Math.PI);
		const i = t.east;
		M.typeOf.number.greaterThanOrEquals("east", i, -Math.PI), M.typeOf.number.lessThanOrEquals("east", i, Math.PI);
	}
	static southwest(t, e) {
		return M.typeOf.object("rectangle", t), N(e) ? (e.longitude = t.west, e.latitude = t.south, e.height = 0, e) : new se(t.west, t.south);
	}
	static northwest(t, e) {
		return M.typeOf.object("rectangle", t), N(e) ? (e.longitude = t.west, e.latitude = t.north, e.height = 0, e) : new se(t.west, t.north);
	}
	static northeast(t, e) {
		return M.typeOf.object("rectangle", t), N(e) ? (e.longitude = t.east, e.latitude = t.north, e.height = 0, e) : new se(t.east, t.north);
	}
	static southeast(t, e) {
		return M.typeOf.object("rectangle", t), N(e) ? (e.longitude = t.east, e.latitude = t.south, e.height = 0, e) : new se(t.east, t.south);
	}
	static center(t, e) {
		M.typeOf.object("rectangle", t);
		let n = t.east;
		const r = t.west;
		n < r && (n += q.TWO_PI);
		const i = q.negativePiToPi(.5 * (r + n)), o = .5 * (t.south + t.north);
		return N(e) ? (e.longitude = i, e.latitude = o, e.height = 0, e) : new se(i, o);
	}
	static intersection(e, n, r) {
		M.typeOf.object("rectangle", e), M.typeOf.object("otherRectangle", n);
		let i = e.east, o = e.west, a = n.east, s = n.west;
		i < o && a > 0 ? i += q.TWO_PI : a < s && i > 0 && (a += q.TWO_PI), i < o && s < 0 ? s += q.TWO_PI : a < s && o < 0 && (o += q.TWO_PI);
		let u = q.negativePiToPi(Math.max(o, s));
		const c = q.negativePiToPi(Math.min(i, a));
		if (u === q.PI && c < q.PI && (u = -q.PI), (e.west < e.east || n.west < n.east) && c <= u) return;
		const l = Math.max(e.south, n.south), h = Math.min(e.north, n.north);
		return l >= h ? void 0 : N(r) ? (r.west = u, r.south = l, r.east = c, r.north = h, r) : new t(u, l, c, h);
	}
	static simpleIntersection(e, n, r) {
		M.typeOf.object("rectangle", e), M.typeOf.object("otherRectangle", n);
		const i = Math.max(e.west, n.west), o = Math.max(e.south, n.south), a = Math.min(e.east, n.east), s = Math.min(e.north, n.north);
		if (!(o >= s || i >= a)) return N(r) ? (r.west = i, r.south = o, r.east = a, r.north = s, r) : new t(i, o, a, s);
	}
	static union(e, n, r) {
		M.typeOf.object("rectangle", e), M.typeOf.object("otherRectangle", n), N(r) || (r = new t());
		let i = e.east, o = e.west, a = n.east, s = n.west;
		i < o && a > 0 ? i += q.TWO_PI : a < s && i > 0 && (a += q.TWO_PI), i < o && s < 0 ? s += q.TWO_PI : a < s && o < 0 && (o += q.TWO_PI);
		const u = q.negativePiToPi(Math.min(o, s)), c = q.negativePiToPi(Math.max(i, a));
		return r.west = u, r.south = Math.min(e.south, n.south), r.east = c, r.north = Math.max(e.north, n.north), r;
	}
	static expand(e, n, r) {
		return M.typeOf.object("rectangle", e), M.typeOf.object("cartographic", n), N(r) || (r = new t()), r.west = Math.min(e.west, n.longitude), r.south = Math.min(e.south, n.latitude), r.east = Math.max(e.east, n.longitude), r.north = Math.max(e.north, n.latitude), r;
	}
	static contains(t, e) {
		M.typeOf.object("rectangle", t), M.typeOf.object("cartographic", e);
		let n = e.longitude;
		const r = e.latitude, i = t.west;
		let o = t.east;
		return o < i && (o += q.TWO_PI, n < 0 && (n += q.TWO_PI)), (n > i || q.equalsEpsilon(n, i, q.EPSILON14)) && (n < o || q.equalsEpsilon(n, o, q.EPSILON14)) && r >= t.south && r <= t.north;
	}
	static subsample(e, n, r, i) {
		M.typeOf.object("rectangle", e), n = n ?? fe.default, r = r ?? 0, N(i) || (i = []);
		let o = 0;
		const a = e.north, s = e.south, u = e.east, c = e.west, l = qn;
		l.height = r, l.longitude = c, l.latitude = a, i[o] = n.cartographicToCartesian(l, i[o]), o++, l.longitude = u, i[o] = n.cartographicToCartesian(l, i[o]), o++, l.latitude = s, i[o] = n.cartographicToCartesian(l, i[o]), o++, l.longitude = c, i[o] = n.cartographicToCartesian(l, i[o]), o++, l.latitude = a < 0 ? a : s > 0 ? s : 0;
		for (let h = 1; h < 8; ++h) l.longitude = -Math.PI + h * q.PI_OVER_TWO, t.contains(e, l) && (i[o] = n.cartographicToCartesian(l, i[o]), o++);
		return 0 === l.latitude && (l.longitude = c, i[o] = n.cartographicToCartesian(l, i[o]), o++, l.longitude = u, i[o] = n.cartographicToCartesian(l, i[o]), o++), i.length = o, i;
	}
	static subsection(e, n, r, i, o, a) {
		if (M.typeOf.object("rectangle", e), M.typeOf.number.greaterThanOrEquals("westLerp", n, 0), M.typeOf.number.lessThanOrEquals("westLerp", n, 1), M.typeOf.number.greaterThanOrEquals("southLerp", r, 0), M.typeOf.number.lessThanOrEquals("southLerp", r, 1), M.typeOf.number.greaterThanOrEquals("eastLerp", i, 0), M.typeOf.number.lessThanOrEquals("eastLerp", i, 1), M.typeOf.number.greaterThanOrEquals("northLerp", o, 0), M.typeOf.number.lessThanOrEquals("northLerp", o, 1), M.typeOf.number.lessThanOrEquals("westLerp", n, i), M.typeOf.number.lessThanOrEquals("southLerp", r, o), N(a) || (a = new t()), e.west <= e.east) {
			const t = e.east - e.west;
			a.west = e.west + n * t, a.east = e.west + i * t;
		} else {
			const t = q.TWO_PI + e.east - e.west;
			a.west = q.negativePiToPi(e.west + n * t), a.east = q.negativePiToPi(e.west + i * t);
		}
		const s = e.north - e.south;
		return a.south = e.south + r * s, a.north = e.south + o * s, 1 === n && (a.west = e.east), 1 === i && (a.east = e.east), 1 === r && (a.south = e.north), 1 === o && (a.north = e.north), a;
	}
};
Sn.packedLength = 4;
const In = new Pt(), Nn = new k(), vn = new k(), Mn = new k(), Pn = new k(), Cn = new Array(5);
for (let mf = 0; mf < Cn.length; ++mf) Cn[mf] = new k();
const qn = new se();
Sn.MAX_VALUE = Object.freeze(new Sn(-Math.PI, -q.PI_OVER_TWO, Math.PI, q.PI_OVER_TWO));
const Ln = new be(), Un = new se(), Dn = new se();
var zn = class t {
	constructor(t, e, n, r) {
		this.x = t ?? 0, this.y = e ?? 0, this.width = n ?? 0, this.height = r ?? 0;
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t.x, e[n++] = t.y, e[n++] = t.width, e[n] = t.height, e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), r.x = e[n++], r.y = e[n++], r.width = e[n++], r.height = e[n], r;
	}
	static fromPoints(e, n) {
		if (N(n) || (n = new t()), !N(e) || 0 === e.length) return n.x = 0, n.y = 0, n.width = 0, n.height = 0, n;
		const r = e.length;
		let i = e[0].x, o = e[0].y, a = e[0].x, s = e[0].y;
		for (let t = 1; t < r; t++) {
			const n = e[t], r = n.x, u = n.y;
			i = Math.min(r, i), a = Math.max(r, a), o = Math.min(u, o), s = Math.max(u, s);
		}
		return n.x = i, n.y = o, n.width = a - i, n.height = s - o, n;
	}
	static fromRectangle(e, n, r) {
		if (N(r) || (r = new t()), !N(e)) return r.x = 0, r.y = 0, r.width = 0, r.height = 0, r;
		Ln._ellipsoid = fe.default;
		const i = (n = n ?? Ln).project(Sn.southwest(e, Un)), o = n.project(Sn.northeast(e, Dn));
		return D.subtract(o, i, o), r.x = i.x, r.y = i.y, r.width = o.x, r.height = o.y, r;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.x = e.x, n.y = e.y, n.width = e.width, n.height = e.height, n) : new t(e.x, e.y, e.width, e.height);
	}
	static union(e, n, r) {
		M.typeOf.object("left", e), M.typeOf.object("right", n), N(r) || (r = new t());
		const i = Math.min(e.x, n.x), o = Math.min(e.y, n.y), a = Math.max(e.x + e.width, n.x + n.width), s = Math.max(e.y + e.height, n.y + n.height);
		return r.x = i, r.y = o, r.width = a - i, r.height = s - o, r;
	}
	static expand(e, n, r) {
		M.typeOf.object("rectangle", e), M.typeOf.object("point", n), r = t.clone(e, r);
		const i = n.x - r.x, o = n.y - r.y;
		return i > r.width ? r.width = i : i < 0 && (r.width -= i, r.x = n.x), o > r.height ? r.height = o : o < 0 && (r.height -= o, r.y = n.y), r;
	}
	static intersect(t, e) {
		M.typeOf.object("left", t), M.typeOf.object("right", e);
		const n = t.x, r = t.y, i = e.x, o = e.y;
		return n > i + e.width || n + t.width < i || r + t.height < o || r > o + e.height ? ee.OUTSIDE : ee.INTERSECTING;
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t.x === e.x && t.y === e.y && t.width === e.width && t.height === e.height;
	}
	clone(e) {
		return t.clone(this, e);
	}
	intersect(e) {
		return t.intersect(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
};
function jn(t, e) {
	this.start = t ?? 0, this.stop = e ?? 0;
}
zn.packedLength = 4;
var Fn = class t {
	constructor(t, e) {
		this.center = k.clone(t ?? k.ZERO), this.radius = e ?? 0;
	}
	static fromPoints(e, n) {
		if (N(n) || (n = new t()), !N(e) || 0 === e.length) return n.center = k.clone(k.ZERO, n.center), n.radius = 0, n;
		const r = k.clone(e[0], Xn), i = k.clone(r, Bn), o = k.clone(r, Gn), a = k.clone(r, kn), s = k.clone(r, Wn), u = k.clone(r, Hn), c = k.clone(r, Vn), l = e.length;
		let h = 1;
		for (; h < l; h++) {
			k.clone(e[h], r);
			const t = r.x, n = r.y, l = r.z;
			t < i.x && k.clone(r, i), t > s.x && k.clone(r, s), n < o.y && k.clone(r, o), n > u.y && k.clone(r, u), l < a.z && k.clone(r, a), l > c.z && k.clone(r, c);
		}
		const f = k.magnitudeSquared(k.subtract(s, i, Yn)), p = k.magnitudeSquared(k.subtract(u, o, Yn));
		let d = i, m = s, y = f;
		p > y && (y = p, d = o, m = u), k.magnitudeSquared(k.subtract(c, a, Yn)) > y && (d = a, m = c);
		const g = $n;
		g.x = .5 * (d.x + m.x), g.y = .5 * (d.y + m.y), g.z = .5 * (d.z + m.z);
		let w = k.magnitudeSquared(k.subtract(m, g, Yn)), E = Math.sqrt(w);
		const O = Zn;
		O.x = i.x, O.y = o.y, O.z = a.z;
		const _ = Qn;
		_.x = s.x, _.y = u.y, _.z = c.z;
		const b = k.midpoint(O, _, Kn);
		let T = 0;
		for (h = 0; h < l; h++) {
			k.clone(e[h], r);
			const t = k.magnitude(k.subtract(r, b, Yn));
			t > T && (T = t);
			const n = k.magnitudeSquared(k.subtract(r, g, Yn));
			if (n > w) {
				const t = Math.sqrt(n);
				E = .5 * (E + t), w = E * E;
				const e = t - E;
				g.x = (E * g.x + e * r.x) / t, g.y = (E * g.y + e * r.y) / t, g.z = (E * g.z + e * r.z) / t;
			}
		}
		return E < T ? (k.clone(g, n.center), n.radius = E) : (k.clone(b, n.center), n.radius = T), n;
	}
	static fromRectangle2D(e, n, r) {
		return t.fromRectangleWithHeights2D(e, n, 0, 0, r);
	}
	static fromRectangleWithHeights2D(e, n, r, i, o) {
		if (N(o) || (o = new t()), !N(e)) return o.center = k.clone(k.ZERO, o.center), o.radius = 0, o;
		tr._ellipsoid = fe.default, n = n ?? tr, Sn.southwest(e, rr), rr.height = r, Sn.northeast(e, ir), ir.height = i;
		const a = n.project(rr, er), s = n.project(ir, nr), u = s.x - a.x, c = s.y - a.y, l = s.z - a.z;
		o.radius = .5 * Math.sqrt(u * u + c * c + l * l);
		const h = o.center;
		return h.x = a.x + .5 * u, h.y = a.y + .5 * c, h.z = a.z + .5 * l, o;
	}
	static fromRectangle3D(e, n, r, i) {
		if (n = n ?? fe.default, r = r ?? 0, N(i) || (i = new t()), !N(e)) return i.center = k.clone(k.ZERO, i.center), i.radius = 0, i;
		const o = Sn.subsample(e, n, r, or);
		return t.fromPoints(o, i);
	}
	static fromVertices(e, n, r, i) {
		if (N(i) || (i = new t()), !N(e) || 0 === e.length) return i.center = k.clone(k.ZERO, i.center), i.radius = 0, i;
		n = n ?? k.ZERO, r = r ?? 3, M.typeOf.number.greaterThanOrEquals("stride", r, 3);
		const o = Xn;
		o.x = e[0] + n.x, o.y = e[1] + n.y, o.z = e[2] + n.z;
		const a = k.clone(o, Bn), s = k.clone(o, Gn), u = k.clone(o, kn), c = k.clone(o, Wn), l = k.clone(o, Hn), h = k.clone(o, Vn), f = e.length;
		let p = 0;
		for (; p < f; p += r) {
			const t = e[p] + n.x, r = e[p + 1] + n.y, i = e[p + 2] + n.z;
			o.x = t, o.y = r, o.z = i, t < a.x && k.clone(o, a), t > c.x && k.clone(o, c), r < s.y && k.clone(o, s), r > l.y && k.clone(o, l), i < u.z && k.clone(o, u), i > h.z && k.clone(o, h);
		}
		const d = k.magnitudeSquared(k.subtract(c, a, Yn)), m = k.magnitudeSquared(k.subtract(l, s, Yn));
		let y = a, g = c, w = d;
		m > w && (w = m, y = s, g = l), k.magnitudeSquared(k.subtract(h, u, Yn)) > w && (y = u, g = h);
		const E = $n;
		E.x = .5 * (y.x + g.x), E.y = .5 * (y.y + g.y), E.z = .5 * (y.z + g.z);
		let O = k.magnitudeSquared(k.subtract(g, E, Yn)), _ = Math.sqrt(O);
		const b = Zn;
		b.x = a.x, b.y = s.y, b.z = u.z;
		const T = Qn;
		T.x = c.x, T.y = l.y, T.z = h.z;
		const x = k.midpoint(b, T, Kn);
		let A = 0;
		for (p = 0; p < f; p += r) {
			o.x = e[p] + n.x, o.y = e[p + 1] + n.y, o.z = e[p + 2] + n.z;
			const t = k.magnitude(k.subtract(o, x, Yn));
			t > A && (A = t);
			const r = k.magnitudeSquared(k.subtract(o, E, Yn));
			if (r > O) {
				const t = Math.sqrt(r);
				_ = .5 * (_ + t), O = _ * _;
				const e = t - _;
				E.x = (_ * E.x + e * o.x) / t, E.y = (_ * E.y + e * o.y) / t, E.z = (_ * E.z + e * o.z) / t;
			}
		}
		return _ < A ? (k.clone(E, i.center), i.radius = _) : (k.clone(x, i.center), i.radius = A), i;
	}
	static fromEncodedCartesianVertices(e, n, r) {
		if (N(r) || (r = new t()), !N(e) || !N(n) || e.length !== n.length || 0 === e.length) return r.center = k.clone(k.ZERO, r.center), r.radius = 0, r;
		const i = Xn;
		i.x = e[0] + n[0], i.y = e[1] + n[1], i.z = e[2] + n[2];
		const o = k.clone(i, Bn), a = k.clone(i, Gn), s = k.clone(i, kn), u = k.clone(i, Wn), c = k.clone(i, Hn), l = k.clone(i, Vn), h = e.length;
		let f = 0;
		for (; f < h; f += 3) {
			const t = e[f] + n[f], r = e[f + 1] + n[f + 1], h = e[f + 2] + n[f + 2];
			i.x = t, i.y = r, i.z = h, t < o.x && k.clone(i, o), t > u.x && k.clone(i, u), r < a.y && k.clone(i, a), r > c.y && k.clone(i, c), h < s.z && k.clone(i, s), h > l.z && k.clone(i, l);
		}
		const p = k.magnitudeSquared(k.subtract(u, o, Yn)), d = k.magnitudeSquared(k.subtract(c, a, Yn));
		let m = o, y = u, g = p;
		d > g && (g = d, m = a, y = c), k.magnitudeSquared(k.subtract(l, s, Yn)) > g && (m = s, y = l);
		const w = $n;
		w.x = .5 * (m.x + y.x), w.y = .5 * (m.y + y.y), w.z = .5 * (m.z + y.z);
		let E = k.magnitudeSquared(k.subtract(y, w, Yn)), O = Math.sqrt(E);
		const _ = Zn;
		_.x = o.x, _.y = a.y, _.z = s.z;
		const b = Qn;
		b.x = u.x, b.y = c.y, b.z = l.z;
		const T = k.midpoint(_, b, Kn);
		let x = 0;
		for (f = 0; f < h; f += 3) {
			i.x = e[f] + n[f], i.y = e[f + 1] + n[f + 1], i.z = e[f + 2] + n[f + 2];
			const t = k.magnitude(k.subtract(i, T, Yn));
			t > x && (x = t);
			const r = k.magnitudeSquared(k.subtract(i, w, Yn));
			if (r > E) {
				const t = Math.sqrt(r);
				O = .5 * (O + t), E = O * O;
				const e = t - O;
				w.x = (O * w.x + e * i.x) / t, w.y = (O * w.y + e * i.y) / t, w.z = (O * w.z + e * i.z) / t;
			}
		}
		return O < x ? (k.clone(w, r.center), r.radius = O) : (k.clone(T, r.center), r.radius = x), r;
	}
	static fromCornerPoints(e, n, r) {
		M.typeOf.object("corner", e), M.typeOf.object("oppositeCorner", n), N(r) || (r = new t());
		const i = k.midpoint(e, n, r.center);
		return r.radius = k.distance(i, n), r;
	}
	static fromEllipsoid(e, n) {
		return M.typeOf.object("ellipsoid", e), N(n) || (n = new t()), k.clone(k.ZERO, n.center), n.radius = e.maximumRadius, n;
	}
	static fromBoundingSpheres(e, n) {
		if (N(n) || (n = new t()), !N(e) || 0 === e.length) return n.center = k.clone(k.ZERO, n.center), n.radius = 0, n;
		const r = e.length;
		if (1 === r) return t.clone(e[0], n);
		if (2 === r) return t.union(e[0], e[1], n);
		const i = [];
		let o = 0;
		for (; o < r; o++) i.push(e[o].center);
		const a = (n = t.fromPoints(i, n)).center;
		let s = n.radius;
		for (o = 0; o < r; o++) {
			const t = e[o];
			s = Math.max(s, k.distance(a, t.center) + t.radius);
		}
		return n.radius = s, n;
	}
	static fromOrientedBoundingBox(e, n) {
		M.defined("orientedBoundingBox", e), N(n) || (n = new t());
		const r = e.halfAxes, i = dt.getColumn(r, 0, ar), o = dt.getColumn(r, 1, sr), a = dt.getColumn(r, 2, ur);
		return k.add(i, o, i), k.add(i, a, i), n.center = k.clone(e.center, n.center), n.radius = k.magnitude(i), n;
	}
	static fromTransformation(e, n) {
		M.typeOf.object("transformation", e), N(n) || (n = new t());
		const r = Pt.getTranslation(e, cr), i = Pt.getScale(e, lr), o = .5 * k.magnitude(i);
		return n.center = k.clone(r, n.center), n.radius = o, n;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.center = k.clone(e.center, n.center), n.radius = e.radius, n) : new t(e.center, e.radius);
	}
	static pack(t, e, n) {
		M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0;
		const r = t.center;
		return e[n++] = r.x, e[n++] = r.y, e[n++] = r.z, e[n] = t.radius, e;
	}
	static unpack(e, n, r) {
		M.defined("array", e), n = n ?? 0, N(r) || (r = new t());
		const i = r.center;
		return i.x = e[n++], i.y = e[n++], i.z = e[n++], r.radius = e[n], r;
	}
	static union(e, n, r) {
		M.typeOf.object("left", e), M.typeOf.object("right", n), N(r) || (r = new t());
		const i = e.center, o = e.radius, a = n.center, s = n.radius, u = k.subtract(a, i, hr), c = k.magnitude(u);
		if (o >= c + s) return e.clone(r), r;
		if (s >= c + o) return n.clone(r), r;
		const l = .5 * (o + c + s), h = k.multiplyByScalar(u, (-o + l) / c, fr);
		return k.add(h, i, h), k.clone(h, r.center), r.radius = l, r;
	}
	static expand(e, n, r) {
		M.typeOf.object("sphere", e), M.typeOf.object("point", n), r = t.clone(e, r);
		const i = k.magnitude(k.subtract(n, r.center, pr));
		return i > r.radius && (r.radius = i), r;
	}
	static intersectPlane(t, e) {
		M.typeOf.object("sphere", t), M.typeOf.object("plane", e);
		const n = t.center, r = t.radius, i = e.normal, o = k.dot(i, n) + e.distance;
		return o < -r ? ee.OUTSIDE : o < r ? ee.INTERSECTING : ee.INSIDE;
	}
	static transform(e, n, r) {
		return M.typeOf.object("sphere", e), M.typeOf.object("transform", n), N(r) || (r = new t()), r.center = Pt.multiplyByPoint(n, e.center, r.center), r.radius = Pt.getMaximumScale(n) * e.radius, r;
	}
	static distanceSquaredTo(t, e) {
		M.typeOf.object("sphere", t), M.typeOf.object("cartesian", e);
		const n = k.subtract(t.center, e, dr), r = k.magnitude(n) - t.radius;
		return r <= 0 ? 0 : r * r;
	}
	static transformWithoutScale(e, n, r) {
		return M.typeOf.object("sphere", e), M.typeOf.object("transform", n), N(r) || (r = new t()), r.center = Pt.multiplyByPoint(n, e.center, r.center), r.radius = e.radius, r;
	}
	static computePlaneDistances(t, e, n, r) {
		M.typeOf.object("sphere", t), M.typeOf.object("position", e), M.typeOf.object("direction", n), N(r) || (r = new jn());
		const i = k.subtract(t.center, e, mr), o = k.dot(n, i);
		return r.start = o - t.radius, r.stop = o + t.radius, r;
	}
	static projectTo2D(e, n, r) {
		M.typeOf.object("sphere", e), Tr._ellipsoid = fe.default;
		const i = (n = n ?? Tr).ellipsoid;
		let o = e.center;
		const a = e.radius;
		let s;
		s = k.equals(o, k.ZERO) ? k.clone(k.UNIT_X, yr) : i.geodeticSurfaceNormal(o, yr);
		const u = k.cross(k.UNIT_Z, s, gr);
		k.normalize(u, u);
		const c = k.cross(s, u, wr);
		k.normalize(c, c), k.multiplyByScalar(s, a, s), k.multiplyByScalar(c, a, c), k.multiplyByScalar(u, a, u);
		const l = k.negate(c, Or), h = k.negate(u, Er), f = br;
		let p = f[0];
		k.add(s, c, p), k.add(p, u, p), p = f[1], k.add(s, c, p), k.add(p, h, p), p = f[2], k.add(s, l, p), k.add(p, h, p), p = f[3], k.add(s, l, p), k.add(p, u, p), k.negate(s, s), p = f[4], k.add(s, c, p), k.add(p, u, p), p = f[5], k.add(s, c, p), k.add(p, h, p), p = f[6], k.add(s, l, p), k.add(p, h, p), p = f[7], k.add(s, l, p), k.add(p, u, p);
		const d = f.length;
		for (let t = 0; t < d; ++t) {
			const e = f[t];
			k.add(o, e, e);
			const r = i.cartesianToCartographic(e, _r);
			n.project(r, e);
		}
		o = (r = t.fromPoints(f, r)).center;
		const m = o.x, y = o.y, g = o.z;
		return o.x = g, o.y = m, o.z = y, r;
	}
	static isOccluded(t, e) {
		return M.typeOf.object("sphere", t), M.typeOf.object("occluder", e), !e.isBoundingSphereVisible(t);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && k.equals(t.center, e.center) && t.radius === e.radius;
	}
	intersectPlane(e) {
		return t.intersectPlane(this, e);
	}
	distanceSquaredTo(e) {
		return t.distanceSquaredTo(this, e);
	}
	computePlaneDistances(e, n, r) {
		return t.computePlaneDistances(this, e, n, r);
	}
	isOccluded(e) {
		return t.isOccluded(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	clone(e) {
		return t.clone(this, e);
	}
	volume() {
		const t = this.radius;
		return Jn * t * t * t;
	}
};
Fn.packedLength = 4;
const Bn = new k(), Gn = new k(), kn = new k(), Wn = new k(), Hn = new k(), Vn = new k(), Xn = new k(), Yn = new k(), $n = new k(), Zn = new k(), Qn = new k(), Kn = new k(), Jn = 4 / 3 * q.PI, tr = new be(), er = new k(), nr = new k(), rr = new se(), ir = new se(), or = [], ar = new k(), sr = new k(), ur = new k(), cr = new k(), lr = new k(), hr = new k(), fr = new k(), pr = new k(), dr = new k(), mr = new k(), yr = new k(), gr = new k(), wr = new k(), Er = new k(), Or = new k(), _r = new se(), br = new Array(8);
for (let mf = 0; mf < 8; ++mf) br[mf] = new k();
const Tr = new be(), xr = {
	NONE: 0,
	TRIANGLES: 1,
	LINES: 2,
	POLYLINES: 3
};
Object.freeze(xr);
const Ar = {
	POINTS: Q.POINTS,
	LINES: Q.LINES,
	LINE_LOOP: Q.LINE_LOOP,
	LINE_STRIP: Q.LINE_STRIP,
	TRIANGLES: Q.TRIANGLES,
	TRIANGLE_STRIP: Q.TRIANGLE_STRIP,
	TRIANGLE_FAN: Q.TRIANGLE_FAN
};
function Rr(t) {
	t = t ?? It.EMPTY_OBJECT, M.typeOf.object("options.attributes", t.attributes), this.attributes = t.attributes, this.indices = t.indices, this.primitiveType = t.primitiveType ?? Ar.TRIANGLES, this.boundingSphere = t.boundingSphere, this.geometryType = t.geometryType ?? xr.NONE, this.boundingSphereCV = t.boundingSphereCV, this.offsetAttribute = t.offsetAttribute;
}
Ar.isLines = function(t) {
	return t === Ar.LINES || t === Ar.LINE_LOOP || t === Ar.LINE_STRIP;
}, Ar.isTriangles = function(t) {
	return t === Ar.TRIANGLES || t === Ar.TRIANGLE_STRIP || t === Ar.TRIANGLE_FAN;
}, Ar.validate = function(t) {
	return t === Ar.POINTS || t === Ar.LINES || t === Ar.LINE_LOOP || t === Ar.LINE_STRIP || t === Ar.TRIANGLES || t === Ar.TRIANGLE_STRIP || t === Ar.TRIANGLE_FAN;
}, Object.freeze(Ar), Rr.computeNumberOfVertices = function(t) {
	M.typeOf.object("geometry", t);
	let e = -1;
	for (const n in t.attributes) if (t.attributes.hasOwnProperty(n) && N(t.attributes[n]) && N(t.attributes[n].values)) {
		const r = t.attributes[n], i = r.values.length / r.componentsPerAttribute;
		if (e !== i && -1 !== e) throw new v("All attribute lists must have the same number of attributes.");
		e = i;
	}
	return e;
};
const Sr = new se(), Ir = new k(), Nr = new Pt(), vr = [
	new se(),
	new se(),
	new se()
], Mr = [
	new D(),
	new D(),
	new D()
], Pr = [
	new D(),
	new D(),
	new D()
], Cr = new k(), qr = new xe(), Lr = new Pt(), Ur = new st();
function Dr(t) {
	if (!N((t = t ?? It.EMPTY_OBJECT).componentDatatype)) throw new v("options.componentDatatype is required.");
	if (!N(t.componentsPerAttribute)) throw new v("options.componentsPerAttribute is required.");
	if (t.componentsPerAttribute < 1 || t.componentsPerAttribute > 4) throw new v("options.componentsPerAttribute must be between 1 and 4.");
	if (!N(t.values)) throw new v("options.values is required.");
	this.componentDatatype = t.componentDatatype, this.componentsPerAttribute = t.componentsPerAttribute, this.normalize = t.normalize ?? !1, this.values = t.values;
}
function zr(t) {
	t = t ?? It.EMPTY_OBJECT, this.position = t.position, this.normal = t.normal, this.st = t.st, this.bitangent = t.bitangent, this.tangent = t.tangent, this.color = t.color;
}
Rr._textureCoordinateRotationPoints = function(t, e, n, r) {
	let i;
	const o = Sn.center(r, Sr), a = se.toCartesian(o, n, Ir), s = Qe.eastNorthUpToFixedFrame(a, n, Nr), u = Pt.inverse(s, Nr), c = Mr, l = vr;
	l[0].longitude = r.west, l[0].latitude = r.south, l[1].longitude = r.west, l[1].latitude = r.north, l[2].longitude = r.east, l[2].latitude = r.south;
	let h = Cr;
	for (i = 0; i < 3; i++) se.toCartesian(l[i], n, h), h = Pt.multiplyByPointAsVector(u, h, h), c[i].x = h.x, c[i].y = h.y;
	const f = xe.fromAxisAngle(k.UNIT_Z, -e, qr), p = dt.fromQuaternion(f, Lr), d = t.length;
	let m = Number.POSITIVE_INFINITY, y = Number.POSITIVE_INFINITY, g = Number.NEGATIVE_INFINITY, w = Number.NEGATIVE_INFINITY;
	for (i = 0; i < d; i++) h = Pt.multiplyByPointAsVector(u, t[i], h), h = dt.multiplyByVector(p, h, h), m = Math.min(m, h.x), y = Math.min(y, h.y), g = Math.max(g, h.x), w = Math.max(w, h.y);
	const E = st.fromRotation(e, Ur), O = Pr;
	O[0].x = m, O[0].y = y, O[1].x = m, O[1].y = w, O[2].x = g, O[2].y = y;
	const _ = c[0], b = c[2].x - _.x, T = c[1].y - _.y;
	for (i = 0; i < 3; i++) {
		const t = O[i];
		st.multiplyByVector(E, t, t), t.x = (t.x - _.x) / b, t.y = (t.y - _.y) / T;
	}
	const x = O[0], A = O[1], R = O[2], S = new Array(6);
	return D.pack(x, S), D.pack(A, S, 2), D.pack(R, S, 4), S;
};
var jr = class t {
	constructor(t) {
		t = t ?? It.EMPTY_OBJECT, this.position = t.position ?? !1, this.normal = t.normal ?? !1, this.st = t.st ?? !1, this.bitangent = t.bitangent ?? !1, this.tangent = t.tangent ?? !1, this.color = t.color ?? !1;
	}
	static pack(t, e, n) {
		if (!N(t)) throw new v("value is required");
		if (!N(e)) throw new v("array is required");
		return n = n ?? 0, e[n++] = t.position ? 1 : 0, e[n++] = t.normal ? 1 : 0, e[n++] = t.st ? 1 : 0, e[n++] = t.tangent ? 1 : 0, e[n++] = t.bitangent ? 1 : 0, e[n] = t.color ? 1 : 0, e;
	}
	static unpack(e, n, r) {
		if (!N(e)) throw new v("array is required");
		return n = n ?? 0, N(r) || (r = new t()), r.position = 1 === e[n++], r.normal = 1 === e[n++], r.st = 1 === e[n++], r.tangent = 1 === e[n++], r.bitangent = 1 === e[n++], r.color = 1 === e[n], r;
	}
	static clone(e, n) {
		if (N(e)) return N(n) || (n = new t()), n.position = e.position, n.normal = e.normal, n.st = e.st, n.tangent = e.tangent, n.bitangent = e.bitangent, n.color = e.color, n;
	}
};
function Fr(t) {
	if (!N((t = t ?? It.EMPTY_OBJECT).geometry)) throw new v("options.geometry is required.");
	this.geometry = t.geometry, this.modelMatrix = Pt.clone(t.modelMatrix ?? Pt.IDENTITY), this.id = t.id, this.pickPrimitive = t.pickPrimitive, this.attributes = t.attributes ?? {}, this.westHemisphereGeometry = void 0, this.eastHemisphereGeometry = void 0;
}
jr.POSITION_ONLY = Object.freeze(new jr({ position: !0 })), jr.POSITION_AND_NORMAL = Object.freeze(new jr({
	position: !0,
	normal: !0
})), jr.POSITION_NORMAL_AND_ST = Object.freeze(new jr({
	position: !0,
	normal: !0,
	st: !0
})), jr.POSITION_AND_ST = Object.freeze(new jr({
	position: !0,
	st: !0
})), jr.POSITION_AND_COLOR = Object.freeze(new jr({
	position: !0,
	color: !0
})), jr.ALL = Object.freeze(new jr({
	position: !0,
	normal: !0,
	st: !0,
	tangent: !0,
	bitangent: !0
})), jr.DEFAULT = jr.POSITION_NORMAL_AND_ST, jr.packedLength = 6;
const Br = new k(), Gr = new k(), kr = new k();
function Wr() {
	this.high = k.clone(k.ZERO), this.low = k.clone(k.ZERO);
}
Wr.encode = function(t, e) {
	let n;
	return M.typeOf.number("value", t), N(e) || (e = {
		high: 0,
		low: 0
	}), t >= 0 ? (n = 65536 * Math.floor(t / 65536), e.high = n, e.low = t - n) : (n = 65536 * Math.floor(-t / 65536), e.high = -n, e.low = t + n), e;
};
const Hr = {
	high: 0,
	low: 0
};
Wr.fromCartesian = function(t, e) {
	M.typeOf.object("cartesian", t), N(e) || (e = new Wr());
	const n = e.high, r = e.low;
	return Wr.encode(t.x, Hr), n.x = Hr.high, r.x = Hr.low, Wr.encode(t.y, Hr), n.y = Hr.high, r.y = Hr.low, Wr.encode(t.z, Hr), n.z = Hr.high, r.z = Hr.low, e;
};
const Vr = new Wr();
Wr.writeElements = function(t, e, n) {
	M.defined("cartesianArray", e), M.typeOf.number("index", n), M.typeOf.number.greaterThanOrEquals("index", n, 0), Wr.fromCartesian(t, Vr);
	const r = Vr.high, i = Vr.low;
	e[n] = r.x, e[n + 1] = r.y, e[n + 2] = r.z, e[n + 3] = i.x, e[n + 4] = i.y, e[n + 5] = i.z;
};
const Xr = {
	UNSIGNED_BYTE: Q.UNSIGNED_BYTE,
	UNSIGNED_SHORT: Q.UNSIGNED_SHORT,
	UNSIGNED_INT: Q.UNSIGNED_INT,
	getSizeInBytes: function(t) {
		switch (t) {
			case Xr.UNSIGNED_BYTE: return Uint8Array.BYTES_PER_ELEMENT;
			case Xr.UNSIGNED_SHORT: return Uint16Array.BYTES_PER_ELEMENT;
			case Xr.UNSIGNED_INT: return Uint32Array.BYTES_PER_ELEMENT;
		}
		throw new v("indexDatatype is required and must be a valid IndexDatatype constant.");
	},
	fromSizeInBytes: function(t) {
		switch (t) {
			case 2: return Xr.UNSIGNED_SHORT;
			case 4: return Xr.UNSIGNED_INT;
			case 1: return Xr.UNSIGNED_BYTE;
			default: throw new v("Size in bytes cannot be mapped to an IndexDatatype");
		}
	},
	validate: function(t) {
		return N(t) && (t === Xr.UNSIGNED_BYTE || t === Xr.UNSIGNED_SHORT || t === Xr.UNSIGNED_INT);
	},
	createTypedArray: function(t, e) {
		if (!N(t)) throw new v("numberOfVertices is required.");
		return t >= q.SIXTY_FOUR_KILOBYTES ? new Uint32Array(e) : new Uint16Array(e);
	},
	createTypedArrayFromArrayBuffer: function(t, e, n, r) {
		if (!N(t)) throw new v("numberOfVertices is required.");
		if (!N(e)) throw new v("sourceArray is required.");
		if (!N(n)) throw new v("byteOffset is required.");
		return t >= q.SIXTY_FOUR_KILOBYTES ? new Uint32Array(e, n, r) : new Uint16Array(e, n, r);
	},
	fromTypedArray: function(t) {
		if (t instanceof Uint8Array) return Xr.UNSIGNED_BYTE;
		if (t instanceof Uint16Array) return Xr.UNSIGNED_SHORT;
		if (t instanceof Uint32Array) return Xr.UNSIGNED_INT;
		throw new v("array must be a Uint8Array, Uint16Array, or Uint32Array.");
	}
};
Object.freeze(Xr);
const Yr = {};
function $r(t, e, n) {
	const r = t + e;
	return q.sign(t) !== q.sign(e) && Math.abs(r / Math.max(Math.abs(t), Math.abs(e))) < n ? 0 : r;
}
Yr.computeDiscriminant = function(t, e, n) {
	if ("number" != typeof t) throw new v("a is a required number.");
	if ("number" != typeof e) throw new v("b is a required number.");
	if ("number" != typeof n) throw new v("c is a required number.");
	return e * e - 4 * t * n;
}, Yr.computeRealRoots = function(t, e, n) {
	if ("number" != typeof t) throw new v("a is a required number.");
	if ("number" != typeof e) throw new v("b is a required number.");
	if ("number" != typeof n) throw new v("c is a required number.");
	let r;
	if (0 === t) return 0 === e ? [] : [-n / e];
	if (0 === e) {
		if (0 === n) return [0, 0];
		const e = Math.abs(n), i = Math.abs(t);
		if (e < i && e / i < q.EPSILON14) return [0, 0];
		if (e > i && i / e < q.EPSILON14) return [];
		if (r = -n / t, r < 0) return [];
		const o = Math.sqrt(r);
		return [-o, o];
	}
	if (0 === n) return r = -e / t, r < 0 ? [r, 0] : [0, r];
	const i = $r(e * e, -4 * t * n, q.EPSILON14);
	if (i < 0) return [];
	const o = -.5 * $r(e, q.sign(e) * Math.sqrt(i), q.EPSILON14);
	return e > 0 ? [o / t, n / o] : [n / o, o / t];
};
const Zr = {};
function Qr(t, e, n, r) {
	const i = t, o = e / 3, a = n / 3, s = r, u = i * a, c = o * s, l = o * o, h = a * a, f = i * a - l, p = i * s - o * a, d = o * s - h, m = 4 * f * d - p * p;
	let y, g;
	if (m < 0) {
		let t, e, n;
		l * c >= u * h ? (t = i, e = f, n = -2 * o * f + i * p) : (t = s, e = d, n = -s * p + 2 * a * d);
		const r = -(n < 0 ? -1 : 1) * Math.abs(t) * Math.sqrt(-m);
		g = -n + r;
		const w = g / 2, E = w < 0 ? -Math.pow(-w, 1 / 3) : Math.pow(w, 1 / 3), O = g === r ? -E : -e / E;
		return y = e <= 0 ? E + O : -n / (E * E + O * O + e), l * c >= u * h ? [(y - o) / i] : [-s / (y + a)];
	}
	const w = f, E = -2 * o * f + i * p, O = d, _ = -s * p + 2 * a * d, b = Math.sqrt(m), T = Math.sqrt(3) / 2;
	let x = Math.abs(Math.atan2(i * b, -E) / 3);
	y = 2 * Math.sqrt(-w);
	let A = Math.cos(x);
	g = y * A;
	let R = y * (-A / 2 - T * Math.sin(x));
	const S = g + R > 2 * o ? g - o : R - o, I = i, N = S / I;
	x = Math.abs(Math.atan2(s * b, -_) / 3), y = 2 * Math.sqrt(-O), A = Math.cos(x), g = y * A, R = y * (-A / 2 - T * Math.sin(x));
	const v = -s, M = g + R < 2 * a ? g + a : R + a, P = v / M, C = -S * M - I * v, q = (a * C - o * (S * v)) / (-o * C + a * (I * M));
	return N <= q ? N <= P ? q <= P ? [
		N,
		q,
		P
	] : [
		N,
		P,
		q
	] : [
		P,
		N,
		q
	] : N <= P ? [
		q,
		N,
		P
	] : q <= P ? [
		q,
		P,
		N
	] : [
		P,
		q,
		N
	];
}
Zr.computeDiscriminant = function(t, e, n, r) {
	if ("number" != typeof t) throw new v("a is a required number.");
	if ("number" != typeof e) throw new v("b is a required number.");
	if ("number" != typeof n) throw new v("c is a required number.");
	if ("number" != typeof r) throw new v("d is a required number.");
	const i = e * e, o = n * n;
	return 18 * t * e * n * r + i * o - t * t * 27 * (r * r) - 4 * (t * o * n + i * e * r);
}, Zr.computeRealRoots = function(t, e, n, r) {
	if ("number" != typeof t) throw new v("a is a required number.");
	if ("number" != typeof e) throw new v("b is a required number.");
	if ("number" != typeof n) throw new v("c is a required number.");
	if ("number" != typeof r) throw new v("d is a required number.");
	let i, o;
	if (0 === t) return Yr.computeRealRoots(e, n, r);
	if (0 === e) {
		if (0 === n) {
			if (0 === r) return [
				0,
				0,
				0
			];
			o = -r / t;
			const e = o < 0 ? -Math.pow(-o, 1 / 3) : Math.pow(o, 1 / 3);
			return [
				e,
				e,
				e
			];
		}
		return 0 === r ? (i = Yr.computeRealRoots(t, 0, n), 0 === i.Length ? [0] : [
			i[0],
			0,
			i[1]
		]) : Qr(t, 0, n, r);
	}
	return 0 === n ? 0 === r ? (o = -e / t, o < 0 ? [
		o,
		0,
		0
	] : [
		0,
		0,
		o
	]) : Qr(t, e, 0, r) : 0 === r ? (i = Yr.computeRealRoots(t, e, n), 0 === i.length ? [0] : i[1] <= 0 ? [
		i[0],
		i[1],
		0
	] : i[0] >= 0 ? [
		0,
		i[0],
		i[1]
	] : [
		i[0],
		0,
		i[1]
	]) : Qr(t, e, n, r);
};
const Kr = {};
Kr.computeDiscriminant = function(t, e, n, r, i) {
	if ("number" != typeof t) throw new v("a is a required number.");
	if ("number" != typeof e) throw new v("b is a required number.");
	if ("number" != typeof n) throw new v("c is a required number.");
	if ("number" != typeof r) throw new v("d is a required number.");
	if ("number" != typeof i) throw new v("e is a required number.");
	const o = t * t, a = e * e, s = a * e, u = n * n, c = u * n, l = r * r, h = l * r, f = i * i;
	return a * u * l - 4 * s * h - 4 * t * c * l + 18 * t * e * n * h - 27 * o * l * l + o * t * 256 * (f * i) + i * (18 * s * n * r - 4 * a * c + 16 * t * u * u - 80 * t * e * u * r - 6 * t * a * l + 144 * o * n * l) + f * (144 * t * a * n - 27 * a * a - 128 * o * u - 192 * o * e * r);
}, Kr.computeRealRoots = function(t, e, n, r, i) {
	if ("number" != typeof t) throw new v("a is a required number.");
	if ("number" != typeof e) throw new v("b is a required number.");
	if ("number" != typeof n) throw new v("c is a required number.");
	if ("number" != typeof r) throw new v("d is a required number.");
	if ("number" != typeof i) throw new v("e is a required number.");
	if (Math.abs(t) < q.EPSILON15) return Zr.computeRealRoots(e, n, r, i);
	const o = e / t, a = n / t, s = r / t, u = i / t;
	let c = o < 0 ? 1 : 0;
	switch (c += a < 0 ? c + 1 : c, c += s < 0 ? c + 1 : c, c += u < 0 ? c + 1 : c, c) {
		case 0:
		case 3:
		case 4:
		case 6:
		case 7:
		case 9:
		case 10:
		case 12:
		case 13:
		case 14:
		case 15: return function(t, e, n, r) {
			const i = t * t, o = e - 3 * i / 8, a = n - e * t / 2 + i * t / 8, s = r - n * t / 4 + e * i / 16 - 3 * i * i / 256, u = Zr.computeRealRoots(1, 2 * o, o * o - 4 * s, -a * a);
			if (u.length > 0) {
				const e = -t / 4, n = u[u.length - 1];
				if (Math.abs(n) < q.EPSILON14) {
					const t = Yr.computeRealRoots(1, o, s);
					if (2 === t.length) {
						const n = t[0], r = t[1];
						let i;
						if (n >= 0 && r >= 0) {
							const t = Math.sqrt(n), i = Math.sqrt(r);
							return [
								e - i,
								e - t,
								e + t,
								e + i
							];
						}
						if (n >= 0 && r < 0) return i = Math.sqrt(n), [e - i, e + i];
						if (n < 0 && r >= 0) return i = Math.sqrt(r), [e - i, e + i];
					}
					return [];
				}
				if (n > 0) {
					const t = Math.sqrt(n), r = (o + n - a / t) / 2, i = (o + n + a / t) / 2, s = Yr.computeRealRoots(1, t, r), u = Yr.computeRealRoots(1, -t, i);
					return 0 !== s.length ? (s[0] += e, s[1] += e, 0 !== u.length ? (u[0] += e, u[1] += e, s[1] <= u[0] ? [
						s[0],
						s[1],
						u[0],
						u[1]
					] : u[1] <= s[0] ? [
						u[0],
						u[1],
						s[0],
						s[1]
					] : s[0] >= u[0] && s[1] <= u[1] ? [
						u[0],
						s[0],
						s[1],
						u[1]
					] : u[0] >= s[0] && u[1] <= s[1] ? [
						s[0],
						u[0],
						u[1],
						s[1]
					] : s[0] > u[0] && s[0] < u[1] ? [
						u[0],
						s[0],
						u[1],
						s[1]
					] : [
						s[0],
						u[0],
						s[1],
						u[1]
					]) : s) : 0 !== u.length ? (u[0] += e, u[1] += e, u) : [];
				}
			}
			return [];
		}(o, a, s, u);
		case 1:
		case 2:
		case 5:
		case 8:
		case 11: return function(t, e, n, r) {
			const i = t * t, o = -2 * e, a = n * t + e * e - 4 * r, s = i * r - n * e * t + n * n, u = Zr.computeRealRoots(1, o, a, s);
			if (u.length > 0) {
				const o = u[0], a = e - o, s = a * a, c = t / 2, l = a / 2, h = s - 4 * r, f = s + 4 * Math.abs(r), p = i - 4 * o, d = i + 4 * Math.abs(o);
				let m, y, g, w, E, O;
				if (o < 0 || h * d < p * f) {
					const e = Math.sqrt(p);
					m = e / 2, y = 0 === e ? 0 : (t * l - n) / e;
				} else {
					const e = Math.sqrt(h);
					m = 0 === e ? 0 : (t * l - n) / e, y = e / 2;
				}
				0 === c && 0 === m ? (g = 0, w = 0) : q.sign(c) === q.sign(m) ? (g = c + m, w = o / g) : (w = c - m, g = o / w), 0 === l && 0 === y ? (E = 0, O = 0) : q.sign(l) === q.sign(y) ? (E = l + y, O = r / E) : (O = l - y, E = r / O);
				const _ = Yr.computeRealRoots(1, g, E), b = Yr.computeRealRoots(1, w, O);
				if (0 !== _.length) return 0 !== b.length ? _[1] <= b[0] ? [
					_[0],
					_[1],
					b[0],
					b[1]
				] : b[1] <= _[0] ? [
					b[0],
					b[1],
					_[0],
					_[1]
				] : _[0] >= b[0] && _[1] <= b[1] ? [
					b[0],
					_[0],
					_[1],
					b[1]
				] : b[0] >= _[0] && b[1] <= _[1] ? [
					_[0],
					b[0],
					b[1],
					_[1]
				] : _[0] > b[0] && _[0] < b[1] ? [
					b[0],
					_[0],
					b[1],
					_[1]
				] : [
					_[0],
					b[0],
					_[1],
					b[1]
				] : _;
				if (0 !== b.length) return b;
			}
			return [];
		}(o, a, s, u);
		default: return;
	}
};
var Jr = class t {
	constructor(t, e) {
		e = k.clone(e ?? k.ZERO), k.equals(e, k.ZERO) || k.normalize(e, e), this.origin = k.clone(t ?? k.ZERO), this.direction = e;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.origin = k.clone(e.origin), n.direction = k.clone(e.direction), n) : new t(e.origin, e.direction);
	}
	static getPoint(t, e, n) {
		return M.typeOf.object("ray", t), M.typeOf.number("t", e), N(n) || (n = new k()), n = k.multiplyByScalar(t.direction, e, n), k.add(t.origin, n, n);
	}
};
const ti = { rayPlane: function(t, e, n) {
	if (!N(t)) throw new v("ray is required.");
	if (!N(e)) throw new v("plane is required.");
	N(n) || (n = new k());
	const r = t.origin, i = t.direction, o = e.normal, a = k.dot(o, i);
	if (Math.abs(a) < q.EPSILON15) return;
	const s = (-e.distance - k.dot(o, r)) / a;
	return s < 0 ? void 0 : (n = k.multiplyByScalar(i, s, n), k.add(r, n, n));
} }, ei = new k(), ni = new k(), ri = new k(), ii = new k(), oi = new k();
ti.rayTriangleParametric = function(t, e, n, r, i) {
	if (!N(t)) throw new v("ray is required.");
	if (!N(e)) throw new v("p0 is required.");
	if (!N(n)) throw new v("p1 is required.");
	if (!N(r)) throw new v("p2 is required.");
	i = i ?? !1;
	const o = t.origin, a = t.direction, s = k.subtract(n, e, ei), u = k.subtract(r, e, ni), c = k.cross(a, u, ri), l = k.dot(s, c);
	let h, f, p, d, m;
	if (i) {
		if (l < q.EPSILON6) return;
		if (h = k.subtract(o, e, ii), p = k.dot(h, c), p < 0 || p > l) return;
		if (f = k.cross(h, s, oi), d = k.dot(a, f), d < 0 || p + d > l) return;
		m = k.dot(u, f) / l;
	} else {
		if (Math.abs(l) < q.EPSILON6) return;
		const t = 1 / l;
		if (h = k.subtract(o, e, ii), p = k.dot(h, c) * t, p < 0 || p > 1) return;
		if (f = k.cross(h, s, oi), d = k.dot(a, f) * t, d < 0 || p + d > 1) return;
		m = k.dot(u, f) * t;
	}
	return m;
}, ti.rayTriangle = function(t, e, n, r, i, o) {
	const a = ti.rayTriangleParametric(t, e, n, r, i);
	if (N(a) && !(a < 0)) return N(o) || (o = new k()), k.multiplyByScalar(t.direction, a, o), k.add(t.origin, o, o);
};
const ai = new Jr();
ti.lineSegmentTriangle = function(t, e, n, r, i, o, a) {
	if (!N(t)) throw new v("v0 is required.");
	if (!N(e)) throw new v("v1 is required.");
	if (!N(n)) throw new v("p0 is required.");
	if (!N(r)) throw new v("p1 is required.");
	if (!N(i)) throw new v("p2 is required.");
	const s = ai;
	k.clone(t, s.origin), k.subtract(e, t, s.direction), k.normalize(s.direction, s.direction);
	const u = ti.rayTriangleParametric(s, n, r, i, o);
	if (!(!N(u) || u < 0 || u > k.distance(t, e))) return N(a) || (a = new k()), k.multiplyByScalar(s.direction, u, a), k.add(s.origin, a, a);
};
const si = {
	root0: 0,
	root1: 0
};
function ui(t, e, n) {
	N(n) || (n = new jn());
	const r = t.origin, i = t.direction, o = e.center, a = e.radius * e.radius, s = k.subtract(r, o, ri), u = function(t, e, n, r) {
		const i = e * e - 4 * t * n;
		if (i < 0) return;
		if (i > 0) {
			const n = 1 / (2 * t), o = Math.sqrt(i), a = (-e + o) * n, s = (-e - o) * n;
			return a < s ? (r.root0 = a, r.root1 = s) : (r.root0 = s, r.root1 = a), r;
		}
		const o = -e / (2 * t);
		return 0 !== o ? (r.root0 = r.root1 = o, r) : void 0;
	}(k.dot(i, i), 2 * k.dot(i, s), k.magnitudeSquared(s) - a, si);
	if (N(u)) return n.start = u.root0, n.stop = u.root1, n;
}
ti.raySphere = function(t, e, n) {
	if (!N(t)) throw new v("ray is required.");
	if (!N(e)) throw new v("sphere is required.");
	if (N(n = ui(t, e, n)) && !(n.stop < 0)) return n.start = Math.max(n.start, 0), n;
};
const ci = new Jr();
ti.lineSegmentSphere = function(t, e, n, r) {
	if (!N(t)) throw new v("p0 is required.");
	if (!N(e)) throw new v("p1 is required.");
	if (!N(n)) throw new v("sphere is required.");
	const i = ci;
	k.clone(t, i.origin);
	const o = k.subtract(e, t, i.direction), a = k.magnitude(o);
	if (k.normalize(o, o), !(!N(r = ui(i, n, r)) || r.stop < 0 || r.start > a)) return r.start = Math.max(r.start, 0), r.stop = Math.min(r.stop, a), r;
};
const li = new k(), hi = new k();
ti.rayEllipsoid = function(t, e) {
	if (!N(t)) throw new v("ray is required.");
	if (!N(e)) throw new v("ellipsoid is required.");
	const n = e.oneOverRadii, r = k.multiplyComponents(n, t.origin, li), i = k.multiplyComponents(n, t.direction, hi), o = k.magnitudeSquared(r), a = k.dot(r, i);
	let s, u, c, l, h;
	if (o > 1) {
		if (a >= 0) return;
		const t = a * a;
		if (s = o - 1, u = k.magnitudeSquared(i), c = u * s, t < c) return;
		if (t > c) {
			l = a * a - c, h = -a + Math.sqrt(l);
			const t = h / u, e = s / h;
			return t < e ? new jn(t, e) : {
				start: e,
				stop: t
			};
		}
		const e = Math.sqrt(s / u);
		return new jn(e, e);
	}
	return o < 1 ? (s = o - 1, u = k.magnitudeSquared(i), c = u * s, l = a * a - c, h = -a + Math.sqrt(l), new jn(0, h / u)) : a < 0 ? (u = k.magnitudeSquared(i), new jn(0, -a / u)) : void 0;
};
const fi = new jn(), pi = new jn(), di = new jn();
function mi(t, e, n, r, i) {
	if (i.start = (n - t) / e, i.stop = (r - t) / e, i.stop < i.start) {
		const t = i.stop;
		i.stop = i.start, i.start = t;
	}
	return i;
}
function yi(t, e, n) {
	const r = t + e;
	return q.sign(t) !== q.sign(e) && Math.abs(r / Math.max(Math.abs(t), Math.abs(e))) < n ? 0 : r;
}
ti.rayAxisAlignedBoundingBox = function(t, e, n) {
	if (!N(t)) throw new v("ray is required.");
	if (!N(e)) throw new v("box is required.");
	N(n) || (n = new jn());
	const r = mi(t.origin.x, t.direction.x, e.minimum.x, e.maximum.x, fi), i = mi(t.origin.y, t.direction.y, e.minimum.y, e.maximum.y, pi), o = mi(t.origin.z, t.direction.z, e.minimum.z, e.maximum.z, di);
	if (n.start = r.start > i.start ? r.start : i.start, n.stop = r.stop < i.stop ? r.stop : i.stop, !(r.start > i.stop || i.start > r.stop || n.start > o.stop || o.start > n.stop)) return o.start > n.start && (n.start = o.start), o.stop < n.stop && (n.stop = o.stop), n;
}, ti.quadraticVectorExpression = function(t, e, n, r, i) {
	const o = r * r, a = i * i, s = (t[dt.COLUMN1ROW1] - t[dt.COLUMN2ROW2]) * a, u = i * (r * yi(t[dt.COLUMN1ROW0], t[dt.COLUMN0ROW1], q.EPSILON15) + e.y), c = t[dt.COLUMN0ROW0] * o + t[dt.COLUMN2ROW2] * a + r * e.x + n, l = a * yi(t[dt.COLUMN2ROW1], t[dt.COLUMN1ROW2], q.EPSILON15), h = i * (r * yi(t[dt.COLUMN2ROW0], t[dt.COLUMN0ROW2]) + e.z);
	let f;
	const p = [];
	if (0 === h && 0 === l) {
		if (f = Yr.computeRealRoots(s, u, c), 0 === f.length) return p;
		const t = f[0], e = Math.sqrt(Math.max(1 - t * t, 0));
		if (p.push(new k(r, i * t, i * -e)), p.push(new k(r, i * t, i * e)), 2 === f.length) {
			const t = f[1], e = Math.sqrt(Math.max(1 - t * t, 0));
			p.push(new k(r, i * t, i * -e)), p.push(new k(r, i * t, i * e));
		}
		return p;
	}
	const d = h * h, m = l * l, y = h * l, g = s * s + m, w = 2 * (u * s + y), E = 2 * c * s + u * u - m + d, O = 2 * (c * u - y), _ = c * c - d;
	if (0 === g && 0 === w && 0 === E && 0 === O) return p;
	f = Kr.computeRealRoots(g, w, E, O, _);
	const b = f.length;
	if (0 === b) return p;
	for (let T = 0; T < b; ++T) {
		const t = f[T], e = t * t, n = Math.max(1 - e, 0), o = Math.sqrt(n);
		let a;
		a = q.sign(s) === q.sign(c) ? yi(s * e + c, u * t, q.EPSILON12) : q.sign(c) === q.sign(u * t) ? yi(s * e, u * t + c, q.EPSILON12) : yi(s * e + u * t, c, q.EPSILON12);
		const d = a * yi(l * t, h, q.EPSILON15);
		d < 0 ? p.push(new k(r, i * t, i * o)) : d > 0 ? p.push(new k(r, i * t, i * -o)) : 0 !== o ? (p.push(new k(r, i * t, i * -o)), p.push(new k(r, i * t, i * o)), ++T) : p.push(new k(r, i * t, i * o));
	}
	return p;
};
const gi = new k(), wi = new k(), Ei = new k(), Oi = new k(), _i = new k(), bi = new dt(), Ti = new dt(), xi = new dt(), Ai = new dt(), Ri = new dt(), Si = new dt(), Ii = new dt(), Ni = new k(), vi = new k(), Mi = new se();
ti.grazingAltitudeLocation = function(t, e) {
	if (!N(t)) throw new v("ray is required.");
	if (!N(e)) throw new v("ellipsoid is required.");
	const n = t.origin, r = t.direction;
	if (!k.equals(n, k.ZERO)) {
		const t = e.geodeticSurfaceNormal(n, gi);
		if (k.dot(r, t) >= 0) return n;
	}
	const i = N(this.rayEllipsoid(t, e)), o = e.transformPositionToScaledSpace(r, gi), a = k.normalize(o, o), s = k.mostOrthogonalAxis(o, Oi), u = k.normalize(k.cross(s, a, wi), wi), c = k.normalize(k.cross(a, u, Ei), Ei), l = bi;
	l[0] = a.x, l[1] = a.y, l[2] = a.z, l[3] = u.x, l[4] = u.y, l[5] = u.z, l[6] = c.x, l[7] = c.y, l[8] = c.z;
	const h = dt.transpose(l, Ti), f = dt.fromScale(e.radii, xi), p = dt.fromScale(e.oneOverRadii, Ai), d = Ri;
	d[0] = 0, d[1] = -r.z, d[2] = r.y, d[3] = r.z, d[4] = 0, d[5] = -r.x, d[6] = -r.y, d[7] = r.x, d[8] = 0;
	const m = dt.multiply(dt.multiply(h, p, Si), d, Si), y = dt.multiply(dt.multiply(m, f, Ii), l, Ii), g = dt.multiplyByVector(m, n, _i), w = ti.quadraticVectorExpression(y, k.negate(g, gi), 0, 0, 1);
	let E, O;
	const _ = w.length;
	if (_ > 0) {
		let t = k.clone(k.ZERO, vi), o = Number.NEGATIVE_INFINITY;
		for (let e = 0; e < _; ++e) {
			E = dt.multiplyByVector(f, dt.multiplyByVector(l, w[e], Ni), Ni);
			const i = k.normalize(k.subtract(E, n, Oi), Oi), a = k.dot(i, r);
			a > o && (o = a, t = k.clone(E, t));
		}
		const a = e.cartesianToCartographic(t, Mi);
		return o = q.clamp(o, 0, 1), O = k.magnitude(k.subtract(t, n, Oi)) * Math.sqrt(1 - o * o), O = i ? -O : O, a.height = O, e.cartographicToCartesian(a, new k());
	}
};
const Pi = new k();
ti.lineSegmentPlane = function(t, e, n, r) {
	if (!N(t)) throw new v("endPoint0 is required.");
	if (!N(e)) throw new v("endPoint1 is required.");
	if (!N(n)) throw new v("plane is required.");
	N(r) || (r = new k());
	const i = k.subtract(e, t, Pi), o = n.normal, a = k.dot(o, i);
	if (Math.abs(a) < q.EPSILON6) return;
	const s = k.dot(o, t), u = -(n.distance + s) / a;
	return u < 0 || u > 1 ? void 0 : (k.multiplyByScalar(i, u, r), k.add(t, r, r), r);
}, ti.trianglePlaneIntersection = function(t, e, n, r) {
	if (!(N(t) && N(e) && N(n) && N(r))) throw new v("p0, p1, p2, and plane are required.");
	const i = r.normal, o = r.distance, a = k.dot(i, t) + o < 0, s = k.dot(i, e) + o < 0, u = k.dot(i, n) + o < 0;
	let c, l, h = 0;
	if (h += a ? 1 : 0, h += s ? 1 : 0, h += u ? 1 : 0, 1 !== h && 2 !== h || (c = new k(), l = new k()), 1 === h) {
		if (a) return ti.lineSegmentPlane(t, e, r, c), ti.lineSegmentPlane(t, n, r, l), {
			positions: [
				t,
				e,
				n,
				c,
				l
			],
			indices: [
				0,
				3,
				4,
				1,
				2,
				4,
				1,
				4,
				3
			]
		};
		if (s) return ti.lineSegmentPlane(e, n, r, c), ti.lineSegmentPlane(e, t, r, l), {
			positions: [
				t,
				e,
				n,
				c,
				l
			],
			indices: [
				1,
				3,
				4,
				2,
				0,
				4,
				2,
				4,
				3
			]
		};
		if (u) return ti.lineSegmentPlane(n, t, r, c), ti.lineSegmentPlane(n, e, r, l), {
			positions: [
				t,
				e,
				n,
				c,
				l
			],
			indices: [
				2,
				3,
				4,
				0,
				1,
				4,
				0,
				4,
				3
			]
		};
	} else if (2 === h) {
		if (!a) return ti.lineSegmentPlane(e, t, r, c), ti.lineSegmentPlane(n, t, r, l), {
			positions: [
				t,
				e,
				n,
				c,
				l
			],
			indices: [
				1,
				2,
				4,
				1,
				4,
				3,
				0,
				3,
				4
			]
		};
		if (!s) return ti.lineSegmentPlane(n, e, r, c), ti.lineSegmentPlane(t, e, r, l), {
			positions: [
				t,
				e,
				n,
				c,
				l
			],
			indices: [
				2,
				0,
				4,
				2,
				4,
				3,
				1,
				3,
				4
			]
		};
		if (!u) return ti.lineSegmentPlane(t, n, r, c), ti.lineSegmentPlane(e, n, r, l), {
			positions: [
				t,
				e,
				n,
				c,
				l
			],
			indices: [
				0,
				1,
				4,
				0,
				4,
				3,
				2,
				3,
				4
			]
		};
	}
};
const Ci = new k(), qi = new k(), Li = new Pt(), Ui = new J(), Di = new k();
var zi = class t {
	constructor(t, e) {
		if (M.typeOf.object("normal", t), !q.equalsEpsilon(k.magnitude(t), 1, q.EPSILON6)) throw new v("normal must be normalized.");
		M.typeOf.number("distance", e), this.normal = k.clone(t), this.distance = e;
	}
	static fromPointNormal(e, n, r) {
		if (M.typeOf.object("point", e), M.typeOf.object("normal", n), !q.equalsEpsilon(k.magnitude(n), 1, q.EPSILON6)) throw new v("normal must be normalized.");
		const i = -k.dot(n, e);
		return N(r) ? (k.clone(n, r.normal), r.distance = i, r) : new t(n, i);
	}
	static fromCartesian4(e, n) {
		M.typeOf.object("coefficients", e);
		const r = k.fromCartesian4(e, Ci), i = e.w;
		if (!q.equalsEpsilon(k.magnitude(r), 1, q.EPSILON6)) throw new v("normal must be normalized.");
		return N(n) ? (k.clone(r, n.normal), n.distance = i, n) : new t(r, i);
	}
	static getPointDistance(t, e) {
		return M.typeOf.object("plane", t), M.typeOf.object("point", e), k.dot(t.normal, e) + t.distance;
	}
	static projectPointOntoPlane(e, n, r) {
		M.typeOf.object("plane", e), M.typeOf.object("point", n), N(r) || (r = new k());
		const i = t.getPointDistance(e, n), o = k.multiplyByScalar(e.normal, i, qi);
		return k.subtract(n, o, r);
	}
	static transform(e, n, r) {
		M.typeOf.object("plane", e), M.typeOf.object("transform", n);
		const i = e.normal, o = e.distance, a = Pt.inverseTranspose(n, Li);
		let s = J.fromElements(i.x, i.y, i.z, o, Ui);
		s = Pt.multiplyByVector(a, s, s);
		const u = k.fromCartesian4(s, Di);
		return s = J.divideByScalar(s, k.magnitude(u), s), t.fromCartesian4(s, r);
	}
	static clone(e, n) {
		return M.typeOf.object("plane", e), N(n) ? (k.clone(e.normal, n.normal), n.distance = e.distance, n) : new t(e.normal, e.distance);
	}
	static equals(t, e) {
		return M.typeOf.object("left", t), M.typeOf.object("right", e), t.distance === e.distance && k.equals(t.normal, e.normal);
	}
};
zi.ORIGIN_XY_PLANE = Object.freeze(new zi(k.UNIT_Z, 0)), zi.ORIGIN_YZ_PLANE = Object.freeze(new zi(k.UNIT_X, 0)), zi.ORIGIN_ZX_PLANE = Object.freeze(new zi(k.UNIT_Y, 0));
const ji = {
	calculateACMR: function(t) {
		const e = (t = t ?? It.EMPTY_OBJECT).indices;
		let n = t.maximumIndex;
		const r = t.cacheSize ?? 24;
		if (!N(e)) throw new v("indices is required.");
		const i = e.length;
		if (i < 3 || i % 3 != 0) throw new v("indices length must be a multiple of three.");
		if (n <= 0) throw new v("maximumIndex must be greater than zero.");
		if (r < 3) throw new v("cacheSize must be greater than two.");
		if (!N(n)) {
			n = 0;
			let t = 0, r = e[t];
			for (; t < i;) r > n && (n = r), ++t, r = e[t];
		}
		const o = [];
		for (let s = 0; s < n + 1; s++) o[s] = 0;
		let a = r + 1;
		for (let s = 0; s < i; ++s) a - o[e[s]] > r && (o[e[s]] = a, ++a);
		return (a - r + 1) / (i / 3);
	},
	tipsify: function(t) {
		const e = (t = t ?? It.EMPTY_OBJECT).indices, n = t.maximumIndex, r = t.cacheSize ?? 24;
		let i;
		function o(t, e, n, r, o, a, s) {
			let u, c = -1, l = -1, h = 0;
			for (; h < n.length;) {
				const t = n[h];
				r[t].numLiveTriangles && (u = 0, o - r[t].timeStamp + 2 * r[t].numLiveTriangles <= e && (u = o - r[t].timeStamp), (u > l || -1 === l) && (l = u, c = t)), ++h;
			}
			return -1 === c ? function(t, e, n, r) {
				for (; e.length >= 1;) {
					const n = e[e.length - 1];
					if (e.splice(e.length - 1, 1), t[n].numLiveTriangles > 0) return n;
				}
				for (; i < r;) {
					if (t[i].numLiveTriangles > 0) return ++i, i - 1;
					++i;
				}
				return -1;
			}(r, a, 0, s) : c;
		}
		if (!N(e)) throw new v("indices is required.");
		const a = e.length;
		if (a < 3 || a % 3 != 0) throw new v("indices length must be a multiple of three.");
		if (n <= 0) throw new v("maximumIndex must be greater than zero.");
		if (r < 3) throw new v("cacheSize must be greater than two.");
		let s = 0, u = 0, c = e[u];
		const l = a;
		if (N(n)) s = n + 1;
		else {
			for (; u < l;) c > s && (s = c), ++u, c = e[u];
			if (-1 === s) return 0;
			++s;
		}
		const h = [];
		let f = 0;
		for (; f < s; f++) h[f] = {
			numLiveTriangles: 0,
			timeStamp: 0,
			vertexTriangles: []
		};
		u = 0;
		let p = 0;
		for (; u < l;) h[e[u]].vertexTriangles.push(p), ++h[e[u]].numLiveTriangles, h[e[u + 1]].vertexTriangles.push(p), ++h[e[u + 1]].numLiveTriangles, h[e[u + 2]].vertexTriangles.push(p), ++h[e[u + 2]].numLiveTriangles, ++p, u += 3;
		let d, m = 0, y = r + 1;
		i = 1;
		const g = [];
		let w, E, O = 0;
		const _ = [], b = a / 3, T = [];
		for (f = 0; f < b; f++) T[f] = !1;
		let x, A;
		for (; -1 !== m;) {
			d = [], E = h[m], A = E.vertexTriangles.length;
			for (let t = 0; t < A; ++t) if (p = E.vertexTriangles[t], !T[p]) {
				T[p] = !0, u = p + p + p;
				for (let t = 0; t < 3; ++t) x = e[u], d.push(x), g.push(x), _[O] = x, ++O, w = h[x], --w.numLiveTriangles, y - w.timeStamp > r && (w.timeStamp = y, ++y), ++u;
			}
			m = o(0, r, d, h, y, g, s);
		}
		return _;
	}
}, Fi = {};
function Bi(t, e, n, r, i) {
	t[e++] = n, t[e++] = r, t[e++] = r, t[e++] = i, t[e++] = i, t[e] = n;
}
function Gi(t) {
	const e = {};
	for (const n in t) if (t.hasOwnProperty(n) && N(t[n]) && N(t[n].values)) {
		const r = t[n];
		e[n] = new Dr({
			componentDatatype: r.componentDatatype,
			componentsPerAttribute: r.componentsPerAttribute,
			normalize: r.normalize,
			values: []
		});
	}
	return e;
}
function ki(t, e, n) {
	for (const r in e) if (e.hasOwnProperty(r) && N(e[r]) && N(e[r].values)) {
		const i = e[r];
		for (let e = 0; e < i.componentsPerAttribute; ++e) t[r].values.push(i.values[n * i.componentsPerAttribute + e]);
	}
}
Fi.toWireframe = function(t) {
	if (!N(t)) throw new v("geometry is required.");
	const e = t.indices;
	if (N(e)) {
		switch (t.primitiveType) {
			case Ar.TRIANGLES:
				t.indices = function(t) {
					const e = t.length, n = e / 3 * 6, r = Xr.createTypedArray(e, n);
					let i = 0;
					for (let o = 0; o < e; o += 3, i += 6) Bi(r, i, t[o], t[o + 1], t[o + 2]);
					return r;
				}(e);
				break;
			case Ar.TRIANGLE_STRIP:
				t.indices = function(t) {
					const e = t.length;
					if (e >= 3) {
						const n = 6 * (e - 2), r = Xr.createTypedArray(e, n);
						Bi(r, 0, t[0], t[1], t[2]);
						let i = 6;
						for (let o = 3; o < e; ++o, i += 6) Bi(r, i, t[o - 1], t[o], t[o - 2]);
						return r;
					}
					return /* @__PURE__ */ new Uint16Array();
				}(e);
				break;
			case Ar.TRIANGLE_FAN:
				t.indices = function(t) {
					if (t.length > 0) {
						const e = t.length - 1, n = 6 * (e - 1), r = Xr.createTypedArray(e, n), i = t[0];
						let o = 0;
						for (let a = 1; a < e; ++a, o += 6) Bi(r, o, i, t[a], t[a + 1]);
						return r;
					}
					return /* @__PURE__ */ new Uint16Array();
				}(e);
				break;
			default: throw new v("geometry.primitiveType must be TRIANGLES, TRIANGLE_STRIP, or TRIANGLE_FAN.");
		}
		t.primitiveType = Ar.LINES;
	}
	return t;
}, Fi.createLineSegmentsForVectors = function(t, e, n) {
	if (e = e ?? "normal", !N(t)) throw new v("geometry is required.");
	if (!N(t.attributes.position)) throw new v("geometry.attributes.position is required.");
	if (!N(t.attributes[e])) throw new v(`geometry.attributes must have an attribute with the same name as the attributeName parameter, ${e}.`);
	n = n ?? 1e4;
	const r = t.attributes.position.values, i = t.attributes[e].values, o = r.length, a = new Float64Array(2 * o);
	let s, u = 0;
	for (let l = 0; l < o; l += 3) a[u++] = r[l], a[u++] = r[l + 1], a[u++] = r[l + 2], a[u++] = r[l] + i[l] * n, a[u++] = r[l + 1] + i[l + 1] * n, a[u++] = r[l + 2] + i[l + 2] * n;
	const c = t.boundingSphere;
	return N(c) && (s = new Fn(c.center, c.radius + n)), new Rr({
		attributes: { position: new Dr({
			componentDatatype: K.DOUBLE,
			componentsPerAttribute: 3,
			values: a
		}) },
		primitiveType: Ar.LINES,
		boundingSphere: s
	});
}, Fi.createAttributeLocations = function(t) {
	if (!N(t)) throw new v("geometry is required.");
	const e = [
		"position",
		"positionHigh",
		"positionLow",
		"position3DHigh",
		"position3DLow",
		"position2DHigh",
		"position2DLow",
		"pickColor",
		"normal",
		"st",
		"tangent",
		"bitangent",
		"extrudeDirection",
		"compressedAttributes"
	], n = t.attributes, r = {};
	let i, o = 0;
	const a = e.length;
	for (i = 0; i < a; ++i) {
		const t = e[i];
		N(n[t]) && (r[t] = o++);
	}
	for (const s in n) n.hasOwnProperty(s) && !N(r[s]) && (r[s] = o++);
	return r;
}, Fi.reorderForPreVertexCache = function(t) {
	if (!N(t)) throw new v("geometry is required.");
	const e = Rr.computeNumberOfVertices(t), n = t.indices;
	if (N(n)) {
		const r = new Int32Array(e);
		for (let t = 0; t < e; t++) r[t] = -1;
		const i = n, o = i.length, a = Xr.createTypedArray(e, o);
		let s, u = 0, c = 0, l = 0;
		for (; u < o;) s = r[i[u]], -1 !== s ? a[c] = s : (s = i[u], r[s] = l, a[c] = l, ++l), ++u, ++c;
		t.indices = a;
		const h = t.attributes;
		for (const t in h) if (h.hasOwnProperty(t) && N(h[t]) && N(h[t].values)) {
			const n = h[t], i = n.values;
			let o = 0;
			const a = n.componentsPerAttribute, s = K.createTypedArray(n.componentDatatype, l * a);
			for (; o < e;) {
				const t = r[o];
				if (-1 !== t) for (let e = 0; e < a; e++) s[a * t + e] = i[a * o + e];
				++o;
			}
			n.values = s;
		}
	}
	return t;
}, Fi.reorderForPostVertexCache = function(t, e) {
	if (!N(t)) throw new v("geometry is required.");
	const n = t.indices;
	if (t.primitiveType === Ar.TRIANGLES && N(n)) {
		const r = n.length;
		let i = 0;
		for (let t = 0; t < r; t++) n[t] > i && (i = n[t]);
		t.indices = ji.tipsify({
			indices: n,
			maximumIndex: i,
			cacheSize: e
		});
	}
	return t;
}, Fi.fitToUnsignedShortIndices = function(t) {
	if (!N(t)) throw new v("geometry is required.");
	if (N(t.indices) && t.primitiveType !== Ar.TRIANGLES && t.primitiveType !== Ar.LINES && t.primitiveType !== Ar.POINTS) throw new v("geometry.primitiveType must equal to PrimitiveType.TRIANGLES, PrimitiveType.LINES, or PrimitiveType.POINTS.");
	const e = [], n = Rr.computeNumberOfVertices(t);
	if (N(t.indices) && n >= q.SIXTY_FOUR_KILOBYTES) {
		let n = [], r = [], i = 0, o = Gi(t.attributes);
		const a = t.indices, s = a.length;
		let u;
		t.primitiveType === Ar.TRIANGLES ? u = 3 : t.primitiveType === Ar.LINES ? u = 2 : t.primitiveType === Ar.POINTS && (u = 1);
		for (let c = 0; c < s; c += u) {
			for (let e = 0; e < u; ++e) {
				const s = a[c + e];
				let u = n[s];
				N(u) || (u = i++, n[s] = u, ki(o, t.attributes, s)), r.push(u);
			}
			i + u >= q.SIXTY_FOUR_KILOBYTES && (e.push(new Rr({
				attributes: o,
				indices: r,
				primitiveType: t.primitiveType,
				boundingSphere: t.boundingSphere,
				boundingSphereCV: t.boundingSphereCV
			})), n = [], r = [], i = 0, o = Gi(t.attributes));
		}
		0 !== r.length && e.push(new Rr({
			attributes: o,
			indices: r,
			primitiveType: t.primitiveType,
			boundingSphere: t.boundingSphere,
			boundingSphereCV: t.boundingSphereCV
		}));
	} else e.push(t);
	return e;
};
const Wi = new k(), Hi = new se();
Fi.projectTo2D = function(t, e, n, r, i) {
	if (!N(t)) throw new v("geometry is required.");
	if (!N(e)) throw new v("attributeName is required.");
	if (!N(n)) throw new v("attributeName3D is required.");
	if (!N(r)) throw new v("attributeName2D is required.");
	if (!N(t.attributes[e])) throw new v(`geometry must have attribute matching the attributeName argument: ${e}.`);
	if (t.attributes[e].componentDatatype !== K.DOUBLE) throw new v("The attribute componentDatatype must be ComponentDatatype.DOUBLE.");
	const o = t.attributes[e], a = (i = N(i) ? i : new be()).ellipsoid, s = o.values, u = new Float64Array(s.length);
	let c = 0;
	for (let l = 0; l < s.length; l += 3) {
		const t = k.fromArray(s, l, Wi), e = a.cartesianToCartographic(t, Hi);
		if (!N(e)) throw new v(`Could not project point (${t.x}, ${t.y}, ${t.z}) to 2D.`);
		const n = i.project(e, Wi);
		u[c++] = n.x, u[c++] = n.y, u[c++] = n.z;
	}
	return t.attributes[n] = o, t.attributes[r] = new Dr({
		componentDatatype: K.DOUBLE,
		componentsPerAttribute: 3,
		values: u
	}), delete t.attributes[e], t;
};
const Vi = {
	high: 0,
	low: 0
};
Fi.encodeAttribute = function(t, e, n, r) {
	if (!N(t)) throw new v("geometry is required.");
	if (!N(e)) throw new v("attributeName is required.");
	if (!N(n)) throw new v("attributeHighName is required.");
	if (!N(r)) throw new v("attributeLowName is required.");
	if (!N(t.attributes[e])) throw new v(`geometry must have attribute matching the attributeName argument: ${e}.`);
	if (t.attributes[e].componentDatatype !== K.DOUBLE) throw new v("The attribute componentDatatype must be ComponentDatatype.DOUBLE.");
	const i = t.attributes[e], o = i.values, a = o.length, s = new Float32Array(a), u = new Float32Array(a);
	for (let l = 0; l < a; ++l) Wr.encode(o[l], Vi), s[l] = Vi.high, u[l] = Vi.low;
	const c = i.componentsPerAttribute;
	return t.attributes[n] = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: c,
		values: s
	}), t.attributes[r] = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: c,
		values: u
	}), delete t.attributes[e], t;
};
let Xi = new k();
function Yi(t, e) {
	if (N(e)) {
		const n = e.values, r = n.length;
		for (let e = 0; e < r; e += 3) k.unpack(n, e, Xi), Pt.multiplyByPoint(t, Xi, Xi), k.pack(Xi, n, e);
	}
}
function $i(t, e) {
	if (N(e)) {
		const n = e.values, r = n.length;
		for (let e = 0; e < r; e += 3) k.unpack(n, e, Xi), dt.multiplyByVector(t, Xi, Xi), Xi = k.normalize(Xi, Xi), k.pack(Xi, n, e);
	}
}
const Zi = new Pt(), Qi = new dt();
Fi.transformToWorldCoordinates = function(t) {
	if (!N(t)) throw new v("instance is required.");
	const e = t.modelMatrix;
	if (Pt.equals(e, Pt.IDENTITY)) return t;
	const n = t.geometry.attributes;
	Yi(e, n.position), Yi(e, n.prevPosition), Yi(e, n.nextPosition), (N(n.normal) || N(n.tangent) || N(n.bitangent)) && (Pt.inverse(e, Zi), Pt.transpose(Zi, Zi), Pt.getMatrix3(Zi, Qi), $i(Qi, n.normal), $i(Qi, n.tangent), $i(Qi, n.bitangent));
	const r = t.geometry.boundingSphere;
	return N(r) && (t.geometry.boundingSphere = Fn.transform(r, e, r)), t.modelMatrix = Pt.clone(Pt.IDENTITY), t;
};
const Ki = new k();
function Ji(t, e) {
	const n = t.length;
	let r, i, o, a;
	const s = t[0].modelMatrix, u = N(t[0][e].indices), c = t[0][e].primitiveType;
	for (i = 1; i < n; ++i) {
		if (!Pt.equals(t[i].modelMatrix, s)) throw new v("All instances must have the same modelMatrix.");
		if (N(t[i][e].indices) !== u) throw new v("All instance geometries must have an indices or not have one.");
		if (t[i][e].primitiveType !== c) throw new v("All instance geometries must have the same primitiveType.");
	}
	const l = function(t, e) {
		const n = t.length, r = {}, i = t[0][e].attributes;
		let o;
		for (o in i) if (i.hasOwnProperty(o) && N(i[o]) && N(i[o].values)) {
			const a = i[o];
			let s = a.values.length, u = !0;
			for (let r = 1; r < n; ++r) {
				const n = t[r][e].attributes[o];
				if (!N(n) || a.componentDatatype !== n.componentDatatype || a.componentsPerAttribute !== n.componentsPerAttribute || a.normalize !== n.normalize) {
					u = !1;
					break;
				}
				s += n.values.length;
			}
			u && (r[o] = new Dr({
				componentDatatype: a.componentDatatype,
				componentsPerAttribute: a.componentsPerAttribute,
				normalize: a.normalize,
				values: K.createTypedArray(a.componentDatatype, s)
			}));
		}
		return r;
	}(t, e);
	let h, f, p, d;
	for (r in l) if (l.hasOwnProperty(r)) for (h = l[r].values, a = 0, i = 0; i < n; ++i) for (f = t[i][e].attributes[r].values, p = f.length, o = 0; o < p; ++o) h[a++] = f[o];
	if (u) {
		let r = 0;
		for (i = 0; i < n; ++i) r += t[i][e].indices.length;
		const o = Rr.computeNumberOfVertices(new Rr({
			attributes: l,
			primitiveType: Ar.POINTS
		})), s = Xr.createTypedArray(o, r);
		let u = 0, c = 0;
		for (i = 0; i < n; ++i) {
			const n = t[i][e].indices, r = n.length;
			for (a = 0; a < r; ++a) s[u++] = c + n[a];
			c += Rr.computeNumberOfVertices(t[i][e]);
		}
		d = s;
	}
	let m, y = new k(), g = 0;
	for (i = 0; i < n; ++i) {
		if (m = t[i][e].boundingSphere, !N(m)) {
			y = void 0;
			break;
		}
		k.add(m.center, y, y);
	}
	if (N(y)) for (k.divideByScalar(y, n, y), i = 0; i < n; ++i) {
		m = t[i][e].boundingSphere;
		const n = k.magnitude(k.subtract(m.center, y, Ki)) + m.radius;
		n > g && (g = n);
	}
	return new Rr({
		attributes: l,
		indices: d,
		primitiveType: c,
		boundingSphere: N(y) ? new Fn(y, g) : void 0
	});
}
Fi.combineInstances = function(t) {
	if (!N(t) || t.length < 1) throw new v("instances is required and must have length greater than zero.");
	const e = [], n = [], r = t.length;
	for (let o = 0; o < r; ++o) {
		const r = t[o];
		N(r.geometry) ? e.push(r) : N(r.westHemisphereGeometry) && N(r.eastHemisphereGeometry) && n.push(r);
	}
	const i = [];
	return e.length > 0 && i.push(Ji(e, "geometry")), n.length > 0 && (i.push(Ji(n, "westHemisphereGeometry")), i.push(Ji(n, "eastHemisphereGeometry"))), i;
};
const to = new k(), eo = new k(), no = new k(), ro = new k();
Fi.computeNormal = function(t) {
	if (!N(t)) throw new v("geometry is required.");
	if (!N(t.attributes.position) || !N(t.attributes.position.values)) throw new v("geometry.attributes.position.values is required.");
	if (!N(t.indices)) throw new v("geometry.indices is required.");
	if (t.indices.length < 2 || t.indices.length % 3 != 0) throw new v("geometry.indices length must be greater than 0 and be a multiple of 3.");
	if (t.primitiveType !== Ar.TRIANGLES) throw new v("geometry.primitiveType must be PrimitiveType.TRIANGLES.");
	const e = t.indices, n = t.attributes, r = n.position.values, i = n.position.values.length / 3, o = e.length, a = new Array(i), s = new Array(o / 3), u = new Array(o);
	let c = 0;
	for (; c < i; c++) a[c] = {
		indexOffset: 0,
		count: 0,
		currentCount: 0
	};
	let l = 0;
	for (c = 0; c < o; c += 3) {
		const t = e[c], n = e[c + 1], i = e[c + 2], o = 3 * t, u = 3 * n, h = 3 * i;
		eo.x = r[o], eo.y = r[o + 1], eo.z = r[o + 2], no.x = r[u], no.y = r[u + 1], no.z = r[u + 2], ro.x = r[h], ro.y = r[h + 1], ro.z = r[h + 2], a[t].count++, a[n].count++, a[i].count++, k.subtract(no, eo, no), k.subtract(ro, eo, ro), s[l] = k.cross(no, ro, new k()), l++;
	}
	let h, f = 0;
	for (c = 0; c < i; c++) a[c].indexOffset += f, f += a[c].count;
	for (l = 0, c = 0; c < o; c += 3) {
		h = a[e[c]];
		let t = h.indexOffset + h.currentCount;
		u[t] = l, h.currentCount++, h = a[e[c + 1]], t = h.indexOffset + h.currentCount, u[t] = l, h.currentCount++, h = a[e[c + 2]], t = h.indexOffset + h.currentCount, u[t] = l, h.currentCount++, l++;
	}
	const p = new Float32Array(3 * i);
	for (c = 0; c < i; c++) {
		const t = 3 * c;
		if (h = a[c], k.clone(k.ZERO, to), h.count > 0) {
			for (l = 0; l < h.count; l++) k.add(to, s[u[h.indexOffset + l]], to);
			k.equalsEpsilon(k.ZERO, to, q.EPSILON10) && k.clone(s[u[h.indexOffset]], to);
		}
		k.equalsEpsilon(k.ZERO, to, q.EPSILON10) && (to.z = 1), k.normalize(to, to), p[t] = to.x, p[t + 1] = to.y, p[t + 2] = to.z;
	}
	return t.attributes.normal = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 3,
		values: p
	}), t;
};
const io = new k(), oo = new k(), ao = new k();
Fi.computeTangentAndBitangent = function(t) {
	if (!N(t)) throw new v("geometry is required.");
	const e = t.attributes, n = t.indices;
	if (!N(e.position) || !N(e.position.values)) throw new v("geometry.attributes.position.values is required.");
	if (!N(e.normal) || !N(e.normal.values)) throw new v("geometry.attributes.normal.values is required.");
	if (!N(e.st) || !N(e.st.values)) throw new v("geometry.attributes.st.values is required.");
	if (!N(n)) throw new v("geometry.indices is required.");
	if (n.length < 2 || n.length % 3 != 0) throw new v("geometry.indices length must be greater than 0 and be a multiple of 3.");
	if (t.primitiveType !== Ar.TRIANGLES) throw new v("geometry.primitiveType must be PrimitiveType.TRIANGLES.");
	const r = t.attributes.position.values, i = t.attributes.normal.values, o = t.attributes.st.values, a = t.attributes.position.values.length / 3, s = n.length, u = new Array(3 * a);
	let c, l, h, f = 0;
	for (; f < u.length; f++) u[f] = 0;
	for (f = 0; f < s; f += 3) {
		const t = n[f], e = n[f + 1], i = n[f + 2];
		c = 3 * t, l = 3 * e, h = 3 * i;
		const a = 2 * t, s = 2 * e, p = 2 * i, d = r[c], m = r[c + 1], y = r[c + 2], g = o[a], w = o[a + 1], E = o[s + 1] - w, O = o[p + 1] - w, _ = 1 / ((o[s] - g) * O - (o[p] - g) * E), b = (O * (r[l] - d) - E * (r[h] - d)) * _, T = (O * (r[l + 1] - m) - E * (r[h + 1] - m)) * _, x = (O * (r[l + 2] - y) - E * (r[h + 2] - y)) * _;
		u[c] += b, u[c + 1] += T, u[c + 2] += x, u[l] += b, u[l + 1] += T, u[l + 2] += x, u[h] += b, u[h + 1] += T, u[h + 2] += x;
	}
	const p = new Float32Array(3 * a), d = new Float32Array(3 * a);
	for (f = 0; f < a; f++) {
		c = 3 * f, l = c + 1, h = c + 2;
		const t = k.fromArray(i, c, io), e = k.fromArray(u, c, ao), n = k.dot(t, e);
		k.multiplyByScalar(t, n, oo), k.normalize(k.subtract(e, oo, e), e), p[c] = e.x, p[l] = e.y, p[h] = e.z, k.normalize(k.cross(t, e, e), e), d[c] = e.x, d[l] = e.y, d[h] = e.z;
	}
	return t.attributes.tangent = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 3,
		values: p
	}), t.attributes.bitangent = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 3,
		values: d
	}), t;
};
const so = new D(), uo = new k(), co = new k(), lo = new k();
let ho = new D();
function fo(t, e) {
	Math.abs(t.y) < q.EPSILON6 && (t.y = e ? -q.EPSILON6 : q.EPSILON6);
}
Fi.compressVertices = function(t) {
	if (!N(t)) throw new v("geometry is required.");
	const e = t.attributes.extrudeDirection;
	let n, r;
	if (N(e)) {
		const i = e.values;
		r = i.length / 3;
		const o = new Float32Array(2 * r);
		let a = 0;
		for (n = 0; n < r; ++n) k.fromArray(i, 3 * n, uo), k.equals(uo, k.ZERO) ? a += 2 : (ho = $t.octEncodeInRange(uo, 65535, ho), o[a++] = ho.x, o[a++] = ho.y);
		return t.attributes.compressedAttributes = new Dr({
			componentDatatype: K.FLOAT,
			componentsPerAttribute: 2,
			values: o
		}), delete t.attributes.extrudeDirection, t;
	}
	const i = t.attributes.normal, o = t.attributes.st, a = N(i), s = N(o);
	if (!a && !s) return t;
	const u = t.attributes.tangent, c = t.attributes.bitangent, l = N(u), h = N(c);
	let f, p, d, m;
	a && (f = i.values), s && (p = o.values), l && (d = u.values), h && (m = c.values), r = (a ? f.length : p.length) / (a ? 3 : 2);
	let y = r, g = s && a ? 2 : 1;
	g += l || h ? 1 : 0, y *= g;
	const w = new Float32Array(y);
	let E = 0;
	for (n = 0; n < r; ++n) {
		s && (D.fromArray(p, 2 * n, so), w[E++] = $t.compressTextureCoordinates(so));
		const t = 3 * n;
		a && N(d) && N(m) ? (k.fromArray(f, t, uo), k.fromArray(d, t, co), k.fromArray(m, t, lo), $t.octPack(uo, co, lo, so), w[E++] = so.x, w[E++] = so.y) : (a && (k.fromArray(f, t, uo), w[E++] = $t.octEncodeFloat(uo)), l && (k.fromArray(d, t, uo), w[E++] = $t.octEncodeFloat(uo)), h && (k.fromArray(m, t, uo), w[E++] = $t.octEncodeFloat(uo)));
	}
	return t.attributes.compressedAttributes = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: g,
		values: w
	}), a && delete t.attributes.normal, s && delete t.attributes.st, h && delete t.attributes.bitangent, l && delete t.attributes.tangent, t;
};
const po = new k();
function mo(t, e, n, r) {
	k.add(t, k.multiplyByScalar(k.subtract(e, t, po), t.y / (t.y - e.y), po), n), k.clone(n, r), fo(n, !0), fo(r, !1);
}
const yo = new k(), go = new k(), wo = new k(), Eo = new k(), Oo = {
	positions: new Array(7),
	indices: new Array(9)
};
function _o(t, e, n) {
	if (t.x >= 0 || e.x >= 0 || n.x >= 0) return;
	(function(t, e, n) {
		if (0 !== t.y && 0 !== e.y && 0 !== n.y) return fo(t, t.y < 0), fo(e, e.y < 0), void fo(n, n.y < 0);
		const r = Math.abs(t.y), i = Math.abs(e.y), o = Math.abs(n.y);
		let a;
		a = r > i ? r > o ? q.sign(t.y) : q.sign(n.y) : i > o ? q.sign(e.y) : q.sign(n.y);
		const s = a < 0;
		fo(t, s), fo(e, s), fo(n, s);
	})(t, e, n);
	const r = t.y < 0, i = e.y < 0, o = n.y < 0;
	let a = 0;
	a += r ? 1 : 0, a += i ? 1 : 0, a += o ? 1 : 0;
	const s = Oo.indices;
	1 === a ? (s[1] = 3, s[2] = 4, s[5] = 6, s[7] = 6, s[8] = 5, r ? (mo(t, e, yo, wo), mo(t, n, go, Eo), s[0] = 0, s[3] = 1, s[4] = 2, s[6] = 1) : i ? (mo(e, n, yo, wo), mo(e, t, go, Eo), s[0] = 1, s[3] = 2, s[4] = 0, s[6] = 2) : o && (mo(n, t, yo, wo), mo(n, e, go, Eo), s[0] = 2, s[3] = 0, s[4] = 1, s[6] = 0)) : 2 === a && (s[2] = 4, s[4] = 4, s[5] = 3, s[7] = 5, s[8] = 6, r ? i ? o || (mo(n, t, yo, wo), mo(n, e, go, Eo), s[0] = 0, s[1] = 1, s[3] = 0, s[6] = 2) : (mo(e, n, yo, wo), mo(e, t, go, Eo), s[0] = 2, s[1] = 0, s[3] = 2, s[6] = 1) : (mo(t, e, yo, wo), mo(t, n, go, Eo), s[0] = 1, s[1] = 2, s[3] = 1, s[6] = 0));
	const u = Oo.positions;
	return u[0] = t, u[1] = e, u[2] = n, u.length = 3, 1 !== a && 2 !== a || (u[3] = yo, u[4] = go, u[5] = wo, u[6] = Eo, u.length = 7), Oo;
}
function bo(t, e) {
	const n = t.attributes;
	if (0 === n.position.values.length) return;
	for (const i in n) if (n.hasOwnProperty(i) && N(n[i]) && N(n[i].values)) {
		const t = n[i];
		t.values = K.createTypedArray(t.componentDatatype, t.values);
	}
	const r = Rr.computeNumberOfVertices(t);
	return t.indices = Xr.createTypedArray(r, t.indices), e && (t.boundingSphere = Fn.fromVertices(n.position.values)), t;
}
function To(t) {
	const e = t.attributes, n = {};
	for (const r in e) if (e.hasOwnProperty(r) && N(e[r]) && N(e[r].values)) {
		const t = e[r];
		n[r] = new Dr({
			componentDatatype: t.componentDatatype,
			componentsPerAttribute: t.componentsPerAttribute,
			normalize: t.normalize,
			values: []
		});
	}
	return new Rr({
		attributes: n,
		indices: [],
		primitiveType: t.primitiveType
	});
}
function xo(t, e, n) {
	const r = N(t.geometry.boundingSphere);
	e = bo(e, r), N(n = bo(n, r)) && !N(e) ? t.geometry = n : !N(n) && N(e) ? t.geometry = e : (t.westHemisphereGeometry = e, t.eastHemisphereGeometry = n, t.geometry = void 0);
}
function Ao(t, e) {
	const n = new t(), r = new t(), i = new t();
	return function(o, a, s, u, c, l, h, f) {
		const p = t.fromArray(c, o * e, n), d = t.fromArray(c, a * e, r), m = t.fromArray(c, s * e, i);
		t.multiplyByScalar(p, u.x, p), t.multiplyByScalar(d, u.y, d), t.multiplyByScalar(m, u.z, m);
		const y = t.add(p, d, p);
		t.add(y, m, y), f && t.normalize(y, y), t.pack(y, l, h * e);
	};
}
const Ro = Ao(J, 4), So = Ao(k, 3), Io = Ao(D, 2), No = new k(), vo = new k(), Mo = new k(), Po = new k();
function Co(t, e, n, r, i, o, a, s, u, c, l, h, f, p, d, m) {
	if (!(N(o) || N(a) || N(s) || N(u) || N(c) || 0 !== p)) return;
	const y = function(t, e, n, r, i) {
		let o, a, s, u, c, l, h, f;
		if (M.defined("point", t), M.defined("p0", e), M.defined("p1", n), M.defined("p2", r), N(i) || (i = new k()), N(e.z)) {
			if (k.equalsEpsilon(t, e, q.EPSILON14)) return k.clone(k.UNIT_X, i);
			if (k.equalsEpsilon(t, n, q.EPSILON14)) return k.clone(k.UNIT_Y, i);
			if (k.equalsEpsilon(t, r, q.EPSILON14)) return k.clone(k.UNIT_Z, i);
			o = k.subtract(n, e, Br), a = k.subtract(r, e, Gr), s = k.subtract(t, e, kr), u = k.dot(o, o), c = k.dot(o, a), l = k.dot(o, s), h = k.dot(a, a), f = k.dot(a, s);
		} else {
			if (D.equalsEpsilon(t, e, q.EPSILON14)) return k.clone(k.UNIT_X, i);
			if (D.equalsEpsilon(t, n, q.EPSILON14)) return k.clone(k.UNIT_Y, i);
			if (D.equalsEpsilon(t, r, q.EPSILON14)) return k.clone(k.UNIT_Z, i);
			o = D.subtract(n, e, Br), a = D.subtract(r, e, Gr), s = D.subtract(t, e, kr), u = D.dot(o, o), c = D.dot(o, a), l = D.dot(o, s), h = D.dot(a, a), f = D.dot(a, s);
		}
		i.y = h * l - c * f, i.z = u * f - c * l;
		const p = u * h - c * c;
		if (0 !== p) return i.y /= p, i.z /= p, i.x = 1 - i.y - i.z, i;
	}(r, k.fromArray(i, 3 * t, No), k.fromArray(i, 3 * e, vo), k.fromArray(i, 3 * n, Mo), Po);
	if (N(y)) {
		if (N(o) && So(t, e, n, y, o, h.normal.values, m, !0), N(c)) {
			const r = k.fromArray(c, 3 * t, No), i = k.fromArray(c, 3 * e, vo), o = k.fromArray(c, 3 * n, Mo);
			let a;
			k.multiplyByScalar(r, y.x, r), k.multiplyByScalar(i, y.y, i), k.multiplyByScalar(o, y.z, o), k.equals(r, k.ZERO) && k.equals(i, k.ZERO) && k.equals(o, k.ZERO) ? (a = No, a.x = 0, a.y = 0, a.z = 0) : (a = k.add(r, i, r), k.add(a, o, a), k.normalize(a, a)), k.pack(a, h.extrudeDirection.values, 3 * m);
		}
		if (N(l) && function(t, e, n, r, i, o, a) {
			const s = i[t] * r.x, u = i[e] * r.y, c = i[n] * r.z;
			o[a] = s + u + c > q.EPSILON6 ? 1 : 0;
		}(t, e, n, y, l, h.applyOffset.values, m), N(a) && So(t, e, n, y, a, h.tangent.values, m, !0), N(s) && So(t, e, n, y, s, h.bitangent.values, m, !0), N(u) && Io(t, e, n, y, u, h.st.values, m), p > 0) for (let r = 0; r < p; r++) {
			const i = f[r];
			qo(t, e, n, y, m, d[i], h[i]);
		}
	}
}
function qo(t, e, n, r, i, o, a) {
	const s = o.componentsPerAttribute, u = o.values, c = a.values;
	switch (s) {
		case 4:
			Ro(t, e, n, r, u, c, i, !1);
			break;
		case 3:
			So(t, e, n, r, u, c, i, !1);
			break;
		case 2:
			Io(t, e, n, r, u, c, i, !1);
			break;
		default: c[i] = u[t] * r.x + u[e] * r.y + u[n] * r.z;
	}
}
function Lo(t, e, n, r, i, o) {
	const a = t.position.values.length / 3;
	if (-1 !== i) {
		const s = r[i], u = n[s];
		return -1 === u ? (n[s] = a, t.position.values.push(o.x, o.y, o.z), e.push(a), a) : (e.push(u), u);
	}
	return t.position.values.push(o.x, o.y, o.z), e.push(a), a;
}
const Uo = {
	position: !0,
	normal: !0,
	bitangent: !0,
	tangent: !0,
	st: !0,
	extrudeDirection: !0,
	applyOffset: !0
};
function Do(t) {
	const e = t.geometry, n = e.attributes, r = n.position.values, i = N(n.normal) ? n.normal.values : void 0, o = N(n.bitangent) ? n.bitangent.values : void 0, a = N(n.tangent) ? n.tangent.values : void 0, s = N(n.st) ? n.st.values : void 0, u = N(n.extrudeDirection) ? n.extrudeDirection.values : void 0, c = N(n.applyOffset) ? n.applyOffset.values : void 0, l = e.indices, h = [];
	for (const T in n) n.hasOwnProperty(T) && !Uo[T] && N(n[T]) && h.push(T);
	const f = h.length, p = To(e), d = To(e);
	let m, y, g, w, E;
	const O = [];
	O.length = r.length / 3;
	const _ = [];
	for (_.length = r.length / 3, E = 0; E < O.length; ++E) O[E] = -1, _[E] = -1;
	const b = l.length;
	for (E = 0; E < b; E += 3) {
		const t = l[E], e = l[E + 1], b = l[E + 2];
		let T = k.fromArray(r, 3 * t), x = k.fromArray(r, 3 * e), A = k.fromArray(r, 3 * b);
		const R = _o(T, x, A);
		if (N(R) && R.positions.length > 3) {
			const T = R.positions, x = R.indices, A = x.length;
			for (let R = 0; R < A; ++R) {
				const A = x[R], S = T[A];
				S.y < 0 ? (m = d.attributes, y = d.indices, g = O) : (m = p.attributes, y = p.indices, g = _), w = Lo(m, y, g, l, A < 3 ? E + A : -1, S), Co(t, e, b, S, r, i, a, o, s, u, c, m, h, f, n, w);
			}
		} else N(R) && (T = R.positions[0], x = R.positions[1], A = R.positions[2]), T.y < 0 ? (m = d.attributes, y = d.indices, g = O) : (m = p.attributes, y = p.indices, g = _), w = Lo(m, y, g, l, E, T), Co(t, e, b, T, r, i, a, o, s, u, c, m, h, f, n, w), w = Lo(m, y, g, l, E + 1, x), Co(t, e, b, x, r, i, a, o, s, u, c, m, h, f, n, w), w = Lo(m, y, g, l, E + 2, A), Co(t, e, b, A, r, i, a, o, s, u, c, m, h, f, n, w);
	}
	xo(t, d, p);
}
const zo = zi.fromPointNormal(k.ZERO, k.UNIT_Y), jo = new k(), Fo = new k();
function Bo(t, e, n, r, i, o, a) {
	if (!N(a)) return;
	const s = k.fromArray(r, 3 * t, No);
	k.equalsEpsilon(s, n, q.EPSILON10) ? o.applyOffset.values[i] = a[t] : o.applyOffset.values[i] = a[e];
}
function Go(t) {
	const e = t.geometry, n = e.attributes, r = n.position.values, i = N(n.applyOffset) ? n.applyOffset.values : void 0, o = e.indices, a = To(e), s = To(e);
	let u;
	const c = o.length, l = [];
	l.length = r.length / 3;
	const h = [];
	for (h.length = r.length / 3, u = 0; u < l.length; ++u) l[u] = -1, h[u] = -1;
	for (u = 0; u < c; u += 2) {
		const t = o[u], e = o[u + 1], n = k.fromArray(r, 3 * t, No), c = k.fromArray(r, 3 * e, vo);
		let f;
		Math.abs(n.y) < q.EPSILON6 && (n.y < 0 ? n.y = -q.EPSILON6 : n.y = q.EPSILON6), Math.abs(c.y) < q.EPSILON6 && (c.y < 0 ? c.y = -q.EPSILON6 : c.y = q.EPSILON6);
		let p = a.attributes, d = a.indices, m = h, y = s.attributes, g = s.indices, w = l;
		const E = ti.lineSegmentPlane(n, c, zo, Mo);
		if (N(E)) {
			const O = k.multiplyByScalar(k.UNIT_Y, 5 * q.EPSILON9, jo);
			n.y < 0 && (k.negate(O, O), p = s.attributes, d = s.indices, m = l, y = a.attributes, g = a.indices, w = h);
			const _ = k.add(E, O, Fo);
			f = Lo(p, d, m, o, u, n), Bo(t, e, n, r, f, p, i), f = Lo(p, d, m, o, -1, _), Bo(t, e, _, r, f, p, i), k.negate(O, O), k.add(E, O, _), f = Lo(y, g, w, o, -1, _), Bo(t, e, _, r, f, y, i), f = Lo(y, g, w, o, u + 1, c), Bo(t, e, c, r, f, y, i);
		} else {
			let p, d, m;
			n.y < 0 ? (p = s.attributes, d = s.indices, m = l) : (p = a.attributes, d = a.indices, m = h), f = Lo(p, d, m, o, u, n), Bo(t, e, n, r, f, p, i), f = Lo(p, d, m, o, u + 1, c), Bo(t, e, c, r, f, p, i);
		}
	}
	xo(t, s, a);
}
const ko = new D(), Wo = new D(), Ho = new k(), Vo = new k(), Xo = new k(), Yo = new k(), $o = new k(), Zo = new k(), Qo = new J();
function Ko(t) {
	const e = t.attributes, n = e.position.values, r = e.prevPosition.values, i = e.nextPosition.values, o = n.length;
	for (let a = 0; a < o; a += 3) {
		const t = k.unpack(n, a, Ho);
		if (t.x > 0) continue;
		const e = k.unpack(r, a, Vo);
		(t.y < 0 && e.y > 0 || t.y > 0 && e.y < 0) && (a - 3 > 0 ? (r[a] = n[a - 3], r[a + 1] = n[a - 2], r[a + 2] = n[a - 1]) : k.pack(t, r, a));
		const s = k.unpack(i, a, Xo);
		(t.y < 0 && s.y > 0 || t.y > 0 && s.y < 0) && (a + 3 < o ? (i[a] = n[a + 3], i[a + 1] = n[a + 4], i[a + 2] = n[a + 5]) : k.pack(t, i, a));
	}
}
const Jo = 5 * q.EPSILON9, ta = q.EPSILON6;
function ea() {
	this._listeners = /* @__PURE__ */ new Map(), this._toRemove = /* @__PURE__ */ new Map(), this._toAdd = /* @__PURE__ */ new Map(), this._invokingListeners = !1, this._listenerCount = 0;
}
function na(t, e, n, r) {
	e.has(n) || e.set(n, /* @__PURE__ */ new Set());
	const i = e.get(n);
	return !i.has(r) && (i.add(r), !0);
}
function ra(t, e, n, r) {
	const i = e.get(n);
	if (!i || !i.has(r)) return !1;
	if (t._invokingListeners) {
		if (!na(0, t._toRemove, n, r)) return !1;
	} else i.delete(r), 0 === i.size && e.delete(n);
	return !0;
}
function ia(t, e, n) {
	M.defined("array", t), M.defined("itemToFind", e), M.defined("comparator", n);
	let r, i, o = 0, a = t.length - 1;
	for (; o <= a;) if (r = ~~((o + a) / 2), i = n(t[r], e), i < 0) o = r + 1;
	else {
		if (!(i > 0)) return r;
		a = r - 1;
	}
	return ~(a + 1);
}
function oa(t) {
	if (null === t || isNaN(t)) throw new v("year is required and must be a number.");
	return t % 4 == 0 && t % 100 != 0 || t % 400 == 0;
}
Fi.splitLongitude = function(t) {
	if (!N(t)) throw new v("instance is required.");
	const e = t.geometry, n = e.boundingSphere;
	if (N(n) && (n.center.x - n.radius > 0 || Fn.intersectPlane(n, zi.ORIGIN_ZX_PLANE) !== ee.INTERSECTING)) return t;
	if (e.geometryType !== xr.NONE) switch (e.geometryType) {
		case xr.POLYLINES:
			(function(t) {
				const e = t.geometry, n = e.attributes, r = n.position.values, i = n.prevPosition.values, o = n.nextPosition.values, a = n.expandAndWidth.values, s = N(n.st) ? n.st.values : void 0, u = N(n.color) ? n.color.values : void 0, c = To(e), l = To(e);
				let h, f, p, d = !1;
				const m = r.length / 3;
				for (h = 0; h < m; h += 4) {
					const t = h, e = h + 2, n = k.fromArray(r, 3 * t, Ho), m = k.fromArray(r, 3 * e, Vo);
					if (Math.abs(n.y) < ta) for (n.y = ta * (m.y < 0 ? -1 : 1), r[3 * h + 1] = n.y, r[3 * (h + 1) + 1] = n.y, f = 3 * t; f < 3 * t + 12; f += 3) i[f] = r[3 * h], i[f + 1] = r[3 * h + 1], i[f + 2] = r[3 * h + 2];
					if (Math.abs(m.y) < ta) for (m.y = ta * (n.y < 0 ? -1 : 1), r[3 * (h + 2) + 1] = m.y, r[3 * (h + 3) + 1] = m.y, f = 3 * t; f < 3 * t + 12; f += 3) o[f] = r[3 * (h + 2)], o[f + 1] = r[3 * (h + 2) + 1], o[f + 2] = r[3 * (h + 2) + 2];
					let y = c.attributes, g = c.indices, w = l.attributes, E = l.indices;
					const O = ti.lineSegmentPlane(n, m, zo, Yo);
					if (N(O)) {
						d = !0;
						const r = k.multiplyByScalar(k.UNIT_Y, Jo, $o);
						n.y < 0 && (k.negate(r, r), y = l.attributes, g = l.indices, w = c.attributes, E = c.indices);
						const _ = k.add(O, r, Zo);
						y.position.values.push(n.x, n.y, n.z, n.x, n.y, n.z), y.position.values.push(_.x, _.y, _.z), y.position.values.push(_.x, _.y, _.z), y.prevPosition.values.push(i[3 * t], i[3 * t + 1], i[3 * t + 2]), y.prevPosition.values.push(i[3 * t + 3], i[3 * t + 4], i[3 * t + 5]), y.prevPosition.values.push(n.x, n.y, n.z, n.x, n.y, n.z), y.nextPosition.values.push(_.x, _.y, _.z), y.nextPosition.values.push(_.x, _.y, _.z), y.nextPosition.values.push(_.x, _.y, _.z), y.nextPosition.values.push(_.x, _.y, _.z), k.negate(r, r), k.add(O, r, _), w.position.values.push(_.x, _.y, _.z), w.position.values.push(_.x, _.y, _.z), w.position.values.push(m.x, m.y, m.z, m.x, m.y, m.z), w.prevPosition.values.push(_.x, _.y, _.z), w.prevPosition.values.push(_.x, _.y, _.z), w.prevPosition.values.push(_.x, _.y, _.z), w.prevPosition.values.push(_.x, _.y, _.z), w.nextPosition.values.push(m.x, m.y, m.z, m.x, m.y, m.z), w.nextPosition.values.push(o[3 * e], o[3 * e + 1], o[3 * e + 2]), w.nextPosition.values.push(o[3 * e + 3], o[3 * e + 4], o[3 * e + 5]);
						const b = D.fromArray(a, 2 * t, ko), T = Math.abs(b.y);
						y.expandAndWidth.values.push(-1, T, 1, T), y.expandAndWidth.values.push(-1, -T, 1, -T), w.expandAndWidth.values.push(-1, T, 1, T), w.expandAndWidth.values.push(-1, -T, 1, -T);
						let x = k.magnitudeSquared(k.subtract(O, n, Xo));
						if (x /= k.magnitudeSquared(k.subtract(m, n, Xo)), N(u)) {
							const n = J.fromArray(u, 4 * t, Qo), r = J.fromArray(u, 4 * e, Qo), i = q.lerp(n.x, r.x, x), o = q.lerp(n.y, r.y, x), a = q.lerp(n.z, r.z, x), s = q.lerp(n.w, r.w, x);
							for (f = 4 * t; f < 4 * t + 8; ++f) y.color.values.push(u[f]);
							for (y.color.values.push(i, o, a, s), y.color.values.push(i, o, a, s), w.color.values.push(i, o, a, s), w.color.values.push(i, o, a, s), f = 4 * e; f < 4 * e + 8; ++f) w.color.values.push(u[f]);
						}
						if (N(s)) {
							const n = D.fromArray(s, 2 * t, ko), r = D.fromArray(s, 2 * (h + 3), Wo), i = q.lerp(n.x, r.x, x);
							for (f = 2 * t; f < 2 * t + 4; ++f) y.st.values.push(s[f]);
							for (y.st.values.push(i, n.y), y.st.values.push(i, r.y), w.st.values.push(i, n.y), w.st.values.push(i, r.y), f = 2 * e; f < 2 * e + 4; ++f) w.st.values.push(s[f]);
						}
						p = y.position.values.length / 3 - 4, g.push(p, p + 2, p + 1), g.push(p + 1, p + 2, p + 3), p = w.position.values.length / 3 - 4, E.push(p, p + 2, p + 1), E.push(p + 1, p + 2, p + 3);
					} else {
						let t, e;
						for (n.y < 0 ? (t = l.attributes, e = l.indices) : (t = c.attributes, e = c.indices), t.position.values.push(n.x, n.y, n.z), t.position.values.push(n.x, n.y, n.z), t.position.values.push(m.x, m.y, m.z), t.position.values.push(m.x, m.y, m.z), f = 3 * h; f < 3 * h + 12; ++f) t.prevPosition.values.push(i[f]), t.nextPosition.values.push(o[f]);
						for (f = 2 * h; f < 2 * h + 8; ++f) t.expandAndWidth.values.push(a[f]), N(s) && t.st.values.push(s[f]);
						if (N(u)) for (f = 4 * h; f < 4 * h + 16; ++f) t.color.values.push(u[f]);
						p = t.position.values.length / 3 - 4, e.push(p, p + 2, p + 1), e.push(p + 1, p + 2, p + 3);
					}
				}
				d && (Ko(l), Ko(c)), xo(t, l, c);
			})(t);
			break;
		case xr.TRIANGLES:
			Do(t);
			break;
		case xr.LINES: Go(t);
	}
	else (function(t) {
		switch (t.primitiveType) {
			case Ar.TRIANGLE_FAN: return function(t) {
				const e = Rr.computeNumberOfVertices(t);
				if (e < 3) throw new v("The number of vertices must be at least three.");
				const n = Xr.createTypedArray(e, 3 * (e - 2));
				n[0] = 1, n[1] = 0, n[2] = 2;
				let r = 3;
				for (let i = 3; i < e; ++i) n[r++] = i - 1, n[r++] = 0, n[r++] = i;
				return t.indices = n, t.primitiveType = Ar.TRIANGLES, t;
			}(t);
			case Ar.TRIANGLE_STRIP: return function(t) {
				const e = Rr.computeNumberOfVertices(t);
				if (e < 3) throw new v("The number of vertices must be at least 3.");
				const n = Xr.createTypedArray(e, 3 * (e - 2));
				n[0] = 0, n[1] = 1, n[2] = 2, e > 3 && (n[3] = 0, n[4] = 2, n[5] = 3);
				let r = 6;
				for (let i = 3; i < e - 1; i += 2) n[r++] = i, n[r++] = i - 1, n[r++] = i + 1, i + 2 < e && (n[r++] = i, n[r++] = i + 1, n[r++] = i + 2);
				return t.indices = n, t.primitiveType = Ar.TRIANGLES, t;
			}(t);
			case Ar.TRIANGLES: return function(t) {
				if (N(t.indices)) return t;
				const e = Rr.computeNumberOfVertices(t);
				if (e < 3) throw new v("The number of vertices must be at least three.");
				if (e % 3 != 0) throw new v("The number of vertices must be a multiple of three.");
				const n = Xr.createTypedArray(e, e);
				for (let r = 0; r < e; ++r) n[r] = r;
				return t.indices = n, t;
			}(t);
			case Ar.LINE_STRIP: return function(t) {
				const e = Rr.computeNumberOfVertices(t);
				if (e < 2) throw new v("The number of vertices must be at least two.");
				const n = Xr.createTypedArray(e, 2 * (e - 1));
				n[0] = 0, n[1] = 1;
				let r = 2;
				for (let i = 2; i < e; ++i) n[r++] = i - 1, n[r++] = i;
				return t.indices = n, t.primitiveType = Ar.LINES, t;
			}(t);
			case Ar.LINE_LOOP: return function(t) {
				const e = Rr.computeNumberOfVertices(t);
				if (e < 2) throw new v("The number of vertices must be at least two.");
				const n = Xr.createTypedArray(e, 2 * e);
				n[0] = 0, n[1] = 1;
				let r = 2;
				for (let i = 2; i < e; ++i) n[r++] = i - 1, n[r++] = i;
				return n[r++] = e - 1, n[r] = 0, t.indices = n, t.primitiveType = Ar.LINES, t;
			}(t);
			case Ar.LINES: return function(t) {
				if (N(t.indices)) return t;
				const e = Rr.computeNumberOfVertices(t);
				if (e < 2) throw new v("The number of vertices must be at least two.");
				if (e % 2 != 0) throw new v("The number of vertices must be a multiple of 2.");
				const n = Xr.createTypedArray(e, e);
				for (let r = 0; r < e; ++r) n[r] = r;
				return t.indices = n, t;
			}(t);
		}
	})(e), e.primitiveType === Ar.TRIANGLES ? Do(t) : e.primitiveType === Ar.LINES && Go(t);
	return t;
}, Object.defineProperties(ea.prototype, { numberOfListeners: { get: function() {
	return this._listenerCount;
} } }), ea.prototype.addEventListener = function(t, e) {
	M.typeOf.func("listener", t);
	const n = this;
	return na(0, n._invokingListeners ? n._toAdd : n._listeners, t, e) && n._listenerCount++, function() {
		n.removeEventListener(t, e);
	};
}, ea.prototype.removeEventListener = function(t, e) {
	M.typeOf.func("listener", t);
	const n = ra(this, this._listeners, t, e), r = ra(this, this._toAdd, t, e), i = n || r;
	return i && this._listenerCount--, i;
}, ea.prototype.raiseEvent = function() {
	this._invokingListeners = !0;
	for (const [t, e] of this._listeners.entries()) if (N(t)) for (const n of e) t.apply(n, arguments);
	this._invokingListeners = !1;
	for (const [t, e] of this._toAdd.entries()) for (const n of e) na(0, this._listeners, t, n);
	this._toAdd.clear();
	for (const [t, e] of this._toRemove.entries()) for (const n of e) ra(this, this._listeners, t, n);
	this._toRemove.clear();
};
const aa = [
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
function sa(t, e, n, r, i, o, a, s) {
	t = t ?? 1, e = e ?? 1, n = n ?? 1, r = r ?? 0, i = i ?? 0, o = o ?? 0, a = a ?? 0, s = s ?? !1, M.typeOf.number.greaterThanOrEquals("Year", t, 1), M.typeOf.number.lessThanOrEquals("Year", t, 9999), M.typeOf.number.greaterThanOrEquals("Month", e, 1), M.typeOf.number.lessThanOrEquals("Month", e, 12), M.typeOf.number.greaterThanOrEquals("Day", n, 1), M.typeOf.number.lessThanOrEquals("Day", n, 31), M.typeOf.number.greaterThanOrEquals("Hour", r, 0), M.typeOf.number.lessThanOrEquals("Hour", r, 23), M.typeOf.number.greaterThanOrEquals("Minute", i, 0), M.typeOf.number.lessThanOrEquals("Minute", i, 59), M.typeOf.bool("IsLeapSecond", s), M.typeOf.number.greaterThanOrEquals("Second", o, 0), M.typeOf.number.lessThanOrEquals("Second", o, s ? 60 : 59), M.typeOf.number.greaterThanOrEquals("Millisecond", a, 0), M.typeOf.number.lessThan("Millisecond", a, 1e3), function() {
		const r = 2 === e && oa(t) ? aa[e - 1] + 1 : aa[e - 1];
		if (n > r) throw new v("Month and Day represents invalid date");
	}(), this.year = t, this.month = e, this.day = n, this.hour = r, this.minute = i, this.second = o, this.millisecond = a, this.isLeapSecond = s;
}
function ua(t, e) {
	this.julianDate = t, this.offset = e;
}
const ca = {
	SECONDS_PER_MILLISECOND: .001,
	SECONDS_PER_MINUTE: 60,
	MINUTES_PER_HOUR: 60,
	HOURS_PER_DAY: 24,
	SECONDS_PER_HOUR: 3600,
	MINUTES_PER_DAY: 1440,
	SECONDS_PER_DAY: 86400,
	DAYS_PER_JULIAN_CENTURY: 36525,
	PICOSECOND: 1e-9,
	MODIFIED_JULIAN_DATE_DIFFERENCE: 2400000.5
};
Object.freeze(ca);
const la = {
	UTC: 0,
	TAI: 1
};
Object.freeze(la);
const ha = new sa(), fa = [
	31,
	28,
	31,
	30,
	31,
	30,
	31,
	31,
	30,
	31,
	30,
	31
];
function pa(t, e) {
	return Na.compare(t.julianDate, e.julianDate);
}
const da = new ua();
function ma(t) {
	da.julianDate = t;
	const e = Na.leapSeconds;
	let n = ia(e, da, pa);
	n < 0 && (n = ~n), n >= e.length && (n = e.length - 1);
	let r = e[n].offset;
	n > 0 && Na.secondsDifference(e[n].julianDate, t) > r && (n--, r = e[n].offset), Na.addSeconds(t, r, t);
}
function ya(t, e) {
	da.julianDate = t;
	const n = Na.leapSeconds;
	let r = ia(n, da, pa);
	if (r < 0 && (r = ~r), 0 === r) return Na.addSeconds(t, -n[0].offset, e);
	if (r >= n.length) return Na.addSeconds(t, -n[r - 1].offset, e);
	const i = Na.secondsDifference(n[r].julianDate, t);
	return 0 === i ? Na.addSeconds(t, -n[r].offset, e) : i <= 1 ? void 0 : Na.addSeconds(t, -n[r - 1].offset, e);
}
function ga(t, e, n) {
	const r = e / ca.SECONDS_PER_DAY | 0;
	return t += r, (e -= ca.SECONDS_PER_DAY * r) < 0 && (t--, e += ca.SECONDS_PER_DAY), n.dayNumber = t, n.secondsOfDay = e, n;
}
function wa(t, e, n, r, i, o, a) {
	const s = (e - 14) / 12 | 0, u = t + 4800 + s;
	let c = (1461 * u / 4 | 0) + (367 * (e - 2 - 12 * s) / 12 | 0) - (3 * ((u + 100) / 100 | 0) / 4 | 0) + n - 32075;
	(r -= 12) < 0 && (r += 24);
	const l = o + (r * ca.SECONDS_PER_HOUR + i * ca.SECONDS_PER_MINUTE + a * ca.SECONDS_PER_MILLISECOND);
	return l >= 43200 && (c -= 1), [c, l];
}
const Ea = /^(\d{4})$/, Oa = /^(\d{4})-(\d{2})$/, _a = /^(\d{4})-?(\d{3})$/, ba = /^(\d{4})-?W(\d{2})-?(\d{1})?$/, Ta = /^(\d{4})-?(\d{2})-?(\d{2})$/, xa = /([Z+\-])?(\d{2})?:?(\d{2})?$/, Aa = /^(\d{2})(\.\d+)?/.source + xa.source, Ra = /^(\d{2}):?(\d{2})(\.\d+)?/.source + xa.source, Sa = /^(\d{2}):?(\d{2}):?(\d{2})(\.\d+)?/.source + xa.source, Ia = "Invalid ISO 8601 date.";
var Na = class t {
	constructor(t, e, n) {
		this.dayNumber = void 0, this.secondsOfDay = void 0, e = e ?? 0, n = n ?? la.UTC;
		const r = 0 | (t = t ?? 0);
		ga(r, e += (t - r) * ca.SECONDS_PER_DAY, this), n === la.UTC && ma(this);
	}
	static fromGregorianDate(e, n) {
		if (!(e instanceof sa)) throw new v("date must be a valid GregorianDate.");
		const r = wa(e.year, e.month, e.day, e.hour, e.minute, e.second, e.millisecond);
		return N(n) ? (ga(r[0], r[1], n), ma(n), n) : new t(r[0], r[1], la.UTC);
	}
	static fromDate(e, n) {
		if (!(e instanceof Date) || isNaN(e.getTime())) throw new v("date must be a valid JavaScript Date.");
		const r = wa(e.getUTCFullYear(), e.getUTCMonth() + 1, e.getUTCDate(), e.getUTCHours(), e.getUTCMinutes(), e.getUTCSeconds(), e.getUTCMilliseconds());
		return N(n) ? (ga(r[0], r[1], n), ma(n), n) : new t(r[0], r[1], la.UTC);
	}
	static fromIso8601(e, n) {
		if ("string" != typeof e) throw new v(Ia);
		let r, i = (e = e.replace(",", ".")).split("T"), o = 1, a = 1, s = 0, u = 0, c = 0, l = 0;
		const h = i[0], f = i[1];
		let p, d, m, y;
		if (!N(h)) throw new v(Ia);
		if (i = h.match(Ta), null !== i) {
			if (m = h.split("-").length - 1, m > 0 && 2 !== m) throw new v(Ia);
			r = +i[1], o = +i[2], a = +i[3];
		} else if (i = h.match(Oa), null !== i) r = +i[1], o = +i[2];
		else if (i = h.match(Ea), null !== i) r = +i[1];
		else {
			let t;
			if (i = h.match(_a), null !== i) {
				if (r = +i[1], t = +i[2], d = oa(r), t < 1 || d && t > 366 || !d && t > 365) throw new v(Ia);
			} else {
				if (i = h.match(ba), null === i) throw new v(Ia);
				{
					r = +i[1];
					const e = +i[2], n = +i[3] || 0;
					if (m = h.split("-").length - 1, m > 0 && (!N(i[3]) && 1 !== m || N(i[3]) && 2 !== m)) throw new v(Ia);
					t = 7 * e + n - new Date(Date.UTC(r, 0, 4)).getUTCDay() - 3;
				}
			}
			p = new Date(Date.UTC(r, 0, 1)), p.setUTCDate(t), o = p.getUTCMonth() + 1, a = p.getUTCDate();
		}
		if (d = oa(r), o < 1 || o > 12 || a < 1 || (2 !== o || !d) && a > fa[o - 1] || d && 2 === o && a > 29) throw new v(Ia);
		if (N(f)) {
			if (i = f.match(Sa), null !== i) {
				if (m = f.split(":").length - 1, m > 0 && 2 !== m && 3 !== m) throw new v(Ia);
				s = +i[1], u = +i[2], c = +i[3], l = 1e3 * +(i[4] || 0), y = 5;
			} else if (i = f.match(Ra), null !== i) {
				if (m = f.split(":").length - 1, m > 2) throw new v(Ia);
				s = +i[1], u = +i[2], c = 60 * +(i[3] || 0), y = 4;
			} else {
				if (i = f.match(Aa), null === i) throw new v(Ia);
				s = +i[1], u = 60 * +(i[2] || 0), y = 3;
			}
			if (u >= 60 || c >= 61 || s > 24 || 24 === s && (u > 0 || c > 0 || l > 0)) throw new v(Ia);
			const t = i[y], e = +i[y + 1], n = +(i[y + 2] || 0);
			switch (t) {
				case "+":
					s -= e, u -= n;
					break;
				case "-":
					s += e, u += n;
					break;
				case "Z": break;
				default: u += new Date(Date.UTC(r, o - 1, a, s, u)).getTimezoneOffset();
			}
		}
		const g = 60 === c;
		for (g && c--; u >= 60;) u -= 60, s++;
		for (; s >= 24;) s -= 24, a++;
		for (p = d && 2 === o ? 29 : fa[o - 1]; a > p;) a -= p, o++, o > 12 && (o -= 12, r++), p = d && 2 === o ? 29 : fa[o - 1];
		for (; u < 0;) u += 60, s--;
		for (; s < 0;) s += 24, a--;
		for (; a < 1;) o--, o < 1 && (o += 12, r--), p = d && 2 === o ? 29 : fa[o - 1], a += p;
		const w = wa(r, o, a, s, u, c, l);
		return N(n) ? (ga(w[0], w[1], n), ma(n)) : n = new t(w[0], w[1], la.UTC), g && t.addSeconds(n, 1, n), n;
	}
	static now(e) {
		return t.fromDate(/* @__PURE__ */ new Date(), e);
	}
	static toGregorianDate(e, n) {
		if (!N(e)) throw new v("julianDate is required.");
		let r = !1, i = ya(e, va);
		N(i) || (t.addSeconds(e, -1, va), i = ya(va, va), r = !0);
		let o = i.dayNumber;
		const a = i.secondsOfDay;
		a >= 43200 && (o += 1);
		let s = o + 68569 | 0;
		const u = 4 * s / 146097 | 0;
		s = s - ((146097 * u + 3) / 4 | 0) | 0;
		const c = 4e3 * (s + 1) / 1461001 | 0;
		s = s - (1461 * c / 4 | 0) + 31 | 0;
		const l = 80 * s / 2447 | 0, h = s - (2447 * l / 80 | 0) | 0;
		s = l / 11 | 0;
		const f = l + 2 - 12 * s | 0, p = 100 * (u - 49) + c + s | 0;
		let d = a / ca.SECONDS_PER_HOUR | 0, m = a - d * ca.SECONDS_PER_HOUR;
		const y = m / ca.SECONDS_PER_MINUTE | 0;
		m -= y * ca.SECONDS_PER_MINUTE;
		let g = 0 | m;
		const w = (m - g) / ca.SECONDS_PER_MILLISECOND;
		return d += 12, d > 23 && (d -= 24), r && (g += 1), N(n) ? (n.year = p, n.month = f, n.day = h, n.hour = d, n.minute = y, n.second = g, n.millisecond = w, n.isLeapSecond = r, n) : new sa(p, f, h, d, y, g, w, r);
	}
	static toDate(e) {
		if (!N(e)) throw new v("julianDate is required.");
		const n = t.toGregorianDate(e, ha);
		let r = n.second;
		return n.isLeapSecond && (r -= 1), new Date(Date.UTC(n.year, n.month - 1, n.day, n.hour, n.minute, r, n.millisecond));
	}
	static toIso8601(e, n) {
		if (!N(e)) throw new v("julianDate is required.");
		const r = t.toGregorianDate(e, ha);
		let i = r.year, o = r.month, a = r.day, s = r.hour;
		const u = r.minute, c = r.second, l = r.millisecond;
		let h;
		if (1e4 === i && 1 === o && 1 === a && 0 === s && 0 === u && 0 === c && 0 === l && (i = 9999, o = 12, a = 31, s = 24), !N(n) && 0 !== l) {
			const t = .01 * l;
			return h = t < 1e-6 ? t.toFixed(20).replace(".", "").replace(/0+$/, "") : t.toString().replace(".", ""), `${i.toString().padStart(4, "0")}-${o.toString().padStart(2, "0")}-${a.toString().padStart(2, "0")}T${s.toString().padStart(2, "0")}:${u.toString().padStart(2, "0")}:${c.toString().padStart(2, "0")}.${h}Z`;
		}
		return N(n) && 0 !== n ? (h = (.01 * l).toFixed(n).replace(".", "").slice(0, n), `${i.toString().padStart(4, "0")}-${o.toString().padStart(2, "0")}-${a.toString().padStart(2, "0")}T${s.toString().padStart(2, "0")}:${u.toString().padStart(2, "0")}:${c.toString().padStart(2, "0")}.${h}Z`) : `${i.toString().padStart(4, "0")}-${o.toString().padStart(2, "0")}-${a.toString().padStart(2, "0")}T${s.toString().padStart(2, "0")}:${u.toString().padStart(2, "0")}:${c.toString().padStart(2, "0")}Z`;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (n.dayNumber = e.dayNumber, n.secondsOfDay = e.secondsOfDay, n) : new t(e.dayNumber, e.secondsOfDay, la.TAI);
	}
	static compare(t, e) {
		if (!N(t)) throw new v("left is required.");
		if (!N(e)) throw new v("right is required.");
		const n = t.dayNumber - e.dayNumber;
		return 0 !== n ? n : t.secondsOfDay - e.secondsOfDay;
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && t.dayNumber === e.dayNumber && t.secondsOfDay === e.secondsOfDay;
	}
	static equalsEpsilon(e, n, r) {
		return r = r ?? 0, e === n || N(e) && N(n) && Math.abs(t.secondsDifference(e, n)) <= r;
	}
	static totalDays(t) {
		if (!N(t)) throw new v("julianDate is required.");
		return t.dayNumber + t.secondsOfDay / ca.SECONDS_PER_DAY;
	}
	static secondsDifference(t, e) {
		if (!N(t)) throw new v("left is required.");
		if (!N(e)) throw new v("right is required.");
		return (t.dayNumber - e.dayNumber) * ca.SECONDS_PER_DAY + (t.secondsOfDay - e.secondsOfDay);
	}
	static daysDifference(t, e) {
		if (!N(t)) throw new v("left is required.");
		if (!N(e)) throw new v("right is required.");
		return t.dayNumber - e.dayNumber + (t.secondsOfDay - e.secondsOfDay) / ca.SECONDS_PER_DAY;
	}
	static computeTaiMinusUtc(e) {
		da.julianDate = e;
		const n = t.leapSeconds;
		let r = ia(n, da, pa);
		return r < 0 && (r = ~r, --r, r < 0 && (r = 0)), n[r].offset;
	}
	static addSeconds(t, e, n) {
		if (!N(t)) throw new v("julianDate is required.");
		if (!N(e)) throw new v("seconds is required.");
		if (!N(n)) throw new v("result is required.");
		return ga(t.dayNumber, t.secondsOfDay + e, n);
	}
	static addMinutes(t, e, n) {
		if (!N(t)) throw new v("julianDate is required.");
		if (!N(e)) throw new v("minutes is required.");
		if (!N(n)) throw new v("result is required.");
		const r = t.secondsOfDay + e * ca.SECONDS_PER_MINUTE;
		return ga(t.dayNumber, r, n);
	}
	static addHours(t, e, n) {
		if (!N(t)) throw new v("julianDate is required.");
		if (!N(e)) throw new v("hours is required.");
		if (!N(n)) throw new v("result is required.");
		const r = t.secondsOfDay + e * ca.SECONDS_PER_HOUR;
		return ga(t.dayNumber, r, n);
	}
	static addDays(t, e, n) {
		if (!N(t)) throw new v("julianDate is required.");
		if (!N(e)) throw new v("days is required.");
		if (!N(n)) throw new v("result is required.");
		return ga(t.dayNumber + e, t.secondsOfDay, n);
	}
	static lessThan(e, n) {
		return t.compare(e, n) < 0;
	}
	static lessThanOrEquals(e, n) {
		return t.compare(e, n) <= 0;
	}
	static greaterThan(e, n) {
		return t.compare(e, n) > 0;
	}
	static greaterThanOrEquals(e, n) {
		return t.compare(e, n) >= 0;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, n) {
		return t.equalsEpsilon(this, e, n);
	}
	toString() {
		return t.toIso8601(this);
	}
};
const va = new Na(0, 0, la.TAI);
Na.leapSeconds = [
	new ua(new Na(2441317, 43210, la.TAI), 10),
	new ua(new Na(2441499, 43211, la.TAI), 11),
	new ua(new Na(2441683, 43212, la.TAI), 12),
	new ua(new Na(2442048, 43213, la.TAI), 13),
	new ua(new Na(2442413, 43214, la.TAI), 14),
	new ua(new Na(2442778, 43215, la.TAI), 15),
	new ua(new Na(2443144, 43216, la.TAI), 16),
	new ua(new Na(2443509, 43217, la.TAI), 17),
	new ua(new Na(2443874, 43218, la.TAI), 18),
	new ua(new Na(2444239, 43219, la.TAI), 19),
	new ua(new Na(2444786, 43220, la.TAI), 20),
	new ua(new Na(2445151, 43221, la.TAI), 21),
	new ua(new Na(2445516, 43222, la.TAI), 22),
	new ua(new Na(2446247, 43223, la.TAI), 23),
	new ua(new Na(2447161, 43224, la.TAI), 24),
	new ua(new Na(2447892, 43225, la.TAI), 25),
	new ua(new Na(2448257, 43226, la.TAI), 26),
	new ua(new Na(2448804, 43227, la.TAI), 27),
	new ua(new Na(2449169, 43228, la.TAI), 28),
	new ua(new Na(2449534, 43229, la.TAI), 29),
	new ua(new Na(2450083, 43230, la.TAI), 30),
	new ua(new Na(2450630, 43231, la.TAI), 31),
	new ua(new Na(2451179, 43232, la.TAI), 32),
	new ua(new Na(2453736, 43233, la.TAI), 33),
	new ua(new Na(2454832, 43234, la.TAI), 34),
	new ua(new Na(2456109, 43235, la.TAI), 35),
	new ua(new Na(2457204, 43236, la.TAI), 36),
	new ua(new Na(2457754, 43237, la.TAI), 37)
];
const Ma = q.EPSILON10;
function Pa(t, e, n, r) {
	M.defined("values", t), M.defined("equalsEpsilon", e), n = n ?? !1;
	const i = N(r), o = t.length;
	if (o < 2) return t;
	let a, s, u, c = t[0], l = 0, h = -1;
	for (a = 1; a < o; ++a) s = t[a], e(c, s, Ma) ? (N(u) || (u = t.slice(0, a), l = a - 1, h = 0), i && r.push(a)) : (N(u) && (u.push(s), l = a, i && (h = r.length)), c = s);
	return n && e(t[0], t[o - 1], Ma) && (i && (N(u) ? r.splice(h, 0, l) : r.push(o - 1)), N(u) ? u.length -= 1 : u = t.slice(0, -1)), N(u) ? u : t;
}
const Ca = new J();
var qa = class t {
	constructor(t, e) {
		if (M.defined("origin", t), !N(t = (e = e ?? fe.default).scaleToGeodeticSurface(t))) throw new v("origin must not be at the center of the ellipsoid.");
		const n = Qe.eastNorthUpToFixedFrame(t, e);
		this._ellipsoid = e, this._origin = t, this._xAxis = k.fromCartesian4(Pt.getColumn(n, 0, Ca)), this._yAxis = k.fromCartesian4(Pt.getColumn(n, 1, Ca));
		const r = k.fromCartesian4(Pt.getColumn(n, 2, Ca));
		this._plane = zi.fromPointNormal(t, r);
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	get origin() {
		return this._origin;
	}
	get plane() {
		return this._plane;
	}
	get xAxis() {
		return this._xAxis;
	}
	get yAxis() {
		return this._yAxis;
	}
	get zAxis() {
		return this._plane.normal;
	}
	static fromPoints(e, n) {
		M.defined("cartesians", e);
		const r = re.fromPoints(e, La);
		return new t(r.center, n);
	}
	projectPointOntoPlane(t, e) {
		M.defined("cartesian", t);
		const n = Ua;
		n.origin = t, k.normalize(t, n.direction);
		let r = ti.rayPlane(n, this._plane, Da);
		if (N(r) || (k.negate(n.direction, n.direction), r = ti.rayPlane(n, this._plane, Da)), N(r)) {
			const t = k.subtract(r, this._origin, r), n = k.dot(this._xAxis, t), i = k.dot(this._yAxis, t);
			return N(e) ? (e.x = n, e.y = i, e) : new D(n, i);
		}
	}
	projectPointsOntoPlane(t, e) {
		M.defined("cartesians", t), N(e) || (e = []);
		let n = 0;
		const r = t.length;
		for (let i = 0; i < r; i++) {
			const r = this.projectPointOntoPlane(t[i], e[n]);
			N(r) && (e[n] = r, n++);
		}
		return e.length = n, e;
	}
	projectPointToNearestOnPlane(t, e) {
		M.defined("cartesian", t), N(e) || (e = new D());
		const n = Ua;
		n.origin = t, k.clone(this._plane.normal, n.direction);
		let r = ti.rayPlane(n, this._plane, Da);
		N(r) || (k.negate(n.direction, n.direction), r = ti.rayPlane(n, this._plane, Da));
		const i = k.subtract(r, this._origin, r), o = k.dot(this._xAxis, i), a = k.dot(this._yAxis, i);
		return e.x = o, e.y = a, e;
	}
	projectPointsToNearestOnPlane(t, e) {
		M.defined("cartesians", t), N(e) || (e = []);
		const n = t.length;
		e.length = n;
		for (let r = 0; r < n; r++) e[r] = this.projectPointToNearestOnPlane(t[r], e[r]);
		return e;
	}
	projectPointOntoEllipsoid(t, e) {
		M.defined("cartesian", t), N(e) || (e = new k());
		const n = this._ellipsoid, r = this._origin, i = this._xAxis, o = this._yAxis, a = za;
		return k.multiplyByScalar(i, t.x, a), e = k.add(r, a, e), k.multiplyByScalar(o, t.y, a), k.add(e, a, e), n.scaleToGeocentricSurface(e, e), e;
	}
	projectPointsOntoEllipsoid(t, e) {
		M.defined("cartesians", t);
		const n = t.length;
		N(e) ? e.length = n : e = new Array(n);
		for (let r = 0; r < n; ++r) e[r] = this.projectPointOntoEllipsoid(t[r], e[r]);
		return e;
	}
};
const La = new re(), Ua = new Jr(), Da = new k(), za = new k();
var ja = class t {
	constructor(t, e) {
		this.center = k.clone(t ?? k.ZERO), this.halfAxes = dt.clone(e ?? dt.ZERO);
	}
	static pack(t, e, n) {
		return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, k.pack(t.center, e, n), dt.pack(t.halfAxes, e, n + k.packedLength), e;
	}
	static unpack(e, n, r) {
		return M.defined("array", e), n = n ?? 0, N(r) || (r = new t()), k.unpack(e, n, r.center), dt.unpack(e, n + k.packedLength, r.halfAxes), r;
	}
	static fromPoints(e, n) {
		if (N(n) || (n = new t()), !N(e) || 0 === e.length) return n.halfAxes = dt.ZERO, n.center = k.ZERO, n;
		let r;
		const i = e.length, o = k.clone(e[0], Fa);
		for (r = 1; r < i; r++) k.add(o, e[r], o);
		const a = 1 / i;
		k.multiplyByScalar(o, a, o);
		let s, u = 0, c = 0, l = 0, h = 0, f = 0, p = 0;
		for (r = 0; r < i; r++) s = k.subtract(e[r], o, Ba), u += s.x * s.x, c += s.x * s.y, l += s.x * s.z, h += s.y * s.y, f += s.y * s.z, p += s.z * s.z;
		u *= a, c *= a, l *= a, h *= a, f *= a, p *= a;
		const d = Va;
		d[0] = u, d[1] = c, d[2] = l, d[3] = c, d[4] = h, d[5] = f, d[6] = l, d[7] = f, d[8] = p;
		const m = dt.computeEigenDecomposition(d, Xa), y = dt.clone(m.unitary, n.halfAxes);
		let g = dt.getColumn(y, 0, ka), w = dt.getColumn(y, 1, Wa), E = dt.getColumn(y, 2, Ha), O = -Number.MAX_VALUE, _ = -Number.MAX_VALUE, b = -Number.MAX_VALUE, T = Number.MAX_VALUE, x = Number.MAX_VALUE, A = Number.MAX_VALUE;
		for (r = 0; r < i; r++) s = e[r], O = Math.max(k.dot(g, s), O), _ = Math.max(k.dot(w, s), _), b = Math.max(k.dot(E, s), b), T = Math.min(k.dot(g, s), T), x = Math.min(k.dot(w, s), x), A = Math.min(k.dot(E, s), A);
		g = k.multiplyByScalar(g, .5 * (T + O), g), w = k.multiplyByScalar(w, .5 * (x + _), w), E = k.multiplyByScalar(E, .5 * (A + b), E);
		const R = k.add(g, w, n.center);
		k.add(R, E, R);
		const S = Ga;
		return S.x = O - T, S.y = _ - x, S.z = b - A, k.multiplyByScalar(S, .5, S), dt.multiplyByScale(n.halfAxes, S, n.halfAxes), n;
	}
	static fromRectangle(t, e, n, r, i) {
		if (!N(t)) throw new v("rectangle is required");
		if (t.width < 0 || t.width > q.TWO_PI) throw new v("Rectangle width must be between 0 and 2 * pi");
		if (t.height < 0 || t.height > q.PI) throw new v("Rectangle height must be between 0 and pi");
		if (N(r) && !q.equalsEpsilon(r.radii.x, r.radii.y, q.EPSILON15)) throw new v("Ellipsoid must be an ellipsoid of revolution (radii.x == radii.y)");
		let o, a, s, u, c, l, h;
		if (e = e ?? 0, n = n ?? 0, r = r ?? fe.default, t.width <= q.PI) {
			const f = Sn.center(t, Qa), d = new qa(r.cartographicToCartesian(f, Ka), r);
			h = d.plane;
			const m = f.longitude, y = t.south < 0 && t.north > 0 ? 0 : f.latitude, g = se.fromRadians(m, t.north, n, Ja), w = se.fromRadians(t.west, t.north, n, ts), E = se.fromRadians(t.west, y, n, es), O = se.fromRadians(t.west, t.south, n, ns), _ = se.fromRadians(m, t.south, n, rs), b = r.cartographicToCartesian(g, is);
			let T = r.cartographicToCartesian(w, os);
			const x = r.cartographicToCartesian(E, as);
			let A = r.cartographicToCartesian(O, ss);
			const R = r.cartographicToCartesian(_, us), S = d.projectPointToNearestOnPlane(b, cs), I = d.projectPointToNearestOnPlane(T, ls), N = d.projectPointToNearestOnPlane(x, hs), v = d.projectPointToNearestOnPlane(A, fs), M = d.projectPointToNearestOnPlane(R, ps);
			return o = Math.min(I.x, N.x, v.x), a = -o, u = Math.max(I.y, S.y), s = Math.min(v.y, M.y), w.height = O.height = e, T = r.cartographicToCartesian(w, os), A = r.cartographicToCartesian(O, ss), c = Math.min(zi.getPointDistance(h, T), zi.getPointDistance(h, A)), l = n, Za(d.origin, d.xAxis, d.yAxis, d.zAxis, o, a, s, u, c, l, i);
		}
		const f = t.south > 0, p = t.north < 0, d = f ? t.south : p ? t.north : 0, m = Sn.center(t, Qa).longitude, y = k.fromRadians(m, d, n, r, ds);
		y.z = 0;
		const g = Math.abs(y.x) < q.EPSILON10 && Math.abs(y.y) < q.EPSILON10 ? k.UNIT_X : k.normalize(y, ms), w = k.UNIT_Z, E = k.cross(g, w, ys);
		h = zi.fromPointNormal(y, g, bs);
		const O = k.fromRadians(m + q.PI_OVER_TWO, d, n, r, gs);
		a = k.dot(zi.projectPointOntoPlane(h, O, ws), E), o = -a, u = k.fromRadians(0, t.north, p ? e : n, r, Es).z, s = k.fromRadians(0, t.south, f ? e : n, r, Os).z;
		const _ = k.fromRadians(t.east, d, n, r, _s);
		return c = zi.getPointDistance(h, _), l = 0, Za(y, E, w, g, o, a, s, u, c, l, i);
	}
	static fromTransformation(e, n) {
		return M.typeOf.object("transformation", e), N(n) || (n = new t()), n.center = Pt.getTranslation(e, n.center), n.halfAxes = Pt.getMatrix3(e, n.halfAxes), n.halfAxes = dt.multiplyByScalar(n.halfAxes, .5, n.halfAxes), n;
	}
	static clone(e, n) {
		if (N(e)) return N(n) ? (k.clone(e.center, n.center), dt.clone(e.halfAxes, n.halfAxes), n) : new t(e.center, e.halfAxes);
	}
	static intersectPlane(t, e) {
		if (!N(t)) throw new v("box is required.");
		if (!N(e)) throw new v("plane is required.");
		const n = t.center, r = e.normal, i = t.halfAxes, o = r.x, a = r.y, s = r.z, u = Math.abs(o * i[dt.COLUMN0ROW0] + a * i[dt.COLUMN0ROW1] + s * i[dt.COLUMN0ROW2]) + Math.abs(o * i[dt.COLUMN1ROW0] + a * i[dt.COLUMN1ROW1] + s * i[dt.COLUMN1ROW2]) + Math.abs(o * i[dt.COLUMN2ROW0] + a * i[dt.COLUMN2ROW1] + s * i[dt.COLUMN2ROW2]), c = k.dot(r, n) + e.distance;
		return c <= -u ? ee.OUTSIDE : c >= u ? ee.INSIDE : ee.INTERSECTING;
	}
	static distanceSquaredTo(t, e) {
		if (!N(t)) throw new v("box is required.");
		if (!N(e)) throw new v("cartesian is required.");
		const n = k.subtract(e, t.center, Ya), r = t.halfAxes;
		let i = dt.getColumn(r, 0, Ts), o = dt.getColumn(r, 1, xs), a = dt.getColumn(r, 2, As);
		const s = k.magnitude(i), u = k.magnitude(o), c = k.magnitude(a);
		let l = !0, h = !0, f = !0;
		s > 0 ? k.divideByScalar(i, s, i) : l = !1, u > 0 ? k.divideByScalar(o, u, o) : h = !1, c > 0 ? k.divideByScalar(a, c, a) : f = !1;
		const p = !l + !h + !f;
		let d, m, y;
		if (1 === p) {
			let t = i;
			d = o, m = a, h ? f || (t = a, m = i) : (t = o, d = i), y = k.cross(d, m, Ss), t === i ? i = y : t === o ? o = y : t === a && (a = y);
		} else if (2 === p) {
			d = i, h ? d = o : f && (d = a);
			let t = k.UNIT_Y;
			t.equalsEpsilon(d, q.EPSILON3) && (t = k.UNIT_X), m = k.cross(d, t, Rs), k.normalize(m, m), y = k.cross(d, m, Ss), k.normalize(y, y), d === i ? (o = m, a = y) : d === o ? (a = m, i = y) : d === a && (i = m, o = y);
		} else 3 === p && (i = k.UNIT_X, o = k.UNIT_Y, a = k.UNIT_Z);
		const g = Is;
		g.x = k.dot(n, i), g.y = k.dot(n, o), g.z = k.dot(n, a);
		let w, E = 0;
		return g.x < -s ? (w = g.x + s, E += w * w) : g.x > s && (w = g.x - s, E += w * w), g.y < -u ? (w = g.y + u, E += w * w) : g.y > u && (w = g.y - u, E += w * w), g.z < -c ? (w = g.z + c, E += w * w) : g.z > c && (w = g.z - c, E += w * w), E;
	}
	static computePlaneDistances(t, e, n, r) {
		if (!N(t)) throw new v("box is required.");
		if (!N(e)) throw new v("position is required.");
		if (!N(n)) throw new v("direction is required.");
		N(r) || (r = new jn());
		let i = Number.POSITIVE_INFINITY, o = Number.NEGATIVE_INFINITY;
		const a = t.center, s = t.halfAxes, u = dt.getColumn(s, 0, Ts), c = dt.getColumn(s, 1, xs), l = dt.getColumn(s, 2, As), h = k.add(u, c, Ns);
		k.add(h, l, h), k.add(h, a, h);
		const f = k.subtract(h, e, vs);
		let p = k.dot(n, f);
		return i = Math.min(p, i), o = Math.max(p, o), k.add(a, u, h), k.add(h, c, h), k.subtract(h, l, h), k.subtract(h, e, f), p = k.dot(n, f), i = Math.min(p, i), o = Math.max(p, o), k.add(a, u, h), k.subtract(h, c, h), k.add(h, l, h), k.subtract(h, e, f), p = k.dot(n, f), i = Math.min(p, i), o = Math.max(p, o), k.add(a, u, h), k.subtract(h, c, h), k.subtract(h, l, h), k.subtract(h, e, f), p = k.dot(n, f), i = Math.min(p, i), o = Math.max(p, o), k.subtract(a, u, h), k.add(h, c, h), k.add(h, l, h), k.subtract(h, e, f), p = k.dot(n, f), i = Math.min(p, i), o = Math.max(p, o), k.subtract(a, u, h), k.add(h, c, h), k.subtract(h, l, h), k.subtract(h, e, f), p = k.dot(n, f), i = Math.min(p, i), o = Math.max(p, o), k.subtract(a, u, h), k.subtract(h, c, h), k.add(h, l, h), k.subtract(h, e, f), p = k.dot(n, f), i = Math.min(p, i), o = Math.max(p, o), k.subtract(a, u, h), k.subtract(h, c, h), k.subtract(h, l, h), k.subtract(h, e, f), p = k.dot(n, f), i = Math.min(p, i), o = Math.max(p, o), r.start = i, r.stop = o, r;
	}
	static computeCorners(t, e) {
		M.typeOf.object("box", t), N(e) || (e = [
			new k(),
			new k(),
			new k(),
			new k(),
			new k(),
			new k(),
			new k(),
			new k()
		]);
		const n = t.center, r = t.halfAxes, i = dt.getColumn(r, 0, Ms), o = dt.getColumn(r, 1, Ps), a = dt.getColumn(r, 2, Cs);
		return k.clone(n, e[0]), k.subtract(e[0], i, e[0]), k.subtract(e[0], o, e[0]), k.subtract(e[0], a, e[0]), k.clone(n, e[1]), k.subtract(e[1], i, e[1]), k.subtract(e[1], o, e[1]), k.add(e[1], a, e[1]), k.clone(n, e[2]), k.subtract(e[2], i, e[2]), k.add(e[2], o, e[2]), k.subtract(e[2], a, e[2]), k.clone(n, e[3]), k.subtract(e[3], i, e[3]), k.add(e[3], o, e[3]), k.add(e[3], a, e[3]), k.clone(n, e[4]), k.add(e[4], i, e[4]), k.subtract(e[4], o, e[4]), k.subtract(e[4], a, e[4]), k.clone(n, e[5]), k.add(e[5], i, e[5]), k.subtract(e[5], o, e[5]), k.add(e[5], a, e[5]), k.clone(n, e[6]), k.add(e[6], i, e[6]), k.add(e[6], o, e[6]), k.subtract(e[6], a, e[6]), k.clone(n, e[7]), k.add(e[7], i, e[7]), k.add(e[7], o, e[7]), k.add(e[7], a, e[7]), e;
	}
	static computeTransformation(t, e) {
		M.typeOf.object("box", t), N(e) || (e = new Pt());
		const n = t.center, r = dt.multiplyByUniformScale(t.halfAxes, 2, qs);
		return Pt.fromRotationTranslation(r, n, e);
	}
	static isOccluded(t, e) {
		if (!N(t)) throw new v("box is required.");
		if (!N(e)) throw new v("occluder is required.");
		const n = Fn.fromOrientedBoundingBox(t, Ls);
		return !e.isBoundingSphereVisible(n);
	}
	intersectPlane(e) {
		return t.intersectPlane(this, e);
	}
	distanceSquaredTo(e) {
		return t.distanceSquaredTo(this, e);
	}
	computePlaneDistances(e, n, r) {
		return t.computePlaneDistances(this, e, n, r);
	}
	computeCorners(e) {
		return t.computeCorners(this, e);
	}
	computeTransformation(e) {
		return t.computeTransformation(this, e);
	}
	isOccluded(e) {
		return t.isOccluded(this, e);
	}
	static equals(t, e) {
		return t === e || N(t) && N(e) && k.equals(t.center, e.center) && dt.equals(t.halfAxes, e.halfAxes);
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
};
ja.packedLength = k.packedLength + dt.packedLength;
const Fa = new k(), Ba = new k(), Ga = new k(), ka = new k(), Wa = new k(), Ha = new k(), Va = new dt(), Xa = {
	unitary: new dt(),
	diagonal: new dt()
}, Ya = new k(), $a = new k();
function Za(t, e, n, r, i, o, a, s, u, c, l) {
	if (!(N(i) && N(o) && N(a) && N(s) && N(u) && N(c))) throw new v("all extents (minimum/maximum X/Y/Z) are required.");
	N(l) || (l = new ja());
	const h = l.halfAxes;
	dt.setColumn(h, 0, e, h), dt.setColumn(h, 1, n, h), dt.setColumn(h, 2, r, h);
	let f = Ya;
	f.x = (i + o) / 2, f.y = (a + s) / 2, f.z = (u + c) / 2;
	const p = $a;
	p.x = (o - i) / 2, p.y = (s - a) / 2, p.z = (c - u) / 2;
	const d = l.center;
	return f = dt.multiplyByVector(h, f, f), k.add(t, f, d), dt.multiplyByScale(h, p, h), l;
}
const Qa = new se(), Ka = new k(), Ja = new se(), ts = new se(), es = new se(), ns = new se(), rs = new se(), is = new k(), os = new k(), as = new k(), ss = new k(), us = new k(), cs = new D(), ls = new D(), hs = new D(), fs = new D(), ps = new D(), ds = new k(), ms = new k(), ys = new k(), gs = new k(), ws = new D(), Es = new k(), Os = new k(), _s = new k(), bs = new zi(k.UNIT_X, 0), Ts = new k(), xs = new k(), As = new k(), Rs = new k(), Ss = new k(), Is = new k(), Ns = new k(), vs = new k(), Ms = new k(), Ps = new k(), Cs = new k(), qs = new dt(), Ls = new Fn(), Us = {}, Ds = new k(), zs = new k(), js = new k(), Fs = new k(), Bs = new ja();
function Gs(t, e, n, r, i) {
	const o = k.subtract(t, e, Ds), a = k.dot(n, o), s = k.dot(r, o);
	return D.fromElements(a, s, i);
}
function ks(t, e, n) {
	if (0 === t) return e * n;
	const r = t * t, i = r * r, o = i * r, a = o * r, s = a * r, u = s * r, c = n;
	return e * ((1 - r / 4 - 3 * i / 64 - 5 * o / 256 - 175 * a / 16384 - 441 * s / 65536 - 4851 * u / 1048576) * c - (3 * r / 8 + 3 * i / 32 + 45 * o / 1024 + 105 * a / 4096 + 2205 * s / 131072 + 6237 * u / 524288) * Math.sin(2 * c) + (15 * i / 256 + 45 * o / 1024 + 525 * a / 16384 + 1575 * s / 65536 + 155925 * u / 8388608) * Math.sin(4 * c) - (35 * o / 3072 + 175 * a / 12288 + 3675 * s / 262144 + 13475 * u / 1048576) * Math.sin(6 * c) + (315 * a / 131072 + 2205 * s / 524288 + 43659 * u / 8388608) * Math.sin(8 * c) - (693 * s / 1310720 + 6237 * u / 5242880) * Math.sin(10 * c) + 1001 * u / 8388608 * Math.sin(12 * c));
}
function Ws(t, e) {
	if (0 === t) return Math.log(Math.tan(.5 * (q.PI_OVER_TWO + e)));
	const n = t * Math.sin(e);
	return Math.log(Math.tan(.5 * (q.PI_OVER_TWO + e))) - t / 2 * Math.log((1 + n) / (1 - n));
}
Us.validOutline = function(t) {
	M.defined("positions", t);
	const e = ja.fromPoints(t, Bs).halfAxes, n = dt.getColumn(e, 0, zs), r = dt.getColumn(e, 1, js), i = dt.getColumn(e, 2, Fs), o = k.magnitude(n), a = k.magnitude(r), s = k.magnitude(i);
	return !(0 === o && (0 === a || 0 === s) || 0 === a && 0 === s);
}, Us.computeProjectTo2DArguments = function(t, e, n, r) {
	M.defined("positions", t), M.defined("centerResult", e), M.defined("planeAxis1Result", n), M.defined("planeAxis2Result", r);
	const i = ja.fromPoints(t, Bs), o = i.halfAxes, a = dt.getColumn(o, 0, zs), s = dt.getColumn(o, 1, js), u = dt.getColumn(o, 2, Fs), c = k.magnitude(a), l = k.magnitude(s), h = k.magnitude(u), f = Math.min(c, l, h);
	if (0 === c && (0 === l || 0 === h) || 0 === l && 0 === h) return !1;
	let p, d;
	return f !== l && f !== h || (p = a), f === c ? p = s : f === h && (d = s), f !== c && f !== l || (d = u), k.normalize(p, n), k.normalize(d, r), k.clone(i.center, e), !0;
}, Us.createProjectPointsTo2DFunction = function(t, e, n) {
	return function(r) {
		const i = new Array(r.length);
		for (let o = 0; o < r.length; o++) i[o] = Gs(r[o], t, e, n);
		return i;
	};
}, Us.createProjectPointTo2DFunction = function(t, e, n) {
	return function(r, i) {
		return Gs(r, t, e, n, i);
	};
};
const Hs = new k(), Vs = new k();
function Xs(t, e, n, r) {
	const i = k.normalize(r.cartographicToCartesian(e, Vs), Hs), o = k.normalize(r.cartographicToCartesian(n, Vs), Vs);
	M.typeOf.number.greaterThanOrEquals("value", Math.abs(Math.abs(k.angleBetween(i, o)) - Math.PI), .0125);
	const a = r.maximumRadius, s = r.minimumRadius, u = a * a;
	t._ellipticitySquared = (u - s * s) / u, t._ellipticity = Math.sqrt(t._ellipticitySquared), t._start = se.clone(e, t._start), t._start.height = 0, t._end = se.clone(n, t._end), t._end.height = 0, t._heading = function(t, e, n, r, i) {
		const o = Ws(t._ellipticity, n), a = Ws(t._ellipticity, i);
		return Math.atan2(q.negativePiToPi(r - e), a - o);
	}(t, e.longitude, e.latitude, n.longitude, n.latitude), t._distance = function(t, e, n, r, i, o, a) {
		const s = t._heading, u = o - r;
		let c;
		if (q.equalsEpsilon(Math.abs(s), q.PI_OVER_TWO, q.EPSILON8)) if (e === n) c = e * Math.cos(i) * q.negativePiToPi(u);
		else {
			const n = Math.sin(i);
			c = e * Math.cos(i) * q.negativePiToPi(u) / Math.sqrt(1 - t._ellipticitySquared * n * n);
		}
		else {
			const n = ks(t._ellipticity, e, i);
			c = (ks(t._ellipticity, e, a) - n) / Math.cos(s);
		}
		return Math.abs(c);
	}(t, r.maximumRadius, r.minimumRadius, e.longitude, e.latitude, n.longitude, n.latitude);
}
function Ys(t, e, n, r, i, o) {
	if (0 === n) return se.clone(t, o);
	const a = i * i;
	let s, u, c;
	if (Math.abs(q.PI_OVER_TWO - Math.abs(e)) > q.EPSILON8) if (u = function(t, e, n) {
		const r = t / n;
		if (0 === e) return r;
		const i = r * r, o = i * r, a = o * r, s = e * e, u = s * s, c = u * s, l = c * s, h = l * s, f = h * s, p = Math.sin(2 * r), d = Math.cos(2 * r), m = Math.sin(4 * r), y = Math.cos(4 * r), g = Math.sin(6 * r), w = Math.cos(6 * r), E = Math.sin(8 * r), O = Math.cos(8 * r), _ = Math.sin(10 * r);
		return r + r * s / 4 + 7 * r * u / 64 + 15 * r * c / 256 + 579 * r * l / 16384 + 1515 * r * h / 65536 + 16837 * r * f / 1048576 + (3 * r * u / 16 + 45 * r * c / 256 - r * (32 * i - 561) * l / 4096 - r * (232 * i - 1677) * h / 16384 + r * (399985 - 90560 * i + 512 * a) * f / 5242880) * d + (21 * r * c / 256 + 483 * r * l / 4096 - r * (224 * i - 1969) * h / 16384 - r * (33152 * i - 112599) * f / 1048576) * y + (151 * r * l / 4096 + 4681 * r * h / 65536 + 1479 * r * f / 16384 - 453 * o * f / 32768) * w + (1097 * r * h / 65536 + 42783 * r * f / 1048576) * O + 8011 * r * f / 1048576 * Math.cos(10 * r) + (3 * s / 8 + 3 * u / 16 + 213 * c / 2048 - 3 * i * c / 64 + 255 * l / 4096 - 33 * i * l / 512 + 20861 * h / 524288 - 33 * i * h / 512 + a * h / 1024 + 28273 * f / 1048576 - 471 * i * f / 8192 + 9 * a * f / 4096) * p + (21 * u / 256 + 21 * c / 256 + 533 * l / 8192 - 21 * i * l / 512 + 197 * h / 4096 - 315 * i * h / 4096 + 584039 * f / 16777216 - 12517 * i * f / 131072 + 7 * a * f / 2048) * m + (151 * c / 6144 + 151 * l / 4096 + 5019 * h / 131072 - 453 * i * h / 16384 + 26965 * f / 786432 - 8607 * i * f / 131072) * g + (1097 * l / 131072 + 1097 * h / 65536 + 225797 * f / 10485760 - 1097 * i * f / 65536) * E + (8011 * h / 2621440 + 8011 * f / 1048576) * _ + 293393 * f / 251658240 * Math.sin(12 * r);
	}(ks(i, r, t.latitude) + n * Math.cos(e), i, r), Math.abs(e) < q.EPSILON10) s = q.negativePiToPi(t.longitude);
	else {
		const n = Ws(i, t.latitude), r = Ws(i, u);
		c = Math.tan(e) * (r - n), s = q.negativePiToPi(t.longitude + c);
	}
	else {
		let o;
		if (u = t.latitude, 0 === i) o = r * Math.cos(t.latitude);
		else {
			const e = Math.sin(t.latitude);
			o = r * Math.cos(t.latitude) / Math.sqrt(1 - a * e * e);
		}
		c = n / o, s = e > 0 ? q.negativePiToPi(t.longitude + c) : q.negativePiToPi(t.longitude - c);
	}
	return N(o) ? (o.longitude = s, o.latitude = u, o.height = 0, o) : new se(s, u, 0);
}
var $s = class t {
	constructor(t, e, n) {
		const r = n ?? fe.default;
		this._ellipsoid = r, this._start = new se(), this._end = new se(), this._heading = void 0, this._distance = void 0, this._ellipticity = void 0, this._ellipticitySquared = void 0, N(t) && N(e) && Xs(this, t, e, r);
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	get surfaceDistance() {
		return M.defined("distance", this._distance), this._distance;
	}
	get start() {
		return this._start;
	}
	get end() {
		return this._end;
	}
	get heading() {
		return M.defined("distance", this._distance), this._heading;
	}
	static fromStartHeadingDistance(e, n, r, i, o) {
		M.defined("start", e), M.defined("heading", n), M.defined("distance", r), M.typeOf.number.greaterThan("distance", r, 0);
		const a = i ?? fe.default, s = a.maximumRadius, u = a.minimumRadius, c = s * s, l = u * u, h = Math.sqrt((c - l) / c), f = Ys(e, n = q.negativePiToPi(n), r, a.maximumRadius, h);
		return !N(o) || N(i) && !i.equals(o.ellipsoid) ? new t(e, f, a) : (o.setEndPoints(e, f), o);
	}
	setEndPoints(t, e) {
		M.defined("start", t), M.defined("end", e), Xs(this, t, e, this._ellipsoid);
	}
	interpolateUsingFraction(t, e) {
		return this.interpolateUsingSurfaceDistance(t * this._distance, e);
	}
	interpolateUsingSurfaceDistance(t, e) {
		if (M.typeOf.number("distance", t), !N(this._distance) || 0 === this._distance) throw new v("EllipsoidRhumbLine must have distinct start and end set.");
		return Ys(this._start, this._heading, t, this._ellipsoid.maximumRadius, this._ellipticity, e);
	}
	findIntersectionWithLongitude(t, e) {
		if (M.typeOf.number("intersectionLongitude", t), !N(this._distance) || 0 === this._distance) throw new v("EllipsoidRhumbLine must have distinct start and end set.");
		const n = this._ellipticity, r = this._heading, i = Math.abs(r), o = this._start;
		if (t = q.negativePiToPi(t), q.equalsEpsilon(Math.abs(t), Math.PI, q.EPSILON14) && (t = q.sign(o.longitude) * Math.PI), N(e) || (e = new se()), Math.abs(q.PI_OVER_TWO - i) <= q.EPSILON8) return e.longitude = t, e.latitude = o.latitude, e.height = 0, e;
		if (q.equalsEpsilon(Math.abs(q.PI_OVER_TWO - i), q.PI_OVER_TWO, q.EPSILON8)) {
			if (q.equalsEpsilon(t, o.longitude, q.EPSILON12)) return;
			return e.longitude = t, e.latitude = q.PI_OVER_TWO * q.sign(q.PI_OVER_TWO - r), e.height = 0, e;
		}
		const a = o.latitude, s = n * Math.sin(a), u = Math.tan(.5 * (q.PI_OVER_TWO + a)) * Math.exp((t - o.longitude) / Math.tan(r)), c = (1 + s) / (1 - s);
		let l, h = o.latitude;
		do {
			l = h;
			const t = n * Math.sin(l), e = (1 + t) / (1 - t);
			h = 2 * Math.atan(u * Math.pow(e / c, n / 2)) - q.PI_OVER_TWO;
		} while (!q.equalsEpsilon(h, l, q.EPSILON12));
		return e.longitude = t, e.latitude = h, e.height = 0, e;
	}
	findIntersectionWithLatitude(t, e) {
		if (M.typeOf.number("intersectionLatitude", t), !N(this._distance) || 0 === this._distance) throw new v("EllipsoidRhumbLine must have distinct start and end set.");
		const n = this._ellipticity, r = this._heading, i = this._start;
		if (q.equalsEpsilon(Math.abs(r), q.PI_OVER_TWO, q.EPSILON8)) return;
		const o = Ws(n, i.latitude), a = Ws(n, t), s = Math.tan(r) * (a - o), u = q.negativePiToPi(i.longitude + s);
		return N(e) ? (e.longitude = u, e.latitude = t, e.height = 0, e) : new se(u, t, 0);
	}
};
function Zs(t, e) {
	this.positions = N(t) ? t : [], this.holes = N(e) ? e : [];
}
function Qs(t, e, n, r, i) {
	let o;
	if (i === function(t, e, n, r) {
		let i = 0;
		for (let o = e, a = n - r; o < n; o += r) i += (t[a] - t[o]) * (t[o + 1] + t[a + 1]), a = o;
		return i;
	}(t, e, n, r) > 0) for (let a = e; a < n; a += r) o = Eu(a / r | 0, t[a], t[a + 1], o);
	else for (let a = n - r; a >= e; a -= r) o = Eu(a / r | 0, t[a], t[a + 1], o);
	return o && pu(o, o.next) && (Ou(o), o = o.next), o;
}
function Ks(t, e) {
	if (!t) return t;
	e || (e = t);
	let n, r = t;
	do
		if (n = !1, r.steiner || !pu(r, r.next) && 0 !== fu(r.prev, r, r.next)) r = r.next;
		else {
			if (Ou(r), r = e = r.prev, r === r.next) break;
			n = !0;
		}
	while (n || r !== e);
	return e;
}
function Js(t, e, n, r, i, o, a) {
	if (!t) return;
	!a && o && function(t, e, n, r) {
		let i = t;
		do
			0 === i.z && (i.z = su(i.x, i.y, e, n, r)), i.prevZ = i.prev, i.nextZ = i.next, i = i.next;
		while (i !== t);
		i.prevZ.nextZ = null, i.prevZ = null, function(t) {
			let e, n = 1;
			do {
				let r, i = t;
				t = null;
				let o = null;
				for (e = 0; i;) {
					e++;
					let a = i, s = 0;
					for (let t = 0; t < n && (s++, a = a.nextZ, a); t++);
					let u = n;
					for (; s > 0 || u > 0 && a;) 0 !== s && (0 === u || !a || i.z <= a.z) ? (r = i, i = i.nextZ, s--) : (r = a, a = a.nextZ, u--), o ? o.nextZ = r : t = r, r.prevZ = o, o = r;
					i = a;
				}
				o.nextZ = null, n *= 2;
			} while (e > 1);
		}(i);
	}(t, r, i, o);
	let s = t;
	for (; t.prev !== t.next;) {
		const u = t.prev, c = t.next;
		if (o ? eu(t, r, i, o) : tu(t)) e.push(u.i, t.i, c.i), Ou(t), t = c.next, s = c.next;
		else if ((t = c) === s) {
			a ? 1 === a ? Js(t = nu(Ks(t), e), e, n, r, i, o, 2) : 2 === a && ru(t, e, n, r, i, o) : Js(Ks(t), e, n, r, i, o, 1);
			break;
		}
	}
}
function tu(t) {
	const e = t.prev, n = t, r = t.next;
	if (fu(e, n, r) >= 0) return !1;
	const i = e.x, o = n.x, a = r.x, s = e.y, u = n.y, c = r.y, l = Math.min(i, o, a), h = Math.min(s, u, c), f = Math.max(i, o, a), p = Math.max(s, u, c);
	let d = r.next;
	for (; d !== e;) {
		if (d.x >= l && d.x <= f && d.y >= h && d.y <= p && lu(i, s, o, u, a, c, d.x, d.y) && fu(d.prev, d, d.next) >= 0) return !1;
		d = d.next;
	}
	return !0;
}
function eu(t, e, n, r) {
	const i = t.prev, o = t, a = t.next;
	if (fu(i, o, a) >= 0) return !1;
	const s = i.x, u = o.x, c = a.x, l = i.y, h = o.y, f = a.y, p = Math.min(s, u, c), d = Math.min(l, h, f), m = Math.max(s, u, c), y = Math.max(l, h, f), g = su(p, d, e, n, r), w = su(m, y, e, n, r);
	let E = t.prevZ, O = t.nextZ;
	for (; E && E.z >= g && O && O.z <= w;) {
		if (E.x >= p && E.x <= m && E.y >= d && E.y <= y && E !== i && E !== a && lu(s, l, u, h, c, f, E.x, E.y) && fu(E.prev, E, E.next) >= 0) return !1;
		if (E = E.prevZ, O.x >= p && O.x <= m && O.y >= d && O.y <= y && O !== i && O !== a && lu(s, l, u, h, c, f, O.x, O.y) && fu(O.prev, O, O.next) >= 0) return !1;
		O = O.nextZ;
	}
	for (; E && E.z >= g;) {
		if (E.x >= p && E.x <= m && E.y >= d && E.y <= y && E !== i && E !== a && lu(s, l, u, h, c, f, E.x, E.y) && fu(E.prev, E, E.next) >= 0) return !1;
		E = E.prevZ;
	}
	for (; O && O.z <= w;) {
		if (O.x >= p && O.x <= m && O.y >= d && O.y <= y && O !== i && O !== a && lu(s, l, u, h, c, f, O.x, O.y) && fu(O.prev, O, O.next) >= 0) return !1;
		O = O.nextZ;
	}
	return !0;
}
function nu(t, e) {
	let n = t;
	do {
		const r = n.prev, i = n.next.next;
		!pu(r, i) && du(r, n, n.next, i) && gu(r, i) && gu(i, r) && (e.push(r.i, n.i, i.i), Ou(n), Ou(n.next), n = t = i), n = n.next;
	} while (n !== t);
	return Ks(n);
}
function ru(t, e, n, r, i, o) {
	let a = t;
	do {
		let t = a.next.next;
		for (; t !== a.prev;) {
			if (a.i !== t.i && hu(a, t)) {
				let s = wu(a, t);
				a = Ks(a, a.next), s = Ks(s, s.next), Js(a, e, n, r, i, o, 0), Js(s, e, n, r, i, o, 0);
				return;
			}
			t = t.next;
		}
		a = a.next;
	} while (a !== t);
}
function iu(t, e) {
	let n = t.x - e.x;
	return 0 === n && (n = t.y - e.y, 0 === n && (n = (t.next.y - t.y) / (t.next.x - t.x) - (e.next.y - e.y) / (e.next.x - e.x))), n;
}
function ou(t, e) {
	const n = function(t, e) {
		let n = e;
		const r = t.x, i = t.y;
		let o, a = -1 / 0;
		if (pu(t, n)) return n;
		do {
			if (pu(t, n.next)) return n.next;
			if (i <= n.y && i >= n.next.y && n.next.y !== n.y) {
				const t = n.x + (i - n.y) * (n.next.x - n.x) / (n.next.y - n.y);
				if (t <= r && t > a && (a = t, o = n.x < n.next.x ? n : n.next, t === r)) return o;
			}
			n = n.next;
		} while (n !== e);
		if (!o) return null;
		const s = o, u = o.x, c = o.y;
		let l = 1 / 0;
		n = o;
		do {
			if (r >= n.x && n.x >= u && r !== n.x && cu(i < c ? r : a, i, u, c, i < c ? a : r, i, n.x, n.y)) {
				const e = Math.abs(i - n.y) / (r - n.x);
				gu(n, t) && (e < l || e === l && (n.x > o.x || n.x === o.x && au(o, n))) && (o = n, l = e);
			}
			n = n.next;
		} while (n !== s);
		return o;
	}(t, e);
	if (!n) return e;
	const r = wu(n, t);
	return Ks(r, r.next), Ks(n, n.next);
}
function au(t, e) {
	return fu(t.prev, t, e.prev) < 0 && fu(e.next, t, t.next) < 0;
}
function su(t, e, n, r, i) {
	return (t = 1431655765 & ((t = 858993459 & ((t = 252645135 & ((t = 16711935 & ((t = (t - n) * i | 0) | t << 8)) | t << 4)) | t << 2)) | t << 1)) | (e = 1431655765 & ((e = 858993459 & ((e = 252645135 & ((e = 16711935 & ((e = (e - r) * i | 0) | e << 8)) | e << 4)) | e << 2)) | e << 1)) << 1;
}
function uu(t) {
	let e = t, n = t;
	do
		(e.x < n.x || e.x === n.x && e.y < n.y) && (n = e), e = e.next;
	while (e !== t);
	return n;
}
function cu(t, e, n, r, i, o, a, s) {
	return (i - a) * (e - s) >= (t - a) * (o - s) && (t - a) * (r - s) >= (n - a) * (e - s) && (n - a) * (o - s) >= (i - a) * (r - s);
}
function lu(t, e, n, r, i, o, a, s) {
	return !(t === a && e === s) && cu(t, e, n, r, i, o, a, s);
}
function hu(t, e) {
	return t.next.i !== e.i && t.prev.i !== e.i && !function(t, e) {
		let n = t;
		do {
			if (n.i !== t.i && n.next.i !== t.i && n.i !== e.i && n.next.i !== e.i && du(n, n.next, t, e)) return !0;
			n = n.next;
		} while (n !== t);
		return !1;
	}(t, e) && (gu(t, e) && gu(e, t) && function(t, e) {
		let n = t, r = !1;
		const i = (t.x + e.x) / 2, o = (t.y + e.y) / 2;
		do
			n.y > o != n.next.y > o && n.next.y !== n.y && i < (n.next.x - n.x) * (o - n.y) / (n.next.y - n.y) + n.x && (r = !r), n = n.next;
		while (n !== t);
		return r;
	}(t, e) && (fu(t.prev, t, e.prev) || fu(t, e.prev, e)) || pu(t, e) && fu(t.prev, t, t.next) > 0 && fu(e.prev, e, e.next) > 0);
}
function fu(t, e, n) {
	return (e.y - t.y) * (n.x - e.x) - (e.x - t.x) * (n.y - e.y);
}
function pu(t, e) {
	return t.x === e.x && t.y === e.y;
}
function du(t, e, n, r) {
	const i = yu(fu(t, e, n)), o = yu(fu(t, e, r)), a = yu(fu(n, r, t)), s = yu(fu(n, r, e));
	return i !== o && a !== s || !(0 !== i || !mu(t, n, e)) || !(0 !== o || !mu(t, r, e)) || !(0 !== a || !mu(n, t, r)) || !(0 !== s || !mu(n, e, r));
}
function mu(t, e, n) {
	return e.x <= Math.max(t.x, n.x) && e.x >= Math.min(t.x, n.x) && e.y <= Math.max(t.y, n.y) && e.y >= Math.min(t.y, n.y);
}
function yu(t) {
	return t > 0 ? 1 : t < 0 ? -1 : 0;
}
function gu(t, e) {
	return fu(t.prev, t, t.next) < 0 ? fu(t, e, t.next) >= 0 && fu(t, t.prev, e) >= 0 : fu(t, e, t.prev) < 0 || fu(t, t.next, e) < 0;
}
function wu(t, e) {
	const n = _u(t.i, t.x, t.y), r = _u(e.i, e.x, e.y), i = t.next, o = e.prev;
	return t.next = e, e.prev = t, n.next = i, i.prev = n, r.next = n, n.prev = r, o.next = r, r.prev = o, r;
}
function Eu(t, e, n, r) {
	const i = _u(t, e, n);
	return r ? (i.next = r.next, i.prev = r, r.next.prev = i, r.next = i) : (i.prev = i, i.next = i), i;
}
function Ou(t) {
	t.next.prev = t.prev, t.prev.next = t.next, t.prevZ && (t.prevZ.nextZ = t.nextZ), t.nextZ && (t.nextZ.prevZ = t.prevZ);
}
function _u(t, e, n) {
	return {
		i: t,
		x: e,
		y: n,
		prev: null,
		next: null,
		z: 0,
		prevZ: null,
		nextZ: null,
		steiner: !1
	};
}
const bu = {
	CLOCKWISE: Q.CW,
	COUNTER_CLOCKWISE: Q.CCW,
	validate: function(t) {
		return t === bu.CLOCKWISE || t === bu.COUNTER_CLOCKWISE;
	}
};
Object.freeze(bu);
const Tu = new k(), xu = new k(), Au = {
	computeArea2D: function(t) {
		M.defined("positions", t), M.typeOf.number.greaterThanOrEquals("positions.length", t.length, 3);
		const e = t.length;
		let n = 0;
		for (let r = e - 1, i = 0; i < e; r = i++) {
			const e = t[r], o = t[i];
			n += e.x * o.y - o.x * e.y;
		}
		return .5 * n;
	},
	computeWindingOrder2D: function(t) {
		return Au.computeArea2D(t) > 0 ? bu.COUNTER_CLOCKWISE : bu.CLOCKWISE;
	},
	triangulate: function(t, e) {
		return M.defined("positions", t), function(t, e, n = 2) {
			const r = e && e.length, i = r ? e[0] * n : t.length;
			let o = Qs(t, 0, i, n, !0);
			const a = [];
			if (!o || o.next === o.prev) return a;
			let s, u, c;
			if (r && (o = function(t, e, n, r) {
				const i = [];
				for (let o = 0, a = e.length; o < a; o++) {
					const n = Qs(t, e[o] * r, o < a - 1 ? e[o + 1] * r : t.length, r, !1);
					n === n.next && (n.steiner = !0), i.push(uu(n));
				}
				i.sort(iu);
				for (let o = 0; o < i.length; o++) n = ou(i[o], n);
				return n;
			}(t, e, o, n)), t.length > 80 * n) {
				s = t[0], u = t[1];
				let e = s, r = u;
				for (let o = n; o < i; o += n) {
					const n = t[o], i = t[o + 1];
					n < s && (s = n), i < u && (u = i), n > e && (e = n), i > r && (r = i);
				}
				c = Math.max(e - s, r - u), c = 0 !== c ? 32767 / c : 0;
			}
			return Js(o, a, n, s, u, c, 0), a;
		}(D.packArray(t), e, 2);
	}
}, Ru = new k(), Su = new k(), Iu = new k(), Nu = new k(), vu = new k(), Mu = new k(), Pu = new k(), Cu = new D(), qu = new D(), Lu = new D(), Uu = new D();
Au.computeSubdivision = function(t, e, n, r, i) {
	i = i ?? q.RADIANS_PER_DEGREE;
	const o = N(r);
	M.typeOf.object("ellipsoid", t), M.defined("positions", e), M.defined("indices", n), M.typeOf.number.greaterThanOrEquals("indices.length", n.length, 3), M.typeOf.number.equals("indices.length % 3", "0", n.length % 3, 0), M.typeOf.number.greaterThan("granularity", i, 0);
	const a = n.slice(0);
	let s;
	const u = e.length, c = new Array(3 * u), l = new Array(2 * u);
	let h = 0, f = 0;
	for (s = 0; s < u; s++) {
		const t = e[s];
		if (c[h++] = t.x, c[h++] = t.y, c[h++] = t.z, o) {
			const t = r[s];
			l[f++] = t.x, l[f++] = t.y;
		}
	}
	const p = [], d = {}, m = t.maximumRadius, y = q.chordLength(i, m), g = y * y;
	for (; a.length > 0;) {
		const t = a.pop(), e = a.pop(), n = a.pop(), r = k.fromArray(c, 3 * n, Ru), i = k.fromArray(c, 3 * e, Su), u = k.fromArray(c, 3 * t, Iu);
		let h, f, y;
		o && (h = D.fromArray(l, 2 * n, Cu), f = D.fromArray(l, 2 * e, qu), y = D.fromArray(l, 2 * t, Lu));
		const w = k.multiplyByScalar(k.normalize(r, Nu), m, Nu), E = k.multiplyByScalar(k.normalize(i, vu), m, vu), O = k.multiplyByScalar(k.normalize(u, Mu), m, Mu), _ = k.magnitudeSquared(k.subtract(w, E, Pu)), b = k.magnitudeSquared(k.subtract(E, O, Pu)), T = k.magnitudeSquared(k.subtract(O, w, Pu)), x = Math.max(_, b, T);
		let A, R, S;
		x > g ? _ === x ? (A = `${Math.min(n, e)} ${Math.max(n, e)}`, s = d[A], N(s) || (R = k.add(r, i, Pu), k.multiplyByScalar(R, .5, R), c.push(R.x, R.y, R.z), s = c.length / 3 - 1, d[A] = s, o && (S = D.add(h, f, Uu), D.multiplyByScalar(S, .5, S), l.push(S.x, S.y))), a.push(n, s, t), a.push(s, e, t)) : b === x ? (A = `${Math.min(e, t)} ${Math.max(e, t)}`, s = d[A], N(s) || (R = k.add(i, u, Pu), k.multiplyByScalar(R, .5, R), c.push(R.x, R.y, R.z), s = c.length / 3 - 1, d[A] = s, o && (S = D.add(f, y, Uu), D.multiplyByScalar(S, .5, S), l.push(S.x, S.y))), a.push(e, s, n), a.push(s, t, n)) : T === x && (A = `${Math.min(t, n)} ${Math.max(t, n)}`, s = d[A], N(s) || (R = k.add(u, r, Pu), k.multiplyByScalar(R, .5, R), c.push(R.x, R.y, R.z), s = c.length / 3 - 1, d[A] = s, o && (S = D.add(y, h, Uu), D.multiplyByScalar(S, .5, S), l.push(S.x, S.y))), a.push(t, s, e), a.push(s, n, e)) : (p.push(n), p.push(e), p.push(t));
	}
	const w = {
		attributes: { position: new Dr({
			componentDatatype: K.DOUBLE,
			componentsPerAttribute: 3,
			values: c
		}) },
		indices: p,
		primitiveType: Ar.TRIANGLES
	};
	return o && (w.attributes.st = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 2,
		values: l
	})), new Rr(w);
};
const Du = new se(), zu = new se(), ju = new se(), Fu = new se();
function Bu() {
	this._array = [], this._offset = 0, this._length = 0;
}
Au.computeRhumbLineSubdivision = function(t, e, n, r, i) {
	i = i ?? q.RADIANS_PER_DEGREE;
	const o = N(r);
	M.typeOf.object("ellipsoid", t), M.defined("positions", e), M.defined("indices", n), M.typeOf.number.greaterThanOrEquals("indices.length", n.length, 3), M.typeOf.number.equals("indices.length % 3", "0", n.length % 3, 0), M.typeOf.number.greaterThan("granularity", i, 0);
	const a = n.slice(0);
	let s;
	const u = e.length, c = new Array(3 * u), l = new Array(2 * u);
	let h = 0, f = 0;
	for (s = 0; s < u; s++) {
		const t = e[s];
		if (c[h++] = t.x, c[h++] = t.y, c[h++] = t.z, o) {
			const t = r[s];
			l[f++] = t.x, l[f++] = t.y;
		}
	}
	const p = [], d = {}, m = t.maximumRadius, y = q.chordLength(i, m), g = new $s(void 0, void 0, t), w = new $s(void 0, void 0, t), E = new $s(void 0, void 0, t);
	for (; a.length > 0;) {
		const e = a.pop(), n = a.pop(), r = a.pop(), i = k.fromArray(c, 3 * r, Ru), u = k.fromArray(c, 3 * n, Su), h = k.fromArray(c, 3 * e, Iu);
		let f, m, O;
		o && (f = D.fromArray(l, 2 * r, Cu), m = D.fromArray(l, 2 * n, qu), O = D.fromArray(l, 2 * e, Lu));
		const _ = t.cartesianToCartographic(i, Du), b = t.cartesianToCartographic(u, zu), T = t.cartesianToCartographic(h, ju);
		g.setEndPoints(_, b);
		const x = g.surfaceDistance;
		w.setEndPoints(b, T);
		const A = w.surfaceDistance;
		E.setEndPoints(T, _);
		const R = E.surfaceDistance, S = Math.max(x, A, R);
		let I, v, M, P, C;
		S > y ? x === S ? (I = `${Math.min(r, n)} ${Math.max(r, n)}`, s = d[I], N(s) || (v = g.interpolateUsingFraction(.5, Fu), M = .5 * (_.height + b.height), P = k.fromRadians(v.longitude, v.latitude, M, t, Pu), c.push(P.x, P.y, P.z), s = c.length / 3 - 1, d[I] = s, o && (C = D.add(f, m, Uu), D.multiplyByScalar(C, .5, C), l.push(C.x, C.y))), a.push(r, s, e), a.push(s, n, e)) : A === S ? (I = `${Math.min(n, e)} ${Math.max(n, e)}`, s = d[I], N(s) || (v = w.interpolateUsingFraction(.5, Fu), M = .5 * (b.height + T.height), P = k.fromRadians(v.longitude, v.latitude, M, t, Pu), c.push(P.x, P.y, P.z), s = c.length / 3 - 1, d[I] = s, o && (C = D.add(m, O, Uu), D.multiplyByScalar(C, .5, C), l.push(C.x, C.y))), a.push(n, s, r), a.push(s, e, r)) : R === S && (I = `${Math.min(e, r)} ${Math.max(e, r)}`, s = d[I], N(s) || (v = E.interpolateUsingFraction(.5, Fu), M = .5 * (T.height + _.height), P = k.fromRadians(v.longitude, v.latitude, M, t, Pu), c.push(P.x, P.y, P.z), s = c.length / 3 - 1, d[I] = s, o && (C = D.add(O, f, Uu), D.multiplyByScalar(C, .5, C), l.push(C.x, C.y))), a.push(e, s, n), a.push(s, r, n)) : (p.push(r), p.push(n), p.push(e));
	}
	const O = {
		attributes: { position: new Dr({
			componentDatatype: K.DOUBLE,
			componentsPerAttribute: 3,
			values: c
		}) },
		indices: p,
		primitiveType: Ar.TRIANGLES
	};
	return o && (O.attributes.st = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 2,
		values: l
	})), new Rr(O);
}, Au.scaleToGeodeticHeight = function(t, e, n, r) {
	n = n ?? fe.default;
	let i = Tu, o = xu;
	if (e = e ?? 0, r = r ?? !0, N(t)) {
		const a = t.length;
		for (let s = 0; s < a; s += 3) k.fromArray(t, s, o), r && (o = n.scaleToGeodeticSurface(o, o)), 0 !== e && (i = n.geodeticSurfaceNormal(o, i), k.multiplyByScalar(i, e, i), k.add(o, i, o)), t[s] = o.x, t[s + 1] = o.y, t[s + 2] = o.z;
	}
	return t;
}, Object.defineProperties(Bu.prototype, { length: { get: function() {
	return this._length;
} } }), Bu.prototype.enqueue = function(t) {
	this._array.push(t), this._length++;
}, Bu.prototype.dequeue = function() {
	if (0 === this._length) return;
	const t = this._array;
	let e = this._offset;
	const n = t[e];
	return t[e] = void 0, e++, e > 10 && 2 * e > t.length && (this._array = t.slice(e), e = 0), this._offset = e, this._length--, n;
}, Bu.prototype.peek = function() {
	if (0 !== this._length) return this._array[this._offset];
}, Bu.prototype.contains = function(t) {
	return -1 !== this._array.indexOf(t);
}, Bu.prototype.clear = function() {
	this._array.length = this._offset = this._length = 0;
}, Bu.prototype.sort = function(t) {
	this._offset > 0 && (this._array = this._array.slice(this._offset), this._offset = 0), this._array.sort(t);
};
const Gu = {
	computeHierarchyPackedLength: function(t, e) {
		let n = 0;
		const r = [t];
		for (; r.length > 0;) {
			const t = r.pop();
			if (!N(t)) continue;
			n += 2;
			const i = t.positions, o = t.holes;
			if (N(i) && i.length > 0 && (n += i.length * e.packedLength), N(o)) {
				const t = o.length;
				for (let e = 0; e < t; ++e) r.push(o[e]);
			}
		}
		return n;
	},
	packPolygonHierarchy: function(t, e, n, r) {
		const i = [t];
		for (; i.length > 0;) {
			const t = i.pop();
			if (!N(t)) continue;
			const o = t.positions, a = t.holes;
			if (e[n++] = N(o) ? o.length : 0, e[n++] = N(a) ? a.length : 0, N(o)) {
				const t = o.length;
				for (let i = 0; i < t; ++i, n += r.packedLength) r.pack(o[i], e, n);
			}
			if (N(a)) {
				const t = a.length;
				for (let e = 0; e < t; ++e) i.push(a[e]);
			}
		}
		return n;
	},
	unpackPolygonHierarchy: function(t, e, n) {
		const r = t[e++], i = t[e++], o = new Array(r), a = i > 0 ? new Array(i) : void 0;
		for (let s = 0; s < r; ++s, e += n.packedLength) o[s] = n.unpack(t, e);
		for (let s = 0; s < i; ++s) a[s] = Gu.unpackPolygonHierarchy(t, e, n), e = a[s].startingIndex, delete a[s].startingIndex;
		return {
			positions: o,
			holes: a,
			startingIndex: e
		};
	}
}, ku = new D();
function Wu(t, e, n, r) {
	return D.subtract(e, t, ku), D.multiplyByScalar(ku, n / r, ku), D.add(t, ku, ku), [ku.x, ku.y];
}
const Hu = new k();
function Vu(t, e, n, r) {
	return k.subtract(e, t, Hu), k.multiplyByScalar(Hu, n / r, Hu), k.add(t, Hu, Hu), [
		Hu.x,
		Hu.y,
		Hu.z
	];
}
Gu.subdivideLineCount = function(t, e, n) {
	const r = k.distance(t, e) / n, i = Math.max(0, Math.ceil(q.log2(r)));
	return Math.pow(2, i);
};
const Xu = new se(), Yu = new se(), $u = new se(), Zu = new k(), Qu = new $s();
Gu.subdivideRhumbLineCount = function(t, e, n, r) {
	const a = new $s(t.cartesianToCartographic(e, Xu), t.cartesianToCartographic(n, Yu), t).surfaceDistance / r, s = Math.max(0, Math.ceil(q.log2(a)));
	return Math.pow(2, s);
}, Gu.subdivideTexcoordLine = function(t, e, n, r, i, o) {
	const a = Gu.subdivideLineCount(n, r, i), s = D.distance(t, e), u = s / a, c = o;
	c.length = 2 * a;
	let l = 0;
	for (let h = 0; h < a; h++) {
		const n = Wu(t, e, h * u, s);
		c[l++] = n[0], c[l++] = n[1];
	}
	return c;
}, Gu.subdivideLine = function(t, e, n, r) {
	const i = Gu.subdivideLineCount(t, e, n), o = k.distance(t, e), a = o / i;
	N(r) || (r = []);
	const s = r;
	s.length = 3 * i;
	let u = 0;
	for (let c = 0; c < i; c++) {
		const n = Vu(t, e, c * a, o);
		s[u++] = n[0], s[u++] = n[1], s[u++] = n[2];
	}
	return s;
}, Gu.subdivideTexcoordRhumbLine = function(t, e, n, r, i, o, a) {
	const s = n.cartesianToCartographic(r, Xu), u = n.cartesianToCartographic(i, Yu);
	Qu.setEndPoints(s, u);
	const c = Qu.surfaceDistance / o, l = Math.max(0, Math.ceil(q.log2(c))), h = Math.pow(2, l), f = D.distance(t, e), p = f / h, d = a;
	d.length = 2 * h;
	let m = 0;
	for (let y = 0; y < h; y++) {
		const n = Wu(t, e, y * p, f);
		d[m++] = n[0], d[m++] = n[1];
	}
	return d;
}, Gu.subdivideRhumbLine = function(t, e, n, r, i) {
	const s = new $s(t.cartesianToCartographic(e, Xu), t.cartesianToCartographic(n, Yu), t);
	if (N(i) || (i = []), s.surfaceDistance <= r) return i.length = 3, i[0] = e.x, i[1] = e.y, i[2] = e.z, i;
	const u = s.surfaceDistance / r, c = Math.max(0, Math.ceil(q.log2(u))), l = Math.pow(2, c), h = s.surfaceDistance / l, f = i;
	f.length = 3 * l;
	let p = 0;
	for (let d = 0; d < l; d++) {
		const e = s.interpolateUsingSurfaceDistance(d * h, $u), n = t.cartographicToCartesian(e, Zu);
		f[p++] = n.x, f[p++] = n.y, f[p++] = n.z;
	}
	return f;
};
const Ku = new k(), Ju = new k(), tc = new k(), ec = new k();
Gu.scaleToGeodeticHeightExtruded = function(t, e, n, r, i) {
	r = r ?? fe.default;
	const o = Ku;
	let a = Ju;
	const s = tc;
	let u = ec;
	if (N(t) && N(t.attributes) && N(t.attributes.position)) {
		const c = t.attributes.position.values, l = c.length / 2;
		for (let t = 0; t < l; t += 3) k.fromArray(c, t, s), r.geodeticSurfaceNormal(s, o), u = r.scaleToGeodeticSurface(s, u), a = k.multiplyByScalar(o, n, a), a = k.add(u, a, a), c[t + l] = a.x, c[t + 1 + l] = a.y, c[t + 2 + l] = a.z, i && (u = k.clone(s, u)), a = k.multiplyByScalar(o, e, a), a = k.add(u, a, a), c[t] = a.x, c[t + 1] = a.y, c[t + 2] = a.z;
	}
	return t;
}, Gu.polygonOutlinesFromHierarchy = function(t, e, n) {
	const r = [], i = new Bu();
	let o, a, s;
	for (i.enqueue(t); 0 !== i.length;) {
		const t = i.dequeue();
		let u = t.positions;
		if (e) for (s = u.length, o = 0; o < s; o++) n.scaleToGeodeticSurface(u[o], u[o]);
		if (u = Pa(u, k.equalsEpsilon, !0), u.length < 3) continue;
		const c = t.holes ? t.holes.length : 0;
		for (o = 0; o < c; o++) {
			const u = t.holes[o];
			let c = u.positions;
			if (e) for (s = c.length, a = 0; a < s; ++a) n.scaleToGeodeticSurface(c[a], c[a]);
			if (c = Pa(c, k.equalsEpsilon, !0), c.length < 3) continue;
			r.push(c);
			let l = 0;
			for (N(u.holes) && (l = u.holes.length), a = 0; a < l; a++) i.enqueue(u.holes[a]);
		}
		r.push(u);
	}
	return r;
};
const nc = new se();
function rc(t, e, n, r) {
	if (r === I.RHUMB) return function(t, e, n) {
		const r = n.cartesianToCartographic(t, Xu), i = n.cartesianToCartographic(e, Yu);
		if (Math.sign(r.latitude) === Math.sign(i.latitude)) return;
		Qu.setEndPoints(r, i);
		const o = Qu.findIntersectionWithLatitude(0, nc);
		if (!N(o)) return;
		let a = Math.min(r.longitude, i.longitude), s = Math.max(r.longitude, i.longitude);
		if (Math.abs(s - a) > q.PI) {
			const t = a;
			a = s, s = t;
		}
		return o.longitude < a || o.longitude > s ? void 0 : n.cartographicToCartesian(o);
	}(t, e, n);
	const i = ti.lineSegmentPlane(t, e, zi.ORIGIN_XY_PLANE);
	return N(i) ? n.scaleToGeodeticSurface(i, i) : void 0;
}
const ic = new se();
function oc(t, e, n) {
	const r = [];
	let i, o, a, s, u, c = 0;
	for (; c < t.length;) {
		i = t[c], o = t[(c + 1) % t.length], a = q.sign(i.z), s = q.sign(o.z);
		const l = (t) => e.cartesianToCartographic(t, ic).longitude;
		if (0 === a) r.push({
			position: c,
			type: a,
			visited: !1,
			next: s,
			theta: l(i)
		});
		else if (0 !== s) {
			if (u = rc(i, o, e, n), ++c, !N(u)) continue;
			t.splice(c, 0, u), r.push({
				position: c,
				type: a,
				visited: !1,
				next: s,
				theta: l(u)
			});
		}
		++c;
	}
	return r;
}
function ac(t, e, n, r, i, o, a) {
	const s = [];
	let u = o;
	const c = (t) => (e) => e.position === t, l = [];
	do {
		const t = n[u];
		s.push(t);
		const e = r.findIndex(c(u)), i = r[e];
		if (!N(i)) {
			++u;
			continue;
		}
		const { visited: h, type: f, next: p } = i;
		if (i.visited = !0, 0 === f) {
			if (0 === p) {
				const t = r[e - (a ? 1 : -1)];
				if (t?.position !== u + 1) {
					++u;
					continue;
				}
				t.visited = !0;
			}
			if (!h && a && p > 0 || o === u && !a && p < 0) {
				++u;
				continue;
			}
		}
		if (!(a ? f >= 0 : f <= 0)) {
			++u;
			continue;
		}
		h || l.push(u);
		const d = r[e + (a ? 1 : -1)];
		N(d) ? u = d.position : ++u;
	} while (u < n.length && u >= 0 && u !== o && s.length < n.length);
	t.splice(e, i, s);
	for (const h of l) e = ac(t, e + 1, n, r, 0, h, !a);
	return e;
}
Gu.splitPolygonsOnEquator = function(t, e, n, r) {
	N(r) || (r = []), r.splice(0, 0, ...t), r.length = t.length;
	let i = 0;
	for (; i < r.length;) {
		const t = r[i], o = t.slice();
		if (t.length < 3) {
			r[i] = o, ++i;
			continue;
		}
		const a = oc(o, e, n);
		o.length === t.length || a.length <= 1 ? (r[i] = o, ++i) : (a.sort((t, e) => t.theta - e.theta), i = ac(r, i, o, a, 1, 0, o[0].z >= 0));
	}
	return r;
}, Gu.polygonsFromHierarchy = function(t, e, n, r, i, o) {
	const a = [], s = [], u = new Bu();
	u.enqueue(t);
	let c = N(o);
	for (; 0 !== u.length;) {
		const t = u.dequeue();
		let l = t.positions;
		const h = t.holes;
		let f, p;
		if (r) for (p = l.length, f = 0; f < p; f++) i.scaleToGeodeticSurface(l[f], l[f]);
		if (e || (l = Pa(l, k.equalsEpsilon, !0)), l.length < 3) continue;
		let d = n(l);
		if (!N(d)) continue;
		const m = [];
		let y = Au.computeWindingOrder2D(d);
		if (y === bu.CLOCKWISE && (d.reverse(), l = l.slice().reverse()), c) {
			c = !1;
			let t = [l];
			if (t = o(t, t), t.length > 1) {
				for (const e of t) u.enqueue(new Zs(e, h));
				continue;
			}
		}
		let g = l.slice();
		const w = N(h) ? h.length : 0, E = [];
		let O;
		for (f = 0; f < w; f++) {
			const t = h[f];
			let o = t.positions;
			if (r) for (p = o.length, O = 0; O < p; ++O) i.scaleToGeodeticSurface(o[O], o[O]);
			if (e || (o = Pa(o, k.equalsEpsilon, !0)), o.length < 3) continue;
			const a = n(o);
			if (!N(a)) continue;
			y = Au.computeWindingOrder2D(a), y === bu.CLOCKWISE && (a.reverse(), o = o.slice().reverse()), E.push(o), m.push(g.length), g = g.concat(o), d = d.concat(a);
			let s = 0;
			for (N(t.holes) && (s = t.holes.length), O = 0; O < s; O++) u.enqueue(t.holes[O]);
		}
		a.push({
			outerRing: l,
			holes: E
		}), s.push({
			positions: g,
			positions2D: d,
			holes: m
		});
	}
	return {
		hierarchy: a,
		polygons: s
	};
};
const sc = new D(), uc = new k(), cc = new xe(), lc = new dt();
Gu.computeBoundingRectangle = function(t, e, n, r, i) {
	const o = xe.fromAxisAngle(t, r, cc), a = dt.fromQuaternion(o, lc);
	let s = Number.POSITIVE_INFINITY, u = Number.NEGATIVE_INFINITY, c = Number.POSITIVE_INFINITY, l = Number.NEGATIVE_INFINITY;
	const h = n.length;
	for (let f = 0; f < h; ++f) {
		const t = k.clone(n[f], uc);
		dt.multiplyByVector(a, t, t);
		const r = e(t, sc);
		N(r) && (s = Math.min(s, r.x), u = Math.max(u, r.x), c = Math.min(c, r.y), l = Math.max(l, r.y));
	}
	return i.x = s, i.y = c, i.width = u - s, i.height = l - c, i;
}, Gu.createGeometryFromPositions = function(t, e, n, r, i, o, a) {
	let s = Au.triangulate(e.positions2D, e.holes);
	s.length < 3 && (s = [
		0,
		1,
		2
	]);
	const u = e.positions, c = N(n), l = c ? n.positions : void 0;
	if (i) {
		const t = u.length, e = new Array(3 * t);
		let n = 0;
		for (let o = 0; o < t; o++) {
			const t = u[o];
			e[n++] = t.x, e[n++] = t.y, e[n++] = t.z;
		}
		const r = {
			attributes: { position: new Dr({
				componentDatatype: K.DOUBLE,
				componentsPerAttribute: 3,
				values: e
			}) },
			indices: s,
			primitiveType: Ar.TRIANGLES
		};
		c && (r.attributes.st = new Dr({
			componentDatatype: K.FLOAT,
			componentsPerAttribute: 2,
			values: D.packArray(l)
		}));
		const i = new Rr(r);
		return o.normal ? Fi.computeNormal(i) : i;
	}
	return a === I.GEODESIC ? Au.computeSubdivision(t, u, s, l, r) : a === I.RHUMB ? Au.computeRhumbLineSubdivision(t, u, s, l, r) : void 0;
};
const hc = [], fc = [], pc = new k(), dc = new k();
Gu.computeWallGeometry = function(t, e, n, r, i, o) {
	let a, s, u, c, l, h, f, p, d, m = t.length, y = 0, g = 0;
	const w = N(e), E = w ? e.positions : void 0;
	if (i) for (s = 3 * m * 2, a = new Array(2 * s), w && (d = 2 * m * 2, p = new Array(2 * d)), u = 0; u < m; u++) c = t[u], l = t[(u + 1) % m], a[y] = a[y + s] = c.x, ++y, a[y] = a[y + s] = c.y, ++y, a[y] = a[y + s] = c.z, ++y, a[y] = a[y + s] = l.x, ++y, a[y] = a[y + s] = l.y, ++y, a[y] = a[y + s] = l.z, ++y, w && (h = E[u], f = E[(u + 1) % m], p[g] = p[g + d] = h.x, ++g, p[g] = p[g + d] = h.y, ++g, p[g] = p[g + d] = f.x, ++g, p[g] = p[g + d] = f.y, ++g);
	else {
		const e = q.chordLength(r, n.maximumRadius);
		let i = 0;
		if (o === I.GEODESIC) for (u = 0; u < m; u++) i += Gu.subdivideLineCount(t[u], t[(u + 1) % m], e);
		else if (o === I.RHUMB) for (u = 0; u < m; u++) i += Gu.subdivideRhumbLineCount(n, t[u], t[(u + 1) % m], e);
		for (s = 3 * (i + m), a = new Array(2 * s), w && (d = 2 * (i + m), p = new Array(2 * d)), u = 0; u < m; u++) {
			let r, i;
			c = t[u], l = t[(u + 1) % m], w && (h = E[u], f = E[(u + 1) % m]), o === I.GEODESIC ? (r = Gu.subdivideLine(c, l, e, fc), w && (i = Gu.subdivideTexcoordLine(h, f, c, l, e, hc))) : o === I.RHUMB && (r = Gu.subdivideRhumbLine(n, c, l, e, fc), w && (i = Gu.subdivideTexcoordRhumbLine(h, f, n, c, l, e, hc)));
			const O = r.length;
			for (let t = 0; t < O; ++t, ++y) a[y] = r[t], a[y + s] = r[t];
			if (a[y] = l.x, a[y + s] = l.x, ++y, a[y] = l.y, a[y + s] = l.y, ++y, a[y] = l.z, a[y + s] = l.z, ++y, w) {
				const t = i.length;
				for (let e = 0; e < t; ++e, ++g) p[g] = i[e], p[g + d] = i[e];
				p[g] = f.x, p[g + d] = f.x, ++g, p[g] = f.y, p[g + d] = f.y, ++g;
			}
		}
	}
	m = a.length;
	const O = Xr.createTypedArray(m / 3, m - 6 * t.length);
	let _ = 0;
	for (m /= 6, u = 0; u < m; u++) {
		const t = u, e = t + 1, n = t + m, r = n + 1;
		c = k.fromArray(a, 3 * t, pc), l = k.fromArray(a, 3 * e, dc), k.equalsEpsilon(c, l, q.EPSILON10, q.EPSILON10) || (O[_++] = t, O[_++] = n, O[_++] = e, O[_++] = e, O[_++] = n, O[_++] = r);
	}
	const b = {
		attributes: new zr({ position: new Dr({
			componentDatatype: K.DOUBLE,
			componentsPerAttribute: 3,
			values: a
		}) }),
		indices: O,
		primitiveType: Ar.TRIANGLES
	};
	return w && (b.attributes.st = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 2,
		values: p
	})), new Rr(b);
};
const mc = new k(), yc = new zn(), gc = new D(), wc = new D(), Ec = new k(), Oc = new k(), _c = new k(), bc = new k(), Tc = new k(), xc = new k(), Ac = new xe(), Rc = new dt(), Sc = new dt(), Ic = new k();
function Nc(t, e, n, r, i, o, a, s, u) {
	const c = t.positions;
	let l = Au.triangulate(t.positions2D, t.holes);
	l.length < 3 && (l = [
		0,
		1,
		2
	]);
	const h = Xr.createTypedArray(c.length, l.length);
	h.set(l);
	let f = Rc;
	if (0 !== r) {
		let t = xe.fromAxisAngle(a, r, Ac);
		if (f = dt.fromQuaternion(t, f), e.tangent || e.bitangent) {
			t = xe.fromAxisAngle(a, -r, Ac);
			const n = dt.fromQuaternion(t, Sc);
			s = k.normalize(dt.multiplyByVector(n, s, s), s), e.bitangent && (u = k.normalize(k.cross(a, s, u), u));
		}
	} else f = dt.clone(dt.IDENTITY, f);
	const p = wc;
	e.st && (p.x = n.x, p.y = n.y);
	const d = c.length, m = 3 * d, y = new Float64Array(m), g = e.normal ? new Float32Array(m) : void 0, w = e.tangent ? new Float32Array(m) : void 0, E = e.bitangent ? new Float32Array(m) : void 0, O = e.st ? new Float32Array(2 * d) : void 0;
	let _ = 0, b = 0, T = 0, x = 0, A = 0;
	for (let S = 0; S < d; S++) {
		const t = c[S];
		if (y[_++] = t.x, y[_++] = t.y, y[_++] = t.z, e.st) if (N(i) && i.positions.length === d) O[A++] = i.positions[S].x, O[A++] = i.positions[S].y;
		else {
			const e = o(dt.multiplyByVector(f, t, mc), gc);
			D.subtract(e, p, e);
			const r = q.clamp(e.x / n.width, 0, 1), i = q.clamp(e.y / n.height, 0, 1);
			O[A++] = r, O[A++] = i;
		}
		e.normal && (g[b++] = a.x, g[b++] = a.y, g[b++] = a.z), e.tangent && (w[x++] = s.x, w[x++] = s.y, w[x++] = s.z), e.bitangent && (E[T++] = u.x, E[T++] = u.y, E[T++] = u.z);
	}
	const R = new zr();
	return e.position && (R.position = new Dr({
		componentDatatype: K.DOUBLE,
		componentsPerAttribute: 3,
		values: y
	})), e.normal && (R.normal = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 3,
		values: g
	})), e.tangent && (R.tangent = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 3,
		values: w
	})), e.bitangent && (R.bitangent = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 3,
		values: E
	})), e.st && (R.st = new Dr({
		componentDatatype: K.FLOAT,
		componentsPerAttribute: 2,
		values: O
	})), new Rr({
		attributes: R,
		indices: h,
		primitiveType: Ar.TRIANGLES
	});
}
function vc(t) {
	const e = (t = t ?? It.EMPTY_OBJECT).polygonHierarchy, n = t.textureCoordinates;
	M.defined("options.polygonHierarchy", e);
	const r = t.vertexFormat ?? jr.DEFAULT;
	this._vertexFormat = jr.clone(r), this._polygonHierarchy = e, this._stRotation = t.stRotation ?? 0, this._ellipsoid = fe.clone(t.ellipsoid ?? fe.default), this._workerName = "createCoplanarPolygonGeometry", this._textureCoordinates = n, this.packedLength = Gu.computeHierarchyPackedLength(e, k) + jr.packedLength + fe.packedLength + (N(n) ? Gu.computeHierarchyPackedLength(n, D) : 1) + 2;
}
vc.fromPositions = function(t) {
	return t = t ?? It.EMPTY_OBJECT, M.defined("options.positions", t.positions), new vc({
		polygonHierarchy: { positions: t.positions },
		vertexFormat: t.vertexFormat,
		stRotation: t.stRotation,
		ellipsoid: t.ellipsoid,
		textureCoordinates: t.textureCoordinates
	});
}, vc.pack = function(t, e, n) {
	return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, n = Gu.packPolygonHierarchy(t._polygonHierarchy, e, n, k), fe.pack(t._ellipsoid, e, n), n += fe.packedLength, jr.pack(t._vertexFormat, e, n), n += jr.packedLength, e[n++] = t._stRotation, N(t._textureCoordinates) ? n = Gu.packPolygonHierarchy(t._textureCoordinates, e, n, D) : e[n++] = -1, e[n] = t.packedLength, e;
};
const Mc = fe.clone(fe.UNIT_SPHERE), Pc = new jr(), Cc = { polygonHierarchy: {} };
function qc(t, e, n, r, i, o, a) {
	const s = function(t, e) {
		return t * e * (4 + t * (4 - 3 * e)) / 16;
	}(t, n);
	return (1 - s) * t * e * (r + s * i * (a + s * o * (2 * a * a - 1)));
}
vc.unpack = function(t, e, n) {
	M.defined("array", t), e = e ?? 0;
	const r = Gu.unpackPolygonHierarchy(t, e, k);
	e = r.startingIndex, delete r.startingIndex;
	const i = fe.unpack(t, e, Mc);
	e += fe.packedLength;
	const o = jr.unpack(t, e, Pc);
	e += jr.packedLength;
	const a = t[e++], s = -1 === t[e] ? void 0 : Gu.unpackPolygonHierarchy(t, e, D);
	N(s) ? (e = s.startingIndex, delete s.startingIndex) : e++;
	const u = t[e];
	return N(n) || (n = new vc(Cc)), n._polygonHierarchy = r, n._ellipsoid = fe.clone(i, n._ellipsoid), n._vertexFormat = jr.clone(o, n._vertexFormat), n._stRotation = a, n._textureCoordinates = s, n.packedLength = u, n;
}, vc.createGeometry = function(t) {
	const e = t._vertexFormat, n = t._polygonHierarchy, r = t._stRotation, i = t._textureCoordinates, o = N(i);
	let a = n.positions;
	if (a = Pa(a, k.equalsEpsilon, !0), a.length < 3) return;
	let s = Ec, u = Oc, c = _c, l = Tc;
	const h = xc;
	if (!Us.computeProjectTo2DArguments(a, bc, l, h)) return;
	if (s = k.cross(l, h, s), s = k.normalize(s, s), !k.equalsEpsilon(bc, k.ZERO, q.EPSILON6)) {
		const e = t._ellipsoid.geodeticSurfaceNormal(bc, Ic);
		k.dot(s, e) < 0 && (s = k.negate(s, s), l = k.negate(l, l));
	}
	const f = Us.createProjectPointsTo2DFunction(bc, l, h), p = Us.createProjectPointTo2DFunction(bc, l, h);
	e.tangent && (u = k.clone(l, u)), e.bitangent && (c = k.clone(h, c));
	const d = Gu.polygonsFromHierarchy(n, o, f, !1), m = d.hierarchy, y = d.polygons, g = o ? Gu.polygonsFromHierarchy(i, !0, function(t) {
		return t;
	}, !1).polygons : void 0;
	if (0 === m.length) return;
	a = m[0].outerRing;
	const w = Fn.fromPoints(a), E = Gu.computeBoundingRectangle(s, p, a, r, yc), O = [];
	for (let T = 0; T < y.length; T++) {
		const t = new Fr({ geometry: Nc(y[T], e, E, r, o ? g[T] : void 0, p, s, u, c) });
		O.push(t);
	}
	const _ = Fi.combineInstances(O)[0];
	_.attributes.position.values = new Float64Array(_.attributes.position.values), _.indices = Xr.createTypedArray(_.attributes.position.values.length / 3, _.indices);
	const b = _.attributes;
	return e.position || delete b.position, new Rr({
		attributes: b,
		indices: _.indices,
		primitiveType: _.primitiveType,
		boundingSphere: w
	});
};
const Lc = new k(), Uc = new k();
function Dc(t, e, n, r) {
	const i = k.normalize(r.cartographicToCartesian(e, Uc), Lc), o = k.normalize(r.cartographicToCartesian(n, Uc), Uc);
	M.typeOf.number.greaterThanOrEquals("value", Math.abs(Math.abs(k.angleBetween(i, o)) - Math.PI), .0125), function(t, e, n, r, i, o, a) {
		const s = (e - n) / e, u = o - r, c = Math.atan((1 - s) * Math.tan(i)), l = Math.atan((1 - s) * Math.tan(a)), h = Math.cos(c), f = Math.sin(c), p = Math.cos(l), d = Math.sin(l), m = h * p, y = h * d, g = f * d, w = f * p;
		let E, O, _, b, T, x, A, R, S = u;
		do {
			O = Math.cos(S), _ = Math.sin(S);
			const t = y - w * O;
			let e;
			x = Math.sqrt(p * p * _ * _ + t * t), T = g + m * O, b = Math.atan2(x, T), 0 === x ? (e = 0, A = 1) : (e = m * _ / x, A = 1 - e * e), E = S, R = T - 2 * g / A, isFinite(R) || (R = 0), S = u + qc(s, e, A, b, x, T, R);
		} while (Math.abs(S - E) > q.EPSILON12);
		const I = A * (e * e - n * n) / (n * n), N = I * (256 + I * (I * (74 - 47 * I) - 128)) / 1024, v = R * R, M = n * (1 + I * (4096 + I * (I * (320 - 175 * I) - 768)) / 16384) * (b - N * x * (R + N * (T * (2 * v - 1) - N * R * (4 * x * x - 3) * (4 * v - 3) / 6) / 4)), P = Math.atan2(p * _, y - w * O), C = Math.atan2(h * _, y * O - w);
		t._distance = M, t._startHeading = P, t._endHeading = C, t._uSquared = I;
	}(t, r.maximumRadius, r.minimumRadius, e.longitude, e.latitude, n.longitude, n.latitude), t._start = se.clone(e, t._start), t._end = se.clone(n, t._end), t._start.height = 0, t._end.height = 0, function(t) {
		const e = t._uSquared, n = t._ellipsoid.maximumRadius, r = t._ellipsoid.minimumRadius, i = (n - r) / n, o = Math.cos(t._startHeading), a = Math.sin(t._startHeading), s = (1 - i) * Math.tan(t._start.latitude), u = 1 / Math.sqrt(1 + s * s), c = u * s, l = Math.atan2(s, o), h = u * a, f = h * h, p = 1 - f, d = Math.sqrt(p), m = e / 4, y = m * m, g = y * m, w = y * y, E = 1 + m - 3 * y / 4 + 5 * g / 4 - 175 * w / 64, O = 1 - m + 15 * y / 8 - 35 * g / 8, _ = 1 - 3 * m + 35 * y / 4, b = 1 - 5 * m, T = E * l - O * Math.sin(2 * l) * m / 2 - _ * Math.sin(4 * l) * y / 16 - b * Math.sin(6 * l) * g / 48 - 5 * Math.sin(8 * l) * w / 512, x = t._constants;
		x.a = n, x.b = r, x.f = i, x.cosineHeading = o, x.sineHeading = a, x.tanU = s, x.cosineU = u, x.sineU = c, x.sigma = l, x.sineAlpha = h, x.sineSquaredAlpha = f, x.cosineSquaredAlpha = p, x.cosineAlpha = d, x.u2Over4 = m, x.u4Over16 = y, x.u6Over64 = g, x.u8Over256 = w, x.a0 = E, x.a1 = O, x.a2 = _, x.a3 = b, x.distanceRatio = T;
	}(t);
}
var zc = class {
	constructor(t, e, n) {
		const r = n ?? fe.default;
		this._ellipsoid = r, this._start = new se(), this._end = new se(), this._constants = {}, this._startHeading = void 0, this._endHeading = void 0, this._distance = void 0, this._uSquared = void 0, N(t) && N(e) && Dc(this, t, e, r);
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	get surfaceDistance() {
		return M.defined("distance", this._distance), this._distance;
	}
	get start() {
		return this._start;
	}
	get end() {
		return this._end;
	}
	get startHeading() {
		return M.defined("distance", this._distance), this._startHeading;
	}
	get endHeading() {
		return M.defined("distance", this._distance), this._endHeading;
	}
	setEndPoints(t, e) {
		M.defined("start", t), M.defined("end", e), Dc(this, t, e, this._ellipsoid);
	}
	interpolateUsingFraction(t, e) {
		return this.interpolateUsingSurfaceDistance(this._distance * t, e);
	}
	interpolateUsingSurfaceDistance(t, e) {
		M.defined("distance", this._distance);
		const n = this._constants, r = n.distanceRatio + t / n.b, i = Math.cos(2 * r), o = Math.cos(4 * r), a = Math.cos(6 * r), s = Math.sin(2 * r), u = Math.sin(4 * r), c = Math.sin(6 * r), l = Math.sin(8 * r), h = r * r, f = r * h, p = n.u8Over256, d = n.u2Over4, m = n.u6Over64, y = n.u4Over16;
		let g = 2 * f * p * i / 3 + r * (1 - d + 7 * y / 4 - 15 * m / 4 + 579 * p / 64 - (y - 15 * m / 4 + 187 * p / 16) * i - (5 * m / 4 - 115 * p / 16) * o - 29 * p * a / 16) + (d / 2 - y + 71 * m / 32 - 85 * p / 16) * s + (5 * y / 16 - 5 * m / 4 + 383 * p / 96) * u - h * ((m - 11 * p / 2) * s + 5 * p * u / 2) + (29 * m / 96 - 29 * p / 16) * c + 539 * p * l / 1536;
		const w = Math.asin(Math.sin(g) * n.cosineAlpha), E = Math.atan(n.a / n.b * Math.tan(w));
		g -= n.sigma;
		const O = Math.cos(2 * n.sigma + g), _ = Math.sin(g), b = Math.cos(g), T = n.cosineU * b, x = n.sineU * _, A = Math.atan2(_ * n.sineHeading, T - x * n.cosineHeading) - qc(n.f, n.sineAlpha, n.cosineSquaredAlpha, g, _, b, O);
		return N(e) ? (e.longitude = this._start.longitude + A, e.latitude = E, e.height = 0, e) : new se(this._start.longitude + A, E, 0);
	}
};
const jc = [
	new k(),
	new k(),
	new k()
];
k.clone(k.UNIT_X, jc[0]), k.clone(k.UNIT_Y, jc[1]), k.clone(k.UNIT_Z, jc[2]);
const Fc = new k(), Bc = new k(), Gc = new zi(new k(1, 0, 0), 0);
var kc = class t {
	constructor(t) {
		this.planes = t ?? [];
	}
	static fromBoundingSphere(e, n) {
		if (!N(e)) throw new v("boundingSphere is required.");
		N(n) || (n = new t());
		const r = jc.length, i = n.planes;
		i.length = 2 * r;
		const o = e.center, a = e.radius;
		let s = 0;
		for (let t = 0; t < r; ++t) {
			const e = jc[t];
			let n = i[s], r = i[s + 1];
			N(n) || (n = i[s] = new J()), N(r) || (r = i[s + 1] = new J()), k.multiplyByScalar(e, -a, Fc), k.add(o, Fc, Fc), n.x = e.x, n.y = e.y, n.z = e.z, n.w = -k.dot(e, Fc), k.multiplyByScalar(e, a, Fc), k.add(o, Fc, Fc), r.x = -e.x, r.y = -e.y, r.z = -e.z, r.w = -k.dot(k.negate(e, Bc), Fc), s += 2;
		}
		return n;
	}
	computeVisibility(t) {
		if (!N(t)) throw new v("boundingVolume is required.");
		const e = this.planes;
		let n = !1;
		for (let r = 0, i = e.length; r < i; ++r) {
			const i = t.intersectPlane(zi.fromCartesian4(e[r], Gc));
			if (i === ee.OUTSIDE) return ee.OUTSIDE;
			i === ee.INTERSECTING && (n = !0);
		}
		return n ? ee.INTERSECTING : ee.INSIDE;
	}
	computeVisibilityWithPlaneMask(e, n) {
		if (!N(e)) throw new v("boundingVolume is required.");
		if (!N(n)) throw new v("parentPlaneMask is required.");
		if (n === t.MASK_OUTSIDE || n === t.MASK_INSIDE) return n;
		let r = t.MASK_INSIDE;
		const i = this.planes;
		for (let o = 0, a = i.length; o < a; ++o) {
			const a = o < 31 ? 1 << o : 0;
			if (o < 31 && 0 === (n & a)) continue;
			const s = e.intersectPlane(zi.fromCartesian4(i[o], Gc));
			if (s === ee.OUTSIDE) return t.MASK_OUTSIDE;
			s === ee.INTERSECTING && (r |= a);
		}
		return r;
	}
};
function Wc(t) {
	t = t ?? It.EMPTY_OBJECT, this.left = t.left, this._left = void 0, this.right = t.right, this._right = void 0, this.top = t.top, this._top = void 0, this.bottom = t.bottom, this._bottom = void 0, this.near = t.near ?? 1, this._near = this.near, this.far = t.far ?? 5e8, this._far = this.far, this._cullingVolume = new kc(), this._orthographicMatrix = new Pt();
}
function Hc(t) {
	if (!(N(t.right) && N(t.left) && N(t.top) && N(t.bottom) && N(t.near) && N(t.far))) throw new v("right, left, top, bottom, near, or far parameters are not set.");
	if (t.top !== t._top || t.bottom !== t._bottom || t.left !== t._left || t.right !== t._right || t.near !== t._near || t.far !== t._far) {
		if (t.left > t.right) throw new v("right must be greater than left.");
		if (t.bottom > t.top) throw new v("top must be greater than bottom.");
		if (t.near <= 0 || t.near > t.far) throw new v("near must be greater than zero and less than far.");
		t._left = t.left, t._right = t.right, t._top = t.top, t._bottom = t.bottom, t._near = t.near, t._far = t.far, t._orthographicMatrix = Pt.computeOrthographicOffCenter(t.left, t.right, t.bottom, t.top, t.near, t.far, t._orthographicMatrix);
	}
}
kc.MASK_OUTSIDE = 4294967295, kc.MASK_INSIDE = 0, kc.MASK_INDETERMINATE = 2147483647, Object.defineProperties(Wc.prototype, { projectionMatrix: { get: function() {
	return Hc(this), this._orthographicMatrix;
} } });
const Vc = new k(), Xc = new k(), Yc = new k(), $c = new k();
function Zc(t) {
	t = t ?? It.EMPTY_OBJECT, this._offCenterFrustum = new Wc(), this.width = t.width, this._width = void 0, this.aspectRatio = t.aspectRatio, this._aspectRatio = void 0, this.near = t.near ?? 1, this._near = this.near, this.far = t.far ?? 5e8, this._far = this.far;
}
function Qc(t) {
	if (!(N(t.width) && N(t.aspectRatio) && N(t.near) && N(t.far))) throw new v("width, aspectRatio, near, or far parameters are not set.");
	const e = t._offCenterFrustum;
	if (t.width !== t._width || t.aspectRatio !== t._aspectRatio || t.near !== t._near || t.far !== t._far) {
		if (t.aspectRatio < 0) throw new v("aspectRatio must be positive.");
		if (t.near < 0 || t.near > t.far) throw new v("near must be greater than zero and less than far.");
		t._aspectRatio = t.aspectRatio, t._width = t.width, t._near = t.near, t._far = t.far;
		const n = 1 / t.aspectRatio;
		e.right = .5 * t.width, e.left = -e.right, e.top = n * e.right, e.bottom = -e.top, e.near = t.near, e.far = t.far;
	}
}
Wc.prototype.computeCullingVolume = function(t, e, n) {
	if (!N(t)) throw new v("position is required.");
	if (!N(e)) throw new v("direction is required.");
	if (!N(n)) throw new v("up is required.");
	const r = this._cullingVolume.planes, i = this.top, o = this.bottom, a = this.right, s = this.left, u = this.near, c = this.far, l = k.cross(e, n, Vc);
	k.normalize(l, l);
	const h = Xc;
	k.multiplyByScalar(e, u, h), k.add(t, h, h);
	const f = Yc;
	k.multiplyByScalar(l, s, f), k.add(h, f, f);
	let p = r[0];
	return N(p) || (p = r[0] = new J()), p.x = l.x, p.y = l.y, p.z = l.z, p.w = -k.dot(l, f), k.multiplyByScalar(l, a, f), k.add(h, f, f), p = r[1], N(p) || (p = r[1] = new J()), p.x = -l.x, p.y = -l.y, p.z = -l.z, p.w = -k.dot(k.negate(l, $c), f), k.multiplyByScalar(n, o, f), k.add(h, f, f), p = r[2], N(p) || (p = r[2] = new J()), p.x = n.x, p.y = n.y, p.z = n.z, p.w = -k.dot(n, f), k.multiplyByScalar(n, i, f), k.add(h, f, f), p = r[3], N(p) || (p = r[3] = new J()), p.x = -n.x, p.y = -n.y, p.z = -n.z, p.w = -k.dot(k.negate(n, $c), f), p = r[4], N(p) || (p = r[4] = new J()), p.x = e.x, p.y = e.y, p.z = e.z, p.w = -k.dot(e, h), k.multiplyByScalar(e, c, f), k.add(t, f, f), p = r[5], N(p) || (p = r[5] = new J()), p.x = -e.x, p.y = -e.y, p.z = -e.z, p.w = -k.dot(k.negate(e, $c), f), this._cullingVolume;
}, Wc.prototype.getPixelDimensions = function(t, e, n, r, i) {
	if (Hc(this), !N(t) || !N(e)) throw new v("Both drawingBufferWidth and drawingBufferHeight are required.");
	if (t <= 0) throw new v("drawingBufferWidth must be greater than zero.");
	if (e <= 0) throw new v("drawingBufferHeight must be greater than zero.");
	if (!N(n)) throw new v("distance is required.");
	if (!N(r)) throw new v("pixelRatio is required.");
	if (r <= 0) throw new v("pixelRatio must be greater than zero.");
	if (!N(i)) throw new v("A result object is required.");
	const o = r * (this.right - this.left) / t, a = r * (this.top - this.bottom) / e;
	return i.x = o, i.y = a, i;
}, Wc.prototype.clone = function(t) {
	return N(t) || (t = new Wc()), t.left = this.left, t.right = this.right, t.top = this.top, t.bottom = this.bottom, t.near = this.near, t.far = this.far, t._left = void 0, t._right = void 0, t._top = void 0, t._bottom = void 0, t._near = void 0, t._far = void 0, t;
}, Wc.prototype.equals = function(t) {
	return N(t) && t instanceof Wc && this.right === t.right && this.left === t.left && this.top === t.top && this.bottom === t.bottom && this.near === t.near && this.far === t.far;
}, Wc.prototype.equalsEpsilon = function(t, e, n) {
	return t === this || N(t) && t instanceof Wc && q.equalsEpsilon(this.right, t.right, e, n) && q.equalsEpsilon(this.left, t.left, e, n) && q.equalsEpsilon(this.top, t.top, e, n) && q.equalsEpsilon(this.bottom, t.bottom, e, n) && q.equalsEpsilon(this.near, t.near, e, n) && q.equalsEpsilon(this.far, t.far, e, n);
}, Zc.packedLength = 4, Zc.pack = function(t, e, n) {
	return M.typeOf.object("value", t), M.defined("array", e), n = n ?? 0, e[n++] = t.width, e[n++] = t.aspectRatio, e[n++] = t.near, e[n] = t.far, e;
}, Zc.unpack = function(t, e, n) {
	return M.defined("array", t), e = e ?? 0, N(n) || (n = new Zc()), n.width = t[e++], n.aspectRatio = t[e++], n.near = t[e++], n.far = t[e], n;
}, Object.defineProperties(Zc.prototype, {
	projectionMatrix: { get: function() {
		return Qc(this), this._offCenterFrustum.projectionMatrix;
	} },
	offCenterFrustum: { get: function() {
		return Qc(this), this._offCenterFrustum;
	} }
}), Zc.prototype.computeCullingVolume = function(t, e, n) {
	return Qc(this), this._offCenterFrustum.computeCullingVolume(t, e, n);
}, Zc.prototype.getPixelDimensions = function(t, e, n, r, i) {
	return Qc(this), this._offCenterFrustum.getPixelDimensions(t, e, n, r, i);
}, Zc.prototype.clone = function(t) {
	return N(t) || (t = new Zc()), t.aspectRatio = this.aspectRatio, t.width = this.width, t.near = this.near, t.far = this.far, t._aspectRatio = void 0, t._width = void 0, t._near = void 0, t._far = void 0, this._offCenterFrustum.clone(t._offCenterFrustum), t;
}, Zc.prototype.equals = function(t) {
	return !!(N(t) && t instanceof Zc) && (Qc(this), Qc(t), this.width === t.width && this.aspectRatio === t.aspectRatio && this._offCenterFrustum.equals(t._offCenterFrustum));
}, Zc.prototype.equalsEpsilon = function(t, e, n) {
	return !!(N(t) && t instanceof Zc) && (Qc(this), Qc(t), q.equalsEpsilon(this.width, t.width, e, n) && q.equalsEpsilon(this.aspectRatio, t.aspectRatio, e, n) && this._offCenterFrustum.equalsEpsilon(t._offCenterFrustum, e, n));
};
var Kc = class t {
	constructor(t) {
		this._ellipsoid = t ?? fe.WGS84, this._semimajorAxis = this._ellipsoid.maximumRadius, this._oneOverSemimajorAxis = 1 / this._semimajorAxis;
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	static mercatorAngleToGeodeticLatitude(t) {
		return q.PI_OVER_TWO - 2 * Math.atan(Math.exp(-t));
	}
	static geodeticLatitudeToMercatorAngle(e) {
		e > t.MaximumLatitude ? e = t.MaximumLatitude : e < -t.MaximumLatitude && (e = -t.MaximumLatitude);
		const n = Math.sin(e);
		return .5 * Math.log((1 + n) / (1 - n));
	}
	project(e, n) {
		const r = this._semimajorAxis, i = e.longitude * r, o = t.geodeticLatitudeToMercatorAngle(e.latitude) * r, a = e.height;
		return N(n) ? (n.x = i, n.y = o, n.z = a, n) : new k(i, o, a);
	}
	unproject(e, n) {
		if (!N(e)) throw new v("cartesian is required");
		const r = this._oneOverSemimajorAxis, i = e.x * r, o = t.mercatorAngleToGeodeticLatitude(e.y * r), a = e.z;
		return N(n) ? (n.longitude = i, n.latitude = o, n.height = a, n) : new se(i, o, a);
	}
};
function Jc(t, e) {
	if (null === t || "object" != typeof t) return t;
	e = e ?? !1;
	const n = new t.constructor();
	for (const r in t) if (t.hasOwnProperty(r)) {
		let i = t[r];
		e && (i = Jc(i, e)), n[r] = i;
	}
	return n;
}
function tl(t, e, n) {
	n = n ?? !1;
	const r = {}, i = N(t), o = N(e);
	let a, s, u;
	if (i) for (a in t) t.hasOwnProperty(a) && (s = t[a], o && n && "object" == typeof s && e.hasOwnProperty(a) ? (u = e[a], r[a] = "object" == typeof u ? tl(s, u, n) : s) : r[a] = s);
	if (o) for (a in e) e.hasOwnProperty(a) && !r.hasOwnProperty(a) && (u = e[a], r[a] = u);
	return r;
}
Kc.MaximumLatitude = Kc.mercatorAngleToGeodeticLatitude(Math.PI);
var el = a((t, e, n) => {
	/*! https://mths.be/punycode v1.4.0 by @mathias */
	(function(n) {
		var r = "object" == typeof t && t && !t.nodeType && t, i = "object" == typeof e && e && !e.nodeType && e, o = "object" == typeof global && global;
		o.global !== o && o.window !== o && o.self !== o || (n = o);
		var a, s, u = 2147483647, c = 36, l = /^xn--/, h = /[^\x20-\x7E]/, f = /[\x2E\u3002\uFF0E\uFF61]/g, p = {
			overflow: "Overflow: input needs wider integers to process",
			"not-basic": "Illegal input >= 0x80 (not a basic code point)",
			"invalid-input": "Invalid input"
		}, d = Math.floor, m = String.fromCharCode;
		function y(t) {
			throw new RangeError(p[t]);
		}
		function g(t, e) {
			for (var n = t.length, r = []; n--;) r[n] = e(t[n]);
			return r;
		}
		function w(t, e) {
			var n = t.split("@"), r = "";
			return n.length > 1 && (r = n[0] + "@", t = n[1]), r + g((t = t.replace(f, ".")).split("."), e).join(".");
		}
		function E(t) {
			for (var e, n, r = [], i = 0, o = t.length; i < o;) (e = t.charCodeAt(i++)) >= 55296 && e <= 56319 && i < o ? 56320 == (64512 & (n = t.charCodeAt(i++))) ? r.push(((1023 & e) << 10) + (1023 & n) + 65536) : (r.push(e), i--) : r.push(e);
			return r;
		}
		function O(t) {
			return g(t, function(t) {
				var e = "";
				return t > 65535 && (e += m((t -= 65536) >>> 10 & 1023 | 55296), t = 56320 | 1023 & t), e + m(t);
			}).join("");
		}
		function _(t) {
			return t - 48 < 10 ? t - 22 : t - 65 < 26 ? t - 65 : t - 97 < 26 ? t - 97 : c;
		}
		function b(t, e) {
			return t + 22 + 75 * (t < 26) - ((0 != e) << 5);
		}
		function T(t, e, n) {
			var r = 0;
			for (t = n ? d(t / 700) : t >> 1, t += d(t / e); t > 455; r += c) t = d(t / 35);
			return d(r + 36 * t / (t + 38));
		}
		function x(t) {
			var e, n, r, i, o, a, s, l, h, f = [], p = t.length, m = 0, g = 128, w = 72, E = t.lastIndexOf("-");
			for (E < 0 && (E = 0), n = 0; n < E; ++n) t.charCodeAt(n) >= 128 && y("not-basic"), f.push(t.charCodeAt(n));
			for (r = E > 0 ? E + 1 : 0; r < p;) {
				for (i = m, o = 1, a = c; r >= p && y("invalid-input"), ((s = _(t.charCodeAt(r++))) >= c || s > d((u - m) / o)) && y("overflow"), m += s * o, !(s < (l = a <= w ? 1 : a >= w + 26 ? 26 : a - w)); a += c) o > d(u / (h = c - l)) && y("overflow"), o *= h;
				w = T(m - i, e = f.length + 1, 0 == i), d(m / e) > u - g && y("overflow"), g += d(m / e), m %= e, f.splice(m++, 0, g);
			}
			return O(f);
		}
		function A(t) {
			var e, n, r, i, o, a, s, l, h, f, p, g, w, O, _, x = [];
			for (g = (t = E(t)).length, e = 128, n = 0, o = 72, a = 0; a < g; ++a) (p = t[a]) < 128 && x.push(m(p));
			for (r = i = x.length, i && x.push("-"); r < g;) {
				for (s = u, a = 0; a < g; ++a) (p = t[a]) >= e && p < s && (s = p);
				for (s - e > d((u - n) / (w = r + 1)) && y("overflow"), n += (s - e) * w, e = s, a = 0; a < g; ++a) if ((p = t[a]) < e && ++n > u && y("overflow"), p == e) {
					for (l = n, h = c; !(l < (f = h <= o ? 1 : h >= o + 26 ? 26 : h - o)); h += c) _ = l - f, O = c - f, x.push(m(b(f + _ % O, 0))), l = d(_ / O);
					x.push(m(b(l, 0))), o = T(n, w, r == i), n = 0, ++r;
				}
				++n, ++e;
			}
			return x.join("");
		}
		if (a = {
			version: "1.3.2",
			ucs2: {
				decode: E,
				encode: O
			},
			decode: x,
			encode: A,
			toASCII: function(t) {
				return w(t, function(t) {
					return h.test(t) ? "xn--" + A(t) : t;
				});
			},
			toUnicode: function(t) {
				return w(t, function(t) {
					return l.test(t) ? x(t.slice(4).toLowerCase()) : t;
				});
			}
		}, "function" == typeof define && "object" == typeof define.amd && define.amd) define("punycode", function() {
			return a;
		});
		else if (r && i) if (e.exports == r) i.exports = a;
		else for (s in a) a.hasOwnProperty(s) && (r[s] = a[s]);
		else n.punycode = a;
	})(n);
}), nl = a((t, e, n) => {
	/*!
	* URI.js - Mutating URLs
	* IPv6 Support
	*
	* Version: 1.19.11
	*
	* Author: Rodney Rehm
	* Web: http://medialize.github.io/URI.js/
	*
	* Licensed under
	*   MIT License http://www.opensource.org/licenses/mit-license
	*
	*/
	var r = n, i = function(t) {
		var e = t && t.IPv6;
		return {
			best: function(t) {
				var e = t.toLowerCase().split(":"), n = e.length, r = 8;
				"" === e[0] && "" === e[1] && "" === e[2] ? (e.shift(), e.shift()) : "" === e[0] && "" === e[1] ? e.shift() : "" === e[n - 1] && "" === e[n - 2] && e.pop(), -1 !== e[(n = e.length) - 1].indexOf(".") && (r = 7);
				for (var i, o = 0; o < n && "" !== e[o]; o++);
				if (o < r) for (e.splice(o, 1, "0000"); e.length < r;) e.splice(o, 0, "0000");
				for (var a = 0; a < r; a++) {
					i = e[a].split("");
					for (var s = 0; s < 3 && "0" === i[0] && i.length > 1; s++) i.splice(0, 1);
					e[a] = i.join("");
				}
				var u = -1, c = 0, l = 0, h = -1, f = !1;
				for (a = 0; a < r; a++) f ? "0" === e[a] ? l += 1 : (f = !1, l > c && (u = h, c = l)) : "0" === e[a] && (f = !0, h = a, l = 1);
				l > c && (u = h, c = l), c > 1 && e.splice(u, c, ""), n = e.length;
				var p = "";
				for ("" === e[0] && (p = ":"), a = 0; a < n && (p += e[a], a !== n - 1); a++) p += ":";
				return "" === e[n - 1] && (p += ":"), p;
			},
			noConflict: function() {
				return t.IPv6 === this && (t.IPv6 = e), this;
			}
		};
	};
	"object" == typeof e && e.exports ? e.exports = i() : "function" == typeof define && define.amd ? define(i) : r.IPv6 = i(r);
}), rl = a((t, e, n) => {
	/*!
	* URI.js - Mutating URLs
	* Second Level Domain (SLD) Support
	*
	* Version: 1.19.11
	*
	* Author: Rodney Rehm
	* Web: http://medialize.github.io/URI.js/
	*
	* Licensed under
	*   MIT License http://www.opensource.org/licenses/mit-license
	*
	*/
	var r = n, i = function(t) {
		var e = t && t.SecondLevelDomains, n = {
			list: {
				ac: " com gov mil net org ",
				ae: " ac co gov mil name net org pro sch ",
				af: " com edu gov net org ",
				al: " com edu gov mil net org ",
				ao: " co ed gv it og pb ",
				ar: " com edu gob gov int mil net org tur ",
				at: " ac co gv or ",
				au: " asn com csiro edu gov id net org ",
				ba: " co com edu gov mil net org rs unbi unmo unsa untz unze ",
				bb: " biz co com edu gov info net org store tv ",
				bh: " biz cc com edu gov info net org ",
				bn: " com edu gov net org ",
				bo: " com edu gob gov int mil net org tv ",
				br: " adm adv agr am arq art ato b bio blog bmd cim cng cnt com coop ecn edu eng esp etc eti far flog fm fnd fot fst g12 ggf gov imb ind inf jor jus lel mat med mil mus net nom not ntr odo org ppg pro psc psi qsl rec slg srv tmp trd tur tv vet vlog wiki zlg ",
				bs: " com edu gov net org ",
				bz: " du et om ov rg ",
				ca: " ab bc mb nb nf nl ns nt nu on pe qc sk yk ",
				ck: " biz co edu gen gov info net org ",
				cn: " ac ah bj com cq edu fj gd gov gs gx gz ha hb he hi hl hn jl js jx ln mil net nm nx org qh sc sd sh sn sx tj tw xj xz yn zj ",
				co: " com edu gov mil net nom org ",
				cr: " ac c co ed fi go or sa ",
				cy: " ac biz com ekloges gov ltd name net org parliament press pro tm ",
				do: " art com edu gob gov mil net org sld web ",
				dz: " art asso com edu gov net org pol ",
				ec: " com edu fin gov info med mil net org pro ",
				eg: " com edu eun gov mil name net org sci ",
				er: " com edu gov ind mil net org rochest w ",
				es: " com edu gob nom org ",
				et: " biz com edu gov info name net org ",
				fj: " ac biz com info mil name net org pro ",
				fk: " ac co gov net nom org ",
				fr: " asso com f gouv nom prd presse tm ",
				gg: " co net org ",
				gh: " com edu gov mil org ",
				gn: " ac com gov net org ",
				gr: " com edu gov mil net org ",
				gt: " com edu gob ind mil net org ",
				gu: " com edu gov net org ",
				hk: " com edu gov idv net org ",
				hu: " 2000 agrar bolt casino city co erotica erotika film forum games hotel info ingatlan jogasz konyvelo lakas media news org priv reklam sex shop sport suli szex tm tozsde utazas video ",
				id: " ac co go mil net or sch web ",
				il: " ac co gov idf k12 muni net org ",
				in: " ac co edu ernet firm gen gov i ind mil net nic org res ",
				iq: " com edu gov i mil net org ",
				ir: " ac co dnssec gov i id net org sch ",
				it: " edu gov ",
				je: " co net org ",
				jo: " com edu gov mil name net org sch ",
				jp: " ac ad co ed go gr lg ne or ",
				ke: " ac co go info me mobi ne or sc ",
				kh: " com edu gov mil net org per ",
				ki: " biz com de edu gov info mob net org tel ",
				km: " asso com coop edu gouv k medecin mil nom notaires pharmaciens presse tm veterinaire ",
				kn: " edu gov net org ",
				kr: " ac busan chungbuk chungnam co daegu daejeon es gangwon go gwangju gyeongbuk gyeonggi gyeongnam hs incheon jeju jeonbuk jeonnam k kg mil ms ne or pe re sc seoul ulsan ",
				kw: " com edu gov net org ",
				ky: " com edu gov net org ",
				kz: " com edu gov mil net org ",
				lb: " com edu gov net org ",
				lk: " assn com edu gov grp hotel int ltd net ngo org sch soc web ",
				lr: " com edu gov net org ",
				lv: " asn com conf edu gov id mil net org ",
				ly: " com edu gov id med net org plc sch ",
				ma: " ac co gov m net org press ",
				mc: " asso tm ",
				me: " ac co edu gov its net org priv ",
				mg: " com edu gov mil nom org prd tm ",
				mk: " com edu gov inf name net org pro ",
				ml: " com edu gov net org presse ",
				mn: " edu gov org ",
				mo: " com edu gov net org ",
				mt: " com edu gov net org ",
				mv: " aero biz com coop edu gov info int mil museum name net org pro ",
				mw: " ac co com coop edu gov int museum net org ",
				mx: " com edu gob net org ",
				my: " com edu gov mil name net org sch ",
				nf: " arts com firm info net other per rec store web ",
				ng: " biz com edu gov mil mobi name net org sch ",
				ni: " ac co com edu gob mil net nom org ",
				np: " com edu gov mil net org ",
				nr: " biz com edu gov info net org ",
				om: " ac biz co com edu gov med mil museum net org pro sch ",
				pe: " com edu gob mil net nom org sld ",
				ph: " com edu gov i mil net ngo org ",
				pk: " biz com edu fam gob gok gon gop gos gov net org web ",
				pl: " art bialystok biz com edu gda gdansk gorzow gov info katowice krakow lodz lublin mil net ngo olsztyn org poznan pwr radom slupsk szczecin torun warszawa waw wroc wroclaw zgora ",
				pr: " ac biz com edu est gov info isla name net org pro prof ",
				ps: " com edu gov net org plo sec ",
				pw: " belau co ed go ne or ",
				ro: " arts com firm info nom nt org rec store tm www ",
				rs: " ac co edu gov in org ",
				sb: " com edu gov net org ",
				sc: " com edu gov net org ",
				sh: " co com edu gov net nom org ",
				sl: " com edu gov net org ",
				st: " co com consulado edu embaixada gov mil net org principe saotome store ",
				sv: " com edu gob org red ",
				sz: " ac co org ",
				tr: " av bbs bel biz com dr edu gen gov info k12 name net org pol tel tsk tv web ",
				tt: " aero biz cat co com coop edu gov info int jobs mil mobi museum name net org pro tel travel ",
				tw: " club com ebiz edu game gov idv mil net org ",
				mu: " ac co com gov net or org ",
				mz: " ac co edu gov org ",
				na: " co com ",
				nz: " ac co cri geek gen govt health iwi maori mil net org parliament school ",
				pa: " abo ac com edu gob ing med net nom org sld ",
				pt: " com edu gov int net nome org publ ",
				py: " com edu gov mil net org ",
				qa: " com edu gov mil net org ",
				re: " asso com nom ",
				ru: " ac adygeya altai amur arkhangelsk astrakhan bashkiria belgorod bir bryansk buryatia cbg chel chelyabinsk chita chukotka chuvashia com dagestan e-burg edu gov grozny int irkutsk ivanovo izhevsk jar joshkar-ola kalmykia kaluga kamchatka karelia kazan kchr kemerovo khabarovsk khakassia khv kirov koenig komi kostroma kranoyarsk kuban kurgan kursk lipetsk magadan mari mari-el marine mil mordovia mosreg msk murmansk nalchik net nnov nov novosibirsk nsk omsk orenburg org oryol penza perm pp pskov ptz rnd ryazan sakhalin samara saratov simbirsk smolensk spb stavropol stv surgut tambov tatarstan tom tomsk tsaritsyn tsk tula tuva tver tyumen udm udmurtia ulan-ude vladikavkaz vladimir vladivostok volgograd vologda voronezh vrn vyatka yakutia yamal yekaterinburg yuzhno-sakhalinsk ",
				rw: " ac co com edu gouv gov int mil net ",
				sa: " com edu gov med net org pub sch ",
				sd: " com edu gov info med net org tv ",
				se: " a ac b bd c d e f g h i k l m n o org p parti pp press r s t tm u w x y z ",
				sg: " com edu gov idn net org per ",
				sn: " art com edu gouv org perso univ ",
				sy: " com edu gov mil net news org ",
				th: " ac co go in mi net or ",
				tj: " ac biz co com edu go gov info int mil name net nic org test web ",
				tn: " agrinet com defense edunet ens fin gov ind info intl mincom nat net org perso rnrt rns rnu tourism ",
				tz: " ac co go ne or ",
				ua: " biz cherkassy chernigov chernovtsy ck cn co com crimea cv dn dnepropetrovsk donetsk dp edu gov if in ivano-frankivsk kh kharkov kherson khmelnitskiy kiev kirovograd km kr ks kv lg lugansk lutsk lviv me mk net nikolaev od odessa org pl poltava pp rovno rv sebastopol sumy te ternopil uzhgorod vinnica vn zaporizhzhe zhitomir zp zt ",
				ug: " ac co go ne or org sc ",
				uk: " ac bl british-library co cym gov govt icnet jet lea ltd me mil mod national-library-scotland nel net nhs nic nls org orgn parliament plc police sch scot soc ",
				us: " dni fed isa kids nsn ",
				uy: " com edu gub mil net org ",
				ve: " co com edu gob info mil net org web ",
				vi: " co com k12 net org ",
				vn: " ac biz com edu gov health info int name net org pro ",
				ye: " co com gov ltd me net org plc ",
				yu: " ac co edu gov org ",
				za: " ac agric alt bourse city co cybernet db edu gov grondar iaccess imt inca landesign law mil net ngo nis nom olivetti org pix school tm web ",
				zm: " ac co com edu gov net org sch ",
				com: "ar br cn de eu gb gr hu jpn kr no qc ru sa se uk us uy za ",
				net: "gb jp se uk ",
				org: "ae",
				de: "com "
			},
			has: function(t) {
				var e = t.lastIndexOf(".");
				if (e <= 0 || e >= t.length - 1) return !1;
				var r = t.lastIndexOf(".", e - 1);
				if (r <= 0 || r >= e - 1) return !1;
				var i = n.list[t.slice(e + 1)];
				return !!i && i.indexOf(" " + t.slice(r + 1, e) + " ") >= 0;
			},
			is: function(t) {
				var e = t.lastIndexOf(".");
				if (e <= 0 || e >= t.length - 1) return !1;
				if (t.lastIndexOf(".", e - 1) >= 0) return !1;
				var r = n.list[t.slice(e + 1)];
				return !!r && r.indexOf(" " + t.slice(0, e) + " ") >= 0;
			},
			get: function(t) {
				var e = t.lastIndexOf(".");
				if (e <= 0 || e >= t.length - 1) return null;
				var r = t.lastIndexOf(".", e - 1);
				if (r <= 0 || r >= e - 1) return null;
				var i = n.list[t.slice(e + 1)];
				return i ? i.indexOf(" " + t.slice(r + 1, e) + " ") < 0 ? null : t.slice(r + 1) : null;
			},
			noConflict: function() {
				return t.SecondLevelDomains === this && (t.SecondLevelDomains = e), this;
			}
		};
		return n;
	};
	"object" == typeof e && e.exports ? e.exports = i() : "function" == typeof define && define.amd ? define(i) : r.SecondLevelDomains = i(r);
}), ol = s(a((t, e, n) => {
	/*!
	* URI.js - Mutating URLs
	*
	* Version: 1.19.11
	*
	* Author: Rodney Rehm
	* Web: http://medialize.github.io/URI.js/
	*
	* Licensed under
	*   MIT License http://www.opensource.org/licenses/mit-license
	*
	*/
	var r = n, i = function(t, e, n, r) {
		var i = r && r.URI;
		function o(t, e) {
			var n = arguments.length >= 1;
			if (!(this instanceof o)) return n ? arguments.length >= 2 ? new o(t, e) : new o(t) : new o();
			if (void 0 === t) {
				if (n) throw new TypeError("undefined is not a valid argument for URI");
				t = "undefined" != typeof location ? location.href + "" : "";
			}
			if (null === t && n) throw new TypeError("null is not a valid argument for URI");
			return this.href(t), void 0 !== e ? this.absoluteTo(e) : this;
		}
		o.version = "1.19.11";
		var a = o.prototype, s = Object.prototype.hasOwnProperty;
		function u(t) {
			return t.replace(/([.*+?^=!:${}()|[\]\/\\])/g, "\\$1");
		}
		function c(t) {
			return void 0 === t ? "Undefined" : String(Object.prototype.toString.call(t)).slice(8, -1);
		}
		function l(t) {
			return "Array" === c(t);
		}
		function h(t, e) {
			var n, r, i = {};
			if ("RegExp" === c(e)) i = null;
			else if (l(e)) for (n = 0, r = e.length; n < r; n++) i[e[n]] = !0;
			else i[e] = !0;
			for (n = 0, r = t.length; n < r; n++) (i && void 0 !== i[t[n]] || !i && e.test(t[n])) && (t.splice(n, 1), r--, n--);
			return t;
		}
		function f(t, e) {
			var n, r;
			if (l(e)) {
				for (n = 0, r = e.length; n < r; n++) if (!f(t, e[n])) return !1;
				return !0;
			}
			var i = c(e);
			for (n = 0, r = t.length; n < r; n++) if ("RegExp" === i) {
				if ("string" == typeof t[n] && t[n].match(e)) return !0;
			} else if (t[n] === e) return !0;
			return !1;
		}
		function p(t, e) {
			if (!l(t) || !l(e)) return !1;
			if (t.length !== e.length) return !1;
			t.sort(), e.sort();
			for (var n = 0, r = t.length; n < r; n++) if (t[n] !== e[n]) return !1;
			return !0;
		}
		function d(t) {
			return t.replace(/^\/+|\/+$/g, "");
		}
		function m(t) {
			return escape(t);
		}
		function y(t) {
			return encodeURIComponent(t).replace(/[!'()*]/g, m).replace(/\*/g, "%2A");
		}
		o._parts = function() {
			return {
				protocol: null,
				username: null,
				password: null,
				hostname: null,
				urn: null,
				port: null,
				path: null,
				query: null,
				fragment: null,
				preventInvalidHostname: o.preventInvalidHostname,
				duplicateQueryParameters: o.duplicateQueryParameters,
				escapeQuerySpace: o.escapeQuerySpace
			};
		}, o.preventInvalidHostname = !1, o.duplicateQueryParameters = !1, o.escapeQuerySpace = !0, o.protocol_expression = /^[a-z][a-z0-9.+-]*$/i, o.idn_expression = /[^a-z0-9\._-]/i, o.punycode_expression = /(xn--)/i, o.ip4_expression = /^\d{1,3}\.\d{1,3}\.\d{1,3}\.\d{1,3}$/, o.ip6_expression = /^\s*((([0-9A-Fa-f]{1,4}:){7}([0-9A-Fa-f]{1,4}|:))|(([0-9A-Fa-f]{1,4}:){6}(:[0-9A-Fa-f]{1,4}|((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9A-Fa-f]{1,4}:){5}(((:[0-9A-Fa-f]{1,4}){1,2})|:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3})|:))|(([0-9A-Fa-f]{1,4}:){4}(((:[0-9A-Fa-f]{1,4}){1,3})|((:[0-9A-Fa-f]{1,4})?:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9A-Fa-f]{1,4}:){3}(((:[0-9A-Fa-f]{1,4}){1,4})|((:[0-9A-Fa-f]{1,4}){0,2}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9A-Fa-f]{1,4}:){2}(((:[0-9A-Fa-f]{1,4}){1,5})|((:[0-9A-Fa-f]{1,4}){0,3}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(([0-9A-Fa-f]{1,4}:){1}(((:[0-9A-Fa-f]{1,4}){1,6})|((:[0-9A-Fa-f]{1,4}){0,4}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:))|(:(((:[0-9A-Fa-f]{1,4}){1,7})|((:[0-9A-Fa-f]{1,4}){0,5}:((25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)(\.(25[0-5]|2[0-4]\d|1\d\d|[1-9]?\d)){3}))|:)))(%.+)?\s*$/, o.find_uri_expression = /\b((?:[a-z][\w-]+:(?:\/{1,3}|[a-z0-9%])|www\d{0,3}[.]|[a-z0-9.\-]+[.][a-z]{2,4}\/)(?:[^\s()<>]+|\(([^\s()<>]+|(\([^\s()<>]+\)))*\))+(?:\(([^\s()<>]+|(\([^\s()<>]+\)))*\)|[^\s`!()\[\]{};:'".,<>?«»“”‘’]))/gi, o.findUri = {
			start: /\b(?:([a-z][a-z0-9.+-]*:\/\/)|www\.)/gi,
			end: /[\s\r\n]|$/,
			trim: /[`!()\[\]{};:'".,<>?«»“”„‘’]+$/,
			parens: /(\([^\)]*\)|\[[^\]]*\]|\{[^}]*\}|<[^>]*>)/g
		}, o.leading_whitespace_expression = /^[\x00-\x20\u00a0\u1680\u2000-\u200a\u2028\u2029\u202f\u205f\u3000\ufeff]+/, o.ascii_tab_whitespace = /[\u0009\u000A\u000D]+/g, o.defaultPorts = {
			http: "80",
			https: "443",
			ftp: "21",
			gopher: "70",
			ws: "80",
			wss: "443"
		}, o.hostProtocols = ["http", "https"], o.invalid_hostname_characters = /[^a-zA-Z0-9\.\-:_]/, o.domAttributes = {
			a: "href",
			blockquote: "cite",
			link: "href",
			base: "href",
			script: "src",
			form: "action",
			img: "src",
			area: "href",
			iframe: "src",
			embed: "src",
			source: "src",
			track: "src",
			input: "src",
			audio: "src",
			video: "src"
		}, o.getDomAttribute = function(t) {
			if (t && t.nodeName) {
				var e = t.nodeName.toLowerCase();
				if ("input" !== e || "image" === t.type) return o.domAttributes[e];
			}
		}, o.encode = y, o.decode = decodeURIComponent, o.iso8859 = function() {
			o.encode = escape, o.decode = unescape;
		}, o.unicode = function() {
			o.encode = y, o.decode = decodeURIComponent;
		}, o.characters = {
			pathname: {
				encode: {
					expression: /%(24|26|2B|2C|3B|3D|3A|40)/gi,
					map: {
						"%24": "$",
						"%26": "&",
						"%2B": "+",
						"%2C": ",",
						"%3B": ";",
						"%3D": "=",
						"%3A": ":",
						"%40": "@"
					}
				},
				decode: {
					expression: /[\/\?#]/g,
					map: {
						"/": "%2F",
						"?": "%3F",
						"#": "%23"
					}
				}
			},
			reserved: { encode: {
				expression: /%(21|23|24|26|27|28|29|2A|2B|2C|2F|3A|3B|3D|3F|40|5B|5D)/gi,
				map: {
					"%3A": ":",
					"%2F": "/",
					"%3F": "?",
					"%23": "#",
					"%5B": "[",
					"%5D": "]",
					"%40": "@",
					"%21": "!",
					"%24": "$",
					"%26": "&",
					"%27": "'",
					"%28": "(",
					"%29": ")",
					"%2A": "*",
					"%2B": "+",
					"%2C": ",",
					"%3B": ";",
					"%3D": "="
				}
			} },
			urnpath: {
				encode: {
					expression: /%(21|24|27|28|29|2A|2B|2C|3B|3D|40)/gi,
					map: {
						"%21": "!",
						"%24": "$",
						"%27": "'",
						"%28": "(",
						"%29": ")",
						"%2A": "*",
						"%2B": "+",
						"%2C": ",",
						"%3B": ";",
						"%3D": "=",
						"%40": "@"
					}
				},
				decode: {
					expression: /[\/\?#:]/g,
					map: {
						"/": "%2F",
						"?": "%3F",
						"#": "%23",
						":": "%3A"
					}
				}
			}
		}, o.encodeQuery = function(t, e) {
			var n = o.encode(t + "");
			return void 0 === e && (e = o.escapeQuerySpace), e ? n.replace(/%20/g, "+") : n;
		}, o.decodeQuery = function(t, e) {
			t += "", void 0 === e && (e = o.escapeQuerySpace);
			try {
				return o.decode(e ? t.replace(/\+/g, "%20") : t);
			} catch (e) {
				return t;
			}
		};
		var g, w = {
			encode: "encode",
			decode: "decode"
		}, E = function(t, e) {
			return function(n) {
				try {
					return o[e](n + "").replace(o.characters[t][e].expression, function(n) {
						return o.characters[t][e].map[n];
					});
				} catch (t) {
					return n;
				}
			};
		};
		for (g in w) o[g + "PathSegment"] = E("pathname", w[g]), o[g + "UrnPathSegment"] = E("urnpath", w[g]);
		var O = function(t, e, n) {
			return function(r) {
				var i = n ? function(t) {
					return o[e](o[n](t));
				} : o[e];
				for (var a = (r + "").split(t), s = 0, u = a.length; s < u; s++) a[s] = i(a[s]);
				return a.join(t);
			};
		};
		function _(t) {
			return function(e, n) {
				return void 0 === e ? this._parts[t] || "" : (this._parts[t] = e || null, this.build(!n), this);
			};
		}
		function b(t, e) {
			return function(n, r) {
				return void 0 === n ? this._parts[t] || "" : (null !== n && (n += "").charAt(0) === e && (n = n.substring(1)), this._parts[t] = n, this.build(!r), this);
			};
		}
		o.decodePath = O("/", "decodePathSegment"), o.decodeUrnPath = O(":", "decodeUrnPathSegment"), o.recodePath = O("/", "encodePathSegment", "decode"), o.recodeUrnPath = O(":", "encodeUrnPathSegment", "decode"), o.encodeReserved = E("reserved", "encode"), o.parse = function(t, e) {
			var n;
			return e || (e = { preventInvalidHostname: o.preventInvalidHostname }), (n = (t = (t = t.replace(o.leading_whitespace_expression, "")).replace(o.ascii_tab_whitespace, "")).indexOf("#")) > -1 && (e.fragment = t.substring(n + 1) || null, t = t.substring(0, n)), (n = t.indexOf("?")) > -1 && (e.query = t.substring(n + 1) || null, t = t.substring(0, n)), "//" === (t = (t = t.replace(/^(https?|ftp|wss?)?:+[/\\]*/i, "$1://")).replace(/^[/\\]{2,}/i, "//")).substring(0, 2) ? (e.protocol = null, t = t.substring(2), t = o.parseAuthority(t, e)) : (n = t.indexOf(":")) > -1 && (e.protocol = t.substring(0, n) || null, e.protocol && !e.protocol.match(o.protocol_expression) ? e.protocol = void 0 : "//" === t.substring(n + 1, n + 3).replace(/\\/g, "/") ? (t = t.substring(n + 3), t = o.parseAuthority(t, e)) : (t = t.substring(n + 1), e.urn = !0)), e.path = t, e;
		}, o.parseHost = function(t, e) {
			t || (t = "");
			var n, r, i = (t = t.replace(/\\/g, "/")).indexOf("/");
			if (-1 === i && (i = t.length), "[" === t.charAt(0)) n = t.indexOf("]"), e.hostname = t.substring(1, n) || null, e.port = t.substring(n + 2, i) || null, "/" === e.port && (e.port = null);
			else {
				var a = t.indexOf(":"), s = t.indexOf("/"), u = t.indexOf(":", a + 1);
				-1 !== u && (-1 === s || u < s) ? (e.hostname = t.substring(0, i) || null, e.port = null) : (r = t.substring(0, i).split(":"), e.hostname = r[0] || null, e.port = r[1] || null);
			}
			return e.hostname && "/" !== t.substring(i).charAt(0) && (i++, t = "/" + t), e.preventInvalidHostname && o.ensureValidHostname(e.hostname, e.protocol), e.port && o.ensureValidPort(e.port), t.substring(i) || "/";
		}, o.parseAuthority = function(t, e) {
			return t = o.parseUserinfo(t, e), o.parseHost(t, e);
		}, o.parseUserinfo = function(t, e) {
			var n = t;
			-1 !== t.indexOf("\\") && (t = t.replace(/\\/g, "/"));
			var r, i = t.indexOf("/"), a = t.lastIndexOf("@", i > -1 ? i : t.length - 1);
			return a > -1 && (-1 === i || a < i) ? (r = t.substring(0, a).split(":"), e.username = r[0] ? o.decode(r[0]) : null, r.shift(), e.password = r[0] ? o.decode(r.join(":")) : null, t = n.substring(a + 1)) : (e.username = null, e.password = null), t;
		}, o.parseQuery = function(t, e) {
			if (!t) return {};
			if (!(t = t.replace(/&+/g, "&").replace(/^\?*&*|&+$/g, ""))) return {};
			for (var n, r, i, a = {}, u = t.split("&"), c = u.length, l = 0; l < c; l++) n = u[l].split("="), r = o.decodeQuery(n.shift(), e), i = n.length ? o.decodeQuery(n.join("="), e) : null, "__proto__" !== r && (s.call(a, r) ? ("string" != typeof a[r] && null !== a[r] || (a[r] = [a[r]]), a[r].push(i)) : a[r] = i);
			return a;
		}, o.build = function(t) {
			var e = "", n = !1;
			return t.protocol && (e += t.protocol + ":"), t.urn || !e && !t.hostname || (e += "//", n = !0), e += o.buildAuthority(t) || "", "string" == typeof t.path && ("/" !== t.path.charAt(0) && n && (e += "/"), e += t.path), "string" == typeof t.query && t.query && (e += "?" + t.query), "string" == typeof t.fragment && t.fragment && (e += "#" + t.fragment), e;
		}, o.buildHost = function(t) {
			var e = "";
			return t.hostname ? (o.ip6_expression.test(t.hostname) ? e += "[" + t.hostname + "]" : e += t.hostname, t.port && (e += ":" + t.port), e) : "";
		}, o.buildAuthority = function(t) {
			return o.buildUserinfo(t) + o.buildHost(t);
		}, o.buildUserinfo = function(t) {
			var e = "";
			return t.username && (e += o.encode(t.username)), t.password && (e += ":" + o.encode(t.password)), e && (e += "@"), e;
		}, o.buildQuery = function(t, e, n) {
			var r, i, a, u, c = "";
			for (i in t) if ("__proto__" !== i && s.call(t, i)) if (l(t[i])) for (r = {}, a = 0, u = t[i].length; a < u; a++) void 0 !== t[i][a] && void 0 === r[t[i][a] + ""] && (c += "&" + o.buildQueryParameter(i, t[i][a], n), !0 !== e && (r[t[i][a] + ""] = !0));
			else void 0 !== t[i] && (c += "&" + o.buildQueryParameter(i, t[i], n));
			return c.substring(1);
		}, o.buildQueryParameter = function(t, e, n) {
			return o.encodeQuery(t, n) + (null !== e ? "=" + o.encodeQuery(e, n) : "");
		}, o.addQuery = function(t, e, n) {
			if ("object" == typeof e) for (var r in e) s.call(e, r) && o.addQuery(t, r, e[r]);
			else {
				if ("string" != typeof e) throw new TypeError("URI.addQuery() accepts an object, string as the name parameter");
				if (void 0 === t[e]) return void (t[e] = n);
				"string" == typeof t[e] && (t[e] = [t[e]]), l(n) || (n = [n]), t[e] = (t[e] || []).concat(n);
			}
		}, o.setQuery = function(t, e, n) {
			if ("object" == typeof e) for (var r in e) s.call(e, r) && o.setQuery(t, r, e[r]);
			else {
				if ("string" != typeof e) throw new TypeError("URI.setQuery() accepts an object, string as the name parameter");
				t[e] = void 0 === n ? null : n;
			}
		}, o.removeQuery = function(t, e, n) {
			var r, i, a;
			if (l(e)) for (r = 0, i = e.length; r < i; r++) t[e[r]] = void 0;
			else if ("RegExp" === c(e)) for (a in t) e.test(a) && (t[a] = void 0);
			else if ("object" == typeof e) for (a in e) s.call(e, a) && o.removeQuery(t, a, e[a]);
			else {
				if ("string" != typeof e) throw new TypeError("URI.removeQuery() accepts an object, string, RegExp as the first parameter");
				void 0 !== n ? "RegExp" === c(n) ? !l(t[e]) && n.test(t[e]) ? t[e] = void 0 : t[e] = h(t[e], n) : t[e] !== String(n) || l(n) && 1 !== n.length ? l(t[e]) && (t[e] = h(t[e], n)) : t[e] = void 0 : t[e] = void 0;
			}
		}, o.hasQuery = function(t, e, n, r) {
			switch (c(e)) {
				case "String": break;
				case "RegExp":
					for (var i in t) if (s.call(t, i) && e.test(i) && (void 0 === n || o.hasQuery(t, i, n))) return !0;
					return !1;
				case "Object":
					for (var a in e) if (s.call(e, a) && !o.hasQuery(t, a, e[a])) return !1;
					return !0;
				default: throw new TypeError("URI.hasQuery() accepts a string, regular expression or object as the name parameter");
			}
			switch (c(n)) {
				case "Undefined": return e in t;
				case "Boolean": return n === Boolean(l(t[e]) ? t[e].length : t[e]);
				case "Function": return !!n(t[e], e, t);
				case "Array": return !!l(t[e]) && (r ? f : p)(t[e], n);
				case "RegExp": return l(t[e]) ? !!r && f(t[e], n) : Boolean(t[e] && t[e].match(n));
				case "Number": n = String(n);
				case "String": return l(t[e]) ? !!r && f(t[e], n) : t[e] === n;
				default: throw new TypeError("URI.hasQuery() accepts undefined, boolean, string, number, RegExp, Function as the value parameter");
			}
		}, o.joinPaths = function() {
			for (var t = [], e = [], n = 0, r = 0; r < arguments.length; r++) {
				var i = new o(arguments[r]);
				t.push(i);
				for (var a = i.segment(), s = 0; s < a.length; s++) "string" == typeof a[s] && e.push(a[s]), a[s] && n++;
			}
			if (!e.length || !n) return new o("");
			var u = new o("").segment(e);
			return "" !== t[0].path() && "/" !== t[0].path().slice(0, 1) || u.path("/" + u.path()), u.normalize();
		}, o.commonPath = function(t, e) {
			for (var n = Math.min(t.length, e.length), r = 0; r < n; r++) if (t.charAt(r) !== e.charAt(r)) {
				r--;
				break;
			}
			return r < 1 ? t.charAt(0) === e.charAt(0) && "/" === t.charAt(0) ? "/" : "" : ("/" === t.charAt(r) && "/" === e.charAt(r) || (r = t.substring(0, r).lastIndexOf("/")), t.substring(0, r + 1));
		}, o.withinString = function(t, e, n) {
			n || (n = {});
			var r = n.start || o.findUri.start, i = n.end || o.findUri.end, a = n.trim || o.findUri.trim, s = n.parens || o.findUri.parens, u = /[a-z0-9-]=["']?$/i;
			for (r.lastIndex = 0;;) {
				var c = r.exec(t);
				if (!c) break;
				var l = c.index;
				if (n.ignoreHtml) {
					var h = t.slice(Math.max(l - 3, 0), l);
					if (h && u.test(h)) continue;
				}
				for (var f = l + t.slice(l).search(i), p = t.slice(l, f), d = -1;;) {
					var m = s.exec(p);
					if (!m) break;
					var y = m.index + m[0].length;
					d = Math.max(d, y);
				}
				if (!((p = d > -1 ? p.slice(0, d) + p.slice(d).replace(a, "") : p.replace(a, "")).length <= c[0].length || n.ignore && n.ignore.test(p))) {
					var g = e(p, l, f = l + p.length, t);
					void 0 !== g ? (g = String(g), t = t.slice(0, l) + g + t.slice(f), r.lastIndex = l + g.length) : r.lastIndex = f;
				}
			}
			return r.lastIndex = 0, t;
		}, o.ensureValidHostname = function(e, n) {
			var r = !!e, i = !1;
			if (n && (i = f(o.hostProtocols, n)), i && !r) throw new TypeError("Hostname cannot be empty, if protocol is " + n);
			if (e && e.match(o.invalid_hostname_characters)) {
				if (!t) throw new TypeError("Hostname \"" + e + "\" contains characters other than [A-Z0-9.-:_] and Punycode.js is not available");
				if (t.toASCII(e).match(o.invalid_hostname_characters)) throw new TypeError("Hostname \"" + e + "\" contains characters other than [A-Z0-9.-:_]");
			}
		}, o.ensureValidPort = function(t) {
			if (t) {
				var e = Number(t);
				if (!(/^[0-9]+$/.test(e) && e > 0 && e < 65536)) throw new TypeError("Port \"" + t + "\" is not a valid port");
			}
		}, o.noConflict = function(t) {
			if (t) {
				var e = { URI: this.noConflict() };
				return r.URITemplate && "function" == typeof r.URITemplate.noConflict && (e.URITemplate = r.URITemplate.noConflict()), r.IPv6 && "function" == typeof r.IPv6.noConflict && (e.IPv6 = r.IPv6.noConflict()), r.SecondLevelDomains && "function" == typeof r.SecondLevelDomains.noConflict && (e.SecondLevelDomains = r.SecondLevelDomains.noConflict()), e;
			}
			return r.URI === this && (r.URI = i), this;
		}, a.build = function(t) {
			return !0 === t ? this._deferred_build = !0 : (void 0 === t || this._deferred_build) && (this._string = o.build(this._parts), this._deferred_build = !1), this;
		}, a.clone = function() {
			return new o(this);
		}, a.valueOf = a.toString = function() {
			return this.build(!1)._string;
		}, a.protocol = _("protocol"), a.username = _("username"), a.password = _("password"), a.hostname = _("hostname"), a.port = _("port"), a.query = b("query", "?"), a.fragment = b("fragment", "#"), a.search = function(t, e) {
			var n = this.query(t, e);
			return "string" == typeof n && n.length ? "?" + n : n;
		}, a.hash = function(t, e) {
			var n = this.fragment(t, e);
			return "string" == typeof n && n.length ? "#" + n : n;
		}, a.pathname = function(t, e) {
			if (void 0 === t || !0 === t) {
				var n = this._parts.path || (this._parts.hostname ? "/" : "");
				return t ? (this._parts.urn ? o.decodeUrnPath : o.decodePath)(n) : n;
			}
			return this._parts.urn ? this._parts.path = t ? o.recodeUrnPath(t) : "" : this._parts.path = t ? o.recodePath(t) : "/", this.build(!e), this;
		}, a.path = a.pathname, a.href = function(t, e) {
			var n;
			if (void 0 === t) return this.toString();
			this._string = "", this._parts = o._parts();
			var r = t instanceof o, i = "object" == typeof t && (t.hostname || t.path || t.pathname);
			if (t.nodeName && (t = t[o.getDomAttribute(t)] || "", i = !1), !r && i && void 0 !== t.pathname && (t = t.toString()), "string" == typeof t || t instanceof String) this._parts = o.parse(String(t), this._parts);
			else {
				if (!r && !i) throw new TypeError("invalid input");
				var a = r ? t._parts : t;
				for (n in a) "query" !== n && s.call(this._parts, n) && (this._parts[n] = a[n]);
				a.query && this.query(a.query, !1);
			}
			return this.build(!e), this;
		}, a.is = function(t) {
			var e = !1, r = !1, i = !1, a = !1, s = !1, u = !1, c = !1, l = !this._parts.urn;
			switch (this._parts.hostname && (l = !1, r = o.ip4_expression.test(this._parts.hostname), i = o.ip6_expression.test(this._parts.hostname), s = (a = !(e = r || i)) && n && n.has(this._parts.hostname), u = a && o.idn_expression.test(this._parts.hostname), c = a && o.punycode_expression.test(this._parts.hostname)), t.toLowerCase()) {
				case "relative": return l;
				case "absolute": return !l;
				case "domain":
				case "name": return a;
				case "sld": return s;
				case "ip": return e;
				case "ip4":
				case "ipv4":
				case "inet4": return r;
				case "ip6":
				case "ipv6":
				case "inet6": return i;
				case "idn": return u;
				case "url": return !this._parts.urn;
				case "urn": return !!this._parts.urn;
				case "punycode": return c;
			}
			return null;
		};
		var T = a.protocol, x = a.port, A = a.hostname;
		a.protocol = function(t, e) {
			if (t && !(t = t.replace(/:(\/\/)?$/, "")).match(o.protocol_expression)) throw new TypeError("Protocol \"" + t + "\" contains characters other than [A-Z0-9.+-] or doesn't start with [A-Z]");
			return T.call(this, t, e);
		}, a.scheme = a.protocol, a.port = function(t, e) {
			return this._parts.urn ? void 0 === t ? "" : this : (void 0 !== t && (0 === t && (t = null), t && (":" === (t += "").charAt(0) && (t = t.substring(1)), o.ensureValidPort(t))), x.call(this, t, e));
		}, a.hostname = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if (void 0 !== t) {
				var n = { preventInvalidHostname: this._parts.preventInvalidHostname };
				if ("/" !== o.parseHost(t, n)) throw new TypeError("Hostname \"" + t + "\" contains characters other than [A-Z0-9.-]");
				t = n.hostname, this._parts.preventInvalidHostname && o.ensureValidHostname(t, this._parts.protocol);
			}
			return A.call(this, t, e);
		}, a.origin = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if (void 0 === t) {
				var n = this.protocol();
				return this.authority() ? (n ? n + "://" : "") + this.authority() : "";
			}
			var r = o(t);
			return this.protocol(r.protocol()).authority(r.authority()).build(!e), this;
		}, a.host = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if (void 0 === t) return this._parts.hostname ? o.buildHost(this._parts) : "";
			if ("/" !== o.parseHost(t, this._parts)) throw new TypeError("Hostname \"" + t + "\" contains characters other than [A-Z0-9.-]");
			return this.build(!e), this;
		}, a.authority = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if (void 0 === t) return this._parts.hostname ? o.buildAuthority(this._parts) : "";
			if ("/" !== o.parseAuthority(t, this._parts)) throw new TypeError("Hostname \"" + t + "\" contains characters other than [A-Z0-9.-]");
			return this.build(!e), this;
		}, a.userinfo = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if (void 0 === t) {
				var n = o.buildUserinfo(this._parts);
				return n ? n.substring(0, n.length - 1) : n;
			}
			return "@" !== t[t.length - 1] && (t += "@"), o.parseUserinfo(t, this._parts), this.build(!e), this;
		}, a.resource = function(t, e) {
			var n;
			return void 0 === t ? this.path() + this.search() + this.hash() : (n = o.parse(t), this._parts.path = n.path, this._parts.query = n.query, this._parts.fragment = n.fragment, this.build(!e), this);
		}, a.subdomain = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if (void 0 === t) {
				if (!this._parts.hostname || this.is("IP")) return "";
				var n = this._parts.hostname.length - this.domain().length - 1;
				return this._parts.hostname.substring(0, n) || "";
			}
			var r = this._parts.hostname.length - this.domain().length, i = this._parts.hostname.substring(0, r), a = new RegExp("^" + u(i));
			if (t && "." !== t.charAt(t.length - 1) && (t += "."), -1 !== t.indexOf(":")) throw new TypeError("Domains cannot contain colons");
			return t && o.ensureValidHostname(t, this._parts.protocol), this._parts.hostname = this._parts.hostname.replace(a, t), this.build(!e), this;
		}, a.domain = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if ("boolean" == typeof t && (e = t, t = void 0), void 0 === t) {
				if (!this._parts.hostname || this.is("IP")) return "";
				var n = this._parts.hostname.match(/\./g);
				if (n && n.length < 2) return this._parts.hostname;
				var r = this._parts.hostname.length - this.tld(e).length - 1;
				return r = this._parts.hostname.lastIndexOf(".", r - 1) + 1, this._parts.hostname.substring(r) || "";
			}
			if (!t) throw new TypeError("cannot set domain empty");
			if (-1 !== t.indexOf(":")) throw new TypeError("Domains cannot contain colons");
			if (o.ensureValidHostname(t, this._parts.protocol), !this._parts.hostname || this.is("IP")) this._parts.hostname = t;
			else {
				var i = new RegExp(u(this.domain()) + "$");
				this._parts.hostname = this._parts.hostname.replace(i, t);
			}
			return this.build(!e), this;
		}, a.tld = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if ("boolean" == typeof t && (e = t, t = void 0), void 0 === t) {
				if (!this._parts.hostname || this.is("IP")) return "";
				var r = this._parts.hostname.lastIndexOf("."), i = this._parts.hostname.substring(r + 1);
				return !0 !== e && n && n.list[i.toLowerCase()] && n.get(this._parts.hostname) || i;
			}
			var o;
			if (!t) throw new TypeError("cannot set TLD empty");
			if (t.match(/[^a-zA-Z0-9-]/)) {
				if (!n || !n.is(t)) throw new TypeError("TLD \"" + t + "\" contains characters other than [A-Z0-9]");
				o = new RegExp(u(this.tld()) + "$"), this._parts.hostname = this._parts.hostname.replace(o, t);
			} else {
				if (!this._parts.hostname || this.is("IP")) throw new ReferenceError("cannot set TLD on non-domain host");
				o = new RegExp(u(this.tld()) + "$"), this._parts.hostname = this._parts.hostname.replace(o, t);
			}
			return this.build(!e), this;
		}, a.directory = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if (void 0 === t || !0 === t) {
				if (!this._parts.path && !this._parts.hostname) return "";
				if ("/" === this._parts.path) return "/";
				var n = this._parts.path.length - this.filename().length - 1, r = this._parts.path.substring(0, n) || (this._parts.hostname ? "/" : "");
				return t ? o.decodePath(r) : r;
			}
			var i = this._parts.path.length - this.filename().length, a = this._parts.path.substring(0, i), s = new RegExp("^" + u(a));
			return this.is("relative") || (t || (t = "/"), "/" !== t.charAt(0) && (t = "/" + t)), t && "/" !== t.charAt(t.length - 1) && (t += "/"), t = o.recodePath(t), this._parts.path = this._parts.path.replace(s, t), this.build(!e), this;
		}, a.filename = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if ("string" != typeof t) {
				if (!this._parts.path || "/" === this._parts.path) return "";
				var n = this._parts.path.lastIndexOf("/"), r = this._parts.path.substring(n + 1);
				return t ? o.decodePathSegment(r) : r;
			}
			var i = !1;
			"/" === t.charAt(0) && (t = t.substring(1)), t.match(/\.?\//) && (i = !0);
			var a = new RegExp(u(this.filename()) + "$");
			return t = o.recodePath(t), this._parts.path = this._parts.path.replace(a, t), i ? this.normalizePath(e) : this.build(!e), this;
		}, a.suffix = function(t, e) {
			if (this._parts.urn) return void 0 === t ? "" : this;
			if (void 0 === t || !0 === t) {
				if (!this._parts.path || "/" === this._parts.path) return "";
				var n, r, i = this.filename(), a = i.lastIndexOf(".");
				return -1 === a ? "" : (n = i.substring(a + 1), r = /^[a-z0-9%]+$/i.test(n) ? n : "", t ? o.decodePathSegment(r) : r);
			}
			"." === t.charAt(0) && (t = t.substring(1));
			var s, c = this.suffix();
			if (c) s = t ? new RegExp(u(c) + "$") : new RegExp(u("." + c) + "$");
			else {
				if (!t) return this;
				this._parts.path += "." + o.recodePath(t);
			}
			return s && (t = o.recodePath(t), this._parts.path = this._parts.path.replace(s, t)), this.build(!e), this;
		}, a.segment = function(t, e, n) {
			var r = this._parts.urn ? ":" : "/", i = this.path(), o = "/" === i.substring(0, 1), a = i.split(r);
			if (void 0 !== t && "number" != typeof t && (n = e, e = t, t = void 0), void 0 !== t && "number" != typeof t) throw new Error("Bad segment \"" + t + "\", must be 0-based integer");
			if (o && a.shift(), t < 0 && (t = Math.max(a.length + t, 0)), void 0 === e) return void 0 === t ? a : a[t];
			if (null === t || void 0 === a[t]) if (l(e)) {
				a = [];
				for (var s = 0, u = e.length; s < u; s++) (e[s].length || a.length && a[a.length - 1].length) && (a.length && !a[a.length - 1].length && a.pop(), a.push(d(e[s])));
			} else (e || "string" == typeof e) && (e = d(e), "" === a[a.length - 1] ? a[a.length - 1] = e : a.push(e));
			else e ? a[t] = d(e) : a.splice(t, 1);
			return o && a.unshift(""), this.path(a.join(r), n);
		}, a.segmentCoded = function(t, e, n) {
			var r, i, a;
			if ("number" != typeof t && (n = e, e = t, t = void 0), void 0 === e) {
				if (l(r = this.segment(t, e, n))) for (i = 0, a = r.length; i < a; i++) r[i] = o.decode(r[i]);
				else r = void 0 !== r ? o.decode(r) : void 0;
				return r;
			}
			if (l(e)) for (i = 0, a = e.length; i < a; i++) e[i] = o.encode(e[i]);
			else e = "string" == typeof e || e instanceof String ? o.encode(e) : e;
			return this.segment(t, e, n);
		};
		var R = a.query;
		return a.query = function(t, e) {
			if (!0 === t) return o.parseQuery(this._parts.query, this._parts.escapeQuerySpace);
			if ("function" == typeof t) {
				var n = o.parseQuery(this._parts.query, this._parts.escapeQuerySpace), r = t.call(this, n);
				return this._parts.query = o.buildQuery(r || n, this._parts.duplicateQueryParameters, this._parts.escapeQuerySpace), this.build(!e), this;
			}
			return void 0 !== t && "string" != typeof t ? (this._parts.query = o.buildQuery(t, this._parts.duplicateQueryParameters, this._parts.escapeQuerySpace), this.build(!e), this) : R.call(this, t, e);
		}, a.setQuery = function(t, e, n) {
			var r = o.parseQuery(this._parts.query, this._parts.escapeQuerySpace);
			if ("string" == typeof t || t instanceof String) r[t] = void 0 !== e ? e : null;
			else {
				if ("object" != typeof t) throw new TypeError("URI.addQuery() accepts an object, string as the name parameter");
				for (var i in t) s.call(t, i) && (r[i] = t[i]);
			}
			return this._parts.query = o.buildQuery(r, this._parts.duplicateQueryParameters, this._parts.escapeQuerySpace), "string" != typeof t && (n = e), this.build(!n), this;
		}, a.addQuery = function(t, e, n) {
			var r = o.parseQuery(this._parts.query, this._parts.escapeQuerySpace);
			return o.addQuery(r, t, void 0 === e ? null : e), this._parts.query = o.buildQuery(r, this._parts.duplicateQueryParameters, this._parts.escapeQuerySpace), "string" != typeof t && (n = e), this.build(!n), this;
		}, a.removeQuery = function(t, e, n) {
			var r = o.parseQuery(this._parts.query, this._parts.escapeQuerySpace);
			return o.removeQuery(r, t, e), this._parts.query = o.buildQuery(r, this._parts.duplicateQueryParameters, this._parts.escapeQuerySpace), "string" != typeof t && (n = e), this.build(!n), this;
		}, a.hasQuery = function(t, e, n) {
			var r = o.parseQuery(this._parts.query, this._parts.escapeQuerySpace);
			return o.hasQuery(r, t, e, n);
		}, a.setSearch = a.setQuery, a.addSearch = a.addQuery, a.removeSearch = a.removeQuery, a.hasSearch = a.hasQuery, a.normalize = function() {
			return this._parts.urn ? this.normalizeProtocol(!1).normalizePath(!1).normalizeQuery(!1).normalizeFragment(!1).build() : this.normalizeProtocol(!1).normalizeHostname(!1).normalizePort(!1).normalizePath(!1).normalizeQuery(!1).normalizeFragment(!1).build();
		}, a.normalizeProtocol = function(t) {
			return "string" == typeof this._parts.protocol && (this._parts.protocol = this._parts.protocol.toLowerCase(), this.build(!t)), this;
		}, a.normalizeHostname = function(n) {
			return this._parts.hostname && (this.is("IDN") && t ? this._parts.hostname = t.toASCII(this._parts.hostname) : this.is("IPv6") && e && (this._parts.hostname = e.best(this._parts.hostname)), this._parts.hostname = this._parts.hostname.toLowerCase(), this.build(!n)), this;
		}, a.normalizePort = function(t) {
			return "string" == typeof this._parts.protocol && this._parts.port === o.defaultPorts[this._parts.protocol] && (this._parts.port = null, this.build(!t)), this;
		}, a.normalizePath = function(t) {
			var e, n = this._parts.path;
			if (!n) return this;
			if (this._parts.urn) return this._parts.path = o.recodeUrnPath(this._parts.path), this.build(!t), this;
			if ("/" === this._parts.path) return this;
			var r, i, a = "";
			for ("/" !== (n = o.recodePath(n)).charAt(0) && (e = !0, n = "/" + n), "/.." !== n.slice(-3) && "/." !== n.slice(-2) || (n += "/"), n = n.replace(/(\/(\.\/)+)|(\/\.$)/g, "/").replace(/\/{2,}/g, "/"), e && (a = n.substring(1).match(/^(\.\.\/)+/) || "") && (a = a[0]); -1 !== (r = n.search(/\/\.\.(\/|$)/));) 0 !== r ? (-1 === (i = n.substring(0, r).lastIndexOf("/")) && (i = r), n = n.substring(0, i) + n.substring(r + 3)) : n = n.substring(3);
			return e && this.is("relative") && (n = a + n.substring(1)), this._parts.path = n, this.build(!t), this;
		}, a.normalizePathname = a.normalizePath, a.normalizeQuery = function(t) {
			return "string" == typeof this._parts.query && (this._parts.query.length ? this.query(o.parseQuery(this._parts.query, this._parts.escapeQuerySpace)) : this._parts.query = null, this.build(!t)), this;
		}, a.normalizeFragment = function(t) {
			return this._parts.fragment || (this._parts.fragment = null, this.build(!t)), this;
		}, a.normalizeSearch = a.normalizeQuery, a.normalizeHash = a.normalizeFragment, a.iso8859 = function() {
			var t = o.encode, e = o.decode;
			o.encode = escape, o.decode = decodeURIComponent;
			try {
				this.normalize();
			} finally {
				o.encode = t, o.decode = e;
			}
			return this;
		}, a.unicode = function() {
			var t = o.encode, e = o.decode;
			o.encode = y, o.decode = unescape;
			try {
				this.normalize();
			} finally {
				o.encode = t, o.decode = e;
			}
			return this;
		}, a.readable = function() {
			var e = this.clone();
			e.username("").password("").normalize();
			var n = "";
			if (e._parts.protocol && (n += e._parts.protocol + "://"), e._parts.hostname && (e.is("punycode") && t ? (n += t.toUnicode(e._parts.hostname), e._parts.port && (n += ":" + e._parts.port)) : n += e.host()), e._parts.hostname && e._parts.path && "/" !== e._parts.path.charAt(0) && (n += "/"), n += e.path(!0), e._parts.query) {
				for (var r = "", i = 0, a = e._parts.query.split("&"), s = a.length; i < s; i++) {
					var u = (a[i] || "").split("=");
					r += "&" + o.decodeQuery(u[0], this._parts.escapeQuerySpace).replace(/&/g, "%26"), void 0 !== u[1] && (r += "=" + o.decodeQuery(u[1], this._parts.escapeQuerySpace).replace(/&/g, "%26"));
				}
				n += "?" + r.substring(1);
			}
			return n + o.decodeQuery(e.hash(), !0);
		}, a.absoluteTo = function(t) {
			var e, n, r, i = this.clone(), a = [
				"protocol",
				"username",
				"password",
				"hostname",
				"port"
			];
			if (this._parts.urn) throw new Error("URNs do not have any generally defined hierarchical components");
			if (t instanceof o || (t = new o(t)), i._parts.protocol) return i;
			if (i._parts.protocol = t._parts.protocol, this._parts.hostname) return i;
			for (n = 0; r = a[n]; n++) i._parts[r] = t._parts[r];
			return i._parts.path ? (".." === i._parts.path.substring(-2) && (i._parts.path += "/"), "/" !== i.path().charAt(0) && (e = (e = t.directory()) || (0 === t.path().indexOf("/") ? "/" : ""), i._parts.path = (e ? e + "/" : "") + i._parts.path, i.normalizePath())) : (i._parts.path = t._parts.path, i._parts.query || (i._parts.query = t._parts.query)), i.build(), i;
		}, a.relativeTo = function(t) {
			var e, n, r, i, a, s = this.clone().normalize();
			if (s._parts.urn) throw new Error("URNs do not have any generally defined hierarchical components");
			if (t = new o(t).normalize(), e = s._parts, n = t._parts, i = s.path(), a = t.path(), "/" !== i.charAt(0)) throw new Error("URI is already relative");
			if ("/" !== a.charAt(0)) throw new Error("Cannot calculate a URI relative to another relative URI");
			if (e.protocol === n.protocol && (e.protocol = null), e.username !== n.username || e.password !== n.password) return s.build();
			if (null !== e.protocol || null !== e.username || null !== e.password) return s.build();
			if (e.hostname !== n.hostname || e.port !== n.port) return s.build();
			if (e.hostname = null, e.port = null, i === a) return e.path = "", s.build();
			if (!(r = o.commonPath(i, a))) return s.build();
			var u = n.path.substring(r.length).replace(/[^\/]*$/, "").replace(/.*?\//g, "../");
			return e.path = u + e.path.substring(r.length) || "./", s.build();
		}, a.equals = function(t) {
			var e, n, r, i, a, u = this.clone(), c = new o(t), h = {};
			if (u.normalize(), c.normalize(), u.toString() === c.toString()) return !0;
			if (r = u.query(), i = c.query(), u.query(""), c.query(""), u.toString() !== c.toString()) return !1;
			if (r.length !== i.length) return !1;
			for (a in e = o.parseQuery(r, this._parts.escapeQuerySpace), n = o.parseQuery(i, this._parts.escapeQuerySpace), e) if (s.call(e, a)) {
				if (l(e[a])) {
					if (!p(e[a], n[a])) return !1;
				} else if (e[a] !== n[a]) return !1;
				h[a] = !0;
			}
			for (a in n) if (s.call(n, a) && !h[a]) return !1;
			return !0;
		}, a.preventInvalidHostname = function(t) {
			return this._parts.preventInvalidHostname = !!t, this;
		}, a.duplicateQueryParameters = function(t) {
			return this._parts.duplicateQueryParameters = !!t, this;
		}, a.escapeQuerySpace = function(t) {
			return this._parts.escapeQuerySpace = !!t, this;
		}, o;
	};
	"object" == typeof e && e.exports ? e.exports = i(el(), nl(), rl()) : "function" == typeof define && define.amd ? define([
		"./punycode",
		"./IPv6",
		"./SecondLevelDomains"
	], i) : r.URI = i(r.punycode, r.IPv6, r.SecondLevelDomains, r);
})(), 1);
function al(t, e) {
	let n;
	return "undefined" != typeof document && (n = document), al._implementation(t, e, n);
}
function sl() {
	let t, e;
	const n = new Promise(function(n, r) {
		t = n, e = r;
	});
	return {
		resolve: t,
		reject: e,
		promise: n
	};
}
al._implementation = function(t, e, n) {
	if (!N(t)) throw new v("relative uri is required.");
	if (!N(e)) {
		if (void 0 === n) return t;
		e = n.baseURI ?? n.location.href;
	}
	const r = new ol.default(t);
	return "" !== r.scheme() ? r.toString() : r.absoluteTo(e).toString();
};
const ul = {};
function cl(t, e, n) {
	N(e) || (e = t.width), N(n) || (n = t.height);
	let r = ul[e];
	N(r) || (r = {}, ul[e] = r);
	let i = r[n];
	if (!N(i)) {
		const t = document.createElement("canvas");
		t.width = e, t.height = n, i = t.getContext("2d", { willReadFrequently: !0 }), i.globalCompositeOperation = "copy", r[n] = i;
	}
	return i.drawImage(t, 0, 0, e, n), i.getImageData(0, 0, e, n).data;
}
const ll = /^blob:/i;
function hl(t) {
	return M.typeOf.string("uri", t), ll.test(t);
}
let fl;
const pl = /^data:/i;
function dl(t) {
	return M.typeOf.string("uri", t), pl.test(t);
}
const ml = {
	UNISSUED: 0,
	ISSUED: 1,
	ACTIVE: 2,
	RECEIVED: 3,
	CANCELLED: 4,
	FAILED: 5
};
Object.freeze(ml);
const yl = {
	TERRAIN: 0,
	IMAGERY: 1,
	TILES3D: 2,
	OTHER: 3
};
function gl(t) {
	const e = (t = t ?? It.EMPTY_OBJECT).throttleByServer ?? !1, n = t.throttle ?? !1;
	this.url = t.url, this.requestFunction = t.requestFunction, this.cancelFunction = t.cancelFunction, this.priorityFunction = t.priorityFunction, this.priority = t.priority ?? 0, this.throttle = n, this.throttleByServer = e, this.type = t.type ?? yl.OTHER, this.serverKey = t.serverKey, this.state = ml.UNISSUED, this.deferred = void 0, this.cancelled = !1;
}
Object.freeze(yl), gl.prototype.cancel = function() {
	this.cancelled = !0;
}, gl.prototype.clone = function(t) {
	return N(t) ? (t.url = this.url, t.requestFunction = this.requestFunction, t.cancelFunction = this.cancelFunction, t.priorityFunction = this.priorityFunction, t.priority = this.priority, t.throttle = this.throttle, t.throttleByServer = this.throttleByServer, t.type = this.type, t.serverKey = this.serverKey, t.state = ml.UNISSUED, t.deferred = void 0, t.cancelled = !1, t) : new gl(this);
};
var wl = class {
	constructor(t, e, n) {
		this.statusCode = t, this.response = e, this.responseHeaders = "string" == typeof n ? function(t) {
			const e = {};
			if (!t) return e;
			const n = t.split("\r\n");
			for (let r = 0; r < n.length; ++r) {
				const t = n[r], i = t.indexOf(": ");
				i > 0 && (e[t.substring(0, i)] = t.substring(i + 2));
			}
			return e;
		}(n) : n;
	}
	toString() {
		let t = "Request has failed.";
		return N(this.statusCode) && (t += ` Status Code: ${this.statusCode}`), t;
	}
};
function El(t) {
	M.typeOf.object("options", t), M.defined("options.comparator", t.comparator), this._comparator = t.comparator, this._array = [], this._length = 0, this._maximumLength = void 0;
}
function Ol(t, e, n) {
	const r = t[e];
	t[e] = t[n], t[n] = r;
}
Object.defineProperties(El.prototype, {
	length: { get: function() {
		return this._length;
	} },
	internalArray: { get: function() {
		return this._array;
	} },
	maximumLength: {
		get: function() {
			return this._maximumLength;
		},
		set: function(t) {
			M.typeOf.number.greaterThanOrEquals("maximumLength", t, 0);
			const e = this._length;
			if (t < e) {
				const n = this._array;
				for (let r = t; r < e; ++r) n[r] = void 0;
				this._length = t, n.length = t;
			}
			this._maximumLength = t;
		}
	},
	comparator: { get: function() {
		return this._comparator;
	} }
}), El.prototype.reserve = function(t) {
	t = t ?? this._length, this._array.length = t;
}, El.prototype.heapify = function(t) {
	t = t ?? 0;
	const e = this._length, n = this._comparator, r = this._array;
	let i, o = !0;
	for (; o;) {
		const a = 2 * (t + 1), s = a - 1;
		i = s < e && n(r[s], r[t]) < 0 ? s : t, a < e && n(r[a], r[i]) < 0 && (i = a), i !== t ? (Ol(r, i, t), t = i) : o = !1;
	}
}, El.prototype.resort = function() {
	const t = this._length;
	for (let e = Math.ceil(t / 2); e >= 0; --e) this.heapify(e);
}, El.prototype.insert = function(t) {
	M.defined("element", t);
	const e = this._array, n = this._comparator, r = this._maximumLength;
	let i, o = this._length++;
	for (o < e.length ? e[o] = t : e.push(t); 0 !== o;) {
		const t = Math.floor((o - 1) / 2);
		if (!(n(e[o], e[t]) < 0)) break;
		Ol(e, o, t), o = t;
	}
	return N(r) && this._length > r && (i = e[r], this._length = r), i;
}, El.prototype.pop = function(t) {
	if (t = t ?? 0, 0 === this._length) return;
	M.typeOf.number.lessThan("index", t, this._length);
	const e = this._array, n = e[t];
	return Ol(e, t, --this._length), this.heapify(t), e[this._length] = void 0, n;
};
const _l = {
	numberOfAttemptedRequests: 0,
	numberOfActiveRequests: 0,
	numberOfCancelledRequests: 0,
	numberOfCancelledActiveRequests: 0,
	numberOfFailedRequests: 0,
	numberOfActiveRequestsEver: 0,
	lastNumberOfActiveRequests: 0
};
let bl = 20;
const Tl = new El({ comparator: function(t, e) {
	return t.priority - e.priority;
} });
Tl.maximumLength = bl, Tl.reserve(bl);
const xl = [];
let Al = {};
const Rl = "undefined" != typeof document ? new ol.default(document.location.href) : new ol.default(), Sl = new ea();
function Il() {}
function Nl(t) {
	N(t.priorityFunction) && (t.priority = t.priorityFunction());
}
function vl(t) {
	return t.state === ml.UNISSUED && (t.state = ml.ISSUED, t.deferred = sl()), t.deferred.promise;
}
function Ml(t) {
	const e = vl(t);
	return t.state = ml.ACTIVE, xl.push(t), ++_l.numberOfActiveRequests, ++_l.numberOfActiveRequestsEver, ++Al[t.serverKey], t.requestFunction().then(function(t) {
		return function(e) {
			if (t.state === ml.CANCELLED) return;
			const n = t.deferred;
			--_l.numberOfActiveRequests, --Al[t.serverKey], Sl.raiseEvent(), t.state = ml.RECEIVED, t.deferred = void 0, n.resolve(e);
		};
	}(t)).catch(function(t) {
		return function(e) {
			t.state !== ml.CANCELLED && (++_l.numberOfFailedRequests, --_l.numberOfActiveRequests, --Al[t.serverKey], Sl.raiseEvent(e), t.state = ml.FAILED, t.deferred.reject(e));
		};
	}(t)), e;
}
function Pl(t) {
	const e = t.state === ml.ACTIVE;
	if (t.state = ml.CANCELLED, ++_l.numberOfCancelledRequests, N(t.deferred)) {
		const e = t.deferred;
		e.promise.catch(() => {}), t.deferred = void 0, e.reject(new Nt(`Request cancelled: "${t.url}"`));
	}
	e && (--_l.numberOfActiveRequests, --Al[t.serverKey], ++_l.numberOfCancelledActiveRequests), N(t.cancelFunction) && t.cancelFunction();
}
Il.maximumRequests = 50, Il.maximumRequestsPerServer = 18, Il.requestsByServer = {}, Il.throttleRequests = !0, Il.debugShowStatistics = !1, Il.requestCompletedEvent = Sl, Object.defineProperties(Il, {
	statistics: { get: function() {
		return _l;
	} },
	priorityHeapLength: {
		get: function() {
			return bl;
		},
		set: function(t) {
			if (t < bl) for (; Tl.length > t;) Pl(Tl.pop());
			bl = t, Tl.maximumLength = t, Tl.reserve(t);
		}
	}
}), Il.serverHasOpenSlots = function(t, e) {
	e = e ?? 1;
	const n = Il.requestsByServer[t] ?? Il.maximumRequestsPerServer;
	return Al[t] + e <= n;
}, Il.heapHasOpenSlots = function(t) {
	return Tl.length + t <= bl;
}, Il.update = function() {
	let t, e, n = 0;
	const r = xl.length;
	for (t = 0; t < r; ++t) e = xl[t], e.cancelled && Pl(e), e.state === ml.ACTIVE ? n > 0 && (xl[t - n] = e) : ++n;
	xl.length -= n;
	const i = Tl.internalArray, o = Tl.length;
	for (t = 0; t < o; ++t) Nl(i[t]);
	Tl.resort();
	const a = Math.max(Il.maximumRequests - xl.length, 0);
	let s = 0;
	for (; s < a && Tl.length > 0;) e = Tl.pop(), e.cancelled ? Pl(e) : !e.throttleByServer || Il.serverHasOpenSlots(e.serverKey) ? (Ml(e), ++s) : Pl(e);
	Il.debugShowStatistics && (0 === _l.numberOfActiveRequests && _l.lastNumberOfActiveRequests > 0 && (_l.numberOfAttemptedRequests > 0 && (console.log(`Number of attempted requests: ${_l.numberOfAttemptedRequests}`), _l.numberOfAttemptedRequests = 0), _l.numberOfCancelledRequests > 0 && (console.log(`Number of cancelled requests: ${_l.numberOfCancelledRequests}`), _l.numberOfCancelledRequests = 0), _l.numberOfCancelledActiveRequests > 0 && (console.log(`Number of cancelled active requests: ${_l.numberOfCancelledActiveRequests}`), _l.numberOfCancelledActiveRequests = 0), _l.numberOfFailedRequests > 0 && (console.log(`Number of failed requests: ${_l.numberOfFailedRequests}`), _l.numberOfFailedRequests = 0)), _l.lastNumberOfActiveRequests = _l.numberOfActiveRequests);
}, Il.getServerKey = function(t) {
	M.typeOf.string("url", t);
	let e = new ol.default(t);
	"" === e.scheme() && (e = e.absoluteTo(Rl), e.normalize());
	let n = e.authority();
	return /:/.test(n) || (n = `${n}:${"https" === e.scheme() ? "443" : "80"}`), N(Al[n]) || (Al[n] = 0), n;
}, Il.request = function(t) {
	if (M.typeOf.object("request", t), M.typeOf.string("request.url", t.url), M.typeOf.func("request.requestFunction", t.requestFunction), dl(t.url) || hl(t.url)) return Sl.raiseEvent(), t.state = ml.RECEIVED, t.requestFunction();
	if (++_l.numberOfAttemptedRequests, N(t.serverKey) || (t.serverKey = Il.getServerKey(t.url)), Il.throttleRequests && t.throttleByServer && !Il.serverHasOpenSlots(t.serverKey)) return;
	if (!Il.throttleRequests || !t.throttle) return Ml(t);
	if (xl.length >= Il.maximumRequests) return;
	Nl(t);
	const e = Tl.insert(t);
	if (N(e)) {
		if (e === t) return;
		Pl(e);
	}
	return vl(t);
}, Il.clearForSpecs = function() {
	for (; Tl.length > 0;) Pl(Tl.pop());
	const t = xl.length;
	for (let e = 0; e < t; ++e) Pl(xl[e]);
	xl.length = 0, Al = {}, _l.numberOfAttemptedRequests = 0, _l.numberOfActiveRequests = 0, _l.numberOfCancelledRequests = 0, _l.numberOfCancelledActiveRequests = 0, _l.numberOfFailedRequests = 0, _l.numberOfActiveRequestsEver = 0, _l.lastNumberOfActiveRequests = 0;
}, Il.numberOfActiveRequestsByServer = function(t) {
	return Al[t];
}, Il.requestHeap = Tl;
const Cl = {};
let ql = {};
Cl.add = function(t, e) {
	if (!N(t)) throw new v("host is required.");
	if (!N(e) || e <= 0) throw new v("port is required to be greater than 0.");
	const n = `${t.toLowerCase()}:${e}`;
	N(ql[n]) || (ql[n] = !0);
}, Cl.remove = function(t, e) {
	if (!N(t)) throw new v("host is required.");
	if (!N(e) || e <= 0) throw new v("port is required to be greater than 0.");
	const n = `${t.toLowerCase()}:${e}`;
	N(ql[n]) && delete ql[n];
}, Cl.contains = function(t) {
	if (!N(t)) throw new v("url is required.");
	const e = function(t) {
		const e = new ol.default(t);
		e.normalize();
		let n = e.authority();
		if (0 !== n.length) {
			if (e.authority(n), -1 !== n.indexOf("@") && (n = n.split("@")[1]), -1 === n.indexOf(":")) {
				let t = e.scheme();
				if (0 === t.length && (t = window.location.protocol, t = t.substring(0, t.length - 1)), "http" === t) n += ":80";
				else {
					if ("https" !== t) return;
					n += ":443";
				}
			}
			return n;
		}
	}(t);
	return !(!N(e) || !N(ql[e]));
}, Cl.clear = function() {
	ql = {};
};
const Ll = function() {
	try {
		const t = new XMLHttpRequest();
		return t.open("GET", "#", !0), t.responseType = "blob", "blob" === t.responseType;
	} catch (t) {
		return !1;
	}
}();
function Ul(t) {
	"string" == typeof (t = t ?? It.EMPTY_OBJECT) && (t = { url: t }), M.typeOf.string("options.url", t.url), this._url = void 0, this._templateValues = Dl(t.templateValues, {}), this._queryParameters = Dl(t.queryParameters, {}), this.headers = Dl(t.headers, {}), this.request = t.request ?? new gl(), this.proxy = t.proxy, this.retryCallback = t.retryCallback, this.retryAttempts = t.retryAttempts ?? 0, this._retryCount = 0, t.parseUrl ?? !0 ? this.parseUrl(t.url, !0, !0) : this._url = t.url, this._credits = t.credits;
}
function Dl(t, e) {
	return N(t) ? Jc(t) : e;
}
let zl;
function jl(t, e, n) {
	if (!n) return tl(t, e);
	const r = Jc(t, !0);
	for (const i in e) if (e.hasOwnProperty(i)) {
		let t = r[i];
		const n = e[i];
		N(t) ? (Array.isArray(t) || (t = r[i] = [t]), r[i] = t.concat(n)) : r[i] = Array.isArray(n) ? n.slice() : n;
	}
	return r;
}
function Fl(t, e, n) {
	const r = {};
	r[e] = n, t.setQueryParameters(r);
	const i = t.request, o = t.url;
	i.url = o, i.requestFunction = function() {
		const t = sl();
		return window[n] = function(e) {
			t.resolve(e);
			try {
				delete window[n];
			} catch (t) {
				window[n] = void 0;
			}
		}, Ul._Implementations.loadAndExecuteScript(o, n, t), t.promise;
	};
	const a = Il.request(i);
	if (N(a)) return a.catch(function(r) {
		return i.state !== ml.FAILED ? Promise.reject(r) : t.retryOnError(r).then(function(o) {
			return o ? (i.state = ml.UNISSUED, i.deferred = void 0, Fl(t, e, n)) : Promise.reject(r);
		});
	});
}
function Bl(t) {
	if (t.state === ml.ISSUED || t.state === ml.ACTIVE) throw new Nt("The Resource is already being fetched.");
	t.state = ml.UNISSUED, t.deferred = void 0;
}
Ul.createIfNeeded = function(t) {
	return t instanceof Ul ? t.getDerivedResource({ request: t.request }) : "string" != typeof t ? t : new Ul({ url: t });
}, Ul.supportsImageBitmapOptions = function() {
	return N(zl) ? zl : "function" != typeof createImageBitmap ? (zl = Promise.resolve(!1), zl) : (zl = Ul.fetchBlob({ url: "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAIAAACQd1PeAAAABGdBTUEAAE4g3rEiDgAAACBjSFJNAAB6JgAAgIQAAPoAAACA6AAAdTAAAOpgAAA6mAAAF3CculE8AAAADElEQVQI12Ng6GAAAAEUAIngE3ZiAAAAAElFTkSuQmCC" }).then(function(t) {
		return Promise.all([createImageBitmap(t, {
			imageOrientation: "flipY",
			premultiplyAlpha: "none",
			colorSpaceConversion: "none"
		}), createImageBitmap(t)]);
	}).then(function(t) {
		const e = cl(t[0]), n = cl(t[1]);
		return e[1] !== n[1];
	}).catch(function() {
		return !1;
	}), zl);
}, Object.defineProperties(Ul, { isBlobSupported: { get: function() {
	return Ll;
} } }), Object.defineProperties(Ul.prototype, {
	queryParameters: { get: function() {
		return this._queryParameters;
	} },
	templateValues: { get: function() {
		return this._templateValues;
	} },
	url: {
		get: function() {
			return this.getUrlComponent(!0, !0);
		},
		set: function(t) {
			this.parseUrl(t, !1, !1);
		}
	},
	extension: { get: function() {
		return function(t) {
			if (!N(t)) throw new v("uri is required.");
			const e = new ol.default(t);
			e.normalize();
			let n = e.path(), r = n.lastIndexOf("/");
			return -1 !== r && (n = n.substr(r + 1)), r = n.lastIndexOf("."), n = -1 === r ? "" : n.substr(r + 1), n;
		}(this._url);
	} },
	isDataUri: { get: function() {
		return dl(this._url);
	} },
	isBlobUri: { get: function() {
		return hl(this._url);
	} },
	isCrossOriginUrl: { get: function() {
		return function(t) {
			N(fl) || (fl = document.createElement("a")), fl.href = window.location.href;
			const e = fl.host, n = fl.protocol;
			return fl.href = t, fl.href = fl.href, n !== fl.protocol || e !== fl.host;
		}(this._url);
	} },
	hasHeaders: { get: function() {
		return Object.keys(this.headers).length > 0;
	} },
	credits: { get: function() {
		return this._credits;
	} }
}), Ul.prototype.toString = function() {
	return this.getUrlComponent(!0, !0);
}, Ul.prototype.parseUrl = function(t, e, n, r) {
	let i = new ol.default(t);
	const o = 0 === (a = i.query()).length ? {} : -1 === a.indexOf("=") ? { [a]: void 0 } : function(t) {
		if (!N(t)) throw new v("queryString is required.");
		const e = {};
		if ("" === t) return e;
		const n = t.replace(/\+/g, "%20").split(/[&;]/);
		for (let r = 0, i = n.length; r < i; ++r) {
			const t = n[r].split("="), i = decodeURIComponent(t[0]);
			let o = t[1];
			o = N(o) ? decodeURIComponent(o) : "";
			const a = e[i];
			"string" == typeof a ? e[i] = [a, o] : Array.isArray(a) ? a.push(o) : e[i] = o;
		}
		return e;
	}(a);
	var a;
	this._queryParameters = e ? jl(o, this.queryParameters, n) : o, i.search(""), i.fragment(""), N(r) && "" === i.scheme() && (i = i.absoluteTo(al(r))), this._url = i.toString();
}, Ul.prototype.getUrlComponent = function(t, e) {
	if (this.isDataUri) return this._url;
	let n = this._url;
	t && (n = `${n}${function(t) {
		const e = Object.keys(t);
		return 0 === e.length ? "" : 1 !== e.length || N(t[e[0]]) ? `?${function(t) {
			if (!N(t)) throw new v("obj is required.");
			let e = "";
			for (const n in t) if (t.hasOwnProperty(n)) {
				const r = t[n], i = `${encodeURIComponent(n)}=`;
				if (Array.isArray(r)) for (let t = 0, n = r.length; t < n; ++t) e += `${i + encodeURIComponent(r[t])}&`;
				else e += `${i + encodeURIComponent(r)}&`;
			}
			return e = e.slice(0, -1), e;
		}(t)}` : `?${e[0]}`;
	}(this.queryParameters)}`), n = n.replace(/%7B/g, "{").replace(/%7D/g, "}");
	const r = this._templateValues;
	return Object.keys(r).length > 0 && (n = n.replace(/{(.*?)}/g, function(t, e) {
		const n = r[e];
		return N(n) ? encodeURIComponent(n) : t;
	})), e && N(this.proxy) && (n = this.proxy.getURL(n)), n;
}, Ul.prototype.setQueryParameters = function(t, e) {
	this._queryParameters = e ? jl(this._queryParameters, t, !1) : jl(t, this._queryParameters, !1);
}, Ul.prototype.appendQueryParameters = function(t) {
	this._queryParameters = jl(t, this._queryParameters, !0);
}, Ul.prototype.setTemplateValues = function(t, e) {
	this._templateValues = e ? tl(this._templateValues, t) : tl(t, this._templateValues);
}, Ul.prototype.getDerivedResource = function(t) {
	const e = this.clone();
	if (e._retryCount = 0, N(t.url)) {
		const n = t.preserveQueryParameters ?? !1;
		e.parseUrl(t.url, !0, n, this._url);
	}
	return N(t.queryParameters) && (e._queryParameters = tl(t.queryParameters, e.queryParameters)), N(t.templateValues) && (e._templateValues = tl(t.templateValues, e.templateValues)), N(t.headers) && (e.headers = tl(t.headers, e.headers)), N(t.proxy) && (e.proxy = t.proxy), N(t.request) && (e.request = t.request), N(t.retryCallback) && (e.retryCallback = t.retryCallback), N(t.retryAttempts) && (e.retryAttempts = t.retryAttempts), e;
}, Ul.prototype.retryOnError = function(t) {
	const e = this.retryCallback;
	if ("function" != typeof e || this._retryCount >= this.retryAttempts) return Promise.resolve(!1);
	const n = this;
	return Promise.resolve(e(this, t)).then(function(t) {
		return ++n._retryCount, t;
	});
}, Ul.prototype.clone = function(t) {
	return N(t) ? (t._url = this._url, t._queryParameters = Jc(this._queryParameters), t._templateValues = Jc(this._templateValues), t.headers = Jc(this.headers), t.proxy = this.proxy, t.retryCallback = this.retryCallback, t.retryAttempts = this.retryAttempts, t._retryCount = 0, t.request = this.request.clone(), t) : new Ul({
		url: this._url,
		queryParameters: this.queryParameters,
		templateValues: this.templateValues,
		headers: this.headers,
		proxy: this.proxy,
		retryCallback: this.retryCallback,
		retryAttempts: this.retryAttempts,
		request: this.request.clone(),
		parseUrl: !1,
		credits: N(this.credits) ? this.credits.slice() : void 0
	});
}, Ul.prototype.getBaseUri = function(t) {
	return function(t, e) {
		if (!N(t)) throw new v("uri is required.");
		let n = "";
		const r = t.lastIndexOf("/");
		return -1 !== r && (n = t.substring(0, r + 1)), e ? (0 !== (t = new ol.default(t)).query().length && (n += `?${t.query()}`), 0 !== t.fragment().length && (n += `#${t.fragment()}`), n) : n;
	}(this.getUrlComponent(t), t);
}, Ul.prototype.appendForwardSlash = function() {
	var t;
	this._url = (0 !== (t = this._url).length && "/" === t[t.length - 1] || (t = `${t}/`), t);
}, Ul.prototype.fetchArrayBuffer = function() {
	return this.fetch({ responseType: "arraybuffer" });
}, Ul.fetchArrayBuffer = function(t) {
	return new Ul(t).fetchArrayBuffer();
}, Ul.prototype.fetchBlob = function() {
	return this.fetch({ responseType: "blob" });
}, Ul.fetchBlob = function(t) {
	return new Ul(t).fetchBlob();
}, Ul.prototype.fetchImage = function(t) {
	const e = (t = t ?? It.EMPTY_OBJECT).preferImageBitmap ?? !1, n = t.preferBlob ?? !1, r = t.flipY ?? !1, i = t.skipColorSpaceConversion ?? !1;
	if (Bl(this.request), !Ll || this.isDataUri || this.isBlobUri || !this.hasHeaders && !n) return this._fetchImage({
		resource: this,
		flipY: r,
		skipColorSpaceConversion: i,
		preferImageBitmap: e
	});
	const o = this.fetchBlob();
	if (!N(o)) return;
	let a, s, u, c;
	return Ul.supportsImageBitmapOptions().then(function(t) {
		return a = t, s = a && e, o;
	}).then(function(t) {
		if (N(t)) return c = t, s ? Ul.createImageBitmapFromBlob(t, {
			flipY: r,
			premultiplyAlpha: !1,
			skipColorSpaceConversion: i
		}) : (u = new Ul({ url: window.URL.createObjectURL(t) }), u._fetchImage({
			flipY: r,
			skipColorSpaceConversion: i,
			preferImageBitmap: !1
		}));
	}).then(function(t) {
		if (N(t)) return t.blob = c, s || window.URL.revokeObjectURL(u.url), t;
	}).catch(function(t) {
		return N(u) && window.URL.revokeObjectURL(u.url), t.blob = c, Promise.reject(t);
	});
}, Ul.prototype._fetchImage = function(t) {
	const e = this, n = t.flipY, r = t.skipColorSpaceConversion, i = t.preferImageBitmap, o = e.request;
	o.url = e.url, o.requestFunction = function() {
		let t = !1;
		e.isDataUri || e.isBlobUri || (t = e.isCrossOriginUrl);
		const a = sl();
		return Ul._Implementations.createImage(o, t, a, n, r, i), a.promise;
	};
	const a = Il.request(o);
	if (N(a)) return a.catch(function(t) {
		return o.state !== ml.FAILED ? Promise.reject(t) : e.retryOnError(t).then(function(a) {
			return a ? (o.state = ml.UNISSUED, o.deferred = void 0, e._fetchImage({
				flipY: n,
				skipColorSpaceConversion: r,
				preferImageBitmap: i
			})) : Promise.reject(t);
		});
	});
}, Ul.fetchImage = function(t) {
	return new Ul(t).fetchImage({
		flipY: t.flipY,
		skipColorSpaceConversion: t.skipColorSpaceConversion,
		preferBlob: t.preferBlob,
		preferImageBitmap: t.preferImageBitmap
	});
}, Ul.prototype.fetchText = function() {
	return this.fetch({ responseType: "text" });
}, Ul.fetchText = function(t) {
	return new Ul(t).fetchText();
}, Ul.prototype.fetchJson = function() {
	const t = this.fetch({
		responseType: "text",
		headers: { Accept: "application/json,*/*;q=0.01" }
	});
	if (N(t)) return t.then(function(t) {
		if (N(t)) return JSON.parse(t);
	});
}, Ul.fetchJson = function(t) {
	return new Ul(t).fetchJson();
}, Ul.prototype.fetchXML = function() {
	return this.fetch({
		responseType: "document",
		overrideMimeType: "text/xml"
	});
}, Ul.fetchXML = function(t) {
	return new Ul(t).fetchXML();
}, Ul.prototype.fetchJsonp = function(t) {
	let e;
	t = t ?? "callback", Bl(this.request);
	do
		e = `loadJsonp${q.nextRandomNumber().toString().substring(2, 8)}`;
	while (N(window[e]));
	return Fl(this, t, e);
}, Ul.fetchJsonp = function(t) {
	return new Ul(t).fetchJsonp(t.callbackParameterName);
}, Ul.prototype._makeRequest = function(t) {
	const e = this;
	Bl(e.request);
	const n = e.request, r = e.url;
	n.url = r, n.requestFunction = function() {
		const i = t.responseType, o = tl(t.headers, e.headers), a = t.overrideMimeType, s = t.method, u = t.data, c = sl(), l = Ul._Implementations.loadWithXhr(r, i, s, u, o, c, a);
		return N(l) && N(l.abort) && (n.cancelFunction = function() {
			l.abort();
		}), c.promise;
	};
	const i = Il.request(n);
	if (N(i)) return i.then(function(t) {
		return n.cancelFunction = void 0, t;
	}).catch(function(r) {
		return n.cancelFunction = void 0, n.state !== ml.FAILED ? Promise.reject(r) : e.retryOnError(r).then(function(i) {
			return i ? (n.state = ml.UNISSUED, n.deferred = void 0, e.fetch(t)) : Promise.reject(r);
		});
	});
};
const Gl = /^data:(.*?)(;base64)?,(.*)$/;
function kl(t, e) {
	const n = decodeURIComponent(e);
	return t ? atob(n) : n;
}
function Wl(t, e) {
	const n = kl(t, e), r = new ArrayBuffer(n.length), i = new Uint8Array(r);
	for (let o = 0; o < n.length; o++) i[o] = n.charCodeAt(o);
	return r;
}
Ul.prototype.fetch = function(t) {
	return (t = Dl(t, {})).method = "GET", this._makeRequest(t);
}, Ul.fetch = function(t) {
	return new Ul(t).fetch({
		responseType: t.responseType,
		overrideMimeType: t.overrideMimeType
	});
}, Ul.prototype.delete = function(t) {
	return (t = Dl(t, {})).method = "DELETE", this._makeRequest(t);
}, Ul.delete = function(t) {
	return new Ul(t).delete({
		responseType: t.responseType,
		overrideMimeType: t.overrideMimeType,
		data: t.data
	});
}, Ul.prototype.head = function(t) {
	return (t = Dl(t, {})).method = "HEAD", this._makeRequest(t);
}, Ul.head = function(t) {
	return new Ul(t).head({
		responseType: t.responseType,
		overrideMimeType: t.overrideMimeType
	});
}, Ul.prototype.options = function(t) {
	return (t = Dl(t, {})).method = "OPTIONS", this._makeRequest(t);
}, Ul.options = function(t) {
	return new Ul(t).options({
		responseType: t.responseType,
		overrideMimeType: t.overrideMimeType
	});
}, Ul.prototype.post = function(t, e) {
	return M.defined("data", t), (e = Dl(e, {})).method = "POST", e.data = t, this._makeRequest(e);
}, Ul.post = function(t) {
	return new Ul(t).post(t.data, {
		responseType: t.responseType,
		overrideMimeType: t.overrideMimeType
	});
}, Ul.prototype.put = function(t, e) {
	return M.defined("data", t), (e = Dl(e, {})).method = "PUT", e.data = t, this._makeRequest(e);
}, Ul.put = function(t) {
	return new Ul(t).put(t.data, {
		responseType: t.responseType,
		overrideMimeType: t.overrideMimeType
	});
}, Ul.prototype.patch = function(t, e) {
	return M.defined("data", t), (e = Dl(e, {})).method = "PATCH", e.data = t, this._makeRequest(e);
}, Ul.patch = function(t) {
	return new Ul(t).patch(t.data, {
		responseType: t.responseType,
		overrideMimeType: t.overrideMimeType
	});
}, Ul._Implementations = {}, Ul._Implementations.loadImageElement = function(t, e, n) {
	const r = new Image();
	r.onload = function() {
		0 === r.naturalWidth && 0 === r.naturalHeight && 0 === r.width && 0 === r.height && (r.width = 300, r.height = 150), n.resolve(r);
	}, r.onerror = function(t) {
		n.reject(t);
	}, e && (Cl.contains(t) ? r.crossOrigin = "use-credentials" : r.crossOrigin = ""), r.src = t;
}, Ul._Implementations.createImage = function(t, e, n, r, i, o, a) {
	const s = t.url;
	Ul.supportsImageBitmapOptions().then(function(u) {
		if (!u || !o) return void Ul._Implementations.loadImageElement(s, e, n);
		const c = sl(), l = Ul._Implementations.loadWithXhr(s, "blob", "GET", void 0, a, c, void 0, void 0, void 0);
		return N(l) && N(l.abort) && (t.cancelFunction = function() {
			l.abort();
		}), c.promise.then(function(t) {
			if (N(t)) return Ul.createImageBitmapFromBlob(t, {
				flipY: r,
				premultiplyAlpha: !1,
				skipColorSpaceConversion: i
			});
			n.reject(new Nt(`Successfully retrieved ${s} but it contained no content.`));
		}).then(function(t) {
			n.resolve(t);
		});
	}).catch(function(t) {
		n.reject(t);
	});
}, Ul.createImageBitmapFromBlob = function(t, e) {
	return M.defined("options", e), M.typeOf.bool("options.flipY", e.flipY), M.typeOf.bool("options.premultiplyAlpha", e.premultiplyAlpha), M.typeOf.bool("options.skipColorSpaceConversion", e.skipColorSpaceConversion), createImageBitmap(t, {
		imageOrientation: e.flipY ? "flipY" : "none",
		premultiplyAlpha: e.premultiplyAlpha ? "premultiply" : "none",
		colorSpaceConversion: e.skipColorSpaceConversion ? "none" : "default"
	});
};
const Hl = "undefined" == typeof XMLHttpRequest;
Ul._Implementations.loadWithXhr = function(t, e, n, r, i, o, a) {
	const s = Gl.exec(t);
	if (null !== s) return void o.resolve(function(t, e) {
		e = e ?? "";
		const n = t[1], r = !!t[2], i = t[3];
		let o, a;
		switch (e) {
			case "":
			case "text": return kl(r, i);
			case "arraybuffer": return Wl(r, i);
			case "blob": return o = Wl(r, i), new Blob([o], { type: n });
			case "document": return a = new DOMParser(), a.parseFromString(kl(r, i), n);
			case "json": return JSON.parse(kl(r, i));
			default: throw new v(`Unhandled responseType: ${e}`);
		}
	}(s, e));
	if (Hl) return void function(t, e, n, r, i, o) {
		fetch(t, {
			method: n,
			headers: i
		}).then(async (t) => {
			if (!t.ok) {
				const e = {};
				t.headers.forEach((t, n) => {
					e[n] = t;
				}), o.reject(new wl(t.status, t, e));
				return;
			}
			switch (e) {
				case "text":
					o.resolve(t.text());
					break;
				case "json":
					o.resolve(t.json());
					break;
				default: o.resolve(new Uint8Array(await t.arrayBuffer()).buffer);
			}
		}).catch(() => {
			o.reject(new wl());
		});
	}(t, e, n, 0, i, o);
	const u = new XMLHttpRequest();
	if (Cl.contains(t) && (u.withCredentials = !0), u.open(n, t, !0), N(a) && N(u.overrideMimeType) && u.overrideMimeType(a), N(i)) for (const l in i) i.hasOwnProperty(l) && u.setRequestHeader(l, i[l]);
	N(e) && (u.responseType = e);
	let c = !1;
	return "string" == typeof t && (c = 0 === t.indexOf("file://") || "undefined" != typeof window && "file://" === window.location.origin), u.onload = function() {
		if ((u.status < 200 || u.status >= 300) && (!c || 0 !== u.status)) return void o.reject(new wl(u.status, u.response, u.getAllResponseHeaders()));
		const t = u.response, r = u.responseType;
		if ("HEAD" === n || "OPTIONS" === n) {
			const t = u.getAllResponseHeaders().trim().split(/[\r\n]+/), e = {};
			t.forEach(function(t) {
				const n = t.split(": "), r = n.shift();
				e[r] = n.join(": ");
			}), o.resolve(e);
			return;
		}
		if (204 === u.status) o.resolve(void 0);
		else if (!N(t) || N(e) && r !== e) if ("json" === e && "string" == typeof t) try {
			o.resolve(JSON.parse(t));
		} catch (t) {
			o.reject(t);
		}
		else ("" === r || "document" === r) && N(u.responseXML) && u.responseXML.hasChildNodes() ? o.resolve(u.responseXML) : "" !== r && "text" !== r || !N(u.responseText) ? o.reject(new Nt("Invalid XMLHttpRequest response type.")) : o.resolve(u.responseText);
		else o.resolve(t);
	}, u.onerror = function(t) {
		o.reject(new wl());
	}, u.send(r), u;
}, Ul._Implementations.loadAndExecuteScript = function(t, e, n) {
	return function(t) {
		const e = document.createElement("script");
		return e.async = !0, e.src = t, new Promise((t, n) => {
			window.crossOriginIsolated && e.setAttribute("crossorigin", "anonymous");
			const r = document.getElementsByTagName("head")[0];
			e.onload = function() {
				e.onload = void 0, r.removeChild(e), t();
			}, e.onerror = function(t) {
				n(t);
			}, r.appendChild(e);
		});
	}(t).catch(function(t) {
		n.reject(t);
	});
}, Ul._DefaultImplementations = {}, Ul._DefaultImplementations.createImage = Ul._Implementations.createImage, Ul._DefaultImplementations.loadWithXhr = Ul._Implementations.loadWithXhr, Ul._DefaultImplementations.loadAndExecuteScript = Ul._Implementations.loadAndExecuteScript, Ul.DEFAULT = Object.freeze(new Ul({ url: "undefined" == typeof document ? "" : document.location.href.split("?")[0] }));
const Vl = /((?:.*\/)|^)Cesium\.js(?:\?|\#|$)/;
let Xl, Yl, $l;
function Zl(t) {
	return "undefined" == typeof document ? t : (N(Xl) || (Xl = document.createElement("a")), Xl.href = t, Xl.href);
}
function Ql() {
	if (N(Yl)) return Yl;
	let t;
	if (t = "undefined" != typeof CESIUM_BASE_URL ? CESIUM_BASE_URL : N(import.meta.url) ? al(".", import.meta.url) : "object" == typeof define && N(define.amd) && !define.amd.toUrlUndefined && N(u.toUrl) ? al("..", th("Core/buildModuleUrl.js")) : function() {
		const t = document.getElementsByTagName("script");
		for (let e = 0, n = t.length; e < n; ++e) {
			const n = t[e].getAttribute("src"), r = Vl.exec(n);
			if (null !== r) return r[1];
		}
	}(), !N(t)) throw new v("Unable to determine Cesium base URL automatically, try defining a global variable called CESIUM_BASE_URL.");
	return Yl = new Ul({ url: Zl(t) }), Yl.appendForwardSlash(), Yl;
}
function Kl(t) {
	return Zl(u.toUrl(`../${t}`));
}
function Jl(t) {
	return Ql().getDerivedResource({ url: t }).url;
}
function th(t) {
	return N($l) || ($l = "object" == typeof define && N(define.amd) && !define.amd.toUrlUndefined && N(u.toUrl) ? Kl : Jl), $l(t);
}
th._cesiumScriptRegex = Vl, th._buildModuleUrlFromBaseUrl = Jl, th._clearBaseResource = function() {
	Yl = void 0;
}, th.setBaseUrl = function(t) {
	Yl = Ul.DEFAULT.getDerivedResource({ url: t });
}, th.getCesiumBaseUrl = Ql;
const eh = {
	MORPHING: 0,
	COLUMBUS_VIEW: 1,
	SCENE2D: 2,
	SCENE3D: 3,
	getMorphTime: function(t) {
		return t === eh.SCENE3D ? 1 : t !== eh.MORPHING ? 0 : void 0;
	}
};
Object.freeze(eh);
const nh = {}, rh = new J(0, 0, 0, 1);
let ih = new J();
const oh = new zn(), ah = new D(), sh = new D();
nh.worldToWindowCoordinates = function(t, e, n) {
	return nh.worldWithEyeOffsetToWindowCoordinates(t, e, k.ZERO, n);
};
const uh = new J(), ch = new k();
function lh(t, e, n, r) {
	const i = n.viewMatrix, o = Pt.multiplyByVector(i, J.fromElements(t.x, t.y, t.z, 1, uh), uh), a = k.multiplyComponents(e, k.normalize(o, ch), ch);
	return o.x += e.x + a.x, o.y += e.y + a.y, o.z += a.z, Pt.multiplyByVector(n.frustum.projectionMatrix, o, r);
}
const hh = new se(Math.PI, q.PI_OVER_TWO), fh = new k(), ph = new k();
nh.worldWithEyeOffsetToWindowCoordinates = function(t, e, n, r) {
	if (!N(t)) throw new v("scene is required.");
	if (!N(e)) throw new v("position is required.");
	const i = t.frameState, o = nh.computeActualEllipsoidPosition(i, e, rh);
	if (!N(o)) return;
	const a = t.canvas, s = oh;
	s.x = 0, s.y = 0, s.width = a.clientWidth, s.height = a.clientHeight;
	const u = t.camera;
	let c = !1;
	if (i.mode === eh.SCENE2D) {
		const e = t.mapProjection, i = hh, l = e.project(i, fh), h = k.clone(u.position, ph), f = u.frustum.clone(), p = Pt.computeViewportTransformation(s, 0, 1, new Pt()), d = u.frustum.projectionMatrix, m = u.positionWC.y, y = k.fromElements(q.sign(m) * l.x - m, 0, -u.positionWC.x), g = Qe.pointToGLWindowCoordinates(d, p, y);
		if (0 === m || g.x <= 0 || g.x >= a.clientWidth) c = !0;
		else {
			if (g.x > .5 * a.clientWidth) {
				s.width = g.x, u.frustum.right = l.x - m, ih = lh(o, n, u, ih), nh.clipToGLWindowCoordinates(s, ih, ah), s.x += g.x, u.position.x = -u.position.x;
				const t = u.frustum.right;
				u.frustum.right = -u.frustum.left, u.frustum.left = -t, ih = lh(o, n, u, ih), nh.clipToGLWindowCoordinates(s, ih, sh);
			} else {
				s.x += g.x, s.width -= g.x, u.frustum.left = -l.x - m, ih = lh(o, n, u, ih), nh.clipToGLWindowCoordinates(s, ih, ah), s.x = s.x - s.width, u.position.x = -u.position.x;
				const t = u.frustum.left;
				u.frustum.left = -u.frustum.right, u.frustum.right = -t, ih = lh(o, n, u, ih), nh.clipToGLWindowCoordinates(s, ih, sh);
			}
			k.clone(h, u.position), u.frustum = f.clone(), ((r = D.clone(ah, r)).x < 0 || r.x > a.clientWidth) && (r.x = sh.x);
		}
	}
	if (i.mode !== eh.SCENE2D || c) {
		if (ih = lh(o, n, u, ih), ih.z < 0 && !(u.frustum instanceof Zc) && !(u.frustum instanceof Wc)) return;
		r = nh.clipToGLWindowCoordinates(s, ih, r);
	}
	return r.y = a.clientHeight - r.y, r;
}, nh.worldToDrawingBufferCoordinates = function(t, e, n) {
	if (N(n = nh.worldToWindowCoordinates(t, e, n))) return nh.transformWindowToDrawingBuffer(t, n, n);
};
const dh = new k(), mh = new se();
nh.computeActualEllipsoidPosition = function(t, e, n) {
	const r = t.mode;
	if (r === eh.SCENE3D) return k.clone(e, n);
	const i = t.mapProjection, o = i.ellipsoid.cartesianToCartographic(e, mh);
	if (!N(o)) return;
	if (i.project(o, dh), r === eh.COLUMBUS_VIEW) return k.fromElements(dh.z, dh.x, dh.y, n);
	if (r === eh.SCENE2D) return k.fromElements(0, dh.x, dh.y, n);
	const a = t.morphTime;
	return k.fromElements(q.lerp(dh.z, e.x, a), q.lerp(dh.x, e.y, a), q.lerp(dh.y, e.z, a), n);
};
const yh = new k(), gh = new k(), wh = new Pt();
nh.clipToGLWindowCoordinates = function(t, e, n) {
	return k.divideByScalar(e, e.w, yh), Pt.computeViewportTransformation(t, 0, 1, wh), Pt.multiplyByPoint(wh, yh, gh), D.fromCartesian3(gh, n);
}, nh.transformWindowToDrawingBuffer = function(t, e, n) {
	const r = t.canvas, i = t.drawingBufferWidth / r.clientWidth, o = t.drawingBufferHeight / r.clientHeight;
	return D.fromElements(e.x * i, e.y * o, n);
};
const Eh = new J(), Oh = new J();
nh.drawingBufferToWorldCoordinates = function(t, e, n, r) {
	const i = t.context.uniformState, o = i.currentFrustum, a = o.x, s = o.y;
	if (t.frameState.useLogDepth) {
		const t = n * i.log2FarDepthFromNearPlusOne;
		n = s * (1 - a / (Math.pow(2, t) - 1 + a)) / (s - a);
	}
	const u = t.view.passState.viewport, c = J.clone(J.UNIT_W, Eh);
	let l;
	c.x = (e.x - u.x) / u.width * 2 - 1, c.y = (e.y - u.y) / u.height * 2 - 1, c.z = 2 * n - 1, c.w = 1;
	let h = t.camera.frustum;
	if (N(h.fovy)) {
		l = Pt.multiplyByVector(i.inverseViewProjection, c, Oh);
		const t = 1 / l.w;
		k.multiplyByScalar(l, t, l);
	} else {
		const t = h.offCenterFrustum;
		N(t) && (h = t), l = Oh, l.x = .5 * (c.x * (h.right - h.left) + h.left + h.right), l.y = .5 * (c.y * (h.top - h.bottom) + h.bottom + h.top), l.z = .5 * (c.z * (a - s) - a - s), l.w = 1, l = Pt.multiplyByVector(i.inverseView, l, l);
	}
	return k.fromCartesian4(l, r);
};
const _h = new k();
function bh(t, e, n, r, i) {
	this.xPoleWander = t, this.yPoleWander = e, this.xPoleOffset = n, this.yPoleOffset = r, this.ut1MinusUtc = i;
}
function Th(t) {
	t = t ?? It.EMPTY_OBJECT, this._dates = void 0, this._samples = void 0, this._dateColumn = -1, this._xPoleWanderRadiansColumn = -1, this._yPoleWanderRadiansColumn = -1, this._ut1MinusUtcSecondsColumn = -1, this._xCelestialPoleOffsetRadiansColumn = -1, this._yCelestialPoleOffsetRadiansColumn = -1, this._taiMinusUtcSecondsColumn = -1, this._columnCount = 0, this._lastIndex = -1, this._addNewLeapSeconds = t.addNewLeapSeconds ?? !0, N(t.data) ? Ah(this, t.data) : Ah(this, {
		columnNames: [
			"dateIso8601",
			"modifiedJulianDateUtc",
			"xPoleWanderRadians",
			"yPoleWanderRadians",
			"ut1MinusUtcSeconds",
			"lengthOfDayCorrectionSeconds",
			"xCelestialPoleOffsetRadians",
			"yCelestialPoleOffsetRadians",
			"taiMinusUtcSeconds"
		],
		samples: []
	});
}
function xh(t, e) {
	return Na.compare(t.julianDate, e);
}
function Ah(t, e) {
	if (!N(e.columnNames)) throw new Nt("Error in loaded EOP data: The columnNames property is required.");
	if (!N(e.samples)) throw new Nt("Error in loaded EOP data: The samples property is required.");
	const n = e.columnNames.indexOf("modifiedJulianDateUtc"), r = e.columnNames.indexOf("xPoleWanderRadians"), i = e.columnNames.indexOf("yPoleWanderRadians"), o = e.columnNames.indexOf("ut1MinusUtcSeconds"), a = e.columnNames.indexOf("xCelestialPoleOffsetRadians"), s = e.columnNames.indexOf("yCelestialPoleOffsetRadians"), u = e.columnNames.indexOf("taiMinusUtcSeconds");
	if (n < 0 || r < 0 || i < 0 || o < 0 || a < 0 || s < 0 || u < 0) throw new Nt("Error in loaded EOP data: The columnNames property must include modifiedJulianDateUtc, xPoleWanderRadians, yPoleWanderRadians, ut1MinusUtcSeconds, xCelestialPoleOffsetRadians, yCelestialPoleOffsetRadians, and taiMinusUtcSeconds columns");
	const c = t._samples = e.samples, l = t._dates = [];
	let h;
	t._dateColumn = n, t._xPoleWanderRadiansColumn = r, t._yPoleWanderRadiansColumn = i, t._ut1MinusUtcSecondsColumn = o, t._xCelestialPoleOffsetRadiansColumn = a, t._yCelestialPoleOffsetRadiansColumn = s, t._taiMinusUtcSecondsColumn = u, t._columnCount = e.columnNames.length, t._lastIndex = void 0;
	const f = t._addNewLeapSeconds;
	for (let p = 0, d = c.length; p < d; p += t._columnCount) {
		const t = c[p + n], e = c[p + u], r = new Na(t + ca.MODIFIED_JULIAN_DATE_DIFFERENCE, e, la.TAI);
		if (l.push(r), f) {
			if (e !== h && N(h)) {
				const t = Na.leapSeconds, n = ia(t, r, xh);
				if (n < 0) {
					const i = new ua(r, e);
					t.splice(~n, 0, i);
				}
			}
			h = e;
		}
	}
}
function Rh(t, e, n, r, i) {
	const o = n * r;
	i.xPoleWander = e[o + t._xPoleWanderRadiansColumn], i.yPoleWander = e[o + t._yPoleWanderRadiansColumn], i.xPoleOffset = e[o + t._xCelestialPoleOffsetRadiansColumn], i.yPoleOffset = e[o + t._yCelestialPoleOffsetRadiansColumn], i.ut1MinusUtc = e[o + t._ut1MinusUtcSecondsColumn];
}
function Sh(t, e, n) {
	return e + t * (n - e);
}
function Ih(t, e, n, r, i, o, a) {
	const s = t._columnCount;
	if (o > e.length - 1) return a.xPoleWander = 0, a.yPoleWander = 0, a.xPoleOffset = 0, a.yPoleOffset = 0, a.ut1MinusUtc = 0, a;
	const u = e[i], c = e[o];
	if (u.equals(c) || r.equals(u)) return Rh(t, n, i, s, a), a;
	if (r.equals(c)) return Rh(t, n, o, s, a), a;
	const l = Na.secondsDifference(r, u) / Na.secondsDifference(c, u), h = i * s, f = o * s;
	let p = n[h + t._ut1MinusUtcSecondsColumn], d = n[f + t._ut1MinusUtcSecondsColumn];
	const m = d - p;
	if (m > .5 || m < -.5) {
		const e = n[h + t._taiMinusUtcSecondsColumn], i = n[f + t._taiMinusUtcSecondsColumn];
		e !== i && (c.equals(r) ? p = d : d -= i - e);
	}
	return a.xPoleWander = Sh(l, n[h + t._xPoleWanderRadiansColumn], n[f + t._xPoleWanderRadiansColumn]), a.yPoleWander = Sh(l, n[h + t._yPoleWanderRadiansColumn], n[f + t._yPoleWanderRadiansColumn]), a.xPoleOffset = Sh(l, n[h + t._xCelestialPoleOffsetRadiansColumn], n[f + t._xCelestialPoleOffsetRadiansColumn]), a.yPoleOffset = Sh(l, n[h + t._yCelestialPoleOffsetRadiansColumn], n[f + t._yCelestialPoleOffsetRadiansColumn]), a.ut1MinusUtc = Sh(l, p, d), a;
}
function Nh(t, e, n) {
	this.x = t, this.y = e, this.s = n;
}
function vh(t) {
	t = t ?? It.EMPTY_OBJECT, this._xysFileUrlTemplate = Ul.createIfNeeded(t.xysFileUrlTemplate), this._interpolationOrder = t.interpolationOrder ?? 9, this._sampleZeroJulianEphemerisDate = t.sampleZeroJulianEphemerisDate ?? 2442396.5, this._sampleZeroDateTT = new Na(this._sampleZeroJulianEphemerisDate, 0, la.TAI), this._stepSizeDays = t.stepSizeDays ?? 1, this._samplesPerXysFile = t.samplesPerXysFile ?? 1e3, this._totalSamples = t.totalSamples ?? 27426, this._samples = new Array(3 * this._totalSamples), this._chunkDownloadsInProgress = [];
	const e = this._interpolationOrder, n = this._denominators = new Array(e + 1), r = this._xTable = new Array(e + 1), i = Math.pow(this._stepSizeDays, e);
	for (let o = 0; o <= e; ++o) {
		n[o] = i, r[o] = o * this._stepSizeDays;
		for (let t = 0; t <= e; ++t) t !== o && (n[o] *= o - t);
		n[o] = 1 / n[o];
	}
	this._work = new Array(e + 1), this._coef = new Array(e + 1);
}
nh.actualEllipsoidPositionToCartographic = function(t, e, n) {
	if (!N(t)) throw new v("frameState is required.");
	if (!N(e)) throw new v("position is required.");
	if (t.mode === eh.SCENE3D) return t.mapProjection.ellipsoid.cartesianToCartographic(e, n);
	const r = k.fromElements(e.y, e.z, e.x, _h);
	return t.mapProjection.unproject(r, n);
}, Th.fromUrl = async function(t, e) {
	M.defined("url", t), e = e ?? It.EMPTY_OBJECT;
	const n = Ul.createIfNeeded(t);
	let r;
	try {
		r = await n.fetchJson();
	} catch (t) {
		throw new Nt(`An error occurred while retrieving the EOP data from the URL ${n.url}.`);
	}
	return new Th({
		addNewLeapSeconds: e.addNewLeapSeconds,
		data: r
	});
}, Th.NONE = Object.freeze({ compute: function(t, e) {
	return N(e) ? (e.xPoleWander = 0, e.yPoleWander = 0, e.xPoleOffset = 0, e.yPoleOffset = 0, e.ut1MinusUtc = 0) : e = new bh(0, 0, 0, 0, 0), e;
} }), Th.prototype.compute = function(t, e) {
	if (!N(this._samples)) return;
	if (N(e) || (e = new bh(0, 0, 0, 0, 0)), 0 === this._samples.length) return e.xPoleWander = 0, e.yPoleWander = 0, e.xPoleOffset = 0, e.yPoleOffset = 0, e.ut1MinusUtc = 0, e;
	const n = this._dates, r = this._lastIndex;
	let i, o;
	if (N(r)) {
		const a = n[r], s = n[r + 1], u = Na.lessThanOrEquals(a, t), c = !N(s), l = c || Na.greaterThanOrEquals(s, t);
		if (u && l) return i = r, !c && s.equals(t) && ++i, o = i + 1, Ih(this, n, this._samples, t, i, o, e), e;
	}
	let a = ia(n, t, Na.compare, this._dateColumn);
	return a >= 0 ? (a < n.length - 1 && n[a + 1].equals(t) && ++a, i = a, o = a) : (o = ~a, i = o - 1, i < 0 && (i = 0)), this._lastIndex = i, Ih(this, n, this._samples, t, i, o, e), e;
};
const Mh = new Na(0, 0, la.TAI);
function Ph(t, e, n) {
	const r = Mh;
	return r.dayNumber = e, r.secondsOfDay = n, Na.daysDifference(r, t._sampleZeroDateTT);
}
function Ch(t, e) {
	if (N(t._chunkDownloadsInProgress[e])) return t._chunkDownloadsInProgress[e];
	let n;
	const r = t._xysFileUrlTemplate;
	n = N(r) ? r.getDerivedResource({ templateValues: { 0: e } }) : new Ul({ url: th(`Assets/IAU2006_XYS/IAU2006_XYS_${e}.json`) });
	const i = async function(t, e, n) {
		try {
			const r = await t.fetchJson();
			n._updateChunkData(e, r);
		} catch (t) {}
	}(n, e, t);
	return t._chunkDownloadsInProgress[e] = i, i;
}
vh.prototype.preload = function(t, e, n, r) {
	const i = Ph(this, t, e), o = Ph(this, n, r);
	let a = i / this._stepSizeDays - this._interpolationOrder / 2 | 0;
	a < 0 && (a = 0);
	let s = o / this._stepSizeDays - this._interpolationOrder / 2 | 0 + this._interpolationOrder;
	s >= this._totalSamples && (s = this._totalSamples - 1);
	const u = a / this._samplesPerXysFile | 0, c = s / this._samplesPerXysFile | 0, l = [];
	for (let h = u; h <= c; ++h) l.push(Ch(this, h));
	return Promise.all(l);
}, vh.prototype.computeXysRadians = function(t, e, n) {
	const r = Ph(this, t, e);
	if (r < 0) return;
	const i = r / this._stepSizeDays | 0;
	if (i >= this._totalSamples) return;
	const o = this._interpolationOrder;
	let a = i - (o / 2 | 0);
	a < 0 && (a = 0);
	let s = a + o;
	s >= this._totalSamples && (s = this._totalSamples - 1, a = s - o, a < 0 && (a = 0));
	let u = !1;
	const c = this._samples;
	if (N(c[3 * a]) || (Ch(this, a / this._samplesPerXysFile | 0), u = !0), N(c[3 * s]) || (Ch(this, s / this._samplesPerXysFile | 0), u = !0), u) return;
	N(n) ? (n.x = 0, n.y = 0, n.s = 0) : n = new Nh(0, 0, 0);
	const l = r - a * this._stepSizeDays, h = this._work, f = this._denominators, p = this._coef, d = this._xTable;
	let m, y;
	for (m = 0; m <= o; ++m) h[m] = l - d[m];
	for (m = 0; m <= o; ++m) {
		for (p[m] = 1, y = 0; y <= o; ++y) y !== m && (p[m] *= h[y]);
		p[m] *= f[m];
		let t = 3 * (a + m);
		n.x += p[m] * c[t++], n.y += p[m] * c[t++], n.s += p[m] * c[t];
	}
	return n;
}, vh.prototype._updateChunkData = function(t, { samples: e }) {
	this._chunkDownloadsInProgress[t] = void 0;
	const n = t * this._samplesPerXysFile * 3;
	for (let r = 0; r < e.length; ++r) this._samples[n + r] = e[r];
};
const qh = {}, Lh = q.TWO_PI / 86400;
let Uh = new Na();
qh.computeIcrfToCentralBodyFixedMatrix = function(t, e) {
	let n = qh.computeIcrfToFixedMatrix(t, e);
	return N(n) || (n = qh.computeTemeToPseudoFixedMatrix(t, e)), n;
}, qh.computeTemeToPseudoFixedMatrix = function(t, e) {
	if (!N(t)) throw new v("date is required.");
	Uh = Na.addSeconds(t, -Na.computeTaiMinusUtc(t), Uh);
	const n = Uh.dayNumber, r = Uh.secondsOfDay;
	let i;
	const o = n - 2451545;
	i = r >= 43200 ? (o + .5) / ca.DAYS_PER_JULIAN_CENTURY : (o - .5) / ca.DAYS_PER_JULIAN_CENTURY;
	const a = (24110.54841 + i * (8640184.812866 + i * (.093104 + -62e-7 * i))) * Lh % q.TWO_PI + (r + .5 * ca.SECONDS_PER_DAY) % ca.SECONDS_PER_DAY * (72921158553e-15 + 11772758384668e-32 * (n - 2451545.5)), s = Math.cos(a), u = Math.sin(a);
	return N(e) ? (e[0] = s, e[1] = -u, e[2] = 0, e[3] = u, e[4] = s, e[5] = 0, e[6] = 0, e[7] = 0, e[8] = 1, e) : new dt(s, u, 0, -u, s, 0, 0, 0, 1);
}, qh.iau2006XysData = new vh(), qh.earthOrientationParameters = Th.NONE;
const Dh = 32.184;
qh.preloadIcrfFixed = function(t) {
	const e = t.start.dayNumber, n = t.start.secondsOfDay + Dh, r = t.stop.dayNumber, i = t.stop.secondsOfDay + Dh;
	return qh.iau2006XysData.preload(e, n, r, i);
}, qh.computeIcrfToFixedMatrix = function(t, e) {
	if (!N(t)) throw new v("date is required.");
	N(e) || (e = new dt());
	const n = qh.computeFixedToIcrfMatrix(t, e);
	if (N(n)) return dt.transpose(n, e);
};
const zh = new Te(), jh = new dt(), Fh = new Na();
qh.computeMoonFixedToIcrfMatrix = function(t, e) {
	if (!N(t)) throw new v("date is required.");
	N(e) || (e = new dt());
	const n = Na.addSeconds(t, 32.184, Fh), r = Na.totalDays(n) - 2451545, i = q.toRadians(12.112) - q.toRadians(.052992) * r, o = q.toRadians(24.224) - q.toRadians(.105984) * r, a = q.toRadians(227.645) + q.toRadians(13.012) * r, s = q.toRadians(261.105) + q.toRadians(13.340716) * r, u = q.toRadians(358) + q.toRadians(.9856) * r;
	return zh.pitch = q.toRadians(180) - q.toRadians(3.878) * Math.sin(i) - q.toRadians(.12) * Math.sin(o) + q.toRadians(.07) * Math.sin(a) - q.toRadians(.017) * Math.sin(s), zh.roll = q.toRadians(-23.47) + q.toRadians(1.543) * Math.cos(i) + q.toRadians(.24) * Math.cos(o) - q.toRadians(.028) * Math.cos(a) + q.toRadians(.007) * Math.cos(s), zh.heading = q.toRadians(154.375) + q.toRadians(13.17635831) * r + q.toRadians(3.558) * Math.sin(i) + q.toRadians(.121) * Math.sin(o) - q.toRadians(.064) * Math.sin(a) + q.toRadians(.016) * Math.sin(s) + q.toRadians(.025) * Math.sin(u), dt.fromHeadingPitchRoll(zh, jh, e);
}, qh.computeIcrfToMoonFixedMatrix = function(t, e) {
	if (!N(t)) throw new v("date is required.");
	N(e) || (e = new dt());
	const n = qh.computeMoonFixedToIcrfMatrix(t, e);
	if (N(n)) return dt.transpose(n, e);
};
const Bh = new Nh(0, 0, 0), Gh = new bh(0, 0, 0, 0, 0), kh = new dt(), Wh = new dt();
qh.computeFixedToIcrfMatrix = function(t, e) {
	if (!N(t)) throw new v("date is required.");
	N(e) || (e = new dt());
	const n = qh.earthOrientationParameters.compute(t, Gh);
	if (!N(n)) return;
	const r = t.dayNumber, i = t.secondsOfDay + Dh, o = qh.iau2006XysData.computeXysRadians(r, i, Bh);
	if (!N(o)) return;
	const a = o.x + n.xPoleOffset, s = o.y + n.yPoleOffset, u = 1 / (1 + Math.sqrt(1 - a * a - s * s)), c = kh;
	c[0] = 1 - u * a * a, c[3] = -u * a * s, c[6] = a, c[1] = -u * a * s, c[4] = 1 - u * s * s, c[7] = s, c[2] = -a, c[5] = -s, c[8] = 1 - u * (a * a + s * s);
	const l = dt.fromRotationZ(-o.s, Wh), h = dt.multiply(c, l, kh), f = t.dayNumber, p = (t.secondsOfDay - Na.computeTaiMinusUtc(t) + n.ut1MinusUtc) / ca.SECONDS_PER_DAY;
	let d = .779057273264 + p + .00273781191135448 * (f - 2451545 + p);
	d = d % 1 * q.TWO_PI;
	const m = dt.fromRotationZ(d, Wh), y = dt.multiply(h, m, kh), g = Math.cos(n.xPoleWander), w = Math.cos(n.yPoleWander), E = Math.sin(n.xPoleWander), O = Math.sin(n.yPoleWander);
	let _ = r - 2451545 + i / ca.SECONDS_PER_DAY;
	_ /= 36525;
	const b = -47e-6 * _ * q.RADIANS_PER_DEGREE / 3600, T = Math.cos(b), x = Math.sin(b), A = Wh;
	return A[0] = g * T, A[1] = g * x, A[2] = E, A[3] = -w * x + O * E * T, A[4] = w * T + O * E * x, A[5] = -O * g, A[6] = -O * x - w * E * T, A[7] = O * T - w * E * x, A[8] = w * g, dt.multiply(y, A, e);
};
const Hh = {
	...Qe,
	...qh
};
var Vh = class t {
	_lng = 0;
	_lat = 0;
	_alt = 0;
	_heading = 0;
	_pitch = 0;
	_roll = 0;
	_zoom = -1;
	constructor(t, e, n, r, i, o, a) {
		this._lng = t || 0, this._lat = e || 0, this._alt = n || 0, this._heading = r || 0, this._pitch = i || 0, this._roll = o || 0, this._zoom = a || -1;
	}
	set lng(t) {
		this._lng = +t;
	}
	get lng() {
		return this._lng;
	}
	set lat(t) {
		this._lat = +t;
	}
	get lat() {
		return this._lat;
	}
	set alt(t) {
		this._alt = +t;
	}
	get alt() {
		return this._alt;
	}
	set heading(t) {
		this._heading = +t;
	}
	get heading() {
		return this._heading;
	}
	set pitch(t) {
		this._pitch = +t;
	}
	get pitch() {
		return this._pitch;
	}
	set roll(t) {
		this._roll = +t;
	}
	get roll() {
		return this._roll;
	}
	set zoom(t) {
		this._zoom = +t;
	}
	get zoom() {
		return this._zoom;
	}
	serialize() {
		let e = new t(this._lng, this._lat, this._alt, this._heading, this._pitch, this._roll, this._zoom);
		return JSON.stringify(e);
	}
	transformWGS84ToCartesian(t) {
		return t ? k.fromDegrees(t.lng, t.lat, t.alt, fe.WGS84) : k.ZERO;
	}
	distance(e) {
		return e && e instanceof t ? k.distance(this.transformWGS84ToCartesian(this), this.transformWGS84ToCartesian(e)) : 0;
	}
	clone() {
		let e = new t();
		return e.lng = this.lng || 0, e.lat = this.lat || 0, e.alt = this.alt || 0, e.heading = this.heading || 0, e.pitch = this.pitch || 0, e.roll = this.roll || 0, e;
	}
	copy() {
		return this.clone();
	}
	toArray() {
		return [
			this.lng,
			this.lat,
			this.alt,
			this.heading,
			this.pitch,
			this.roll
		];
	}
	getZoomString() {
		return this.zoom > 0 ? `级别:${this.zoom} ` : "";
	}
	toString() {
		const t = this.heading?.toFixed(1), e = this.pitch?.toFixed(1), n = this.roll?.toFixed(1);
		return `${this.getZoomString()}经度:${this.lng.toFixed(3)}° 纬度:${this.lat.toFixed(3)}° 高度:${this.alt.toFixed(2)}米 航向角:${t}° 视角:${e}° 翻转角:${n}°`;
	}
	toObject() {
		return {
			lng: this.lng,
			lat: this.lat,
			alt: this.alt,
			heading: this.heading,
			pitch: this.pitch,
			roll: this.roll,
			zoom: this.zoom
		};
	}
	static fromArray(e) {
		let n = new t();
		return Array.isArray(e) && (n.lng = e[0] || 0, n.lat = e[1] || 0, n.alt = e[2] || 0, n.heading = e[3] || 0, n.pitch = e[4] || 0, n.roll = e[5] || 0, n.zoom = e[6] || -1), n;
	}
	static fromString(e) {
		let n = new t();
		if (e) {
			const t = e.split(",").map((t, e, n) => Number(t));
			n = this.fromArray(t);
		}
		return n;
	}
	static fromObject(e) {
		return new t(e.lng, e.lat, e.alt, e.heading, e.pitch, e.roll, e.zoom);
	}
	static fromObject2(e) {
		return new t(e._lng, e._lat, e._alt, e._heading, e._pitch, e._roll, e._zoom);
	}
	static deserialize(e) {
		let n = new t(), r = JSON.parse(e);
		return r && (n.lng = r.lng || 0, n.lat = r.lat || 0, n.alt = r.alt || 0, n.heading = r.heading || 0, n.pitch = r.pitch || 0, n.roll = r.roll || 0, n.zoom = r.zoom || -1), n;
	}
};
const Xh = new Kc();
var Yh = class {
	static transformCartesianToCartographic(t) {
		return fe.WGS84.cartesianToCartographic(t);
	}
	static transformCartesianToWGS84(t) {
		if (t) {
			let e = fe.WGS84.cartesianToCartographic(t);
			return new Vh(q.toDegrees(e?.longitude || 0), q.toDegrees(e?.latitude || 0), e?.height || 0);
		}
		return new Vh(0, 0);
	}
	static transformCartographicToWGS84(t) {
		return t ? new Vh(q.toDegrees(t?.longitude || 0), q.toDegrees(t?.latitude || 0), t.height || 0) : new Vh(0, 0);
	}
	static transformWGS84ToCartesian(t) {
		return t ? k.fromDegrees(t.lng, t.lat, t.alt, fe.WGS84) : k.ZERO;
	}
	static transformWGS84ToCartographic(t) {
		return t ? se.fromDegrees(t.lng, t.lat, t.alt) : se.ZERO;
	}
	static transformCartesianArrayToWGS84Array(t) {
		return t ? t.map((t) => this.transformCartesianToWGS84(t)) : [];
	}
	static transformWGS84ArrayToCartesianArray(t) {
		return t ? t.map((t) => this.transformWGS84ToCartesian(t)) : [];
	}
	static transformWGS84ToMercator(t) {
		let e = Xh.project(se.fromDegrees(t.lng, t.lat, t.alt));
		return new Vh(e.x, e.y, e.z);
	}
	static transformMercatorToWGS84(t) {
		let e = Xh.unproject(new k(t.lng, t.lat, t.alt));
		return new Vh(q.toDegrees(e.longitude), q.toDegrees(e.latitude), e.height);
	}
	static transformWindowToWGS84(t, e) {
		let n, r = e.scene;
		if (r.mode === eh.SCENE3D) {
			let e = r.camera.getPickRay(t);
			n = r.globe.pick(e, r);
		} else n = r.camera.pickEllipsoid(t, fe.WGS84);
		return this.transformCartesianToWGS84(n);
	}
	static transformWGS84ToWindow(t, e) {
		let n = e.scene;
		return nh.worldToWindowCoordinates(n, this.transformWGS84ToCartesian(t));
	}
};
function $h(t, e, n) {
	let r = k.subtract(t, e, new k()), i = k.subtract(n, e, new k()), o = k.cross(r, i, r);
	return .5 * k.magnitude(o);
}
function Zh(t) {
	let e = 0;
	if (!Array.isArray(t)) return e;
	let n = t;
	t[0] instanceof k || (n = Yh.transformWGS84ArrayToCartesianArray(t));
	let r = vc.createGeometry(vc.fromPositions({
		positions: n,
		vertexFormat: jr.POSITION_ONLY
	}));
	if (!r) return e;
	let i = r.attributes.position.values, o = r.indices;
	for (let a = 0; a < o.length; a += 3) e += $h(k.unpack(i, 3 * o[a], new k()), k.unpack(i, 3 * o[a + 1], new k()), k.unpack(i, 3 * o[a + 2], new k()));
	return e;
}
function Qh(t = [], e = 0) {
	let n = 180, r = 90, i = -180, o = -90;
	if (t.forEach((t) => {
		n = Math.min(n, t.lng || t.x), r = Math.min(r, t.lat || t.y), i = Math.max(i, t.lng || t.x), o = Math.max(o, t.lat || t.y);
	}), e > 0) {
		let t = Math.abs(i - i), a = Math.abs(o - r);
		n -= t * e, r -= a * e, i += t * e, o += a * e;
	}
	return {
		west: n,
		south: r,
		east: i,
		north: o
	};
}
function Kh(t) {
	if (t && Array.isArray(t)) {
		let e = 0;
		t.forEach(({ alt: t }) => e = Math.max(e, t));
		let n = Fn.fromPoints(Yh.transformWGS84ArrayToCartesianArray(t));
		const r = Yh.transformCartesianToWGS84(n.center);
		return r.alt = e, r;
	}
	return new Vh();
}
function Jh(t, e) {
	e = e || {};
	let n = [];
	for (let r = 0; r < t.length - 1; r++) {
		let i = tf(t[r], t[r + 1], e.count);
		i && i.length > 0 && (n = n.concat(i));
	}
	return n;
}
function tf(t, e, n) {
	if (!t || !e) return null;
	let r = [];
	n = n || 40;
	let i, o, a, s, u, c, l = function(t) {
		return 1 - 2 * t + t * t;
	}, h = (t) => 2 * t - 2 * t * t, f = (t) => t * t, p = 0, d = parseFloat(t.lat.toString()), m = parseFloat(e.lat.toString()), y = parseFloat(t.lng.toString()), g = parseFloat(e.lng.toString());
	g > y && g - y > 180 && y < 0 && (y = 360 + y, g = 360 + g), c = 0, m === d ? (i = 0, o = y - g) : g === y ? (i = Math.PI / 2, o = d - m) : (i = Math.atan((m - d) / (g - y)), o = (m - d) / Math.sin(i)), 0 === c && (c = i + Math.PI / 5), a = o / 2, u = a * Math.cos(c) + y, s = a * Math.sin(c) + d;
	for (let w = 0; w < n + 1; w++) {
		let i = y * l(p) + u * h(p) + g * f(p), o = d * l(p) + s * h(p) + m * f(p), a = t.lng, c = e.lng;
		r.push([a < 0 && c > 0 ? i - 360 : i, o]), p += 1 / n;
	}
	return r;
}
function ef(t) {
	let e = 0;
	if (t && Array.isArray(t)) for (let n = 0; n < t.length - 1; n++) {
		let r = Yh.transformWGS84ToCartographic(t[n]), i = Yh.transformWGS84ToCartographic(t[n + 1]), o = new zc();
		o.setEndPoints(r, i);
		let a = o.surfaceDistance;
		a = Math.sqrt(Math.pow(a, 2) + Math.pow(i.height - r.height, 2)), e += a;
	}
	return Number(e.toFixed(3));
}
var nf = class t {
	static parseToCartesian3(e) {
		if (Object(e) instanceof k) return e;
		{
			const n = t.parsePosition(e);
			return Yh.transformWGS84ToCartesian(n);
		}
	}
	static parsePosition(t) {
		let e = new Vh();
		return t ? ("string" == typeof t ? e = Vh.fromString(t) : Array.isArray(t) ? e = Vh.fromArray(t) : Object(t) instanceof Vh || !Object(t).hasOwnProperty("lng") || !Object(t).hasOwnProperty("lat") ? Object(t) instanceof Vh ? e = t : Object(t) instanceof k ? e = Yh.transformCartesianToWGS84(t) : Object(t) instanceof se && (e = Yh.transformCartographicToWGS84(t)) : e = Vh.fromObject(t), e) : e;
	}
	static parsePositions(t) {
		let e;
		if ("string" == typeof t) {
			if (t.indexOf("#") >= 0) throw new Error("the positions invalid");
			e = t.split(";").filter((t) => !!t);
		} else e = t;
		return e.map((t) => this.parsePosition(t));
	}
	static parsePointCoordToArray(t) {
		const e = this.parsePosition(t);
		return [e.lng, e.lat];
	}
	static parsePolylineCoordToArray(t) {
		let e = [];
		return this.parsePositions(t).forEach((t) => {
			e.push([t.lng, t.lat]);
		}), e;
	}
	static parsePolygonCoordToArray(t, e = !1) {
		let n = [];
		return this.parsePositions(t).forEach((t) => {
			n.push([t.lng, t.lat]);
		}), e && n.length > 0 && n.push(n[0]), [n];
	}
};
function rf(t, e) {
	if (!t || !e) return 0;
	const n = nf.parseToCartesian3(t), r = nf.parseToCartesian3(e), i = Hh.eastNorthUpToFixedFrame(n), o = Pt.inverse(i, new Pt()), a = Pt.multiplyByPoint(o, r, new k());
	return k.angleBetween(a, new k(0, 1, 0));
}
function of(t, e) {
	if (!t || !e) return 0;
	const n = nf.parseToCartesian3(t), r = nf.parseToCartesian3(e), i = Hh.eastNorthUpToFixedFrame(n), o = Pt.inverse(i, new Pt()), a = Pt.multiplyByPoint(o, r, new k()), s = k.angleBetween(a, new k(0, 0, 1));
	return q.PI_OVER_TWO - s;
}
function af(t, e, n) {
	const r = parseFloat(t.toString()) || 0;
	return r >= parseFloat(e.toString()) && r <= parseFloat(n.toString());
}
function sf(t, e) {
	return k.midpoint(t, e, new k());
}
function uf(t, e) {
	let n = nf.parsePosition(t), r = nf.parsePosition(e);
	let a = new zc(Yh.transformWGS84ToCartographic(n), Yh.transformWGS84ToCartographic(r)).interpolateUsingFraction(.5);
	return new Vh(q.toDegrees(a.longitude), q.toDegrees(a.latitude), a.height);
}
function cf(t, e, n = 0, r = 50) {
	let i = [];
	n = Math.max(+n, 100), r = Math.max(+r, 50);
	let o = Math.abs(t.lng - e.lng), a = Math.abs(t.lat - e.lat), s = Math.max(o, a), u = s / r;
	if (o > a) {
		let o = (e.lat - t.lat) / r;
		t.lng - e.lng > 0 && (u = -u);
		for (let e = 0; e < r; e++) {
			let r = n - 4 * Math.pow(-.5 * s + Math.abs(u) * e, 2) * n / Math.pow(s, 2), a = t.lng + u * e, c = t.lat + o * e;
			i.push([
				a,
				c,
				r
			]);
		}
	} else {
		let o = (e.lng - t.lng) / r;
		t.lat - e.lat > 0 && (u = -u);
		for (let e = 0; e < r; e++) {
			let r = n - 4 * Math.pow(-.5 * s + Math.abs(u) * e, 2) * n / Math.pow(s, 2), a = t.lng + o * e, c = t.lat + u * e;
			i.push([
				a,
				c,
				r
			]);
		}
	}
	return i.push([
		e.lng,
		e.lat,
		e.alt || 0
	]), i;
}
function lf(t, e = 1) {
	if (!t || t.length <= 1) return [];
	const n = e > 1 ? Math.floor(e) : 1;
	let r = t;
	for (let i = 0; i < n; i++) r = hf(r);
	return r;
}
function hf(t) {
	const e = t.length, n = [];
	for (let r = 0; r < e - 1; r += 2) {
		const i = t[r], o = t[r + 1], a = nf.parsePosition(i), s = nf.parsePosition(o), u = uf(a, s);
		n.push(a), n.push(u), r === e - 2 && n.push(s);
	}
	return n;
}
function ff(t, e, n = 10, r = 1) {
	const i = k.fromDegrees(t.lng, t.lat, t.alt), o = k.fromDegrees(e.lng, e.lat, e.alt), a = [];
	for (let s = 0; s <= n; ++s) {
		const t = s / n, e = Math.pow(t, r), u = k.lerp(i, o, e, new k());
		a.push(u);
	}
	return a;
}
function pf(t, e) {
	return t.filter(function(t) {
		return -1 == e.indexOf(t);
	});
}
function df(t, e) {
	return t.filter(function(t) {
		return e.indexOf(t) > -1;
	});
}
y(((t, n) => {
	let r = {};
	for (var i in t) e(r, i, {
		get: t[i],
		enumerable: !0
	});
	return n || e(r, Symbol.toStringTag, { value: "Module" }), r;
})({
	area: () => Zh,
	bounds: () => Qh,
	center: () => Kh,
	curve: () => Jh,
	distance: () => ef,
	getIntersect: () => df,
	getMinus: () => pf,
	heading: () => rf,
	isBetween: () => af,
	midCartesian: () => sf,
	midPosition: () => uf,
	parabola: () => cf,
	pitch: () => of,
	resample: () => lf,
	resampleByLerp: () => ff,
	resampleOnce: () => hf
}));
