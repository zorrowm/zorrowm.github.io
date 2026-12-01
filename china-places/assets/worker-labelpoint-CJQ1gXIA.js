var e = Object.create, t = Object.defineProperty, r = Object.getOwnPropertyDescriptor, n = Object.getOwnPropertyNames, o = Object.getPrototypeOf, i = Object.prototype.hasOwnProperty, s = (e, t) => () => (t || (e((t = { exports: {} }).exports, t, t.exports), e = null), t.exports);
/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: Apache-2.0
*/ const a = Symbol("Comlink.proxy"), f = Symbol("Comlink.endpoint"), l = Symbol("Comlink.releaseProxy"), c = Symbol("Comlink.finalizer"), u = Symbol("Comlink.thrown"), h = (e) => "object" == typeof e && null !== e || "function" == typeof e, m = /* @__PURE__ */ new Map([["proxy", {
	canHandle: (e) => h(e) && e[a],
	serialize(e) {
		const { port1: t, port2: r } = new MessageChannel();
		return p(e, t), [r, [r]];
	},
	deserialize: (e) => (e.start(), function(e) {
		const t = /* @__PURE__ */ new Map();
		return e.addEventListener("message", function(e) {
			const { data: r } = e;
			if (!r || !r.id) return;
			const n = t.get(r.id);
			if (n) try {
				n(r);
			} finally {
				t.delete(r.id);
			}
		}), C(e, t, [], void 0);
	}(e))
}], ["throw", {
	canHandle: (e) => h(e) && u in e,
	serialize({ value: e }) {
		let t;
		return t = e instanceof Error ? {
			isError: !0,
			value: {
				message: e.message,
				name: e.name,
				stack: e.stack
			}
		} : {
			isError: !1,
			value: e
		}, [t, []];
	},
	deserialize(e) {
		if (e.isError) throw Object.assign(new Error(e.value.message), e.value);
		throw e.value;
	}
}]]);
function p(e, t = globalThis, r = ["*"]) {
	t.addEventListener("message", function n(o) {
		if (!o || !o.data) return;
		if (!function(e, t) {
			for (const r of e) {
				if (t === r || "*" === r) return !0;
				if (r instanceof RegExp && r.test(t)) return !0;
			}
			return !1;
		}(r, o.origin)) return void console.warn(`Invalid origin '${o.origin}' for comlink proxy`);
		const { id: i, type: s, path: f } = Object.assign({ path: [] }, o.data), l = (o.data.argumentList || []).map(w);
		let h;
		try {
			const t = f.slice(0, -1).reduce((e, t) => e[t], e), r = f.reduce((e, t) => e[t], e);
			switch (s) {
				case "GET":
					h = r;
					break;
				case "SET":
					t[f.slice(-1)[0]] = w(o.data.value), h = !0;
					break;
				case "APPLY":
					h = r.apply(t, l);
					break;
				case "CONSTRUCT":
					h = function(e) {
						return Object.assign(e, { [a]: !0 });
					}(new r(...l));
					break;
				case "ENDPOINT":
					{
						const { port1: t, port2: r } = new MessageChannel();
						p(e, r), h = function(e, t) {
							return A.set(e, t), e;
						}(t, [t]);
					}
					break;
				case "RELEASE":
					h = void 0;
					break;
				default: return;
			}
		} catch (e) {
			h = {
				value: e,
				[u]: 0
			};
		}
		Promise.resolve(h).catch((e) => ({
			value: e,
			[u]: 0
		})).then((r) => {
			const [o, a] = S(r);
			t.postMessage(Object.assign(Object.assign({}, o), { id: i }), a), "RELEASE" === s && (t.removeEventListener("message", n), b(t), c in e && "function" == typeof e[c] && e[c]());
		}).catch((e) => {
			const [r, n] = S({
				value: /* @__PURE__ */ new TypeError("Unserializable return value"),
				[u]: 0
			});
			t.postMessage(Object.assign(Object.assign({}, r), { id: i }), n);
		});
	}), t.start && t.start();
}
function b(e) {
	(function(e) {
		return "MessagePort" === e.constructor.name;
	})(e) && e.close();
}
function y(e) {
	if (e) throw new Error("Proxy has been released and is not useable");
}
function g(e) {
	return j(e, /* @__PURE__ */ new Map(), { type: "RELEASE" }).then(() => {
		b(e);
	});
}
const d = /* @__PURE__ */ new WeakMap(), O = "FinalizationRegistry" in globalThis && new FinalizationRegistry((e) => {
	const t = (d.get(e) || 0) - 1;
	d.set(e, t), 0 === t && g(e);
});
function C(e, t, r = [], n = function() {}) {
	let o = !1;
	const i = new Proxy(n, {
		get(n, s) {
			if (y(o), s === l) return () => {
				(function(e) {
					O && O.unregister(e);
				})(i), g(e), t.clear(), o = !0;
			};
			if ("then" === s) {
				if (0 === r.length) return { then: () => i };
				const n = j(e, t, {
					type: "GET",
					path: r.map((e) => e.toString())
				}).then(w);
				return n.then.bind(n);
			}
			return C(e, t, [...r, s]);
		},
		set(n, i, s) {
			y(o);
			const [a, f] = S(s);
			return j(e, t, {
				type: "SET",
				path: [...r, i].map((e) => e.toString()),
				value: a
			}, f).then(w);
		},
		apply(n, i, s) {
			y(o);
			const a = r[r.length - 1];
			if (a === f) return j(e, t, { type: "ENDPOINT" }).then(w);
			if ("bind" === a) return C(e, t, r.slice(0, -1));
			const [l, c] = E(s);
			return j(e, t, {
				type: "APPLY",
				path: r.map((e) => e.toString()),
				argumentList: l
			}, c).then(w);
		},
		construct(n, i) {
			y(o);
			const [s, a] = E(i);
			return j(e, t, {
				type: "CONSTRUCT",
				path: r.map((e) => e.toString()),
				argumentList: s
			}, a).then(w);
		}
	});
	return function(e, t) {
		const r = (d.get(t) || 0) + 1;
		d.set(t, r), O && O.register(e, t, e);
	}(i, e), i;
}
function E(e) {
	const t = e.map(S);
	return [t.map((e) => e[0]), (r = t.map((e) => e[1]), Array.prototype.concat.apply([], r))];
	var r;
}
const A = /* @__PURE__ */ new WeakMap();
function S(e) {
	for (const [t, r] of m) if (r.canHandle(e)) {
		const [n, o] = r.serialize(e);
		return [{
			type: "HANDLER",
			name: t,
			value: n
		}, o];
	}
	return [{
		type: "RAW",
		value: e
	}, A.get(e) || []];
}
function w(e) {
	switch (e.type) {
		case "HANDLER": return m.get(e.name).deserialize(e.value);
		case "RAW": return e.value;
	}
}
function j(e, t, r, n) {
	return new Promise((o) => {
		const i = new Array(4).fill(0).map(() => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(16)).join("-");
		t.set(i, o), e.start && e.start(), e.postMessage(Object.assign({ id: i }, r), n);
	});
}
function z(e) {
	return null != e;
}
function x(e) {
	let t;
	this.name = "DeveloperError", this.message = e;
	try {
		throw new Error();
	} catch (e) {
		t = e.stack;
	}
	this.stack = t;
}
z(Object.create) && (x.prototype = Object.create(Error.prototype), x.prototype.constructor = x), x.prototype.toString = function() {
	let e = `${this.name}: ${this.message}`;
	return z(this.stack) && (e += `\n${this.stack.toString()}`), e;
}, x.throwInstantiationError = function() {
	throw new x("This function defines an interface and should not be called directly.");
};
const F = {};
function R(e, t, r) {
	return `Expected ${r} to be typeof ${t}, actual typeof was ${e}`;
}
F.typeOf = {}, F.defined = function(e, t) {
	if (!z(t)) throw new x(function(e) {
		return `${e} is required, actual value was undefined`;
	}(e));
}, F.typeOf.func = function(e, t) {
	if ("function" != typeof t) throw new x(R(typeof t, "function", e));
}, F.typeOf.string = function(e, t) {
	if ("string" != typeof t) throw new x(R(typeof t, "string", e));
}, F.typeOf.number = function(e, t) {
	if ("number" != typeof t) throw new x(R(typeof t, "number", e));
}, F.typeOf.number.lessThan = function(e, t, r) {
	if (F.typeOf.number(e, t), t >= r) throw new x(`Expected ${e} to be less than ${r}, actual value was ${t}`);
}, F.typeOf.number.lessThanOrEquals = function(e, t, r) {
	if (F.typeOf.number(e, t), t > r) throw new x(`Expected ${e} to be less than or equal to ${r}, actual value was ${t}`);
}, F.typeOf.number.greaterThan = function(e, t, r) {
	if (F.typeOf.number(e, t), t <= r) throw new x(`Expected ${e} to be greater than ${r}, actual value was ${t}`);
}, F.typeOf.number.greaterThanOrEquals = function(e, t, r) {
	if (F.typeOf.number(e, t), t < r) throw new x(`Expected ${e} to be greater than or equal to ${r}, actual value was ${t}`);
}, F.typeOf.object = function(e, t) {
	if ("object" != typeof t) throw new x(R(typeof t, "object", e));
}, F.typeOf.bool = function(e, t) {
	if ("boolean" != typeof t) throw new x(R(typeof t, "boolean", e));
}, F.typeOf.bigint = function(e, t) {
	if ("bigint" != typeof t) throw new x(R(typeof t, "bigint", e));
}, F.typeOf.number.equals = function(e, t, r, n) {
	if (F.typeOf.number(e, r), F.typeOf.number(t, n), r !== n) throw new x(`${e} must be equal to ${t}, the actual values are ${r} and ${n}`);
};
var L = ((s, a, f) => (f = null != s ? e(o(s)) : {}, ((e, o, s, a) => {
	if (o && "object" == typeof o || "function" == typeof o) for (var f, l = n(o), c = 0, u = l.length; c < u; c++) f = l[c], i.call(e, f) || void 0 === f || t(e, f, {
		get: ((e) => o[e]).bind(null, f),
		enumerable: !(a = r(o, f)) || a.enumerable
	});
	return e;
})(!a && s && s.__esModule && i.call(s, "default") ? f : t(f, "default", {
	value: s,
	enumerable: !0
}), s)))(s((e, t) => {
	var r = function(e) {
		null == e && (e = (/* @__PURE__ */ new Date()).getTime()), this.N = 624, this.M = 397, this.MATRIX_A = 2567483615, this.UPPER_MASK = 2147483648, this.LOWER_MASK = 2147483647, this.mt = new Array(this.N), this.mti = this.N + 1, e.constructor == Array ? this.init_by_array(e, e.length) : this.init_seed(e);
	};
	r.prototype.init_seed = function(e) {
		for (this.mt[0] = e >>> 0, this.mti = 1; this.mti < this.N; this.mti++) e = this.mt[this.mti - 1] ^ this.mt[this.mti - 1] >>> 30, this.mt[this.mti] = (1812433253 * ((4294901760 & e) >>> 16) << 16) + 1812433253 * (65535 & e) + this.mti, this.mt[this.mti] >>>= 0;
	}, r.prototype.init_by_array = function(e, t) {
		var r, n, o;
		for (this.init_seed(19650218), r = 1, n = 0, o = this.N > t ? this.N : t; o; o--) {
			var i = this.mt[r - 1] ^ this.mt[r - 1] >>> 30;
			this.mt[r] = (this.mt[r] ^ (1664525 * ((4294901760 & i) >>> 16) << 16) + 1664525 * (65535 & i)) + e[n] + n, this.mt[r] >>>= 0, n++, ++r >= this.N && (this.mt[0] = this.mt[this.N - 1], r = 1), n >= t && (n = 0);
		}
		for (o = this.N - 1; o; o--) i = this.mt[r - 1] ^ this.mt[r - 1] >>> 30, this.mt[r] = (this.mt[r] ^ (1566083941 * ((4294901760 & i) >>> 16) << 16) + 1566083941 * (65535 & i)) - r, this.mt[r] >>>= 0, ++r >= this.N && (this.mt[0] = this.mt[this.N - 1], r = 1);
		this.mt[0] = 2147483648;
	}, r.prototype.random_int = function() {
		var e, t = new Array(0, this.MATRIX_A);
		if (this.mti >= this.N) {
			var r;
			for (this.mti == this.N + 1 && this.init_seed(5489), r = 0; r < this.N - this.M; r++) e = this.mt[r] & this.UPPER_MASK | this.mt[r + 1] & this.LOWER_MASK, this.mt[r] = this.mt[r + this.M] ^ e >>> 1 ^ t[1 & e];
			for (; r < this.N - 1; r++) e = this.mt[r] & this.UPPER_MASK | this.mt[r + 1] & this.LOWER_MASK, this.mt[r] = this.mt[r + (this.M - this.N)] ^ e >>> 1 ^ t[1 & e];
			e = this.mt[this.N - 1] & this.UPPER_MASK | this.mt[0] & this.LOWER_MASK, this.mt[this.N - 1] = this.mt[this.M - 1] ^ e >>> 1 ^ t[1 & e], this.mti = 0;
		}
		return e = this.mt[this.mti++], e ^= e >>> 11, e ^= e << 7 & 2636928640, e ^= e << 15 & 4022730752, (e ^= e >>> 18) >>> 0;
	}, r.prototype.random_int31 = function() {
		return this.random_int() >>> 1;
	}, r.prototype.random_incl = function() {
		return this.random_int() * (1 / 4294967295);
	}, r.prototype.random = function() {
		return this.random_int() * (1 / 4294967296);
	}, r.prototype.random_excl = function() {
		return (this.random_int() + .5) * (1 / 4294967296);
	}, r.prototype.random_long = function() {
		return (67108864 * (this.random_int() >>> 5) + (this.random_int() >>> 6)) * (1 / 9007199254740992);
	}, t.exports = r;
})(), 1);
const I = {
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
I.sign = Math.sign ?? function(e) {
	return 0 === (e = +e) || e != e ? e : e > 0 ? 1 : -1;
}, I.signNotZero = function(e) {
	return e < 0 ? -1 : 1;
}, I.toSNorm = function(e, t) {
	return t = t ?? 255, Math.round((.5 * I.clamp(e, -1, 1) + .5) * t);
}, I.fromSNorm = function(e, t) {
	return t = t ?? 255, I.clamp(e, 0, t) / t * 2 - 1;
}, I.normalize = function(e, t, r) {
	return 0 === (r = Math.max(r - t, 0)) ? 0 : I.clamp((e - t) / r, 0, 1);
}, I.sinh = Math.sinh ?? function(e) {
	return (Math.exp(e) - Math.exp(-e)) / 2;
}, I.cosh = Math.cosh ?? function(e) {
	return (Math.exp(e) + Math.exp(-e)) / 2;
}, I.lerp = function(e, t, r) {
	return (1 - r) * e + r * t;
}, I.smoothDamp = function(e, t, r, n = 0, o = Number.POSITIVE_INFINITY, i = 1e-4, s = {}) {
	F.typeOf.number("p", e), F.typeOf.number("q", t), F.typeOf.number("velocity", r), F.typeOf.number.greaterThanOrEquals("deltaTime", n, 0), F.typeOf.number.greaterThanOrEquals("maximumSpeed", o, 0), F.typeOf.number.greaterThanOrEquals("smoothTime", i, 1e-4), F.typeOf.object("result", s);
	const a = 2 / (i = Math.max(1e-4, i)), f = a * n, l = 1 / (1 + f + .48 * f * f + .235 * f * f * f), c = o * i;
	let u = e - t;
	u = I.clamp(u, -c, c);
	const h = e - u, m = (r + a * u) * n;
	return r = (r - a * m) * l, s.value = h + (u + m) * l, s.velocity = r, s;
}, I.PI = Math.PI, I.ONE_OVER_PI = 1 / Math.PI, I.PI_OVER_TWO = Math.PI / 2, I.PI_OVER_THREE = Math.PI / 3, I.PI_OVER_FOUR = Math.PI / 4, I.PI_OVER_SIX = Math.PI / 6, I.THREE_PI_OVER_TWO = 3 * Math.PI / 2, I.TWO_PI = 2 * Math.PI, I.ONE_OVER_TWO_PI = 1 / (2 * Math.PI), I.RADIANS_PER_DEGREE = Math.PI / 180, I.DEGREES_PER_RADIAN = 180 / Math.PI, I.RADIANS_PER_ARCSECOND = I.RADIANS_PER_DEGREE / 3600, I.toRadians = function(e) {
	if (!z(e)) throw new x("degrees is required.");
	return e * I.RADIANS_PER_DEGREE;
}, I.toDegrees = function(e) {
	if (!z(e)) throw new x("radians is required.");
	return e * I.DEGREES_PER_RADIAN;
}, I.convertLongitudeRange = function(e) {
	if (!z(e)) throw new x("angle is required.");
	const t = I.TWO_PI, r = e - Math.floor(e / t) * t;
	return r < -Math.PI ? r + t : r >= Math.PI ? r - t : r;
}, I.clampToLatitudeRange = function(e) {
	if (!z(e)) throw new x("angle is required.");
	return I.clamp(e, -1 * I.PI_OVER_TWO, I.PI_OVER_TWO);
}, I.negativePiToPi = function(e) {
	if (!z(e)) throw new x("angle is required.");
	return e >= -I.PI && e <= I.PI ? e : I.zeroToTwoPi(e + I.PI) - I.PI;
}, I.zeroToTwoPi = function(e) {
	if (!z(e)) throw new x("angle is required.");
	if (e >= 0 && e <= I.TWO_PI) return e;
	const t = I.mod(e, I.TWO_PI);
	return Math.abs(t) < I.EPSILON14 && Math.abs(e) > I.EPSILON14 ? I.TWO_PI : t;
}, I.mod = function(e, t) {
	if (!z(e)) throw new x("m is required.");
	if (!z(t)) throw new x("n is required.");
	if (0 === t) throw new x("divisor cannot be 0.");
	return I.sign(e) === I.sign(t) && Math.abs(e) < Math.abs(t) ? e : (e % t + t) % t;
}, I.equalsEpsilon = function(e, t, r, n) {
	if (!z(e)) throw new x("left is required.");
	if (!z(t)) throw new x("right is required.");
	r = r ?? 0, n = n ?? r;
	const o = Math.abs(e - t);
	return o <= n || o <= r * Math.max(Math.abs(e), Math.abs(t));
}, I.lessThan = function(e, t, r) {
	if (!z(e)) throw new x("first is required.");
	if (!z(t)) throw new x("second is required.");
	if (!z(r)) throw new x("absoluteEpsilon is required.");
	return e - t < -r;
}, I.lessThanOrEquals = function(e, t, r) {
	if (!z(e)) throw new x("first is required.");
	if (!z(t)) throw new x("second is required.");
	if (!z(r)) throw new x("absoluteEpsilon is required.");
	return e - t < r;
}, I.greaterThan = function(e, t, r) {
	if (!z(e)) throw new x("first is required.");
	if (!z(t)) throw new x("second is required.");
	if (!z(r)) throw new x("absoluteEpsilon is required.");
	return e - t > r;
}, I.greaterThanOrEquals = function(e, t, r) {
	if (!z(e)) throw new x("first is required.");
	if (!z(t)) throw new x("second is required.");
	if (!z(r)) throw new x("absoluteEpsilon is required.");
	return e - t > -r;
};
const T = [1];
I.factorial = function(e) {
	if ("number" != typeof e || e < 0) throw new x("A number greater than or equal to 0 is required.");
	const t = T.length;
	if (e >= t) {
		let r = T[t - 1];
		for (let n = t; n <= e; n++) {
			const e = r * n;
			T.push(e), r = e;
		}
	}
	return T[e];
}, I.incrementWrap = function(e, t, r) {
	if (r = r ?? 0, !z(e)) throw new x("n is required.");
	if (t <= r) throw new x("maximumValue must be greater than minimumValue.");
	return ++e > t && (e = r), e;
}, I.isPowerOfTwo = function(e) {
	if ("number" != typeof e || e < 0 || e > 4294967295) throw new x("A number between 0 and (2^32)-1 is required.");
	return 0 !== e && !(e & e - 1);
}, I.nextPowerOfTwo = function(e) {
	if ("number" != typeof e || e < 0 || e > 2147483648) throw new x("A number between 0 and 2^31 is required.");
	return --e, e |= e >> 1, e |= e >> 2, e |= e >> 4, e |= e >> 8, e |= e >> 16, ++e;
}, I.previousPowerOfTwo = function(e) {
	if ("number" != typeof e || e < 0 || e > 4294967295) throw new x("A number between 0 and (2^32)-1 is required.");
	return e |= e >> 1, e |= e >> 2, e |= e >> 4, e |= e >> 8, e |= e >> 16, ((e |= e >> 32) >>> 0) - (e >>> 1);
}, I.clamp = function(e, t, r) {
	return F.typeOf.number("value", e), F.typeOf.number("min", t), F.typeOf.number("max", r), e < t ? t : e > r ? r : e;
};
let N = new L.default();
I.setRandomNumberSeed = function(e) {
	if (!z(e)) throw new x("seed is required.");
	N = new L.default(e);
}, I.nextRandomNumber = function() {
	return N.random();
}, I.randomBetween = function(e, t) {
	return I.nextRandomNumber() * (t - e) + e;
}, I.acosClamped = function(e) {
	if (!z(e)) throw new x("value is required.");
	return Math.acos(I.clamp(e, -1, 1));
}, I.asinClamped = function(e) {
	if (!z(e)) throw new x("value is required.");
	return Math.asin(I.clamp(e, -1, 1));
}, I.chordLength = function(e, t) {
	if (!z(e)) throw new x("angle is required.");
	if (!z(t)) throw new x("radius is required.");
	return 2 * t * Math.sin(.5 * e);
}, I.logBase = function(e, t) {
	if (!z(e)) throw new x("number is required.");
	if (!z(t)) throw new x("base is required.");
	return Math.log(e) / Math.log(t);
}, I.cbrt = Math.cbrt ?? function(e) {
	const t = Math.pow(Math.abs(e), 1 / 3);
	return e < 0 ? -t : t;
}, I.log2 = Math.log2 ?? function(e) {
	return Math.log(e) * Math.LOG2E;
}, I.fog = function(e, t) {
	const r = e * t;
	return 1 - Math.exp(-r * r);
}, I.fastApproximateAtan = function(e) {
	return F.typeOf.number("x", e), e * (-.1784 * Math.abs(e) - .0663 * e * e + 1.0301);
}, I.fastApproximateAtan2 = function(e, t) {
	let r;
	F.typeOf.number("x", e), F.typeOf.number("y", t);
	let n = Math.abs(e);
	r = Math.abs(t);
	const o = Math.max(n, r);
	r = Math.min(n, r);
	const i = r / o;
	if (isNaN(i)) throw new x("either x or y must be nonzero");
	return n = I.fastApproximateAtan(i), n = Math.abs(t) > Math.abs(e) ? I.PI_OVER_TWO - n : n, n = e < 0 ? I.PI - n : n, n = t < 0 ? -n : n, n;
};
var M = class e {
	constructor(e, t) {
		this.x = e ?? 0, this.y = t ?? 0;
	}
	static fromElements(t, r, n) {
		return z(n) ? (n.x = t, n.y = r, n) : new e(t, r);
	}
	static clone(t, r) {
		if (z(t)) return z(r) ? (r.x = t.x, r.y = t.y, r) : new e(t.x, t.y);
	}
	static pack(e, t, r) {
		return F.typeOf.object("value", e), F.defined("array", t), r = r ?? 0, t[r++] = e.x, t[r] = e.y, t;
	}
	static unpack(t, r, n) {
		return F.defined("array", t), r = r ?? 0, z(n) || (n = new e()), n.x = t[r++], n.y = t[r], n;
	}
	static packArray(t, r) {
		F.defined("array", t);
		const n = t.length, o = 2 * n;
		if (z(r)) {
			if (!Array.isArray(r) && r.length !== o) throw new x("If result is a typed array, it must have exactly array.length * 2 elements");
			r.length !== o && (r.length = o);
		} else r = new Array(o);
		for (let i = 0; i < n; ++i) e.pack(t[i], r, 2 * i);
		return r;
	}
	static unpackArray(t, r) {
		if (F.defined("array", t), F.typeOf.number.greaterThanOrEquals("array.length", t.length, 2), t.length % 2 != 0) throw new x("array length must be a multiple of 2.");
		const n = t.length;
		z(r) ? r.length = n / 2 : r = new Array(n / 2);
		for (let o = 0; o < n; o += 2) {
			const n = o / 2;
			r[n] = e.unpack(t, o, r[n]);
		}
		return r;
	}
	static maximumComponent(e) {
		return F.typeOf.object("cartesian", e), Math.max(e.x, e.y);
	}
	static minimumComponent(e) {
		return F.typeOf.object("cartesian", e), Math.min(e.x, e.y);
	}
	static minimumByComponent(e, t, r) {
		return F.typeOf.object("first", e), F.typeOf.object("second", t), F.typeOf.object("result", r), r.x = Math.min(e.x, t.x), r.y = Math.min(e.y, t.y), r;
	}
	static maximumByComponent(e, t, r) {
		return F.typeOf.object("first", e), F.typeOf.object("second", t), F.typeOf.object("result", r), r.x = Math.max(e.x, t.x), r.y = Math.max(e.y, t.y), r;
	}
	static clamp(e, t, r, n) {
		F.typeOf.object("value", e), F.typeOf.object("min", t), F.typeOf.object("max", r), F.typeOf.object("result", n);
		const o = I.clamp(e.x, t.x, r.x), i = I.clamp(e.y, t.y, r.y);
		return n.x = o, n.y = i, n;
	}
	static magnitudeSquared(e) {
		return F.typeOf.object("cartesian", e), e.x * e.x + e.y * e.y;
	}
	static magnitude(t) {
		return Math.sqrt(e.magnitudeSquared(t));
	}
	static distance(t, r) {
		return F.typeOf.object("left", t), F.typeOf.object("right", r), e.subtract(t, r, D), e.magnitude(D);
	}
	static distanceSquared(t, r) {
		return F.typeOf.object("left", t), F.typeOf.object("right", r), e.subtract(t, r, D), e.magnitudeSquared(D);
	}
	static normalize(t, r) {
		F.typeOf.object("cartesian", t), F.typeOf.object("result", r);
		const n = e.magnitude(t);
		if (r.x = t.x / n, r.y = t.y / n, isNaN(r.x) || isNaN(r.y)) throw new x("normalized result is not a number");
		return r;
	}
	static dot(e, t) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), e.x * t.x + e.y * t.y;
	}
	static cross(e, t) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), e.x * t.y - e.y * t.x;
	}
	static multiplyComponents(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = e.x * t.x, r.y = e.y * t.y, r;
	}
	static divideComponents(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = e.x / t.x, r.y = e.y / t.y, r;
	}
	static add(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = e.x + t.x, r.y = e.y + t.y, r;
	}
	static subtract(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = e.x - t.x, r.y = e.y - t.y, r;
	}
	static multiplyByScalar(e, t, r) {
		return F.typeOf.object("cartesian", e), F.typeOf.number("scalar", t), F.typeOf.object("result", r), r.x = e.x * t, r.y = e.y * t, r;
	}
	static divideByScalar(e, t, r) {
		return F.typeOf.object("cartesian", e), F.typeOf.number("scalar", t), F.typeOf.object("result", r), r.x = e.x / t, r.y = e.y / t, r;
	}
	static negate(e, t) {
		return F.typeOf.object("cartesian", e), F.typeOf.object("result", t), t.x = -e.x, t.y = -e.y, t;
	}
	static abs(e, t) {
		return F.typeOf.object("cartesian", e), F.typeOf.object("result", t), t.x = Math.abs(e.x), t.y = Math.abs(e.y), t;
	}
	static lerp(t, r, n, o) {
		return F.typeOf.object("start", t), F.typeOf.object("end", r), F.typeOf.number("t", n), F.typeOf.object("result", o), e.multiplyByScalar(r, n, _), o = e.multiplyByScalar(t, 1 - n, o), e.add(_, o, o);
	}
	static angleBetween(t, r) {
		return F.typeOf.object("left", t), F.typeOf.object("right", r), e.normalize(t, B), e.normalize(r, P), I.acosClamped(e.dot(B, P));
	}
	static mostOrthogonalAxis(t, r) {
		F.typeOf.object("cartesian", t), F.typeOf.object("result", r);
		const n = e.normalize(t, v);
		return e.abs(n, n), n.x <= n.y ? e.clone(e.UNIT_X, r) : e.clone(e.UNIT_Y, r);
	}
	static equals(e, t) {
		return e === t || z(e) && z(t) && e.x === t.x && e.y === t.y;
	}
	static equalsArray(e, t, r) {
		return e.x === t[r] && e.y === t[r + 1];
	}
	static equalsEpsilon(e, t, r, n) {
		return e === t || z(e) && z(t) && I.equalsEpsilon(e.x, t.x, r, n) && I.equalsEpsilon(e.y, t.y, r, n);
	}
	clone(t) {
		return e.clone(this, t);
	}
	equals(t) {
		return e.equals(this, t);
	}
	equalsEpsilon(t, r, n) {
		return e.equalsEpsilon(this, t, r, n);
	}
	toString() {
		return `(${this.x}, ${this.y})`;
	}
};
M.fromCartesian3 = M.clone, M.fromCartesian4 = M.clone, M.packedLength = 2, M.fromArray = M.unpack;
const D = new M(), _ = new M(), B = new M(), P = new M(), v = new M();
M.ZERO = Object.freeze(new M(0, 0)), M.ONE = Object.freeze(new M(1, 1)), M.UNIT_X = Object.freeze(new M(1, 0)), M.UNIT_Y = Object.freeze(new M(0, 1));
var U = class e {
	constructor(e, t, r) {
		this.x = e ?? 0, this.y = t ?? 0, this.z = r ?? 0;
	}
	static fromSpherical(t, r) {
		F.typeOf.object("spherical", t), z(r) || (r = new e());
		const n = t.clock, o = t.cone, i = t.magnitude ?? 1, s = i * Math.sin(o);
		return r.x = s * Math.cos(n), r.y = s * Math.sin(n), r.z = i * Math.cos(o), r;
	}
	static fromElements(t, r, n, o) {
		return z(o) ? (o.x = t, o.y = r, o.z = n, o) : new e(t, r, n);
	}
	static clone(t, r) {
		if (z(t)) return z(r) ? (r.x = t.x, r.y = t.y, r.z = t.z, r) : new e(t.x, t.y, t.z);
	}
	static pack(e, t, r) {
		return F.typeOf.object("value", e), F.defined("array", t), r = r ?? 0, t[r++] = e.x, t[r++] = e.y, t[r] = e.z, t;
	}
	static unpack(t, r, n) {
		return F.defined("array", t), r = r ?? 0, z(n) || (n = new e()), n.x = t[r++], n.y = t[r++], n.z = t[r], n;
	}
	static packArray(t, r) {
		F.defined("array", t);
		const n = t.length, o = 3 * n;
		if (z(r)) {
			if (!Array.isArray(r) && r.length !== o) throw new x("If result is a typed array, it must have exactly array.length * 3 elements");
			r.length !== o && (r.length = o);
		} else r = new Array(o);
		for (let i = 0; i < n; ++i) e.pack(t[i], r, 3 * i);
		return r;
	}
	static unpackArray(t, r) {
		if (F.defined("array", t), F.typeOf.number.greaterThanOrEquals("array.length", t.length, 3), t.length % 3 != 0) throw new x("array length must be a multiple of 3.");
		const n = t.length;
		z(r) ? r.length = n / 3 : r = new Array(n / 3);
		for (let o = 0; o < n; o += 3) {
			const n = o / 3;
			r[n] = e.unpack(t, o, r[n]);
		}
		return r;
	}
	static maximumComponent(e) {
		return F.typeOf.object("cartesian", e), Math.max(e.x, e.y, e.z);
	}
	static minimumComponent(e) {
		return F.typeOf.object("cartesian", e), Math.min(e.x, e.y, e.z);
	}
	static minimumByComponent(e, t, r) {
		return F.typeOf.object("first", e), F.typeOf.object("second", t), F.typeOf.object("result", r), r.x = Math.min(e.x, t.x), r.y = Math.min(e.y, t.y), r.z = Math.min(e.z, t.z), r;
	}
	static maximumByComponent(e, t, r) {
		return F.typeOf.object("first", e), F.typeOf.object("second", t), F.typeOf.object("result", r), r.x = Math.max(e.x, t.x), r.y = Math.max(e.y, t.y), r.z = Math.max(e.z, t.z), r;
	}
	static clamp(e, t, r, n) {
		F.typeOf.object("value", e), F.typeOf.object("min", t), F.typeOf.object("max", r), F.typeOf.object("result", n);
		const o = I.clamp(e.x, t.x, r.x), i = I.clamp(e.y, t.y, r.y), s = I.clamp(e.z, t.z, r.z);
		return n.x = o, n.y = i, n.z = s, n;
	}
	static magnitudeSquared(e) {
		return F.typeOf.object("cartesian", e), e.x * e.x + e.y * e.y + e.z * e.z;
	}
	static magnitude(t) {
		return Math.sqrt(e.magnitudeSquared(t));
	}
	static distance(t, r) {
		return F.typeOf.object("left", t), F.typeOf.object("right", r), e.subtract(t, r, q), e.magnitude(q);
	}
	static distanceSquared(t, r) {
		return F.typeOf.object("left", t), F.typeOf.object("right", r), e.subtract(t, r, q), e.magnitudeSquared(q);
	}
	static normalize(t, r) {
		F.typeOf.object("cartesian", t), F.typeOf.object("result", r);
		const n = e.magnitude(t);
		if (r.x = t.x / n, r.y = t.y / n, r.z = t.z / n, isNaN(r.x) || isNaN(r.y) || isNaN(r.z)) throw new x("normalized result is not a number");
		return r;
	}
	static dot(e, t) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), e.x * t.x + e.y * t.y + e.z * t.z;
	}
	static multiplyComponents(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = e.x * t.x, r.y = e.y * t.y, r.z = e.z * t.z, r;
	}
	static divideComponents(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = e.x / t.x, r.y = e.y / t.y, r.z = e.z / t.z, r;
	}
	static add(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = e.x + t.x, r.y = e.y + t.y, r.z = e.z + t.z, r;
	}
	static subtract(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = e.x - t.x, r.y = e.y - t.y, r.z = e.z - t.z, r;
	}
	static multiplyByScalar(e, t, r) {
		return F.typeOf.object("cartesian", e), F.typeOf.number("scalar", t), F.typeOf.object("result", r), r.x = e.x * t, r.y = e.y * t, r.z = e.z * t, r;
	}
	static divideByScalar(e, t, r) {
		return F.typeOf.object("cartesian", e), F.typeOf.number("scalar", t), F.typeOf.object("result", r), r.x = e.x / t, r.y = e.y / t, r.z = e.z / t, r;
	}
	static negate(e, t) {
		return F.typeOf.object("cartesian", e), F.typeOf.object("result", t), t.x = -e.x, t.y = -e.y, t.z = -e.z, t;
	}
	static abs(e, t) {
		return F.typeOf.object("cartesian", e), F.typeOf.object("result", t), t.x = Math.abs(e.x), t.y = Math.abs(e.y), t.z = Math.abs(e.z), t;
	}
	static lerp(t, r, n, o) {
		return F.typeOf.object("start", t), F.typeOf.object("end", r), F.typeOf.number("t", n), F.typeOf.object("result", o), e.multiplyByScalar(r, n, G), o = e.multiplyByScalar(t, 1 - n, o), e.add(G, o, o);
	}
	static angleBetween(t, r) {
		F.typeOf.object("left", t), F.typeOf.object("right", r), e.normalize(t, k), e.normalize(r, H);
		const n = e.dot(k, H), o = e.magnitude(e.cross(k, H, k));
		return Math.atan2(o, n);
	}
	static mostOrthogonalAxis(t, r) {
		F.typeOf.object("cartesian", t), F.typeOf.object("result", r);
		const n = e.normalize(t, W);
		return e.abs(n, n), n.x <= n.y ? n.x <= n.z ? e.clone(e.UNIT_X, r) : e.clone(e.UNIT_Z, r) : n.y <= n.z ? e.clone(e.UNIT_Y, r) : e.clone(e.UNIT_Z, r);
	}
	static projectVector(t, r, n) {
		F.defined("a", t), F.defined("b", r), F.defined("result", n);
		const o = e.dot(t, r) / e.dot(r, r);
		return e.multiplyByScalar(r, o, n);
	}
	static equals(e, t) {
		return e === t || z(e) && z(t) && e.x === t.x && e.y === t.y && e.z === t.z;
	}
	static equalsArray(e, t, r) {
		return e.x === t[r] && e.y === t[r + 1] && e.z === t[r + 2];
	}
	static equalsEpsilon(e, t, r, n) {
		return e === t || z(e) && z(t) && I.equalsEpsilon(e.x, t.x, r, n) && I.equalsEpsilon(e.y, t.y, r, n) && I.equalsEpsilon(e.z, t.z, r, n);
	}
	static cross(e, t, r) {
		F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r);
		const n = e.x, o = e.y, i = e.z, s = t.x, a = t.y, f = t.z, l = o * f - i * a, c = i * s - n * f, u = n * a - o * s;
		return r.x = l, r.y = c, r.z = u, r;
	}
	static midpoint(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.x = .5 * (e.x + t.x), r.y = .5 * (e.y + t.y), r.z = .5 * (e.z + t.z), r;
	}
	static fromDegrees(t, r, n, o, i) {
		return F.typeOf.number("longitude", t), F.typeOf.number("latitude", r), t = I.toRadians(t), r = I.toRadians(r), e.fromRadians(t, r, n, o, i);
	}
	static fromRadians(t, r, n, o, i) {
		F.typeOf.number("longitude", t), F.typeOf.number("latitude", r), n = n ?? 0;
		const s = z(o) ? o.radiiSquared : e._ellipsoidRadiiSquared, a = Math.cos(r);
		$.x = a * Math.cos(t), $.y = a * Math.sin(t), $.z = Math.sin(r), $ = e.normalize($, $), e.multiplyComponents(s, $, Y);
		const f = Math.sqrt(e.dot($, Y));
		return Y = e.divideByScalar(Y, f, Y), $ = e.multiplyByScalar($, n, $), z(i) || (i = new e()), e.add(Y, $, i);
	}
	static fromDegreesArray(t, r, n) {
		if (F.defined("coordinates", t), t.length < 2 || t.length % 2 != 0) throw new x("the number of coordinates must be a multiple of 2 and at least 2");
		const o = t.length;
		z(n) ? n.length = o / 2 : n = new Array(o / 2);
		for (let i = 0; i < o; i += 2) {
			const o = t[i], s = t[i + 1], a = i / 2;
			n[a] = e.fromDegrees(o, s, 0, r, n[a]);
		}
		return n;
	}
	static fromRadiansArray(t, r, n) {
		if (F.defined("coordinates", t), t.length < 2 || t.length % 2 != 0) throw new x("the number of coordinates must be a multiple of 2 and at least 2");
		const o = t.length;
		z(n) ? n.length = o / 2 : n = new Array(o / 2);
		for (let i = 0; i < o; i += 2) {
			const o = t[i], s = t[i + 1], a = i / 2;
			n[a] = e.fromRadians(o, s, 0, r, n[a]);
		}
		return n;
	}
	static fromDegreesArrayHeights(t, r, n) {
		if (F.defined("coordinates", t), t.length < 3 || t.length % 3 != 0) throw new x("the number of coordinates must be a multiple of 3 and at least 3");
		const o = t.length;
		z(n) ? n.length = o / 3 : n = new Array(o / 3);
		for (let i = 0; i < o; i += 3) {
			const o = t[i], s = t[i + 1], a = t[i + 2], f = i / 3;
			n[f] = e.fromDegrees(o, s, a, r, n[f]);
		}
		return n;
	}
	static fromRadiansArrayHeights(t, r, n) {
		if (F.defined("coordinates", t), t.length < 3 || t.length % 3 != 0) throw new x("the number of coordinates must be a multiple of 3 and at least 3");
		const o = t.length;
		z(n) ? n.length = o / 3 : n = new Array(o / 3);
		for (let i = 0; i < o; i += 3) {
			const o = t[i], s = t[i + 1], a = t[i + 2], f = i / 3;
			n[f] = e.fromRadians(o, s, a, r, n[f]);
		}
		return n;
	}
	clone(t) {
		return e.clone(this, t);
	}
	equals(t) {
		return e.equals(this, t);
	}
	equalsEpsilon(t, r, n) {
		return e.equalsEpsilon(this, t, r, n);
	}
	toString() {
		return `(${this.x}, ${this.y}, ${this.z})`;
	}
};
U.fromCartesian4 = U.clone, U.packedLength = 3, U.fromArray = U.unpack;
const q = new U(), G = new U(), k = new U(), H = new U(), W = new U();
let $ = new U(), Y = new U();
U._ellipsoidRadiiSquared = new U(40680631590769, 40680631590769, 40408299984661.445), U.ZERO = Object.freeze(new U(0, 0, 0)), U.ONE = Object.freeze(new U(1, 1, 1)), U.UNIT_X = Object.freeze(new U(1, 0, 0)), U.UNIT_Y = Object.freeze(new U(0, 1, 0)), U.UNIT_Z = Object.freeze(new U(0, 0, 1));
const K = {};
function V(e, t, r) {
	return r < 0 && (r += 1), r > 1 && (r -= 1), 6 * r < 1 ? e + 6 * (t - e) * r : 2 * r < 1 ? t : 3 * r < 2 ? e + (t - e) * (2 / 3 - r) * 6 : e;
}
K.EMPTY_OBJECT = Object.freeze({}), K.EMPTY_ARRAY = Object.freeze([]);
var Z = class e {
	constructor(e, t, r, n) {
		this.red = e ?? 1, this.green = t ?? 1, this.blue = r ?? 1, this.alpha = n ?? 1;
	}
	static fromCartesian4(t, r) {
		return F.typeOf.object("cartesian", t), z(r) ? (r.red = t.x, r.green = t.y, r.blue = t.z, r.alpha = t.w, r) : new e(t.x, t.y, t.z, t.w);
	}
	static fromBytes(t, r, n, o, i) {
		return t = e.byteToFloat(t ?? 255), r = e.byteToFloat(r ?? 255), n = e.byteToFloat(n ?? 255), o = e.byteToFloat(o ?? 255), z(i) ? (i.red = t, i.green = r, i.blue = n, i.alpha = o, i) : new e(t, r, n, o);
	}
	static fromAlpha(t, r, n) {
		return F.typeOf.object("color", t), F.typeOf.number("alpha", r), z(n) ? (n.red = t.red, n.green = t.green, n.blue = t.blue, n.alpha = r, n) : new e(t.red, t.green, t.blue, r);
	}
	static fromRgba(t, r) {
		return Q[0] = t, e.fromBytes(J[0], J[1], J[2], J[3], r);
	}
	static fromHsl(t, r, n, o, i) {
		t = (t ?? 0) % 1, o = o ?? 1;
		let s = n = n ?? 0, a = n, f = n;
		if (0 !== (r = r ?? 0)) {
			let e;
			e = n < .5 ? n * (1 + r) : n + r - n * r;
			const o = 2 * n - e;
			s = V(o, e, t + 1 / 3), a = V(o, e, t), f = V(o, e, t - 1 / 3);
		}
		return z(i) ? (i.red = s, i.green = a, i.blue = f, i.alpha = o, i) : new e(s, a, f, o);
	}
	static fromRandom(t, r) {
		let n = (t = t ?? K.EMPTY_OBJECT).red;
		if (!z(n)) {
			const e = t.minimumRed ?? 0, r = t.maximumRed ?? 1;
			F.typeOf.number.lessThanOrEquals("minimumRed", e, r), n = e + I.nextRandomNumber() * (r - e);
		}
		let o = t.green;
		if (!z(o)) {
			const e = t.minimumGreen ?? 0, r = t.maximumGreen ?? 1;
			F.typeOf.number.lessThanOrEquals("minimumGreen", e, r), o = e + I.nextRandomNumber() * (r - e);
		}
		let i = t.blue;
		if (!z(i)) {
			const e = t.minimumBlue ?? 0, r = t.maximumBlue ?? 1;
			F.typeOf.number.lessThanOrEquals("minimumBlue", e, r), i = e + I.nextRandomNumber() * (r - e);
		}
		let s = t.alpha;
		if (!z(s)) {
			const e = t.minimumAlpha ?? 0, r = t.maximumAlpha ?? 1;
			F.typeOf.number.lessThanOrEquals("minimumAlpha", e, r), s = e + I.nextRandomNumber() * (r - e);
		}
		return z(r) ? (r.red = n, r.green = o, r.blue = i, r.alpha = s, r) : new e(n, o, i, s);
	}
	static fromCssColorString(t, r) {
		F.typeOf.string("color", t), z(r) || (r = new e()), t = t.trim();
		const n = e[t.toUpperCase()];
		if (z(n)) return e.clone(n, r), r;
		let o = ee.exec(t);
		return null !== o ? (r.red = parseInt(o[1], 16) / 15, r.green = parseInt(o[2], 16) / 15, r.blue = parseInt(o[3], 16) / 15, r.alpha = parseInt(o[4] ?? "f", 16) / 15, r) : (o = te.exec(t), null !== o ? (r.red = parseInt(o[1], 16) / 255, r.green = parseInt(o[2], 16) / 255, r.blue = parseInt(o[3], 16) / 255, r.alpha = parseInt(o[4] ?? "ff", 16) / 255, r) : (o = re.exec(t), null !== o ? (r.red = parseFloat(o[1]) / ("%" === o[1].substr(-1) ? 100 : 255), r.green = parseFloat(o[2]) / ("%" === o[2].substr(-1) ? 100 : 255), r.blue = parseFloat(o[3]) / ("%" === o[3].substr(-1) ? 100 : 255), r.alpha = parseFloat(o[4] ?? "1.0"), r) : (o = ne.exec(t), null !== o ? e.fromHsl(parseFloat(o[1]) / 360, parseFloat(o[2]) / 100, parseFloat(o[3]) / 100, parseFloat(o[4] ?? "1.0"), r) : r = void 0)));
	}
	static pack(e, t, r) {
		return F.typeOf.object("value", e), F.defined("array", t), r = r ?? 0, t[r++] = e.red, t[r++] = e.green, t[r++] = e.blue, t[r] = e.alpha, t;
	}
	static unpack(t, r, n) {
		return F.defined("array", t), r = r ?? 0, z(n) || (n = new e()), n.red = t[r++], n.green = t[r++], n.blue = t[r++], n.alpha = t[r], n;
	}
	static byteToFloat(e) {
		return e / 255;
	}
	static floatToByte(e) {
		return 1 === e ? 255 : 256 * e | 0;
	}
	static clone(t, r) {
		if (z(t)) return z(r) ? (r.red = t.red, r.green = t.green, r.blue = t.blue, r.alpha = t.alpha, r) : new e(t.red, t.green, t.blue, t.alpha);
	}
	static equals(e, t) {
		return e === t || z(e) && z(t) && e.red === t.red && e.green === t.green && e.blue === t.blue && e.alpha === t.alpha;
	}
	static equalsArray(e, t, r) {
		return e.red === t[r] && e.green === t[r + 1] && e.blue === t[r + 2] && e.alpha === t[r + 3];
	}
	clone(t) {
		return e.clone(this, t);
	}
	equals(t) {
		return e.equals(this, t);
	}
	equalsEpsilon(e, t) {
		return this === e || z(e) && Math.abs(this.red - e.red) <= t && Math.abs(this.green - e.green) <= t && Math.abs(this.blue - e.blue) <= t && Math.abs(this.alpha - e.alpha) <= t;
	}
	toString() {
		return `(${this.red}, ${this.green}, ${this.blue}, ${this.alpha})`;
	}
	toCssColorString() {
		const t = e.floatToByte(this.red), r = e.floatToByte(this.green), n = e.floatToByte(this.blue);
		return 1 === this.alpha ? `rgb(${t},${r},${n})` : `rgba(${t},${r},${n},${this.alpha})`;
	}
	toCssHexString() {
		let t = e.floatToByte(this.red).toString(16);
		t.length < 2 && (t = `0${t}`);
		let r = e.floatToByte(this.green).toString(16);
		r.length < 2 && (r = `0${r}`);
		let n = e.floatToByte(this.blue).toString(16);
		if (n.length < 2 && (n = `0${n}`), this.alpha < 1) {
			let o = e.floatToByte(this.alpha).toString(16);
			return o.length < 2 && (o = `0${o}`), `#${t}${r}${n}${o}`;
		}
		return `#${t}${r}${n}`;
	}
	toBytes(t) {
		const r = e.floatToByte(this.red), n = e.floatToByte(this.green), o = e.floatToByte(this.blue), i = e.floatToByte(this.alpha);
		return z(t) ? (t[0] = r, t[1] = n, t[2] = o, t[3] = i, t) : [
			r,
			n,
			o,
			i
		];
	}
	static bytesToRgba(e, t, r, n) {
		return J[0] = e, J[1] = t, J[2] = r, J[3] = n, Q[0];
	}
	toRgba() {
		return e.bytesToRgba(e.floatToByte(this.red), e.floatToByte(this.green), e.floatToByte(this.blue), e.floatToByte(this.alpha));
	}
	brighten(e, t) {
		return F.typeOf.number("magnitude", e), F.typeOf.number.greaterThanOrEquals("magnitude", e, 0), F.typeOf.object("result", t), e = 1 - e, t.red = 1 - (1 - this.red) * e, t.green = 1 - (1 - this.green) * e, t.blue = 1 - (1 - this.blue) * e, t.alpha = this.alpha, t;
	}
	darken(e, t) {
		return F.typeOf.number("magnitude", e), F.typeOf.number.greaterThanOrEquals("magnitude", e, 0), F.typeOf.object("result", t), e = 1 - e, t.red = this.red * e, t.green = this.green * e, t.blue = this.blue * e, t.alpha = this.alpha, t;
	}
	withAlpha(t, r) {
		return e.fromAlpha(this, t, r);
	}
	static add(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.red = e.red + t.red, r.green = e.green + t.green, r.blue = e.blue + t.blue, r.alpha = e.alpha + t.alpha, r;
	}
	static subtract(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.red = e.red - t.red, r.green = e.green - t.green, r.blue = e.blue - t.blue, r.alpha = e.alpha - t.alpha, r;
	}
	static multiply(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.red = e.red * t.red, r.green = e.green * t.green, r.blue = e.blue * t.blue, r.alpha = e.alpha * t.alpha, r;
	}
	static divide(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.red = e.red / t.red, r.green = e.green / t.green, r.blue = e.blue / t.blue, r.alpha = e.alpha / t.alpha, r;
	}
	static mod(e, t, r) {
		return F.typeOf.object("left", e), F.typeOf.object("right", t), F.typeOf.object("result", r), r.red = e.red % t.red, r.green = e.green % t.green, r.blue = e.blue % t.blue, r.alpha = e.alpha % t.alpha, r;
	}
	static lerp(e, t, r, n) {
		return F.typeOf.object("start", e), F.typeOf.object("end", t), F.typeOf.number("t", r), F.typeOf.object("result", n), n.red = I.lerp(e.red, t.red, r), n.green = I.lerp(e.green, t.green, r), n.blue = I.lerp(e.blue, t.blue, r), n.alpha = I.lerp(e.alpha, t.alpha, r), n;
	}
	static multiplyByScalar(e, t, r) {
		return F.typeOf.object("color", e), F.typeOf.number("scalar", t), F.typeOf.object("result", r), r.red = e.red * t, r.green = e.green * t, r.blue = e.blue * t, r.alpha = e.alpha * t, r;
	}
	static divideByScalar(e, t, r) {
		return F.typeOf.object("color", e), F.typeOf.number("scalar", t), F.typeOf.object("result", r), r.red = e.red / t, r.green = e.green / t, r.blue = e.blue / t, r.alpha = e.alpha / t, r;
	}
};
const X = /* @__PURE__ */ new ArrayBuffer(4), Q = new Uint32Array(X), J = new Uint8Array(X), ee = /^#([0-9a-f])([0-9a-f])([0-9a-f])([0-9a-f])?$/i, te = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i, re = /^rgba?\s*\(\s*([0-9.]+%?)\s*[,\s]+\s*([0-9.]+%?)\s*[,\s]+\s*([0-9.]+%?)(?:\s*[,\s/]+\s*([0-9.]+))?\s*\)$/i, ne = /^hsla?\s*\(\s*([0-9.]+)\s*[,\s]+\s*([0-9.]+%)\s*[,\s]+\s*([0-9.]+%)(?:\s*[,\s/]+\s*([0-9.]+))?\s*\)$/i;
function oe(e, t) {
	e = e ?? 0, this._near = e, t = t ?? Number.MAX_VALUE, this._far = t;
}
Z.packedLength = 4, Z.ALICEBLUE = Object.freeze(Z.fromCssColorString("#F0F8FF")), Z.ANTIQUEWHITE = Object.freeze(Z.fromCssColorString("#FAEBD7")), Z.AQUA = Object.freeze(Z.fromCssColorString("#00FFFF")), Z.AQUAMARINE = Object.freeze(Z.fromCssColorString("#7FFFD4")), Z.AZURE = Object.freeze(Z.fromCssColorString("#F0FFFF")), Z.BEIGE = Object.freeze(Z.fromCssColorString("#F5F5DC")), Z.BISQUE = Object.freeze(Z.fromCssColorString("#FFE4C4")), Z.BLACK = Object.freeze(Z.fromCssColorString("#000000")), Z.BLANCHEDALMOND = Object.freeze(Z.fromCssColorString("#FFEBCD")), Z.BLUE = Object.freeze(Z.fromCssColorString("#0000FF")), Z.BLUEVIOLET = Object.freeze(Z.fromCssColorString("#8A2BE2")), Z.BROWN = Object.freeze(Z.fromCssColorString("#A52A2A")), Z.BURLYWOOD = Object.freeze(Z.fromCssColorString("#DEB887")), Z.CADETBLUE = Object.freeze(Z.fromCssColorString("#5F9EA0")), Z.CHARTREUSE = Object.freeze(Z.fromCssColorString("#7FFF00")), Z.CHOCOLATE = Object.freeze(Z.fromCssColorString("#D2691E")), Z.CORAL = Object.freeze(Z.fromCssColorString("#FF7F50")), Z.CORNFLOWERBLUE = Object.freeze(Z.fromCssColorString("#6495ED")), Z.CORNSILK = Object.freeze(Z.fromCssColorString("#FFF8DC")), Z.CRIMSON = Object.freeze(Z.fromCssColorString("#DC143C")), Z.CYAN = Object.freeze(Z.fromCssColorString("#00FFFF")), Z.DARKBLUE = Object.freeze(Z.fromCssColorString("#00008B")), Z.DARKCYAN = Object.freeze(Z.fromCssColorString("#008B8B")), Z.DARKGOLDENROD = Object.freeze(Z.fromCssColorString("#B8860B")), Z.DARKGRAY = Object.freeze(Z.fromCssColorString("#A9A9A9")), Z.DARKGREEN = Object.freeze(Z.fromCssColorString("#006400")), Z.DARKGREY = Z.DARKGRAY, Z.DARKKHAKI = Object.freeze(Z.fromCssColorString("#BDB76B")), Z.DARKMAGENTA = Object.freeze(Z.fromCssColorString("#8B008B")), Z.DARKOLIVEGREEN = Object.freeze(Z.fromCssColorString("#556B2F")), Z.DARKORANGE = Object.freeze(Z.fromCssColorString("#FF8C00")), Z.DARKORCHID = Object.freeze(Z.fromCssColorString("#9932CC")), Z.DARKRED = Object.freeze(Z.fromCssColorString("#8B0000")), Z.DARKSALMON = Object.freeze(Z.fromCssColorString("#E9967A")), Z.DARKSEAGREEN = Object.freeze(Z.fromCssColorString("#8FBC8F")), Z.DARKSLATEBLUE = Object.freeze(Z.fromCssColorString("#483D8B")), Z.DARKSLATEGRAY = Object.freeze(Z.fromCssColorString("#2F4F4F")), Z.DARKSLATEGREY = Z.DARKSLATEGRAY, Z.DARKTURQUOISE = Object.freeze(Z.fromCssColorString("#00CED1")), Z.DARKVIOLET = Object.freeze(Z.fromCssColorString("#9400D3")), Z.DEEPPINK = Object.freeze(Z.fromCssColorString("#FF1493")), Z.DEEPSKYBLUE = Object.freeze(Z.fromCssColorString("#00BFFF")), Z.DIMGRAY = Object.freeze(Z.fromCssColorString("#696969")), Z.DIMGREY = Z.DIMGRAY, Z.DODGERBLUE = Object.freeze(Z.fromCssColorString("#1E90FF")), Z.FIREBRICK = Object.freeze(Z.fromCssColorString("#B22222")), Z.FLORALWHITE = Object.freeze(Z.fromCssColorString("#FFFAF0")), Z.FORESTGREEN = Object.freeze(Z.fromCssColorString("#228B22")), Z.FUCHSIA = Object.freeze(Z.fromCssColorString("#FF00FF")), Z.GAINSBORO = Object.freeze(Z.fromCssColorString("#DCDCDC")), Z.GHOSTWHITE = Object.freeze(Z.fromCssColorString("#F8F8FF")), Z.GOLD = Object.freeze(Z.fromCssColorString("#FFD700")), Z.GOLDENROD = Object.freeze(Z.fromCssColorString("#DAA520")), Z.GRAY = Object.freeze(Z.fromCssColorString("#808080")), Z.GREEN = Object.freeze(Z.fromCssColorString("#008000")), Z.GREENYELLOW = Object.freeze(Z.fromCssColorString("#ADFF2F")), Z.GREY = Z.GRAY, Z.HONEYDEW = Object.freeze(Z.fromCssColorString("#F0FFF0")), Z.HOTPINK = Object.freeze(Z.fromCssColorString("#FF69B4")), Z.INDIANRED = Object.freeze(Z.fromCssColorString("#CD5C5C")), Z.INDIGO = Object.freeze(Z.fromCssColorString("#4B0082")), Z.IVORY = Object.freeze(Z.fromCssColorString("#FFFFF0")), Z.KHAKI = Object.freeze(Z.fromCssColorString("#F0E68C")), Z.LAVENDER = Object.freeze(Z.fromCssColorString("#E6E6FA")), Z.LAVENDAR_BLUSH = Object.freeze(Z.fromCssColorString("#FFF0F5")), Z.LAWNGREEN = Object.freeze(Z.fromCssColorString("#7CFC00")), Z.LEMONCHIFFON = Object.freeze(Z.fromCssColorString("#FFFACD")), Z.LIGHTBLUE = Object.freeze(Z.fromCssColorString("#ADD8E6")), Z.LIGHTCORAL = Object.freeze(Z.fromCssColorString("#F08080")), Z.LIGHTCYAN = Object.freeze(Z.fromCssColorString("#E0FFFF")), Z.LIGHTGOLDENRODYELLOW = Object.freeze(Z.fromCssColorString("#FAFAD2")), Z.LIGHTGRAY = Object.freeze(Z.fromCssColorString("#D3D3D3")), Z.LIGHTGREEN = Object.freeze(Z.fromCssColorString("#90EE90")), Z.LIGHTGREY = Z.LIGHTGRAY, Z.LIGHTPINK = Object.freeze(Z.fromCssColorString("#FFB6C1")), Z.LIGHTSEAGREEN = Object.freeze(Z.fromCssColorString("#20B2AA")), Z.LIGHTSKYBLUE = Object.freeze(Z.fromCssColorString("#87CEFA")), Z.LIGHTSLATEGRAY = Object.freeze(Z.fromCssColorString("#778899")), Z.LIGHTSLATEGREY = Z.LIGHTSLATEGRAY, Z.LIGHTSTEELBLUE = Object.freeze(Z.fromCssColorString("#B0C4DE")), Z.LIGHTYELLOW = Object.freeze(Z.fromCssColorString("#FFFFE0")), Z.LIME = Object.freeze(Z.fromCssColorString("#00FF00")), Z.LIMEGREEN = Object.freeze(Z.fromCssColorString("#32CD32")), Z.LINEN = Object.freeze(Z.fromCssColorString("#FAF0E6")), Z.MAGENTA = Object.freeze(Z.fromCssColorString("#FF00FF")), Z.MAROON = Object.freeze(Z.fromCssColorString("#800000")), Z.MEDIUMAQUAMARINE = Object.freeze(Z.fromCssColorString("#66CDAA")), Z.MEDIUMBLUE = Object.freeze(Z.fromCssColorString("#0000CD")), Z.MEDIUMORCHID = Object.freeze(Z.fromCssColorString("#BA55D3")), Z.MEDIUMPURPLE = Object.freeze(Z.fromCssColorString("#9370DB")), Z.MEDIUMSEAGREEN = Object.freeze(Z.fromCssColorString("#3CB371")), Z.MEDIUMSLATEBLUE = Object.freeze(Z.fromCssColorString("#7B68EE")), Z.MEDIUMSPRINGGREEN = Object.freeze(Z.fromCssColorString("#00FA9A")), Z.MEDIUMTURQUOISE = Object.freeze(Z.fromCssColorString("#48D1CC")), Z.MEDIUMVIOLETRED = Object.freeze(Z.fromCssColorString("#C71585")), Z.MIDNIGHTBLUE = Object.freeze(Z.fromCssColorString("#191970")), Z.MINTCREAM = Object.freeze(Z.fromCssColorString("#F5FFFA")), Z.MISTYROSE = Object.freeze(Z.fromCssColorString("#FFE4E1")), Z.MOCCASIN = Object.freeze(Z.fromCssColorString("#FFE4B5")), Z.NAVAJOWHITE = Object.freeze(Z.fromCssColorString("#FFDEAD")), Z.NAVY = Object.freeze(Z.fromCssColorString("#000080")), Z.OLDLACE = Object.freeze(Z.fromCssColorString("#FDF5E6")), Z.OLIVE = Object.freeze(Z.fromCssColorString("#808000")), Z.OLIVEDRAB = Object.freeze(Z.fromCssColorString("#6B8E23")), Z.ORANGE = Object.freeze(Z.fromCssColorString("#FFA500")), Z.ORANGERED = Object.freeze(Z.fromCssColorString("#FF4500")), Z.ORCHID = Object.freeze(Z.fromCssColorString("#DA70D6")), Z.PALEGOLDENROD = Object.freeze(Z.fromCssColorString("#EEE8AA")), Z.PALEGREEN = Object.freeze(Z.fromCssColorString("#98FB98")), Z.PALETURQUOISE = Object.freeze(Z.fromCssColorString("#AFEEEE")), Z.PALEVIOLETRED = Object.freeze(Z.fromCssColorString("#DB7093")), Z.PAPAYAWHIP = Object.freeze(Z.fromCssColorString("#FFEFD5")), Z.PEACHPUFF = Object.freeze(Z.fromCssColorString("#FFDAB9")), Z.PERU = Object.freeze(Z.fromCssColorString("#CD853F")), Z.PINK = Object.freeze(Z.fromCssColorString("#FFC0CB")), Z.PLUM = Object.freeze(Z.fromCssColorString("#DDA0DD")), Z.POWDERBLUE = Object.freeze(Z.fromCssColorString("#B0E0E6")), Z.PURPLE = Object.freeze(Z.fromCssColorString("#800080")), Z.RED = Object.freeze(Z.fromCssColorString("#FF0000")), Z.ROSYBROWN = Object.freeze(Z.fromCssColorString("#BC8F8F")), Z.ROYALBLUE = Object.freeze(Z.fromCssColorString("#4169E1")), Z.SADDLEBROWN = Object.freeze(Z.fromCssColorString("#8B4513")), Z.SALMON = Object.freeze(Z.fromCssColorString("#FA8072")), Z.SANDYBROWN = Object.freeze(Z.fromCssColorString("#F4A460")), Z.SEAGREEN = Object.freeze(Z.fromCssColorString("#2E8B57")), Z.SEASHELL = Object.freeze(Z.fromCssColorString("#FFF5EE")), Z.SIENNA = Object.freeze(Z.fromCssColorString("#A0522D")), Z.SILVER = Object.freeze(Z.fromCssColorString("#C0C0C0")), Z.SKYBLUE = Object.freeze(Z.fromCssColorString("#87CEEB")), Z.SLATEBLUE = Object.freeze(Z.fromCssColorString("#6A5ACD")), Z.SLATEGRAY = Object.freeze(Z.fromCssColorString("#708090")), Z.SLATEGREY = Z.SLATEGRAY, Z.SNOW = Object.freeze(Z.fromCssColorString("#FFFAFA")), Z.SPRINGGREEN = Object.freeze(Z.fromCssColorString("#00FF7F")), Z.STEELBLUE = Object.freeze(Z.fromCssColorString("#4682B4")), Z.TAN = Object.freeze(Z.fromCssColorString("#D2B48C")), Z.TEAL = Object.freeze(Z.fromCssColorString("#008080")), Z.THISTLE = Object.freeze(Z.fromCssColorString("#D8BFD8")), Z.TOMATO = Object.freeze(Z.fromCssColorString("#FF6347")), Z.TURQUOISE = Object.freeze(Z.fromCssColorString("#40E0D0")), Z.VIOLET = Object.freeze(Z.fromCssColorString("#EE82EE")), Z.WHEAT = Object.freeze(Z.fromCssColorString("#F5DEB3")), Z.WHITE = Object.freeze(Z.fromCssColorString("#FFFFFF")), Z.WHITESMOKE = Object.freeze(Z.fromCssColorString("#F5F5F5")), Z.YELLOW = Object.freeze(Z.fromCssColorString("#FFFF00")), Z.YELLOWGREEN = Object.freeze(Z.fromCssColorString("#9ACD32")), Z.TRANSPARENT = Object.freeze(new Z(0, 0, 0, 0)), Object.defineProperties(oe.prototype, {
	near: {
		get: function() {
			return this._near;
		},
		set: function(e) {
			this._near = e;
		}
	},
	far: {
		get: function() {
			return this._far;
		},
		set: function(e) {
			this._far = e;
		}
	}
}), oe.packedLength = 2, oe.pack = function(e, t, r) {
	if (!z(e)) throw new x("value is required");
	if (!z(t)) throw new x("array is required");
	return r = r ?? 0, t[r++] = e.near, t[r] = e.far, t;
}, oe.unpack = function(e, t, r) {
	if (!z(e)) throw new x("array is required");
	return t = t ?? 0, z(r) || (r = new oe()), r.near = e[t++], r.far = e[t], r;
}, oe.equals = function(e, t) {
	return e === t || z(e) && z(t) && e.near === t.near && e.far === t.far;
}, oe.clone = function(e, t) {
	if (z(e)) return z(t) || (t = new oe()), t.near = e.near, t.far = e.far, t;
}, oe.prototype.clone = function(e) {
	return oe.clone(this, e);
}, oe.prototype.equals = function(e) {
	return oe.equals(this, e);
};
const ie = [
	Int8Array,
	Uint8Array,
	Uint8ClampedArray,
	Int16Array,
	Uint16Array,
	Int32Array,
	Uint32Array,
	Float32Array,
	Float64Array
], se = /* @__PURE__ */ new Uint32Array(96);
var ae = class e {
	static from(t) {
		if (!t || void 0 === t.byteLength || t.buffer) throw new Error("Data must be an instance of ArrayBuffer or SharedArrayBuffer.");
		const [r, n] = new Uint8Array(t, 0, 2);
		if (219 !== r) throw new Error("Data does not appear to be in a KDBush format.");
		const o = n >> 4;
		if (1 !== o) throw new Error(`Got v${o} data when expected v1.`);
		const i = ie[15 & n];
		if (!i) throw new Error("Unrecognized array type.");
		const [s] = new Uint16Array(t, 2, 1), [a] = new Uint32Array(t, 4, 1);
		return new e(a, s, i, void 0, t);
	}
	constructor(e, t = 64, r = Float64Array, n = ArrayBuffer, o) {
		if (isNaN(e) || e < 0) throw new Error(`Unexpected numItems value: ${e}.`);
		this.numItems = +e, this.nodeSize = Math.min(Math.max(+t, 2), 65535), this.ArrayType = r, this.IndexArrayType = e < 65536 ? Uint16Array : Uint32Array;
		const i = ie.indexOf(this.ArrayType), s = 2 * e * this.ArrayType.BYTES_PER_ELEMENT, a = e * this.IndexArrayType.BYTES_PER_ELEMENT, f = (8 - a % 8) % 8;
		if (i < 0) throw new Error(`Unexpected typed array class: ${r}.`);
		if (o) this.data = o, this.ids = new this.IndexArrayType(o, 8, e), this.coords = new r(o, 8 + a + f, 2 * e), this._pos = 2 * e, this._finished = !0;
		else {
			const o = this.data = new n(8 + s + a + f);
			this.ids = new this.IndexArrayType(o, 8, e), this.coords = new r(o, 8 + a + f, 2 * e), this._pos = 0, this._finished = !1, new Uint8Array(o, 0, 2).set([219, 16 + i]), new Uint16Array(o, 2, 1)[0] = t, new Uint32Array(o, 4, 1)[0] = e;
		}
	}
	add(e, t) {
		const r = this._pos >> 1;
		return this.ids[r] = r, this.coords[this._pos++] = e, this.coords[this._pos++] = t, r;
	}
	finish() {
		const e = this._pos >> 1;
		if (e !== this.numItems) throw new Error(`Added ${e} items when expected ${this.numItems}.`);
		return fe(this.ids, this.coords, this.nodeSize, 0, this.numItems - 1, 0), this._finished = !0, this;
	}
	range(e, t, r, n) {
		if (!this._finished) throw new Error("Data not yet indexed - call index.finish().");
		const { ids: o, coords: i, nodeSize: s } = this;
		se[0] = 0, se[1] = o.length - 1, se[2] = 0;
		let a = 3;
		const f = [];
		for (; a > 0;) {
			const l = se[--a], c = se[--a], u = se[--a];
			if (c - u <= s) {
				for (let s = u; s <= c; s++) {
					const a = i[2 * s], l = i[2 * s + 1];
					a >= e && a <= r && l >= t && l <= n && f.push(o[s]);
				}
				continue;
			}
			const h = u + c >> 1, m = i[2 * h], p = i[2 * h + 1];
			m >= e && m <= r && p >= t && p <= n && f.push(o[h]), (0 === l ? e <= m : t <= p) && (se[a++] = u, se[a++] = h - 1, se[a++] = 1 - l), (0 === l ? r >= m : n >= p) && (se[a++] = h + 1, se[a++] = c, se[a++] = 1 - l);
		}
		return f;
	}
	within(e, t, r) {
		const n = [];
		return this.withinInto(e, t, r, n), n;
	}
	withinInto(e, t, r, n) {
		if (!this._finished) throw new Error("Data not yet indexed - call index.finish().");
		const { ids: o, coords: i, nodeSize: s } = this;
		se[0] = 0, se[1] = o.length - 1, se[2] = 0;
		let a = 3, f = 0;
		const l = r * r;
		for (; a > 0;) {
			const c = se[--a], u = se[--a], h = se[--a];
			if (u - h <= s) {
				for (let r = h; r <= u; r++) he(i[2 * r], i[2 * r + 1], e, t) <= l && (n[f++] = o[r]);
				continue;
			}
			const m = h + u >> 1, p = i[2 * m], b = i[2 * m + 1];
			he(p, b, e, t) <= l && (n[f++] = o[m]), (0 === c ? e - r <= p : t - r <= b) && (se[a++] = h, se[a++] = m - 1, se[a++] = 1 - c), (0 === c ? e + r >= p : t + r >= b) && (se[a++] = m + 1, se[a++] = u, se[a++] = 1 - c);
		}
		return f;
	}
};
function fe(e, t, r, n, o, i) {
	if (o - n <= r) return;
	const s = n + o >> 1;
	le(e, t, s, n, o, i), fe(e, t, r, n, s - 1, 1 - i), fe(e, t, r, s + 1, o, 1 - i);
}
function le(e, t, r, n, o, i) {
	for (; o > n;) {
		if (o - n > 600) {
			const s = o - n + 1, a = r - n + 1, f = Math.log(s), l = .5 * Math.exp(2 * f / 3), c = .5 * Math.sqrt(f * l * (s - l) / s) * (a - s / 2 < 0 ? -1 : 1);
			le(e, t, r, Math.max(n, Math.floor(r - a * l / s + c)), Math.min(o, Math.floor(r + (s - a) * l / s + c)), i);
		}
		const s = t[2 * r + i];
		let a = n, f = o;
		for (ce(e, t, n, r), t[2 * o + i] > s && ce(e, t, n, o); a < f;) {
			for (ce(e, t, a, f), a++, f--; t[2 * a + i] < s;) a++;
			for (; t[2 * f + i] > s;) f--;
		}
		t[2 * n + i] === s ? ce(e, t, n, f) : (f++, ce(e, t, f, o)), f <= r && (n = f + 1), r <= f && (o = f - 1);
	}
}
function ce(e, t, r, n) {
	ue(e, r, n), ue(t, 2 * r, 2 * n), ue(t, 2 * r + 1, 2 * n + 1);
}
function ue(e, t, r) {
	const n = e[t];
	e[t] = e[r], e[r] = n;
}
function he(e, t, r, n) {
	const o = e - r, i = t - n;
	return o * o + i * i;
}
function me(e, t) {
	return toString.call(e) === `[object ${t}]`;
}
function pe(e) {
	return me(e, "String");
}
function be(e) {
	return me(e, "Number");
}
function ye(e) {
	return void 0 !== e;
}
function ge(e = {}, t = {}) {
	let r;
	for (r in t) e[r] = t[r];
	return e;
}
s((e, t) => {
	(function(r) {
		if ("object" == typeof e) t.exports = r();
		else if ("function" == typeof define && define.amd) define(r);
		else {
			var n;
			try {
				n = window;
			} catch (e) {
				n = self;
			}
			n.SparkMD5 = r();
		}
	})(function(e) {
		var t = [
			"0",
			"1",
			"2",
			"3",
			"4",
			"5",
			"6",
			"7",
			"8",
			"9",
			"a",
			"b",
			"c",
			"d",
			"e",
			"f"
		];
		function r(e, t) {
			var r = e[0], n = e[1], o = e[2], i = e[3];
			n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n & o | ~n & i) + t[0] - 680876936 | 0) << 7 | r >>> 25) + n | 0) & n | ~r & o) + t[1] - 389564586 | 0) << 12 | i >>> 20) + r | 0) & r | ~i & n) + t[2] + 606105819 | 0) << 17 | o >>> 15) + i | 0) & i | ~o & r) + t[3] - 1044525330 | 0) << 22 | n >>> 10) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n & o | ~n & i) + t[4] - 176418897 | 0) << 7 | r >>> 25) + n | 0) & n | ~r & o) + t[5] + 1200080426 | 0) << 12 | i >>> 20) + r | 0) & r | ~i & n) + t[6] - 1473231341 | 0) << 17 | o >>> 15) + i | 0) & i | ~o & r) + t[7] - 45705983 | 0) << 22 | n >>> 10) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n & o | ~n & i) + t[8] + 1770035416 | 0) << 7 | r >>> 25) + n | 0) & n | ~r & o) + t[9] - 1958414417 | 0) << 12 | i >>> 20) + r | 0) & r | ~i & n) + t[10] - 42063 | 0) << 17 | o >>> 15) + i | 0) & i | ~o & r) + t[11] - 1990404162 | 0) << 22 | n >>> 10) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n & o | ~n & i) + t[12] + 1804603682 | 0) << 7 | r >>> 25) + n | 0) & n | ~r & o) + t[13] - 40341101 | 0) << 12 | i >>> 20) + r | 0) & r | ~i & n) + t[14] - 1502002290 | 0) << 17 | o >>> 15) + i | 0) & i | ~o & r) + t[15] + 1236535329 | 0) << 22 | n >>> 10) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n & i | o & ~i) + t[1] - 165796510 | 0) << 5 | r >>> 27) + n | 0) & o | n & ~o) + t[6] - 1069501632 | 0) << 9 | i >>> 23) + r | 0) & n | r & ~n) + t[11] + 643717713 | 0) << 14 | o >>> 18) + i | 0) & r | i & ~r) + t[0] - 373897302 | 0) << 20 | n >>> 12) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n & i | o & ~i) + t[5] - 701558691 | 0) << 5 | r >>> 27) + n | 0) & o | n & ~o) + t[10] + 38016083 | 0) << 9 | i >>> 23) + r | 0) & n | r & ~n) + t[15] - 660478335 | 0) << 14 | o >>> 18) + i | 0) & r | i & ~r) + t[4] - 405537848 | 0) << 20 | n >>> 12) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n & i | o & ~i) + t[9] + 568446438 | 0) << 5 | r >>> 27) + n | 0) & o | n & ~o) + t[14] - 1019803690 | 0) << 9 | i >>> 23) + r | 0) & n | r & ~n) + t[3] - 187363961 | 0) << 14 | o >>> 18) + i | 0) & r | i & ~r) + t[8] + 1163531501 | 0) << 20 | n >>> 12) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n & i | o & ~i) + t[13] - 1444681467 | 0) << 5 | r >>> 27) + n | 0) & o | n & ~o) + t[2] - 51403784 | 0) << 9 | i >>> 23) + r | 0) & n | r & ~n) + t[7] + 1735328473 | 0) << 14 | o >>> 18) + i | 0) & r | i & ~r) + t[12] - 1926607734 | 0) << 20 | n >>> 12) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n ^ o ^ i) + t[5] - 378558 | 0) << 4 | r >>> 28) + n | 0) ^ n ^ o) + t[8] - 2022574463 | 0) << 11 | i >>> 21) + r | 0) ^ r ^ n) + t[11] + 1839030562 | 0) << 16 | o >>> 16) + i | 0) ^ i ^ r) + t[14] - 35309556 | 0) << 23 | n >>> 9) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n ^ o ^ i) + t[1] - 1530992060 | 0) << 4 | r >>> 28) + n | 0) ^ n ^ o) + t[4] + 1272893353 | 0) << 11 | i >>> 21) + r | 0) ^ r ^ n) + t[7] - 155497632 | 0) << 16 | o >>> 16) + i | 0) ^ i ^ r) + t[10] - 1094730640 | 0) << 23 | n >>> 9) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n ^ o ^ i) + t[13] + 681279174 | 0) << 4 | r >>> 28) + n | 0) ^ n ^ o) + t[0] - 358537222 | 0) << 11 | i >>> 21) + r | 0) ^ r ^ n) + t[3] - 722521979 | 0) << 16 | o >>> 16) + i | 0) ^ i ^ r) + t[6] + 76029189 | 0) << 23 | n >>> 9) + o | 0, n = ((n += ((o = ((o += ((i = ((i += ((r = ((r += (n ^ o ^ i) + t[9] - 640364487 | 0) << 4 | r >>> 28) + n | 0) ^ n ^ o) + t[12] - 421815835 | 0) << 11 | i >>> 21) + r | 0) ^ r ^ n) + t[15] + 530742520 | 0) << 16 | o >>> 16) + i | 0) ^ i ^ r) + t[2] - 995338651 | 0) << 23 | n >>> 9) + o | 0, n = ((n += ((i = ((i += (n ^ ((r = ((r += (o ^ (n | ~i)) + t[0] - 198630844 | 0) << 6 | r >>> 26) + n | 0) | ~o)) + t[7] + 1126891415 | 0) << 10 | i >>> 22) + r | 0) ^ ((o = ((o += (r ^ (i | ~n)) + t[14] - 1416354905 | 0) << 15 | o >>> 17) + i | 0) | ~r)) + t[5] - 57434055 | 0) << 21 | n >>> 11) + o | 0, n = ((n += ((i = ((i += (n ^ ((r = ((r += (o ^ (n | ~i)) + t[12] + 1700485571 | 0) << 6 | r >>> 26) + n | 0) | ~o)) + t[3] - 1894986606 | 0) << 10 | i >>> 22) + r | 0) ^ ((o = ((o += (r ^ (i | ~n)) + t[10] - 1051523 | 0) << 15 | o >>> 17) + i | 0) | ~r)) + t[1] - 2054922799 | 0) << 21 | n >>> 11) + o | 0, n = ((n += ((i = ((i += (n ^ ((r = ((r += (o ^ (n | ~i)) + t[8] + 1873313359 | 0) << 6 | r >>> 26) + n | 0) | ~o)) + t[15] - 30611744 | 0) << 10 | i >>> 22) + r | 0) ^ ((o = ((o += (r ^ (i | ~n)) + t[6] - 1560198380 | 0) << 15 | o >>> 17) + i | 0) | ~r)) + t[13] + 1309151649 | 0) << 21 | n >>> 11) + o | 0, n = ((n += ((i = ((i += (n ^ ((r = ((r += (o ^ (n | ~i)) + t[4] - 145523070 | 0) << 6 | r >>> 26) + n | 0) | ~o)) + t[11] - 1120210379 | 0) << 10 | i >>> 22) + r | 0) ^ ((o = ((o += (r ^ (i | ~n)) + t[2] + 718787259 | 0) << 15 | o >>> 17) + i | 0) | ~r)) + t[9] - 343485551 | 0) << 21 | n >>> 11) + o | 0, e[0] = r + e[0] | 0, e[1] = n + e[1] | 0, e[2] = o + e[2] | 0, e[3] = i + e[3] | 0;
		}
		function n(e) {
			for (var t = [], r = 0; r < 64; r += 4) t[r >> 2] = e.charCodeAt(r) + (e.charCodeAt(r + 1) << 8) + (e.charCodeAt(r + 2) << 16) + (e.charCodeAt(r + 3) << 24);
			return t;
		}
		function o(e) {
			for (var t = [], r = 0; r < 64; r += 4) t[r >> 2] = e[r] + (e[r + 1] << 8) + (e[r + 2] << 16) + (e[r + 3] << 24);
			return t;
		}
		function i(e) {
			for (var t, o, i, s, a, f = e.length, l = [
				1732584193,
				-271733879,
				-1732584194,
				271733878
			], c = 64; c <= f; c += 64) r(l, n(e.substring(c - 64, c)));
			for (t = (e = e.substring(c - 64)).length, o = [
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0
			], c = 0; c < t; c += 1) o[c >> 2] |= e.charCodeAt(c) << (c % 4 << 3);
			if (o[c >> 2] |= 128 << (c % 4 << 3), c > 55) for (r(l, o), c = 0; c < 16; c += 1) o[c] = 0;
			return i = (i = 8 * f).toString(16).match(/(.*?)(.{0,8})$/), s = parseInt(i[2], 16), a = parseInt(i[1], 16) || 0, o[14] = s, o[15] = a, r(l, o), l;
		}
		function s(e) {
			for (var r = "", n = 0; n < 4; n += 1) r += t[e >> 8 * n + 4 & 15] + t[e >> 8 * n & 15];
			return r;
		}
		function a(e) {
			for (var t = 0; t < e.length; t += 1) e[t] = s(e[t]);
			return e.join("");
		}
		function f(e) {
			return /[\u0080-\uFFFF]/.test(e) && (e = unescape(encodeURIComponent(e))), e;
		}
		function l(e) {
			for (var t = [], r = e.length, n = 0; n < r - 1; n += 2) t.push(parseInt(e.substr(n, 2), 16));
			return String.fromCharCode.apply(String, t);
		}
		function c() {
			this.reset();
		}
		return a(i("hello")), "undefined" == typeof ArrayBuffer || ArrayBuffer.prototype.slice || function() {
			function t(e, t) {
				return (e = 0 | e || 0) < 0 ? Math.max(e + t, 0) : Math.min(e, t);
			}
			ArrayBuffer.prototype.slice = function(r, n) {
				var o, i, s, a, f = this.byteLength, l = t(r, f), c = f;
				return n !== e && (c = t(n, f)), l > c ? /* @__PURE__ */ new ArrayBuffer(0) : (o = c - l, i = new ArrayBuffer(o), s = new Uint8Array(i), a = new Uint8Array(this, l, o), s.set(a), i);
			};
		}(), c.prototype.append = function(e) {
			return this.appendBinary(f(e)), this;
		}, c.prototype.appendBinary = function(e) {
			this._buff += e, this._length += e.length;
			for (var t = this._buff.length, o = 64; o <= t; o += 64) r(this._hash, n(this._buff.substring(o - 64, o)));
			return this._buff = this._buff.substring(o - 64), this;
		}, c.prototype.end = function(e) {
			var t, r, n = this._buff, o = n.length, i = [
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0
			];
			for (t = 0; t < o; t += 1) i[t >> 2] |= n.charCodeAt(t) << (t % 4 << 3);
			return this._finish(i, o), r = a(this._hash), e && (r = l(r)), this.reset(), r;
		}, c.prototype.reset = function() {
			return this._buff = "", this._length = 0, this._hash = [
				1732584193,
				-271733879,
				-1732584194,
				271733878
			], this;
		}, c.prototype.getState = function() {
			return {
				buff: this._buff,
				length: this._length,
				hash: this._hash.slice()
			};
		}, c.prototype.setState = function(e) {
			return this._buff = e.buff, this._length = e.length, this._hash = e.hash, this;
		}, c.prototype.destroy = function() {
			delete this._hash, delete this._buff, delete this._length;
		}, c.prototype._finish = function(e, t) {
			var n, o, i, s = t;
			if (e[s >> 2] |= 128 << (s % 4 << 3), s > 55) for (r(this._hash, e), s = 0; s < 16; s += 1) e[s] = 0;
			n = (n = 8 * this._length).toString(16).match(/(.*?)(.{0,8})$/), o = parseInt(n[2], 16), i = parseInt(n[1], 16) || 0, e[14] = o, e[15] = i, r(this._hash, e);
		}, c.hash = function(e, t) {
			return c.hashBinary(f(e), t);
		}, c.hashBinary = function(e, t) {
			var r = a(i(e));
			return t ? l(r) : r;
		}, c.ArrayBuffer = function() {
			this.reset();
		}, c.ArrayBuffer.prototype.append = function(e) {
			var t, n, i, s, a = (n = this._buff.buffer, i = e, (s = new Uint8Array(n.byteLength + i.byteLength)).set(new Uint8Array(n)), s.set(new Uint8Array(i), n.byteLength), s), f = a.length;
			for (this._length += e.byteLength, t = 64; t <= f; t += 64) r(this._hash, o(a.subarray(t - 64, t)));
			return this._buff = t - 64 < f ? new Uint8Array(a.buffer.slice(t - 64)) : /* @__PURE__ */ new Uint8Array(0), this;
		}, c.ArrayBuffer.prototype.end = function(e) {
			for (var t, r = this._buff, n = r.length, o = [
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0,
				0
			], i = 0; i < n; i += 1) o[i >> 2] |= r[i] << (i % 4 << 3);
			return this._finish(o, n), t = a(this._hash), e && (t = l(t)), this.reset(), t;
		}, c.ArrayBuffer.prototype.reset = function() {
			return this._buff = /* @__PURE__ */ new Uint8Array(0), this._length = 0, this._hash = [
				1732584193,
				-271733879,
				-1732584194,
				271733878
			], this;
		}, c.ArrayBuffer.prototype.getState = function() {
			var e, t = c.prototype.getState.call(this);
			return t.buff = (e = t.buff, String.fromCharCode.apply(null, new Uint8Array(e))), t;
		}, c.ArrayBuffer.prototype.setState = function(e) {
			return e.buff = function(e) {
				for (var t = e.length, r = new ArrayBuffer(t), n = new Uint8Array(r), o = 0; o < t; o += 1) n[o] = e.charCodeAt(o);
				return n;
			}(e.buff), c.prototype.setState.call(this, e);
		}, c.ArrayBuffer.prototype.destroy = c.prototype.destroy, c.ArrayBuffer.prototype._finish = c.prototype._finish, c.ArrayBuffer.hash = function(e, t) {
			var n = a(function(e) {
				for (var t, n, i, s, a, f = e.length, l = [
					1732584193,
					-271733879,
					-1732584194,
					271733878
				], c = 64; c <= f; c += 64) r(l, o(e.subarray(c - 64, c)));
				for (t = (e = c - 64 < f ? e.subarray(c - 64) : /* @__PURE__ */ new Uint8Array(0)).length, n = [
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0,
					0
				], c = 0; c < t; c += 1) n[c >> 2] |= e[c] << (c % 4 << 3);
				if (n[c >> 2] |= 128 << (c % 4 << 3), c > 55) for (r(l, n), c = 0; c < 16; c += 1) n[c] = 0;
				return i = (i = 8 * f).toString(16).match(/(.*?)(.{0,8})$/), s = parseInt(i[2], 16), a = parseInt(i[1], 16) || 0, n[14] = s, n[15] = a, r(l, n), l;
			}(new Uint8Array(e)));
			return t ? l(n) : n;
		}, c;
	});
})();
const de = {
	NONE: 0,
	CLAMP_TO_GROUND: 1,
	RELATIVE_TO_GROUND: 2,
	CLAMP_TO_TERRAIN: 3,
	RELATIVE_TO_TERRAIN: 4,
	CLAMP_TO_3D_TILE: 5,
	RELATIVE_TO_3D_TILE: 6
};
Object.freeze(de);
const Oe = {
	CENTER: 0,
	LEFT: 1,
	RIGHT: -1
};
Object.freeze(Oe);
const Ce = {
	CENTER: 0,
	BOTTOM: 1,
	BASELINE: 2,
	TOP: -1
};
Object.freeze(Ce);
const Ee = {
	FILL: 0,
	OUTLINE: 1,
	FILL_AND_OUTLINE: 2
};
Object.freeze(Ee);
var Ae = class e {
	show = !0;
	minLevel;
	maxLevel;
	weight;
	scale = 1;
	offset;
	fontColor = "#000";
	fontFamily = "宋体";
	fontSize = 10;
	backgroundColor;
	backgroundPadding;
	outlineColor;
	outlineAlpha;
	outlineWidth;
	imgUrl;
	imgWidth;
	imgHeight;
	labelField = "name";
	filterField;
	includeValue;
	excludeValue;
	near;
	far;
	children;
	get font() {
		return this.fontSize + "px " + this.fontFamily;
	}
	constructor(e) {
		e && this.copyFrom(e);
	}
	static fromOption(e) {
		const t = {};
		if (be(e.scale) && (t.scale = e.scale), be(e.minLevel) && (t.minLevel = e.minLevel), be(e.maxLevel) && (t.maxLevel = e.maxLevel), be(e.near) && (t.near = e.near), be(e.far) && (t.far = e.far), ye(e.fontSize) || pe(e.fontFamily)) {
			const r = e.fontSize ?? 10, n = e.fontFamily ?? "宋体";
			t.font = r + "px " + n;
		}
		if (e.fontColor && (t.fillColor = Z.fromCssColorString(e.fontColor)), pe(e.backgroundColor) && (t.showBackground = !0, t.backgroundColor = Z.fromCssColorString(e.backgroundColor), t.backgroundPadding = new M(e.backgroundPadding, e.backgroundPadding)), e.outlineColor && (t.style = Ee.FILL_AND_OUTLINE, t.outlineColor = Z.fromCssColorString(e.outlineColor).withAlpha(e.outlineAlpha ?? 1), t.outlineWidth = e.outlineWidth ?? 2), e.imgUrl) {
			t.image = e.imgUrl, t.width = e.imgWidth, t.height = e.imgHeight;
			t.pixelOffset = new M(0, be(e.offset) ? e.offset : 0);
		} else "" === e.imgUrl && (t.image = void 0);
		return t;
	}
	static fromDefaultOption(e) {
		const t = {
			show: !0,
			style: Ee.FILL,
			pixelOffset: M.ZERO,
			eyeOffset: U.ZERO,
			horizontalOrigin: Oe.CENTER,
			verticalOrigin: Ce.CENTER,
			heightReference: de.CLAMP_TO_GROUND,
			distanceDisplayCondition: new oe(0, 2e7),
			disableDepthTestDistance: 1e8
		};
		if (be(e.scale) && (t.scale = e.scale), be(e.minLevel) && (t.minLevel = e.minLevel), be(e.maxLevel) && (t.maxLevel = e.maxLevel), ye(e.fontSize) || pe(e.fontFamily)) {
			const r = e.fontSize ?? 10, n = e.fontFamily ?? "宋体";
			t.font = r + "px " + n;
		}
		if (e.fontColor && (t.fillColor = Z.fromCssColorString(e.fontColor)), pe(e.backgroundColor) && (t.showBackground = !0, t.backgroundColor = Z.fromCssColorString(e.backgroundColor), t.backgroundPadding = new M(e.backgroundPadding, e.backgroundPadding)), e.outlineColor && (t.style = Ee.FILL_AND_OUTLINE, t.outlineColor = Z.fromCssColorString(e.outlineColor).withAlpha(e.outlineAlpha ?? 1), t.outlineWidth = e.outlineWidth ?? 2), e.imgUrl) {
			t.image = e.imgUrl, t.width = e.imgWidth, t.height = e.imgHeight;
			t.pixelOffset = new M(0, be(e.offset) ? e.offset : 0);
		} else "" === e.imgUrl && (t.image = void 0);
		return t;
	}
	clone() {
		const t = new e();
		return t.show = this.show, t.minLevel = this.minLevel, t.maxLevel = this.maxLevel, t.near = this.near, t.far = this.far, t.weight = this.weight, t.offset = this.offset, this.fontColor && (t.fontColor = this.fontColor), this.fontSize && (t.fontSize = this.fontSize), this.fontFamily && (t.fontFamily = this.fontFamily), t.backgroundColor = this.backgroundColor, t.backgroundPadding = this.backgroundPadding, t.outlineColor = this.outlineColor, t.outlineAlpha = this.outlineAlpha, t.outlineWidth = this.outlineWidth, t.imgUrl = this.imgUrl, t.imgWidth = this.imgWidth, t.imgHeight = this.imgHeight, t.labelField = this.labelField, t.filterField = this.filterField, t.includeValue = this.includeValue, t.excludeValue = this.excludeValue, t.children = this.children ? [...this.children] : void 0, t;
	}
	copyFrom(e) {
		this.show = e.show, this.minLevel = e.minLevel, this.maxLevel = e.maxLevel, this.near = e.near, this.far = e.far, this.weight = e.weight, this.offset = e.offset, e.fontColor && (this.fontColor = e.fontColor), e.fontSize && (this.fontSize = e.fontSize), e.fontFamily && (this.fontFamily = e.fontFamily), this.backgroundColor = e.backgroundColor, this.backgroundPadding = e.backgroundPadding, this.outlineColor = e.outlineColor, this.outlineAlpha = e.outlineAlpha, this.outlineWidth = e.outlineWidth, this.imgUrl = e.imgUrl, this.imgWidth = e.imgWidth, this.imgHeight = e.imgHeight, e.labelField && (this.labelField = e.labelField), this.filterField = e.filterField, this.includeValue = e.includeValue, this.excludeValue = e.excludeValue, this.children = e.children ? [...e.children] : void 0;
	}
	getLabelOption() {
		const e = {
			show: !0,
			font: this.font,
			fillColor: Z.fromCssColorString(this.fontColor),
			style: Ee.FILL,
			scale: this.scale,
			pixelOffset: M.ZERO,
			eyeOffset: U.ZERO,
			horizontalOrigin: Oe.CENTER,
			verticalOrigin: Ce.CENTER,
			heightReference: de.CLAMP_TO_GROUND,
			distanceDisplayCondition: new oe(0, 2e7),
			disableDepthTestDistance: 1e8
		};
		be(this.weight) && (e.eyeOffset = new U(0, 0, -100 * this.weight)), this.backgroundColor && (e.showBackground = !0, e.backgroundColor = Z.fromCssColorString(this.backgroundColor), e.backgroundPadding = new M(this.backgroundPadding ?? 7, this.backgroundPadding ?? 5)), this.outlineColor && (e.style = Ee.FILL_AND_OUTLINE, e.outlineColor = Z.fromCssColorString(this.outlineColor).withAlpha(this.outlineAlpha ?? 1), e.outlineWidth = this.outlineWidth ?? 2);
		let t = 0;
		return be(this.offset) && (t = this.offset, e.pixelOffset = new M(0, t)), this.imgUrl && (e.image = this.imgUrl, e.width = this.imgWidth, e.height = this.imgHeight), e;
	}
	getBillboardOption() {
		return this.imgUrl ? {
			image: this.imgUrl,
			width: this.imgWidth,
			height: this.imgHeight
		} : {};
	}
}, Se = ((e, r) => {
	let n = {};
	for (var o in e) t(n, o, {
		get: e[o],
		enumerable: !0
	});
	return r || t(n, Symbol.toStringTag, { value: "Module" }), n;
})({
	cancelPromise: () => Fe,
	checkRectangleNoIntersect: () => Me,
	clear: () => Be,
	deleteLabelRectangle: () => De,
	filterByBounds: () => Re,
	getFilterPointsList: () => Le,
	getLabelEntities: () => Ie,
	getLabelPointList: () => Ne,
	isOverlapping: () => _e,
	isPointOnFrontOfGlobe: () => Te,
	loadLabelPoints: () => xe
});
let we = /* @__PURE__ */ new Map(), je = /* @__PURE__ */ new Map();
function ze(e, t) {
	if (t && t.length > 0) {
		let r, n;
		const o = t.length;
		for (let i = 0; i < o; i++) {
			const o = t[i];
			if (o && o.includeValue === e) {
				n = o.fontSize, r = r ? ge(r, Ae.fromOption(o)) : Ae.fromOption(o);
				break;
			}
		}
		return {
			childOptions: r,
			childFontSize: n
		};
	}
}
async function xe(e, t, r) {
	if (!e || we.has(e)) return;
	let n = await (await fetch(t)).json();
	if (!n) return;
	const o = n.features;
	let i = r.minLevel ?? 1, s = r.maxLevel ?? 18;
	const a = r.labelField, f = r.filterField ?? a, l = function(e) {
		const t = Ae.fromDefaultOption(e);
		let r;
		return pe(e.excludeValue) && (r = e.excludeValue.split(",")), {
			baseLabelOptions: t,
			exclude: r
		};
	}(r), c = l.exclude, u = 1.2 * (r.fontSize ?? 12), h = r.children;
	if (o) {
		const t = o.length, r = new ae(t), m = new Array();
		for (let e = 0; e < t; e++) {
			const t = o[e], n = t.properties;
			if (n) {
				const o = n[a], l = n[f], p = n.minl, b = n.maxl, y = t.geometry.coordinates;
				let g, d = u;
				if (c && c.indexOf(l) >= 0) {
					const e = ze(o, h);
					e && (e.childFontSize && (d = 1.2 * e.childFontSize), e.childOptions && (g = e.childOptions));
				}
				const O = {
					id: e,
					name: o,
					minZoom: p,
					maxZoom: b,
					position: U.fromDegrees(y[0], y[1]),
					textWidth: d * o.length,
					textHeight: d,
					childOptions: g
				};
				r.add(y[0], y[1]), m.push(O), be(p) && p < i && (i = p), be(b) && b > s && (s = b);
			}
		}
		return r.finish(), we.set(e, {
			indexKDB: r,
			ptList: m,
			baseLabelOptions: l.baseLabelOptions,
			exclude: l.exclude,
			idRectMap: /* @__PURE__ */ new Map()
		}), o.length = 0, n = void 0, {
			min: i,
			max: s
		};
	}
}
function Fe(e) {
	je.set(e, !0);
}
function Re(e, t, r) {
	if (!t || !we.has(e)) return;
	const n = we.get(e);
	if (!n) return;
	je.set(e, !1);
	const o = I.toDegrees(t.west), i = I.toDegrees(t.east), s = I.toDegrees(t.north), a = I.toDegrees(t.south), f = n.indexKDB.range(o, a, i, s);
	if (je.get(e)) throw f.length = 0, /* @__PURE__ */ new Error("0");
	if (null != r) {
		const t = f.length, o = [];
		for (let i = 0; i < t; i++) {
			if (je.get(e)) throw o.length = 0, f.length = 0, /* @__PURE__ */ new Error("0");
			const t = f[i], s = n.ptList[t];
			null != s.minZoom && s.maxZoom ? r >= s.minZoom && r <= s.maxZoom && o.push(t) : o.push(t);
		}
		return f.length = 0, o;
	}
	return f;
}
function Le(e, t) {
	if (!we.has(e)) return;
	const r = we.get(e);
	if (!r) return;
	const n = [], o = t.length;
	for (let i = 0; i < o; i++) {
		const e = t[i], o = r.ptList[e];
		n.push(o);
	}
	return n;
}
function Ie(e, t) {
	if (!we.has(e)) return;
	const r = we.get(e);
	if (!r) return;
	const n = r.baseLabelOptions, o = [], i = t.length;
	for (let s = 0; s < i; s++) {
		const e = t[s], i = r.ptList[e];
		let a = n;
		i.childOptions && (a = ge({ ...n }, i.childOptions));
		const f = i.position, l = {
			labelOption: void 0,
			billboardOption: void 0
		};
		a.image && (l.billboardOption = {
			id: e,
			show: !0,
			position: f,
			disableDepthTestDistance: Number.POSITIVE_INFINITY,
			image: a.image,
			width: a.width,
			height: a.height
		}, delete a.image, delete a.width, delete a.height), l.labelOption = {
			position: f,
			text: i.name,
			id: e,
			...a
		}, o.push(l);
	}
	return o;
}
function Te(e, t) {
	return !(U.distance(e, t) > 6371e3);
}
function Ne(e, t) {
	if (!we.has(e)) return;
	const r = we.get(e);
	return r ? t.map((e) => r.ptList[e]) : void 0;
}
function Me(e, t, r) {
	const n = we.get(e);
	if (!n) return !1;
	const o = n.idRectMap;
	let i = !1;
	for (let [s, a] of o) if (a && (i = _e(a, t), i)) break;
	return i || o.set(r, t), i;
}
function De(e, t) {
	const r = we.get(e);
	if (!r) return !1;
	const n = r.idRectMap;
	return !!n && n.delete(t);
}
function _e(e, t) {
	return !(e.x > t.x + t.width || t.x > e.x + e.width || e.y > t.y + t.height || t.y > e.y + e.height);
}
function Be(e) {
	if (we.has(e)) {
		const t = we.get(e);
		t && (t.ptList.length = 0, t.indexKDB.data = null, t.idRectMap.clear(), t.baseLabelOptions = void 0, we.delete(e));
	}
}
p(Se);
