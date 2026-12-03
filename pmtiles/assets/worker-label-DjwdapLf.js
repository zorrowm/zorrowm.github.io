var t = Object.create, e = Object.defineProperty, r = Object.getOwnPropertyDescriptor, n = Object.getOwnPropertyNames, a = Object.getPrototypeOf, i = Object.prototype.hasOwnProperty;
/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: Apache-2.0
*/ const o = Symbol("Comlink.proxy"), s = Symbol("Comlink.endpoint"), c = Symbol("Comlink.releaseProxy"), u = Symbol("Comlink.finalizer"), l = Symbol("Comlink.thrown"), h = (t) => "object" == typeof t && null !== t || "function" == typeof t, f = /* @__PURE__ */ new Map([["proxy", {
	canHandle: (t) => h(t) && t[o],
	serialize(t) {
		const { port1: e, port2: r } = new MessageChannel();
		return y(t, e), [r, [r]];
	},
	deserialize: (t) => (t.start(), function(t) {
		const e = /* @__PURE__ */ new Map();
		return t.addEventListener("message", function(t) {
			const { data: r } = t;
			if (!r || !r.id) return;
			const n = e.get(r.id);
			if (n) try {
				n(r);
			} finally {
				e.delete(r.id);
			}
		}), b(t, e, [], void 0);
	}(t))
}], ["throw", {
	canHandle: (t) => h(t) && l in t,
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
function y(t, e = globalThis, r = ["*"]) {
	e.addEventListener("message", function n(a) {
		if (!a || !a.data) return;
		if (!function(t, e) {
			for (const r of t) {
				if (e === r || "*" === r) return !0;
				if (r instanceof RegExp && r.test(e)) return !0;
			}
			return !1;
		}(r, a.origin)) return void console.warn(`Invalid origin '${a.origin}' for comlink proxy`);
		const { id: i, type: s, path: c } = Object.assign({ path: [] }, a.data), h = (a.data.argumentList || []).map(E);
		let f;
		try {
			const e = c.slice(0, -1).reduce((t, e) => t[e], t), r = c.reduce((t, e) => t[e], t);
			switch (s) {
				case "GET":
					f = r;
					break;
				case "SET":
					e[c.slice(-1)[0]] = E(a.data.value), f = !0;
					break;
				case "APPLY":
					f = r.apply(e, h);
					break;
				case "CONSTRUCT":
					f = function(t) {
						return Object.assign(t, { [o]: !0 });
					}(new r(...h));
					break;
				case "ENDPOINT":
					{
						const { port1: e, port2: r } = new MessageChannel();
						y(t, r), f = function(t, e) {
							return x.set(t, e), t;
						}(e, [e]);
					}
					break;
				case "RELEASE":
					f = void 0;
					break;
				default: return;
			}
		} catch (t) {
			f = {
				value: t,
				[l]: 0
			};
		}
		Promise.resolve(f).catch((t) => ({
			value: t,
			[l]: 0
		})).then((r) => {
			const [a, o] = j(r);
			e.postMessage(Object.assign(Object.assign({}, a), { id: i }), o), "RELEASE" === s && (e.removeEventListener("message", n), p(e), u in t && "function" == typeof t[u] && t[u]());
		}).catch((t) => {
			const [r, n] = j({
				value: /* @__PURE__ */ new TypeError("Unserializable return value"),
				[l]: 0
			});
			e.postMessage(Object.assign(Object.assign({}, r), { id: i }), n);
		});
	}), e.start && e.start();
}
function p(t) {
	(function(t) {
		return "MessagePort" === t.constructor.name;
	})(t) && t.close();
}
function m(t) {
	if (t) throw new Error("Proxy has been released and is not useable");
}
function d(t) {
	return z(t, /* @__PURE__ */ new Map(), { type: "RELEASE" }).then(() => {
		p(t);
	});
}
const w = /* @__PURE__ */ new WeakMap(), O = "FinalizationRegistry" in globalThis && new FinalizationRegistry((t) => {
	const e = (w.get(t) || 0) - 1;
	w.set(t, e), 0 === e && d(t);
});
function b(t, e, r = [], n = function() {}) {
	let a = !1;
	const i = new Proxy(n, {
		get(n, o) {
			if (m(a), o === c) return () => {
				(function(t) {
					O && O.unregister(t);
				})(i), d(t), e.clear(), a = !0;
			};
			if ("then" === o) {
				if (0 === r.length) return { then: () => i };
				const n = z(t, e, {
					type: "GET",
					path: r.map((t) => t.toString())
				}).then(E);
				return n.then.bind(n);
			}
			return b(t, e, [...r, o]);
		},
		set(n, i, o) {
			m(a);
			const [s, c] = j(o);
			return z(t, e, {
				type: "SET",
				path: [...r, i].map((t) => t.toString()),
				value: s
			}, c).then(E);
		},
		apply(n, i, o) {
			m(a);
			const c = r[r.length - 1];
			if (c === s) return z(t, e, { type: "ENDPOINT" }).then(E);
			if ("bind" === c) return b(t, e, r.slice(0, -1));
			const [u, l] = g(o);
			return z(t, e, {
				type: "APPLY",
				path: r.map((t) => t.toString()),
				argumentList: u
			}, l).then(E);
		},
		construct(n, i) {
			m(a);
			const [o, s] = g(i);
			return z(t, e, {
				type: "CONSTRUCT",
				path: r.map((t) => t.toString()),
				argumentList: o
			}, s).then(E);
		}
	});
	return function(t, e) {
		const r = (w.get(e) || 0) + 1;
		w.set(e, r), O && O.register(t, e, t);
	}(i, t), i;
}
function g(t) {
	const e = t.map(j);
	return [e.map((t) => t[0]), (r = e.map((t) => t[1]), Array.prototype.concat.apply([], r))];
	var r;
}
const x = /* @__PURE__ */ new WeakMap();
function j(t) {
	for (const [e, r] of f) if (r.canHandle(t)) {
		const [n, a] = r.serialize(t);
		return [{
			type: "HANDLER",
			name: e,
			value: n
		}, a];
	}
	return [{
		type: "RAW",
		value: t
	}, x.get(t) || []];
}
function E(t) {
	switch (t.type) {
		case "HANDLER": return f.get(t.name).deserialize(t.value);
		case "RAW": return t.value;
	}
}
function z(t, e, r, n) {
	return new Promise((a) => {
		const i = new Array(4).fill(0).map(() => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(16)).join("-");
		e.set(i, a), t.start && t.start(), t.postMessage(Object.assign({ id: i }, r), n);
	});
}
function M(t) {
	return null != t;
}
function _(t) {
	let e;
	this.name = "DeveloperError", this.message = t;
	try {
		throw new Error();
	} catch (t) {
		e = t.stack;
	}
	this.stack = e;
}
M(Object.create) && (_.prototype = Object.create(Error.prototype), _.prototype.constructor = _), _.prototype.toString = function() {
	let t = `${this.name}: ${this.message}`;
	return M(this.stack) && (t += `\n${this.stack.toString()}`), t;
}, _.throwInstantiationError = function() {
	throw new _("This function defines an interface and should not be called directly.");
};
const T = {};
function S(t, e, r) {
	return `Expected ${r} to be typeof ${e}, actual typeof was ${t}`;
}
T.typeOf = {}, T.defined = function(t, e) {
	if (!M(e)) throw new _(function(t) {
		return `${t} is required, actual value was undefined`;
	}(t));
}, T.typeOf.func = function(t, e) {
	if ("function" != typeof e) throw new _(S(typeof e, "function", t));
}, T.typeOf.string = function(t, e) {
	if ("string" != typeof e) throw new _(S(typeof e, "string", t));
}, T.typeOf.number = function(t, e) {
	if ("number" != typeof e) throw new _(S(typeof e, "number", t));
}, T.typeOf.number.lessThan = function(t, e, r) {
	if (T.typeOf.number(t, e), e >= r) throw new _(`Expected ${t} to be less than ${r}, actual value was ${e}`);
}, T.typeOf.number.lessThanOrEquals = function(t, e, r) {
	if (T.typeOf.number(t, e), e > r) throw new _(`Expected ${t} to be less than or equal to ${r}, actual value was ${e}`);
}, T.typeOf.number.greaterThan = function(t, e, r) {
	if (T.typeOf.number(t, e), e <= r) throw new _(`Expected ${t} to be greater than ${r}, actual value was ${e}`);
}, T.typeOf.number.greaterThanOrEquals = function(t, e, r) {
	if (T.typeOf.number(t, e), e < r) throw new _(`Expected ${t} to be greater than or equal to ${r}, actual value was ${e}`);
}, T.typeOf.object = function(t, e) {
	if ("object" != typeof e) throw new _(S(typeof e, "object", t));
}, T.typeOf.bool = function(t, e) {
	if ("boolean" != typeof e) throw new _(S(typeof e, "boolean", t));
}, T.typeOf.bigint = function(t, e) {
	if ("bigint" != typeof e) throw new _(S(typeof e, "bigint", t));
}, T.typeOf.number.equals = function(t, e, r, n) {
	if (T.typeOf.number(t, r), T.typeOf.number(e, n), r !== n) throw new _(`${t} must be equal to ${e}, the actual values are ${r} and ${n}`);
};
var q = ((o, s, c) => (c = null != o ? t(a(o)) : {}, ((t, a, o, s) => {
	if (a && "object" == typeof a || "function" == typeof a) for (var c, u = n(a), l = 0, h = u.length; l < h; l++) c = u[l], i.call(t, c) || void 0 === c || e(t, c, {
		get: ((t) => a[t]).bind(null, c),
		enumerable: !(s = r(a, c)) || s.enumerable
	});
	return t;
})(!s && o && o.__esModule && i.call(o, "default") ? c : e(c, "default", {
	value: o,
	enumerable: !0
}), o)))(((t, e) => () => (e || (t((e = { exports: {} }).exports, e, e.exports), t = null), e.exports))((t, e) => {
	var r = function(t) {
		null == t && (t = (/* @__PURE__ */ new Date()).getTime()), this.N = 624, this.M = 397, this.MATRIX_A = 2567483615, this.UPPER_MASK = 2147483648, this.LOWER_MASK = 2147483647, this.mt = new Array(this.N), this.mti = this.N + 1, t.constructor == Array ? this.init_by_array(t, t.length) : this.init_seed(t);
	};
	r.prototype.init_seed = function(t) {
		for (this.mt[0] = t >>> 0, this.mti = 1; this.mti < this.N; this.mti++) t = this.mt[this.mti - 1] ^ this.mt[this.mti - 1] >>> 30, this.mt[this.mti] = (1812433253 * ((4294901760 & t) >>> 16) << 16) + 1812433253 * (65535 & t) + this.mti, this.mt[this.mti] >>>= 0;
	}, r.prototype.init_by_array = function(t, e) {
		var r, n, a;
		for (this.init_seed(19650218), r = 1, n = 0, a = this.N > e ? this.N : e; a; a--) {
			var i = this.mt[r - 1] ^ this.mt[r - 1] >>> 30;
			this.mt[r] = (this.mt[r] ^ (1664525 * ((4294901760 & i) >>> 16) << 16) + 1664525 * (65535 & i)) + t[n] + n, this.mt[r] >>>= 0, n++, ++r >= this.N && (this.mt[0] = this.mt[this.N - 1], r = 1), n >= e && (n = 0);
		}
		for (a = this.N - 1; a; a--) i = this.mt[r - 1] ^ this.mt[r - 1] >>> 30, this.mt[r] = (this.mt[r] ^ (1566083941 * ((4294901760 & i) >>> 16) << 16) + 1566083941 * (65535 & i)) - r, this.mt[r] >>>= 0, ++r >= this.N && (this.mt[0] = this.mt[this.N - 1], r = 1);
		this.mt[0] = 2147483648;
	}, r.prototype.random_int = function() {
		var t, e = new Array(0, this.MATRIX_A);
		if (this.mti >= this.N) {
			var r;
			for (this.mti == this.N + 1 && this.init_seed(5489), r = 0; r < this.N - this.M; r++) t = this.mt[r] & this.UPPER_MASK | this.mt[r + 1] & this.LOWER_MASK, this.mt[r] = this.mt[r + this.M] ^ t >>> 1 ^ e[1 & t];
			for (; r < this.N - 1; r++) t = this.mt[r] & this.UPPER_MASK | this.mt[r + 1] & this.LOWER_MASK, this.mt[r] = this.mt[r + (this.M - this.N)] ^ t >>> 1 ^ e[1 & t];
			t = this.mt[this.N - 1] & this.UPPER_MASK | this.mt[0] & this.LOWER_MASK, this.mt[this.N - 1] = this.mt[this.M - 1] ^ t >>> 1 ^ e[1 & t], this.mti = 0;
		}
		return t = this.mt[this.mti++], t ^= t >>> 11, t ^= t << 7 & 2636928640, t ^= t << 15 & 4022730752, (t ^= t >>> 18) >>> 0;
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
	}, e.exports = r;
})(), 1);
const R = {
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
R.sign = Math.sign ?? function(t) {
	return 0 === (t = +t) || t != t ? t : t > 0 ? 1 : -1;
}, R.signNotZero = function(t) {
	return t < 0 ? -1 : 1;
}, R.toSNorm = function(t, e) {
	return e = e ?? 255, Math.round((.5 * R.clamp(t, -1, 1) + .5) * e);
}, R.fromSNorm = function(t, e) {
	return e = e ?? 255, R.clamp(t, 0, e) / e * 2 - 1;
}, R.normalize = function(t, e, r) {
	return 0 === (r = Math.max(r - e, 0)) ? 0 : R.clamp((t - e) / r, 0, 1);
}, R.sinh = Math.sinh ?? function(t) {
	return (Math.exp(t) - Math.exp(-t)) / 2;
}, R.cosh = Math.cosh ?? function(t) {
	return (Math.exp(t) + Math.exp(-t)) / 2;
}, R.lerp = function(t, e, r) {
	return (1 - r) * t + r * e;
}, R.smoothDamp = function(t, e, r, n = 0, a = Number.POSITIVE_INFINITY, i = 1e-4, o = {}) {
	T.typeOf.number("p", t), T.typeOf.number("q", e), T.typeOf.number("velocity", r), T.typeOf.number.greaterThanOrEquals("deltaTime", n, 0), T.typeOf.number.greaterThanOrEquals("maximumSpeed", a, 0), T.typeOf.number.greaterThanOrEquals("smoothTime", i, 1e-4), T.typeOf.object("result", o);
	const s = 2 / (i = Math.max(1e-4, i)), c = s * n, u = 1 / (1 + c + .48 * c * c + .235 * c * c * c), l = a * i;
	let h = t - e;
	h = R.clamp(h, -l, l);
	const f = t - h, y = (r + s * h) * n;
	return r = (r - s * y) * u, o.value = f + (h + y) * u, o.velocity = r, o;
}, R.PI = Math.PI, R.ONE_OVER_PI = 1 / Math.PI, R.PI_OVER_TWO = Math.PI / 2, R.PI_OVER_THREE = Math.PI / 3, R.PI_OVER_FOUR = Math.PI / 4, R.PI_OVER_SIX = Math.PI / 6, R.THREE_PI_OVER_TWO = 3 * Math.PI / 2, R.TWO_PI = 2 * Math.PI, R.ONE_OVER_TWO_PI = 1 / (2 * Math.PI), R.RADIANS_PER_DEGREE = Math.PI / 180, R.DEGREES_PER_RADIAN = 180 / Math.PI, R.RADIANS_PER_ARCSECOND = R.RADIANS_PER_DEGREE / 3600, R.toRadians = function(t) {
	if (!M(t)) throw new _("degrees is required.");
	return t * R.RADIANS_PER_DEGREE;
}, R.toDegrees = function(t) {
	if (!M(t)) throw new _("radians is required.");
	return t * R.DEGREES_PER_RADIAN;
}, R.convertLongitudeRange = function(t) {
	if (!M(t)) throw new _("angle is required.");
	const e = R.TWO_PI, r = t - Math.floor(t / e) * e;
	return r < -Math.PI ? r + e : r >= Math.PI ? r - e : r;
}, R.clampToLatitudeRange = function(t) {
	if (!M(t)) throw new _("angle is required.");
	return R.clamp(t, -1 * R.PI_OVER_TWO, R.PI_OVER_TWO);
}, R.negativePiToPi = function(t) {
	if (!M(t)) throw new _("angle is required.");
	return t >= -R.PI && t <= R.PI ? t : R.zeroToTwoPi(t + R.PI) - R.PI;
}, R.zeroToTwoPi = function(t) {
	if (!M(t)) throw new _("angle is required.");
	if (t >= 0 && t <= R.TWO_PI) return t;
	const e = R.mod(t, R.TWO_PI);
	return Math.abs(e) < R.EPSILON14 && Math.abs(t) > R.EPSILON14 ? R.TWO_PI : e;
}, R.mod = function(t, e) {
	if (!M(t)) throw new _("m is required.");
	if (!M(e)) throw new _("n is required.");
	if (0 === e) throw new _("divisor cannot be 0.");
	return R.sign(t) === R.sign(e) && Math.abs(t) < Math.abs(e) ? t : (t % e + e) % e;
}, R.equalsEpsilon = function(t, e, r, n) {
	if (!M(t)) throw new _("left is required.");
	if (!M(e)) throw new _("right is required.");
	r = r ?? 0, n = n ?? r;
	const a = Math.abs(t - e);
	return a <= n || a <= r * Math.max(Math.abs(t), Math.abs(e));
}, R.lessThan = function(t, e, r) {
	if (!M(t)) throw new _("first is required.");
	if (!M(e)) throw new _("second is required.");
	if (!M(r)) throw new _("absoluteEpsilon is required.");
	return t - e < -r;
}, R.lessThanOrEquals = function(t, e, r) {
	if (!M(t)) throw new _("first is required.");
	if (!M(e)) throw new _("second is required.");
	if (!M(r)) throw new _("absoluteEpsilon is required.");
	return t - e < r;
}, R.greaterThan = function(t, e, r) {
	if (!M(t)) throw new _("first is required.");
	if (!M(e)) throw new _("second is required.");
	if (!M(r)) throw new _("absoluteEpsilon is required.");
	return t - e > r;
}, R.greaterThanOrEquals = function(t, e, r) {
	if (!M(t)) throw new _("first is required.");
	if (!M(e)) throw new _("second is required.");
	if (!M(r)) throw new _("absoluteEpsilon is required.");
	return t - e > -r;
};
const I = [1];
R.factorial = function(t) {
	if ("number" != typeof t || t < 0) throw new _("A number greater than or equal to 0 is required.");
	const e = I.length;
	if (t >= e) {
		let r = I[e - 1];
		for (let n = e; n <= t; n++) {
			const t = r * n;
			I.push(t), r = t;
		}
	}
	return I[t];
}, R.incrementWrap = function(t, e, r) {
	if (r = r ?? 0, !M(t)) throw new _("n is required.");
	if (e <= r) throw new _("maximumValue must be greater than minimumValue.");
	return ++t > e && (t = r), t;
}, R.isPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 4294967295) throw new _("A number between 0 and (2^32)-1 is required.");
	return 0 !== t && !(t & t - 1);
}, R.nextPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 2147483648) throw new _("A number between 0 and 2^31 is required.");
	return --t, t |= t >> 1, t |= t >> 2, t |= t >> 4, t |= t >> 8, t |= t >> 16, ++t;
}, R.previousPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 4294967295) throw new _("A number between 0 and (2^32)-1 is required.");
	return t |= t >> 1, t |= t >> 2, t |= t >> 4, t |= t >> 8, t |= t >> 16, ((t |= t >> 32) >>> 0) - (t >>> 1);
}, R.clamp = function(t, e, r) {
	return T.typeOf.number("value", t), T.typeOf.number("min", e), T.typeOf.number("max", r), t < e ? e : t > r ? r : t;
};
let N = new q.default();
R.setRandomNumberSeed = function(t) {
	if (!M(t)) throw new _("seed is required.");
	N = new q.default(t);
}, R.nextRandomNumber = function() {
	return N.random();
}, R.randomBetween = function(t, e) {
	return R.nextRandomNumber() * (e - t) + t;
}, R.acosClamped = function(t) {
	if (!M(t)) throw new _("value is required.");
	return Math.acos(R.clamp(t, -1, 1));
}, R.asinClamped = function(t) {
	if (!M(t)) throw new _("value is required.");
	return Math.asin(R.clamp(t, -1, 1));
}, R.chordLength = function(t, e) {
	if (!M(t)) throw new _("angle is required.");
	if (!M(e)) throw new _("radius is required.");
	return 2 * e * Math.sin(.5 * t);
}, R.logBase = function(t, e) {
	if (!M(t)) throw new _("number is required.");
	if (!M(e)) throw new _("base is required.");
	return Math.log(t) / Math.log(e);
}, R.cbrt = Math.cbrt ?? function(t) {
	const e = Math.pow(Math.abs(t), 1 / 3);
	return t < 0 ? -e : e;
}, R.log2 = Math.log2 ?? function(t) {
	return Math.log(t) * Math.LOG2E;
}, R.fog = function(t, e) {
	const r = t * e;
	return 1 - Math.exp(-r * r);
}, R.fastApproximateAtan = function(t) {
	return T.typeOf.number("x", t), t * (-.1784 * Math.abs(t) - .0663 * t * t + 1.0301);
}, R.fastApproximateAtan2 = function(t, e) {
	let r;
	T.typeOf.number("x", t), T.typeOf.number("y", e);
	let n = Math.abs(t);
	r = Math.abs(e);
	const a = Math.max(n, r);
	r = Math.min(n, r);
	const i = r / a;
	if (isNaN(i)) throw new _("either x or y must be nonzero");
	return n = R.fastApproximateAtan(i), n = Math.abs(e) > Math.abs(t) ? R.PI_OVER_TWO - n : n, n = t < 0 ? R.PI - n : n, n = e < 0 ? -n : n, n;
};
var A = class t {
	constructor(t, e) {
		this.x = t ?? 0, this.y = e ?? 0;
	}
	static fromElements(e, r, n) {
		return M(n) ? (n.x = e, n.y = r, n) : new t(e, r);
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r.x = e.x, r.y = e.y, r) : new t(e.x, e.y);
	}
	static pack(t, e, r) {
		return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r] = t.y, e;
	}
	static unpack(e, r, n) {
		return T.defined("array", e), r = r ?? 0, M(n) || (n = new t()), n.x = e[r++], n.y = e[r], n;
	}
	static packArray(e, r) {
		T.defined("array", e);
		const n = e.length, a = 2 * n;
		if (M(r)) {
			if (!Array.isArray(r) && r.length !== a) throw new _("If result is a typed array, it must have exactly array.length * 2 elements");
			r.length !== a && (r.length = a);
		} else r = new Array(a);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 2 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (T.defined("array", e), T.typeOf.number.greaterThanOrEquals("array.length", e.length, 2), e.length % 2 != 0) throw new _("array length must be a multiple of 2.");
		const n = e.length;
		M(r) ? r.length = n / 2 : r = new Array(n / 2);
		for (let a = 0; a < n; a += 2) {
			const n = a / 2;
			r[n] = t.unpack(e, a, r[n]);
		}
		return r;
	}
	static maximumComponent(t) {
		return T.typeOf.object("cartesian", t), Math.max(t.x, t.y);
	}
	static minimumComponent(t) {
		return T.typeOf.object("cartesian", t), Math.min(t.x, t.y);
	}
	static minimumByComponent(t, e, r) {
		return T.typeOf.object("first", t), T.typeOf.object("second", e), T.typeOf.object("result", r), r.x = Math.min(t.x, e.x), r.y = Math.min(t.y, e.y), r;
	}
	static maximumByComponent(t, e, r) {
		return T.typeOf.object("first", t), T.typeOf.object("second", e), T.typeOf.object("result", r), r.x = Math.max(t.x, e.x), r.y = Math.max(t.y, e.y), r;
	}
	static clamp(t, e, r, n) {
		T.typeOf.object("value", t), T.typeOf.object("min", e), T.typeOf.object("max", r), T.typeOf.object("result", n);
		const a = R.clamp(t.x, e.x, r.x), i = R.clamp(t.y, e.y, r.y);
		return n.x = a, n.y = i, n;
	}
	static magnitudeSquared(t) {
		return T.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, r) {
		return T.typeOf.object("left", e), T.typeOf.object("right", r), t.subtract(e, r, P), t.magnitude(P);
	}
	static distanceSquared(e, r) {
		return T.typeOf.object("left", e), T.typeOf.object("right", r), t.subtract(e, r, P), t.magnitudeSquared(P);
	}
	static normalize(e, r) {
		T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = t.magnitude(e);
		if (r.x = e.x / n, r.y = e.y / n, isNaN(r.x) || isNaN(r.y)) throw new _("normalized result is not a number");
		return r;
	}
	static dot(t, e) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), t.x * e.x + t.y * e.y;
	}
	static cross(t, e) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), t.x * e.y - t.y * e.x;
	}
	static multiplyComponents(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x * e.x, r.y = t.y * e.y, r;
	}
	static divideComponents(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x / e.x, r.y = t.y / e.y, r;
	}
	static add(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x + e.x, r.y = t.y + e.y, r;
	}
	static subtract(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x - e.x, r.y = t.y - e.y, r;
	}
	static multiplyByScalar(t, e, r) {
		return T.typeOf.object("cartesian", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r.x = t.x * e, r.y = t.y * e, r;
	}
	static divideByScalar(t, e, r) {
		return T.typeOf.object("cartesian", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r.x = t.x / e, r.y = t.y / e, r;
	}
	static negate(t, e) {
		return T.typeOf.object("cartesian", t), T.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e;
	}
	static abs(t, e) {
		return T.typeOf.object("cartesian", t), T.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e;
	}
	static lerp(e, r, n, a) {
		return T.typeOf.object("start", e), T.typeOf.object("end", r), T.typeOf.number("t", n), T.typeOf.object("result", a), t.multiplyByScalar(r, n, v), a = t.multiplyByScalar(e, 1 - n, a), t.add(v, a, a);
	}
	static angleBetween(e, r) {
		return T.typeOf.object("left", e), T.typeOf.object("right", r), t.normalize(e, C), t.normalize(r, L), R.acosClamped(t.dot(C, L));
	}
	static mostOrthogonalAxis(e, r) {
		T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = t.normalize(e, W);
		return t.abs(n, n), n.x <= n.y ? t.clone(t.UNIT_X, r) : t.clone(t.UNIT_Y, r);
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t.x === e.x && t.y === e.y;
	}
	static equalsArray(t, e, r) {
		return t.x === e[r] && t.y === e[r + 1];
	}
	static equalsEpsilon(t, e, r, n) {
		return t === e || M(t) && M(e) && R.equalsEpsilon(t.x, e.x, r, n) && R.equalsEpsilon(t.y, e.y, r, n);
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, r, n) {
		return t.equalsEpsilon(this, e, r, n);
	}
	toString() {
		return `(${this.x}, ${this.y})`;
	}
};
A.fromCartesian3 = A.clone, A.fromCartesian4 = A.clone, A.packedLength = 2, A.fromArray = A.unpack;
const P = new A(), v = new A(), C = new A(), L = new A(), W = new A();
A.ZERO = Object.freeze(new A(0, 0)), A.ONE = Object.freeze(new A(1, 1)), A.UNIT_X = Object.freeze(new A(1, 0)), A.UNIT_Y = Object.freeze(new A(0, 1));
var U = class t {
	constructor(t, e, r) {
		this.x = t ?? 0, this.y = e ?? 0, this.z = r ?? 0;
	}
	static fromSpherical(e, r) {
		T.typeOf.object("spherical", e), M(r) || (r = new t());
		const n = e.clock, a = e.cone, i = e.magnitude ?? 1, o = i * Math.sin(a);
		return r.x = o * Math.cos(n), r.y = o * Math.sin(n), r.z = i * Math.cos(a), r;
	}
	static fromElements(e, r, n, a) {
		return M(a) ? (a.x = e, a.y = r, a.z = n, a) : new t(e, r, n);
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r.x = e.x, r.y = e.y, r.z = e.z, r) : new t(e.x, e.y, e.z);
	}
	static pack(t, e, r) {
		return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r++] = t.y, e[r] = t.z, e;
	}
	static unpack(e, r, n) {
		return T.defined("array", e), r = r ?? 0, M(n) || (n = new t()), n.x = e[r++], n.y = e[r++], n.z = e[r], n;
	}
	static packArray(e, r) {
		T.defined("array", e);
		const n = e.length, a = 3 * n;
		if (M(r)) {
			if (!Array.isArray(r) && r.length !== a) throw new _("If result is a typed array, it must have exactly array.length * 3 elements");
			r.length !== a && (r.length = a);
		} else r = new Array(a);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 3 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (T.defined("array", e), T.typeOf.number.greaterThanOrEquals("array.length", e.length, 3), e.length % 3 != 0) throw new _("array length must be a multiple of 3.");
		const n = e.length;
		M(r) ? r.length = n / 3 : r = new Array(n / 3);
		for (let a = 0; a < n; a += 3) {
			const n = a / 3;
			r[n] = t.unpack(e, a, r[n]);
		}
		return r;
	}
	static maximumComponent(t) {
		return T.typeOf.object("cartesian", t), Math.max(t.x, t.y, t.z);
	}
	static minimumComponent(t) {
		return T.typeOf.object("cartesian", t), Math.min(t.x, t.y, t.z);
	}
	static minimumByComponent(t, e, r) {
		return T.typeOf.object("first", t), T.typeOf.object("second", e), T.typeOf.object("result", r), r.x = Math.min(t.x, e.x), r.y = Math.min(t.y, e.y), r.z = Math.min(t.z, e.z), r;
	}
	static maximumByComponent(t, e, r) {
		return T.typeOf.object("first", t), T.typeOf.object("second", e), T.typeOf.object("result", r), r.x = Math.max(t.x, e.x), r.y = Math.max(t.y, e.y), r.z = Math.max(t.z, e.z), r;
	}
	static clamp(t, e, r, n) {
		T.typeOf.object("value", t), T.typeOf.object("min", e), T.typeOf.object("max", r), T.typeOf.object("result", n);
		const a = R.clamp(t.x, e.x, r.x), i = R.clamp(t.y, e.y, r.y), o = R.clamp(t.z, e.z, r.z);
		return n.x = a, n.y = i, n.z = o, n;
	}
	static magnitudeSquared(t) {
		return T.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y + t.z * t.z;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, r) {
		return T.typeOf.object("left", e), T.typeOf.object("right", r), t.subtract(e, r, k), t.magnitude(k);
	}
	static distanceSquared(e, r) {
		return T.typeOf.object("left", e), T.typeOf.object("right", r), t.subtract(e, r, k), t.magnitudeSquared(k);
	}
	static normalize(e, r) {
		T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = t.magnitude(e);
		if (r.x = e.x / n, r.y = e.y / n, r.z = e.z / n, isNaN(r.x) || isNaN(r.y) || isNaN(r.z)) throw new _("normalized result is not a number");
		return r;
	}
	static dot(t, e) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z;
	}
	static multiplyComponents(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x * e.x, r.y = t.y * e.y, r.z = t.z * e.z, r;
	}
	static divideComponents(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x / e.x, r.y = t.y / e.y, r.z = t.z / e.z, r;
	}
	static add(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x + e.x, r.y = t.y + e.y, r.z = t.z + e.z, r;
	}
	static subtract(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x - e.x, r.y = t.y - e.y, r.z = t.z - e.z, r;
	}
	static multiplyByScalar(t, e, r) {
		return T.typeOf.object("cartesian", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r.x = t.x * e, r.y = t.y * e, r.z = t.z * e, r;
	}
	static divideByScalar(t, e, r) {
		return T.typeOf.object("cartesian", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r.x = t.x / e, r.y = t.y / e, r.z = t.z / e, r;
	}
	static negate(t, e) {
		return T.typeOf.object("cartesian", t), T.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e;
	}
	static abs(t, e) {
		return T.typeOf.object("cartesian", t), T.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e.z = Math.abs(t.z), e;
	}
	static lerp(e, r, n, a) {
		return T.typeOf.object("start", e), T.typeOf.object("end", r), T.typeOf.number("t", n), T.typeOf.object("result", a), t.multiplyByScalar(r, n, B), a = t.multiplyByScalar(e, 1 - n, a), t.add(B, a, a);
	}
	static angleBetween(e, r) {
		T.typeOf.object("left", e), T.typeOf.object("right", r), t.normalize(e, D), t.normalize(r, F);
		const n = t.dot(D, F), a = t.magnitude(t.cross(D, F, D));
		return Math.atan2(a, n);
	}
	static mostOrthogonalAxis(e, r) {
		T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = t.normalize(e, $);
		return t.abs(n, n), n.x <= n.y ? n.x <= n.z ? t.clone(t.UNIT_X, r) : t.clone(t.UNIT_Z, r) : n.y <= n.z ? t.clone(t.UNIT_Y, r) : t.clone(t.UNIT_Z, r);
	}
	static projectVector(e, r, n) {
		T.defined("a", e), T.defined("b", r), T.defined("result", n);
		const a = t.dot(e, r) / t.dot(r, r);
		return t.multiplyByScalar(r, a, n);
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t.x === e.x && t.y === e.y && t.z === e.z;
	}
	static equalsArray(t, e, r) {
		return t.x === e[r] && t.y === e[r + 1] && t.z === e[r + 2];
	}
	static equalsEpsilon(t, e, r, n) {
		return t === e || M(t) && M(e) && R.equalsEpsilon(t.x, e.x, r, n) && R.equalsEpsilon(t.y, e.y, r, n) && R.equalsEpsilon(t.z, e.z, r, n);
	}
	static cross(t, e, r) {
		T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r);
		const n = t.x, a = t.y, i = t.z, o = e.x, s = e.y, c = e.z, u = a * c - i * s, l = i * o - n * c, h = n * s - a * o;
		return r.x = u, r.y = l, r.z = h, r;
	}
	static midpoint(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = .5 * (t.x + e.x), r.y = .5 * (t.y + e.y), r.z = .5 * (t.z + e.z), r;
	}
	static fromDegrees(e, r, n, a, i) {
		return T.typeOf.number("longitude", e), T.typeOf.number("latitude", r), e = R.toRadians(e), r = R.toRadians(r), t.fromRadians(e, r, n, a, i);
	}
	static fromRadians(e, r, n, a, i) {
		T.typeOf.number("longitude", e), T.typeOf.number("latitude", r), n = n ?? 0;
		const o = M(a) ? a.radiiSquared : t._ellipsoidRadiiSquared, s = Math.cos(r);
		V.x = s * Math.cos(e), V.y = s * Math.sin(e), V.z = Math.sin(r), V = t.normalize(V, V), t.multiplyComponents(o, V, G);
		const c = Math.sqrt(t.dot(V, G));
		return G = t.divideByScalar(G, c, G), V = t.multiplyByScalar(V, n, V), M(i) || (i = new t()), t.add(G, V, i);
	}
	static fromDegreesArray(e, r, n) {
		if (T.defined("coordinates", e), e.length < 2 || e.length % 2 != 0) throw new _("the number of coordinates must be a multiple of 2 and at least 2");
		const a = e.length;
		M(n) ? n.length = a / 2 : n = new Array(a / 2);
		for (let i = 0; i < a; i += 2) {
			const a = e[i], o = e[i + 1], s = i / 2;
			n[s] = t.fromDegrees(a, o, 0, r, n[s]);
		}
		return n;
	}
	static fromRadiansArray(e, r, n) {
		if (T.defined("coordinates", e), e.length < 2 || e.length % 2 != 0) throw new _("the number of coordinates must be a multiple of 2 and at least 2");
		const a = e.length;
		M(n) ? n.length = a / 2 : n = new Array(a / 2);
		for (let i = 0; i < a; i += 2) {
			const a = e[i], o = e[i + 1], s = i / 2;
			n[s] = t.fromRadians(a, o, 0, r, n[s]);
		}
		return n;
	}
	static fromDegreesArrayHeights(e, r, n) {
		if (T.defined("coordinates", e), e.length < 3 || e.length % 3 != 0) throw new _("the number of coordinates must be a multiple of 3 and at least 3");
		const a = e.length;
		M(n) ? n.length = a / 3 : n = new Array(a / 3);
		for (let i = 0; i < a; i += 3) {
			const a = e[i], o = e[i + 1], s = e[i + 2], c = i / 3;
			n[c] = t.fromDegrees(a, o, s, r, n[c]);
		}
		return n;
	}
	static fromRadiansArrayHeights(e, r, n) {
		if (T.defined("coordinates", e), e.length < 3 || e.length % 3 != 0) throw new _("the number of coordinates must be a multiple of 3 and at least 3");
		const a = e.length;
		M(n) ? n.length = a / 3 : n = new Array(a / 3);
		for (let i = 0; i < a; i += 3) {
			const a = e[i], o = e[i + 1], s = e[i + 2], c = i / 3;
			n[c] = t.fromRadians(a, o, s, r, n[c]);
		}
		return n;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, r, n) {
		return t.equalsEpsilon(this, e, r, n);
	}
	toString() {
		return `(${this.x}, ${this.y}, ${this.z})`;
	}
};
U.fromCartesian4 = U.clone, U.packedLength = 3, U.fromArray = U.unpack;
const k = new U(), B = new U(), D = new U(), F = new U(), $ = new U();
let V = new U(), G = new U();
U._ellipsoidRadiiSquared = new U(40680631590769, 40680631590769, 40408299984661.445), U.ZERO = Object.freeze(new U(0, 0, 0)), U.ONE = Object.freeze(new U(1, 1, 1)), U.UNIT_X = Object.freeze(new U(1, 0, 0)), U.UNIT_Y = Object.freeze(new U(0, 1, 0)), U.UNIT_Z = Object.freeze(new U(0, 0, 1));
var Z = class t {
	constructor(t, e, r, n) {
		this.x = t ?? 0, this.y = e ?? 0, this.z = r ?? 0, this.w = n ?? 0;
	}
	static fromElements(e, r, n, a, i) {
		return M(i) ? (i.x = e, i.y = r, i.z = n, i.w = a, i) : new t(e, r, n, a);
	}
	static fromColor(e, r) {
		return T.typeOf.object("color", e), M(r) ? (r.x = e.red, r.y = e.green, r.z = e.blue, r.w = e.alpha, r) : new t(e.red, e.green, e.blue, e.alpha);
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r.x = e.x, r.y = e.y, r.z = e.z, r.w = e.w, r) : new t(e.x, e.y, e.z, e.w);
	}
	static pack(t, e, r) {
		return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r++] = t.y, e[r++] = t.z, e[r] = t.w, e;
	}
	static unpack(e, r, n) {
		return T.defined("array", e), r = r ?? 0, M(n) || (n = new t()), n.x = e[r++], n.y = e[r++], n.z = e[r++], n.w = e[r], n;
	}
	static packArray(e, r) {
		T.defined("array", e);
		const n = e.length, a = 4 * n;
		if (M(r)) {
			if (!Array.isArray(r) && r.length !== a) throw new _("If result is a typed array, it must have exactly array.length * 4 elements");
			r.length !== a && (r.length = a);
		} else r = new Array(a);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 4 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (T.defined("array", e), T.typeOf.number.greaterThanOrEquals("array.length", e.length, 4), e.length % 4 != 0) throw new _("array length must be a multiple of 4.");
		const n = e.length;
		M(r) ? r.length = n / 4 : r = new Array(n / 4);
		for (let a = 0; a < n; a += 4) {
			const n = a / 4;
			r[n] = t.unpack(e, a, r[n]);
		}
		return r;
	}
	static maximumComponent(t) {
		return T.typeOf.object("cartesian", t), Math.max(t.x, t.y, t.z, t.w);
	}
	static minimumComponent(t) {
		return T.typeOf.object("cartesian", t), Math.min(t.x, t.y, t.z, t.w);
	}
	static minimumByComponent(t, e, r) {
		return T.typeOf.object("first", t), T.typeOf.object("second", e), T.typeOf.object("result", r), r.x = Math.min(t.x, e.x), r.y = Math.min(t.y, e.y), r.z = Math.min(t.z, e.z), r.w = Math.min(t.w, e.w), r;
	}
	static maximumByComponent(t, e, r) {
		return T.typeOf.object("first", t), T.typeOf.object("second", e), T.typeOf.object("result", r), r.x = Math.max(t.x, e.x), r.y = Math.max(t.y, e.y), r.z = Math.max(t.z, e.z), r.w = Math.max(t.w, e.w), r;
	}
	static clamp(t, e, r, n) {
		T.typeOf.object("value", t), T.typeOf.object("min", e), T.typeOf.object("max", r), T.typeOf.object("result", n);
		const a = R.clamp(t.x, e.x, r.x), i = R.clamp(t.y, e.y, r.y), o = R.clamp(t.z, e.z, r.z), s = R.clamp(t.w, e.w, r.w);
		return n.x = a, n.y = i, n.z = o, n.w = s, n;
	}
	static magnitudeSquared(t) {
		return T.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y + t.z * t.z + t.w * t.w;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, r) {
		return T.typeOf.object("left", e), T.typeOf.object("right", r), t.subtract(e, r, X), t.magnitude(X);
	}
	static distanceSquared(e, r) {
		return T.typeOf.object("left", e), T.typeOf.object("right", r), t.subtract(e, r, X), t.magnitudeSquared(X);
	}
	static normalize(e, r) {
		T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = t.magnitude(e);
		if (r.x = e.x / n, r.y = e.y / n, r.z = e.z / n, r.w = e.w / n, isNaN(r.x) || isNaN(r.y) || isNaN(r.z) || isNaN(r.w)) throw new _("normalized result is not a number");
		return r;
	}
	static dot(t, e) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z + t.w * e.w;
	}
	static multiplyComponents(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x * e.x, r.y = t.y * e.y, r.z = t.z * e.z, r.w = t.w * e.w, r;
	}
	static divideComponents(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x / e.x, r.y = t.y / e.y, r.z = t.z / e.z, r.w = t.w / e.w, r;
	}
	static add(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x + e.x, r.y = t.y + e.y, r.z = t.z + e.z, r.w = t.w + e.w, r;
	}
	static subtract(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x - e.x, r.y = t.y - e.y, r.z = t.z - e.z, r.w = t.w - e.w, r;
	}
	static multiplyByScalar(t, e, r) {
		return T.typeOf.object("cartesian", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r.x = t.x * e, r.y = t.y * e, r.z = t.z * e, r.w = t.w * e, r;
	}
	static divideByScalar(t, e, r) {
		return T.typeOf.object("cartesian", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r.x = t.x / e, r.y = t.y / e, r.z = t.z / e, r.w = t.w / e, r;
	}
	static negate(t, e) {
		return T.typeOf.object("cartesian", t), T.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = -t.w, e;
	}
	static abs(t, e) {
		return T.typeOf.object("cartesian", t), T.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e.z = Math.abs(t.z), e.w = Math.abs(t.w), e;
	}
	static lerp(e, r, n, a) {
		return T.typeOf.object("start", e), T.typeOf.object("end", r), T.typeOf.number("t", n), T.typeOf.object("result", a), t.multiplyByScalar(r, n, Y), a = t.multiplyByScalar(e, 1 - n, a), t.add(Y, a, a);
	}
	static mostOrthogonalAxis(e, r) {
		T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = t.normalize(e, H);
		return t.abs(n, n), n.x <= n.y ? n.x <= n.z ? n.x <= n.w ? t.clone(t.UNIT_X, r) : t.clone(t.UNIT_W, r) : n.z <= n.w ? t.clone(t.UNIT_Z, r) : t.clone(t.UNIT_W, r) : n.y <= n.z ? n.y <= n.w ? t.clone(t.UNIT_Y, r) : t.clone(t.UNIT_W, r) : n.z <= n.w ? t.clone(t.UNIT_Z, r) : t.clone(t.UNIT_W, r);
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t.x === e.x && t.y === e.y && t.z === e.z && t.w === e.w;
	}
	static equalsArray(t, e, r) {
		return t.x === e[r] && t.y === e[r + 1] && t.z === e[r + 2] && t.w === e[r + 3];
	}
	static equalsEpsilon(t, e, r, n) {
		return t === e || M(t) && M(e) && R.equalsEpsilon(t.x, e.x, r, n) && R.equalsEpsilon(t.y, e.y, r, n) && R.equalsEpsilon(t.z, e.z, r, n) && R.equalsEpsilon(t.w, e.w, r, n);
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, r, n) {
		return t.equalsEpsilon(this, e, r, n);
	}
	toString() {
		return `(${this.x}, ${this.y}, ${this.z}, ${this.w})`;
	}
	static packFloat(e, r) {
		return T.typeOf.number("value", e), M(r) || (r = new t()), K[0] = e, tt ? (r.x = Q[0], r.y = Q[1], r.z = Q[2], r.w = Q[3]) : (r.x = Q[3], r.y = Q[2], r.z = Q[1], r.w = Q[0]), r;
	}
	static unpackFloat(t) {
		return T.typeOf.object("packedFloat", t), tt ? (Q[0] = t.x, Q[1] = t.y, Q[2] = t.z, Q[3] = t.w) : (Q[0] = t.w, Q[1] = t.z, Q[2] = t.y, Q[3] = t.x), K[0];
	}
};
Z.packedLength = 4, Z.fromArray = Z.unpack;
const X = new Z(), Y = new Z(), H = new Z();
Z.ZERO = Object.freeze(new Z(0, 0, 0, 0)), Z.ONE = Object.freeze(new Z(1, 1, 1, 1)), Z.UNIT_X = Object.freeze(new Z(1, 0, 0, 0)), Z.UNIT_Y = Object.freeze(new Z(0, 1, 0, 0)), Z.UNIT_Z = Object.freeze(new Z(0, 0, 1, 0)), Z.UNIT_W = Object.freeze(new Z(0, 0, 0, 1));
const K = /* @__PURE__ */ new Float32Array(1), Q = new Uint8Array(K.buffer), J = new Uint32Array([287454020]), tt = 68 === new Uint8Array(J.buffer)[0];
var et = class t {
	constructor(t, e, r, n, a, i, o, s, c) {
		this[0] = t ?? 0, this[1] = n ?? 0, this[2] = o ?? 0, this[3] = e ?? 0, this[4] = a ?? 0, this[5] = s ?? 0, this[6] = r ?? 0, this[7] = i ?? 0, this[8] = c ?? 0;
	}
	static pack(t, e, r) {
		return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t[0], e[r++] = t[1], e[r++] = t[2], e[r++] = t[3], e[r++] = t[4], e[r++] = t[5], e[r++] = t[6], e[r++] = t[7], e[r] = t[8], e;
	}
	static unpack(e, r, n) {
		return T.defined("array", e), r = r ?? 0, M(n) || (n = new t()), n[0] = e[r++], n[1] = e[r++], n[2] = e[r++], n[3] = e[r++], n[4] = e[r++], n[5] = e[r++], n[6] = e[r++], n[7] = e[r++], n[8] = e[r], n;
	}
	static packArray(e, r) {
		T.defined("array", e);
		const n = e.length, a = 9 * n;
		if (M(r)) {
			if (!Array.isArray(r) && r.length !== a) throw new _("If result is a typed array, it must have exactly array.length * 9 elements");
			r.length !== a && (r.length = a);
		} else r = new Array(a);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 9 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (T.defined("array", e), T.typeOf.number.greaterThanOrEquals("array.length", e.length, 9), e.length % 9 != 0) throw new _("array length must be a multiple of 9.");
		const n = e.length;
		M(r) ? r.length = n / 9 : r = new Array(n / 9);
		for (let a = 0; a < n; a += 9) {
			const n = a / 9;
			r[n] = t.unpack(e, a, r[n]);
		}
		return r;
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = e[3], r[4] = e[4], r[5] = e[5], r[6] = e[6], r[7] = e[7], r[8] = e[8], r) : new t(e[0], e[3], e[6], e[1], e[4], e[7], e[2], e[5], e[8]);
	}
	static fromColumnMajorArray(e, r) {
		return T.defined("values", e), t.clone(e, r);
	}
	static fromRowMajorArray(e, r) {
		return T.defined("values", e), M(r) ? (r[0] = e[0], r[1] = e[3], r[2] = e[6], r[3] = e[1], r[4] = e[4], r[5] = e[7], r[6] = e[2], r[7] = e[5], r[8] = e[8], r) : new t(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8]);
	}
	static fromQuaternion(e, r) {
		T.typeOf.object("quaternion", e);
		const n = e.x * e.x, a = e.x * e.y, i = e.x * e.z, o = e.x * e.w, s = e.y * e.y, c = e.y * e.z, u = e.y * e.w, l = e.z * e.z, h = e.z * e.w, f = e.w * e.w, y = n - s - l + f, p = 2 * (a - h), m = 2 * (i + u), d = 2 * (a + h), w = -n + s - l + f, O = 2 * (c - o), b = 2 * (i - u), g = 2 * (c + o), x = -n - s + l + f;
		return M(r) ? (r[0] = y, r[1] = d, r[2] = b, r[3] = p, r[4] = w, r[5] = g, r[6] = m, r[7] = O, r[8] = x, r) : new t(y, p, m, d, w, O, b, g, x);
	}
	static fromHeadingPitchRoll(e, r) {
		T.typeOf.object("headingPitchRoll", e);
		const n = Math.cos(-e.pitch), a = Math.cos(-e.heading), i = Math.cos(e.roll), o = Math.sin(-e.pitch), s = Math.sin(-e.heading), c = Math.sin(e.roll), u = n * a, l = -i * s + c * o * a, h = c * s + i * o * a, f = n * s, y = i * a + c * o * s, p = -c * a + i * o * s, m = -o, d = c * n, w = i * n;
		return M(r) ? (r[0] = u, r[1] = f, r[2] = m, r[3] = l, r[4] = y, r[5] = d, r[6] = h, r[7] = p, r[8] = w, r) : new t(u, l, h, f, y, p, m, d, w);
	}
	static fromScale(e, r) {
		return T.typeOf.object("scale", e), M(r) ? (r[0] = e.x, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = e.y, r[5] = 0, r[6] = 0, r[7] = 0, r[8] = e.z, r) : new t(e.x, 0, 0, 0, e.y, 0, 0, 0, e.z);
	}
	static fromUniformScale(e, r) {
		return T.typeOf.number("scale", e), M(r) ? (r[0] = e, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = e, r[5] = 0, r[6] = 0, r[7] = 0, r[8] = e, r) : new t(e, 0, 0, 0, e, 0, 0, 0, e);
	}
	static fromCrossProduct(e, r) {
		return T.typeOf.object("vector", e), M(r) ? (r[0] = 0, r[1] = e.z, r[2] = -e.y, r[3] = -e.z, r[4] = 0, r[5] = e.x, r[6] = e.y, r[7] = -e.x, r[8] = 0, r) : new t(0, -e.z, e.y, e.z, 0, -e.x, -e.y, e.x, 0);
	}
	static fromRotationX(e, r) {
		T.typeOf.number("angle", e);
		const n = Math.cos(e), a = Math.sin(e);
		return M(r) ? (r[0] = 1, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = n, r[5] = a, r[6] = 0, r[7] = -a, r[8] = n, r) : new t(1, 0, 0, 0, n, -a, 0, a, n);
	}
	static fromRotationY(e, r) {
		T.typeOf.number("angle", e);
		const n = Math.cos(e), a = Math.sin(e);
		return M(r) ? (r[0] = n, r[1] = 0, r[2] = -a, r[3] = 0, r[4] = 1, r[5] = 0, r[6] = a, r[7] = 0, r[8] = n, r) : new t(n, 0, a, 0, 1, 0, -a, 0, n);
	}
	static fromRotationZ(e, r) {
		T.typeOf.number("angle", e);
		const n = Math.cos(e), a = Math.sin(e);
		return M(r) ? (r[0] = n, r[1] = a, r[2] = 0, r[3] = -a, r[4] = n, r[5] = 0, r[6] = 0, r[7] = 0, r[8] = 1, r) : new t(n, -a, 0, a, n, 0, 0, 0, 1);
	}
	static toArray(t, e) {
		return T.typeOf.object("matrix", t), M(e) ? (e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e[8] = t[8], e) : [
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
		return T.typeOf.number.greaterThanOrEquals("row", e, 0), T.typeOf.number.lessThanOrEquals("row", e, 2), T.typeOf.number.greaterThanOrEquals("column", t, 0), T.typeOf.number.lessThanOrEquals("column", t, 2), 3 * t + e;
	}
	static getColumn(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.number.greaterThanOrEquals("index", e, 0), T.typeOf.number.lessThanOrEquals("index", e, 2), T.typeOf.object("result", r);
		const n = 3 * e, a = t[n], i = t[n + 1], o = t[n + 2];
		return r.x = a, r.y = i, r.z = o, r;
	}
	static setColumn(e, r, n, a) {
		T.typeOf.object("matrix", e), T.typeOf.number.greaterThanOrEquals("index", r, 0), T.typeOf.number.lessThanOrEquals("index", r, 2), T.typeOf.object("cartesian", n), T.typeOf.object("result", a);
		const i = 3 * r;
		return (a = t.clone(e, a))[i] = n.x, a[i + 1] = n.y, a[i + 2] = n.z, a;
	}
	static getRow(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.number.greaterThanOrEquals("index", e, 0), T.typeOf.number.lessThanOrEquals("index", e, 2), T.typeOf.object("result", r);
		const n = t[e], a = t[e + 3], i = t[e + 6];
		return r.x = n, r.y = a, r.z = i, r;
	}
	static setRow(e, r, n, a) {
		return T.typeOf.object("matrix", e), T.typeOf.number.greaterThanOrEquals("index", r, 0), T.typeOf.number.lessThanOrEquals("index", r, 2), T.typeOf.object("cartesian", n), T.typeOf.object("result", a), (a = t.clone(e, a))[r] = n.x, a[r + 3] = n.y, a[r + 6] = n.z, a;
	}
	static setScale(e, r, n) {
		T.typeOf.object("matrix", e), T.typeOf.object("scale", r), T.typeOf.object("result", n);
		const a = t.getScale(e, rt), i = r.x / a.x, o = r.y / a.y, s = r.z / a.z;
		return n[0] = e[0] * i, n[1] = e[1] * i, n[2] = e[2] * i, n[3] = e[3] * o, n[4] = e[4] * o, n[5] = e[5] * o, n[6] = e[6] * s, n[7] = e[7] * s, n[8] = e[8] * s, n;
	}
	static setUniformScale(e, r, n) {
		T.typeOf.object("matrix", e), T.typeOf.number("scale", r), T.typeOf.object("result", n);
		const a = t.getScale(e, nt), i = r / a.x, o = r / a.y, s = r / a.z;
		return n[0] = e[0] * i, n[1] = e[1] * i, n[2] = e[2] * i, n[3] = e[3] * o, n[4] = e[4] * o, n[5] = e[5] * o, n[6] = e[6] * s, n[7] = e[7] * s, n[8] = e[8] * s, n;
	}
	static getScale(t, e) {
		return T.typeOf.object("matrix", t), T.typeOf.object("result", e), e.x = U.magnitude(U.fromElements(t[0], t[1], t[2], at)), e.y = U.magnitude(U.fromElements(t[3], t[4], t[5], at)), e.z = U.magnitude(U.fromElements(t[6], t[7], t[8], at)), e;
	}
	static getMaximumScale(e) {
		return t.getScale(e, it), U.maximumComponent(it);
	}
	static setRotation(e, r, n) {
		T.typeOf.object("matrix", e), T.typeOf.object("result", n);
		const a = t.getScale(e, ot);
		return n[0] = r[0] * a.x, n[1] = r[1] * a.x, n[2] = r[2] * a.x, n[3] = r[3] * a.y, n[4] = r[4] * a.y, n[5] = r[5] * a.y, n[6] = r[6] * a.z, n[7] = r[7] * a.z, n[8] = r[8] * a.z, n;
	}
	static getRotation(e, r) {
		T.typeOf.object("matrix", e), T.typeOf.object("result", r);
		const n = t.getScale(e, st);
		return r[0] = e[0] / n.x, r[1] = e[1] / n.x, r[2] = e[2] / n.x, r[3] = e[3] / n.y, r[4] = e[4] / n.y, r[5] = e[5] / n.y, r[6] = e[6] / n.z, r[7] = e[7] / n.z, r[8] = e[8] / n.z, r;
	}
	static multiply(t, e, r) {
		T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r);
		const n = t[0] * e[0] + t[3] * e[1] + t[6] * e[2], a = t[1] * e[0] + t[4] * e[1] + t[7] * e[2], i = t[2] * e[0] + t[5] * e[1] + t[8] * e[2], o = t[0] * e[3] + t[3] * e[4] + t[6] * e[5], s = t[1] * e[3] + t[4] * e[4] + t[7] * e[5], c = t[2] * e[3] + t[5] * e[4] + t[8] * e[5], u = t[0] * e[6] + t[3] * e[7] + t[6] * e[8], l = t[1] * e[6] + t[4] * e[7] + t[7] * e[8], h = t[2] * e[6] + t[5] * e[7] + t[8] * e[8];
		return r[0] = n, r[1] = a, r[2] = i, r[3] = o, r[4] = s, r[5] = c, r[6] = u, r[7] = l, r[8] = h, r;
	}
	static add(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r[0] = t[0] + e[0], r[1] = t[1] + e[1], r[2] = t[2] + e[2], r[3] = t[3] + e[3], r[4] = t[4] + e[4], r[5] = t[5] + e[5], r[6] = t[6] + e[6], r[7] = t[7] + e[7], r[8] = t[8] + e[8], r;
	}
	static subtract(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r[0] = t[0] - e[0], r[1] = t[1] - e[1], r[2] = t[2] - e[2], r[3] = t[3] - e[3], r[4] = t[4] - e[4], r[5] = t[5] - e[5], r[6] = t[6] - e[6], r[7] = t[7] - e[7], r[8] = t[8] - e[8], r;
	}
	static multiplyByVector(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = e.x, a = e.y, i = e.z, o = t[0] * n + t[3] * a + t[6] * i, s = t[1] * n + t[4] * a + t[7] * i, c = t[2] * n + t[5] * a + t[8] * i;
		return r.x = o, r.y = s, r.z = c, r;
	}
	static multiplyByScalar(t, e, r) {
		return T.typeOf.object("matrix", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r[0] = t[0] * e, r[1] = t[1] * e, r[2] = t[2] * e, r[3] = t[3] * e, r[4] = t[4] * e, r[5] = t[5] * e, r[6] = t[6] * e, r[7] = t[7] * e, r[8] = t[8] * e, r;
	}
	static multiplyByScale(t, e, r) {
		return T.typeOf.object("matrix", t), T.typeOf.object("scale", e), T.typeOf.object("result", r), r[0] = t[0] * e.x, r[1] = t[1] * e.x, r[2] = t[2] * e.x, r[3] = t[3] * e.y, r[4] = t[4] * e.y, r[5] = t[5] * e.y, r[6] = t[6] * e.z, r[7] = t[7] * e.z, r[8] = t[8] * e.z, r;
	}
	static multiplyByUniformScale(t, e, r) {
		return T.typeOf.object("matrix", t), T.typeOf.number("scale", e), T.typeOf.object("result", r), r[0] = t[0] * e, r[1] = t[1] * e, r[2] = t[2] * e, r[3] = t[3] * e, r[4] = t[4] * e, r[5] = t[5] * e, r[6] = t[6] * e, r[7] = t[7] * e, r[8] = t[8] * e, r;
	}
	static negate(t, e) {
		return T.typeOf.object("matrix", t), T.typeOf.object("result", e), e[0] = -t[0], e[1] = -t[1], e[2] = -t[2], e[3] = -t[3], e[4] = -t[4], e[5] = -t[5], e[6] = -t[6], e[7] = -t[7], e[8] = -t[8], e;
	}
	static transpose(t, e) {
		T.typeOf.object("matrix", t), T.typeOf.object("result", e);
		const r = t[0], n = t[3], a = t[6], i = t[1], o = t[4], s = t[7], c = t[2], u = t[5], l = t[8];
		return e[0] = r, e[1] = n, e[2] = a, e[3] = i, e[4] = o, e[5] = s, e[6] = c, e[7] = u, e[8] = l, e;
	}
	static computeEigenDecomposition(e, r) {
		T.typeOf.object("matrix", e);
		const n = R.EPSILON20;
		let a = 0, i = 0;
		M(r) || (r = {});
		const o = r.unitary = t.clone(t.IDENTITY, r.unitary), s = r.diagonal = t.clone(e, r.diagonal), c = n * function(t) {
			let e = 0;
			for (let r = 0; r < 9; ++r) {
				const n = t[r];
				e += n * n;
			}
			return Math.sqrt(e);
		}(s);
		for (; i < 10 && yt(s) > c;) pt(s, ct), t.transpose(ct, ut), t.multiply(s, ct, s), t.multiply(ut, s, s), t.multiply(o, ct, o), ++a > 2 && (++i, a = 0);
		return r;
	}
	static abs(t, e) {
		return T.typeOf.object("matrix", t), T.typeOf.object("result", e), e[0] = Math.abs(t[0]), e[1] = Math.abs(t[1]), e[2] = Math.abs(t[2]), e[3] = Math.abs(t[3]), e[4] = Math.abs(t[4]), e[5] = Math.abs(t[5]), e[6] = Math.abs(t[6]), e[7] = Math.abs(t[7]), e[8] = Math.abs(t[8]), e;
	}
	static determinant(t) {
		T.typeOf.object("matrix", t);
		const e = t[0], r = t[3], n = t[6], a = t[1], i = t[4], o = t[7], s = t[2], c = t[5], u = t[8];
		return e * (i * u - c * o) + a * (c * n - r * u) + s * (r * o - i * n);
	}
	static inverse(e, r) {
		T.typeOf.object("matrix", e), T.typeOf.object("result", r);
		const n = e[0], a = e[1], i = e[2], o = e[3], s = e[4], c = e[5], u = e[6], l = e[7], h = e[8], f = t.determinant(e);
		if (Math.abs(f) <= R.EPSILON15) throw new _("matrix is not invertible");
		r[0] = s * h - l * c, r[1] = l * i - a * h, r[2] = a * c - s * i, r[3] = u * c - o * h, r[4] = n * h - u * i, r[5] = o * i - n * c, r[6] = o * l - u * s, r[7] = u * a - n * l, r[8] = n * s - o * a;
		const y = 1 / f;
		return t.multiplyByScalar(r, y, r);
	}
	static inverseTranspose(e, r) {
		return T.typeOf.object("matrix", e), T.typeOf.object("result", r), t.inverse(t.transpose(e, lt), r);
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[7] === e[7] && t[8] === e[8];
	}
	static equalsEpsilon(t, e, r) {
		return r = r ?? 0, t === e || M(t) && M(e) && Math.abs(t[0] - e[0]) <= r && Math.abs(t[1] - e[1]) <= r && Math.abs(t[2] - e[2]) <= r && Math.abs(t[3] - e[3]) <= r && Math.abs(t[4] - e[4]) <= r && Math.abs(t[5] - e[5]) <= r && Math.abs(t[6] - e[6]) <= r && Math.abs(t[7] - e[7]) <= r && Math.abs(t[8] - e[8]) <= r;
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
	static equalsArray(t, e, r) {
		return t[0] === e[r] && t[1] === e[r + 1] && t[2] === e[r + 2] && t[3] === e[r + 3] && t[4] === e[r + 4] && t[5] === e[r + 5] && t[6] === e[r + 6] && t[7] === e[r + 7] && t[8] === e[r + 8];
	}
	equalsEpsilon(e, r) {
		return t.equalsEpsilon(this, e, r);
	}
	toString() {
		return `(${this[0]}, ${this[3]}, ${this[6]})\n(${this[1]}, ${this[4]}, ${this[7]})\n(${this[2]}, ${this[5]}, ${this[8]})`;
	}
};
et.packedLength = 9, et.fromArray = et.unpack, et.IDENTITY = Object.freeze(new et(1, 0, 0, 0, 1, 0, 0, 0, 1)), et.ZERO = Object.freeze(new et(0, 0, 0, 0, 0, 0, 0, 0, 0)), et.COLUMN0ROW0 = 0, et.COLUMN0ROW1 = 1, et.COLUMN0ROW2 = 2, et.COLUMN1ROW0 = 3, et.COLUMN1ROW1 = 4, et.COLUMN1ROW2 = 5, et.COLUMN2ROW0 = 6, et.COLUMN2ROW1 = 7, et.COLUMN2ROW2 = 8;
const rt = new U(), nt = new U(), at = new U(), it = new U(), ot = new U(), st = new U(), ct = new et(), ut = new et(), lt = new et(), ht = [
	1,
	0,
	0
], ft = [
	2,
	2,
	1
];
function yt(t) {
	let e = 0;
	for (let r = 0; r < 3; ++r) {
		const n = t[et.getElementIndex(ft[r], ht[r])];
		e += 2 * n * n;
	}
	return Math.sqrt(e);
}
function pt(t, e) {
	const r = R.EPSILON15;
	let n = 0, a = 1;
	for (let u = 0; u < 3; ++u) {
		const e = Math.abs(t[et.getElementIndex(ft[u], ht[u])]);
		e > n && (a = u, n = e);
	}
	let i = 1, o = 0;
	const s = ht[a], c = ft[a];
	if (Math.abs(t[et.getElementIndex(c, s)]) > r) {
		const e = (t[et.getElementIndex(c, c)] - t[et.getElementIndex(s, s)]) / 2 / t[et.getElementIndex(c, s)];
		let r;
		r = e < 0 ? -1 / (-e + Math.sqrt(1 + e * e)) : 1 / (e + Math.sqrt(1 + e * e)), i = 1 / Math.sqrt(1 + r * r), o = r * i;
	}
	return (e = et.clone(et.IDENTITY, e))[et.getElementIndex(s, s)] = e[et.getElementIndex(c, c)] = i, e[et.getElementIndex(c, s)] = o, e[et.getElementIndex(s, c)] = -o, e;
}
const mt = {};
function dt(t) {
	let e;
	this.name = "RuntimeError", this.message = t;
	try {
		throw new Error();
	} catch (t) {
		e = t.stack;
	}
	this.stack = e;
}
mt.EMPTY_OBJECT = Object.freeze({}), mt.EMPTY_ARRAY = Object.freeze([]), M(Object.create) && (dt.prototype = Object.create(Error.prototype), dt.prototype.constructor = dt), dt.prototype.toString = function() {
	let t = `${this.name}: ${this.message}`;
	return M(this.stack) && (t += `\n${this.stack.toString()}`), t;
};
const wt = {};
function Ot(t, e) {
	if (!M(t)) throw new _("identifier is required.");
	M(wt[t]) || (wt[t] = !0, console.warn(e ?? t));
}
Ot.geometryOutlines = "Entity geometry outlines are unsupported on terrain. Outlines will be disabled. To enable outlines, disable geometry terrain clamping by explicitly setting height to 0.", Ot.geometryZIndex = "Entity geometry with zIndex are unsupported when height or extrudedHeight are defined.  zIndex will be ignored", Ot.geometryHeightReference = "Entity corridor, ellipse, polygon or rectangle with heightReference must also have a defined height.  heightReference will be ignored", Ot.geometryExtrudedHeightReference = "Entity corridor, ellipse, polygon or rectangle with extrudedHeightReference must also have a defined extrudedHeight.  extrudedHeightReference will be ignored";
var bt = class t {
	constructor(t, e, r, n, a, i, o, s, c, u, l, h, f, y, p, m) {
		this[0] = t ?? 0, this[1] = a ?? 0, this[2] = c ?? 0, this[3] = f ?? 0, this[4] = e ?? 0, this[5] = i ?? 0, this[6] = u ?? 0, this[7] = y ?? 0, this[8] = r ?? 0, this[9] = o ?? 0, this[10] = l ?? 0, this[11] = p ?? 0, this[12] = n ?? 0, this[13] = s ?? 0, this[14] = h ?? 0, this[15] = m ?? 0;
	}
	static pack(t, e, r) {
		return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t[0], e[r++] = t[1], e[r++] = t[2], e[r++] = t[3], e[r++] = t[4], e[r++] = t[5], e[r++] = t[6], e[r++] = t[7], e[r++] = t[8], e[r++] = t[9], e[r++] = t[10], e[r++] = t[11], e[r++] = t[12], e[r++] = t[13], e[r++] = t[14], e[r] = t[15], e;
	}
	static unpack(e, r, n) {
		return T.defined("array", e), r = r ?? 0, M(n) || (n = new t()), n[0] = e[r++], n[1] = e[r++], n[2] = e[r++], n[3] = e[r++], n[4] = e[r++], n[5] = e[r++], n[6] = e[r++], n[7] = e[r++], n[8] = e[r++], n[9] = e[r++], n[10] = e[r++], n[11] = e[r++], n[12] = e[r++], n[13] = e[r++], n[14] = e[r++], n[15] = e[r], n;
	}
	static packArray(e, r) {
		T.defined("array", e);
		const n = e.length, a = 16 * n;
		if (M(r)) {
			if (!Array.isArray(r) && r.length !== a) throw new _("If result is a typed array, it must have exactly array.length * 16 elements");
			r.length !== a && (r.length = a);
		} else r = new Array(a);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 16 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (T.defined("array", e), T.typeOf.number.greaterThanOrEquals("array.length", e.length, 16), e.length % 16 != 0) throw new _("array length must be a multiple of 16.");
		const n = e.length;
		M(r) ? r.length = n / 16 : r = new Array(n / 16);
		for (let a = 0; a < n; a += 16) {
			const n = a / 16;
			r[n] = t.unpack(e, a, r[n]);
		}
		return r;
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = e[3], r[4] = e[4], r[5] = e[5], r[6] = e[6], r[7] = e[7], r[8] = e[8], r[9] = e[9], r[10] = e[10], r[11] = e[11], r[12] = e[12], r[13] = e[13], r[14] = e[14], r[15] = e[15], r) : new t(e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14], e[3], e[7], e[11], e[15]);
	}
	static fromColumnMajorArray(e, r) {
		return T.defined("values", e), t.clone(e, r);
	}
	static fromRowMajorArray(e, r) {
		return T.defined("values", e), M(r) ? (r[0] = e[0], r[1] = e[4], r[2] = e[8], r[3] = e[12], r[4] = e[1], r[5] = e[5], r[6] = e[9], r[7] = e[13], r[8] = e[2], r[9] = e[6], r[10] = e[10], r[11] = e[14], r[12] = e[3], r[13] = e[7], r[14] = e[11], r[15] = e[15], r) : new t(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14], e[15]);
	}
	static fromRotationTranslation(e, r, n) {
		return T.typeOf.object("rotation", e), r = r ?? U.ZERO, M(n) ? (n[0] = e[0], n[1] = e[1], n[2] = e[2], n[3] = 0, n[4] = e[3], n[5] = e[4], n[6] = e[5], n[7] = 0, n[8] = e[6], n[9] = e[7], n[10] = e[8], n[11] = 0, n[12] = r.x, n[13] = r.y, n[14] = r.z, n[15] = 1, n) : new t(e[0], e[3], e[6], r.x, e[1], e[4], e[7], r.y, e[2], e[5], e[8], r.z, 0, 0, 0, 1);
	}
	static fromTranslationQuaternionRotationScale(e, r, n, a) {
		T.typeOf.object("translation", e), T.typeOf.object("rotation", r), T.typeOf.object("scale", n), M(a) || (a = new t());
		const i = n.x, o = n.y, s = n.z, c = r.x * r.x, u = r.x * r.y, l = r.x * r.z, h = r.x * r.w, f = r.y * r.y, y = r.y * r.z, p = r.y * r.w, m = r.z * r.z, d = r.z * r.w, w = r.w * r.w, O = c - f - m + w, b = 2 * (u - d), g = 2 * (l + p), x = 2 * (u + d), j = -c + f - m + w, E = 2 * (y - h), z = 2 * (l - p), _ = 2 * (y + h), S = -c - f + m + w;
		return a[0] = O * i, a[1] = x * i, a[2] = z * i, a[3] = 0, a[4] = b * o, a[5] = j * o, a[6] = _ * o, a[7] = 0, a[8] = g * s, a[9] = E * s, a[10] = S * s, a[11] = 0, a[12] = e.x, a[13] = e.y, a[14] = e.z, a[15] = 1, a;
	}
	static fromTranslationRotationScale(e, r) {
		return T.typeOf.object("translationRotationScale", e), t.fromTranslationQuaternionRotationScale(e.translation, e.rotation, e.scale, r);
	}
	static fromTranslation(e, r) {
		return T.typeOf.object("translation", e), t.fromRotationTranslation(et.IDENTITY, e, r);
	}
	static fromScale(e, r) {
		return T.typeOf.object("scale", e), M(r) ? (r[0] = e.x, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = 0, r[5] = e.y, r[6] = 0, r[7] = 0, r[8] = 0, r[9] = 0, r[10] = e.z, r[11] = 0, r[12] = 0, r[13] = 0, r[14] = 0, r[15] = 1, r) : new t(e.x, 0, 0, 0, 0, e.y, 0, 0, 0, 0, e.z, 0, 0, 0, 0, 1);
	}
	static fromUniformScale(e, r) {
		return T.typeOf.number("scale", e), M(r) ? (r[0] = e, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = 0, r[5] = e, r[6] = 0, r[7] = 0, r[8] = 0, r[9] = 0, r[10] = e, r[11] = 0, r[12] = 0, r[13] = 0, r[14] = 0, r[15] = 1, r) : new t(e, 0, 0, 0, 0, e, 0, 0, 0, 0, e, 0, 0, 0, 0, 1);
	}
	static fromRotation(e, r) {
		return T.typeOf.object("rotation", e), M(r) || (r = new t()), r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = 0, r[4] = e[3], r[5] = e[4], r[6] = e[5], r[7] = 0, r[8] = e[6], r[9] = e[7], r[10] = e[8], r[11] = 0, r[12] = 0, r[13] = 0, r[14] = 0, r[15] = 1, r;
	}
	static fromCamera(e, r) {
		(function(t, e) {
			if (!M(t) || !M(e)) throw new _("identifier and message are required.");
			Ot(t, e);
		})("Matrix4.fromCamera", "This method has been deprecated and will be removed in Cesium 1.151. Use Camera.prototype.viewMatrix instead."), T.typeOf.object("camera", e);
		const n = e.position, a = e.direction, i = e.up;
		T.typeOf.object("camera.position", n), T.typeOf.object("camera.direction", a), T.typeOf.object("camera.up", i), U.normalize(a, gt), U.normalize(U.cross(gt, i, xt), xt), U.normalize(U.cross(xt, gt, jt), jt);
		const o = xt.x, s = xt.y, c = xt.z, u = gt.x, l = gt.y, h = gt.z, f = jt.x, y = jt.y, p = jt.z, m = n.x, d = n.y, w = n.z, O = o * -m + s * -d + c * -w, b = f * -m + y * -d + p * -w, g = u * m + l * d + h * w;
		return M(r) ? (r[0] = o, r[1] = f, r[2] = -u, r[3] = 0, r[4] = s, r[5] = y, r[6] = -l, r[7] = 0, r[8] = c, r[9] = p, r[10] = -h, r[11] = 0, r[12] = O, r[13] = b, r[14] = g, r[15] = 1, r) : new t(o, s, c, O, f, y, p, b, -u, -l, -h, g, 0, 0, 0, 1);
	}
	static computePerspectiveFieldOfView(t, e, r, n, a) {
		T.typeOf.number.greaterThan("fovY", t, 0), T.typeOf.number.lessThan("fovY", t, Math.PI), T.typeOf.number.greaterThan("near", r, 0), T.typeOf.number.greaterThan("far", n, 0), T.typeOf.object("result", a);
		const i = 1 / Math.tan(.5 * t), o = i / e, s = (n + r) / (r - n), c = 2 * n * r / (r - n);
		return a[0] = o, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = i, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = s, a[11] = -1, a[12] = 0, a[13] = 0, a[14] = c, a[15] = 0, a;
	}
	static computeOrthographicOffCenter(t, e, r, n, a, i, o) {
		T.typeOf.number("left", t), T.typeOf.number("right", e), T.typeOf.number("bottom", r), T.typeOf.number("top", n), T.typeOf.number("near", a), T.typeOf.number("far", i), T.typeOf.object("result", o);
		let s = 1 / (e - t), c = 1 / (n - r), u = 1 / (i - a);
		const l = -(e + t) * s, h = -(n + r) * c, f = -(i + a) * u;
		return s *= 2, c *= 2, u *= -2, o[0] = s, o[1] = 0, o[2] = 0, o[3] = 0, o[4] = 0, o[5] = c, o[6] = 0, o[7] = 0, o[8] = 0, o[9] = 0, o[10] = u, o[11] = 0, o[12] = l, o[13] = h, o[14] = f, o[15] = 1, o;
	}
	static computePerspectiveOffCenter(t, e, r, n, a, i, o) {
		T.typeOf.number("left", t), T.typeOf.number("right", e), T.typeOf.number("bottom", r), T.typeOf.number("top", n), T.typeOf.number("near", a), T.typeOf.number("far", i), T.typeOf.object("result", o);
		const s = 2 * a / (e - t), c = 2 * a / (n - r), u = (e + t) / (e - t), l = (n + r) / (n - r), h = -(i + a) / (i - a), f = -2 * i * a / (i - a);
		return o[0] = s, o[1] = 0, o[2] = 0, o[3] = 0, o[4] = 0, o[5] = c, o[6] = 0, o[7] = 0, o[8] = u, o[9] = l, o[10] = h, o[11] = -1, o[12] = 0, o[13] = 0, o[14] = f, o[15] = 0, o;
	}
	static computeInfinitePerspectiveOffCenter(t, e, r, n, a, i) {
		T.typeOf.number("left", t), T.typeOf.number("right", e), T.typeOf.number("bottom", r), T.typeOf.number("top", n), T.typeOf.number("near", a), T.typeOf.object("result", i);
		const o = 2 * a / (e - t), s = 2 * a / (n - r), c = (e + t) / (e - t), u = (n + r) / (n - r), l = -2 * a;
		return i[0] = o, i[1] = 0, i[2] = 0, i[3] = 0, i[4] = 0, i[5] = s, i[6] = 0, i[7] = 0, i[8] = c, i[9] = u, i[10] = -1, i[11] = -1, i[12] = 0, i[13] = 0, i[14] = l, i[15] = 0, i;
	}
	static computeViewportTransformation(e, r, n, a) {
		M(a) || (a = new t());
		const i = (e = e ?? mt.EMPTY_OBJECT).x ?? 0, o = e.y ?? 0;
		r = r ?? 0;
		const s = .5 * (e.width ?? 0), c = .5 * (e.height ?? 0), u = .5 * ((n = n ?? 1) - r), l = s, h = c, f = u, y = i + s, p = o + c, m = r + u;
		return a[0] = l, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = h, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = f, a[11] = 0, a[12] = y, a[13] = p, a[14] = m, a[15] = 1, a;
	}
	static computeView(t, e, r, n, a) {
		return T.typeOf.object("position", t), T.typeOf.object("direction", e), T.typeOf.object("up", r), T.typeOf.object("right", n), T.typeOf.object("result", a), a[0] = n.x, a[1] = r.x, a[2] = -e.x, a[3] = 0, a[4] = n.y, a[5] = r.y, a[6] = -e.y, a[7] = 0, a[8] = n.z, a[9] = r.z, a[10] = -e.z, a[11] = 0, a[12] = -U.dot(n, t), a[13] = -U.dot(r, t), a[14] = U.dot(e, t), a[15] = 1, a;
	}
	static toArray(t, e) {
		return T.typeOf.object("matrix", t), M(e) ? (e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e[8] = t[8], e[9] = t[9], e[10] = t[10], e[11] = t[11], e[12] = t[12], e[13] = t[13], e[14] = t[14], e[15] = t[15], e) : [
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
		return T.typeOf.number.greaterThanOrEquals("row", e, 0), T.typeOf.number.lessThanOrEquals("row", e, 3), T.typeOf.number.greaterThanOrEquals("column", t, 0), T.typeOf.number.lessThanOrEquals("column", t, 3), 4 * t + e;
	}
	static getColumn(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.number.greaterThanOrEquals("index", e, 0), T.typeOf.number.lessThanOrEquals("index", e, 3), T.typeOf.object("result", r);
		const n = 4 * e, a = t[n], i = t[n + 1], o = t[n + 2], s = t[n + 3];
		return r.x = a, r.y = i, r.z = o, r.w = s, r;
	}
	static setColumn(e, r, n, a) {
		T.typeOf.object("matrix", e), T.typeOf.number.greaterThanOrEquals("index", r, 0), T.typeOf.number.lessThanOrEquals("index", r, 3), T.typeOf.object("cartesian", n), T.typeOf.object("result", a);
		const i = 4 * r;
		return (a = t.clone(e, a))[i] = n.x, a[i + 1] = n.y, a[i + 2] = n.z, a[i + 3] = n.w, a;
	}
	static getRow(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.number.greaterThanOrEquals("index", e, 0), T.typeOf.number.lessThanOrEquals("index", e, 3), T.typeOf.object("result", r);
		const n = t[e], a = t[e + 4], i = t[e + 8], o = t[e + 12];
		return r.x = n, r.y = a, r.z = i, r.w = o, r;
	}
	static setRow(e, r, n, a) {
		return T.typeOf.object("matrix", e), T.typeOf.number.greaterThanOrEquals("index", r, 0), T.typeOf.number.lessThanOrEquals("index", r, 3), T.typeOf.object("cartesian", n), T.typeOf.object("result", a), (a = t.clone(e, a))[r] = n.x, a[r + 4] = n.y, a[r + 8] = n.z, a[r + 12] = n.w, a;
	}
	static setTranslation(t, e, r) {
		return T.typeOf.object("matrix", t), T.typeOf.object("translation", e), T.typeOf.object("result", r), r[0] = t[0], r[1] = t[1], r[2] = t[2], r[3] = t[3], r[4] = t[4], r[5] = t[5], r[6] = t[6], r[7] = t[7], r[8] = t[8], r[9] = t[9], r[10] = t[10], r[11] = t[11], r[12] = e.x, r[13] = e.y, r[14] = e.z, r[15] = t[15], r;
	}
	static setScale(e, r, n) {
		T.typeOf.object("matrix", e), T.typeOf.object("scale", r), T.typeOf.object("result", n);
		const a = t.getScale(e, Et), i = r.x / a.x, o = r.y / a.y, s = r.z / a.z;
		return n[0] = e[0] * i, n[1] = e[1] * i, n[2] = e[2] * i, n[3] = e[3], n[4] = e[4] * o, n[5] = e[5] * o, n[6] = e[6] * o, n[7] = e[7], n[8] = e[8] * s, n[9] = e[9] * s, n[10] = e[10] * s, n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n;
	}
	static setUniformScale(e, r, n) {
		T.typeOf.object("matrix", e), T.typeOf.number("scale", r), T.typeOf.object("result", n);
		const a = t.getScale(e, zt), i = r / a.x, o = r / a.y, s = r / a.z;
		return n[0] = e[0] * i, n[1] = e[1] * i, n[2] = e[2] * i, n[3] = e[3], n[4] = e[4] * o, n[5] = e[5] * o, n[6] = e[6] * o, n[7] = e[7], n[8] = e[8] * s, n[9] = e[9] * s, n[10] = e[10] * s, n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n;
	}
	static getScale(t, e) {
		return T.typeOf.object("matrix", t), T.typeOf.object("result", e), e.x = U.magnitude(U.fromElements(t[0], t[1], t[2], Mt)), e.y = U.magnitude(U.fromElements(t[4], t[5], t[6], Mt)), e.z = U.magnitude(U.fromElements(t[8], t[9], t[10], Mt)), e;
	}
	static getMaximumScale(e) {
		return t.getScale(e, _t), U.maximumComponent(_t);
	}
	static setRotation(e, r, n) {
		T.typeOf.object("matrix", e), T.typeOf.object("result", n);
		const a = t.getScale(e, Tt);
		return n[0] = r[0] * a.x, n[1] = r[1] * a.x, n[2] = r[2] * a.x, n[3] = e[3], n[4] = r[3] * a.y, n[5] = r[4] * a.y, n[6] = r[5] * a.y, n[7] = e[7], n[8] = r[6] * a.z, n[9] = r[7] * a.z, n[10] = r[8] * a.z, n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n;
	}
	static getRotation(e, r) {
		T.typeOf.object("matrix", e), T.typeOf.object("result", r);
		const n = t.getScale(e, St);
		return r[0] = e[0] / n.x, r[1] = e[1] / n.x, r[2] = e[2] / n.x, r[3] = e[4] / n.y, r[4] = e[5] / n.y, r[5] = e[6] / n.y, r[6] = e[8] / n.z, r[7] = e[9] / n.z, r[8] = e[10] / n.z, r;
	}
	static multiply(t, e, r) {
		T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r);
		const n = t[0], a = t[1], i = t[2], o = t[3], s = t[4], c = t[5], u = t[6], l = t[7], h = t[8], f = t[9], y = t[10], p = t[11], m = t[12], d = t[13], w = t[14], O = t[15], b = e[0], g = e[1], x = e[2], j = e[3], E = e[4], z = e[5], M = e[6], _ = e[7], S = e[8], q = e[9], R = e[10], I = e[11], N = e[12], A = e[13], P = e[14], v = e[15], C = n * b + s * g + h * x + m * j, L = a * b + c * g + f * x + d * j, W = i * b + u * g + y * x + w * j, U = o * b + l * g + p * x + O * j, k = n * E + s * z + h * M + m * _, B = a * E + c * z + f * M + d * _, D = i * E + u * z + y * M + w * _, F = o * E + l * z + p * M + O * _, $ = n * S + s * q + h * R + m * I, V = a * S + c * q + f * R + d * I, G = i * S + u * q + y * R + w * I, Z = o * S + l * q + p * R + O * I, X = n * N + s * A + h * P + m * v, Y = a * N + c * A + f * P + d * v, H = i * N + u * A + y * P + w * v, K = o * N + l * A + p * P + O * v;
		return r[0] = C, r[1] = L, r[2] = W, r[3] = U, r[4] = k, r[5] = B, r[6] = D, r[7] = F, r[8] = $, r[9] = V, r[10] = G, r[11] = Z, r[12] = X, r[13] = Y, r[14] = H, r[15] = K, r;
	}
	static add(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r[0] = t[0] + e[0], r[1] = t[1] + e[1], r[2] = t[2] + e[2], r[3] = t[3] + e[3], r[4] = t[4] + e[4], r[5] = t[5] + e[5], r[6] = t[6] + e[6], r[7] = t[7] + e[7], r[8] = t[8] + e[8], r[9] = t[9] + e[9], r[10] = t[10] + e[10], r[11] = t[11] + e[11], r[12] = t[12] + e[12], r[13] = t[13] + e[13], r[14] = t[14] + e[14], r[15] = t[15] + e[15], r;
	}
	static subtract(t, e, r) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r[0] = t[0] - e[0], r[1] = t[1] - e[1], r[2] = t[2] - e[2], r[3] = t[3] - e[3], r[4] = t[4] - e[4], r[5] = t[5] - e[5], r[6] = t[6] - e[6], r[7] = t[7] - e[7], r[8] = t[8] - e[8], r[9] = t[9] - e[9], r[10] = t[10] - e[10], r[11] = t[11] - e[11], r[12] = t[12] - e[12], r[13] = t[13] - e[13], r[14] = t[14] - e[14], r[15] = t[15] - e[15], r;
	}
	static multiplyTransformation(t, e, r) {
		T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r);
		const n = t[0], a = t[1], i = t[2], o = t[4], s = t[5], c = t[6], u = t[8], l = t[9], h = t[10], f = t[12], y = t[13], p = t[14], m = e[0], d = e[1], w = e[2], O = e[4], b = e[5], g = e[6], x = e[8], j = e[9], E = e[10], z = e[12], M = e[13], _ = e[14], S = n * m + o * d + u * w, q = a * m + s * d + l * w, R = i * m + c * d + h * w, I = n * O + o * b + u * g, N = a * O + s * b + l * g, A = i * O + c * b + h * g, P = n * x + o * j + u * E, v = a * x + s * j + l * E, C = i * x + c * j + h * E, L = n * z + o * M + u * _ + f, W = a * z + s * M + l * _ + y, U = i * z + c * M + h * _ + p;
		return r[0] = S, r[1] = q, r[2] = R, r[3] = 0, r[4] = I, r[5] = N, r[6] = A, r[7] = 0, r[8] = P, r[9] = v, r[10] = C, r[11] = 0, r[12] = L, r[13] = W, r[14] = U, r[15] = 1, r;
	}
	static multiplyByMatrix3(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.object("rotation", e), T.typeOf.object("result", r);
		const n = t[0], a = t[1], i = t[2], o = t[4], s = t[5], c = t[6], u = t[8], l = t[9], h = t[10], f = e[0], y = e[1], p = e[2], m = e[3], d = e[4], w = e[5], O = e[6], b = e[7], g = e[8], x = n * f + o * y + u * p, j = a * f + s * y + l * p, E = i * f + c * y + h * p, z = n * m + o * d + u * w, M = a * m + s * d + l * w, _ = i * m + c * d + h * w, S = n * O + o * b + u * g, q = a * O + s * b + l * g, R = i * O + c * b + h * g;
		return r[0] = x, r[1] = j, r[2] = E, r[3] = 0, r[4] = z, r[5] = M, r[6] = _, r[7] = 0, r[8] = S, r[9] = q, r[10] = R, r[11] = 0, r[12] = t[12], r[13] = t[13], r[14] = t[14], r[15] = t[15], r;
	}
	static multiplyByTranslation(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.object("translation", e), T.typeOf.object("result", r);
		const n = e.x, a = e.y, i = e.z, o = n * t[0] + a * t[4] + i * t[8] + t[12], s = n * t[1] + a * t[5] + i * t[9] + t[13], c = n * t[2] + a * t[6] + i * t[10] + t[14];
		return r[0] = t[0], r[1] = t[1], r[2] = t[2], r[3] = t[3], r[4] = t[4], r[5] = t[5], r[6] = t[6], r[7] = t[7], r[8] = t[8], r[9] = t[9], r[10] = t[10], r[11] = t[11], r[12] = o, r[13] = s, r[14] = c, r[15] = t[15], r;
	}
	static multiplyByScale(e, r, n) {
		T.typeOf.object("matrix", e), T.typeOf.object("scale", r), T.typeOf.object("result", n);
		const a = r.x, i = r.y, o = r.z;
		return 1 === a && 1 === i && 1 === o ? t.clone(e, n) : (n[0] = a * e[0], n[1] = a * e[1], n[2] = a * e[2], n[3] = e[3], n[4] = i * e[4], n[5] = i * e[5], n[6] = i * e[6], n[7] = e[7], n[8] = o * e[8], n[9] = o * e[9], n[10] = o * e[10], n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n);
	}
	static multiplyByUniformScale(t, e, r) {
		return T.typeOf.object("matrix", t), T.typeOf.number("scale", e), T.typeOf.object("result", r), r[0] = t[0] * e, r[1] = t[1] * e, r[2] = t[2] * e, r[3] = t[3], r[4] = t[4] * e, r[5] = t[5] * e, r[6] = t[6] * e, r[7] = t[7], r[8] = t[8] * e, r[9] = t[9] * e, r[10] = t[10] * e, r[11] = t[11], r[12] = t[12], r[13] = t[13], r[14] = t[14], r[15] = t[15], r;
	}
	static multiplyByVector(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = e.x, a = e.y, i = e.z, o = e.w, s = t[0] * n + t[4] * a + t[8] * i + t[12] * o, c = t[1] * n + t[5] * a + t[9] * i + t[13] * o, u = t[2] * n + t[6] * a + t[10] * i + t[14] * o, l = t[3] * n + t[7] * a + t[11] * i + t[15] * o;
		return r.x = s, r.y = c, r.z = u, r.w = l, r;
	}
	static multiplyByPointAsVector(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = e.x, a = e.y, i = e.z, o = t[0] * n + t[4] * a + t[8] * i, s = t[1] * n + t[5] * a + t[9] * i, c = t[2] * n + t[6] * a + t[10] * i;
		return r.x = o, r.y = s, r.z = c, r;
	}
	static multiplyByPoint(t, e, r) {
		T.typeOf.object("matrix", t), T.typeOf.object("cartesian", e), T.typeOf.object("result", r);
		const n = e.x, a = e.y, i = e.z, o = t[0] * n + t[4] * a + t[8] * i + t[12], s = t[1] * n + t[5] * a + t[9] * i + t[13], c = t[2] * n + t[6] * a + t[10] * i + t[14];
		return r.x = o, r.y = s, r.z = c, r;
	}
	static multiplyByScalar(t, e, r) {
		return T.typeOf.object("matrix", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r[0] = t[0] * e, r[1] = t[1] * e, r[2] = t[2] * e, r[3] = t[3] * e, r[4] = t[4] * e, r[5] = t[5] * e, r[6] = t[6] * e, r[7] = t[7] * e, r[8] = t[8] * e, r[9] = t[9] * e, r[10] = t[10] * e, r[11] = t[11] * e, r[12] = t[12] * e, r[13] = t[13] * e, r[14] = t[14] * e, r[15] = t[15] * e, r;
	}
	static negate(t, e) {
		return T.typeOf.object("matrix", t), T.typeOf.object("result", e), e[0] = -t[0], e[1] = -t[1], e[2] = -t[2], e[3] = -t[3], e[4] = -t[4], e[5] = -t[5], e[6] = -t[6], e[7] = -t[7], e[8] = -t[8], e[9] = -t[9], e[10] = -t[10], e[11] = -t[11], e[12] = -t[12], e[13] = -t[13], e[14] = -t[14], e[15] = -t[15], e;
	}
	static transpose(t, e) {
		T.typeOf.object("matrix", t), T.typeOf.object("result", e);
		const r = t[1], n = t[2], a = t[3], i = t[6], o = t[7], s = t[11];
		return e[0] = t[0], e[1] = t[4], e[2] = t[8], e[3] = t[12], e[4] = r, e[5] = t[5], e[6] = t[9], e[7] = t[13], e[8] = n, e[9] = i, e[10] = t[10], e[11] = t[14], e[12] = a, e[13] = o, e[14] = s, e[15] = t[15], e;
	}
	static abs(t, e) {
		return T.typeOf.object("matrix", t), T.typeOf.object("result", e), e[0] = Math.abs(t[0]), e[1] = Math.abs(t[1]), e[2] = Math.abs(t[2]), e[3] = Math.abs(t[3]), e[4] = Math.abs(t[4]), e[5] = Math.abs(t[5]), e[6] = Math.abs(t[6]), e[7] = Math.abs(t[7]), e[8] = Math.abs(t[8]), e[9] = Math.abs(t[9]), e[10] = Math.abs(t[10]), e[11] = Math.abs(t[11]), e[12] = Math.abs(t[12]), e[13] = Math.abs(t[13]), e[14] = Math.abs(t[14]), e[15] = Math.abs(t[15]), e;
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t[12] === e[12] && t[13] === e[13] && t[14] === e[14] && t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[8] === e[8] && t[9] === e[9] && t[10] === e[10] && t[3] === e[3] && t[7] === e[7] && t[11] === e[11] && t[15] === e[15];
	}
	static equalsEpsilon(t, e, r) {
		return r = r ?? 0, t === e || M(t) && M(e) && Math.abs(t[0] - e[0]) <= r && Math.abs(t[1] - e[1]) <= r && Math.abs(t[2] - e[2]) <= r && Math.abs(t[3] - e[3]) <= r && Math.abs(t[4] - e[4]) <= r && Math.abs(t[5] - e[5]) <= r && Math.abs(t[6] - e[6]) <= r && Math.abs(t[7] - e[7]) <= r && Math.abs(t[8] - e[8]) <= r && Math.abs(t[9] - e[9]) <= r && Math.abs(t[10] - e[10]) <= r && Math.abs(t[11] - e[11]) <= r && Math.abs(t[12] - e[12]) <= r && Math.abs(t[13] - e[13]) <= r && Math.abs(t[14] - e[14]) <= r && Math.abs(t[15] - e[15]) <= r;
	}
	static getTranslation(t, e) {
		return T.typeOf.object("matrix", t), T.typeOf.object("result", e), e.x = t[12], e.y = t[13], e.z = t[14], e;
	}
	static getMatrix3(t, e) {
		return T.typeOf.object("matrix", t), T.typeOf.object("result", e), e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[4], e[4] = t[5], e[5] = t[6], e[6] = t[8], e[7] = t[9], e[8] = t[10], e;
	}
	static inverse(e, r) {
		T.typeOf.object("matrix", e), T.typeOf.object("result", r);
		const n = e[0], a = e[4], i = e[8], o = e[12], s = e[1], c = e[5], u = e[9], l = e[13], h = e[2], f = e[6], y = e[10], p = e[14], m = e[3], d = e[7], w = e[11], O = e[15];
		let b = y * O, g = p * w, x = f * O, j = p * d, E = f * w, z = y * d, M = h * O, _ = p * m, S = h * w, q = y * m, I = h * d, N = f * m;
		const A = b * c + j * u + E * l - (g * c + x * u + z * l), P = g * s + M * u + q * l - (b * s + _ * u + S * l), v = x * s + _ * c + I * l - (j * s + M * c + N * l), C = z * s + S * c + N * u - (E * s + q * c + I * u), L = g * a + x * i + z * o - (b * a + j * i + E * o), W = b * n + _ * i + S * o - (g * n + M * i + q * o), U = j * n + M * a + N * o - (x * n + _ * a + I * o), k = E * n + q * a + I * i - (z * n + S * a + N * i);
		b = i * l, g = o * u, x = a * l, j = o * c, E = a * u, z = i * c, M = n * l, _ = o * s, S = n * u, q = i * s, I = n * c, N = a * s;
		const B = b * d + j * w + E * O - (g * d + x * w + z * O), D = g * m + M * w + q * O - (b * m + _ * w + S * O), F = x * m + _ * d + I * O - (j * m + M * d + N * O), $ = z * m + S * d + N * w - (E * m + q * d + I * w), V = x * y + z * p + g * f - (E * p + b * f + j * y), G = S * p + b * h + _ * y - (M * y + q * p + g * h), X = M * f + N * p + j * h - (I * p + x * h + _ * f), Y = I * y + E * h + q * f - (S * f + N * y + z * h);
		let H = n * A + a * P + i * v + o * C;
		if (Math.abs(H) < R.EPSILON21) {
			if (et.equalsEpsilon(t.getMatrix3(e, qt), Rt, R.EPSILON7) && Z.equals(t.getRow(e, 3, It), Nt)) return r[0] = 0, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = 0, r[5] = 0, r[6] = 0, r[7] = 0, r[8] = 0, r[9] = 0, r[10] = 0, r[11] = 0, r[12] = -e[12], r[13] = -e[13], r[14] = -e[14], r[15] = 1, r;
			throw new dt("matrix is not invertible because its determinate is zero.");
		}
		return H = 1 / H, r[0] = A * H, r[1] = P * H, r[2] = v * H, r[3] = C * H, r[4] = L * H, r[5] = W * H, r[6] = U * H, r[7] = k * H, r[8] = B * H, r[9] = D * H, r[10] = F * H, r[11] = $ * H, r[12] = V * H, r[13] = G * H, r[14] = X * H, r[15] = Y * H, r;
	}
	static inverseTransformation(t, e) {
		T.typeOf.object("matrix", t), T.typeOf.object("result", e);
		const r = t[0], n = t[1], a = t[2], i = t[4], o = t[5], s = t[6], c = t[8], u = t[9], l = t[10], h = t[12], f = t[13], y = t[14], p = -r * h - n * f - a * y, m = -i * h - o * f - s * y, d = -c * h - u * f - l * y;
		return e[0] = r, e[1] = i, e[2] = c, e[3] = 0, e[4] = n, e[5] = o, e[6] = u, e[7] = 0, e[8] = a, e[9] = s, e[10] = l, e[11] = 0, e[12] = p, e[13] = m, e[14] = d, e[15] = 1, e;
	}
	static inverseTranspose(e, r) {
		return T.typeOf.object("matrix", e), T.typeOf.object("result", r), t.inverse(t.transpose(e, At), r);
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
	static equalsArray(t, e, r) {
		return t[0] === e[r] && t[1] === e[r + 1] && t[2] === e[r + 2] && t[3] === e[r + 3] && t[4] === e[r + 4] && t[5] === e[r + 5] && t[6] === e[r + 6] && t[7] === e[r + 7] && t[8] === e[r + 8] && t[9] === e[r + 9] && t[10] === e[r + 10] && t[11] === e[r + 11] && t[12] === e[r + 12] && t[13] === e[r + 13] && t[14] === e[r + 14] && t[15] === e[r + 15];
	}
	equalsEpsilon(e, r) {
		return t.equalsEpsilon(this, e, r);
	}
	toString() {
		return `(${this[0]}, ${this[4]}, ${this[8]}, ${this[12]})\n(${this[1]}, ${this[5]}, ${this[9]}, ${this[13]})\n(${this[2]}, ${this[6]}, ${this[10]}, ${this[14]})\n(${this[3]}, ${this[7]}, ${this[11]}, ${this[15]})`;
	}
};
bt.packedLength = 16, bt.fromArray = bt.unpack, bt.IDENTITY = Object.freeze(new bt(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)), bt.ZERO = Object.freeze(new bt(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)), bt.COLUMN0ROW0 = 0, bt.COLUMN0ROW1 = 1, bt.COLUMN0ROW2 = 2, bt.COLUMN0ROW3 = 3, bt.COLUMN1ROW0 = 4, bt.COLUMN1ROW1 = 5, bt.COLUMN1ROW2 = 6, bt.COLUMN1ROW3 = 7, bt.COLUMN2ROW0 = 8, bt.COLUMN2ROW1 = 9, bt.COLUMN2ROW2 = 10, bt.COLUMN2ROW3 = 11, bt.COLUMN3ROW0 = 12, bt.COLUMN3ROW1 = 13, bt.COLUMN3ROW2 = 14, bt.COLUMN3ROW3 = 15;
const gt = new U(), xt = new U(), jt = new U(), Et = new U(), zt = new U(), Mt = new U(), _t = new U(), Tt = new U(), St = new U(), qt = new et(), Rt = new et(), It = new Z(), Nt = new Z(0, 0, 0, 1), At = new bt(), Pt = {
	OUTSIDE: -1,
	INTERSECTING: 0,
	INSIDE: 1
};
Object.freeze(Pt);
const vt = new U(), Ct = new U();
function Lt(t, e, r, n, a) {
	if (!M(t)) throw new _("cartesian is required.");
	if (!M(e)) throw new _("oneOverRadii is required.");
	if (!M(r)) throw new _("oneOverRadiiSquared is required.");
	if (!M(n)) throw new _("centerToleranceSquared is required.");
	const i = t.x, o = t.y, s = t.z, c = e.x, u = e.y, l = e.z, h = i * i * c * c, f = o * o * u * u, y = s * s * l * l, p = h + f + y, m = Math.sqrt(1 / p), d = U.multiplyByScalar(t, m, vt);
	if (p < n) return isFinite(m) ? U.clone(d, a) : void 0;
	const w = r.x, O = r.y, b = r.z, g = Ct;
	g.x = d.x * w * 2, g.y = d.y * O * 2, g.z = d.z * b * 2;
	let x, j, E, z, T, S, q, I, N, A, P, v = (1 - m) * U.magnitude(t) / (.5 * U.magnitude(g)), C = 0;
	do
		v -= C, E = 1 / (1 + v * w), z = 1 / (1 + v * O), T = 1 / (1 + v * b), S = E * E, q = z * z, I = T * T, N = S * E, A = q * z, P = I * T, x = h * S + f * q + y * I - 1, j = h * N * w + f * A * O + y * P * b, C = x / (-2 * j);
	while (Math.abs(x) > R.EPSILON12);
	return M(a) ? (a.x = i * E, a.y = o * z, a.z = s * T, a) : new U(i * E, o * z, s * T);
}
var Wt = class t {
	constructor(t, e, r) {
		this.longitude = t ?? 0, this.latitude = e ?? 0, this.height = r ?? 0;
	}
	static fromRadians(e, r, n, a) {
		return T.typeOf.number("longitude", e), T.typeOf.number("latitude", r), n = n ?? 0, M(a) ? (a.longitude = e, a.latitude = r, a.height = n, a) : new t(e, r, n);
	}
	static fromDegrees(e, r, n, a) {
		return T.typeOf.number("longitude", e), T.typeOf.number("latitude", r), e = R.toRadians(e), r = R.toRadians(r), t.fromRadians(e, r, n, a);
	}
	static fromCartesian(e, r, n) {
		const a = M(r) ? r.oneOverRadii : t._ellipsoidOneOverRadii, i = M(r) ? r.oneOverRadiiSquared : t._ellipsoidOneOverRadiiSquared, o = Lt(e, a, i, M(r) ? r._centerToleranceSquared : t._ellipsoidCenterToleranceSquared, kt);
		if (!M(o)) return;
		let s = U.multiplyComponents(o, i, Ut);
		s = U.normalize(s, s);
		const c = U.subtract(e, o, Bt), u = Math.atan2(s.y, s.x), l = Math.asin(s.z), h = R.sign(U.dot(c, e)) * U.magnitude(c);
		return M(n) ? (n.longitude = u, n.latitude = l, n.height = h, n) : new t(u, l, h);
	}
	static toCartesian(t, e, r) {
		return T.defined("cartographic", t), U.fromRadians(t.longitude, t.latitude, t.height, e, r);
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r.longitude = e.longitude, r.latitude = e.latitude, r.height = e.height, r) : new t(e.longitude, e.latitude, e.height);
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t.longitude === e.longitude && t.latitude === e.latitude && t.height === e.height;
	}
	static equalsEpsilon(t, e, r) {
		return r = r ?? 0, t === e || M(t) && M(e) && Math.abs(t.longitude - e.longitude) <= r && Math.abs(t.latitude - e.latitude) <= r && Math.abs(t.height - e.height) <= r;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, r) {
		return t.equalsEpsilon(this, e, r);
	}
	toString() {
		return `(${this.longitude}, ${this.latitude}, ${this.height})`;
	}
	static _ellipsoidOneOverRadii = new U(1 / 6378137, 1 / 6378137, 1 / 6356752.314245179);
	static _ellipsoidOneOverRadiiSquared = new U(1 / 40680631590769, 1 / 40680631590769, 1 / 40408299984661.445);
	static _ellipsoidCenterToleranceSquared = R.EPSILON1;
};
Wt.ZERO = Object.freeze(new Wt(0, 0, 0));
const Ut = new U(), kt = new U(), Bt = new U();
function Dt(t, e, r, n) {
	e = e ?? 0, r = r ?? 0, n = n ?? 0, T.typeOf.number.greaterThanOrEquals("x", e, 0), T.typeOf.number.greaterThanOrEquals("y", r, 0), T.typeOf.number.greaterThanOrEquals("z", n, 0), t._radii = new U(e, r, n), t._radiiSquared = new U(e * e, r * r, n * n), t._radiiToTheFourth = new U(e * e * e * e, r * r * r * r, n * n * n * n), t._oneOverRadii = new U(0 === e ? 0 : 1 / e, 0 === r ? 0 : 1 / r, 0 === n ? 0 : 1 / n), t._oneOverRadiiSquared = new U(0 === e ? 0 : 1 / (e * e), 0 === r ? 0 : 1 / (r * r), 0 === n ? 0 : 1 / (n * n)), t._minimumRadius = Math.min(e, r, n), t._maximumRadius = Math.max(e, r, n), t._centerToleranceSquared = R.EPSILON1, 0 !== t._radiiSquared.z && (t._squaredXOverSquaredZ = t._radiiSquared.x / t._radiiSquared.z);
}
var Ft = class t {
	constructor(t, e, r) {
		this._radii = void 0, this._radiiSquared = void 0, this._radiiToTheFourth = void 0, this._oneOverRadii = void 0, this._oneOverRadiiSquared = void 0, this._minimumRadius = void 0, this._maximumRadius = void 0, this._centerToleranceSquared = void 0, this._squaredXOverSquaredZ = void 0, Dt(this, t, e, r);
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
	static clone(e, r) {
		if (!M(e)) return;
		const n = e._radii;
		return M(r) ? (U.clone(n, r._radii), U.clone(e._radiiSquared, r._radiiSquared), U.clone(e._radiiToTheFourth, r._radiiToTheFourth), U.clone(e._oneOverRadii, r._oneOverRadii), U.clone(e._oneOverRadiiSquared, r._oneOverRadiiSquared), r._minimumRadius = e._minimumRadius, r._maximumRadius = e._maximumRadius, r._centerToleranceSquared = e._centerToleranceSquared, r) : new t(n.x, n.y, n.z);
	}
	static fromCartesian3(e, r) {
		return M(r) || (r = new t()), M(e) ? (Dt(r, e.x, e.y, e.z), r) : r;
	}
	static get default() {
		return t._default;
	}
	static set default(e) {
		T.typeOf.object("value", e), t._default = e, U._ellipsoidRadiiSquared = e.radiiSquared, Wt._ellipsoidOneOverRadii = e.oneOverRadii, Wt._ellipsoidOneOverRadiiSquared = e.oneOverRadiiSquared, Wt._ellipsoidCenterToleranceSquared = e._centerToleranceSquared;
	}
	clone(e) {
		return t.clone(this, e);
	}
	static pack(t, e, r) {
		return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, U.pack(t._radii, e, r), e;
	}
	static unpack(e, r, n) {
		T.defined("array", e), r = r ?? 0;
		const a = U.unpack(e, r);
		return t.fromCartesian3(a, n);
	}
	geodeticSurfaceNormalCartographic(t, e) {
		T.typeOf.object("cartographic", t);
		const r = t.longitude, n = t.latitude, a = Math.cos(n), i = a * Math.cos(r), o = a * Math.sin(r), s = Math.sin(n);
		return M(e) || (e = new U()), e.x = i, e.y = o, e.z = s, U.normalize(e, e);
	}
	geodeticSurfaceNormal(t, e) {
		if (T.typeOf.object("cartesian", t), isNaN(t.x) || isNaN(t.y) || isNaN(t.z)) throw new _("cartesian has a NaN component");
		if (!U.equalsEpsilon(t, U.ZERO, R.EPSILON14)) return M(e) || (e = new U()), e = U.multiplyComponents(t, this._oneOverRadiiSquared, e), U.normalize(e, e);
	}
	cartographicToCartesian(t, e) {
		const r = $t, n = Vt;
		this.geodeticSurfaceNormalCartographic(t, r), U.multiplyComponents(this._radiiSquared, r, n);
		const a = Math.sqrt(U.dot(r, n));
		return U.divideByScalar(n, a, n), U.multiplyByScalar(r, t.height, r), M(e) || (e = new U()), U.add(n, r, e);
	}
	cartographicArrayToCartesianArray(t, e) {
		T.defined("cartographics", t);
		const r = t.length;
		M(e) ? e.length = r : e = new Array(r);
		for (let n = 0; n < r; n++) e[n] = this.cartographicToCartesian(t[n], e[n]);
		return e;
	}
	cartesianToCartographic(t, e) {
		const r = this.scaleToGeodeticSurface(t, Zt);
		if (!M(r)) return;
		const n = this.geodeticSurfaceNormal(r, Gt), a = U.subtract(t, r, Xt), i = Math.atan2(n.y, n.x), o = Math.asin(n.z), s = R.sign(U.dot(a, t)) * U.magnitude(a);
		return M(e) ? (e.longitude = i, e.latitude = o, e.height = s, e) : new Wt(i, o, s);
	}
	cartesianArrayToCartographicArray(t, e) {
		T.defined("cartesians", t);
		const r = t.length;
		M(e) ? e.length = r : e = new Array(r);
		for (let n = 0; n < r; ++n) e[n] = this.cartesianToCartographic(t[n], e[n]);
		return e;
	}
	scaleToGeodeticSurface(t, e) {
		return Lt(t, this._oneOverRadii, this._oneOverRadiiSquared, this._centerToleranceSquared, e);
	}
	scaleToGeocentricSurface(t, e) {
		T.typeOf.object("cartesian", t), M(e) || (e = new U());
		const r = t.x, n = t.y, a = t.z, i = this._oneOverRadiiSquared, o = 1 / Math.sqrt(r * r * i.x + n * n * i.y + a * a * i.z);
		return U.multiplyByScalar(t, o, e);
	}
	transformPositionToScaledSpace(t, e) {
		return M(e) || (e = new U()), U.multiplyComponents(t, this._oneOverRadii, e);
	}
	transformPositionFromScaledSpace(t, e) {
		return M(e) || (e = new U()), U.multiplyComponents(t, this._radii, e);
	}
	equals(t) {
		return this === t || M(t) && U.equals(this._radii, t._radii);
	}
	toString() {
		return this._radii.toString();
	}
	getSurfaceNormalIntersectionWithZAxis(t, e, r) {
		if (T.typeOf.object("position", t), !R.equalsEpsilon(this._radii.x, this._radii.y, R.EPSILON15)) throw new _("Ellipsoid must be an ellipsoid of revolution (radii.x == radii.y)");
		T.typeOf.number.greaterThan("Ellipsoid.radii.z", this._radii.z, 0), e = e ?? 0;
		const n = this._squaredXOverSquaredZ;
		if (M(r) || (r = new U()), r.x = 0, r.y = 0, r.z = t.z * (1 - n), !(Math.abs(r.z) >= this._radii.z - e)) return r;
	}
	getLocalCurvature(t, e) {
		T.typeOf.object("surfacePosition", t), M(e) || (e = new A());
		const r = this.getSurfaceNormalIntersectionWithZAxis(t, 0, Yt), n = U.distance(t, r), a = n * (this.minimumRadius * n / this.maximumRadius ** 2) ** 2;
		return A.fromElements(1 / n, 1 / a, e);
	}
	surfaceArea(t) {
		T.typeOf.object("rectangle", t);
		const e = t.west;
		let r = t.east;
		const n = t.south, a = t.north;
		for (; r < e;) r += R.TWO_PI;
		const i = this._radiiSquared, o = i.x, s = i.y, c = i.z, u = o * s;
		return Qt(n, a, function(t) {
			const n = Math.cos(t), a = Math.sin(t);
			return Math.cos(t) * Qt(e, r, function(t) {
				const e = Math.cos(t), r = Math.sin(t);
				return Math.sqrt(u * a * a + c * (s * e * e + o * r * r) * n * n);
			});
		});
	}
};
Ft.WGS84 = Object.freeze(new Ft(6378137, 6378137, 6356752.314245179)), Ft.UNIT_SPHERE = Object.freeze(new Ft(1, 1, 1)), Ft.MOON = Object.freeze(new Ft(R.LUNAR_RADIUS, R.LUNAR_RADIUS, R.LUNAR_RADIUS)), Ft.MARS = Object.freeze(new Ft(3396190, 3396190, 3376200)), Ft._default = Ft.WGS84, Ft.packedLength = U.packedLength, Ft.prototype.geocentricSurfaceNormal = U.normalize;
const $t = new U(), Vt = new U(), Gt = new U(), Zt = new U(), Xt = new U(), Yt = new U(), Ht = [
	.14887433898163,
	.43339539412925,
	.67940956829902,
	.86506336668898,
	.97390652851717,
	0
], Kt = [
	.29552422471475,
	.26926671930999,
	.21908636251598,
	.14945134915058,
	.066671344308684,
	0
];
function Qt(t, e, r) {
	T.typeOf.number("a", t), T.typeOf.number("b", e), T.typeOf.func("func", r);
	const n = .5 * (e + t), a = .5 * (e - t);
	let i = 0;
	for (let o = 0; o < 5; o++) {
		const t = a * Ht[o];
		i += Kt[o] * (r(n + t) + r(n - t));
	}
	return i *= a, i;
}
var Jt = class t {
	constructor(t, e, r) {
		this.heading = t ?? 0, this.pitch = e ?? 0, this.roll = r ?? 0;
	}
	static fromQuaternion(e, r) {
		if (!M(e)) throw new _("quaternion is required");
		M(r) || (r = new t());
		const n = 2 * (e.w * e.y - e.z * e.x), a = 1 - 2 * (e.x * e.x + e.y * e.y), i = 2 * (e.w * e.x + e.y * e.z), o = 1 - 2 * (e.y * e.y + e.z * e.z), s = 2 * (e.w * e.z + e.x * e.y);
		return r.heading = -Math.atan2(s, o), r.roll = Math.atan2(i, a), r.pitch = -R.asinClamped(n), r;
	}
	static fromDegrees(e, r, n, a) {
		if (!M(e)) throw new _("heading is required");
		if (!M(r)) throw new _("pitch is required");
		if (!M(n)) throw new _("roll is required");
		return M(a) || (a = new t()), a.heading = e * R.RADIANS_PER_DEGREE, a.pitch = r * R.RADIANS_PER_DEGREE, a.roll = n * R.RADIANS_PER_DEGREE, a;
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r.heading = e.heading, r.pitch = e.pitch, r.roll = e.roll, r) : new t(e.heading, e.pitch, e.roll);
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t.heading === e.heading && t.pitch === e.pitch && t.roll === e.roll;
	}
	static equalsEpsilon(t, e, r, n) {
		return t === e || M(t) && M(e) && R.equalsEpsilon(t.heading, e.heading, r, n) && R.equalsEpsilon(t.pitch, e.pitch, r, n) && R.equalsEpsilon(t.roll, e.roll, r, n);
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(e, r, n) {
		return t.equalsEpsilon(this, e, r, n);
	}
	toString() {
		return `(${this.heading}, ${this.pitch}, ${this.roll})`;
	}
};
function te(t, e, r, n) {
	this.x = t ?? 0, this.y = e ?? 0, this.z = r ?? 0, this.w = n ?? 0;
}
let ee = new U();
te.fromAxisAngle = function(t, e, r) {
	T.typeOf.object("axis", t), T.typeOf.number("angle", e);
	const n = e / 2, a = Math.sin(n);
	ee = U.normalize(t, ee);
	const i = ee.x * a, o = ee.y * a, s = ee.z * a, c = Math.cos(n);
	return M(r) ? (r.x = i, r.y = o, r.z = s, r.w = c, r) : new te(i, o, s, c);
};
const re = [
	1,
	2,
	0
], ne = new Array(3);
te.fromRotationMatrix = function(t, e) {
	let r, n, a, i, o;
	T.typeOf.object("matrix", t);
	const s = t[et.COLUMN0ROW0], c = t[et.COLUMN1ROW1], u = t[et.COLUMN2ROW2], l = s + c + u;
	if (l > 0) r = Math.sqrt(l + 1), o = .5 * r, r = .5 / r, n = (t[et.COLUMN1ROW2] - t[et.COLUMN2ROW1]) * r, a = (t[et.COLUMN2ROW0] - t[et.COLUMN0ROW2]) * r, i = (t[et.COLUMN0ROW1] - t[et.COLUMN1ROW0]) * r;
	else {
		const e = re;
		let l = 0;
		c > s && (l = 1), u > s && u > c && (l = 2);
		const h = e[l], f = e[h];
		r = Math.sqrt(t[et.getElementIndex(l, l)] - t[et.getElementIndex(h, h)] - t[et.getElementIndex(f, f)] + 1);
		const y = ne;
		y[l] = .5 * r, r = .5 / r, o = (t[et.getElementIndex(f, h)] - t[et.getElementIndex(h, f)]) * r, y[h] = (t[et.getElementIndex(h, l)] + t[et.getElementIndex(l, h)]) * r, y[f] = (t[et.getElementIndex(f, l)] + t[et.getElementIndex(l, f)]) * r, n = -y[0], a = -y[1], i = -y[2];
	}
	return M(e) ? (e.x = n, e.y = a, e.z = i, e.w = o, e) : new te(n, a, i, o);
};
const ae = new te();
let ie = new te(), oe = new te(), se = new te();
te.fromHeadingPitchRoll = function(t, e) {
	return T.typeOf.object("headingPitchRoll", t), se = te.fromAxisAngle(U.UNIT_X, t.roll, ae), oe = te.fromAxisAngle(U.UNIT_Y, -t.pitch, e), e = te.multiply(oe, se, oe), ie = te.fromAxisAngle(U.UNIT_Z, -t.heading, ae), te.multiply(ie, e, e);
};
const ce = new U(), ue = new U(), le = new te(), he = new te(), fe = new te();
te.packedLength = 4, te.pack = function(t, e, r) {
	return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r++] = t.y, e[r++] = t.z, e[r] = t.w, e;
}, te.unpack = function(t, e, r) {
	return T.defined("array", t), e = e ?? 0, M(r) || (r = new te()), r.x = t[e], r.y = t[e + 1], r.z = t[e + 2], r.w = t[e + 3], r;
}, te.packedInterpolationLength = 3, te.convertPackedArrayForInterpolation = function(t, e, r, n) {
	te.unpack(t, 4 * r, fe), te.conjugate(fe, fe);
	for (let a = 0, i = r - e + 1; a < i; a++) {
		const r = 3 * a;
		te.unpack(t, 4 * (e + a), le), te.multiply(le, fe, le), le.w < 0 && te.negate(le, le), te.computeAxis(le, ce);
		const i = te.computeAngle(le);
		M(n) || (n = []), n[r] = ce.x * i, n[r + 1] = ce.y * i, n[r + 2] = ce.z * i;
	}
}, te.unpackInterpolationResult = function(t, e, r, n, a) {
	M(a) || (a = new te()), U.fromArray(t, 0, ue);
	const i = U.magnitude(ue);
	return te.unpack(e, 4 * n, he), 0 === i ? te.clone(te.IDENTITY, le) : te.fromAxisAngle(ue, i, le), te.multiply(le, he, a);
}, te.clone = function(t, e) {
	if (M(t)) return M(e) ? (e.x = t.x, e.y = t.y, e.z = t.z, e.w = t.w, e) : new te(t.x, t.y, t.z, t.w);
}, te.conjugate = function(t, e) {
	return T.typeOf.object("quaternion", t), T.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = t.w, e;
}, te.magnitudeSquared = function(t) {
	return T.typeOf.object("quaternion", t), t.x * t.x + t.y * t.y + t.z * t.z + t.w * t.w;
}, te.magnitude = function(t) {
	return Math.sqrt(te.magnitudeSquared(t));
}, te.normalize = function(t, e) {
	T.typeOf.object("result", e);
	const r = 1 / te.magnitude(t), n = t.x * r, a = t.y * r, i = t.z * r, o = t.w * r;
	return e.x = n, e.y = a, e.z = i, e.w = o, e;
}, te.inverse = function(t, e) {
	T.typeOf.object("result", e);
	const r = te.magnitudeSquared(t);
	return e = te.conjugate(t, e), te.multiplyByScalar(e, 1 / r, e);
}, te.add = function(t, e, r) {
	return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x + e.x, r.y = t.y + e.y, r.z = t.z + e.z, r.w = t.w + e.w, r;
}, te.subtract = function(t, e, r) {
	return T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r), r.x = t.x - e.x, r.y = t.y - e.y, r.z = t.z - e.z, r.w = t.w - e.w, r;
}, te.negate = function(t, e) {
	return T.typeOf.object("quaternion", t), T.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = -t.w, e;
}, te.dot = function(t, e) {
	return T.typeOf.object("left", t), T.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z + t.w * e.w;
}, te.multiply = function(t, e, r) {
	T.typeOf.object("left", t), T.typeOf.object("right", e), T.typeOf.object("result", r);
	const n = t.x, a = t.y, i = t.z, o = t.w, s = e.x, c = e.y, u = e.z, l = e.w, h = o * s + n * l + a * u - i * c, f = o * c - n * u + a * l + i * s, y = o * u + n * c - a * s + i * l, p = o * l - n * s - a * c - i * u;
	return r.x = h, r.y = f, r.z = y, r.w = p, r;
}, te.multiplyByScalar = function(t, e, r) {
	return T.typeOf.object("quaternion", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r.x = t.x * e, r.y = t.y * e, r.z = t.z * e, r.w = t.w * e, r;
}, te.divideByScalar = function(t, e, r) {
	return T.typeOf.object("quaternion", t), T.typeOf.number("scalar", e), T.typeOf.object("result", r), r.x = t.x / e, r.y = t.y / e, r.z = t.z / e, r.w = t.w / e, r;
}, te.computeAxis = function(t, e) {
	T.typeOf.object("quaternion", t), T.typeOf.object("result", e);
	const r = t.w;
	if (Math.abs(r - 1) < R.EPSILON6 || Math.abs(r + 1) < R.EPSILON6) return e.x = 1, e.y = e.z = 0, e;
	const n = 1 / Math.sqrt(1 - r * r);
	return e.x = t.x * n, e.y = t.y * n, e.z = t.z * n, e;
}, te.computeAngle = function(t) {
	return T.typeOf.object("quaternion", t), Math.abs(t.w - 1) < R.EPSILON6 ? 0 : 2 * Math.acos(t.w);
};
let ye = new te();
te.lerp = function(t, e, r, n) {
	return T.typeOf.object("start", t), T.typeOf.object("end", e), T.typeOf.number("t", r), T.typeOf.object("result", n), ye = te.multiplyByScalar(e, r, ye), n = te.multiplyByScalar(t, 1 - r, n), te.add(ye, n, n);
};
let pe = new te(), me = new te(), de = new te();
te.slerp = function(t, e, r, n) {
	T.typeOf.object("start", t), T.typeOf.object("end", e), T.typeOf.number("t", r), T.typeOf.object("result", n);
	let a = te.dot(t, e), i = e;
	if (a < 0 && (a = -a, i = pe = te.negate(e, pe)), 1 - a < R.EPSILON6) return te.lerp(t, i, r, n);
	const o = Math.acos(a);
	return me = te.multiplyByScalar(t, Math.sin((1 - r) * o), me), de = te.multiplyByScalar(i, Math.sin(r * o), de), n = te.add(me, de, n), te.multiplyByScalar(n, 1 / Math.sin(o), n);
}, te.log = function(t, e) {
	T.typeOf.object("quaternion", t), T.typeOf.object("result", e);
	const r = R.acosClamped(t.w);
	let n = 0;
	return 0 !== r && (n = r / Math.sin(r)), U.multiplyByScalar(t, n, e);
}, te.exp = function(t, e) {
	T.typeOf.object("cartesian", t), T.typeOf.object("result", e);
	const r = U.magnitude(t);
	let n = 0;
	return 0 !== r && (n = Math.sin(r) / r), e.x = t.x * n, e.y = t.y * n, e.z = t.z * n, e.w = Math.cos(r), e;
};
const we = new U(), Oe = new U(), be = new te(), ge = new te();
te.computeInnerQuadrangle = function(t, e, r, n) {
	T.typeOf.object("q0", t), T.typeOf.object("q1", e), T.typeOf.object("q2", r), T.typeOf.object("result", n);
	const a = te.conjugate(e, be);
	te.multiply(a, r, ge);
	const i = te.log(ge, we);
	te.multiply(a, t, ge);
	const o = te.log(ge, Oe);
	return U.add(i, o, i), U.multiplyByScalar(i, .25, i), U.negate(i, i), te.exp(i, be), te.multiply(e, be, n);
}, te.squad = function(t, e, r, n, a, i) {
	T.typeOf.object("q0", t), T.typeOf.object("q1", e), T.typeOf.object("s0", r), T.typeOf.object("s1", n), T.typeOf.number("t", a), T.typeOf.object("result", i);
	const o = te.slerp(t, e, a, be), s = te.slerp(r, n, a, ge);
	return te.slerp(o, s, 2 * a * (1 - a), i);
};
const xe = new te(), je = 1.9011074535173003, Ee = /* @__PURE__ */ new Float32Array(8), ze = /* @__PURE__ */ new Float32Array(8), Me = /* @__PURE__ */ new Float32Array(8), _e = /* @__PURE__ */ new Float32Array(8);
for (let yn = 0; yn < 7; ++yn) {
	const t = yn + 1, e = 2 * t + 1;
	Ee[yn] = 1 / (t * e), ze[yn] = t / e;
}
Ee[7] = je / 136, ze[7] = 8 * je / 17, te.fastSlerp = function(t, e, r, n) {
	T.typeOf.object("start", t), T.typeOf.object("end", e), T.typeOf.number("t", r), T.typeOf.object("result", n);
	let a, i = te.dot(t, e);
	i >= 0 ? a = 1 : (a = -1, i = -i);
	const o = i - 1, s = 1 - r, c = r * r, u = s * s;
	for (let y = 7; y >= 0; --y) Me[y] = (Ee[y] * c - ze[y]) * o, _e[y] = (Ee[y] * u - ze[y]) * o;
	const l = a * r * (1 + Me[0] * (1 + Me[1] * (1 + Me[2] * (1 + Me[3] * (1 + Me[4] * (1 + Me[5] * (1 + Me[6] * (1 + Me[7])))))))), h = s * (1 + _e[0] * (1 + _e[1] * (1 + _e[2] * (1 + _e[3] * (1 + _e[4] * (1 + _e[5] * (1 + _e[6] * (1 + _e[7])))))))), f = te.multiplyByScalar(t, h, xe);
	return te.multiplyByScalar(e, l, n), te.add(f, n, n);
}, te.fastSquad = function(t, e, r, n, a, i) {
	T.typeOf.object("q0", t), T.typeOf.object("q1", e), T.typeOf.object("s0", r), T.typeOf.object("s1", n), T.typeOf.number("t", a), T.typeOf.object("result", i);
	const o = te.fastSlerp(t, e, a, be), s = te.fastSlerp(r, n, a, ge);
	return te.fastSlerp(o, s, 2 * a * (1 - a), i);
}, te.equals = function(t, e) {
	return t === e || M(t) && M(e) && t.x === e.x && t.y === e.y && t.z === e.z && t.w === e.w;
}, te.equalsEpsilon = function(t, e, r) {
	return r = r ?? 0, t === e || M(t) && M(e) && Math.abs(t.x - e.x) <= r && Math.abs(t.y - e.y) <= r && Math.abs(t.z - e.z) <= r && Math.abs(t.w - e.w) <= r;
}, te.ZERO = Object.freeze(new te(0, 0, 0, 0)), te.IDENTITY = Object.freeze(new te(0, 0, 0, 1)), te.prototype.clone = function(t) {
	return te.clone(this, t);
}, te.prototype.equals = function(t) {
	return te.equals(this, t);
}, te.prototype.equalsEpsilon = function(t, e) {
	return te.equalsEpsilon(this, t, e);
}, te.prototype.toString = function() {
	return `(${this.x}, ${this.y}, ${this.z}, ${this.w})`;
};
const Te = {}, Se = {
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
}, qe = {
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
}, Re = {}, Ie = {
	east: new U(),
	north: new U(),
	up: new U(),
	west: new U(),
	south: new U(),
	down: new U()
};
let Ne = new U(), Ae = new U(), Pe = new U();
Te.localFrameToFixedFrameGenerator = function(t, e) {
	if (!Se.hasOwnProperty(t) || !Se[t].hasOwnProperty(e)) throw new _("firstAxis and secondAxis must be east, north, up, west, south or down.");
	const r = Se[t][e], n = t + e;
	if (M(Re[n])) return Re[n];
	const a = function(n, a, i) {
		if (!M(n)) throw new _("origin is required.");
		if (isNaN(n.x) || isNaN(n.y) || isNaN(n.z)) throw new _("origin has a NaN component");
		if (M(i) || (i = new bt()), U.equalsEpsilon(n, U.ZERO, R.EPSILON14)) U.unpack(qe[t], 0, Ne), U.unpack(qe[e], 0, Ae), U.unpack(qe[r], 0, Pe);
		else if (R.equalsEpsilon(n.x, 0, R.EPSILON14) && R.equalsEpsilon(n.y, 0, R.EPSILON14)) {
			const a = R.sign(n.z);
			U.unpack(qe[t], 0, Ne), "east" !== t && "west" !== t && U.multiplyByScalar(Ne, a, Ne), U.unpack(qe[e], 0, Ae), "east" !== e && "west" !== e && U.multiplyByScalar(Ae, a, Ae), U.unpack(qe[r], 0, Pe), "east" !== r && "west" !== r && U.multiplyByScalar(Pe, a, Pe);
		} else {
			(a = a ?? Ft.default).geodeticSurfaceNormal(n, Ie.up);
			const i = Ie.up, o = Ie.east;
			o.x = -n.y, o.y = n.x, o.z = 0, U.normalize(o, Ie.east), U.cross(i, o, Ie.north), U.multiplyByScalar(Ie.up, -1, Ie.down), U.multiplyByScalar(Ie.east, -1, Ie.west), U.multiplyByScalar(Ie.north, -1, Ie.south), Ne = Ie[t], Ae = Ie[e], Pe = Ie[r];
		}
		return i[0] = Ne.x, i[1] = Ne.y, i[2] = Ne.z, i[3] = 0, i[4] = Ae.x, i[5] = Ae.y, i[6] = Ae.z, i[7] = 0, i[8] = Pe.x, i[9] = Pe.y, i[10] = Pe.z, i[11] = 0, i[12] = n.x, i[13] = n.y, i[14] = n.z, i[15] = 1, i;
	};
	return Re[n] = a, a;
}, Te.eastNorthUpToFixedFrame = Te.localFrameToFixedFrameGenerator("east", "north"), Te.northEastDownToFixedFrame = Te.localFrameToFixedFrameGenerator("north", "east"), Te.northUpEastToFixedFrame = Te.localFrameToFixedFrameGenerator("north", "up"), Te.northWestUpToFixedFrame = Te.localFrameToFixedFrameGenerator("north", "west");
const ve = new te(), Ce = new U(1, 1, 1), Le = new bt();
Te.headingPitchRollToFixedFrame = function(t, e, r, n, a) {
	T.typeOf.object("HeadingPitchRoll", e), n = n ?? Te.eastNorthUpToFixedFrame;
	const i = te.fromHeadingPitchRoll(e, ve), o = bt.fromTranslationQuaternionRotationScale(U.ZERO, i, Ce, Le);
	return a = n(t, r, a), bt.multiply(a, o, a);
};
const We = new bt(), Ue = new et();
Te.headingPitchRollQuaternion = function(t, e, r, n, a) {
	T.typeOf.object("HeadingPitchRoll", e);
	const i = Te.headingPitchRollToFixedFrame(t, e, r, n, We), o = bt.getMatrix3(i, Ue);
	return te.fromRotationMatrix(o, a);
};
const ke = new U(1, 1, 1), Be = new U(), De = new bt(), Fe = new bt(), $e = new et(), Ve = new te();
Te.fixedFrameToHeadingPitchRoll = function(t, e, r, n) {
	T.defined("transform", t), e = e ?? Ft.default, r = r ?? Te.eastNorthUpToFixedFrame, M(n) || (n = new Jt());
	const a = bt.getTranslation(t, Be);
	if (U.equals(a, U.ZERO)) return n.heading = 0, n.pitch = 0, n.roll = 0, n;
	let i = bt.inverseTransformation(r(a, e, De), De), o = bt.setScale(t, ke, Fe);
	o = bt.setTranslation(o, U.ZERO, o), i = bt.multiply(i, o, i);
	let s = te.fromRotationMatrix(bt.getMatrix3(i, $e), Ve);
	return s = te.normalize(s, s), Jt.fromQuaternion(s, n);
};
const Ge = new Z();
Te.pointToWindowCoordinates = function(t, e, r, n) {
	return (n = Te.pointToGLWindowCoordinates(t, e, r, n)).y = 2 * e[5] - n.y, n;
}, Te.pointToGLWindowCoordinates = function(t, e, r, n) {
	if (!M(t)) throw new _("modelViewProjectionMatrix is required.");
	if (!M(e)) throw new _("viewportTransformation is required.");
	if (!M(r)) throw new _("point is required.");
	M(n) || (n = new A());
	const a = Ge;
	return bt.multiplyByVector(t, Z.fromElements(r.x, r.y, r.z, 1, a), a), Z.multiplyByScalar(a, 1 / a.w, a), bt.multiplyByVector(e, a, a), A.fromCartesian4(a, n);
};
const Ze = new U(), Xe = new U(), Ye = new U();
Te.rotationMatrixFromPositionVelocity = function(t, e, r, n) {
	if (!M(t)) throw new _("position is required.");
	if (!M(e)) throw new _("velocity is required.");
	const a = (r ?? Ft.default).geodeticSurfaceNormal(t, Ze);
	let i = U.cross(e, a, Xe);
	U.equalsEpsilon(i, U.ZERO, R.EPSILON6) && (i = U.clone(U.UNIT_X, i));
	const o = U.cross(i, e, Ye);
	return U.normalize(o, o), U.cross(e, o, i), U.negate(i, i), U.normalize(i, i), M(n) || (n = new et()), n[0] = e.x, n[1] = e.y, n[2] = e.z, n[3] = i.x, n[4] = i.y, n[5] = i.z, n[6] = o.x, n[7] = o.y, n[8] = o.z, n;
}, Te.SWIZZLE_3D_TO_2D_MATRIX = Object.freeze(new bt(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
const He = new Wt(), Ke = new U(), Qe = new U(), Je = new et(), tr = new bt(), er = new bt();
Te.basisTo2D = function(t, e, r) {
	if (!M(t)) throw new _("projection is required.");
	if (!M(e)) throw new _("matrix is required.");
	if (!M(r)) throw new _("result is required.");
	const n = bt.getTranslation(e, Qe), a = t.ellipsoid;
	let i;
	if (U.equals(n, U.ZERO)) i = U.clone(U.ZERO, Ke);
	else {
		const e = a.cartesianToCartographic(n, He);
		i = t.project(e, Ke), U.fromElements(i.z, i.x, i.y, i);
	}
	const o = Te.eastNorthUpToFixedFrame(n, a, tr), s = bt.inverseTransformation(o, er), c = bt.getMatrix3(e, Je), u = bt.multiplyByMatrix3(s, c, r);
	return bt.multiply(Te.SWIZZLE_3D_TO_2D_MATRIX, u, r), bt.setTranslation(r, i, r), r;
}, Te.ellipsoidTo2DModelMatrix = function(t, e, r) {
	if (!M(t)) throw new _("projection is required.");
	if (!M(e)) throw new _("center is required.");
	if (!M(r)) throw new _("result is required.");
	const n = t.ellipsoid, a = Te.eastNorthUpToFixedFrame(e, n, tr), i = bt.inverseTransformation(a, er), o = n.cartesianToCartographic(e, He), s = t.project(o, Ke);
	U.fromElements(s.z, s.x, s.y, s);
	const c = bt.fromTranslation(s, tr);
	return bt.multiply(Te.SWIZZLE_3D_TO_2D_MATRIX, i, r), bt.multiply(c, r, r), r;
};
var rr = class t {
	constructor(t, e, r, n) {
		this.west = t ?? 0, this.south = e ?? 0, this.east = r ?? 0, this.north = n ?? 0;
	}
	get width() {
		return t.computeWidth(this);
	}
	get height() {
		return t.computeHeight(this);
	}
	static pack(t, e, r) {
		return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t.west, e[r++] = t.south, e[r++] = t.east, e[r] = t.north, e;
	}
	static unpack(e, r, n) {
		return T.defined("array", e), r = r ?? 0, M(n) || (n = new t()), n.west = e[r++], n.south = e[r++], n.east = e[r++], n.north = e[r], n;
	}
	static computeWidth(t) {
		T.typeOf.object("rectangle", t);
		let e = t.east;
		const r = t.west;
		return e < r && (e += R.TWO_PI), e - r;
	}
	static computeHeight(t) {
		return T.typeOf.object("rectangle", t), t.north - t.south;
	}
	static fromDegrees(e, r, n, a, i) {
		return e = R.toRadians(e ?? 0), r = R.toRadians(r ?? 0), n = R.toRadians(n ?? 0), a = R.toRadians(a ?? 0), M(i) ? (i.west = e, i.south = r, i.east = n, i.north = a, i) : new t(e, r, n, a);
	}
	static fromRadians(e, r, n, a, i) {
		return M(i) ? (i.west = e ?? 0, i.south = r ?? 0, i.east = n ?? 0, i.north = a ?? 0, i) : new t(e, r, n, a);
	}
	static fromCartographicArray(e, r) {
		T.defined("cartographics", e);
		let n = Number.MAX_VALUE, a = -Number.MAX_VALUE, i = Number.MAX_VALUE, o = -Number.MAX_VALUE, s = Number.MAX_VALUE, c = -Number.MAX_VALUE;
		for (let t = 0, u = e.length; t < u; t++) {
			const r = e[t];
			n = Math.min(n, r.longitude), a = Math.max(a, r.longitude), s = Math.min(s, r.latitude), c = Math.max(c, r.latitude);
			const u = r.longitude >= 0 ? r.longitude : r.longitude + R.TWO_PI;
			i = Math.min(i, u), o = Math.max(o, u);
		}
		return a - n > o - i && (n = i, a = o, a > R.PI && (a -= R.TWO_PI), n > R.PI && (n -= R.TWO_PI)), M(r) ? (r.west = n, r.south = s, r.east = a, r.north = c, r) : new t(n, s, a, c);
	}
	static fromCartesianArray(e, r, n) {
		T.defined("cartesians", e), r = r ?? Ft.default;
		let a = Number.MAX_VALUE, i = -Number.MAX_VALUE, o = Number.MAX_VALUE, s = -Number.MAX_VALUE, c = Number.MAX_VALUE, u = -Number.MAX_VALUE;
		for (let t = 0, l = e.length; t < l; t++) {
			const n = r.cartesianToCartographic(e[t]);
			a = Math.min(a, n.longitude), i = Math.max(i, n.longitude), c = Math.min(c, n.latitude), u = Math.max(u, n.latitude);
			const l = n.longitude >= 0 ? n.longitude : n.longitude + R.TWO_PI;
			o = Math.min(o, l), s = Math.max(s, l);
		}
		return i - a > s - o && (a = o, i = s, i > R.PI && (i -= R.TWO_PI), a > R.PI && (a -= R.TWO_PI)), M(n) ? (n.west = a, n.south = c, n.east = i, n.north = u, n) : new t(a, c, i, u);
	}
	static fromBoundingSphere(e, r, n) {
		T.typeOf.object("boundingSphere", e);
		const a = e.center, i = e.radius;
		if (M(r) || (r = Ft.default), M(n) || (n = new t()), U.equals(a, U.ZERO)) return t.clone(t.MAX_VALUE, n), n;
		const o = Te.eastNorthUpToFixedFrame(a, r, nr), s = bt.multiplyByPointAsVector(o, U.UNIT_X, ar);
		U.normalize(s, s);
		const c = bt.multiplyByPointAsVector(o, U.UNIT_Y, ir);
		U.normalize(c, c), U.multiplyByScalar(c, i, c), U.multiplyByScalar(s, i, s);
		const u = U.negate(c, sr), l = U.negate(s, or), h = cr;
		let f = h[0];
		return U.add(a, c, f), f = h[1], U.add(a, l, f), f = h[2], U.add(a, u, f), f = h[3], U.add(a, s, f), h[4] = a, t.fromCartesianArray(h, r, n);
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r.west = e.west, r.south = e.south, r.east = e.east, r.north = e.north, r) : new t(e.west, e.south, e.east, e.north);
	}
	static equalsEpsilon(t, e, r) {
		return r = r ?? 0, t === e || M(t) && M(e) && Math.abs(t.west - e.west) <= r && Math.abs(t.south - e.south) <= r && Math.abs(t.east - e.east) <= r && Math.abs(t.north - e.north) <= r;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t.west === e.west && t.south === e.south && t.east === e.east && t.north === e.north;
	}
	equalsEpsilon(e, r) {
		return t.equalsEpsilon(this, e, r);
	}
	static _validate(t) {
		T.typeOf.object("rectangle", t);
		const e = t.north;
		T.typeOf.number.greaterThanOrEquals("north", e, -R.PI_OVER_TWO), T.typeOf.number.lessThanOrEquals("north", e, R.PI_OVER_TWO);
		const r = t.south;
		T.typeOf.number.greaterThanOrEquals("south", r, -R.PI_OVER_TWO), T.typeOf.number.lessThanOrEquals("south", r, R.PI_OVER_TWO);
		const n = t.west;
		T.typeOf.number.greaterThanOrEquals("west", n, -Math.PI), T.typeOf.number.lessThanOrEquals("west", n, Math.PI);
		const a = t.east;
		T.typeOf.number.greaterThanOrEquals("east", a, -Math.PI), T.typeOf.number.lessThanOrEquals("east", a, Math.PI);
	}
	static southwest(t, e) {
		return T.typeOf.object("rectangle", t), M(e) ? (e.longitude = t.west, e.latitude = t.south, e.height = 0, e) : new Wt(t.west, t.south);
	}
	static northwest(t, e) {
		return T.typeOf.object("rectangle", t), M(e) ? (e.longitude = t.west, e.latitude = t.north, e.height = 0, e) : new Wt(t.west, t.north);
	}
	static northeast(t, e) {
		return T.typeOf.object("rectangle", t), M(e) ? (e.longitude = t.east, e.latitude = t.north, e.height = 0, e) : new Wt(t.east, t.north);
	}
	static southeast(t, e) {
		return T.typeOf.object("rectangle", t), M(e) ? (e.longitude = t.east, e.latitude = t.south, e.height = 0, e) : new Wt(t.east, t.south);
	}
	static center(t, e) {
		T.typeOf.object("rectangle", t);
		let r = t.east;
		const n = t.west;
		r < n && (r += R.TWO_PI);
		const a = R.negativePiToPi(.5 * (n + r)), i = .5 * (t.south + t.north);
		return M(e) ? (e.longitude = a, e.latitude = i, e.height = 0, e) : new Wt(a, i);
	}
	static intersection(e, r, n) {
		T.typeOf.object("rectangle", e), T.typeOf.object("otherRectangle", r);
		let a = e.east, i = e.west, o = r.east, s = r.west;
		a < i && o > 0 ? a += R.TWO_PI : o < s && a > 0 && (o += R.TWO_PI), a < i && s < 0 ? s += R.TWO_PI : o < s && i < 0 && (i += R.TWO_PI);
		let c = R.negativePiToPi(Math.max(i, s));
		const u = R.negativePiToPi(Math.min(a, o));
		if (c === R.PI && u < R.PI && (c = -R.PI), (e.west < e.east || r.west < r.east) && u <= c) return;
		const l = Math.max(e.south, r.south), h = Math.min(e.north, r.north);
		return l >= h ? void 0 : M(n) ? (n.west = c, n.south = l, n.east = u, n.north = h, n) : new t(c, l, u, h);
	}
	static simpleIntersection(e, r, n) {
		T.typeOf.object("rectangle", e), T.typeOf.object("otherRectangle", r);
		const a = Math.max(e.west, r.west), i = Math.max(e.south, r.south), o = Math.min(e.east, r.east), s = Math.min(e.north, r.north);
		if (!(i >= s || a >= o)) return M(n) ? (n.west = a, n.south = i, n.east = o, n.north = s, n) : new t(a, i, o, s);
	}
	static union(e, r, n) {
		T.typeOf.object("rectangle", e), T.typeOf.object("otherRectangle", r), M(n) || (n = new t());
		let a = e.east, i = e.west, o = r.east, s = r.west;
		a < i && o > 0 ? a += R.TWO_PI : o < s && a > 0 && (o += R.TWO_PI), a < i && s < 0 ? s += R.TWO_PI : o < s && i < 0 && (i += R.TWO_PI);
		const c = R.negativePiToPi(Math.min(i, s)), u = R.negativePiToPi(Math.max(a, o));
		return n.west = c, n.south = Math.min(e.south, r.south), n.east = u, n.north = Math.max(e.north, r.north), n;
	}
	static expand(e, r, n) {
		return T.typeOf.object("rectangle", e), T.typeOf.object("cartographic", r), M(n) || (n = new t()), n.west = Math.min(e.west, r.longitude), n.south = Math.min(e.south, r.latitude), n.east = Math.max(e.east, r.longitude), n.north = Math.max(e.north, r.latitude), n;
	}
	static contains(t, e) {
		T.typeOf.object("rectangle", t), T.typeOf.object("cartographic", e);
		let r = e.longitude;
		const n = e.latitude, a = t.west;
		let i = t.east;
		return i < a && (i += R.TWO_PI, r < 0 && (r += R.TWO_PI)), (r > a || R.equalsEpsilon(r, a, R.EPSILON14)) && (r < i || R.equalsEpsilon(r, i, R.EPSILON14)) && n >= t.south && n <= t.north;
	}
	static subsample(e, r, n, a) {
		T.typeOf.object("rectangle", e), r = r ?? Ft.default, n = n ?? 0, M(a) || (a = []);
		let i = 0;
		const o = e.north, s = e.south, c = e.east, u = e.west, l = ur;
		l.height = n, l.longitude = u, l.latitude = o, a[i] = r.cartographicToCartesian(l, a[i]), i++, l.longitude = c, a[i] = r.cartographicToCartesian(l, a[i]), i++, l.latitude = s, a[i] = r.cartographicToCartesian(l, a[i]), i++, l.longitude = u, a[i] = r.cartographicToCartesian(l, a[i]), i++, l.latitude = o < 0 ? o : s > 0 ? s : 0;
		for (let h = 1; h < 8; ++h) l.longitude = -Math.PI + h * R.PI_OVER_TWO, t.contains(e, l) && (a[i] = r.cartographicToCartesian(l, a[i]), i++);
		return 0 === l.latitude && (l.longitude = u, a[i] = r.cartographicToCartesian(l, a[i]), i++, l.longitude = c, a[i] = r.cartographicToCartesian(l, a[i]), i++), a.length = i, a;
	}
	static subsection(e, r, n, a, i, o) {
		if (T.typeOf.object("rectangle", e), T.typeOf.number.greaterThanOrEquals("westLerp", r, 0), T.typeOf.number.lessThanOrEquals("westLerp", r, 1), T.typeOf.number.greaterThanOrEquals("southLerp", n, 0), T.typeOf.number.lessThanOrEquals("southLerp", n, 1), T.typeOf.number.greaterThanOrEquals("eastLerp", a, 0), T.typeOf.number.lessThanOrEquals("eastLerp", a, 1), T.typeOf.number.greaterThanOrEquals("northLerp", i, 0), T.typeOf.number.lessThanOrEquals("northLerp", i, 1), T.typeOf.number.lessThanOrEquals("westLerp", r, a), T.typeOf.number.lessThanOrEquals("southLerp", n, i), M(o) || (o = new t()), e.west <= e.east) {
			const t = e.east - e.west;
			o.west = e.west + r * t, o.east = e.west + a * t;
		} else {
			const t = R.TWO_PI + e.east - e.west;
			o.west = R.negativePiToPi(e.west + r * t), o.east = R.negativePiToPi(e.west + a * t);
		}
		const s = e.north - e.south;
		return o.south = e.south + n * s, o.north = e.south + i * s, 1 === r && (o.west = e.east), 1 === a && (o.east = e.east), 1 === n && (o.south = e.north), 1 === i && (o.north = e.north), o;
	}
};
rr.packedLength = 4;
const nr = new bt(), ar = new U(), ir = new U(), or = new U(), sr = new U(), cr = new Array(5);
for (let yn = 0; yn < cr.length; ++yn) cr[yn] = new U();
const ur = new Wt();
rr.MAX_VALUE = Object.freeze(new rr(-Math.PI, -R.PI_OVER_TWO, Math.PI, R.PI_OVER_TWO));
const lr = new class {
	constructor(t) {
		this._ellipsoid = t ?? Ft.default, this._semimajorAxis = this._ellipsoid.maximumRadius, this._oneOverSemimajorAxis = 1 / this._semimajorAxis;
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	project(t, e) {
		const r = this._semimajorAxis, n = t.longitude * r, a = t.latitude * r, i = t.height;
		return M(e) ? (e.x = n, e.y = a, e.z = i, e) : new U(n, a, i);
	}
	unproject(t, e) {
		if (!M(t)) throw new _("cartesian is required");
		const r = this._oneOverSemimajorAxis, n = t.x * r, a = t.y * r, i = t.z;
		return M(e) ? (e.longitude = n, e.latitude = a, e.height = i, e) : new Wt(n, a, i);
	}
}(), hr = new Wt(), fr = new Wt();
var yr = class t {
	constructor(t, e, r, n) {
		this.x = t ?? 0, this.y = e ?? 0, this.width = r ?? 0, this.height = n ?? 0;
	}
	static pack(t, e, r) {
		return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r++] = t.y, e[r++] = t.width, e[r] = t.height, e;
	}
	static unpack(e, r, n) {
		return T.defined("array", e), r = r ?? 0, M(n) || (n = new t()), n.x = e[r++], n.y = e[r++], n.width = e[r++], n.height = e[r], n;
	}
	static fromPoints(e, r) {
		if (M(r) || (r = new t()), !M(e) || 0 === e.length) return r.x = 0, r.y = 0, r.width = 0, r.height = 0, r;
		const n = e.length;
		let a = e[0].x, i = e[0].y, o = e[0].x, s = e[0].y;
		for (let t = 1; t < n; t++) {
			const r = e[t], n = r.x, c = r.y;
			a = Math.min(n, a), o = Math.max(n, o), i = Math.min(c, i), s = Math.max(c, s);
		}
		return r.x = a, r.y = i, r.width = o - a, r.height = s - i, r;
	}
	static fromRectangle(e, r, n) {
		if (M(n) || (n = new t()), !M(e)) return n.x = 0, n.y = 0, n.width = 0, n.height = 0, n;
		lr._ellipsoid = Ft.default;
		const a = (r = r ?? lr).project(rr.southwest(e, hr)), i = r.project(rr.northeast(e, fr));
		return A.subtract(i, a, i), n.x = a.x, n.y = a.y, n.width = i.x, n.height = i.y, n;
	}
	static clone(e, r) {
		if (M(e)) return M(r) ? (r.x = e.x, r.y = e.y, r.width = e.width, r.height = e.height, r) : new t(e.x, e.y, e.width, e.height);
	}
	static union(e, r, n) {
		T.typeOf.object("left", e), T.typeOf.object("right", r), M(n) || (n = new t());
		const a = Math.min(e.x, r.x), i = Math.min(e.y, r.y), o = Math.max(e.x + e.width, r.x + r.width), s = Math.max(e.y + e.height, r.y + r.height);
		return n.x = a, n.y = i, n.width = o - a, n.height = s - i, n;
	}
	static expand(e, r, n) {
		T.typeOf.object("rectangle", e), T.typeOf.object("point", r), n = t.clone(e, n);
		const a = r.x - n.x, i = r.y - n.y;
		return a > n.width ? n.width = a : a < 0 && (n.width -= a, n.x = r.x), i > n.height ? n.height = i : i < 0 && (n.height -= i, n.y = r.y), n;
	}
	static intersect(t, e) {
		T.typeOf.object("left", t), T.typeOf.object("right", e);
		const r = t.x, n = t.y, a = e.x, i = e.y;
		return r > a + e.width || r + t.width < a || n + t.height < i || n > i + e.height ? Pt.OUTSIDE : Pt.INTERSECTING;
	}
	static equals(t, e) {
		return t === e || M(t) && M(e) && t.x === e.x && t.y === e.y && t.width === e.width && t.height === e.height;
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
yr.packedLength = 4;
const pr = new U(), mr = new U(), dr = new bt(), wr = new Z(), Or = new U();
var br = class t {
	constructor(t, e) {
		if (T.typeOf.object("normal", t), !R.equalsEpsilon(U.magnitude(t), 1, R.EPSILON6)) throw new _("normal must be normalized.");
		T.typeOf.number("distance", e), this.normal = U.clone(t), this.distance = e;
	}
	static fromPointNormal(e, r, n) {
		if (T.typeOf.object("point", e), T.typeOf.object("normal", r), !R.equalsEpsilon(U.magnitude(r), 1, R.EPSILON6)) throw new _("normal must be normalized.");
		const a = -U.dot(r, e);
		return M(n) ? (U.clone(r, n.normal), n.distance = a, n) : new t(r, a);
	}
	static fromCartesian4(e, r) {
		T.typeOf.object("coefficients", e);
		const n = U.fromCartesian4(e, pr), a = e.w;
		if (!R.equalsEpsilon(U.magnitude(n), 1, R.EPSILON6)) throw new _("normal must be normalized.");
		return M(r) ? (U.clone(n, r.normal), r.distance = a, r) : new t(n, a);
	}
	static getPointDistance(t, e) {
		return T.typeOf.object("plane", t), T.typeOf.object("point", e), U.dot(t.normal, e) + t.distance;
	}
	static projectPointOntoPlane(e, r, n) {
		T.typeOf.object("plane", e), T.typeOf.object("point", r), M(n) || (n = new U());
		const a = t.getPointDistance(e, r), i = U.multiplyByScalar(e.normal, a, mr);
		return U.subtract(r, i, n);
	}
	static transform(e, r, n) {
		T.typeOf.object("plane", e), T.typeOf.object("transform", r);
		const a = e.normal, i = e.distance, o = bt.inverseTranspose(r, dr);
		let s = Z.fromElements(a.x, a.y, a.z, i, wr);
		s = bt.multiplyByVector(o, s, s);
		const c = U.fromCartesian4(s, Or);
		return s = Z.divideByScalar(s, U.magnitude(c), s), t.fromCartesian4(s, n);
	}
	static clone(e, r) {
		return T.typeOf.object("plane", e), M(r) ? (U.clone(e.normal, r.normal), r.distance = e.distance, r) : new t(e.normal, e.distance);
	}
	static equals(t, e) {
		return T.typeOf.object("left", t), T.typeOf.object("right", e), t.distance === e.distance && U.equals(t.normal, e.normal);
	}
};
br.ORIGIN_XY_PLANE = Object.freeze(new br(U.UNIT_Z, 0)), br.ORIGIN_YZ_PLANE = Object.freeze(new br(U.UNIT_X, 0)), br.ORIGIN_ZX_PLANE = Object.freeze(new br(U.UNIT_Y, 0));
const gr = [
	new U(),
	new U(),
	new U()
];
U.clone(U.UNIT_X, gr[0]), U.clone(U.UNIT_Y, gr[1]), U.clone(U.UNIT_Z, gr[2]);
const xr = new U(), jr = new U(), Er = new br(new U(1, 0, 0), 0);
var zr = class t {
	constructor(t) {
		this.planes = t ?? [];
	}
	static fromBoundingSphere(e, r) {
		if (!M(e)) throw new _("boundingSphere is required.");
		M(r) || (r = new t());
		const n = gr.length, a = r.planes;
		a.length = 2 * n;
		const i = e.center, o = e.radius;
		let s = 0;
		for (let t = 0; t < n; ++t) {
			const e = gr[t];
			let r = a[s], n = a[s + 1];
			M(r) || (r = a[s] = new Z()), M(n) || (n = a[s + 1] = new Z()), U.multiplyByScalar(e, -o, xr), U.add(i, xr, xr), r.x = e.x, r.y = e.y, r.z = e.z, r.w = -U.dot(e, xr), U.multiplyByScalar(e, o, xr), U.add(i, xr, xr), n.x = -e.x, n.y = -e.y, n.z = -e.z, n.w = -U.dot(U.negate(e, jr), xr), s += 2;
		}
		return r;
	}
	computeVisibility(t) {
		if (!M(t)) throw new _("boundingVolume is required.");
		const e = this.planes;
		let r = !1;
		for (let n = 0, a = e.length; n < a; ++n) {
			const a = t.intersectPlane(br.fromCartesian4(e[n], Er));
			if (a === Pt.OUTSIDE) return Pt.OUTSIDE;
			a === Pt.INTERSECTING && (r = !0);
		}
		return r ? Pt.INTERSECTING : Pt.INSIDE;
	}
	computeVisibilityWithPlaneMask(e, r) {
		if (!M(e)) throw new _("boundingVolume is required.");
		if (!M(r)) throw new _("parentPlaneMask is required.");
		if (r === t.MASK_OUTSIDE || r === t.MASK_INSIDE) return r;
		let n = t.MASK_INSIDE;
		const a = this.planes;
		for (let i = 0, o = a.length; i < o; ++i) {
			const o = i < 31 ? 1 << i : 0;
			if (i < 31 && 0 === (r & o)) continue;
			const s = e.intersectPlane(br.fromCartesian4(a[i], Er));
			if (s === Pt.OUTSIDE) return t.MASK_OUTSIDE;
			s === Pt.INTERSECTING && (n |= o);
		}
		return n;
	}
};
function Mr(t) {
	t = t ?? mt.EMPTY_OBJECT, this.left = t.left, this._left = void 0, this.right = t.right, this._right = void 0, this.top = t.top, this._top = void 0, this.bottom = t.bottom, this._bottom = void 0, this.near = t.near ?? 1, this._near = this.near, this.far = t.far ?? 5e8, this._far = this.far, this._cullingVolume = new zr(), this._orthographicMatrix = new bt();
}
function _r(t) {
	if (!(M(t.right) && M(t.left) && M(t.top) && M(t.bottom) && M(t.near) && M(t.far))) throw new _("right, left, top, bottom, near, or far parameters are not set.");
	if (t.top !== t._top || t.bottom !== t._bottom || t.left !== t._left || t.right !== t._right || t.near !== t._near || t.far !== t._far) {
		if (t.left > t.right) throw new _("right must be greater than left.");
		if (t.bottom > t.top) throw new _("top must be greater than bottom.");
		if (t.near <= 0 || t.near > t.far) throw new _("near must be greater than zero and less than far.");
		t._left = t.left, t._right = t.right, t._top = t.top, t._bottom = t.bottom, t._near = t.near, t._far = t.far, t._orthographicMatrix = bt.computeOrthographicOffCenter(t.left, t.right, t.bottom, t.top, t.near, t.far, t._orthographicMatrix);
	}
}
zr.MASK_OUTSIDE = 4294967295, zr.MASK_INSIDE = 0, zr.MASK_INDETERMINATE = 2147483647, Object.defineProperties(Mr.prototype, { projectionMatrix: { get: function() {
	return _r(this), this._orthographicMatrix;
} } });
const Tr = new U(), Sr = new U(), qr = new U(), Rr = new U();
function Ir(t) {
	t = t ?? mt.EMPTY_OBJECT, this._offCenterFrustum = new Mr(), this.width = t.width, this._width = void 0, this.aspectRatio = t.aspectRatio, this._aspectRatio = void 0, this.near = t.near ?? 1, this._near = this.near, this.far = t.far ?? 5e8, this._far = this.far;
}
function Nr(t) {
	if (!(M(t.width) && M(t.aspectRatio) && M(t.near) && M(t.far))) throw new _("width, aspectRatio, near, or far parameters are not set.");
	const e = t._offCenterFrustum;
	if (t.width !== t._width || t.aspectRatio !== t._aspectRatio || t.near !== t._near || t.far !== t._far) {
		if (t.aspectRatio < 0) throw new _("aspectRatio must be positive.");
		if (t.near < 0 || t.near > t.far) throw new _("near must be greater than zero and less than far.");
		t._aspectRatio = t.aspectRatio, t._width = t.width, t._near = t.near, t._far = t.far;
		const r = 1 / t.aspectRatio;
		e.right = .5 * t.width, e.left = -e.right, e.top = r * e.right, e.bottom = -e.top, e.near = t.near, e.far = t.far;
	}
}
Mr.prototype.computeCullingVolume = function(t, e, r) {
	if (!M(t)) throw new _("position is required.");
	if (!M(e)) throw new _("direction is required.");
	if (!M(r)) throw new _("up is required.");
	const n = this._cullingVolume.planes, a = this.top, i = this.bottom, o = this.right, s = this.left, c = this.near, u = this.far, l = U.cross(e, r, Tr);
	U.normalize(l, l);
	const h = Sr;
	U.multiplyByScalar(e, c, h), U.add(t, h, h);
	const f = qr;
	U.multiplyByScalar(l, s, f), U.add(h, f, f);
	let y = n[0];
	return M(y) || (y = n[0] = new Z()), y.x = l.x, y.y = l.y, y.z = l.z, y.w = -U.dot(l, f), U.multiplyByScalar(l, o, f), U.add(h, f, f), y = n[1], M(y) || (y = n[1] = new Z()), y.x = -l.x, y.y = -l.y, y.z = -l.z, y.w = -U.dot(U.negate(l, Rr), f), U.multiplyByScalar(r, i, f), U.add(h, f, f), y = n[2], M(y) || (y = n[2] = new Z()), y.x = r.x, y.y = r.y, y.z = r.z, y.w = -U.dot(r, f), U.multiplyByScalar(r, a, f), U.add(h, f, f), y = n[3], M(y) || (y = n[3] = new Z()), y.x = -r.x, y.y = -r.y, y.z = -r.z, y.w = -U.dot(U.negate(r, Rr), f), y = n[4], M(y) || (y = n[4] = new Z()), y.x = e.x, y.y = e.y, y.z = e.z, y.w = -U.dot(e, h), U.multiplyByScalar(e, u, f), U.add(t, f, f), y = n[5], M(y) || (y = n[5] = new Z()), y.x = -e.x, y.y = -e.y, y.z = -e.z, y.w = -U.dot(U.negate(e, Rr), f), this._cullingVolume;
}, Mr.prototype.getPixelDimensions = function(t, e, r, n, a) {
	if (_r(this), !M(t) || !M(e)) throw new _("Both drawingBufferWidth and drawingBufferHeight are required.");
	if (t <= 0) throw new _("drawingBufferWidth must be greater than zero.");
	if (e <= 0) throw new _("drawingBufferHeight must be greater than zero.");
	if (!M(r)) throw new _("distance is required.");
	if (!M(n)) throw new _("pixelRatio is required.");
	if (n <= 0) throw new _("pixelRatio must be greater than zero.");
	if (!M(a)) throw new _("A result object is required.");
	const i = n * (this.right - this.left) / t, o = n * (this.top - this.bottom) / e;
	return a.x = i, a.y = o, a;
}, Mr.prototype.clone = function(t) {
	return M(t) || (t = new Mr()), t.left = this.left, t.right = this.right, t.top = this.top, t.bottom = this.bottom, t.near = this.near, t.far = this.far, t._left = void 0, t._right = void 0, t._top = void 0, t._bottom = void 0, t._near = void 0, t._far = void 0, t;
}, Mr.prototype.equals = function(t) {
	return M(t) && t instanceof Mr && this.right === t.right && this.left === t.left && this.top === t.top && this.bottom === t.bottom && this.near === t.near && this.far === t.far;
}, Mr.prototype.equalsEpsilon = function(t, e, r) {
	return t === this || M(t) && t instanceof Mr && R.equalsEpsilon(this.right, t.right, e, r) && R.equalsEpsilon(this.left, t.left, e, r) && R.equalsEpsilon(this.top, t.top, e, r) && R.equalsEpsilon(this.bottom, t.bottom, e, r) && R.equalsEpsilon(this.near, t.near, e, r) && R.equalsEpsilon(this.far, t.far, e, r);
}, Ir.packedLength = 4, Ir.pack = function(t, e, r) {
	return T.typeOf.object("value", t), T.defined("array", e), r = r ?? 0, e[r++] = t.width, e[r++] = t.aspectRatio, e[r++] = t.near, e[r] = t.far, e;
}, Ir.unpack = function(t, e, r) {
	return T.defined("array", t), e = e ?? 0, M(r) || (r = new Ir()), r.width = t[e++], r.aspectRatio = t[e++], r.near = t[e++], r.far = t[e], r;
}, Object.defineProperties(Ir.prototype, {
	projectionMatrix: { get: function() {
		return Nr(this), this._offCenterFrustum.projectionMatrix;
	} },
	offCenterFrustum: { get: function() {
		return Nr(this), this._offCenterFrustum;
	} }
}), Ir.prototype.computeCullingVolume = function(t, e, r) {
	return Nr(this), this._offCenterFrustum.computeCullingVolume(t, e, r);
}, Ir.prototype.getPixelDimensions = function(t, e, r, n, a) {
	return Nr(this), this._offCenterFrustum.getPixelDimensions(t, e, r, n, a);
}, Ir.prototype.clone = function(t) {
	return M(t) || (t = new Ir()), t.aspectRatio = this.aspectRatio, t.width = this.width, t.near = this.near, t.far = this.far, t._aspectRatio = void 0, t._width = void 0, t._near = void 0, t._far = void 0, this._offCenterFrustum.clone(t._offCenterFrustum), t;
}, Ir.prototype.equals = function(t) {
	return !!(M(t) && t instanceof Ir) && (Nr(this), Nr(t), this.width === t.width && this.aspectRatio === t.aspectRatio && this._offCenterFrustum.equals(t._offCenterFrustum));
}, Ir.prototype.equalsEpsilon = function(t, e, r) {
	return !!(M(t) && t instanceof Ir) && (Nr(this), Nr(t), R.equalsEpsilon(this.width, t.width, e, r) && R.equalsEpsilon(this.aspectRatio, t.aspectRatio, e, r) && this._offCenterFrustum.equalsEpsilon(t._offCenterFrustum, e, r));
};
var Ar = class t {
	constructor(t) {
		this._ellipsoid = t ?? Ft.WGS84, this._semimajorAxis = this._ellipsoid.maximumRadius, this._oneOverSemimajorAxis = 1 / this._semimajorAxis;
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	static mercatorAngleToGeodeticLatitude(t) {
		return R.PI_OVER_TWO - 2 * Math.atan(Math.exp(-t));
	}
	static geodeticLatitudeToMercatorAngle(e) {
		e > t.MaximumLatitude ? e = t.MaximumLatitude : e < -t.MaximumLatitude && (e = -t.MaximumLatitude);
		const r = Math.sin(e);
		return .5 * Math.log((1 + r) / (1 - r));
	}
	project(e, r) {
		const n = this._semimajorAxis, a = e.longitude * n, i = t.geodeticLatitudeToMercatorAngle(e.latitude) * n, o = e.height;
		return M(r) ? (r.x = a, r.y = i, r.z = o, r) : new U(a, i, o);
	}
	unproject(e, r) {
		if (!M(e)) throw new _("cartesian is required");
		const n = this._oneOverSemimajorAxis, a = e.x * n, i = t.mercatorAngleToGeodeticLatitude(e.y * n), o = e.z;
		return M(r) ? (r.longitude = a, r.latitude = i, r.height = o, r) : new Wt(a, i, o);
	}
};
Ar.MaximumLatitude = Ar.mercatorAngleToGeodeticLatitude(Math.PI);
const Pr = {
	MORPHING: 0,
	COLUMBUS_VIEW: 1,
	SCENE2D: 2,
	SCENE3D: 3,
	getMorphTime: function(t) {
		return t === Pr.SCENE3D ? 1 : t !== Pr.MORPHING ? 0 : void 0;
	}
};
Object.freeze(Pr);
const vr = {}, Cr = new Z(0, 0, 0, 1);
let Lr = new Z();
const Wr = new yr(), Ur = new A(), kr = new A();
vr.worldToWindowCoordinates = function(t, e, r) {
	return vr.worldWithEyeOffsetToWindowCoordinates(t, e, U.ZERO, r);
};
const Br = new Z(), Dr = new U();
function Fr(t, e, r, n) {
	const a = r.viewMatrix, i = bt.multiplyByVector(a, Z.fromElements(t.x, t.y, t.z, 1, Br), Br), o = U.multiplyComponents(e, U.normalize(i, Dr), Dr);
	return i.x += e.x + o.x, i.y += e.y + o.y, i.z += o.z, bt.multiplyByVector(r.frustum.projectionMatrix, i, n);
}
const $r = new Wt(Math.PI, R.PI_OVER_TWO), Vr = new U(), Gr = new U();
vr.worldWithEyeOffsetToWindowCoordinates = function(t, e, r, n) {
	if (!M(t)) throw new _("scene is required.");
	if (!M(e)) throw new _("position is required.");
	const a = t.frameState, i = vr.computeActualEllipsoidPosition(a, e, Cr);
	if (!M(i)) return;
	const o = t.canvas, s = Wr;
	s.x = 0, s.y = 0, s.width = o.clientWidth, s.height = o.clientHeight;
	const c = t.camera;
	let u = !1;
	if (a.mode === Pr.SCENE2D) {
		const e = t.mapProjection, a = $r, l = e.project(a, Vr), h = U.clone(c.position, Gr), f = c.frustum.clone(), y = bt.computeViewportTransformation(s, 0, 1, new bt()), p = c.frustum.projectionMatrix, m = c.positionWC.y, d = U.fromElements(R.sign(m) * l.x - m, 0, -c.positionWC.x), w = Te.pointToGLWindowCoordinates(p, y, d);
		if (0 === m || w.x <= 0 || w.x >= o.clientWidth) u = !0;
		else {
			if (w.x > .5 * o.clientWidth) {
				s.width = w.x, c.frustum.right = l.x - m, Lr = Fr(i, r, c, Lr), vr.clipToGLWindowCoordinates(s, Lr, Ur), s.x += w.x, c.position.x = -c.position.x;
				const t = c.frustum.right;
				c.frustum.right = -c.frustum.left, c.frustum.left = -t, Lr = Fr(i, r, c, Lr), vr.clipToGLWindowCoordinates(s, Lr, kr);
			} else {
				s.x += w.x, s.width -= w.x, c.frustum.left = -l.x - m, Lr = Fr(i, r, c, Lr), vr.clipToGLWindowCoordinates(s, Lr, Ur), s.x = s.x - s.width, c.position.x = -c.position.x;
				const t = c.frustum.left;
				c.frustum.left = -c.frustum.right, c.frustum.right = -t, Lr = Fr(i, r, c, Lr), vr.clipToGLWindowCoordinates(s, Lr, kr);
			}
			U.clone(h, c.position), c.frustum = f.clone(), ((n = A.clone(Ur, n)).x < 0 || n.x > o.clientWidth) && (n.x = kr.x);
		}
	}
	if (a.mode !== Pr.SCENE2D || u) {
		if (Lr = Fr(i, r, c, Lr), Lr.z < 0 && !(c.frustum instanceof Ir) && !(c.frustum instanceof Mr)) return;
		n = vr.clipToGLWindowCoordinates(s, Lr, n);
	}
	return n.y = o.clientHeight - n.y, n;
}, vr.worldToDrawingBufferCoordinates = function(t, e, r) {
	if (M(r = vr.worldToWindowCoordinates(t, e, r))) return vr.transformWindowToDrawingBuffer(t, r, r);
};
const Zr = new U(), Xr = new Wt();
vr.computeActualEllipsoidPosition = function(t, e, r) {
	const n = t.mode;
	if (n === Pr.SCENE3D) return U.clone(e, r);
	const a = t.mapProjection, i = a.ellipsoid.cartesianToCartographic(e, Xr);
	if (!M(i)) return;
	if (a.project(i, Zr), n === Pr.COLUMBUS_VIEW) return U.fromElements(Zr.z, Zr.x, Zr.y, r);
	if (n === Pr.SCENE2D) return U.fromElements(0, Zr.x, Zr.y, r);
	const o = t.morphTime;
	return U.fromElements(R.lerp(Zr.z, e.x, o), R.lerp(Zr.x, e.y, o), R.lerp(Zr.y, e.z, o), r);
};
const Yr = new U(), Hr = new U(), Kr = new bt();
vr.clipToGLWindowCoordinates = function(t, e, r) {
	return U.divideByScalar(e, e.w, Yr), bt.computeViewportTransformation(t, 0, 1, Kr), bt.multiplyByPoint(Kr, Yr, Hr), A.fromCartesian3(Hr, r);
}, vr.transformWindowToDrawingBuffer = function(t, e, r) {
	const n = t.canvas, a = t.drawingBufferWidth / n.clientWidth, i = t.drawingBufferHeight / n.clientHeight;
	return A.fromElements(e.x * a, e.y * i, r);
};
const Qr = new Z(), Jr = new Z();
vr.drawingBufferToWorldCoordinates = function(t, e, r, n) {
	const a = t.context.uniformState, i = a.currentFrustum, o = i.x, s = i.y;
	if (t.frameState.useLogDepth) {
		const t = r * a.log2FarDepthFromNearPlusOne;
		r = s * (1 - o / (Math.pow(2, t) - 1 + o)) / (s - o);
	}
	const c = t.view.passState.viewport, u = Z.clone(Z.UNIT_W, Qr);
	let l;
	u.x = (e.x - c.x) / c.width * 2 - 1, u.y = (e.y - c.y) / c.height * 2 - 1, u.z = 2 * r - 1, u.w = 1;
	let h = t.camera.frustum;
	if (M(h.fovy)) {
		l = bt.multiplyByVector(a.inverseViewProjection, u, Jr);
		const t = 1 / l.w;
		U.multiplyByScalar(l, t, l);
	} else {
		const t = h.offCenterFrustum;
		M(t) && (h = t), l = Jr, l.x = .5 * (u.x * (h.right - h.left) + h.left + h.right), l.y = .5 * (u.y * (h.top - h.bottom) + h.bottom + h.top), l.z = .5 * (u.z * (o - s) - o - s), l.w = 1, l = bt.multiplyByVector(a.inverseView, l, l);
	}
	return U.fromCartesian4(l, n);
};
const tn = new U();
vr.actualEllipsoidPositionToCartographic = function(t, e, r) {
	if (!M(t)) throw new _("frameState is required.");
	if (!M(e)) throw new _("position is required.");
	if (t.mode === Pr.SCENE3D) return t.mapProjection.ellipsoid.cartesianToCartographic(e, r);
	const n = U.fromElements(e.y, e.z, e.x, tn);
	return t.mapProjection.unproject(n, r);
};
var en = class t {
	_lng = 0;
	_lat = 0;
	_alt = 0;
	_heading = 0;
	_pitch = 0;
	_roll = 0;
	_zoom = -1;
	constructor(t, e, r, n, a, i, o) {
		this._lng = t || 0, this._lat = e || 0, this._alt = r || 0, this._heading = n || 0, this._pitch = a || 0, this._roll = i || 0, this._zoom = o || -1;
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
		return t ? U.fromDegrees(t.lng, t.lat, t.alt, Ft.WGS84) : U.ZERO;
	}
	distance(e) {
		return e && e instanceof t ? U.distance(this.transformWGS84ToCartesian(this), this.transformWGS84ToCartesian(e)) : 0;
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
		const t = this.heading?.toFixed(1), e = this.pitch?.toFixed(1), r = this.roll?.toFixed(1);
		return `${this.getZoomString()}经度:${this.lng.toFixed(3)}° 纬度:${this.lat.toFixed(3)}° 高度:${this.alt.toFixed(2)}米 航向角:${t}° 视角:${e}° 翻转角:${r}°`;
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
		let r = new t();
		return Array.isArray(e) && (r.lng = e[0] || 0, r.lat = e[1] || 0, r.alt = e[2] || 0, r.heading = e[3] || 0, r.pitch = e[4] || 0, r.roll = e[5] || 0, r.zoom = e[6] || -1), r;
	}
	static fromString(e) {
		let r = new t();
		if (e) {
			const t = e.split(",").map((t, e, r) => Number(t));
			r = this.fromArray(t);
		}
		return r;
	}
	static fromObject(e) {
		return new t(e.lng, e.lat, e.alt, e.heading, e.pitch, e.roll, e.zoom);
	}
	static fromObject2(e) {
		return new t(e._lng, e._lat, e._alt, e._heading, e._pitch, e._roll, e._zoom);
	}
	static deserialize(e) {
		let r = new t(), n = JSON.parse(e);
		return n && (r.lng = n.lng || 0, r.lat = n.lat || 0, r.alt = n.alt || 0, r.heading = n.heading || 0, r.pitch = n.pitch || 0, r.roll = n.roll || 0, r.zoom = n.zoom || -1), r;
	}
};
const rn = new Ar();
var nn = class {
	static transformCartesianToCartographic(t) {
		return Ft.WGS84.cartesianToCartographic(t);
	}
	static transformCartesianToWGS84(t) {
		if (t) {
			let e = Ft.WGS84.cartesianToCartographic(t);
			return new en(R.toDegrees(e?.longitude || 0), R.toDegrees(e?.latitude || 0), e?.height || 0);
		}
		return new en(0, 0);
	}
	static transformCartographicToWGS84(t) {
		return t ? new en(R.toDegrees(t?.longitude || 0), R.toDegrees(t?.latitude || 0), t.height || 0) : new en(0, 0);
	}
	static transformWGS84ToCartesian(t) {
		return t ? U.fromDegrees(t.lng, t.lat, t.alt, Ft.WGS84) : U.ZERO;
	}
	static transformWGS84ToCartographic(t) {
		return t ? Wt.fromDegrees(t.lng, t.lat, t.alt) : Wt.ZERO;
	}
	static transformCartesianArrayToWGS84Array(t) {
		return t ? t.map((t) => this.transformCartesianToWGS84(t)) : [];
	}
	static transformWGS84ArrayToCartesianArray(t) {
		return t ? t.map((t) => this.transformWGS84ToCartesian(t)) : [];
	}
	static transformWGS84ToMercator(t) {
		let e = rn.project(Wt.fromDegrees(t.lng, t.lat, t.alt));
		return new en(e.x, e.y, e.z);
	}
	static transformMercatorToWGS84(t) {
		let e = rn.unproject(new U(t.lng, t.lat, t.alt));
		return new en(R.toDegrees(e.longitude), R.toDegrees(e.latitude), e.height);
	}
	static transformWindowToWGS84(t, e) {
		let r, n = e.scene;
		if (n.mode === Pr.SCENE3D) {
			let e = n.camera.getPickRay(t);
			r = n.globe.pick(e, n);
		} else r = n.camera.pickEllipsoid(t, Ft.WGS84);
		return this.transformCartesianToWGS84(r);
	}
	static transformWGS84ToWindow(t, e) {
		let r = e.scene;
		return vr.worldToWindowCoordinates(r, this.transformWGS84ToCartesian(t));
	}
};
function an(t, e, r) {
	let n;
	try {
		n = function(t, e) {
			if (!t.text) return;
			const r = U.fromDegrees(t.x, t.y), n = vr.worldToWindowCoordinates(e.scene, r), a = Math.ceil(t.size * t.text.length / 2 + 1), i = t.size + 2, o = n?.x - a, s = n?.x + a, c = n?.y, u = n?.y + i, l = nn.transformWindowToWGS84(new A(o, c), e), h = nn.transformWindowToWGS84(new A(s, u), e);
			return new rr(R.toRadians(l.lng), R.toRadians(l.lat), R.toRadians(h.lng), R.toRadians(h.lat));
		}(e, r);
	} catch (t) {
		console.log("computeLabelRectangle计算错误！");
	}
	if (n) {
		let e = !0;
		if (0 === t.length && (e = !0), t.length > 0) for (let r = 0; r < t.length; r++) {
			const a = t[r];
			if (rr.intersection(a, n)) {
				e = !1;
				break;
			}
		}
		return e && t.push(n), e;
	}
	return !0;
}
function on(t, e = !1) {
	t && t.ItemsList.forEach((t) => {
		(function(t, e = !1) {
			t.label && (t.label.show = e), t.billboard && (t.billboard.show = e);
		})(t, e);
	});
}
function sn(t, e, r) {
	const n = [], a = /* @__PURE__ */ new Map();
	return t && t.ItemsList?.forEach((t) => {
		if (rr.intersection(e, t.rectangle)) {
			const e = an(n, t, r);
			a.set(t, e);
		} else a.set(t, !1);
	}), a;
}
function cn(t, e) {
	let r = !0;
	for (let n = 0; n < t.length; n++) {
		const a = t[n];
		if (rr.intersection(a, e)) {
			r = !1;
			break;
		}
	}
	return r;
}
function un(t, e) {
	return rr.intersection(t, e);
}
function ln(t) {
	const e = /* @__PURE__ */ new Map();
	return t.forEach((t) => {
		let r;
		e.has(t.level) ? r = e.get(t.level) : (r = new Array(), e.set(t.level, r)), r && r.push(t.rectangle);
	}), e;
}
function hn(t, e) {
	const r = t.length;
	let n = !1;
	for (let a = 0; a < r; a++) {
		const r = t[a];
		if (n = !!rr.intersection(r, e), n) break;
	}
	return n;
}
function fn(t) {
	let e = new rr(), r = 0;
	return t.forEach((t, e) => {
		r = Math.max(e, r);
	}), t.get(r)?.forEach((t) => {
		rr.union(t, e, e);
	}), {
		maxLevel: r,
		renderFullRectangle: e
	};
}
y(((t, r) => {
	let n = {};
	for (var a in t) e(n, a, {
		get: t[a],
		enumerable: !0
	});
	return r || e(n, Symbol.toStringTag, { value: "Module" }), n;
})({
	changeAllVisible: () => on,
	checkRectangleCollision: () => an,
	doAllRectangleCheck: () => sn,
	getLevelRectMap: () => ln,
	getRenderFullRectangle: () => fn,
	isInViewRectangle: () => un,
	isInsection: () => hn,
	isRectangleInsection: () => cn
}));
