var t = Object.create, e = Object.defineProperty, r = Object.getOwnPropertyDescriptor, n = Object.getOwnPropertyNames, o = Object.getPrototypeOf, i = Object.prototype.hasOwnProperty;
/**
* @license
* Copyright 2019 Google LLC
* SPDX-License-Identifier: Apache-2.0
*/ const a = Symbol("Comlink.proxy"), s = Symbol("Comlink.endpoint"), c = Symbol("Comlink.releaseProxy"), l = Symbol("Comlink.finalizer"), u = Symbol("Comlink.thrown"), f = (t) => "object" == typeof t && null !== t || "function" == typeof t, h = /* @__PURE__ */ new Map([["proxy", {
	canHandle: (t) => f(t) && t[a],
	serialize(t) {
		const { port1: e, port2: r } = new MessageChannel();
		return p(t, e), [r, [r]];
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
	canHandle: (t) => f(t) && u in t,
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
function p(t, e = globalThis, r = ["*"]) {
	e.addEventListener("message", function n(o) {
		if (!o || !o.data) return;
		if (!function(t, e) {
			for (const r of t) {
				if (e === r || "*" === r) return !0;
				if (r instanceof RegExp && r.test(e)) return !0;
			}
			return !1;
		}(r, o.origin)) return void console.warn(`Invalid origin '${o.origin}' for comlink proxy`);
		const { id: i, type: s, path: c } = Object.assign({ path: [] }, o.data), f = (o.data.argumentList || []).map(j);
		let h;
		try {
			const e = c.slice(0, -1).reduce((t, e) => t[e], t), r = c.reduce((t, e) => t[e], t);
			switch (s) {
				case "GET":
					h = r;
					break;
				case "SET":
					e[c.slice(-1)[0]] = j(o.data.value), h = !0;
					break;
				case "APPLY":
					h = r.apply(e, f);
					break;
				case "CONSTRUCT":
					h = function(t) {
						return Object.assign(t, { [a]: !0 });
					}(new r(...f));
					break;
				case "ENDPOINT":
					{
						const { port1: e, port2: r } = new MessageChannel();
						p(t, r), h = function(t, e) {
							return E.set(t, e), t;
						}(e, [e]);
					}
					break;
				case "RELEASE":
					h = void 0;
					break;
				default: return;
			}
		} catch (t) {
			h = {
				value: t,
				[u]: 0
			};
		}
		Promise.resolve(h).catch((t) => ({
			value: t,
			[u]: 0
		})).then((r) => {
			const [o, a] = x(r);
			e.postMessage(Object.assign(Object.assign({}, o), { id: i }), a), "RELEASE" === s && (e.removeEventListener("message", n), y(e), l in t && "function" == typeof t[l] && t[l]());
		}).catch((t) => {
			const [r, n] = x({
				value: /* @__PURE__ */ new TypeError("Unserializable return value"),
				[u]: 0
			});
			e.postMessage(Object.assign(Object.assign({}, r), { id: i }), n);
		});
	}), e.start && e.start();
}
function y(t) {
	(function(t) {
		return "MessagePort" === t.constructor.name;
	})(t) && t.close();
}
function m(t) {
	if (t) throw new Error("Proxy has been released and is not useable");
}
function d(t) {
	return S(t, /* @__PURE__ */ new Map(), { type: "RELEASE" }).then(() => {
		y(t);
	});
}
const O = /* @__PURE__ */ new WeakMap(), g = "FinalizationRegistry" in globalThis && new FinalizationRegistry((t) => {
	const e = (O.get(t) || 0) - 1;
	O.set(t, e), 0 === e && d(t);
});
function b(t, e, r = [], n = function() {}) {
	let o = !1;
	const i = new Proxy(n, {
		get(n, a) {
			if (m(o), a === c) return () => {
				(function(t) {
					g && g.unregister(t);
				})(i), d(t), e.clear(), o = !0;
			};
			if ("then" === a) {
				if (0 === r.length) return { then: () => i };
				const n = S(t, e, {
					type: "GET",
					path: r.map((t) => t.toString())
				}).then(j);
				return n.then.bind(n);
			}
			return b(t, e, [...r, a]);
		},
		set(n, i, a) {
			m(o);
			const [s, c] = x(a);
			return S(t, e, {
				type: "SET",
				path: [...r, i].map((t) => t.toString()),
				value: s
			}, c).then(j);
		},
		apply(n, i, a) {
			m(o);
			const c = r[r.length - 1];
			if (c === s) return S(t, e, { type: "ENDPOINT" }).then(j);
			if ("bind" === c) return b(t, e, r.slice(0, -1));
			const [l, u] = w(a);
			return S(t, e, {
				type: "APPLY",
				path: r.map((t) => t.toString()),
				argumentList: l
			}, u).then(j);
		},
		construct(n, i) {
			m(o);
			const [a, s] = w(i);
			return S(t, e, {
				type: "CONSTRUCT",
				path: r.map((t) => t.toString()),
				argumentList: a
			}, s).then(j);
		}
	});
	return function(t, e) {
		const r = (O.get(e) || 0) + 1;
		O.set(e, r), g && g.register(t, e, t);
	}(i, t), i;
}
function w(t) {
	const e = t.map(x);
	return [e.map((t) => t[0]), (r = e.map((t) => t[1]), Array.prototype.concat.apply([], r))];
	var r;
}
const E = /* @__PURE__ */ new WeakMap();
function x(t) {
	for (const [e, r] of h) if (r.canHandle(t)) {
		const [n, o] = r.serialize(t);
		return [{
			type: "HANDLER",
			name: e,
			value: n
		}, o];
	}
	return [{
		type: "RAW",
		value: t
	}, E.get(t) || []];
}
function j(t) {
	switch (t.type) {
		case "HANDLER": return h.get(t.name).deserialize(t.value);
		case "RAW": return t.value;
	}
}
function S(t, e, r, n) {
	return new Promise((o) => {
		const i = new Array(4).fill(0).map(() => Math.floor(Math.random() * Number.MAX_SAFE_INTEGER).toString(16)).join("-");
		e.set(i, o), t.start && t.start(), t.postMessage(Object.assign({ id: i }, r), n);
	});
}
var C = 6371008.8, z = {
	centimeters: 637100880,
	centimetres: 637100880,
	cm: 637100880,
	degrees: 360 / (2 * Math.PI),
	deg: 360 / (2 * Math.PI),
	feet: 20902260.511392,
	ft: 20902260.511392,
	inches: 39.37 * C,
	in: 39.37 * C,
	kilometers: 6371.0088,
	kilometres: 6371.0088,
	km: 6371.0088,
	meters: C,
	metres: C,
	m: C,
	miles: 3958.761333810546,
	mi: 3958.761333810546,
	millimeters: 6371008800,
	millimetres: 6371008800,
	mm: 6371008800,
	nauticalmiles: C / 1852,
	nmi: C / 1852,
	radians: 1,
	rad: 1,
	yards: 6967335.223679999,
	yd: 6967335.223679999
};
function M(t, e, r = {}) {
	const n = { type: "Feature" };
	return (0 === r.id || r.id) && (n.id = r.id), r.bbox && (n.bbox = r.bbox), n.properties = e || {}, n.geometry = t, n;
}
function T(t, e, r = {}) {
	if (!t) throw new Error("coordinates is required");
	if (!Array.isArray(t)) throw new Error("coordinates must be an Array");
	if (t.length < 2) throw new Error("coordinates must be at least 2 numbers long");
	if (!I(t[0]) || !I(t[1])) throw new Error("coordinates must contain numbers");
	return M({
		type: "Point",
		coordinates: t
	}, e, r);
}
function A(t, e, r = {}) {
	for (const n of t) {
		if (n.length < 4) throw new Error("Each LinearRing of a Polygon must have 4 or more Positions.");
		if (n[n.length - 1].length !== n[0].length) throw new Error("First and last Position are not equivalent.");
		for (let t = 0; t < n[n.length - 1].length; t++) if (n[n.length - 1][t] !== n[0][t]) throw new Error("First and last Position are not equivalent.");
	}
	return M({
		type: "Polygon",
		coordinates: t
	}, e, r);
}
function R(t, e = {}) {
	const r = { type: "FeatureCollection" };
	return e.id && (r.id = e.id), e.bbox && (r.bbox = e.bbox), r.features = t, r;
}
function _(t, e = "kilometers", r = "kilometers") {
	if (!(t >= 0)) throw new Error("length must be a positive number");
	return function(t, e = "kilometers") {
		const r = z[e];
		if (!r) throw new Error(e + " units is invalid");
		return t * r;
	}(function(t, e = "kilometers") {
		const r = z[e];
		if (!r) throw new Error(e + " units is invalid");
		return t / r;
	}(t, e), r);
}
function I(t) {
	return !isNaN(t) && null !== t && !Array.isArray(t);
}
function N(t) {
	if (!t) throw new Error("coord is required");
	if (!Array.isArray(t)) {
		if ("Feature" === t.type && null !== t.geometry && "Point" === t.geometry.type) return [...t.geometry.coordinates];
		if ("Point" === t.type) return [...t.coordinates];
	}
	if (Array.isArray(t) && t.length >= 2 && !Array.isArray(t[0]) && !Array.isArray(t[1])) return [...t];
	throw new Error("coord must be GeoJSON Point or an Array of numbers");
}
function q(t) {
	if (Array.isArray(t)) return t;
	if ("Feature" === t.type) {
		if (null !== t.geometry) return t.geometry.coordinates;
	} else if (t.coordinates) return t.coordinates;
	throw new Error("coords must be GeoJSON Feature, Geometry Object or an Array");
}
function P(t) {
	return "Feature" === t.type ? t.geometry : t;
}
function L(t, e, r) {
	if (null !== t) for (var n, o, i, a, s, c, l, u, f = 0, h = 0, p = t.type, y = "FeatureCollection" === p, m = "Feature" === p, d = y ? t.features.length : 1, O = 0; O < d; O++) {
		s = (u = !!(l = y ? t.features[O].geometry : m ? t.geometry : t) && "GeometryCollection" === l.type) ? l.geometries.length : 1;
		for (var g = 0; g < s; g++) {
			var b = 0, w = 0;
			if (null !== (a = u ? l.geometries[g] : l)) {
				c = a.coordinates;
				var E = a.type;
				switch (f = !r || "Polygon" !== E && "MultiPolygon" !== E ? 0 : 1, E) {
					case null: break;
					case "Point":
						if (!1 === e(c, h, O, b, w)) return !1;
						h++, b++;
						break;
					case "LineString":
					case "MultiPoint":
						for (n = 0; n < c.length; n++) {
							if (!1 === e(c[n], h, O, b, w)) return !1;
							h++, "MultiPoint" === E && b++;
						}
						"LineString" === E && b++;
						break;
					case "Polygon":
					case "MultiLineString":
						for (n = 0; n < c.length; n++) {
							for (o = 0; o < c[n].length - f; o++) {
								if (!1 === e(c[n][o], h, O, b, w)) return !1;
								h++;
							}
							"MultiLineString" === E && b++, "Polygon" === E && w++;
						}
						"Polygon" === E && b++;
						break;
					case "MultiPolygon":
						for (n = 0; n < c.length; n++) {
							for (w = 0, o = 0; o < c[n].length; o++) {
								for (i = 0; i < c[n][o].length - f; i++) {
									if (!1 === e(c[n][o][i], h, O, b, w)) return !1;
									h++;
								}
								w++;
							}
							b++;
						}
						break;
					case "GeometryCollection":
						for (n = 0; n < a.geometries.length; n++) if (!1 === L(a.geometries[n], e, r)) return !1;
						break;
					default: throw new Error("Unknown Geometry Type");
				}
			}
		}
	}
}
function F(t, e) {
	(function(t, e) {
		var r, n, o, i, a, s, c, l, u, f, h = 0, p = "FeatureCollection" === t.type, y = "Feature" === t.type, m = p ? t.features.length : 1;
		for (r = 0; r < m; r++) {
			for (s = p ? t.features[r].geometry : y ? t.geometry : t, l = p ? t.features[r].properties : y ? t.properties : {}, u = p ? t.features[r].bbox : y ? t.bbox : void 0, f = p ? t.features[r].id : y ? t.id : void 0, a = (c = !!s && "GeometryCollection" === s.type) ? s.geometries.length : 1, o = 0; o < a; o++) if (null !== (i = c ? s.geometries[o] : s)) switch (i.type) {
				case "Point":
				case "LineString":
				case "MultiPoint":
				case "Polygon":
				case "MultiLineString":
				case "MultiPolygon":
					if (!1 === e(i, h, l, u, f)) return !1;
					break;
				case "GeometryCollection":
					for (n = 0; n < i.geometries.length; n++) if (!1 === e(i.geometries[n], h, l, u, f)) return !1;
					break;
				default: throw new Error("Unknown Geometry Type");
			}
			else if (!1 === e(null, h, l, u, f)) return !1;
			h++;
		}
	})(t, function(t, r, n, o, i) {
		var a, s = null === t ? null : t.type;
		switch (s) {
			case null:
			case "Point":
			case "LineString":
			case "Polygon": return !1 !== e(M(t, n, {
				bbox: o,
				id: i
			}), r, 0) && void 0;
		}
		switch (s) {
			case "MultiPoint":
				a = "Point";
				break;
			case "MultiLineString":
				a = "LineString";
				break;
			case "MultiPolygon": a = "Polygon";
		}
		for (var c = 0; c < t.coordinates.length; c++) {
			var l = t.coordinates[c];
			if (!1 === e(M({
				type: a,
				coordinates: l
			}, n), r, c)) return !1;
		}
	});
}
function v(t, e = {}) {
	if (null != t.bbox && !0 !== e.recompute) return t.bbox;
	const r = [
		1 / 0,
		1 / 0,
		-1 / 0,
		-1 / 0
	];
	return L(t, (t) => {
		r[0] > t[0] && (r[0] = t[0]), r[1] > t[1] && (r[1] = t[1]), r[2] < t[0] && (r[2] = t[0]), r[3] < t[1] && (r[3] = t[1]);
	}), r;
}
const D = 134217729;
function B(t, e, r, n, o) {
	let i, a, s, c, l = e[0], u = n[0], f = 0, h = 0;
	u > l == u > -l ? (i = l, l = e[++f]) : (i = u, u = n[++h]);
	let p = 0;
	if (f < t && h < r) for (u > l == u > -l ? (a = l + i, s = i - (a - l), l = e[++f]) : (a = u + i, s = i - (a - u), u = n[++h]), i = a, 0 !== s && (o[p++] = s); f < t && h < r;) u > l == u > -l ? (a = i + l, c = a - i, s = i - (a - c) + (l - c), l = e[++f]) : (a = i + u, c = a - i, s = i - (a - c) + (u - c), u = n[++h]), i = a, 0 !== s && (o[p++] = s);
	for (; f < t;) a = i + l, c = a - i, s = i - (a - c) + (l - c), l = e[++f], i = a, 0 !== s && (o[p++] = s);
	for (; h < r;) a = i + u, c = a - i, s = i - (a - c) + (u - c), u = n[++h], i = a, 0 !== s && (o[p++] = s);
	return 0 === i && 0 !== p || (o[p++] = i), p;
}
function U(t) {
	return new Float64Array(t);
}
const W = U(4), G = U(8), k = U(12), $ = U(16), V = U(4);
function Y(t, e, r, n, o, i) {
	const a = (e - i) * (r - o), s = (t - o) * (n - i), c = a - s, l = Math.abs(a + s);
	return Math.abs(c) >= 33306690738754716e-32 * l ? c : -function(t, e, r, n, o, i, a) {
		let s, c, l, u, f, h, p, y, m, d, O, g, b, w, E, x, j, S;
		const C = t - o, z = r - o, M = e - i, T = n - i;
		w = C * T, h = D * C, p = h - (h - C), y = C - p, h = D * T, m = h - (h - T), d = T - m, E = y * d - (w - p * m - y * m - p * d), x = M * z, h = D * M, p = h - (h - M), y = M - p, h = D * z, m = h - (h - z), d = z - m, j = y * d - (x - p * m - y * m - p * d), O = E - j, f = E - O, W[0] = E - (O + f) + (f - j), g = w + O, f = g - w, b = w - (g - f) + (O - f), O = b - x, f = b - O, W[1] = b - (O + f) + (f - x), S = g + O, f = S - g, W[2] = g - (S - f) + (O - f), W[3] = S;
		let A = function(t, e) {
			let r = e[0];
			for (let n = 1; n < 4; n++) r += e[n];
			return r;
		}(0, W), R = 22204460492503146e-32 * a;
		if (A >= R || -A >= R) return A;
		if (f = t - C, s = t - (C + f) + (f - o), f = r - z, l = r - (z + f) + (f - o), f = e - M, c = e - (M + f) + (f - i), f = n - T, u = n - (T + f) + (f - i), 0 === s && 0 === c && 0 === l && 0 === u) return A;
		if (R = 11093356479670487e-47 * a + 33306690738754706e-32 * Math.abs(A), A += C * u + T * s - (M * l + z * c), A >= R || -A >= R) return A;
		w = s * T, h = D * s, p = h - (h - s), y = s - p, h = D * T, m = h - (h - T), d = T - m, E = y * d - (w - p * m - y * m - p * d), x = c * z, h = D * c, p = h - (h - c), y = c - p, h = D * z, m = h - (h - z), d = z - m, j = y * d - (x - p * m - y * m - p * d), O = E - j, f = E - O, V[0] = E - (O + f) + (f - j), g = w + O, f = g - w, b = w - (g - f) + (O - f), O = b - x, f = b - O, V[1] = b - (O + f) + (f - x), S = g + O, f = S - g, V[2] = g - (S - f) + (O - f), V[3] = S;
		const _ = B(4, W, 4, V, G);
		w = C * u, h = D * C, p = h - (h - C), y = C - p, h = D * u, m = h - (h - u), d = u - m, E = y * d - (w - p * m - y * m - p * d), x = M * l, h = D * M, p = h - (h - M), y = M - p, h = D * l, m = h - (h - l), d = l - m, j = y * d - (x - p * m - y * m - p * d), O = E - j, f = E - O, V[0] = E - (O + f) + (f - j), g = w + O, f = g - w, b = w - (g - f) + (O - f), O = b - x, f = b - O, V[1] = b - (O + f) + (f - x), S = g + O, f = S - g, V[2] = g - (S - f) + (O - f), V[3] = S;
		const I = B(_, G, 4, V, k);
		w = s * u, h = D * s, p = h - (h - s), y = s - p, h = D * u, m = h - (h - u), d = u - m, E = y * d - (w - p * m - y * m - p * d), x = c * l, h = D * c, p = h - (h - c), y = c - p, h = D * l, m = h - (h - l), d = l - m, j = y * d - (x - p * m - y * m - p * d), O = E - j, f = E - O, V[0] = E - (O + f) + (f - j), g = w + O, f = g - w, b = w - (g - f) + (O - f), O = b - x, f = b - O, V[1] = b - (O + f) + (f - x), S = g + O, f = S - g, V[2] = g - (S - f) + (O - f), V[3] = S;
		const N = B(I, k, 4, V, $);
		return $[N - 1];
	}(t, e, r, n, o, i, l);
}
function H(t, e) {
	var r, n, o, i, a, s, c, l, u, f = 0, h = t[0], p = t[1], y = e.length;
	for (r = 0; r < y; r++) {
		n = 0;
		var m = e[r], d = m.length - 1;
		if ((l = m[0])[0] !== m[d][0] && l[1] !== m[d][1]) throw new Error("First and last coordinates in a ring must be the same");
		for (i = l[0] - h, a = l[1] - p; n < d; n++) {
			if (s = (u = m[n + 1])[0] - h, c = u[1] - p, 0 === a && 0 === c) {
				if (s <= 0 && i >= 0 || i <= 0 && s >= 0) return 0;
			} else if (c >= 0 && a <= 0 || c <= 0 && a >= 0) {
				if (0 === (o = Y(i, s, a, c, 0, 0))) return 0;
				(o > 0 && c > 0 && a <= 0 || o < 0 && c <= 0 && a > 0) && f++;
			}
			l = u, a = c, i = s;
		}
	}
	return f % 2 != 0;
}
function K(t, e, r = {}) {
	if (!t) throw new Error("point is required");
	if (!e) throw new Error("polygon is required");
	const n = N(t), o = P(e), i = o.type, a = e.bbox;
	let s = o.coordinates;
	if (a && !1 === function(t, e) {
		return e[0] <= t[0] && e[1] <= t[1] && e[2] >= t[0] && e[3] >= t[1];
	}(n, a)) return !1;
	"Polygon" === i && (s = [s]);
	for (var c = 0; c < s.length; ++c) {
		const t = H(n, s[c]);
		if (0 === t && !r.ignoreBoundary) return !0;
		if (t) return !0;
	}
	return !1;
}
function Z(t, e) {
	return t < e ? -1 : t > e ? 1 : 0;
}
U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(8), U(8), U(8), U(4), U(8), U(8), U(16), U(12), U(192), U(192), U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(8), U(8), U(8), U(8), U(8), U(8), U(8), U(8), U(8), U(4), U(4), U(4), U(8), U(16), U(16), U(16), U(32), U(32), U(48), U(64), U(1152), U(1152), U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(4), U(24), U(24), U(24), U(24), U(24), U(24), U(24), U(24), U(24), U(24), U(1152), U(1152), U(1152), U(1152), U(1152), U(2304), U(2304), U(3456), U(5760), U(8), U(8), U(8), U(16), U(24), U(48), U(48), U(96), U(192), U(384), U(384), U(384), U(768), U(96), U(96), U(96), U(1152);
var X, Q, J, tt, et = (Q = () => {
	X = class {
		constructor(t = [], e = Z) {
			if (this.data = t, this.length = this.data.length, this.compare = e, this.length > 0) for (let r = (this.length >> 1) - 1; r >= 0; r--) this._down(r);
		}
		push(t) {
			this.data.push(t), this.length++, this._up(this.length - 1);
		}
		pop() {
			if (0 === this.length) return;
			const t = this.data[0], e = this.data.pop();
			return this.length--, this.length > 0 && (this.data[0] = e, this._down(0)), t;
		}
		peek() {
			return this.data[0];
		}
		_up(t) {
			const { data: e, compare: r } = this, n = e[t];
			for (; t > 0;) {
				const o = t - 1 >> 1, i = e[o];
				if (r(n, i) >= 0) break;
				e[t] = i, t = o;
			}
			e[t] = n;
		}
		_down(t) {
			const { data: e, compare: r } = this, n = this.length >> 1, o = e[t];
			for (; t < n;) {
				let n = 1 + (t << 1), i = e[n];
				const a = n + 1;
				if (a < this.length && r(e[a], i) < 0 && (n = a, i = e[a]), r(i, o) >= 0) break;
				e[t] = i, t = n;
			}
			e[t] = o;
		}
	};
}, () => {
	if (tt) throw tt[0];
	try {
		return Q && (J = Q(Q = 0)), J;
	} catch (t) {
		throw tt = [t], t;
	}
});
const rt = 134217729;
function nt(t, e, r, n, o) {
	let i, a, s, c, l = e[0], u = n[0], f = 0, h = 0;
	u > l == u > -l ? (i = l, l = e[++f]) : (i = u, u = n[++h]);
	let p = 0;
	if (f < t && h < r) for (u > l == u > -l ? (a = l + i, s = i - (a - l), l = e[++f]) : (a = u + i, s = i - (a - u), u = n[++h]), i = a, 0 !== s && (o[p++] = s); f < t && h < r;) u > l == u > -l ? (a = i + l, c = a - i, s = i - (a - c) + (l - c), l = e[++f]) : (a = i + u, c = a - i, s = i - (a - c) + (u - c), u = n[++h]), i = a, 0 !== s && (o[p++] = s);
	for (; f < t;) a = i + l, c = a - i, s = i - (a - c) + (l - c), l = e[++f], i = a, 0 !== s && (o[p++] = s);
	for (; h < r;) a = i + u, c = a - i, s = i - (a - c) + (u - c), u = n[++h], i = a, 0 !== s && (o[p++] = s);
	return 0 === i && 0 !== p || (o[p++] = i), p;
}
function ot(t) {
	return new Float64Array(t);
}
const it = ot(4), at = ot(8), st = ot(12), ct = ot(16), lt = ot(4);
function ut(t, e, r, n, o, i) {
	const a = (e - i) * (r - o), s = (t - o) * (n - i), c = a - s;
	if (0 === a || 0 === s || a > 0 != s > 0) return c;
	const l = Math.abs(a + s);
	return Math.abs(c) >= 33306690738754716e-32 * l ? c : -function(t, e, r, n, o, i, a) {
		let s, c, l, u, f, h, p, y, m, d, O, g, b, w, E, x, j, S;
		const C = t - o, z = r - o, M = e - i, T = n - i;
		w = C * T, h = rt * C, p = h - (h - C), y = C - p, h = rt * T, m = h - (h - T), d = T - m, E = y * d - (w - p * m - y * m - p * d), x = M * z, h = rt * M, p = h - (h - M), y = M - p, h = rt * z, m = h - (h - z), d = z - m, j = y * d - (x - p * m - y * m - p * d), O = E - j, f = E - O, it[0] = E - (O + f) + (f - j), g = w + O, f = g - w, b = w - (g - f) + (O - f), O = b - x, f = b - O, it[1] = b - (O + f) + (f - x), S = g + O, f = S - g, it[2] = g - (S - f) + (O - f), it[3] = S;
		let A = function(t, e) {
			let r = e[0];
			for (let n = 1; n < 4; n++) r += e[n];
			return r;
		}(0, it), R = 22204460492503146e-32 * a;
		if (A >= R || -A >= R) return A;
		if (f = t - C, s = t - (C + f) + (f - o), f = r - z, l = r - (z + f) + (f - o), f = e - M, c = e - (M + f) + (f - i), f = n - T, u = n - (T + f) + (f - i), 0 === s && 0 === c && 0 === l && 0 === u) return A;
		if (R = 11093356479670487e-47 * a + 33306690738754706e-32 * Math.abs(A), A += C * u + T * s - (M * l + z * c), A >= R || -A >= R) return A;
		w = s * T, h = rt * s, p = h - (h - s), y = s - p, h = rt * T, m = h - (h - T), d = T - m, E = y * d - (w - p * m - y * m - p * d), x = c * z, h = rt * c, p = h - (h - c), y = c - p, h = rt * z, m = h - (h - z), d = z - m, j = y * d - (x - p * m - y * m - p * d), O = E - j, f = E - O, lt[0] = E - (O + f) + (f - j), g = w + O, f = g - w, b = w - (g - f) + (O - f), O = b - x, f = b - O, lt[1] = b - (O + f) + (f - x), S = g + O, f = S - g, lt[2] = g - (S - f) + (O - f), lt[3] = S;
		const _ = nt(4, it, 4, lt, at);
		w = C * u, h = rt * C, p = h - (h - C), y = C - p, h = rt * u, m = h - (h - u), d = u - m, E = y * d - (w - p * m - y * m - p * d), x = M * l, h = rt * M, p = h - (h - M), y = M - p, h = rt * l, m = h - (h - l), d = l - m, j = y * d - (x - p * m - y * m - p * d), O = E - j, f = E - O, lt[0] = E - (O + f) + (f - j), g = w + O, f = g - w, b = w - (g - f) + (O - f), O = b - x, f = b - O, lt[1] = b - (O + f) + (f - x), S = g + O, f = S - g, lt[2] = g - (S - f) + (O - f), lt[3] = S;
		const I = nt(_, at, 4, lt, st);
		w = s * u, h = rt * s, p = h - (h - s), y = s - p, h = rt * u, m = h - (h - u), d = u - m, E = y * d - (w - p * m - y * m - p * d), x = c * l, h = rt * c, p = h - (h - c), y = c - p, h = rt * l, m = h - (h - l), d = l - m, j = y * d - (x - p * m - y * m - p * d), O = E - j, f = E - O, lt[0] = E - (O + f) + (f - j), g = w + O, f = g - w, b = w - (g - f) + (O - f), O = b - x, f = b - O, lt[1] = b - (O + f) + (f - x), S = g + O, f = S - g, lt[2] = g - (S - f) + (O - f), lt[3] = S;
		const N = nt(I, st, 4, lt, ct);
		return ct[N - 1];
	}(t, e, r, n, o, i, l);
}
function ft(t, e) {
	return t.p.x > e.p.x ? 1 : t.p.x < e.p.x ? -1 : t.p.x !== e.p.x || t.featureId === e.featureId && t.ringId === e.ringId || !t.isLeftEndpoint || e.isLeftEndpoint ? t.p.y !== e.p.y ? t.p.y > e.p.y ? 1 : -1 : 1 : -1;
}
function ht(t, e) {
	return t.rightSweepEvent.p.x > e.rightSweepEvent.p.x ? 1 : t.rightSweepEvent.p.x < e.rightSweepEvent.p.x ? -1 : t.rightSweepEvent.p.y !== e.rightSweepEvent.p.y ? t.rightSweepEvent.p.y < e.rightSweepEvent.p.y ? 1 : -1 : 1;
}
ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(8), ot(8), ot(8), ot(4), ot(8), ot(8), ot(8), ot(12), ot(192), ot(192), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(8), ot(8), ot(8), ot(8), ot(8), ot(8), ot(8), ot(8), ot(8), ot(4), ot(4), ot(4), ot(8), ot(16), ot(16), ot(16), ot(32), ot(32), ot(48), ot(64), ot(1152), ot(1152), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(4), ot(24), ot(24), ot(24), ot(24), ot(24), ot(24), ot(24), ot(24), ot(24), ot(24), ot(1152), ot(1152), ot(1152), ot(1152), ot(1152), ot(2304), ot(2304), ot(3456), ot(5760), ot(8), ot(8), ot(8), ot(16), ot(24), ot(48), ot(48), ot(96), ot(192), ot(384), ot(384), ot(384), ot(768), ot(96), ot(96), ot(96), ot(1152), et();
var pt = 0, yt = 0, mt = 0;
function dt(t, e) {
	const r = "Feature" === t.type ? t.geometry : t;
	let n = r.coordinates;
	"Polygon" !== r.type && "MultiLineString" !== r.type || (n = [n]), "LineString" === r.type && (n = [[n]]);
	for (let o = 0; o < n.length; o++) for (let t = 0; t < n[o].length; t++) {
		let r = n[o][t][0], i = null;
		yt += 1;
		for (let a = 0; a < n[o][t].length - 1; a++) {
			i = n[o][t][a + 1];
			const s = new Ot(r, pt, yt, mt), c = new Ot(i, pt, yt, mt + 1);
			s.otherEvent = c, c.otherEvent = s, ft(s, c) > 0 ? (c.isLeftEndpoint = !0, s.isLeftEndpoint = !1) : (s.isLeftEndpoint = !0, c.isLeftEndpoint = !1), e.push(s), e.push(c), r = i, mt += 1;
		}
	}
	pt += 1;
}
var Ot = class {
	constructor(t, e, r, n) {
		this.p = {
			x: t[0],
			y: t[1]
		}, this.featureId = e, this.ringId = r, this.eventId = n, this.otherEvent = null, this.isLeftEndpoint = null;
	}
	isSamePoint(t) {
		return this.p.x === t.p.x && this.p.y === t.p.y;
	}
	asNewXY() {
		return [this.p.x, this.p.y];
	}
}, gt = class {
	constructor(t) {
		this.leftSweepEvent = t, this.rightSweepEvent = t.otherEvent;
	}
};
function bt(t, e) {
	if (null === t || null === e) return !1;
	const r = t.leftSweepEvent.p.x, n = t.leftSweepEvent.p.y, o = t.rightSweepEvent.p.x, i = t.rightSweepEvent.p.y, a = e.leftSweepEvent.p.x, s = e.leftSweepEvent.p.y, c = e.rightSweepEvent.p.x, l = e.rightSweepEvent.p.y, u = ut(r, n, o, i, a, s), f = ut(r, n, o, i, c, l);
	if (u > 0 && f > 0) return !1;
	if (u < 0 && f < 0) return !1;
	if (t.leftSweepEvent.ringId === e.leftSweepEvent.ringId) {
		if (t.rightSweepEvent.isSamePoint(e.leftSweepEvent) || t.rightSweepEvent.isSamePoint(e.rightSweepEvent) || t.leftSweepEvent.isSamePoint(e.leftSweepEvent) || t.leftSweepEvent.isSamePoint(e.rightSweepEvent)) return !1;
	} else {
		if (t.rightSweepEvent.isSamePoint(e.leftSweepEvent)) return e.leftSweepEvent.asNewXY();
		if (t.rightSweepEvent.isSamePoint(e.rightSweepEvent)) return e.rightSweepEvent.asNewXY();
		if (t.leftSweepEvent.isSamePoint(e.leftSweepEvent)) return e.leftSweepEvent.asNewXY();
		if (t.leftSweepEvent.isSamePoint(e.rightSweepEvent)) return e.rightSweepEvent.asNewXY();
	}
	const h = (l - s) * (o - r) - (c - a) * (i - n);
	if (0 === h) return !1;
	const p = ((c - a) * (n - s) - (l - s) * (r - a)) / h, y = ((o - r) * (n - s) - (i - n) * (r - a)) / h;
	return p >= 0 && p <= 1 && y >= 0 && y <= 1 && [r + p * (o - r), n + p * (i - n)];
}
function wt(t, e, r = {}) {
	const { removeDuplicates: n = !0, ignoreSelfIntersections: o = !0 } = r;
	let i = [];
	"FeatureCollection" === t.type ? i = i.concat(t.features) : "Feature" === t.type ? i.push(t) : "LineString" !== t.type && "Polygon" !== t.type && "MultiLineString" !== t.type && "MultiPolygon" !== t.type || i.push(M(t)), "FeatureCollection" === e.type ? i = i.concat(e.features) : "Feature" === e.type ? i.push(e) : "LineString" !== e.type && "Polygon" !== e.type && "MultiLineString" !== e.type && "MultiPolygon" !== e.type || i.push(M(e));
	const a = function(t, e) {
		const r = new X([], ft);
		return function(t, e) {
			if ("FeatureCollection" === t.type) {
				const r = t.features;
				for (let t = 0; t < r.length; t++) dt(r[t], e);
			} else dt(t, e);
		}(t, r), function(t, e = !1) {
			const r = [], n = new X([], ht);
			for (; t.length;) {
				const o = t.pop();
				if (o.isLeftEndpoint) {
					const t = new gt(o);
					for (let i = 0; i < n.data.length; i++) {
						const a = n.data[i];
						if (e && a.leftSweepEvent.featureId === o.featureId) continue;
						const s = bt(t, a);
						!1 !== s && r.push(s);
					}
					n.push(t);
				} else !1 === o.isLeftEndpoint && n.pop();
			}
			return r;
		}(r, e);
	}(R(i), o);
	let s = [];
	if (n) {
		const t = {};
		a.forEach((e) => {
			const r = e.join(",");
			t[r] || (t[r] = !0, s.push(e));
		});
	} else s = a;
	return R(s.map((t) => T(t)));
}
function Et(t, e = {}) {
	const r = P(t);
	switch (e.properties || "Feature" !== t.type || (e.properties = t.properties), r.type) {
		case "Polygon": return function(t, e = {}) {
			return xt(P(t).coordinates, e.properties ? e.properties : "Feature" === t.type ? t.properties : {});
		}(r, e);
		case "MultiPolygon": return function(t, e = {}) {
			const r = P(t).coordinates, n = e.properties ? e.properties : "Feature" === t.type ? t.properties : {}, o = [];
			return r.forEach((t) => {
				o.push(xt(t, n));
			}), R(o);
		}(r, e);
		default: throw new Error("invalid poly");
	}
}
function xt(t, e) {
	return t.length > 1 ? function(t, e, r = {}) {
		return M({
			type: "MultiLineString",
			coordinates: t
		}, e, r);
	}(t, e) : function(t, e, r = {}) {
		if (t.length < 2) throw new Error("coordinates must be an array of two or more positions");
		return M({
			type: "LineString",
			coordinates: t
		}, e, r);
	}(t[0], e);
}
function jt(t, e) {
	for (let r = 0; r < t.coordinates.length - 1; r++) if (Ct(t.coordinates[r], t.coordinates[r + 1], e.coordinates)) return !0;
	return !1;
}
function St(t, e, r) {
	for (const n of e.coordinates) if (K(n, t)) return !0;
	return wt(e, Et(t), { ignoreSelfIntersections: r }).features.length > 0;
}
function Ct(t, e, r) {
	const n = r[0] - t[0], o = r[1] - t[1], i = e[0] - t[0], a = e[1] - t[1];
	return n * a - o * i === 0 && (Math.abs(i) >= Math.abs(a) ? i > 0 ? t[0] <= r[0] && r[0] <= e[0] : e[0] <= r[0] && r[0] <= t[0] : a > 0 ? t[1] <= r[1] && r[1] <= e[1] : e[1] <= r[1] && r[1] <= t[1]);
}
function zt(t, e, { ignoreSelfIntersections: r = !0 } = {}) {
	return !function(t, e, { ignoreSelfIntersections: r = !0 } = { ignoreSelfIntersections: !0 }) {
		let n = !0;
		return F(t, (t) => {
			F(e, (e) => {
				if (!1 === n) return !1;
				n = function(t, e, r) {
					switch (t.type) {
						case "Point":
							switch (e.type) {
								case "Point": return n = t.coordinates, o = e.coordinates, !(n[0] === o[0] && n[1] === o[1]);
								case "LineString": return !jt(e, t);
								case "Polygon": return !K(t, e);
							}
							break;
						case "LineString":
							switch (e.type) {
								case "Point": return !jt(t, e);
								case "LineString": return !function(t, e, r) {
									if (wt(t, e, { ignoreSelfIntersections: r }).features.length > 0) return !0;
									for (const n of t.coordinates) if (jt(e, {
										type: "Point",
										coordinates: n
									})) return !0;
									for (const n of e.coordinates) if (jt(t, {
										type: "Point",
										coordinates: n
									})) return !0;
									return !1;
								}(t, e, r);
								case "Polygon": return !St(e, t, r);
							}
							break;
						case "Polygon": switch (e.type) {
							case "Point": return !K(e, t);
							case "LineString": return !St(t, e, r);
							case "Polygon": return !function(t, e, r) {
								for (const n of t.coordinates[0]) if (K(n, e)) return !0;
								for (const n of e.coordinates[0]) if (K(n, t)) return !0;
								return wt(Et(t), Et(e), { ignoreSelfIntersections: r }).features.length > 0;
							}(e, t, r);
						}
					}
					var n, o;
					return !1;
				}(t.geometry, e.geometry, r);
			});
		}), n;
	}(t, e, { ignoreSelfIntersections: r });
}
function Mt(t, e = {}) {
	const r = v(t);
	return T([(r[0] + r[2]) / 2, (r[1] + r[3]) / 2], e.properties, e);
}
function Tt(t) {
	return null != t;
}
function At(t) {
	let e;
	this.name = "DeveloperError", this.message = t;
	try {
		throw new Error();
	} catch (t) {
		e = t.stack;
	}
	this.stack = e;
}
Tt(Object.create) && (At.prototype = Object.create(Error.prototype), At.prototype.constructor = At), At.prototype.toString = function() {
	let t = `${this.name}: ${this.message}`;
	return Tt(this.stack) && (t += `\n${this.stack.toString()}`), t;
}, At.throwInstantiationError = function() {
	throw new At("This function defines an interface and should not be called directly.");
};
const Rt = {};
function _t(t, e, r) {
	return `Expected ${r} to be typeof ${e}, actual typeof was ${t}`;
}
Rt.typeOf = {}, Rt.defined = function(t, e) {
	if (!Tt(e)) throw new At(function(t) {
		return `${t} is required, actual value was undefined`;
	}(t));
}, Rt.typeOf.func = function(t, e) {
	if ("function" != typeof e) throw new At(_t(typeof e, "function", t));
}, Rt.typeOf.string = function(t, e) {
	if ("string" != typeof e) throw new At(_t(typeof e, "string", t));
}, Rt.typeOf.number = function(t, e) {
	if ("number" != typeof e) throw new At(_t(typeof e, "number", t));
}, Rt.typeOf.number.lessThan = function(t, e, r) {
	if (Rt.typeOf.number(t, e), e >= r) throw new At(`Expected ${t} to be less than ${r}, actual value was ${e}`);
}, Rt.typeOf.number.lessThanOrEquals = function(t, e, r) {
	if (Rt.typeOf.number(t, e), e > r) throw new At(`Expected ${t} to be less than or equal to ${r}, actual value was ${e}`);
}, Rt.typeOf.number.greaterThan = function(t, e, r) {
	if (Rt.typeOf.number(t, e), e <= r) throw new At(`Expected ${t} to be greater than ${r}, actual value was ${e}`);
}, Rt.typeOf.number.greaterThanOrEquals = function(t, e, r) {
	if (Rt.typeOf.number(t, e), e < r) throw new At(`Expected ${t} to be greater than or equal to ${r}, actual value was ${e}`);
}, Rt.typeOf.object = function(t, e) {
	if ("object" != typeof e) throw new At(_t(typeof e, "object", t));
}, Rt.typeOf.bool = function(t, e) {
	if ("boolean" != typeof e) throw new At(_t(typeof e, "boolean", t));
}, Rt.typeOf.bigint = function(t, e) {
	if ("bigint" != typeof e) throw new At(_t(typeof e, "bigint", t));
}, Rt.typeOf.number.equals = function(t, e, r, n) {
	if (Rt.typeOf.number(t, r), Rt.typeOf.number(e, n), r !== n) throw new At(`${t} must be equal to ${e}, the actual values are ${r} and ${n}`);
};
var It = ((a, s, c) => (c = null != a ? t(o(a)) : {}, ((t, o, a, s) => {
	if (o && "object" == typeof o || "function" == typeof o) for (var c, l = n(o), u = 0, f = l.length; u < f; u++) c = l[u], i.call(t, c) || void 0 === c || e(t, c, {
		get: ((t) => o[t]).bind(null, c),
		enumerable: !(s = r(o, c)) || s.enumerable
	});
	return t;
})(!s && a && a.__esModule && i.call(a, "default") ? c : e(c, "default", {
	value: a,
	enumerable: !0
}), a)))(((t, e) => () => (e || (t((e = { exports: {} }).exports, e, e.exports), t = null), e.exports))((t, e) => {
	var r = function(t) {
		null == t && (t = (/* @__PURE__ */ new Date()).getTime()), this.N = 624, this.M = 397, this.MATRIX_A = 2567483615, this.UPPER_MASK = 2147483648, this.LOWER_MASK = 2147483647, this.mt = new Array(this.N), this.mti = this.N + 1, t.constructor == Array ? this.init_by_array(t, t.length) : this.init_seed(t);
	};
	r.prototype.init_seed = function(t) {
		for (this.mt[0] = t >>> 0, this.mti = 1; this.mti < this.N; this.mti++) t = this.mt[this.mti - 1] ^ this.mt[this.mti - 1] >>> 30, this.mt[this.mti] = (1812433253 * ((4294901760 & t) >>> 16) << 16) + 1812433253 * (65535 & t) + this.mti, this.mt[this.mti] >>>= 0;
	}, r.prototype.init_by_array = function(t, e) {
		var r, n, o;
		for (this.init_seed(19650218), r = 1, n = 0, o = this.N > e ? this.N : e; o; o--) {
			var i = this.mt[r - 1] ^ this.mt[r - 1] >>> 30;
			this.mt[r] = (this.mt[r] ^ (1664525 * ((4294901760 & i) >>> 16) << 16) + 1664525 * (65535 & i)) + t[n] + n, this.mt[r] >>>= 0, n++, ++r >= this.N && (this.mt[0] = this.mt[this.N - 1], r = 1), n >= e && (n = 0);
		}
		for (o = this.N - 1; o; o--) i = this.mt[r - 1] ^ this.mt[r - 1] >>> 30, this.mt[r] = (this.mt[r] ^ (1566083941 * ((4294901760 & i) >>> 16) << 16) + 1566083941 * (65535 & i)) - r, this.mt[r] >>>= 0, ++r >= this.N && (this.mt[0] = this.mt[this.N - 1], r = 1);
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
const Nt = {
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
Nt.sign = Math.sign ?? function(t) {
	return 0 === (t = +t) || t != t ? t : t > 0 ? 1 : -1;
}, Nt.signNotZero = function(t) {
	return t < 0 ? -1 : 1;
}, Nt.toSNorm = function(t, e) {
	return e = e ?? 255, Math.round((.5 * Nt.clamp(t, -1, 1) + .5) * e);
}, Nt.fromSNorm = function(t, e) {
	return e = e ?? 255, Nt.clamp(t, 0, e) / e * 2 - 1;
}, Nt.normalize = function(t, e, r) {
	return 0 === (r = Math.max(r - e, 0)) ? 0 : Nt.clamp((t - e) / r, 0, 1);
}, Nt.sinh = Math.sinh ?? function(t) {
	return (Math.exp(t) - Math.exp(-t)) / 2;
}, Nt.cosh = Math.cosh ?? function(t) {
	return (Math.exp(t) + Math.exp(-t)) / 2;
}, Nt.lerp = function(t, e, r) {
	return (1 - r) * t + r * e;
}, Nt.smoothDamp = function(t, e, r, n = 0, o = Number.POSITIVE_INFINITY, i = 1e-4, a = {}) {
	Rt.typeOf.number("p", t), Rt.typeOf.number("q", e), Rt.typeOf.number("velocity", r), Rt.typeOf.number.greaterThanOrEquals("deltaTime", n, 0), Rt.typeOf.number.greaterThanOrEquals("maximumSpeed", o, 0), Rt.typeOf.number.greaterThanOrEquals("smoothTime", i, 1e-4), Rt.typeOf.object("result", a);
	const s = 2 / (i = Math.max(1e-4, i)), c = s * n, l = 1 / (1 + c + .48 * c * c + .235 * c * c * c), u = o * i;
	let f = t - e;
	f = Nt.clamp(f, -u, u);
	const h = t - f, p = (r + s * f) * n;
	return r = (r - s * p) * l, a.value = h + (f + p) * l, a.velocity = r, a;
}, Nt.PI = Math.PI, Nt.ONE_OVER_PI = 1 / Math.PI, Nt.PI_OVER_TWO = Math.PI / 2, Nt.PI_OVER_THREE = Math.PI / 3, Nt.PI_OVER_FOUR = Math.PI / 4, Nt.PI_OVER_SIX = Math.PI / 6, Nt.THREE_PI_OVER_TWO = 3 * Math.PI / 2, Nt.TWO_PI = 2 * Math.PI, Nt.ONE_OVER_TWO_PI = 1 / (2 * Math.PI), Nt.RADIANS_PER_DEGREE = Math.PI / 180, Nt.DEGREES_PER_RADIAN = 180 / Math.PI, Nt.RADIANS_PER_ARCSECOND = Nt.RADIANS_PER_DEGREE / 3600, Nt.toRadians = function(t) {
	if (!Tt(t)) throw new At("degrees is required.");
	return t * Nt.RADIANS_PER_DEGREE;
}, Nt.toDegrees = function(t) {
	if (!Tt(t)) throw new At("radians is required.");
	return t * Nt.DEGREES_PER_RADIAN;
}, Nt.convertLongitudeRange = function(t) {
	if (!Tt(t)) throw new At("angle is required.");
	const e = Nt.TWO_PI, r = t - Math.floor(t / e) * e;
	return r < -Math.PI ? r + e : r >= Math.PI ? r - e : r;
}, Nt.clampToLatitudeRange = function(t) {
	if (!Tt(t)) throw new At("angle is required.");
	return Nt.clamp(t, -1 * Nt.PI_OVER_TWO, Nt.PI_OVER_TWO);
}, Nt.negativePiToPi = function(t) {
	if (!Tt(t)) throw new At("angle is required.");
	return t >= -Nt.PI && t <= Nt.PI ? t : Nt.zeroToTwoPi(t + Nt.PI) - Nt.PI;
}, Nt.zeroToTwoPi = function(t) {
	if (!Tt(t)) throw new At("angle is required.");
	if (t >= 0 && t <= Nt.TWO_PI) return t;
	const e = Nt.mod(t, Nt.TWO_PI);
	return Math.abs(e) < Nt.EPSILON14 && Math.abs(t) > Nt.EPSILON14 ? Nt.TWO_PI : e;
}, Nt.mod = function(t, e) {
	if (!Tt(t)) throw new At("m is required.");
	if (!Tt(e)) throw new At("n is required.");
	if (0 === e) throw new At("divisor cannot be 0.");
	return Nt.sign(t) === Nt.sign(e) && Math.abs(t) < Math.abs(e) ? t : (t % e + e) % e;
}, Nt.equalsEpsilon = function(t, e, r, n) {
	if (!Tt(t)) throw new At("left is required.");
	if (!Tt(e)) throw new At("right is required.");
	r = r ?? 0, n = n ?? r;
	const o = Math.abs(t - e);
	return o <= n || o <= r * Math.max(Math.abs(t), Math.abs(e));
}, Nt.lessThan = function(t, e, r) {
	if (!Tt(t)) throw new At("first is required.");
	if (!Tt(e)) throw new At("second is required.");
	if (!Tt(r)) throw new At("absoluteEpsilon is required.");
	return t - e < -r;
}, Nt.lessThanOrEquals = function(t, e, r) {
	if (!Tt(t)) throw new At("first is required.");
	if (!Tt(e)) throw new At("second is required.");
	if (!Tt(r)) throw new At("absoluteEpsilon is required.");
	return t - e < r;
}, Nt.greaterThan = function(t, e, r) {
	if (!Tt(t)) throw new At("first is required.");
	if (!Tt(e)) throw new At("second is required.");
	if (!Tt(r)) throw new At("absoluteEpsilon is required.");
	return t - e > r;
}, Nt.greaterThanOrEquals = function(t, e, r) {
	if (!Tt(t)) throw new At("first is required.");
	if (!Tt(e)) throw new At("second is required.");
	if (!Tt(r)) throw new At("absoluteEpsilon is required.");
	return t - e > -r;
};
const qt = [1];
Nt.factorial = function(t) {
	if ("number" != typeof t || t < 0) throw new At("A number greater than or equal to 0 is required.");
	const e = qt.length;
	if (t >= e) {
		let r = qt[e - 1];
		for (let n = e; n <= t; n++) {
			const t = r * n;
			qt.push(t), r = t;
		}
	}
	return qt[t];
}, Nt.incrementWrap = function(t, e, r) {
	if (r = r ?? 0, !Tt(t)) throw new At("n is required.");
	if (e <= r) throw new At("maximumValue must be greater than minimumValue.");
	return ++t > e && (t = r), t;
}, Nt.isPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 4294967295) throw new At("A number between 0 and (2^32)-1 is required.");
	return 0 !== t && !(t & t - 1);
}, Nt.nextPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 2147483648) throw new At("A number between 0 and 2^31 is required.");
	return --t, t |= t >> 1, t |= t >> 2, t |= t >> 4, t |= t >> 8, t |= t >> 16, ++t;
}, Nt.previousPowerOfTwo = function(t) {
	if ("number" != typeof t || t < 0 || t > 4294967295) throw new At("A number between 0 and (2^32)-1 is required.");
	return t |= t >> 1, t |= t >> 2, t |= t >> 4, t |= t >> 8, t |= t >> 16, ((t |= t >> 32) >>> 0) - (t >>> 1);
}, Nt.clamp = function(t, e, r) {
	return Rt.typeOf.number("value", t), Rt.typeOf.number("min", e), Rt.typeOf.number("max", r), t < e ? e : t > r ? r : t;
};
let Pt = new It.default();
Nt.setRandomNumberSeed = function(t) {
	if (!Tt(t)) throw new At("seed is required.");
	Pt = new It.default(t);
}, Nt.nextRandomNumber = function() {
	return Pt.random();
}, Nt.randomBetween = function(t, e) {
	return Nt.nextRandomNumber() * (e - t) + t;
}, Nt.acosClamped = function(t) {
	if (!Tt(t)) throw new At("value is required.");
	return Math.acos(Nt.clamp(t, -1, 1));
}, Nt.asinClamped = function(t) {
	if (!Tt(t)) throw new At("value is required.");
	return Math.asin(Nt.clamp(t, -1, 1));
}, Nt.chordLength = function(t, e) {
	if (!Tt(t)) throw new At("angle is required.");
	if (!Tt(e)) throw new At("radius is required.");
	return 2 * e * Math.sin(.5 * t);
}, Nt.logBase = function(t, e) {
	if (!Tt(t)) throw new At("number is required.");
	if (!Tt(e)) throw new At("base is required.");
	return Math.log(t) / Math.log(e);
}, Nt.cbrt = Math.cbrt ?? function(t) {
	const e = Math.pow(Math.abs(t), 1 / 3);
	return t < 0 ? -e : e;
}, Nt.log2 = Math.log2 ?? function(t) {
	return Math.log(t) * Math.LOG2E;
}, Nt.fog = function(t, e) {
	const r = t * e;
	return 1 - Math.exp(-r * r);
}, Nt.fastApproximateAtan = function(t) {
	return Rt.typeOf.number("x", t), t * (-.1784 * Math.abs(t) - .0663 * t * t + 1.0301);
}, Nt.fastApproximateAtan2 = function(t, e) {
	let r;
	Rt.typeOf.number("x", t), Rt.typeOf.number("y", e);
	let n = Math.abs(t);
	r = Math.abs(e);
	const o = Math.max(n, r);
	r = Math.min(n, r);
	const i = r / o;
	if (isNaN(i)) throw new At("either x or y must be nonzero");
	return n = Nt.fastApproximateAtan(i), n = Math.abs(e) > Math.abs(t) ? Nt.PI_OVER_TWO - n : n, n = t < 0 ? Nt.PI - n : n, n = e < 0 ? -n : n, n;
};
var Lt = class t {
	constructor(t, e) {
		this.x = t ?? 0, this.y = e ?? 0;
	}
	static fromElements(e, r, n) {
		return Tt(n) ? (n.x = e, n.y = r, n) : new t(e, r);
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r.x = e.x, r.y = e.y, r) : new t(e.x, e.y);
	}
	static pack(t, e, r) {
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r] = t.y, e;
	}
	static unpack(e, r, n) {
		return Rt.defined("array", e), r = r ?? 0, Tt(n) || (n = new t()), n.x = e[r++], n.y = e[r], n;
	}
	static packArray(e, r) {
		Rt.defined("array", e);
		const n = e.length, o = 2 * n;
		if (Tt(r)) {
			if (!Array.isArray(r) && r.length !== o) throw new At("If result is a typed array, it must have exactly array.length * 2 elements");
			r.length !== o && (r.length = o);
		} else r = new Array(o);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 2 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (Rt.defined("array", e), Rt.typeOf.number.greaterThanOrEquals("array.length", e.length, 2), e.length % 2 != 0) throw new At("array length must be a multiple of 2.");
		const n = e.length;
		Tt(r) ? r.length = n / 2 : r = new Array(n / 2);
		for (let o = 0; o < n; o += 2) {
			const n = o / 2;
			r[n] = t.unpack(e, o, r[n]);
		}
		return r;
	}
	static maximumComponent(t) {
		return Rt.typeOf.object("cartesian", t), Math.max(t.x, t.y);
	}
	static minimumComponent(t) {
		return Rt.typeOf.object("cartesian", t), Math.min(t.x, t.y);
	}
	static minimumByComponent(t, e, r) {
		return Rt.typeOf.object("first", t), Rt.typeOf.object("second", e), Rt.typeOf.object("result", r), r.x = Math.min(t.x, e.x), r.y = Math.min(t.y, e.y), r;
	}
	static maximumByComponent(t, e, r) {
		return Rt.typeOf.object("first", t), Rt.typeOf.object("second", e), Rt.typeOf.object("result", r), r.x = Math.max(t.x, e.x), r.y = Math.max(t.y, e.y), r;
	}
	static clamp(t, e, r, n) {
		Rt.typeOf.object("value", t), Rt.typeOf.object("min", e), Rt.typeOf.object("max", r), Rt.typeOf.object("result", n);
		const o = Nt.clamp(t.x, e.x, r.x), i = Nt.clamp(t.y, e.y, r.y);
		return n.x = o, n.y = i, n;
	}
	static magnitudeSquared(t) {
		return Rt.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, r) {
		return Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), t.subtract(e, r, Ft), t.magnitude(Ft);
	}
	static distanceSquared(e, r) {
		return Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), t.subtract(e, r, Ft), t.magnitudeSquared(Ft);
	}
	static normalize(e, r) {
		Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = t.magnitude(e);
		if (r.x = e.x / n, r.y = e.y / n, isNaN(r.x) || isNaN(r.y)) throw new At("normalized result is not a number");
		return r;
	}
	static dot(t, e) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), t.x * e.x + t.y * e.y;
	}
	static cross(t, e) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), t.x * e.y - t.y * e.x;
	}
	static multiplyComponents(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x * e.x, r.y = t.y * e.y, r;
	}
	static divideComponents(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x / e.x, r.y = t.y / e.y, r;
	}
	static add(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x + e.x, r.y = t.y + e.y, r;
	}
	static subtract(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x - e.x, r.y = t.y - e.y, r;
	}
	static multiplyByScalar(t, e, r) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.x = t.x * e, r.y = t.y * e, r;
	}
	static divideByScalar(t, e, r) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.x = t.x / e, r.y = t.y / e, r;
	}
	static negate(t, e) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e;
	}
	static abs(t, e) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e;
	}
	static lerp(e, r, n, o) {
		return Rt.typeOf.object("start", e), Rt.typeOf.object("end", r), Rt.typeOf.number("t", n), Rt.typeOf.object("result", o), t.multiplyByScalar(r, n, vt), o = t.multiplyByScalar(e, 1 - n, o), t.add(vt, o, o);
	}
	static angleBetween(e, r) {
		return Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), t.normalize(e, Dt), t.normalize(r, Bt), Nt.acosClamped(t.dot(Dt, Bt));
	}
	static mostOrthogonalAxis(e, r) {
		Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = t.normalize(e, Ut);
		return t.abs(n, n), n.x <= n.y ? t.clone(t.UNIT_X, r) : t.clone(t.UNIT_Y, r);
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t.x === e.x && t.y === e.y;
	}
	static equalsArray(t, e, r) {
		return t.x === e[r] && t.y === e[r + 1];
	}
	static equalsEpsilon(t, e, r, n) {
		return t === e || Tt(t) && Tt(e) && Nt.equalsEpsilon(t.x, e.x, r, n) && Nt.equalsEpsilon(t.y, e.y, r, n);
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
Lt.fromCartesian3 = Lt.clone, Lt.fromCartesian4 = Lt.clone, Lt.packedLength = 2, Lt.fromArray = Lt.unpack;
const Ft = new Lt(), vt = new Lt(), Dt = new Lt(), Bt = new Lt(), Ut = new Lt();
Lt.ZERO = Object.freeze(new Lt(0, 0)), Lt.ONE = Object.freeze(new Lt(1, 1)), Lt.UNIT_X = Object.freeze(new Lt(1, 0)), Lt.UNIT_Y = Object.freeze(new Lt(0, 1));
var Wt = class t {
	constructor(t, e, r) {
		this.x = t ?? 0, this.y = e ?? 0, this.z = r ?? 0;
	}
	static fromSpherical(e, r) {
		Rt.typeOf.object("spherical", e), Tt(r) || (r = new t());
		const n = e.clock, o = e.cone, i = e.magnitude ?? 1, a = i * Math.sin(o);
		return r.x = a * Math.cos(n), r.y = a * Math.sin(n), r.z = i * Math.cos(o), r;
	}
	static fromElements(e, r, n, o) {
		return Tt(o) ? (o.x = e, o.y = r, o.z = n, o) : new t(e, r, n);
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r.x = e.x, r.y = e.y, r.z = e.z, r) : new t(e.x, e.y, e.z);
	}
	static pack(t, e, r) {
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r++] = t.y, e[r] = t.z, e;
	}
	static unpack(e, r, n) {
		return Rt.defined("array", e), r = r ?? 0, Tt(n) || (n = new t()), n.x = e[r++], n.y = e[r++], n.z = e[r], n;
	}
	static packArray(e, r) {
		Rt.defined("array", e);
		const n = e.length, o = 3 * n;
		if (Tt(r)) {
			if (!Array.isArray(r) && r.length !== o) throw new At("If result is a typed array, it must have exactly array.length * 3 elements");
			r.length !== o && (r.length = o);
		} else r = new Array(o);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 3 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (Rt.defined("array", e), Rt.typeOf.number.greaterThanOrEquals("array.length", e.length, 3), e.length % 3 != 0) throw new At("array length must be a multiple of 3.");
		const n = e.length;
		Tt(r) ? r.length = n / 3 : r = new Array(n / 3);
		for (let o = 0; o < n; o += 3) {
			const n = o / 3;
			r[n] = t.unpack(e, o, r[n]);
		}
		return r;
	}
	static maximumComponent(t) {
		return Rt.typeOf.object("cartesian", t), Math.max(t.x, t.y, t.z);
	}
	static minimumComponent(t) {
		return Rt.typeOf.object("cartesian", t), Math.min(t.x, t.y, t.z);
	}
	static minimumByComponent(t, e, r) {
		return Rt.typeOf.object("first", t), Rt.typeOf.object("second", e), Rt.typeOf.object("result", r), r.x = Math.min(t.x, e.x), r.y = Math.min(t.y, e.y), r.z = Math.min(t.z, e.z), r;
	}
	static maximumByComponent(t, e, r) {
		return Rt.typeOf.object("first", t), Rt.typeOf.object("second", e), Rt.typeOf.object("result", r), r.x = Math.max(t.x, e.x), r.y = Math.max(t.y, e.y), r.z = Math.max(t.z, e.z), r;
	}
	static clamp(t, e, r, n) {
		Rt.typeOf.object("value", t), Rt.typeOf.object("min", e), Rt.typeOf.object("max", r), Rt.typeOf.object("result", n);
		const o = Nt.clamp(t.x, e.x, r.x), i = Nt.clamp(t.y, e.y, r.y), a = Nt.clamp(t.z, e.z, r.z);
		return n.x = o, n.y = i, n.z = a, n;
	}
	static magnitudeSquared(t) {
		return Rt.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y + t.z * t.z;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, r) {
		return Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), t.subtract(e, r, Gt), t.magnitude(Gt);
	}
	static distanceSquared(e, r) {
		return Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), t.subtract(e, r, Gt), t.magnitudeSquared(Gt);
	}
	static normalize(e, r) {
		Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = t.magnitude(e);
		if (r.x = e.x / n, r.y = e.y / n, r.z = e.z / n, isNaN(r.x) || isNaN(r.y) || isNaN(r.z)) throw new At("normalized result is not a number");
		return r;
	}
	static dot(t, e) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z;
	}
	static multiplyComponents(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x * e.x, r.y = t.y * e.y, r.z = t.z * e.z, r;
	}
	static divideComponents(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x / e.x, r.y = t.y / e.y, r.z = t.z / e.z, r;
	}
	static add(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x + e.x, r.y = t.y + e.y, r.z = t.z + e.z, r;
	}
	static subtract(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x - e.x, r.y = t.y - e.y, r.z = t.z - e.z, r;
	}
	static multiplyByScalar(t, e, r) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.x = t.x * e, r.y = t.y * e, r.z = t.z * e, r;
	}
	static divideByScalar(t, e, r) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.x = t.x / e, r.y = t.y / e, r.z = t.z / e, r;
	}
	static negate(t, e) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e;
	}
	static abs(t, e) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e.z = Math.abs(t.z), e;
	}
	static lerp(e, r, n, o) {
		return Rt.typeOf.object("start", e), Rt.typeOf.object("end", r), Rt.typeOf.number("t", n), Rt.typeOf.object("result", o), t.multiplyByScalar(r, n, kt), o = t.multiplyByScalar(e, 1 - n, o), t.add(kt, o, o);
	}
	static angleBetween(e, r) {
		Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), t.normalize(e, $t), t.normalize(r, Vt);
		const n = t.dot($t, Vt), o = t.magnitude(t.cross($t, Vt, $t));
		return Math.atan2(o, n);
	}
	static mostOrthogonalAxis(e, r) {
		Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = t.normalize(e, Yt);
		return t.abs(n, n), n.x <= n.y ? n.x <= n.z ? t.clone(t.UNIT_X, r) : t.clone(t.UNIT_Z, r) : n.y <= n.z ? t.clone(t.UNIT_Y, r) : t.clone(t.UNIT_Z, r);
	}
	static projectVector(e, r, n) {
		Rt.defined("a", e), Rt.defined("b", r), Rt.defined("result", n);
		const o = t.dot(e, r) / t.dot(r, r);
		return t.multiplyByScalar(r, o, n);
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t.x === e.x && t.y === e.y && t.z === e.z;
	}
	static equalsArray(t, e, r) {
		return t.x === e[r] && t.y === e[r + 1] && t.z === e[r + 2];
	}
	static equalsEpsilon(t, e, r, n) {
		return t === e || Tt(t) && Tt(e) && Nt.equalsEpsilon(t.x, e.x, r, n) && Nt.equalsEpsilon(t.y, e.y, r, n) && Nt.equalsEpsilon(t.z, e.z, r, n);
	}
	static cross(t, e, r) {
		Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r);
		const n = t.x, o = t.y, i = t.z, a = e.x, s = e.y, c = e.z, l = o * c - i * s, u = i * a - n * c, f = n * s - o * a;
		return r.x = l, r.y = u, r.z = f, r;
	}
	static midpoint(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = .5 * (t.x + e.x), r.y = .5 * (t.y + e.y), r.z = .5 * (t.z + e.z), r;
	}
	static fromDegrees(e, r, n, o, i) {
		return Rt.typeOf.number("longitude", e), Rt.typeOf.number("latitude", r), e = Nt.toRadians(e), r = Nt.toRadians(r), t.fromRadians(e, r, n, o, i);
	}
	static fromRadians(e, r, n, o, i) {
		Rt.typeOf.number("longitude", e), Rt.typeOf.number("latitude", r), n = n ?? 0;
		const a = Tt(o) ? o.radiiSquared : t._ellipsoidRadiiSquared, s = Math.cos(r);
		Ht.x = s * Math.cos(e), Ht.y = s * Math.sin(e), Ht.z = Math.sin(r), Ht = t.normalize(Ht, Ht), t.multiplyComponents(a, Ht, Kt);
		const c = Math.sqrt(t.dot(Ht, Kt));
		return Kt = t.divideByScalar(Kt, c, Kt), Ht = t.multiplyByScalar(Ht, n, Ht), Tt(i) || (i = new t()), t.add(Kt, Ht, i);
	}
	static fromDegreesArray(e, r, n) {
		if (Rt.defined("coordinates", e), e.length < 2 || e.length % 2 != 0) throw new At("the number of coordinates must be a multiple of 2 and at least 2");
		const o = e.length;
		Tt(n) ? n.length = o / 2 : n = new Array(o / 2);
		for (let i = 0; i < o; i += 2) {
			const o = e[i], a = e[i + 1], s = i / 2;
			n[s] = t.fromDegrees(o, a, 0, r, n[s]);
		}
		return n;
	}
	static fromRadiansArray(e, r, n) {
		if (Rt.defined("coordinates", e), e.length < 2 || e.length % 2 != 0) throw new At("the number of coordinates must be a multiple of 2 and at least 2");
		const o = e.length;
		Tt(n) ? n.length = o / 2 : n = new Array(o / 2);
		for (let i = 0; i < o; i += 2) {
			const o = e[i], a = e[i + 1], s = i / 2;
			n[s] = t.fromRadians(o, a, 0, r, n[s]);
		}
		return n;
	}
	static fromDegreesArrayHeights(e, r, n) {
		if (Rt.defined("coordinates", e), e.length < 3 || e.length % 3 != 0) throw new At("the number of coordinates must be a multiple of 3 and at least 3");
		const o = e.length;
		Tt(n) ? n.length = o / 3 : n = new Array(o / 3);
		for (let i = 0; i < o; i += 3) {
			const o = e[i], a = e[i + 1], s = e[i + 2], c = i / 3;
			n[c] = t.fromDegrees(o, a, s, r, n[c]);
		}
		return n;
	}
	static fromRadiansArrayHeights(e, r, n) {
		if (Rt.defined("coordinates", e), e.length < 3 || e.length % 3 != 0) throw new At("the number of coordinates must be a multiple of 3 and at least 3");
		const o = e.length;
		Tt(n) ? n.length = o / 3 : n = new Array(o / 3);
		for (let i = 0; i < o; i += 3) {
			const o = e[i], a = e[i + 1], s = e[i + 2], c = i / 3;
			n[c] = t.fromRadians(o, a, s, r, n[c]);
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
Wt.fromCartesian4 = Wt.clone, Wt.packedLength = 3, Wt.fromArray = Wt.unpack;
const Gt = new Wt(), kt = new Wt(), $t = new Wt(), Vt = new Wt(), Yt = new Wt();
let Ht = new Wt(), Kt = new Wt();
Wt._ellipsoidRadiiSquared = new Wt(40680631590769, 40680631590769, 40408299984661.445), Wt.ZERO = Object.freeze(new Wt(0, 0, 0)), Wt.ONE = Object.freeze(new Wt(1, 1, 1)), Wt.UNIT_X = Object.freeze(new Wt(1, 0, 0)), Wt.UNIT_Y = Object.freeze(new Wt(0, 1, 0)), Wt.UNIT_Z = Object.freeze(new Wt(0, 0, 1));
var Zt = class t {
	constructor(t, e, r, n) {
		this.x = t ?? 0, this.y = e ?? 0, this.z = r ?? 0, this.w = n ?? 0;
	}
	static fromElements(e, r, n, o, i) {
		return Tt(i) ? (i.x = e, i.y = r, i.z = n, i.w = o, i) : new t(e, r, n, o);
	}
	static fromColor(e, r) {
		return Rt.typeOf.object("color", e), Tt(r) ? (r.x = e.red, r.y = e.green, r.z = e.blue, r.w = e.alpha, r) : new t(e.red, e.green, e.blue, e.alpha);
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r.x = e.x, r.y = e.y, r.z = e.z, r.w = e.w, r) : new t(e.x, e.y, e.z, e.w);
	}
	static pack(t, e, r) {
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r++] = t.y, e[r++] = t.z, e[r] = t.w, e;
	}
	static unpack(e, r, n) {
		return Rt.defined("array", e), r = r ?? 0, Tt(n) || (n = new t()), n.x = e[r++], n.y = e[r++], n.z = e[r++], n.w = e[r], n;
	}
	static packArray(e, r) {
		Rt.defined("array", e);
		const n = e.length, o = 4 * n;
		if (Tt(r)) {
			if (!Array.isArray(r) && r.length !== o) throw new At("If result is a typed array, it must have exactly array.length * 4 elements");
			r.length !== o && (r.length = o);
		} else r = new Array(o);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 4 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (Rt.defined("array", e), Rt.typeOf.number.greaterThanOrEquals("array.length", e.length, 4), e.length % 4 != 0) throw new At("array length must be a multiple of 4.");
		const n = e.length;
		Tt(r) ? r.length = n / 4 : r = new Array(n / 4);
		for (let o = 0; o < n; o += 4) {
			const n = o / 4;
			r[n] = t.unpack(e, o, r[n]);
		}
		return r;
	}
	static maximumComponent(t) {
		return Rt.typeOf.object("cartesian", t), Math.max(t.x, t.y, t.z, t.w);
	}
	static minimumComponent(t) {
		return Rt.typeOf.object("cartesian", t), Math.min(t.x, t.y, t.z, t.w);
	}
	static minimumByComponent(t, e, r) {
		return Rt.typeOf.object("first", t), Rt.typeOf.object("second", e), Rt.typeOf.object("result", r), r.x = Math.min(t.x, e.x), r.y = Math.min(t.y, e.y), r.z = Math.min(t.z, e.z), r.w = Math.min(t.w, e.w), r;
	}
	static maximumByComponent(t, e, r) {
		return Rt.typeOf.object("first", t), Rt.typeOf.object("second", e), Rt.typeOf.object("result", r), r.x = Math.max(t.x, e.x), r.y = Math.max(t.y, e.y), r.z = Math.max(t.z, e.z), r.w = Math.max(t.w, e.w), r;
	}
	static clamp(t, e, r, n) {
		Rt.typeOf.object("value", t), Rt.typeOf.object("min", e), Rt.typeOf.object("max", r), Rt.typeOf.object("result", n);
		const o = Nt.clamp(t.x, e.x, r.x), i = Nt.clamp(t.y, e.y, r.y), a = Nt.clamp(t.z, e.z, r.z), s = Nt.clamp(t.w, e.w, r.w);
		return n.x = o, n.y = i, n.z = a, n.w = s, n;
	}
	static magnitudeSquared(t) {
		return Rt.typeOf.object("cartesian", t), t.x * t.x + t.y * t.y + t.z * t.z + t.w * t.w;
	}
	static magnitude(e) {
		return Math.sqrt(t.magnitudeSquared(e));
	}
	static distance(e, r) {
		return Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), t.subtract(e, r, Xt), t.magnitude(Xt);
	}
	static distanceSquared(e, r) {
		return Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), t.subtract(e, r, Xt), t.magnitudeSquared(Xt);
	}
	static normalize(e, r) {
		Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = t.magnitude(e);
		if (r.x = e.x / n, r.y = e.y / n, r.z = e.z / n, r.w = e.w / n, isNaN(r.x) || isNaN(r.y) || isNaN(r.z) || isNaN(r.w)) throw new At("normalized result is not a number");
		return r;
	}
	static dot(t, e) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z + t.w * e.w;
	}
	static multiplyComponents(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x * e.x, r.y = t.y * e.y, r.z = t.z * e.z, r.w = t.w * e.w, r;
	}
	static divideComponents(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x / e.x, r.y = t.y / e.y, r.z = t.z / e.z, r.w = t.w / e.w, r;
	}
	static add(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x + e.x, r.y = t.y + e.y, r.z = t.z + e.z, r.w = t.w + e.w, r;
	}
	static subtract(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x - e.x, r.y = t.y - e.y, r.z = t.z - e.z, r.w = t.w - e.w, r;
	}
	static multiplyByScalar(t, e, r) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.x = t.x * e, r.y = t.y * e, r.z = t.z * e, r.w = t.w * e, r;
	}
	static divideByScalar(t, e, r) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.x = t.x / e, r.y = t.y / e, r.z = t.z / e, r.w = t.w / e, r;
	}
	static negate(t, e) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = -t.w, e;
	}
	static abs(t, e) {
		return Rt.typeOf.object("cartesian", t), Rt.typeOf.object("result", e), e.x = Math.abs(t.x), e.y = Math.abs(t.y), e.z = Math.abs(t.z), e.w = Math.abs(t.w), e;
	}
	static lerp(e, r, n, o) {
		return Rt.typeOf.object("start", e), Rt.typeOf.object("end", r), Rt.typeOf.number("t", n), Rt.typeOf.object("result", o), t.multiplyByScalar(r, n, Qt), o = t.multiplyByScalar(e, 1 - n, o), t.add(Qt, o, o);
	}
	static mostOrthogonalAxis(e, r) {
		Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = t.normalize(e, Jt);
		return t.abs(n, n), n.x <= n.y ? n.x <= n.z ? n.x <= n.w ? t.clone(t.UNIT_X, r) : t.clone(t.UNIT_W, r) : n.z <= n.w ? t.clone(t.UNIT_Z, r) : t.clone(t.UNIT_W, r) : n.y <= n.z ? n.y <= n.w ? t.clone(t.UNIT_Y, r) : t.clone(t.UNIT_W, r) : n.z <= n.w ? t.clone(t.UNIT_Z, r) : t.clone(t.UNIT_W, r);
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t.x === e.x && t.y === e.y && t.z === e.z && t.w === e.w;
	}
	static equalsArray(t, e, r) {
		return t.x === e[r] && t.y === e[r + 1] && t.z === e[r + 2] && t.w === e[r + 3];
	}
	static equalsEpsilon(t, e, r, n) {
		return t === e || Tt(t) && Tt(e) && Nt.equalsEpsilon(t.x, e.x, r, n) && Nt.equalsEpsilon(t.y, e.y, r, n) && Nt.equalsEpsilon(t.z, e.z, r, n) && Nt.equalsEpsilon(t.w, e.w, r, n);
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
		return Rt.typeOf.number("value", e), Tt(r) || (r = new t()), te[0] = e, ne ? (r.x = ee[0], r.y = ee[1], r.z = ee[2], r.w = ee[3]) : (r.x = ee[3], r.y = ee[2], r.z = ee[1], r.w = ee[0]), r;
	}
	static unpackFloat(t) {
		return Rt.typeOf.object("packedFloat", t), ne ? (ee[0] = t.x, ee[1] = t.y, ee[2] = t.z, ee[3] = t.w) : (ee[0] = t.w, ee[1] = t.z, ee[2] = t.y, ee[3] = t.x), te[0];
	}
};
Zt.packedLength = 4, Zt.fromArray = Zt.unpack;
const Xt = new Zt(), Qt = new Zt(), Jt = new Zt();
Zt.ZERO = Object.freeze(new Zt(0, 0, 0, 0)), Zt.ONE = Object.freeze(new Zt(1, 1, 1, 1)), Zt.UNIT_X = Object.freeze(new Zt(1, 0, 0, 0)), Zt.UNIT_Y = Object.freeze(new Zt(0, 1, 0, 0)), Zt.UNIT_Z = Object.freeze(new Zt(0, 0, 1, 0)), Zt.UNIT_W = Object.freeze(new Zt(0, 0, 0, 1));
const te = /* @__PURE__ */ new Float32Array(1), ee = new Uint8Array(te.buffer), re = new Uint32Array([287454020]), ne = 68 === new Uint8Array(re.buffer)[0];
var oe = class t {
	constructor(t, e, r, n, o, i, a, s, c) {
		this[0] = t ?? 0, this[1] = n ?? 0, this[2] = a ?? 0, this[3] = e ?? 0, this[4] = o ?? 0, this[5] = s ?? 0, this[6] = r ?? 0, this[7] = i ?? 0, this[8] = c ?? 0;
	}
	static pack(t, e, r) {
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t[0], e[r++] = t[1], e[r++] = t[2], e[r++] = t[3], e[r++] = t[4], e[r++] = t[5], e[r++] = t[6], e[r++] = t[7], e[r] = t[8], e;
	}
	static unpack(e, r, n) {
		return Rt.defined("array", e), r = r ?? 0, Tt(n) || (n = new t()), n[0] = e[r++], n[1] = e[r++], n[2] = e[r++], n[3] = e[r++], n[4] = e[r++], n[5] = e[r++], n[6] = e[r++], n[7] = e[r++], n[8] = e[r], n;
	}
	static packArray(e, r) {
		Rt.defined("array", e);
		const n = e.length, o = 9 * n;
		if (Tt(r)) {
			if (!Array.isArray(r) && r.length !== o) throw new At("If result is a typed array, it must have exactly array.length * 9 elements");
			r.length !== o && (r.length = o);
		} else r = new Array(o);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 9 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (Rt.defined("array", e), Rt.typeOf.number.greaterThanOrEquals("array.length", e.length, 9), e.length % 9 != 0) throw new At("array length must be a multiple of 9.");
		const n = e.length;
		Tt(r) ? r.length = n / 9 : r = new Array(n / 9);
		for (let o = 0; o < n; o += 9) {
			const n = o / 9;
			r[n] = t.unpack(e, o, r[n]);
		}
		return r;
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = e[3], r[4] = e[4], r[5] = e[5], r[6] = e[6], r[7] = e[7], r[8] = e[8], r) : new t(e[0], e[3], e[6], e[1], e[4], e[7], e[2], e[5], e[8]);
	}
	static fromColumnMajorArray(e, r) {
		return Rt.defined("values", e), t.clone(e, r);
	}
	static fromRowMajorArray(e, r) {
		return Rt.defined("values", e), Tt(r) ? (r[0] = e[0], r[1] = e[3], r[2] = e[6], r[3] = e[1], r[4] = e[4], r[5] = e[7], r[6] = e[2], r[7] = e[5], r[8] = e[8], r) : new t(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8]);
	}
	static fromQuaternion(e, r) {
		Rt.typeOf.object("quaternion", e);
		const n = e.x * e.x, o = e.x * e.y, i = e.x * e.z, a = e.x * e.w, s = e.y * e.y, c = e.y * e.z, l = e.y * e.w, u = e.z * e.z, f = e.z * e.w, h = e.w * e.w, p = n - s - u + h, y = 2 * (o - f), m = 2 * (i + l), d = 2 * (o + f), O = -n + s - u + h, g = 2 * (c - a), b = 2 * (i - l), w = 2 * (c + a), E = -n - s + u + h;
		return Tt(r) ? (r[0] = p, r[1] = d, r[2] = b, r[3] = y, r[4] = O, r[5] = w, r[6] = m, r[7] = g, r[8] = E, r) : new t(p, y, m, d, O, g, b, w, E);
	}
	static fromHeadingPitchRoll(e, r) {
		Rt.typeOf.object("headingPitchRoll", e);
		const n = Math.cos(-e.pitch), o = Math.cos(-e.heading), i = Math.cos(e.roll), a = Math.sin(-e.pitch), s = Math.sin(-e.heading), c = Math.sin(e.roll), l = n * o, u = -i * s + c * a * o, f = c * s + i * a * o, h = n * s, p = i * o + c * a * s, y = -c * o + i * a * s, m = -a, d = c * n, O = i * n;
		return Tt(r) ? (r[0] = l, r[1] = h, r[2] = m, r[3] = u, r[4] = p, r[5] = d, r[6] = f, r[7] = y, r[8] = O, r) : new t(l, u, f, h, p, y, m, d, O);
	}
	static fromScale(e, r) {
		return Rt.typeOf.object("scale", e), Tt(r) ? (r[0] = e.x, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = e.y, r[5] = 0, r[6] = 0, r[7] = 0, r[8] = e.z, r) : new t(e.x, 0, 0, 0, e.y, 0, 0, 0, e.z);
	}
	static fromUniformScale(e, r) {
		return Rt.typeOf.number("scale", e), Tt(r) ? (r[0] = e, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = e, r[5] = 0, r[6] = 0, r[7] = 0, r[8] = e, r) : new t(e, 0, 0, 0, e, 0, 0, 0, e);
	}
	static fromCrossProduct(e, r) {
		return Rt.typeOf.object("vector", e), Tt(r) ? (r[0] = 0, r[1] = e.z, r[2] = -e.y, r[3] = -e.z, r[4] = 0, r[5] = e.x, r[6] = e.y, r[7] = -e.x, r[8] = 0, r) : new t(0, -e.z, e.y, e.z, 0, -e.x, -e.y, e.x, 0);
	}
	static fromRotationX(e, r) {
		Rt.typeOf.number("angle", e);
		const n = Math.cos(e), o = Math.sin(e);
		return Tt(r) ? (r[0] = 1, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = n, r[5] = o, r[6] = 0, r[7] = -o, r[8] = n, r) : new t(1, 0, 0, 0, n, -o, 0, o, n);
	}
	static fromRotationY(e, r) {
		Rt.typeOf.number("angle", e);
		const n = Math.cos(e), o = Math.sin(e);
		return Tt(r) ? (r[0] = n, r[1] = 0, r[2] = -o, r[3] = 0, r[4] = 1, r[5] = 0, r[6] = o, r[7] = 0, r[8] = n, r) : new t(n, 0, o, 0, 1, 0, -o, 0, n);
	}
	static fromRotationZ(e, r) {
		Rt.typeOf.number("angle", e);
		const n = Math.cos(e), o = Math.sin(e);
		return Tt(r) ? (r[0] = n, r[1] = o, r[2] = 0, r[3] = -o, r[4] = n, r[5] = 0, r[6] = 0, r[7] = 0, r[8] = 1, r) : new t(n, -o, 0, o, n, 0, 0, 0, 1);
	}
	static toArray(t, e) {
		return Rt.typeOf.object("matrix", t), Tt(e) ? (e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e[8] = t[8], e) : [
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
		return Rt.typeOf.number.greaterThanOrEquals("row", e, 0), Rt.typeOf.number.lessThanOrEquals("row", e, 2), Rt.typeOf.number.greaterThanOrEquals("column", t, 0), Rt.typeOf.number.lessThanOrEquals("column", t, 2), 3 * t + e;
	}
	static getColumn(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.number.greaterThanOrEquals("index", e, 0), Rt.typeOf.number.lessThanOrEquals("index", e, 2), Rt.typeOf.object("result", r);
		const n = 3 * e, o = t[n], i = t[n + 1], a = t[n + 2];
		return r.x = o, r.y = i, r.z = a, r;
	}
	static setColumn(e, r, n, o) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.number.greaterThanOrEquals("index", r, 0), Rt.typeOf.number.lessThanOrEquals("index", r, 2), Rt.typeOf.object("cartesian", n), Rt.typeOf.object("result", o);
		const i = 3 * r;
		return (o = t.clone(e, o))[i] = n.x, o[i + 1] = n.y, o[i + 2] = n.z, o;
	}
	static getRow(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.number.greaterThanOrEquals("index", e, 0), Rt.typeOf.number.lessThanOrEquals("index", e, 2), Rt.typeOf.object("result", r);
		const n = t[e], o = t[e + 3], i = t[e + 6];
		return r.x = n, r.y = o, r.z = i, r;
	}
	static setRow(e, r, n, o) {
		return Rt.typeOf.object("matrix", e), Rt.typeOf.number.greaterThanOrEquals("index", r, 0), Rt.typeOf.number.lessThanOrEquals("index", r, 2), Rt.typeOf.object("cartesian", n), Rt.typeOf.object("result", o), (o = t.clone(e, o))[r] = n.x, o[r + 3] = n.y, o[r + 6] = n.z, o;
	}
	static setScale(e, r, n) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("scale", r), Rt.typeOf.object("result", n);
		const o = t.getScale(e, ie), i = r.x / o.x, a = r.y / o.y, s = r.z / o.z;
		return n[0] = e[0] * i, n[1] = e[1] * i, n[2] = e[2] * i, n[3] = e[3] * a, n[4] = e[4] * a, n[5] = e[5] * a, n[6] = e[6] * s, n[7] = e[7] * s, n[8] = e[8] * s, n;
	}
	static setUniformScale(e, r, n) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.number("scale", r), Rt.typeOf.object("result", n);
		const o = t.getScale(e, ae), i = r / o.x, a = r / o.y, s = r / o.z;
		return n[0] = e[0] * i, n[1] = e[1] * i, n[2] = e[2] * i, n[3] = e[3] * a, n[4] = e[4] * a, n[5] = e[5] * a, n[6] = e[6] * s, n[7] = e[7] * s, n[8] = e[8] * s, n;
	}
	static getScale(t, e) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e), e.x = Wt.magnitude(Wt.fromElements(t[0], t[1], t[2], se)), e.y = Wt.magnitude(Wt.fromElements(t[3], t[4], t[5], se)), e.z = Wt.magnitude(Wt.fromElements(t[6], t[7], t[8], se)), e;
	}
	static getMaximumScale(e) {
		return t.getScale(e, ce), Wt.maximumComponent(ce);
	}
	static setRotation(e, r, n) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("result", n);
		const o = t.getScale(e, le);
		return n[0] = r[0] * o.x, n[1] = r[1] * o.x, n[2] = r[2] * o.x, n[3] = r[3] * o.y, n[4] = r[4] * o.y, n[5] = r[5] * o.y, n[6] = r[6] * o.z, n[7] = r[7] * o.z, n[8] = r[8] * o.z, n;
	}
	static getRotation(e, r) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("result", r);
		const n = t.getScale(e, ue);
		return r[0] = e[0] / n.x, r[1] = e[1] / n.x, r[2] = e[2] / n.x, r[3] = e[3] / n.y, r[4] = e[4] / n.y, r[5] = e[5] / n.y, r[6] = e[6] / n.z, r[7] = e[7] / n.z, r[8] = e[8] / n.z, r;
	}
	static multiply(t, e, r) {
		Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r);
		const n = t[0] * e[0] + t[3] * e[1] + t[6] * e[2], o = t[1] * e[0] + t[4] * e[1] + t[7] * e[2], i = t[2] * e[0] + t[5] * e[1] + t[8] * e[2], a = t[0] * e[3] + t[3] * e[4] + t[6] * e[5], s = t[1] * e[3] + t[4] * e[4] + t[7] * e[5], c = t[2] * e[3] + t[5] * e[4] + t[8] * e[5], l = t[0] * e[6] + t[3] * e[7] + t[6] * e[8], u = t[1] * e[6] + t[4] * e[7] + t[7] * e[8], f = t[2] * e[6] + t[5] * e[7] + t[8] * e[8];
		return r[0] = n, r[1] = o, r[2] = i, r[3] = a, r[4] = s, r[5] = c, r[6] = l, r[7] = u, r[8] = f, r;
	}
	static add(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r[0] = t[0] + e[0], r[1] = t[1] + e[1], r[2] = t[2] + e[2], r[3] = t[3] + e[3], r[4] = t[4] + e[4], r[5] = t[5] + e[5], r[6] = t[6] + e[6], r[7] = t[7] + e[7], r[8] = t[8] + e[8], r;
	}
	static subtract(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r[0] = t[0] - e[0], r[1] = t[1] - e[1], r[2] = t[2] - e[2], r[3] = t[3] - e[3], r[4] = t[4] - e[4], r[5] = t[5] - e[5], r[6] = t[6] - e[6], r[7] = t[7] - e[7], r[8] = t[8] - e[8], r;
	}
	static multiplyByVector(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = e.x, o = e.y, i = e.z, a = t[0] * n + t[3] * o + t[6] * i, s = t[1] * n + t[4] * o + t[7] * i, c = t[2] * n + t[5] * o + t[8] * i;
		return r.x = a, r.y = s, r.z = c, r;
	}
	static multiplyByScalar(t, e, r) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r[0] = t[0] * e, r[1] = t[1] * e, r[2] = t[2] * e, r[3] = t[3] * e, r[4] = t[4] * e, r[5] = t[5] * e, r[6] = t[6] * e, r[7] = t[7] * e, r[8] = t[8] * e, r;
	}
	static multiplyByScale(t, e, r) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("scale", e), Rt.typeOf.object("result", r), r[0] = t[0] * e.x, r[1] = t[1] * e.x, r[2] = t[2] * e.x, r[3] = t[3] * e.y, r[4] = t[4] * e.y, r[5] = t[5] * e.y, r[6] = t[6] * e.z, r[7] = t[7] * e.z, r[8] = t[8] * e.z, r;
	}
	static multiplyByUniformScale(t, e, r) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.number("scale", e), Rt.typeOf.object("result", r), r[0] = t[0] * e, r[1] = t[1] * e, r[2] = t[2] * e, r[3] = t[3] * e, r[4] = t[4] * e, r[5] = t[5] * e, r[6] = t[6] * e, r[7] = t[7] * e, r[8] = t[8] * e, r;
	}
	static negate(t, e) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e), e[0] = -t[0], e[1] = -t[1], e[2] = -t[2], e[3] = -t[3], e[4] = -t[4], e[5] = -t[5], e[6] = -t[6], e[7] = -t[7], e[8] = -t[8], e;
	}
	static transpose(t, e) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e);
		const r = t[0], n = t[3], o = t[6], i = t[1], a = t[4], s = t[7], c = t[2], l = t[5], u = t[8];
		return e[0] = r, e[1] = n, e[2] = o, e[3] = i, e[4] = a, e[5] = s, e[6] = c, e[7] = l, e[8] = u, e;
	}
	static computeEigenDecomposition(e, r) {
		Rt.typeOf.object("matrix", e);
		const n = Nt.EPSILON20;
		let o = 0, i = 0;
		Tt(r) || (r = {});
		const a = r.unitary = t.clone(t.IDENTITY, r.unitary), s = r.diagonal = t.clone(e, r.diagonal), c = n * function(t) {
			let e = 0;
			for (let r = 0; r < 9; ++r) {
				const n = t[r];
				e += n * n;
			}
			return Math.sqrt(e);
		}(s);
		for (; i < 10 && de(s) > c;) Oe(s, fe), t.transpose(fe, he), t.multiply(s, fe, s), t.multiply(he, s, s), t.multiply(a, fe, a), ++o > 2 && (++i, o = 0);
		return r;
	}
	static abs(t, e) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e), e[0] = Math.abs(t[0]), e[1] = Math.abs(t[1]), e[2] = Math.abs(t[2]), e[3] = Math.abs(t[3]), e[4] = Math.abs(t[4]), e[5] = Math.abs(t[5]), e[6] = Math.abs(t[6]), e[7] = Math.abs(t[7]), e[8] = Math.abs(t[8]), e;
	}
	static determinant(t) {
		Rt.typeOf.object("matrix", t);
		const e = t[0], r = t[3], n = t[6], o = t[1], i = t[4], a = t[7], s = t[2], c = t[5], l = t[8];
		return e * (i * l - c * a) + o * (c * n - r * l) + s * (r * a - i * n);
	}
	static inverse(e, r) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("result", r);
		const n = e[0], o = e[1], i = e[2], a = e[3], s = e[4], c = e[5], l = e[6], u = e[7], f = e[8], h = t.determinant(e);
		if (Math.abs(h) <= Nt.EPSILON15) throw new At("matrix is not invertible");
		r[0] = s * f - u * c, r[1] = u * i - o * f, r[2] = o * c - s * i, r[3] = l * c - a * f, r[4] = n * f - l * i, r[5] = a * i - n * c, r[6] = a * u - l * s, r[7] = l * o - n * u, r[8] = n * s - a * o;
		const p = 1 / h;
		return t.multiplyByScalar(r, p, r);
	}
	static inverseTranspose(e, r) {
		return Rt.typeOf.object("matrix", e), Rt.typeOf.object("result", r), t.inverse(t.transpose(e, pe), r);
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[3] === e[3] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[7] === e[7] && t[8] === e[8];
	}
	static equalsEpsilon(t, e, r) {
		return r = r ?? 0, t === e || Tt(t) && Tt(e) && Math.abs(t[0] - e[0]) <= r && Math.abs(t[1] - e[1]) <= r && Math.abs(t[2] - e[2]) <= r && Math.abs(t[3] - e[3]) <= r && Math.abs(t[4] - e[4]) <= r && Math.abs(t[5] - e[5]) <= r && Math.abs(t[6] - e[6]) <= r && Math.abs(t[7] - e[7]) <= r && Math.abs(t[8] - e[8]) <= r;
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
oe.packedLength = 9, oe.fromArray = oe.unpack, oe.IDENTITY = Object.freeze(new oe(1, 0, 0, 0, 1, 0, 0, 0, 1)), oe.ZERO = Object.freeze(new oe(0, 0, 0, 0, 0, 0, 0, 0, 0)), oe.COLUMN0ROW0 = 0, oe.COLUMN0ROW1 = 1, oe.COLUMN0ROW2 = 2, oe.COLUMN1ROW0 = 3, oe.COLUMN1ROW1 = 4, oe.COLUMN1ROW2 = 5, oe.COLUMN2ROW0 = 6, oe.COLUMN2ROW1 = 7, oe.COLUMN2ROW2 = 8;
const ie = new Wt(), ae = new Wt(), se = new Wt(), ce = new Wt(), le = new Wt(), ue = new Wt(), fe = new oe(), he = new oe(), pe = new oe(), ye = [
	1,
	0,
	0
], me = [
	2,
	2,
	1
];
function de(t) {
	let e = 0;
	for (let r = 0; r < 3; ++r) {
		const n = t[oe.getElementIndex(me[r], ye[r])];
		e += 2 * n * n;
	}
	return Math.sqrt(e);
}
function Oe(t, e) {
	const r = Nt.EPSILON15;
	let n = 0, o = 1;
	for (let l = 0; l < 3; ++l) {
		const e = Math.abs(t[oe.getElementIndex(me[l], ye[l])]);
		e > n && (o = l, n = e);
	}
	let i = 1, a = 0;
	const s = ye[o], c = me[o];
	if (Math.abs(t[oe.getElementIndex(c, s)]) > r) {
		const e = (t[oe.getElementIndex(c, c)] - t[oe.getElementIndex(s, s)]) / 2 / t[oe.getElementIndex(c, s)];
		let r;
		r = e < 0 ? -1 / (-e + Math.sqrt(1 + e * e)) : 1 / (e + Math.sqrt(1 + e * e)), i = 1 / Math.sqrt(1 + r * r), a = r * i;
	}
	return (e = oe.clone(oe.IDENTITY, e))[oe.getElementIndex(s, s)] = e[oe.getElementIndex(c, c)] = i, e[oe.getElementIndex(c, s)] = a, e[oe.getElementIndex(s, c)] = -a, e;
}
const ge = {};
function be(t) {
	let e;
	this.name = "RuntimeError", this.message = t;
	try {
		throw new Error();
	} catch (t) {
		e = t.stack;
	}
	this.stack = e;
}
ge.EMPTY_OBJECT = Object.freeze({}), ge.EMPTY_ARRAY = Object.freeze([]), Tt(Object.create) && (be.prototype = Object.create(Error.prototype), be.prototype.constructor = be), be.prototype.toString = function() {
	let t = `${this.name}: ${this.message}`;
	return Tt(this.stack) && (t += `\n${this.stack.toString()}`), t;
};
const we = {};
function Ee(t, e) {
	if (!Tt(t)) throw new At("identifier is required.");
	Tt(we[t]) || (we[t] = !0, console.warn(e ?? t));
}
Ee.geometryOutlines = "Entity geometry outlines are unsupported on terrain. Outlines will be disabled. To enable outlines, disable geometry terrain clamping by explicitly setting height to 0.", Ee.geometryZIndex = "Entity geometry with zIndex are unsupported when height or extrudedHeight are defined.  zIndex will be ignored", Ee.geometryHeightReference = "Entity corridor, ellipse, polygon or rectangle with heightReference must also have a defined height.  heightReference will be ignored", Ee.geometryExtrudedHeightReference = "Entity corridor, ellipse, polygon or rectangle with extrudedHeightReference must also have a defined extrudedHeight.  extrudedHeightReference will be ignored";
var xe = class t {
	constructor(t, e, r, n, o, i, a, s, c, l, u, f, h, p, y, m) {
		this[0] = t ?? 0, this[1] = o ?? 0, this[2] = c ?? 0, this[3] = h ?? 0, this[4] = e ?? 0, this[5] = i ?? 0, this[6] = l ?? 0, this[7] = p ?? 0, this[8] = r ?? 0, this[9] = a ?? 0, this[10] = u ?? 0, this[11] = y ?? 0, this[12] = n ?? 0, this[13] = s ?? 0, this[14] = f ?? 0, this[15] = m ?? 0;
	}
	static pack(t, e, r) {
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t[0], e[r++] = t[1], e[r++] = t[2], e[r++] = t[3], e[r++] = t[4], e[r++] = t[5], e[r++] = t[6], e[r++] = t[7], e[r++] = t[8], e[r++] = t[9], e[r++] = t[10], e[r++] = t[11], e[r++] = t[12], e[r++] = t[13], e[r++] = t[14], e[r] = t[15], e;
	}
	static unpack(e, r, n) {
		return Rt.defined("array", e), r = r ?? 0, Tt(n) || (n = new t()), n[0] = e[r++], n[1] = e[r++], n[2] = e[r++], n[3] = e[r++], n[4] = e[r++], n[5] = e[r++], n[6] = e[r++], n[7] = e[r++], n[8] = e[r++], n[9] = e[r++], n[10] = e[r++], n[11] = e[r++], n[12] = e[r++], n[13] = e[r++], n[14] = e[r++], n[15] = e[r], n;
	}
	static packArray(e, r) {
		Rt.defined("array", e);
		const n = e.length, o = 16 * n;
		if (Tt(r)) {
			if (!Array.isArray(r) && r.length !== o) throw new At("If result is a typed array, it must have exactly array.length * 16 elements");
			r.length !== o && (r.length = o);
		} else r = new Array(o);
		for (let i = 0; i < n; ++i) t.pack(e[i], r, 16 * i);
		return r;
	}
	static unpackArray(e, r) {
		if (Rt.defined("array", e), Rt.typeOf.number.greaterThanOrEquals("array.length", e.length, 16), e.length % 16 != 0) throw new At("array length must be a multiple of 16.");
		const n = e.length;
		Tt(r) ? r.length = n / 16 : r = new Array(n / 16);
		for (let o = 0; o < n; o += 16) {
			const n = o / 16;
			r[n] = t.unpack(e, o, r[n]);
		}
		return r;
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = e[3], r[4] = e[4], r[5] = e[5], r[6] = e[6], r[7] = e[7], r[8] = e[8], r[9] = e[9], r[10] = e[10], r[11] = e[11], r[12] = e[12], r[13] = e[13], r[14] = e[14], r[15] = e[15], r) : new t(e[0], e[4], e[8], e[12], e[1], e[5], e[9], e[13], e[2], e[6], e[10], e[14], e[3], e[7], e[11], e[15]);
	}
	static fromColumnMajorArray(e, r) {
		return Rt.defined("values", e), t.clone(e, r);
	}
	static fromRowMajorArray(e, r) {
		return Rt.defined("values", e), Tt(r) ? (r[0] = e[0], r[1] = e[4], r[2] = e[8], r[3] = e[12], r[4] = e[1], r[5] = e[5], r[6] = e[9], r[7] = e[13], r[8] = e[2], r[9] = e[6], r[10] = e[10], r[11] = e[14], r[12] = e[3], r[13] = e[7], r[14] = e[11], r[15] = e[15], r) : new t(e[0], e[1], e[2], e[3], e[4], e[5], e[6], e[7], e[8], e[9], e[10], e[11], e[12], e[13], e[14], e[15]);
	}
	static fromRotationTranslation(e, r, n) {
		return Rt.typeOf.object("rotation", e), r = r ?? Wt.ZERO, Tt(n) ? (n[0] = e[0], n[1] = e[1], n[2] = e[2], n[3] = 0, n[4] = e[3], n[5] = e[4], n[6] = e[5], n[7] = 0, n[8] = e[6], n[9] = e[7], n[10] = e[8], n[11] = 0, n[12] = r.x, n[13] = r.y, n[14] = r.z, n[15] = 1, n) : new t(e[0], e[3], e[6], r.x, e[1], e[4], e[7], r.y, e[2], e[5], e[8], r.z, 0, 0, 0, 1);
	}
	static fromTranslationQuaternionRotationScale(e, r, n, o) {
		Rt.typeOf.object("translation", e), Rt.typeOf.object("rotation", r), Rt.typeOf.object("scale", n), Tt(o) || (o = new t());
		const i = n.x, a = n.y, s = n.z, c = r.x * r.x, l = r.x * r.y, u = r.x * r.z, f = r.x * r.w, h = r.y * r.y, p = r.y * r.z, y = r.y * r.w, m = r.z * r.z, d = r.z * r.w, O = r.w * r.w, g = c - h - m + O, b = 2 * (l - d), w = 2 * (u + y), E = 2 * (l + d), x = -c + h - m + O, j = 2 * (p - f), S = 2 * (u - y), C = 2 * (p + f), z = -c - h + m + O;
		return o[0] = g * i, o[1] = E * i, o[2] = S * i, o[3] = 0, o[4] = b * a, o[5] = x * a, o[6] = C * a, o[7] = 0, o[8] = w * s, o[9] = j * s, o[10] = z * s, o[11] = 0, o[12] = e.x, o[13] = e.y, o[14] = e.z, o[15] = 1, o;
	}
	static fromTranslationRotationScale(e, r) {
		return Rt.typeOf.object("translationRotationScale", e), t.fromTranslationQuaternionRotationScale(e.translation, e.rotation, e.scale, r);
	}
	static fromTranslation(e, r) {
		return Rt.typeOf.object("translation", e), t.fromRotationTranslation(oe.IDENTITY, e, r);
	}
	static fromScale(e, r) {
		return Rt.typeOf.object("scale", e), Tt(r) ? (r[0] = e.x, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = 0, r[5] = e.y, r[6] = 0, r[7] = 0, r[8] = 0, r[9] = 0, r[10] = e.z, r[11] = 0, r[12] = 0, r[13] = 0, r[14] = 0, r[15] = 1, r) : new t(e.x, 0, 0, 0, 0, e.y, 0, 0, 0, 0, e.z, 0, 0, 0, 0, 1);
	}
	static fromUniformScale(e, r) {
		return Rt.typeOf.number("scale", e), Tt(r) ? (r[0] = e, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = 0, r[5] = e, r[6] = 0, r[7] = 0, r[8] = 0, r[9] = 0, r[10] = e, r[11] = 0, r[12] = 0, r[13] = 0, r[14] = 0, r[15] = 1, r) : new t(e, 0, 0, 0, 0, e, 0, 0, 0, 0, e, 0, 0, 0, 0, 1);
	}
	static fromRotation(e, r) {
		return Rt.typeOf.object("rotation", e), Tt(r) || (r = new t()), r[0] = e[0], r[1] = e[1], r[2] = e[2], r[3] = 0, r[4] = e[3], r[5] = e[4], r[6] = e[5], r[7] = 0, r[8] = e[6], r[9] = e[7], r[10] = e[8], r[11] = 0, r[12] = 0, r[13] = 0, r[14] = 0, r[15] = 1, r;
	}
	static fromCamera(e, r) {
		(function(t, e) {
			if (!Tt(t) || !Tt(e)) throw new At("identifier and message are required.");
			Ee(t, e);
		})("Matrix4.fromCamera", "This method has been deprecated and will be removed in Cesium 1.151. Use Camera.prototype.viewMatrix instead."), Rt.typeOf.object("camera", e);
		const n = e.position, o = e.direction, i = e.up;
		Rt.typeOf.object("camera.position", n), Rt.typeOf.object("camera.direction", o), Rt.typeOf.object("camera.up", i), Wt.normalize(o, je), Wt.normalize(Wt.cross(je, i, Se), Se), Wt.normalize(Wt.cross(Se, je, Ce), Ce);
		const a = Se.x, s = Se.y, c = Se.z, l = je.x, u = je.y, f = je.z, h = Ce.x, p = Ce.y, y = Ce.z, m = n.x, d = n.y, O = n.z, g = a * -m + s * -d + c * -O, b = h * -m + p * -d + y * -O, w = l * m + u * d + f * O;
		return Tt(r) ? (r[0] = a, r[1] = h, r[2] = -l, r[3] = 0, r[4] = s, r[5] = p, r[6] = -u, r[7] = 0, r[8] = c, r[9] = y, r[10] = -f, r[11] = 0, r[12] = g, r[13] = b, r[14] = w, r[15] = 1, r) : new t(a, s, c, g, h, p, y, b, -l, -u, -f, w, 0, 0, 0, 1);
	}
	static computePerspectiveFieldOfView(t, e, r, n, o) {
		Rt.typeOf.number.greaterThan("fovY", t, 0), Rt.typeOf.number.lessThan("fovY", t, Math.PI), Rt.typeOf.number.greaterThan("near", r, 0), Rt.typeOf.number.greaterThan("far", n, 0), Rt.typeOf.object("result", o);
		const i = 1 / Math.tan(.5 * t), a = i / e, s = (n + r) / (r - n), c = 2 * n * r / (r - n);
		return o[0] = a, o[1] = 0, o[2] = 0, o[3] = 0, o[4] = 0, o[5] = i, o[6] = 0, o[7] = 0, o[8] = 0, o[9] = 0, o[10] = s, o[11] = -1, o[12] = 0, o[13] = 0, o[14] = c, o[15] = 0, o;
	}
	static computeOrthographicOffCenter(t, e, r, n, o, i, a) {
		Rt.typeOf.number("left", t), Rt.typeOf.number("right", e), Rt.typeOf.number("bottom", r), Rt.typeOf.number("top", n), Rt.typeOf.number("near", o), Rt.typeOf.number("far", i), Rt.typeOf.object("result", a);
		let s = 1 / (e - t), c = 1 / (n - r), l = 1 / (i - o);
		const u = -(e + t) * s, f = -(n + r) * c, h = -(i + o) * l;
		return s *= 2, c *= 2, l *= -2, a[0] = s, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = c, a[6] = 0, a[7] = 0, a[8] = 0, a[9] = 0, a[10] = l, a[11] = 0, a[12] = u, a[13] = f, a[14] = h, a[15] = 1, a;
	}
	static computePerspectiveOffCenter(t, e, r, n, o, i, a) {
		Rt.typeOf.number("left", t), Rt.typeOf.number("right", e), Rt.typeOf.number("bottom", r), Rt.typeOf.number("top", n), Rt.typeOf.number("near", o), Rt.typeOf.number("far", i), Rt.typeOf.object("result", a);
		const s = 2 * o / (e - t), c = 2 * o / (n - r), l = (e + t) / (e - t), u = (n + r) / (n - r), f = -(i + o) / (i - o), h = -2 * i * o / (i - o);
		return a[0] = s, a[1] = 0, a[2] = 0, a[3] = 0, a[4] = 0, a[5] = c, a[6] = 0, a[7] = 0, a[8] = l, a[9] = u, a[10] = f, a[11] = -1, a[12] = 0, a[13] = 0, a[14] = h, a[15] = 0, a;
	}
	static computeInfinitePerspectiveOffCenter(t, e, r, n, o, i) {
		Rt.typeOf.number("left", t), Rt.typeOf.number("right", e), Rt.typeOf.number("bottom", r), Rt.typeOf.number("top", n), Rt.typeOf.number("near", o), Rt.typeOf.object("result", i);
		const a = 2 * o / (e - t), s = 2 * o / (n - r), c = (e + t) / (e - t), l = (n + r) / (n - r), u = -2 * o;
		return i[0] = a, i[1] = 0, i[2] = 0, i[3] = 0, i[4] = 0, i[5] = s, i[6] = 0, i[7] = 0, i[8] = c, i[9] = l, i[10] = -1, i[11] = -1, i[12] = 0, i[13] = 0, i[14] = u, i[15] = 0, i;
	}
	static computeViewportTransformation(e, r, n, o) {
		Tt(o) || (o = new t());
		const i = (e = e ?? ge.EMPTY_OBJECT).x ?? 0, a = e.y ?? 0;
		r = r ?? 0;
		const s = .5 * (e.width ?? 0), c = .5 * (e.height ?? 0), l = .5 * ((n = n ?? 1) - r), u = s, f = c, h = l, p = i + s, y = a + c, m = r + l;
		return o[0] = u, o[1] = 0, o[2] = 0, o[3] = 0, o[4] = 0, o[5] = f, o[6] = 0, o[7] = 0, o[8] = 0, o[9] = 0, o[10] = h, o[11] = 0, o[12] = p, o[13] = y, o[14] = m, o[15] = 1, o;
	}
	static computeView(t, e, r, n, o) {
		return Rt.typeOf.object("position", t), Rt.typeOf.object("direction", e), Rt.typeOf.object("up", r), Rt.typeOf.object("right", n), Rt.typeOf.object("result", o), o[0] = n.x, o[1] = r.x, o[2] = -e.x, o[3] = 0, o[4] = n.y, o[5] = r.y, o[6] = -e.y, o[7] = 0, o[8] = n.z, o[9] = r.z, o[10] = -e.z, o[11] = 0, o[12] = -Wt.dot(n, t), o[13] = -Wt.dot(r, t), o[14] = Wt.dot(e, t), o[15] = 1, o;
	}
	static toArray(t, e) {
		return Rt.typeOf.object("matrix", t), Tt(e) ? (e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[3], e[4] = t[4], e[5] = t[5], e[6] = t[6], e[7] = t[7], e[8] = t[8], e[9] = t[9], e[10] = t[10], e[11] = t[11], e[12] = t[12], e[13] = t[13], e[14] = t[14], e[15] = t[15], e) : [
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
		return Rt.typeOf.number.greaterThanOrEquals("row", e, 0), Rt.typeOf.number.lessThanOrEquals("row", e, 3), Rt.typeOf.number.greaterThanOrEquals("column", t, 0), Rt.typeOf.number.lessThanOrEquals("column", t, 3), 4 * t + e;
	}
	static getColumn(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.number.greaterThanOrEquals("index", e, 0), Rt.typeOf.number.lessThanOrEquals("index", e, 3), Rt.typeOf.object("result", r);
		const n = 4 * e, o = t[n], i = t[n + 1], a = t[n + 2], s = t[n + 3];
		return r.x = o, r.y = i, r.z = a, r.w = s, r;
	}
	static setColumn(e, r, n, o) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.number.greaterThanOrEquals("index", r, 0), Rt.typeOf.number.lessThanOrEquals("index", r, 3), Rt.typeOf.object("cartesian", n), Rt.typeOf.object("result", o);
		const i = 4 * r;
		return (o = t.clone(e, o))[i] = n.x, o[i + 1] = n.y, o[i + 2] = n.z, o[i + 3] = n.w, o;
	}
	static getRow(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.number.greaterThanOrEquals("index", e, 0), Rt.typeOf.number.lessThanOrEquals("index", e, 3), Rt.typeOf.object("result", r);
		const n = t[e], o = t[e + 4], i = t[e + 8], a = t[e + 12];
		return r.x = n, r.y = o, r.z = i, r.w = a, r;
	}
	static setRow(e, r, n, o) {
		return Rt.typeOf.object("matrix", e), Rt.typeOf.number.greaterThanOrEquals("index", r, 0), Rt.typeOf.number.lessThanOrEquals("index", r, 3), Rt.typeOf.object("cartesian", n), Rt.typeOf.object("result", o), (o = t.clone(e, o))[r] = n.x, o[r + 4] = n.y, o[r + 8] = n.z, o[r + 12] = n.w, o;
	}
	static setTranslation(t, e, r) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("translation", e), Rt.typeOf.object("result", r), r[0] = t[0], r[1] = t[1], r[2] = t[2], r[3] = t[3], r[4] = t[4], r[5] = t[5], r[6] = t[6], r[7] = t[7], r[8] = t[8], r[9] = t[9], r[10] = t[10], r[11] = t[11], r[12] = e.x, r[13] = e.y, r[14] = e.z, r[15] = t[15], r;
	}
	static setScale(e, r, n) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("scale", r), Rt.typeOf.object("result", n);
		const o = t.getScale(e, ze), i = r.x / o.x, a = r.y / o.y, s = r.z / o.z;
		return n[0] = e[0] * i, n[1] = e[1] * i, n[2] = e[2] * i, n[3] = e[3], n[4] = e[4] * a, n[5] = e[5] * a, n[6] = e[6] * a, n[7] = e[7], n[8] = e[8] * s, n[9] = e[9] * s, n[10] = e[10] * s, n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n;
	}
	static setUniformScale(e, r, n) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.number("scale", r), Rt.typeOf.object("result", n);
		const o = t.getScale(e, Me), i = r / o.x, a = r / o.y, s = r / o.z;
		return n[0] = e[0] * i, n[1] = e[1] * i, n[2] = e[2] * i, n[3] = e[3], n[4] = e[4] * a, n[5] = e[5] * a, n[6] = e[6] * a, n[7] = e[7], n[8] = e[8] * s, n[9] = e[9] * s, n[10] = e[10] * s, n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n;
	}
	static getScale(t, e) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e), e.x = Wt.magnitude(Wt.fromElements(t[0], t[1], t[2], Te)), e.y = Wt.magnitude(Wt.fromElements(t[4], t[5], t[6], Te)), e.z = Wt.magnitude(Wt.fromElements(t[8], t[9], t[10], Te)), e;
	}
	static getMaximumScale(e) {
		return t.getScale(e, Ae), Wt.maximumComponent(Ae);
	}
	static setRotation(e, r, n) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("result", n);
		const o = t.getScale(e, Re);
		return n[0] = r[0] * o.x, n[1] = r[1] * o.x, n[2] = r[2] * o.x, n[3] = e[3], n[4] = r[3] * o.y, n[5] = r[4] * o.y, n[6] = r[5] * o.y, n[7] = e[7], n[8] = r[6] * o.z, n[9] = r[7] * o.z, n[10] = r[8] * o.z, n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n;
	}
	static getRotation(e, r) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("result", r);
		const n = t.getScale(e, _e);
		return r[0] = e[0] / n.x, r[1] = e[1] / n.x, r[2] = e[2] / n.x, r[3] = e[4] / n.y, r[4] = e[5] / n.y, r[5] = e[6] / n.y, r[6] = e[8] / n.z, r[7] = e[9] / n.z, r[8] = e[10] / n.z, r;
	}
	static multiply(t, e, r) {
		Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r);
		const n = t[0], o = t[1], i = t[2], a = t[3], s = t[4], c = t[5], l = t[6], u = t[7], f = t[8], h = t[9], p = t[10], y = t[11], m = t[12], d = t[13], O = t[14], g = t[15], b = e[0], w = e[1], E = e[2], x = e[3], j = e[4], S = e[5], C = e[6], z = e[7], M = e[8], T = e[9], A = e[10], R = e[11], _ = e[12], I = e[13], N = e[14], q = e[15], P = n * b + s * w + f * E + m * x, L = o * b + c * w + h * E + d * x, F = i * b + l * w + p * E + O * x, v = a * b + u * w + y * E + g * x, D = n * j + s * S + f * C + m * z, B = o * j + c * S + h * C + d * z, U = i * j + l * S + p * C + O * z, W = a * j + u * S + y * C + g * z, G = n * M + s * T + f * A + m * R, k = o * M + c * T + h * A + d * R, $ = i * M + l * T + p * A + O * R, V = a * M + u * T + y * A + g * R, Y = n * _ + s * I + f * N + m * q, H = o * _ + c * I + h * N + d * q, K = i * _ + l * I + p * N + O * q, Z = a * _ + u * I + y * N + g * q;
		return r[0] = P, r[1] = L, r[2] = F, r[3] = v, r[4] = D, r[5] = B, r[6] = U, r[7] = W, r[8] = G, r[9] = k, r[10] = $, r[11] = V, r[12] = Y, r[13] = H, r[14] = K, r[15] = Z, r;
	}
	static add(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r[0] = t[0] + e[0], r[1] = t[1] + e[1], r[2] = t[2] + e[2], r[3] = t[3] + e[3], r[4] = t[4] + e[4], r[5] = t[5] + e[5], r[6] = t[6] + e[6], r[7] = t[7] + e[7], r[8] = t[8] + e[8], r[9] = t[9] + e[9], r[10] = t[10] + e[10], r[11] = t[11] + e[11], r[12] = t[12] + e[12], r[13] = t[13] + e[13], r[14] = t[14] + e[14], r[15] = t[15] + e[15], r;
	}
	static subtract(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r[0] = t[0] - e[0], r[1] = t[1] - e[1], r[2] = t[2] - e[2], r[3] = t[3] - e[3], r[4] = t[4] - e[4], r[5] = t[5] - e[5], r[6] = t[6] - e[6], r[7] = t[7] - e[7], r[8] = t[8] - e[8], r[9] = t[9] - e[9], r[10] = t[10] - e[10], r[11] = t[11] - e[11], r[12] = t[12] - e[12], r[13] = t[13] - e[13], r[14] = t[14] - e[14], r[15] = t[15] - e[15], r;
	}
	static multiplyTransformation(t, e, r) {
		Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r);
		const n = t[0], o = t[1], i = t[2], a = t[4], s = t[5], c = t[6], l = t[8], u = t[9], f = t[10], h = t[12], p = t[13], y = t[14], m = e[0], d = e[1], O = e[2], g = e[4], b = e[5], w = e[6], E = e[8], x = e[9], j = e[10], S = e[12], C = e[13], z = e[14], M = n * m + a * d + l * O, T = o * m + s * d + u * O, A = i * m + c * d + f * O, R = n * g + a * b + l * w, _ = o * g + s * b + u * w, I = i * g + c * b + f * w, N = n * E + a * x + l * j, q = o * E + s * x + u * j, P = i * E + c * x + f * j, L = n * S + a * C + l * z + h, F = o * S + s * C + u * z + p, v = i * S + c * C + f * z + y;
		return r[0] = M, r[1] = T, r[2] = A, r[3] = 0, r[4] = R, r[5] = _, r[6] = I, r[7] = 0, r[8] = N, r[9] = q, r[10] = P, r[11] = 0, r[12] = L, r[13] = F, r[14] = v, r[15] = 1, r;
	}
	static multiplyByMatrix3(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("rotation", e), Rt.typeOf.object("result", r);
		const n = t[0], o = t[1], i = t[2], a = t[4], s = t[5], c = t[6], l = t[8], u = t[9], f = t[10], h = e[0], p = e[1], y = e[2], m = e[3], d = e[4], O = e[5], g = e[6], b = e[7], w = e[8], E = n * h + a * p + l * y, x = o * h + s * p + u * y, j = i * h + c * p + f * y, S = n * m + a * d + l * O, C = o * m + s * d + u * O, z = i * m + c * d + f * O, M = n * g + a * b + l * w, T = o * g + s * b + u * w, A = i * g + c * b + f * w;
		return r[0] = E, r[1] = x, r[2] = j, r[3] = 0, r[4] = S, r[5] = C, r[6] = z, r[7] = 0, r[8] = M, r[9] = T, r[10] = A, r[11] = 0, r[12] = t[12], r[13] = t[13], r[14] = t[14], r[15] = t[15], r;
	}
	static multiplyByTranslation(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("translation", e), Rt.typeOf.object("result", r);
		const n = e.x, o = e.y, i = e.z, a = n * t[0] + o * t[4] + i * t[8] + t[12], s = n * t[1] + o * t[5] + i * t[9] + t[13], c = n * t[2] + o * t[6] + i * t[10] + t[14];
		return r[0] = t[0], r[1] = t[1], r[2] = t[2], r[3] = t[3], r[4] = t[4], r[5] = t[5], r[6] = t[6], r[7] = t[7], r[8] = t[8], r[9] = t[9], r[10] = t[10], r[11] = t[11], r[12] = a, r[13] = s, r[14] = c, r[15] = t[15], r;
	}
	static multiplyByScale(e, r, n) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("scale", r), Rt.typeOf.object("result", n);
		const o = r.x, i = r.y, a = r.z;
		return 1 === o && 1 === i && 1 === a ? t.clone(e, n) : (n[0] = o * e[0], n[1] = o * e[1], n[2] = o * e[2], n[3] = e[3], n[4] = i * e[4], n[5] = i * e[5], n[6] = i * e[6], n[7] = e[7], n[8] = a * e[8], n[9] = a * e[9], n[10] = a * e[10], n[11] = e[11], n[12] = e[12], n[13] = e[13], n[14] = e[14], n[15] = e[15], n);
	}
	static multiplyByUniformScale(t, e, r) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.number("scale", e), Rt.typeOf.object("result", r), r[0] = t[0] * e, r[1] = t[1] * e, r[2] = t[2] * e, r[3] = t[3], r[4] = t[4] * e, r[5] = t[5] * e, r[6] = t[6] * e, r[7] = t[7], r[8] = t[8] * e, r[9] = t[9] * e, r[10] = t[10] * e, r[11] = t[11], r[12] = t[12], r[13] = t[13], r[14] = t[14], r[15] = t[15], r;
	}
	static multiplyByVector(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = e.x, o = e.y, i = e.z, a = e.w, s = t[0] * n + t[4] * o + t[8] * i + t[12] * a, c = t[1] * n + t[5] * o + t[9] * i + t[13] * a, l = t[2] * n + t[6] * o + t[10] * i + t[14] * a, u = t[3] * n + t[7] * o + t[11] * i + t[15] * a;
		return r.x = s, r.y = c, r.z = l, r.w = u, r;
	}
	static multiplyByPointAsVector(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = e.x, o = e.y, i = e.z, a = t[0] * n + t[4] * o + t[8] * i, s = t[1] * n + t[5] * o + t[9] * i, c = t[2] * n + t[6] * o + t[10] * i;
		return r.x = a, r.y = s, r.z = c, r;
	}
	static multiplyByPoint(t, e, r) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("cartesian", e), Rt.typeOf.object("result", r);
		const n = e.x, o = e.y, i = e.z, a = t[0] * n + t[4] * o + t[8] * i + t[12], s = t[1] * n + t[5] * o + t[9] * i + t[13], c = t[2] * n + t[6] * o + t[10] * i + t[14];
		return r.x = a, r.y = s, r.z = c, r;
	}
	static multiplyByScalar(t, e, r) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r[0] = t[0] * e, r[1] = t[1] * e, r[2] = t[2] * e, r[3] = t[3] * e, r[4] = t[4] * e, r[5] = t[5] * e, r[6] = t[6] * e, r[7] = t[7] * e, r[8] = t[8] * e, r[9] = t[9] * e, r[10] = t[10] * e, r[11] = t[11] * e, r[12] = t[12] * e, r[13] = t[13] * e, r[14] = t[14] * e, r[15] = t[15] * e, r;
	}
	static negate(t, e) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e), e[0] = -t[0], e[1] = -t[1], e[2] = -t[2], e[3] = -t[3], e[4] = -t[4], e[5] = -t[5], e[6] = -t[6], e[7] = -t[7], e[8] = -t[8], e[9] = -t[9], e[10] = -t[10], e[11] = -t[11], e[12] = -t[12], e[13] = -t[13], e[14] = -t[14], e[15] = -t[15], e;
	}
	static transpose(t, e) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e);
		const r = t[1], n = t[2], o = t[3], i = t[6], a = t[7], s = t[11];
		return e[0] = t[0], e[1] = t[4], e[2] = t[8], e[3] = t[12], e[4] = r, e[5] = t[5], e[6] = t[9], e[7] = t[13], e[8] = n, e[9] = i, e[10] = t[10], e[11] = t[14], e[12] = o, e[13] = a, e[14] = s, e[15] = t[15], e;
	}
	static abs(t, e) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e), e[0] = Math.abs(t[0]), e[1] = Math.abs(t[1]), e[2] = Math.abs(t[2]), e[3] = Math.abs(t[3]), e[4] = Math.abs(t[4]), e[5] = Math.abs(t[5]), e[6] = Math.abs(t[6]), e[7] = Math.abs(t[7]), e[8] = Math.abs(t[8]), e[9] = Math.abs(t[9]), e[10] = Math.abs(t[10]), e[11] = Math.abs(t[11]), e[12] = Math.abs(t[12]), e[13] = Math.abs(t[13]), e[14] = Math.abs(t[14]), e[15] = Math.abs(t[15]), e;
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t[12] === e[12] && t[13] === e[13] && t[14] === e[14] && t[0] === e[0] && t[1] === e[1] && t[2] === e[2] && t[4] === e[4] && t[5] === e[5] && t[6] === e[6] && t[8] === e[8] && t[9] === e[9] && t[10] === e[10] && t[3] === e[3] && t[7] === e[7] && t[11] === e[11] && t[15] === e[15];
	}
	static equalsEpsilon(t, e, r) {
		return r = r ?? 0, t === e || Tt(t) && Tt(e) && Math.abs(t[0] - e[0]) <= r && Math.abs(t[1] - e[1]) <= r && Math.abs(t[2] - e[2]) <= r && Math.abs(t[3] - e[3]) <= r && Math.abs(t[4] - e[4]) <= r && Math.abs(t[5] - e[5]) <= r && Math.abs(t[6] - e[6]) <= r && Math.abs(t[7] - e[7]) <= r && Math.abs(t[8] - e[8]) <= r && Math.abs(t[9] - e[9]) <= r && Math.abs(t[10] - e[10]) <= r && Math.abs(t[11] - e[11]) <= r && Math.abs(t[12] - e[12]) <= r && Math.abs(t[13] - e[13]) <= r && Math.abs(t[14] - e[14]) <= r && Math.abs(t[15] - e[15]) <= r;
	}
	static getTranslation(t, e) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e), e.x = t[12], e.y = t[13], e.z = t[14], e;
	}
	static getMatrix3(t, e) {
		return Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e), e[0] = t[0], e[1] = t[1], e[2] = t[2], e[3] = t[4], e[4] = t[5], e[5] = t[6], e[6] = t[8], e[7] = t[9], e[8] = t[10], e;
	}
	static inverse(e, r) {
		Rt.typeOf.object("matrix", e), Rt.typeOf.object("result", r);
		const n = e[0], o = e[4], i = e[8], a = e[12], s = e[1], c = e[5], l = e[9], u = e[13], f = e[2], h = e[6], p = e[10], y = e[14], m = e[3], d = e[7], O = e[11], g = e[15];
		let b = p * g, w = y * O, E = h * g, x = y * d, j = h * O, S = p * d, C = f * g, z = y * m, M = f * O, T = p * m, A = f * d, R = h * m;
		const _ = b * c + x * l + j * u - (w * c + E * l + S * u), I = w * s + C * l + T * u - (b * s + z * l + M * u), N = E * s + z * c + A * u - (x * s + C * c + R * u), q = S * s + M * c + R * l - (j * s + T * c + A * l), P = w * o + E * i + S * a - (b * o + x * i + j * a), L = b * n + z * i + M * a - (w * n + C * i + T * a), F = x * n + C * o + R * a - (E * n + z * o + A * a), v = j * n + T * o + A * i - (S * n + M * o + R * i);
		b = i * u, w = a * l, E = o * u, x = a * c, j = o * l, S = i * c, C = n * u, z = a * s, M = n * l, T = i * s, A = n * c, R = o * s;
		const D = b * d + x * O + j * g - (w * d + E * O + S * g), B = w * m + C * O + T * g - (b * m + z * O + M * g), U = E * m + z * d + A * g - (x * m + C * d + R * g), W = S * m + M * d + R * O - (j * m + T * d + A * O), G = E * p + S * y + w * h - (j * y + b * h + x * p), k = M * y + b * f + z * p - (C * p + T * y + w * f), $ = C * h + R * y + x * f - (A * y + E * f + z * h), V = A * p + j * f + T * h - (M * h + R * p + S * f);
		let Y = n * _ + o * I + i * N + a * q;
		if (Math.abs(Y) < Nt.EPSILON21) {
			if (oe.equalsEpsilon(t.getMatrix3(e, Ie), Ne, Nt.EPSILON7) && Zt.equals(t.getRow(e, 3, qe), Pe)) return r[0] = 0, r[1] = 0, r[2] = 0, r[3] = 0, r[4] = 0, r[5] = 0, r[6] = 0, r[7] = 0, r[8] = 0, r[9] = 0, r[10] = 0, r[11] = 0, r[12] = -e[12], r[13] = -e[13], r[14] = -e[14], r[15] = 1, r;
			throw new be("matrix is not invertible because its determinate is zero.");
		}
		return Y = 1 / Y, r[0] = _ * Y, r[1] = I * Y, r[2] = N * Y, r[3] = q * Y, r[4] = P * Y, r[5] = L * Y, r[6] = F * Y, r[7] = v * Y, r[8] = D * Y, r[9] = B * Y, r[10] = U * Y, r[11] = W * Y, r[12] = G * Y, r[13] = k * Y, r[14] = $ * Y, r[15] = V * Y, r;
	}
	static inverseTransformation(t, e) {
		Rt.typeOf.object("matrix", t), Rt.typeOf.object("result", e);
		const r = t[0], n = t[1], o = t[2], i = t[4], a = t[5], s = t[6], c = t[8], l = t[9], u = t[10], f = t[12], h = t[13], p = t[14], y = -r * f - n * h - o * p, m = -i * f - a * h - s * p, d = -c * f - l * h - u * p;
		return e[0] = r, e[1] = i, e[2] = c, e[3] = 0, e[4] = n, e[5] = a, e[6] = l, e[7] = 0, e[8] = o, e[9] = s, e[10] = u, e[11] = 0, e[12] = y, e[13] = m, e[14] = d, e[15] = 1, e;
	}
	static inverseTranspose(e, r) {
		return Rt.typeOf.object("matrix", e), Rt.typeOf.object("result", r), t.inverse(t.transpose(e, Le), r);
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
xe.packedLength = 16, xe.fromArray = xe.unpack, xe.IDENTITY = Object.freeze(new xe(1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1)), xe.ZERO = Object.freeze(new xe(0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0)), xe.COLUMN0ROW0 = 0, xe.COLUMN0ROW1 = 1, xe.COLUMN0ROW2 = 2, xe.COLUMN0ROW3 = 3, xe.COLUMN1ROW0 = 4, xe.COLUMN1ROW1 = 5, xe.COLUMN1ROW2 = 6, xe.COLUMN1ROW3 = 7, xe.COLUMN2ROW0 = 8, xe.COLUMN2ROW1 = 9, xe.COLUMN2ROW2 = 10, xe.COLUMN2ROW3 = 11, xe.COLUMN3ROW0 = 12, xe.COLUMN3ROW1 = 13, xe.COLUMN3ROW2 = 14, xe.COLUMN3ROW3 = 15;
const je = new Wt(), Se = new Wt(), Ce = new Wt(), ze = new Wt(), Me = new Wt(), Te = new Wt(), Ae = new Wt(), Re = new Wt(), _e = new Wt(), Ie = new oe(), Ne = new oe(), qe = new Zt(), Pe = new Zt(0, 0, 0, 1), Le = new xe(), Fe = {
	OUTSIDE: -1,
	INTERSECTING: 0,
	INSIDE: 1
};
Object.freeze(Fe);
const ve = new Wt(), De = new Wt();
function Be(t, e, r, n, o) {
	if (!Tt(t)) throw new At("cartesian is required.");
	if (!Tt(e)) throw new At("oneOverRadii is required.");
	if (!Tt(r)) throw new At("oneOverRadiiSquared is required.");
	if (!Tt(n)) throw new At("centerToleranceSquared is required.");
	const i = t.x, a = t.y, s = t.z, c = e.x, l = e.y, u = e.z, f = i * i * c * c, h = a * a * l * l, p = s * s * u * u, y = f + h + p, m = Math.sqrt(1 / y), d = Wt.multiplyByScalar(t, m, ve);
	if (y < n) return isFinite(m) ? Wt.clone(d, o) : void 0;
	const O = r.x, g = r.y, b = r.z, w = De;
	w.x = d.x * O * 2, w.y = d.y * g * 2, w.z = d.z * b * 2;
	let E, x, j, S, C, z, M, T, A, R, _, I = (1 - m) * Wt.magnitude(t) / (.5 * Wt.magnitude(w)), N = 0;
	do
		I -= N, j = 1 / (1 + I * O), S = 1 / (1 + I * g), C = 1 / (1 + I * b), z = j * j, M = S * S, T = C * C, A = z * j, R = M * S, _ = T * C, E = f * z + h * M + p * T - 1, x = f * A * O + h * R * g + p * _ * b, N = E / (-2 * x);
	while (Math.abs(E) > Nt.EPSILON12);
	return Tt(o) ? (o.x = i * j, o.y = a * S, o.z = s * C, o) : new Wt(i * j, a * S, s * C);
}
var Ue = class t {
	constructor(t, e, r) {
		this.longitude = t ?? 0, this.latitude = e ?? 0, this.height = r ?? 0;
	}
	static fromRadians(e, r, n, o) {
		return Rt.typeOf.number("longitude", e), Rt.typeOf.number("latitude", r), n = n ?? 0, Tt(o) ? (o.longitude = e, o.latitude = r, o.height = n, o) : new t(e, r, n);
	}
	static fromDegrees(e, r, n, o) {
		return Rt.typeOf.number("longitude", e), Rt.typeOf.number("latitude", r), e = Nt.toRadians(e), r = Nt.toRadians(r), t.fromRadians(e, r, n, o);
	}
	static fromCartesian(e, r, n) {
		const o = Tt(r) ? r.oneOverRadii : t._ellipsoidOneOverRadii, i = Tt(r) ? r.oneOverRadiiSquared : t._ellipsoidOneOverRadiiSquared, a = Be(e, o, i, Tt(r) ? r._centerToleranceSquared : t._ellipsoidCenterToleranceSquared, Ge);
		if (!Tt(a)) return;
		let s = Wt.multiplyComponents(a, i, We);
		s = Wt.normalize(s, s);
		const c = Wt.subtract(e, a, ke), l = Math.atan2(s.y, s.x), u = Math.asin(s.z), f = Nt.sign(Wt.dot(c, e)) * Wt.magnitude(c);
		return Tt(n) ? (n.longitude = l, n.latitude = u, n.height = f, n) : new t(l, u, f);
	}
	static toCartesian(t, e, r) {
		return Rt.defined("cartographic", t), Wt.fromRadians(t.longitude, t.latitude, t.height, e, r);
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r.longitude = e.longitude, r.latitude = e.latitude, r.height = e.height, r) : new t(e.longitude, e.latitude, e.height);
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t.longitude === e.longitude && t.latitude === e.latitude && t.height === e.height;
	}
	static equalsEpsilon(t, e, r) {
		return r = r ?? 0, t === e || Tt(t) && Tt(e) && Math.abs(t.longitude - e.longitude) <= r && Math.abs(t.latitude - e.latitude) <= r && Math.abs(t.height - e.height) <= r;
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
	static _ellipsoidOneOverRadii = new Wt(1 / 6378137, 1 / 6378137, 1 / 6356752.314245179);
	static _ellipsoidOneOverRadiiSquared = new Wt(1 / 40680631590769, 1 / 40680631590769, 1 / 40408299984661.445);
	static _ellipsoidCenterToleranceSquared = Nt.EPSILON1;
};
Ue.ZERO = Object.freeze(new Ue(0, 0, 0));
const We = new Wt(), Ge = new Wt(), ke = new Wt();
function $e(t, e, r, n) {
	e = e ?? 0, r = r ?? 0, n = n ?? 0, Rt.typeOf.number.greaterThanOrEquals("x", e, 0), Rt.typeOf.number.greaterThanOrEquals("y", r, 0), Rt.typeOf.number.greaterThanOrEquals("z", n, 0), t._radii = new Wt(e, r, n), t._radiiSquared = new Wt(e * e, r * r, n * n), t._radiiToTheFourth = new Wt(e * e * e * e, r * r * r * r, n * n * n * n), t._oneOverRadii = new Wt(0 === e ? 0 : 1 / e, 0 === r ? 0 : 1 / r, 0 === n ? 0 : 1 / n), t._oneOverRadiiSquared = new Wt(0 === e ? 0 : 1 / (e * e), 0 === r ? 0 : 1 / (r * r), 0 === n ? 0 : 1 / (n * n)), t._minimumRadius = Math.min(e, r, n), t._maximumRadius = Math.max(e, r, n), t._centerToleranceSquared = Nt.EPSILON1, 0 !== t._radiiSquared.z && (t._squaredXOverSquaredZ = t._radiiSquared.x / t._radiiSquared.z);
}
var Ve = class t {
	constructor(t, e, r) {
		this._radii = void 0, this._radiiSquared = void 0, this._radiiToTheFourth = void 0, this._oneOverRadii = void 0, this._oneOverRadiiSquared = void 0, this._minimumRadius = void 0, this._maximumRadius = void 0, this._centerToleranceSquared = void 0, this._squaredXOverSquaredZ = void 0, $e(this, t, e, r);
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
		if (!Tt(e)) return;
		const n = e._radii;
		return Tt(r) ? (Wt.clone(n, r._radii), Wt.clone(e._radiiSquared, r._radiiSquared), Wt.clone(e._radiiToTheFourth, r._radiiToTheFourth), Wt.clone(e._oneOverRadii, r._oneOverRadii), Wt.clone(e._oneOverRadiiSquared, r._oneOverRadiiSquared), r._minimumRadius = e._minimumRadius, r._maximumRadius = e._maximumRadius, r._centerToleranceSquared = e._centerToleranceSquared, r) : new t(n.x, n.y, n.z);
	}
	static fromCartesian3(e, r) {
		return Tt(r) || (r = new t()), Tt(e) ? ($e(r, e.x, e.y, e.z), r) : r;
	}
	static get default() {
		return t._default;
	}
	static set default(e) {
		Rt.typeOf.object("value", e), t._default = e, Wt._ellipsoidRadiiSquared = e.radiiSquared, Ue._ellipsoidOneOverRadii = e.oneOverRadii, Ue._ellipsoidOneOverRadiiSquared = e.oneOverRadiiSquared, Ue._ellipsoidCenterToleranceSquared = e._centerToleranceSquared;
	}
	clone(e) {
		return t.clone(this, e);
	}
	static pack(t, e, r) {
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, Wt.pack(t._radii, e, r), e;
	}
	static unpack(e, r, n) {
		Rt.defined("array", e), r = r ?? 0;
		const o = Wt.unpack(e, r);
		return t.fromCartesian3(o, n);
	}
	geodeticSurfaceNormalCartographic(t, e) {
		Rt.typeOf.object("cartographic", t);
		const r = t.longitude, n = t.latitude, o = Math.cos(n), i = o * Math.cos(r), a = o * Math.sin(r), s = Math.sin(n);
		return Tt(e) || (e = new Wt()), e.x = i, e.y = a, e.z = s, Wt.normalize(e, e);
	}
	geodeticSurfaceNormal(t, e) {
		if (Rt.typeOf.object("cartesian", t), isNaN(t.x) || isNaN(t.y) || isNaN(t.z)) throw new At("cartesian has a NaN component");
		if (!Wt.equalsEpsilon(t, Wt.ZERO, Nt.EPSILON14)) return Tt(e) || (e = new Wt()), e = Wt.multiplyComponents(t, this._oneOverRadiiSquared, e), Wt.normalize(e, e);
	}
	cartographicToCartesian(t, e) {
		const r = Ye, n = He;
		this.geodeticSurfaceNormalCartographic(t, r), Wt.multiplyComponents(this._radiiSquared, r, n);
		const o = Math.sqrt(Wt.dot(r, n));
		return Wt.divideByScalar(n, o, n), Wt.multiplyByScalar(r, t.height, r), Tt(e) || (e = new Wt()), Wt.add(n, r, e);
	}
	cartographicArrayToCartesianArray(t, e) {
		Rt.defined("cartographics", t);
		const r = t.length;
		Tt(e) ? e.length = r : e = new Array(r);
		for (let n = 0; n < r; n++) e[n] = this.cartographicToCartesian(t[n], e[n]);
		return e;
	}
	cartesianToCartographic(t, e) {
		const r = this.scaleToGeodeticSurface(t, Ze);
		if (!Tt(r)) return;
		const n = this.geodeticSurfaceNormal(r, Ke), o = Wt.subtract(t, r, Xe), i = Math.atan2(n.y, n.x), a = Math.asin(n.z), s = Nt.sign(Wt.dot(o, t)) * Wt.magnitude(o);
		return Tt(e) ? (e.longitude = i, e.latitude = a, e.height = s, e) : new Ue(i, a, s);
	}
	cartesianArrayToCartographicArray(t, e) {
		Rt.defined("cartesians", t);
		const r = t.length;
		Tt(e) ? e.length = r : e = new Array(r);
		for (let n = 0; n < r; ++n) e[n] = this.cartesianToCartographic(t[n], e[n]);
		return e;
	}
	scaleToGeodeticSurface(t, e) {
		return Be(t, this._oneOverRadii, this._oneOverRadiiSquared, this._centerToleranceSquared, e);
	}
	scaleToGeocentricSurface(t, e) {
		Rt.typeOf.object("cartesian", t), Tt(e) || (e = new Wt());
		const r = t.x, n = t.y, o = t.z, i = this._oneOverRadiiSquared, a = 1 / Math.sqrt(r * r * i.x + n * n * i.y + o * o * i.z);
		return Wt.multiplyByScalar(t, a, e);
	}
	transformPositionToScaledSpace(t, e) {
		return Tt(e) || (e = new Wt()), Wt.multiplyComponents(t, this._oneOverRadii, e);
	}
	transformPositionFromScaledSpace(t, e) {
		return Tt(e) || (e = new Wt()), Wt.multiplyComponents(t, this._radii, e);
	}
	equals(t) {
		return this === t || Tt(t) && Wt.equals(this._radii, t._radii);
	}
	toString() {
		return this._radii.toString();
	}
	getSurfaceNormalIntersectionWithZAxis(t, e, r) {
		if (Rt.typeOf.object("position", t), !Nt.equalsEpsilon(this._radii.x, this._radii.y, Nt.EPSILON15)) throw new At("Ellipsoid must be an ellipsoid of revolution (radii.x == radii.y)");
		Rt.typeOf.number.greaterThan("Ellipsoid.radii.z", this._radii.z, 0), e = e ?? 0;
		const n = this._squaredXOverSquaredZ;
		if (Tt(r) || (r = new Wt()), r.x = 0, r.y = 0, r.z = t.z * (1 - n), !(Math.abs(r.z) >= this._radii.z - e)) return r;
	}
	getLocalCurvature(t, e) {
		Rt.typeOf.object("surfacePosition", t), Tt(e) || (e = new Lt());
		const r = this.getSurfaceNormalIntersectionWithZAxis(t, 0, Qe), n = Wt.distance(t, r), o = n * (this.minimumRadius * n / this.maximumRadius ** 2) ** 2;
		return Lt.fromElements(1 / n, 1 / o, e);
	}
	surfaceArea(t) {
		Rt.typeOf.object("rectangle", t);
		const e = t.west;
		let r = t.east;
		const n = t.south, o = t.north;
		for (; r < e;) r += Nt.TWO_PI;
		const i = this._radiiSquared, a = i.x, s = i.y, c = i.z, l = a * s;
		return er(n, o, function(t) {
			const n = Math.cos(t), o = Math.sin(t);
			return Math.cos(t) * er(e, r, function(t) {
				const e = Math.cos(t), r = Math.sin(t);
				return Math.sqrt(l * o * o + c * (s * e * e + a * r * r) * n * n);
			});
		});
	}
};
Ve.WGS84 = Object.freeze(new Ve(6378137, 6378137, 6356752.314245179)), Ve.UNIT_SPHERE = Object.freeze(new Ve(1, 1, 1)), Ve.MOON = Object.freeze(new Ve(Nt.LUNAR_RADIUS, Nt.LUNAR_RADIUS, Nt.LUNAR_RADIUS)), Ve.MARS = Object.freeze(new Ve(3396190, 3396190, 3376200)), Ve._default = Ve.WGS84, Ve.packedLength = Wt.packedLength, Ve.prototype.geocentricSurfaceNormal = Wt.normalize;
const Ye = new Wt(), He = new Wt(), Ke = new Wt(), Ze = new Wt(), Xe = new Wt(), Qe = new Wt(), Je = [
	.14887433898163,
	.43339539412925,
	.67940956829902,
	.86506336668898,
	.97390652851717,
	0
], tr = [
	.29552422471475,
	.26926671930999,
	.21908636251598,
	.14945134915058,
	.066671344308684,
	0
];
function er(t, e, r) {
	Rt.typeOf.number("a", t), Rt.typeOf.number("b", e), Rt.typeOf.func("func", r);
	const n = .5 * (e + t), o = .5 * (e - t);
	let i = 0;
	for (let a = 0; a < 5; a++) {
		const t = o * Je[a];
		i += tr[a] * (r(n + t) + r(n - t));
	}
	return i *= o, i;
}
var rr = class t {
	constructor(t, e, r) {
		this.heading = t ?? 0, this.pitch = e ?? 0, this.roll = r ?? 0;
	}
	static fromQuaternion(e, r) {
		if (!Tt(e)) throw new At("quaternion is required");
		Tt(r) || (r = new t());
		const n = 2 * (e.w * e.y - e.z * e.x), o = 1 - 2 * (e.x * e.x + e.y * e.y), i = 2 * (e.w * e.x + e.y * e.z), a = 1 - 2 * (e.y * e.y + e.z * e.z), s = 2 * (e.w * e.z + e.x * e.y);
		return r.heading = -Math.atan2(s, a), r.roll = Math.atan2(i, o), r.pitch = -Nt.asinClamped(n), r;
	}
	static fromDegrees(e, r, n, o) {
		if (!Tt(e)) throw new At("heading is required");
		if (!Tt(r)) throw new At("pitch is required");
		if (!Tt(n)) throw new At("roll is required");
		return Tt(o) || (o = new t()), o.heading = e * Nt.RADIANS_PER_DEGREE, o.pitch = r * Nt.RADIANS_PER_DEGREE, o.roll = n * Nt.RADIANS_PER_DEGREE, o;
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r.heading = e.heading, r.pitch = e.pitch, r.roll = e.roll, r) : new t(e.heading, e.pitch, e.roll);
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t.heading === e.heading && t.pitch === e.pitch && t.roll === e.roll;
	}
	static equalsEpsilon(t, e, r, n) {
		return t === e || Tt(t) && Tt(e) && Nt.equalsEpsilon(t.heading, e.heading, r, n) && Nt.equalsEpsilon(t.pitch, e.pitch, r, n) && Nt.equalsEpsilon(t.roll, e.roll, r, n);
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
function nr(t, e, r, n) {
	this.x = t ?? 0, this.y = e ?? 0, this.z = r ?? 0, this.w = n ?? 0;
}
let or = new Wt();
nr.fromAxisAngle = function(t, e, r) {
	Rt.typeOf.object("axis", t), Rt.typeOf.number("angle", e);
	const n = e / 2, o = Math.sin(n);
	or = Wt.normalize(t, or);
	const i = or.x * o, a = or.y * o, s = or.z * o, c = Math.cos(n);
	return Tt(r) ? (r.x = i, r.y = a, r.z = s, r.w = c, r) : new nr(i, a, s, c);
};
const ir = [
	1,
	2,
	0
], ar = new Array(3);
nr.fromRotationMatrix = function(t, e) {
	let r, n, o, i, a;
	Rt.typeOf.object("matrix", t);
	const s = t[oe.COLUMN0ROW0], c = t[oe.COLUMN1ROW1], l = t[oe.COLUMN2ROW2], u = s + c + l;
	if (u > 0) r = Math.sqrt(u + 1), a = .5 * r, r = .5 / r, n = (t[oe.COLUMN1ROW2] - t[oe.COLUMN2ROW1]) * r, o = (t[oe.COLUMN2ROW0] - t[oe.COLUMN0ROW2]) * r, i = (t[oe.COLUMN0ROW1] - t[oe.COLUMN1ROW0]) * r;
	else {
		const e = ir;
		let u = 0;
		c > s && (u = 1), l > s && l > c && (u = 2);
		const f = e[u], h = e[f];
		r = Math.sqrt(t[oe.getElementIndex(u, u)] - t[oe.getElementIndex(f, f)] - t[oe.getElementIndex(h, h)] + 1);
		const p = ar;
		p[u] = .5 * r, r = .5 / r, a = (t[oe.getElementIndex(h, f)] - t[oe.getElementIndex(f, h)]) * r, p[f] = (t[oe.getElementIndex(f, u)] + t[oe.getElementIndex(u, f)]) * r, p[h] = (t[oe.getElementIndex(h, u)] + t[oe.getElementIndex(u, h)]) * r, n = -p[0], o = -p[1], i = -p[2];
	}
	return Tt(e) ? (e.x = n, e.y = o, e.z = i, e.w = a, e) : new nr(n, o, i, a);
};
const sr = new nr();
let cr = new nr(), lr = new nr(), ur = new nr();
nr.fromHeadingPitchRoll = function(t, e) {
	return Rt.typeOf.object("headingPitchRoll", t), ur = nr.fromAxisAngle(Wt.UNIT_X, t.roll, sr), lr = nr.fromAxisAngle(Wt.UNIT_Y, -t.pitch, e), e = nr.multiply(lr, ur, lr), cr = nr.fromAxisAngle(Wt.UNIT_Z, -t.heading, sr), nr.multiply(cr, e, e);
};
const fr = new Wt(), hr = new Wt(), pr = new nr(), yr = new nr(), mr = new nr();
nr.packedLength = 4, nr.pack = function(t, e, r) {
	return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r++] = t.y, e[r++] = t.z, e[r] = t.w, e;
}, nr.unpack = function(t, e, r) {
	return Rt.defined("array", t), e = e ?? 0, Tt(r) || (r = new nr()), r.x = t[e], r.y = t[e + 1], r.z = t[e + 2], r.w = t[e + 3], r;
}, nr.packedInterpolationLength = 3, nr.convertPackedArrayForInterpolation = function(t, e, r, n) {
	nr.unpack(t, 4 * r, mr), nr.conjugate(mr, mr);
	for (let o = 0, i = r - e + 1; o < i; o++) {
		const r = 3 * o;
		nr.unpack(t, 4 * (e + o), pr), nr.multiply(pr, mr, pr), pr.w < 0 && nr.negate(pr, pr), nr.computeAxis(pr, fr);
		const i = nr.computeAngle(pr);
		Tt(n) || (n = []), n[r] = fr.x * i, n[r + 1] = fr.y * i, n[r + 2] = fr.z * i;
	}
}, nr.unpackInterpolationResult = function(t, e, r, n, o) {
	Tt(o) || (o = new nr()), Wt.fromArray(t, 0, hr);
	const i = Wt.magnitude(hr);
	return nr.unpack(e, 4 * n, yr), 0 === i ? nr.clone(nr.IDENTITY, pr) : nr.fromAxisAngle(hr, i, pr), nr.multiply(pr, yr, o);
}, nr.clone = function(t, e) {
	if (Tt(t)) return Tt(e) ? (e.x = t.x, e.y = t.y, e.z = t.z, e.w = t.w, e) : new nr(t.x, t.y, t.z, t.w);
}, nr.conjugate = function(t, e) {
	return Rt.typeOf.object("quaternion", t), Rt.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = t.w, e;
}, nr.magnitudeSquared = function(t) {
	return Rt.typeOf.object("quaternion", t), t.x * t.x + t.y * t.y + t.z * t.z + t.w * t.w;
}, nr.magnitude = function(t) {
	return Math.sqrt(nr.magnitudeSquared(t));
}, nr.normalize = function(t, e) {
	Rt.typeOf.object("result", e);
	const r = 1 / nr.magnitude(t), n = t.x * r, o = t.y * r, i = t.z * r, a = t.w * r;
	return e.x = n, e.y = o, e.z = i, e.w = a, e;
}, nr.inverse = function(t, e) {
	Rt.typeOf.object("result", e);
	const r = nr.magnitudeSquared(t);
	return e = nr.conjugate(t, e), nr.multiplyByScalar(e, 1 / r, e);
}, nr.add = function(t, e, r) {
	return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x + e.x, r.y = t.y + e.y, r.z = t.z + e.z, r.w = t.w + e.w, r;
}, nr.subtract = function(t, e, r) {
	return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.x = t.x - e.x, r.y = t.y - e.y, r.z = t.z - e.z, r.w = t.w - e.w, r;
}, nr.negate = function(t, e) {
	return Rt.typeOf.object("quaternion", t), Rt.typeOf.object("result", e), e.x = -t.x, e.y = -t.y, e.z = -t.z, e.w = -t.w, e;
}, nr.dot = function(t, e) {
	return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), t.x * e.x + t.y * e.y + t.z * e.z + t.w * e.w;
}, nr.multiply = function(t, e, r) {
	Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r);
	const n = t.x, o = t.y, i = t.z, a = t.w, s = e.x, c = e.y, l = e.z, u = e.w, f = a * s + n * u + o * l - i * c, h = a * c - n * l + o * u + i * s, p = a * l + n * c - o * s + i * u, y = a * u - n * s - o * c - i * l;
	return r.x = f, r.y = h, r.z = p, r.w = y, r;
}, nr.multiplyByScalar = function(t, e, r) {
	return Rt.typeOf.object("quaternion", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.x = t.x * e, r.y = t.y * e, r.z = t.z * e, r.w = t.w * e, r;
}, nr.divideByScalar = function(t, e, r) {
	return Rt.typeOf.object("quaternion", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.x = t.x / e, r.y = t.y / e, r.z = t.z / e, r.w = t.w / e, r;
}, nr.computeAxis = function(t, e) {
	Rt.typeOf.object("quaternion", t), Rt.typeOf.object("result", e);
	const r = t.w;
	if (Math.abs(r - 1) < Nt.EPSILON6 || Math.abs(r + 1) < Nt.EPSILON6) return e.x = 1, e.y = e.z = 0, e;
	const n = 1 / Math.sqrt(1 - r * r);
	return e.x = t.x * n, e.y = t.y * n, e.z = t.z * n, e;
}, nr.computeAngle = function(t) {
	return Rt.typeOf.object("quaternion", t), Math.abs(t.w - 1) < Nt.EPSILON6 ? 0 : 2 * Math.acos(t.w);
};
let dr = new nr();
nr.lerp = function(t, e, r, n) {
	return Rt.typeOf.object("start", t), Rt.typeOf.object("end", e), Rt.typeOf.number("t", r), Rt.typeOf.object("result", n), dr = nr.multiplyByScalar(e, r, dr), n = nr.multiplyByScalar(t, 1 - r, n), nr.add(dr, n, n);
};
let Or = new nr(), gr = new nr(), br = new nr();
nr.slerp = function(t, e, r, n) {
	Rt.typeOf.object("start", t), Rt.typeOf.object("end", e), Rt.typeOf.number("t", r), Rt.typeOf.object("result", n);
	let o = nr.dot(t, e), i = e;
	if (o < 0 && (o = -o, i = Or = nr.negate(e, Or)), 1 - o < Nt.EPSILON6) return nr.lerp(t, i, r, n);
	const a = Math.acos(o);
	return gr = nr.multiplyByScalar(t, Math.sin((1 - r) * a), gr), br = nr.multiplyByScalar(i, Math.sin(r * a), br), n = nr.add(gr, br, n), nr.multiplyByScalar(n, 1 / Math.sin(a), n);
}, nr.log = function(t, e) {
	Rt.typeOf.object("quaternion", t), Rt.typeOf.object("result", e);
	const r = Nt.acosClamped(t.w);
	let n = 0;
	return 0 !== r && (n = r / Math.sin(r)), Wt.multiplyByScalar(t, n, e);
}, nr.exp = function(t, e) {
	Rt.typeOf.object("cartesian", t), Rt.typeOf.object("result", e);
	const r = Wt.magnitude(t);
	let n = 0;
	return 0 !== r && (n = Math.sin(r) / r), e.x = t.x * n, e.y = t.y * n, e.z = t.z * n, e.w = Math.cos(r), e;
};
const wr = new Wt(), Er = new Wt(), xr = new nr(), jr = new nr();
nr.computeInnerQuadrangle = function(t, e, r, n) {
	Rt.typeOf.object("q0", t), Rt.typeOf.object("q1", e), Rt.typeOf.object("q2", r), Rt.typeOf.object("result", n);
	const o = nr.conjugate(e, xr);
	nr.multiply(o, r, jr);
	const i = nr.log(jr, wr);
	nr.multiply(o, t, jr);
	const a = nr.log(jr, Er);
	return Wt.add(i, a, i), Wt.multiplyByScalar(i, .25, i), Wt.negate(i, i), nr.exp(i, xr), nr.multiply(e, xr, n);
}, nr.squad = function(t, e, r, n, o, i) {
	Rt.typeOf.object("q0", t), Rt.typeOf.object("q1", e), Rt.typeOf.object("s0", r), Rt.typeOf.object("s1", n), Rt.typeOf.number("t", o), Rt.typeOf.object("result", i);
	const a = nr.slerp(t, e, o, xr), s = nr.slerp(r, n, o, jr);
	return nr.slerp(a, s, 2 * o * (1 - o), i);
};
const Sr = new nr(), Cr = 1.9011074535173003, zr = /* @__PURE__ */ new Float32Array(8), Mr = /* @__PURE__ */ new Float32Array(8), Tr = /* @__PURE__ */ new Float32Array(8), Ar = /* @__PURE__ */ new Float32Array(8);
for (let xo = 0; xo < 7; ++xo) {
	const t = xo + 1, e = 2 * t + 1;
	zr[xo] = 1 / (t * e), Mr[xo] = t / e;
}
zr[7] = Cr / 136, Mr[7] = 8 * Cr / 17, nr.fastSlerp = function(t, e, r, n) {
	Rt.typeOf.object("start", t), Rt.typeOf.object("end", e), Rt.typeOf.number("t", r), Rt.typeOf.object("result", n);
	let o, i = nr.dot(t, e);
	i >= 0 ? o = 1 : (o = -1, i = -i);
	const a = i - 1, s = 1 - r, c = r * r, l = s * s;
	for (let p = 7; p >= 0; --p) Tr[p] = (zr[p] * c - Mr[p]) * a, Ar[p] = (zr[p] * l - Mr[p]) * a;
	const u = o * r * (1 + Tr[0] * (1 + Tr[1] * (1 + Tr[2] * (1 + Tr[3] * (1 + Tr[4] * (1 + Tr[5] * (1 + Tr[6] * (1 + Tr[7])))))))), f = s * (1 + Ar[0] * (1 + Ar[1] * (1 + Ar[2] * (1 + Ar[3] * (1 + Ar[4] * (1 + Ar[5] * (1 + Ar[6] * (1 + Ar[7])))))))), h = nr.multiplyByScalar(t, f, Sr);
	return nr.multiplyByScalar(e, u, n), nr.add(h, n, n);
}, nr.fastSquad = function(t, e, r, n, o, i) {
	Rt.typeOf.object("q0", t), Rt.typeOf.object("q1", e), Rt.typeOf.object("s0", r), Rt.typeOf.object("s1", n), Rt.typeOf.number("t", o), Rt.typeOf.object("result", i);
	const a = nr.fastSlerp(t, e, o, xr), s = nr.fastSlerp(r, n, o, jr);
	return nr.fastSlerp(a, s, 2 * o * (1 - o), i);
}, nr.equals = function(t, e) {
	return t === e || Tt(t) && Tt(e) && t.x === e.x && t.y === e.y && t.z === e.z && t.w === e.w;
}, nr.equalsEpsilon = function(t, e, r) {
	return r = r ?? 0, t === e || Tt(t) && Tt(e) && Math.abs(t.x - e.x) <= r && Math.abs(t.y - e.y) <= r && Math.abs(t.z - e.z) <= r && Math.abs(t.w - e.w) <= r;
}, nr.ZERO = Object.freeze(new nr(0, 0, 0, 0)), nr.IDENTITY = Object.freeze(new nr(0, 0, 0, 1)), nr.prototype.clone = function(t) {
	return nr.clone(this, t);
}, nr.prototype.equals = function(t) {
	return nr.equals(this, t);
}, nr.prototype.equalsEpsilon = function(t, e) {
	return nr.equalsEpsilon(this, t, e);
}, nr.prototype.toString = function() {
	return `(${this.x}, ${this.y}, ${this.z}, ${this.w})`;
};
const Rr = {}, _r = {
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
}, Ir = {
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
}, Nr = {}, qr = {
	east: new Wt(),
	north: new Wt(),
	up: new Wt(),
	west: new Wt(),
	south: new Wt(),
	down: new Wt()
};
let Pr = new Wt(), Lr = new Wt(), Fr = new Wt();
Rr.localFrameToFixedFrameGenerator = function(t, e) {
	if (!_r.hasOwnProperty(t) || !_r[t].hasOwnProperty(e)) throw new At("firstAxis and secondAxis must be east, north, up, west, south or down.");
	const r = _r[t][e], n = t + e;
	if (Tt(Nr[n])) return Nr[n];
	const o = function(n, o, i) {
		if (!Tt(n)) throw new At("origin is required.");
		if (isNaN(n.x) || isNaN(n.y) || isNaN(n.z)) throw new At("origin has a NaN component");
		if (Tt(i) || (i = new xe()), Wt.equalsEpsilon(n, Wt.ZERO, Nt.EPSILON14)) Wt.unpack(Ir[t], 0, Pr), Wt.unpack(Ir[e], 0, Lr), Wt.unpack(Ir[r], 0, Fr);
		else if (Nt.equalsEpsilon(n.x, 0, Nt.EPSILON14) && Nt.equalsEpsilon(n.y, 0, Nt.EPSILON14)) {
			const o = Nt.sign(n.z);
			Wt.unpack(Ir[t], 0, Pr), "east" !== t && "west" !== t && Wt.multiplyByScalar(Pr, o, Pr), Wt.unpack(Ir[e], 0, Lr), "east" !== e && "west" !== e && Wt.multiplyByScalar(Lr, o, Lr), Wt.unpack(Ir[r], 0, Fr), "east" !== r && "west" !== r && Wt.multiplyByScalar(Fr, o, Fr);
		} else {
			(o = o ?? Ve.default).geodeticSurfaceNormal(n, qr.up);
			const i = qr.up, a = qr.east;
			a.x = -n.y, a.y = n.x, a.z = 0, Wt.normalize(a, qr.east), Wt.cross(i, a, qr.north), Wt.multiplyByScalar(qr.up, -1, qr.down), Wt.multiplyByScalar(qr.east, -1, qr.west), Wt.multiplyByScalar(qr.north, -1, qr.south), Pr = qr[t], Lr = qr[e], Fr = qr[r];
		}
		return i[0] = Pr.x, i[1] = Pr.y, i[2] = Pr.z, i[3] = 0, i[4] = Lr.x, i[5] = Lr.y, i[6] = Lr.z, i[7] = 0, i[8] = Fr.x, i[9] = Fr.y, i[10] = Fr.z, i[11] = 0, i[12] = n.x, i[13] = n.y, i[14] = n.z, i[15] = 1, i;
	};
	return Nr[n] = o, o;
}, Rr.eastNorthUpToFixedFrame = Rr.localFrameToFixedFrameGenerator("east", "north"), Rr.northEastDownToFixedFrame = Rr.localFrameToFixedFrameGenerator("north", "east"), Rr.northUpEastToFixedFrame = Rr.localFrameToFixedFrameGenerator("north", "up"), Rr.northWestUpToFixedFrame = Rr.localFrameToFixedFrameGenerator("north", "west");
const vr = new nr(), Dr = new Wt(1, 1, 1), Br = new xe();
Rr.headingPitchRollToFixedFrame = function(t, e, r, n, o) {
	Rt.typeOf.object("HeadingPitchRoll", e), n = n ?? Rr.eastNorthUpToFixedFrame;
	const i = nr.fromHeadingPitchRoll(e, vr), a = xe.fromTranslationQuaternionRotationScale(Wt.ZERO, i, Dr, Br);
	return o = n(t, r, o), xe.multiply(o, a, o);
};
const Ur = new xe(), Wr = new oe();
Rr.headingPitchRollQuaternion = function(t, e, r, n, o) {
	Rt.typeOf.object("HeadingPitchRoll", e);
	const i = Rr.headingPitchRollToFixedFrame(t, e, r, n, Ur), a = xe.getMatrix3(i, Wr);
	return nr.fromRotationMatrix(a, o);
};
const Gr = new Wt(1, 1, 1), kr = new Wt(), $r = new xe(), Vr = new xe(), Yr = new oe(), Hr = new nr();
Rr.fixedFrameToHeadingPitchRoll = function(t, e, r, n) {
	Rt.defined("transform", t), e = e ?? Ve.default, r = r ?? Rr.eastNorthUpToFixedFrame, Tt(n) || (n = new rr());
	const o = xe.getTranslation(t, kr);
	if (Wt.equals(o, Wt.ZERO)) return n.heading = 0, n.pitch = 0, n.roll = 0, n;
	let i = xe.inverseTransformation(r(o, e, $r), $r), a = xe.setScale(t, Gr, Vr);
	a = xe.setTranslation(a, Wt.ZERO, a), i = xe.multiply(i, a, i);
	let s = nr.fromRotationMatrix(xe.getMatrix3(i, Yr), Hr);
	return s = nr.normalize(s, s), rr.fromQuaternion(s, n);
};
const Kr = new Zt();
Rr.pointToWindowCoordinates = function(t, e, r, n) {
	return (n = Rr.pointToGLWindowCoordinates(t, e, r, n)).y = 2 * e[5] - n.y, n;
}, Rr.pointToGLWindowCoordinates = function(t, e, r, n) {
	if (!Tt(t)) throw new At("modelViewProjectionMatrix is required.");
	if (!Tt(e)) throw new At("viewportTransformation is required.");
	if (!Tt(r)) throw new At("point is required.");
	Tt(n) || (n = new Lt());
	const o = Kr;
	return xe.multiplyByVector(t, Zt.fromElements(r.x, r.y, r.z, 1, o), o), Zt.multiplyByScalar(o, 1 / o.w, o), xe.multiplyByVector(e, o, o), Lt.fromCartesian4(o, n);
};
const Zr = new Wt(), Xr = new Wt(), Qr = new Wt();
Rr.rotationMatrixFromPositionVelocity = function(t, e, r, n) {
	if (!Tt(t)) throw new At("position is required.");
	if (!Tt(e)) throw new At("velocity is required.");
	const o = (r ?? Ve.default).geodeticSurfaceNormal(t, Zr);
	let i = Wt.cross(e, o, Xr);
	Wt.equalsEpsilon(i, Wt.ZERO, Nt.EPSILON6) && (i = Wt.clone(Wt.UNIT_X, i));
	const a = Wt.cross(i, e, Qr);
	return Wt.normalize(a, a), Wt.cross(e, a, i), Wt.negate(i, i), Wt.normalize(i, i), Tt(n) || (n = new oe()), n[0] = e.x, n[1] = e.y, n[2] = e.z, n[3] = i.x, n[4] = i.y, n[5] = i.z, n[6] = a.x, n[7] = a.y, n[8] = a.z, n;
}, Rr.SWIZZLE_3D_TO_2D_MATRIX = Object.freeze(new xe(0, 0, 1, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 0, 1));
const Jr = new Ue(), tn = new Wt(), en = new Wt(), rn = new oe(), nn = new xe(), on = new xe();
Rr.basisTo2D = function(t, e, r) {
	if (!Tt(t)) throw new At("projection is required.");
	if (!Tt(e)) throw new At("matrix is required.");
	if (!Tt(r)) throw new At("result is required.");
	const n = xe.getTranslation(e, en), o = t.ellipsoid;
	let i;
	if (Wt.equals(n, Wt.ZERO)) i = Wt.clone(Wt.ZERO, tn);
	else {
		const e = o.cartesianToCartographic(n, Jr);
		i = t.project(e, tn), Wt.fromElements(i.z, i.x, i.y, i);
	}
	const a = Rr.eastNorthUpToFixedFrame(n, o, nn), s = xe.inverseTransformation(a, on), c = xe.getMatrix3(e, rn), l = xe.multiplyByMatrix3(s, c, r);
	return xe.multiply(Rr.SWIZZLE_3D_TO_2D_MATRIX, l, r), xe.setTranslation(r, i, r), r;
}, Rr.ellipsoidTo2DModelMatrix = function(t, e, r) {
	if (!Tt(t)) throw new At("projection is required.");
	if (!Tt(e)) throw new At("center is required.");
	if (!Tt(r)) throw new At("result is required.");
	const n = t.ellipsoid, o = Rr.eastNorthUpToFixedFrame(e, n, nn), i = xe.inverseTransformation(o, on), a = n.cartesianToCartographic(e, Jr), s = t.project(a, tn);
	Wt.fromElements(s.z, s.x, s.y, s);
	const c = xe.fromTranslation(s, nn);
	return xe.multiply(Rr.SWIZZLE_3D_TO_2D_MATRIX, i, r), xe.multiply(c, r, r), r;
};
var an = class t {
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
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t.west, e[r++] = t.south, e[r++] = t.east, e[r] = t.north, e;
	}
	static unpack(e, r, n) {
		return Rt.defined("array", e), r = r ?? 0, Tt(n) || (n = new t()), n.west = e[r++], n.south = e[r++], n.east = e[r++], n.north = e[r], n;
	}
	static computeWidth(t) {
		Rt.typeOf.object("rectangle", t);
		let e = t.east;
		const r = t.west;
		return e < r && (e += Nt.TWO_PI), e - r;
	}
	static computeHeight(t) {
		return Rt.typeOf.object("rectangle", t), t.north - t.south;
	}
	static fromDegrees(e, r, n, o, i) {
		return e = Nt.toRadians(e ?? 0), r = Nt.toRadians(r ?? 0), n = Nt.toRadians(n ?? 0), o = Nt.toRadians(o ?? 0), Tt(i) ? (i.west = e, i.south = r, i.east = n, i.north = o, i) : new t(e, r, n, o);
	}
	static fromRadians(e, r, n, o, i) {
		return Tt(i) ? (i.west = e ?? 0, i.south = r ?? 0, i.east = n ?? 0, i.north = o ?? 0, i) : new t(e, r, n, o);
	}
	static fromCartographicArray(e, r) {
		Rt.defined("cartographics", e);
		let n = Number.MAX_VALUE, o = -Number.MAX_VALUE, i = Number.MAX_VALUE, a = -Number.MAX_VALUE, s = Number.MAX_VALUE, c = -Number.MAX_VALUE;
		for (let t = 0, l = e.length; t < l; t++) {
			const r = e[t];
			n = Math.min(n, r.longitude), o = Math.max(o, r.longitude), s = Math.min(s, r.latitude), c = Math.max(c, r.latitude);
			const l = r.longitude >= 0 ? r.longitude : r.longitude + Nt.TWO_PI;
			i = Math.min(i, l), a = Math.max(a, l);
		}
		return o - n > a - i && (n = i, o = a, o > Nt.PI && (o -= Nt.TWO_PI), n > Nt.PI && (n -= Nt.TWO_PI)), Tt(r) ? (r.west = n, r.south = s, r.east = o, r.north = c, r) : new t(n, s, o, c);
	}
	static fromCartesianArray(e, r, n) {
		Rt.defined("cartesians", e), r = r ?? Ve.default;
		let o = Number.MAX_VALUE, i = -Number.MAX_VALUE, a = Number.MAX_VALUE, s = -Number.MAX_VALUE, c = Number.MAX_VALUE, l = -Number.MAX_VALUE;
		for (let t = 0, u = e.length; t < u; t++) {
			const n = r.cartesianToCartographic(e[t]);
			o = Math.min(o, n.longitude), i = Math.max(i, n.longitude), c = Math.min(c, n.latitude), l = Math.max(l, n.latitude);
			const u = n.longitude >= 0 ? n.longitude : n.longitude + Nt.TWO_PI;
			a = Math.min(a, u), s = Math.max(s, u);
		}
		return i - o > s - a && (o = a, i = s, i > Nt.PI && (i -= Nt.TWO_PI), o > Nt.PI && (o -= Nt.TWO_PI)), Tt(n) ? (n.west = o, n.south = c, n.east = i, n.north = l, n) : new t(o, c, i, l);
	}
	static fromBoundingSphere(e, r, n) {
		Rt.typeOf.object("boundingSphere", e);
		const o = e.center, i = e.radius;
		if (Tt(r) || (r = Ve.default), Tt(n) || (n = new t()), Wt.equals(o, Wt.ZERO)) return t.clone(t.MAX_VALUE, n), n;
		const a = Rr.eastNorthUpToFixedFrame(o, r, sn), s = xe.multiplyByPointAsVector(a, Wt.UNIT_X, cn);
		Wt.normalize(s, s);
		const c = xe.multiplyByPointAsVector(a, Wt.UNIT_Y, ln);
		Wt.normalize(c, c), Wt.multiplyByScalar(c, i, c), Wt.multiplyByScalar(s, i, s);
		const l = Wt.negate(c, fn), u = Wt.negate(s, un), f = hn;
		let h = f[0];
		return Wt.add(o, c, h), h = f[1], Wt.add(o, u, h), h = f[2], Wt.add(o, l, h), h = f[3], Wt.add(o, s, h), f[4] = o, t.fromCartesianArray(f, r, n);
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r.west = e.west, r.south = e.south, r.east = e.east, r.north = e.north, r) : new t(e.west, e.south, e.east, e.north);
	}
	static equalsEpsilon(t, e, r) {
		return r = r ?? 0, t === e || Tt(t) && Tt(e) && Math.abs(t.west - e.west) <= r && Math.abs(t.south - e.south) <= r && Math.abs(t.east - e.east) <= r && Math.abs(t.north - e.north) <= r;
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t.west === e.west && t.south === e.south && t.east === e.east && t.north === e.north;
	}
	equalsEpsilon(e, r) {
		return t.equalsEpsilon(this, e, r);
	}
	static _validate(t) {
		Rt.typeOf.object("rectangle", t);
		const e = t.north;
		Rt.typeOf.number.greaterThanOrEquals("north", e, -Nt.PI_OVER_TWO), Rt.typeOf.number.lessThanOrEquals("north", e, Nt.PI_OVER_TWO);
		const r = t.south;
		Rt.typeOf.number.greaterThanOrEquals("south", r, -Nt.PI_OVER_TWO), Rt.typeOf.number.lessThanOrEquals("south", r, Nt.PI_OVER_TWO);
		const n = t.west;
		Rt.typeOf.number.greaterThanOrEquals("west", n, -Math.PI), Rt.typeOf.number.lessThanOrEquals("west", n, Math.PI);
		const o = t.east;
		Rt.typeOf.number.greaterThanOrEquals("east", o, -Math.PI), Rt.typeOf.number.lessThanOrEquals("east", o, Math.PI);
	}
	static southwest(t, e) {
		return Rt.typeOf.object("rectangle", t), Tt(e) ? (e.longitude = t.west, e.latitude = t.south, e.height = 0, e) : new Ue(t.west, t.south);
	}
	static northwest(t, e) {
		return Rt.typeOf.object("rectangle", t), Tt(e) ? (e.longitude = t.west, e.latitude = t.north, e.height = 0, e) : new Ue(t.west, t.north);
	}
	static northeast(t, e) {
		return Rt.typeOf.object("rectangle", t), Tt(e) ? (e.longitude = t.east, e.latitude = t.north, e.height = 0, e) : new Ue(t.east, t.north);
	}
	static southeast(t, e) {
		return Rt.typeOf.object("rectangle", t), Tt(e) ? (e.longitude = t.east, e.latitude = t.south, e.height = 0, e) : new Ue(t.east, t.south);
	}
	static center(t, e) {
		Rt.typeOf.object("rectangle", t);
		let r = t.east;
		const n = t.west;
		r < n && (r += Nt.TWO_PI);
		const o = Nt.negativePiToPi(.5 * (n + r)), i = .5 * (t.south + t.north);
		return Tt(e) ? (e.longitude = o, e.latitude = i, e.height = 0, e) : new Ue(o, i);
	}
	static intersection(e, r, n) {
		Rt.typeOf.object("rectangle", e), Rt.typeOf.object("otherRectangle", r);
		let o = e.east, i = e.west, a = r.east, s = r.west;
		o < i && a > 0 ? o += Nt.TWO_PI : a < s && o > 0 && (a += Nt.TWO_PI), o < i && s < 0 ? s += Nt.TWO_PI : a < s && i < 0 && (i += Nt.TWO_PI);
		let c = Nt.negativePiToPi(Math.max(i, s));
		const l = Nt.negativePiToPi(Math.min(o, a));
		if (c === Nt.PI && l < Nt.PI && (c = -Nt.PI), (e.west < e.east || r.west < r.east) && l <= c) return;
		const u = Math.max(e.south, r.south), f = Math.min(e.north, r.north);
		return u >= f ? void 0 : Tt(n) ? (n.west = c, n.south = u, n.east = l, n.north = f, n) : new t(c, u, l, f);
	}
	static simpleIntersection(e, r, n) {
		Rt.typeOf.object("rectangle", e), Rt.typeOf.object("otherRectangle", r);
		const o = Math.max(e.west, r.west), i = Math.max(e.south, r.south), a = Math.min(e.east, r.east), s = Math.min(e.north, r.north);
		if (!(i >= s || o >= a)) return Tt(n) ? (n.west = o, n.south = i, n.east = a, n.north = s, n) : new t(o, i, a, s);
	}
	static union(e, r, n) {
		Rt.typeOf.object("rectangle", e), Rt.typeOf.object("otherRectangle", r), Tt(n) || (n = new t());
		let o = e.east, i = e.west, a = r.east, s = r.west;
		o < i && a > 0 ? o += Nt.TWO_PI : a < s && o > 0 && (a += Nt.TWO_PI), o < i && s < 0 ? s += Nt.TWO_PI : a < s && i < 0 && (i += Nt.TWO_PI);
		const c = Nt.negativePiToPi(Math.min(i, s)), l = Nt.negativePiToPi(Math.max(o, a));
		return n.west = c, n.south = Math.min(e.south, r.south), n.east = l, n.north = Math.max(e.north, r.north), n;
	}
	static expand(e, r, n) {
		return Rt.typeOf.object("rectangle", e), Rt.typeOf.object("cartographic", r), Tt(n) || (n = new t()), n.west = Math.min(e.west, r.longitude), n.south = Math.min(e.south, r.latitude), n.east = Math.max(e.east, r.longitude), n.north = Math.max(e.north, r.latitude), n;
	}
	static contains(t, e) {
		Rt.typeOf.object("rectangle", t), Rt.typeOf.object("cartographic", e);
		let r = e.longitude;
		const n = e.latitude, o = t.west;
		let i = t.east;
		return i < o && (i += Nt.TWO_PI, r < 0 && (r += Nt.TWO_PI)), (r > o || Nt.equalsEpsilon(r, o, Nt.EPSILON14)) && (r < i || Nt.equalsEpsilon(r, i, Nt.EPSILON14)) && n >= t.south && n <= t.north;
	}
	static subsample(e, r, n, o) {
		Rt.typeOf.object("rectangle", e), r = r ?? Ve.default, n = n ?? 0, Tt(o) || (o = []);
		let i = 0;
		const a = e.north, s = e.south, c = e.east, l = e.west, u = pn;
		u.height = n, u.longitude = l, u.latitude = a, o[i] = r.cartographicToCartesian(u, o[i]), i++, u.longitude = c, o[i] = r.cartographicToCartesian(u, o[i]), i++, u.latitude = s, o[i] = r.cartographicToCartesian(u, o[i]), i++, u.longitude = l, o[i] = r.cartographicToCartesian(u, o[i]), i++, u.latitude = a < 0 ? a : s > 0 ? s : 0;
		for (let f = 1; f < 8; ++f) u.longitude = -Math.PI + f * Nt.PI_OVER_TWO, t.contains(e, u) && (o[i] = r.cartographicToCartesian(u, o[i]), i++);
		return 0 === u.latitude && (u.longitude = l, o[i] = r.cartographicToCartesian(u, o[i]), i++, u.longitude = c, o[i] = r.cartographicToCartesian(u, o[i]), i++), o.length = i, o;
	}
	static subsection(e, r, n, o, i, a) {
		if (Rt.typeOf.object("rectangle", e), Rt.typeOf.number.greaterThanOrEquals("westLerp", r, 0), Rt.typeOf.number.lessThanOrEquals("westLerp", r, 1), Rt.typeOf.number.greaterThanOrEquals("southLerp", n, 0), Rt.typeOf.number.lessThanOrEquals("southLerp", n, 1), Rt.typeOf.number.greaterThanOrEquals("eastLerp", o, 0), Rt.typeOf.number.lessThanOrEquals("eastLerp", o, 1), Rt.typeOf.number.greaterThanOrEquals("northLerp", i, 0), Rt.typeOf.number.lessThanOrEquals("northLerp", i, 1), Rt.typeOf.number.lessThanOrEquals("westLerp", r, o), Rt.typeOf.number.lessThanOrEquals("southLerp", n, i), Tt(a) || (a = new t()), e.west <= e.east) {
			const t = e.east - e.west;
			a.west = e.west + r * t, a.east = e.west + o * t;
		} else {
			const t = Nt.TWO_PI + e.east - e.west;
			a.west = Nt.negativePiToPi(e.west + r * t), a.east = Nt.negativePiToPi(e.west + o * t);
		}
		const s = e.north - e.south;
		return a.south = e.south + n * s, a.north = e.south + i * s, 1 === r && (a.west = e.east), 1 === o && (a.east = e.east), 1 === n && (a.south = e.north), 1 === i && (a.north = e.north), a;
	}
};
an.packedLength = 4;
const sn = new xe(), cn = new Wt(), ln = new Wt(), un = new Wt(), fn = new Wt(), hn = new Array(5);
for (let xo = 0; xo < hn.length; ++xo) hn[xo] = new Wt();
const pn = new Ue();
an.MAX_VALUE = Object.freeze(new an(-Math.PI, -Nt.PI_OVER_TWO, Math.PI, Nt.PI_OVER_TWO));
const yn = new class {
	constructor(t) {
		this._ellipsoid = t ?? Ve.default, this._semimajorAxis = this._ellipsoid.maximumRadius, this._oneOverSemimajorAxis = 1 / this._semimajorAxis;
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	project(t, e) {
		const r = this._semimajorAxis, n = t.longitude * r, o = t.latitude * r, i = t.height;
		return Tt(e) ? (e.x = n, e.y = o, e.z = i, e) : new Wt(n, o, i);
	}
	unproject(t, e) {
		if (!Tt(t)) throw new At("cartesian is required");
		const r = this._oneOverSemimajorAxis, n = t.x * r, o = t.y * r, i = t.z;
		return Tt(e) ? (e.longitude = n, e.latitude = o, e.height = i, e) : new Ue(n, o, i);
	}
}(), mn = new Ue(), dn = new Ue();
var On = class t {
	constructor(t, e, r, n) {
		this.x = t ?? 0, this.y = e ?? 0, this.width = r ?? 0, this.height = n ?? 0;
	}
	static pack(t, e, r) {
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t.x, e[r++] = t.y, e[r++] = t.width, e[r] = t.height, e;
	}
	static unpack(e, r, n) {
		return Rt.defined("array", e), r = r ?? 0, Tt(n) || (n = new t()), n.x = e[r++], n.y = e[r++], n.width = e[r++], n.height = e[r], n;
	}
	static fromPoints(e, r) {
		if (Tt(r) || (r = new t()), !Tt(e) || 0 === e.length) return r.x = 0, r.y = 0, r.width = 0, r.height = 0, r;
		const n = e.length;
		let o = e[0].x, i = e[0].y, a = e[0].x, s = e[0].y;
		for (let t = 1; t < n; t++) {
			const r = e[t], n = r.x, c = r.y;
			o = Math.min(n, o), a = Math.max(n, a), i = Math.min(c, i), s = Math.max(c, s);
		}
		return r.x = o, r.y = i, r.width = a - o, r.height = s - i, r;
	}
	static fromRectangle(e, r, n) {
		if (Tt(n) || (n = new t()), !Tt(e)) return n.x = 0, n.y = 0, n.width = 0, n.height = 0, n;
		yn._ellipsoid = Ve.default;
		const o = (r = r ?? yn).project(an.southwest(e, mn)), i = r.project(an.northeast(e, dn));
		return Lt.subtract(i, o, i), n.x = o.x, n.y = o.y, n.width = i.x, n.height = i.y, n;
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r.x = e.x, r.y = e.y, r.width = e.width, r.height = e.height, r) : new t(e.x, e.y, e.width, e.height);
	}
	static union(e, r, n) {
		Rt.typeOf.object("left", e), Rt.typeOf.object("right", r), Tt(n) || (n = new t());
		const o = Math.min(e.x, r.x), i = Math.min(e.y, r.y), a = Math.max(e.x + e.width, r.x + r.width), s = Math.max(e.y + e.height, r.y + r.height);
		return n.x = o, n.y = i, n.width = a - o, n.height = s - i, n;
	}
	static expand(e, r, n) {
		Rt.typeOf.object("rectangle", e), Rt.typeOf.object("point", r), n = t.clone(e, n);
		const o = r.x - n.x, i = r.y - n.y;
		return o > n.width ? n.width = o : o < 0 && (n.width -= o, n.x = r.x), i > n.height ? n.height = i : i < 0 && (n.height -= i, n.y = r.y), n;
	}
	static intersect(t, e) {
		Rt.typeOf.object("left", t), Rt.typeOf.object("right", e);
		const r = t.x, n = t.y, o = e.x, i = e.y;
		return r > o + e.width || r + t.width < o || n + t.height < i || n > i + e.height ? Fe.OUTSIDE : Fe.INTERSECTING;
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t.x === e.x && t.y === e.y && t.width === e.width && t.height === e.height;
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
On.packedLength = 4;
const gn = new Wt(), bn = new Wt(), wn = new xe(), En = new Zt(), xn = new Wt();
var jn = class t {
	constructor(t, e) {
		if (Rt.typeOf.object("normal", t), !Nt.equalsEpsilon(Wt.magnitude(t), 1, Nt.EPSILON6)) throw new At("normal must be normalized.");
		Rt.typeOf.number("distance", e), this.normal = Wt.clone(t), this.distance = e;
	}
	static fromPointNormal(e, r, n) {
		if (Rt.typeOf.object("point", e), Rt.typeOf.object("normal", r), !Nt.equalsEpsilon(Wt.magnitude(r), 1, Nt.EPSILON6)) throw new At("normal must be normalized.");
		const o = -Wt.dot(r, e);
		return Tt(n) ? (Wt.clone(r, n.normal), n.distance = o, n) : new t(r, o);
	}
	static fromCartesian4(e, r) {
		Rt.typeOf.object("coefficients", e);
		const n = Wt.fromCartesian4(e, gn), o = e.w;
		if (!Nt.equalsEpsilon(Wt.magnitude(n), 1, Nt.EPSILON6)) throw new At("normal must be normalized.");
		return Tt(r) ? (Wt.clone(n, r.normal), r.distance = o, r) : new t(n, o);
	}
	static getPointDistance(t, e) {
		return Rt.typeOf.object("plane", t), Rt.typeOf.object("point", e), Wt.dot(t.normal, e) + t.distance;
	}
	static projectPointOntoPlane(e, r, n) {
		Rt.typeOf.object("plane", e), Rt.typeOf.object("point", r), Tt(n) || (n = new Wt());
		const o = t.getPointDistance(e, r), i = Wt.multiplyByScalar(e.normal, o, bn);
		return Wt.subtract(r, i, n);
	}
	static transform(e, r, n) {
		Rt.typeOf.object("plane", e), Rt.typeOf.object("transform", r);
		const o = e.normal, i = e.distance, a = xe.inverseTranspose(r, wn);
		let s = Zt.fromElements(o.x, o.y, o.z, i, En);
		s = xe.multiplyByVector(a, s, s);
		const c = Wt.fromCartesian4(s, xn);
		return s = Zt.divideByScalar(s, Wt.magnitude(c), s), t.fromCartesian4(s, n);
	}
	static clone(e, r) {
		return Rt.typeOf.object("plane", e), Tt(r) ? (Wt.clone(e.normal, r.normal), r.distance = e.distance, r) : new t(e.normal, e.distance);
	}
	static equals(t, e) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), t.distance === e.distance && Wt.equals(t.normal, e.normal);
	}
};
function Sn(t, e, r) {
	return r < 0 && (r += 1), r > 1 && (r -= 1), 6 * r < 1 ? t + 6 * (e - t) * r : 2 * r < 1 ? e : 3 * r < 2 ? t + (e - t) * (2 / 3 - r) * 6 : t;
}
jn.ORIGIN_XY_PLANE = Object.freeze(new jn(Wt.UNIT_Z, 0)), jn.ORIGIN_YZ_PLANE = Object.freeze(new jn(Wt.UNIT_X, 0)), jn.ORIGIN_ZX_PLANE = Object.freeze(new jn(Wt.UNIT_Y, 0));
var Cn = class t {
	constructor(t, e, r, n) {
		this.red = t ?? 1, this.green = e ?? 1, this.blue = r ?? 1, this.alpha = n ?? 1;
	}
	static fromCartesian4(e, r) {
		return Rt.typeOf.object("cartesian", e), Tt(r) ? (r.red = e.x, r.green = e.y, r.blue = e.z, r.alpha = e.w, r) : new t(e.x, e.y, e.z, e.w);
	}
	static fromBytes(e, r, n, o, i) {
		return e = t.byteToFloat(e ?? 255), r = t.byteToFloat(r ?? 255), n = t.byteToFloat(n ?? 255), o = t.byteToFloat(o ?? 255), Tt(i) ? (i.red = e, i.green = r, i.blue = n, i.alpha = o, i) : new t(e, r, n, o);
	}
	static fromAlpha(e, r, n) {
		return Rt.typeOf.object("color", e), Rt.typeOf.number("alpha", r), Tt(n) ? (n.red = e.red, n.green = e.green, n.blue = e.blue, n.alpha = r, n) : new t(e.red, e.green, e.blue, r);
	}
	static fromRgba(e, r) {
		return Mn[0] = e, t.fromBytes(Tn[0], Tn[1], Tn[2], Tn[3], r);
	}
	static fromHsl(e, r, n, o, i) {
		e = (e ?? 0) % 1, o = o ?? 1;
		let a = n = n ?? 0, s = n, c = n;
		if (0 !== (r = r ?? 0)) {
			let t;
			t = n < .5 ? n * (1 + r) : n + r - n * r;
			const o = 2 * n - t;
			a = Sn(o, t, e + 1 / 3), s = Sn(o, t, e), c = Sn(o, t, e - 1 / 3);
		}
		return Tt(i) ? (i.red = a, i.green = s, i.blue = c, i.alpha = o, i) : new t(a, s, c, o);
	}
	static fromRandom(e, r) {
		let n = (e = e ?? ge.EMPTY_OBJECT).red;
		if (!Tt(n)) {
			const t = e.minimumRed ?? 0, r = e.maximumRed ?? 1;
			Rt.typeOf.number.lessThanOrEquals("minimumRed", t, r), n = t + Nt.nextRandomNumber() * (r - t);
		}
		let o = e.green;
		if (!Tt(o)) {
			const t = e.minimumGreen ?? 0, r = e.maximumGreen ?? 1;
			Rt.typeOf.number.lessThanOrEquals("minimumGreen", t, r), o = t + Nt.nextRandomNumber() * (r - t);
		}
		let i = e.blue;
		if (!Tt(i)) {
			const t = e.minimumBlue ?? 0, r = e.maximumBlue ?? 1;
			Rt.typeOf.number.lessThanOrEquals("minimumBlue", t, r), i = t + Nt.nextRandomNumber() * (r - t);
		}
		let a = e.alpha;
		if (!Tt(a)) {
			const t = e.minimumAlpha ?? 0, r = e.maximumAlpha ?? 1;
			Rt.typeOf.number.lessThanOrEquals("minimumAlpha", t, r), a = t + Nt.nextRandomNumber() * (r - t);
		}
		return Tt(r) ? (r.red = n, r.green = o, r.blue = i, r.alpha = a, r) : new t(n, o, i, a);
	}
	static fromCssColorString(e, r) {
		Rt.typeOf.string("color", e), Tt(r) || (r = new t()), e = e.trim();
		const n = t[e.toUpperCase()];
		if (Tt(n)) return t.clone(n, r), r;
		let o = An.exec(e);
		return null !== o ? (r.red = parseInt(o[1], 16) / 15, r.green = parseInt(o[2], 16) / 15, r.blue = parseInt(o[3], 16) / 15, r.alpha = parseInt(o[4] ?? "f", 16) / 15, r) : (o = Rn.exec(e), null !== o ? (r.red = parseInt(o[1], 16) / 255, r.green = parseInt(o[2], 16) / 255, r.blue = parseInt(o[3], 16) / 255, r.alpha = parseInt(o[4] ?? "ff", 16) / 255, r) : (o = _n.exec(e), null !== o ? (r.red = parseFloat(o[1]) / ("%" === o[1].substr(-1) ? 100 : 255), r.green = parseFloat(o[2]) / ("%" === o[2].substr(-1) ? 100 : 255), r.blue = parseFloat(o[3]) / ("%" === o[3].substr(-1) ? 100 : 255), r.alpha = parseFloat(o[4] ?? "1.0"), r) : (o = In.exec(e), null !== o ? t.fromHsl(parseFloat(o[1]) / 360, parseFloat(o[2]) / 100, parseFloat(o[3]) / 100, parseFloat(o[4] ?? "1.0"), r) : r = void 0)));
	}
	static pack(t, e, r) {
		return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t.red, e[r++] = t.green, e[r++] = t.blue, e[r] = t.alpha, e;
	}
	static unpack(e, r, n) {
		return Rt.defined("array", e), r = r ?? 0, Tt(n) || (n = new t()), n.red = e[r++], n.green = e[r++], n.blue = e[r++], n.alpha = e[r], n;
	}
	static byteToFloat(t) {
		return t / 255;
	}
	static floatToByte(t) {
		return 1 === t ? 255 : 256 * t | 0;
	}
	static clone(e, r) {
		if (Tt(e)) return Tt(r) ? (r.red = e.red, r.green = e.green, r.blue = e.blue, r.alpha = e.alpha, r) : new t(e.red, e.green, e.blue, e.alpha);
	}
	static equals(t, e) {
		return t === e || Tt(t) && Tt(e) && t.red === e.red && t.green === e.green && t.blue === e.blue && t.alpha === e.alpha;
	}
	static equalsArray(t, e, r) {
		return t.red === e[r] && t.green === e[r + 1] && t.blue === e[r + 2] && t.alpha === e[r + 3];
	}
	clone(e) {
		return t.clone(this, e);
	}
	equals(e) {
		return t.equals(this, e);
	}
	equalsEpsilon(t, e) {
		return this === t || Tt(t) && Math.abs(this.red - t.red) <= e && Math.abs(this.green - t.green) <= e && Math.abs(this.blue - t.blue) <= e && Math.abs(this.alpha - t.alpha) <= e;
	}
	toString() {
		return `(${this.red}, ${this.green}, ${this.blue}, ${this.alpha})`;
	}
	toCssColorString() {
		const e = t.floatToByte(this.red), r = t.floatToByte(this.green), n = t.floatToByte(this.blue);
		return 1 === this.alpha ? `rgb(${e},${r},${n})` : `rgba(${e},${r},${n},${this.alpha})`;
	}
	toCssHexString() {
		let e = t.floatToByte(this.red).toString(16);
		e.length < 2 && (e = `0${e}`);
		let r = t.floatToByte(this.green).toString(16);
		r.length < 2 && (r = `0${r}`);
		let n = t.floatToByte(this.blue).toString(16);
		if (n.length < 2 && (n = `0${n}`), this.alpha < 1) {
			let o = t.floatToByte(this.alpha).toString(16);
			return o.length < 2 && (o = `0${o}`), `#${e}${r}${n}${o}`;
		}
		return `#${e}${r}${n}`;
	}
	toBytes(e) {
		const r = t.floatToByte(this.red), n = t.floatToByte(this.green), o = t.floatToByte(this.blue), i = t.floatToByte(this.alpha);
		return Tt(e) ? (e[0] = r, e[1] = n, e[2] = o, e[3] = i, e) : [
			r,
			n,
			o,
			i
		];
	}
	static bytesToRgba(t, e, r, n) {
		return Tn[0] = t, Tn[1] = e, Tn[2] = r, Tn[3] = n, Mn[0];
	}
	toRgba() {
		return t.bytesToRgba(t.floatToByte(this.red), t.floatToByte(this.green), t.floatToByte(this.blue), t.floatToByte(this.alpha));
	}
	brighten(t, e) {
		return Rt.typeOf.number("magnitude", t), Rt.typeOf.number.greaterThanOrEquals("magnitude", t, 0), Rt.typeOf.object("result", e), t = 1 - t, e.red = 1 - (1 - this.red) * t, e.green = 1 - (1 - this.green) * t, e.blue = 1 - (1 - this.blue) * t, e.alpha = this.alpha, e;
	}
	darken(t, e) {
		return Rt.typeOf.number("magnitude", t), Rt.typeOf.number.greaterThanOrEquals("magnitude", t, 0), Rt.typeOf.object("result", e), t = 1 - t, e.red = this.red * t, e.green = this.green * t, e.blue = this.blue * t, e.alpha = this.alpha, e;
	}
	withAlpha(e, r) {
		return t.fromAlpha(this, e, r);
	}
	static add(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.red = t.red + e.red, r.green = t.green + e.green, r.blue = t.blue + e.blue, r.alpha = t.alpha + e.alpha, r;
	}
	static subtract(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.red = t.red - e.red, r.green = t.green - e.green, r.blue = t.blue - e.blue, r.alpha = t.alpha - e.alpha, r;
	}
	static multiply(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.red = t.red * e.red, r.green = t.green * e.green, r.blue = t.blue * e.blue, r.alpha = t.alpha * e.alpha, r;
	}
	static divide(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.red = t.red / e.red, r.green = t.green / e.green, r.blue = t.blue / e.blue, r.alpha = t.alpha / e.alpha, r;
	}
	static mod(t, e, r) {
		return Rt.typeOf.object("left", t), Rt.typeOf.object("right", e), Rt.typeOf.object("result", r), r.red = t.red % e.red, r.green = t.green % e.green, r.blue = t.blue % e.blue, r.alpha = t.alpha % e.alpha, r;
	}
	static lerp(t, e, r, n) {
		return Rt.typeOf.object("start", t), Rt.typeOf.object("end", e), Rt.typeOf.number("t", r), Rt.typeOf.object("result", n), n.red = Nt.lerp(t.red, e.red, r), n.green = Nt.lerp(t.green, e.green, r), n.blue = Nt.lerp(t.blue, e.blue, r), n.alpha = Nt.lerp(t.alpha, e.alpha, r), n;
	}
	static multiplyByScalar(t, e, r) {
		return Rt.typeOf.object("color", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.red = t.red * e, r.green = t.green * e, r.blue = t.blue * e, r.alpha = t.alpha * e, r;
	}
	static divideByScalar(t, e, r) {
		return Rt.typeOf.object("color", t), Rt.typeOf.number("scalar", e), Rt.typeOf.object("result", r), r.red = t.red / e, r.green = t.green / e, r.blue = t.blue / e, r.alpha = t.alpha / e, r;
	}
};
const zn = /* @__PURE__ */ new ArrayBuffer(4), Mn = new Uint32Array(zn), Tn = new Uint8Array(zn), An = /^#([0-9a-f])([0-9a-f])([0-9a-f])([0-9a-f])?$/i, Rn = /^#([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})?$/i, _n = /^rgba?\s*\(\s*([0-9.]+%?)\s*[,\s]+\s*([0-9.]+%?)\s*[,\s]+\s*([0-9.]+%?)(?:\s*[,\s/]+\s*([0-9.]+))?\s*\)$/i, In = /^hsla?\s*\(\s*([0-9.]+)\s*[,\s]+\s*([0-9.]+%)\s*[,\s]+\s*([0-9.]+%)(?:\s*[,\s/]+\s*([0-9.]+))?\s*\)$/i;
Cn.packedLength = 4, Cn.ALICEBLUE = Object.freeze(Cn.fromCssColorString("#F0F8FF")), Cn.ANTIQUEWHITE = Object.freeze(Cn.fromCssColorString("#FAEBD7")), Cn.AQUA = Object.freeze(Cn.fromCssColorString("#00FFFF")), Cn.AQUAMARINE = Object.freeze(Cn.fromCssColorString("#7FFFD4")), Cn.AZURE = Object.freeze(Cn.fromCssColorString("#F0FFFF")), Cn.BEIGE = Object.freeze(Cn.fromCssColorString("#F5F5DC")), Cn.BISQUE = Object.freeze(Cn.fromCssColorString("#FFE4C4")), Cn.BLACK = Object.freeze(Cn.fromCssColorString("#000000")), Cn.BLANCHEDALMOND = Object.freeze(Cn.fromCssColorString("#FFEBCD")), Cn.BLUE = Object.freeze(Cn.fromCssColorString("#0000FF")), Cn.BLUEVIOLET = Object.freeze(Cn.fromCssColorString("#8A2BE2")), Cn.BROWN = Object.freeze(Cn.fromCssColorString("#A52A2A")), Cn.BURLYWOOD = Object.freeze(Cn.fromCssColorString("#DEB887")), Cn.CADETBLUE = Object.freeze(Cn.fromCssColorString("#5F9EA0")), Cn.CHARTREUSE = Object.freeze(Cn.fromCssColorString("#7FFF00")), Cn.CHOCOLATE = Object.freeze(Cn.fromCssColorString("#D2691E")), Cn.CORAL = Object.freeze(Cn.fromCssColorString("#FF7F50")), Cn.CORNFLOWERBLUE = Object.freeze(Cn.fromCssColorString("#6495ED")), Cn.CORNSILK = Object.freeze(Cn.fromCssColorString("#FFF8DC")), Cn.CRIMSON = Object.freeze(Cn.fromCssColorString("#DC143C")), Cn.CYAN = Object.freeze(Cn.fromCssColorString("#00FFFF")), Cn.DARKBLUE = Object.freeze(Cn.fromCssColorString("#00008B")), Cn.DARKCYAN = Object.freeze(Cn.fromCssColorString("#008B8B")), Cn.DARKGOLDENROD = Object.freeze(Cn.fromCssColorString("#B8860B")), Cn.DARKGRAY = Object.freeze(Cn.fromCssColorString("#A9A9A9")), Cn.DARKGREEN = Object.freeze(Cn.fromCssColorString("#006400")), Cn.DARKGREY = Cn.DARKGRAY, Cn.DARKKHAKI = Object.freeze(Cn.fromCssColorString("#BDB76B")), Cn.DARKMAGENTA = Object.freeze(Cn.fromCssColorString("#8B008B")), Cn.DARKOLIVEGREEN = Object.freeze(Cn.fromCssColorString("#556B2F")), Cn.DARKORANGE = Object.freeze(Cn.fromCssColorString("#FF8C00")), Cn.DARKORCHID = Object.freeze(Cn.fromCssColorString("#9932CC")), Cn.DARKRED = Object.freeze(Cn.fromCssColorString("#8B0000")), Cn.DARKSALMON = Object.freeze(Cn.fromCssColorString("#E9967A")), Cn.DARKSEAGREEN = Object.freeze(Cn.fromCssColorString("#8FBC8F")), Cn.DARKSLATEBLUE = Object.freeze(Cn.fromCssColorString("#483D8B")), Cn.DARKSLATEGRAY = Object.freeze(Cn.fromCssColorString("#2F4F4F")), Cn.DARKSLATEGREY = Cn.DARKSLATEGRAY, Cn.DARKTURQUOISE = Object.freeze(Cn.fromCssColorString("#00CED1")), Cn.DARKVIOLET = Object.freeze(Cn.fromCssColorString("#9400D3")), Cn.DEEPPINK = Object.freeze(Cn.fromCssColorString("#FF1493")), Cn.DEEPSKYBLUE = Object.freeze(Cn.fromCssColorString("#00BFFF")), Cn.DIMGRAY = Object.freeze(Cn.fromCssColorString("#696969")), Cn.DIMGREY = Cn.DIMGRAY, Cn.DODGERBLUE = Object.freeze(Cn.fromCssColorString("#1E90FF")), Cn.FIREBRICK = Object.freeze(Cn.fromCssColorString("#B22222")), Cn.FLORALWHITE = Object.freeze(Cn.fromCssColorString("#FFFAF0")), Cn.FORESTGREEN = Object.freeze(Cn.fromCssColorString("#228B22")), Cn.FUCHSIA = Object.freeze(Cn.fromCssColorString("#FF00FF")), Cn.GAINSBORO = Object.freeze(Cn.fromCssColorString("#DCDCDC")), Cn.GHOSTWHITE = Object.freeze(Cn.fromCssColorString("#F8F8FF")), Cn.GOLD = Object.freeze(Cn.fromCssColorString("#FFD700")), Cn.GOLDENROD = Object.freeze(Cn.fromCssColorString("#DAA520")), Cn.GRAY = Object.freeze(Cn.fromCssColorString("#808080")), Cn.GREEN = Object.freeze(Cn.fromCssColorString("#008000")), Cn.GREENYELLOW = Object.freeze(Cn.fromCssColorString("#ADFF2F")), Cn.GREY = Cn.GRAY, Cn.HONEYDEW = Object.freeze(Cn.fromCssColorString("#F0FFF0")), Cn.HOTPINK = Object.freeze(Cn.fromCssColorString("#FF69B4")), Cn.INDIANRED = Object.freeze(Cn.fromCssColorString("#CD5C5C")), Cn.INDIGO = Object.freeze(Cn.fromCssColorString("#4B0082")), Cn.IVORY = Object.freeze(Cn.fromCssColorString("#FFFFF0")), Cn.KHAKI = Object.freeze(Cn.fromCssColorString("#F0E68C")), Cn.LAVENDER = Object.freeze(Cn.fromCssColorString("#E6E6FA")), Cn.LAVENDAR_BLUSH = Object.freeze(Cn.fromCssColorString("#FFF0F5")), Cn.LAWNGREEN = Object.freeze(Cn.fromCssColorString("#7CFC00")), Cn.LEMONCHIFFON = Object.freeze(Cn.fromCssColorString("#FFFACD")), Cn.LIGHTBLUE = Object.freeze(Cn.fromCssColorString("#ADD8E6")), Cn.LIGHTCORAL = Object.freeze(Cn.fromCssColorString("#F08080")), Cn.LIGHTCYAN = Object.freeze(Cn.fromCssColorString("#E0FFFF")), Cn.LIGHTGOLDENRODYELLOW = Object.freeze(Cn.fromCssColorString("#FAFAD2")), Cn.LIGHTGRAY = Object.freeze(Cn.fromCssColorString("#D3D3D3")), Cn.LIGHTGREEN = Object.freeze(Cn.fromCssColorString("#90EE90")), Cn.LIGHTGREY = Cn.LIGHTGRAY, Cn.LIGHTPINK = Object.freeze(Cn.fromCssColorString("#FFB6C1")), Cn.LIGHTSEAGREEN = Object.freeze(Cn.fromCssColorString("#20B2AA")), Cn.LIGHTSKYBLUE = Object.freeze(Cn.fromCssColorString("#87CEFA")), Cn.LIGHTSLATEGRAY = Object.freeze(Cn.fromCssColorString("#778899")), Cn.LIGHTSLATEGREY = Cn.LIGHTSLATEGRAY, Cn.LIGHTSTEELBLUE = Object.freeze(Cn.fromCssColorString("#B0C4DE")), Cn.LIGHTYELLOW = Object.freeze(Cn.fromCssColorString("#FFFFE0")), Cn.LIME = Object.freeze(Cn.fromCssColorString("#00FF00")), Cn.LIMEGREEN = Object.freeze(Cn.fromCssColorString("#32CD32")), Cn.LINEN = Object.freeze(Cn.fromCssColorString("#FAF0E6")), Cn.MAGENTA = Object.freeze(Cn.fromCssColorString("#FF00FF")), Cn.MAROON = Object.freeze(Cn.fromCssColorString("#800000")), Cn.MEDIUMAQUAMARINE = Object.freeze(Cn.fromCssColorString("#66CDAA")), Cn.MEDIUMBLUE = Object.freeze(Cn.fromCssColorString("#0000CD")), Cn.MEDIUMORCHID = Object.freeze(Cn.fromCssColorString("#BA55D3")), Cn.MEDIUMPURPLE = Object.freeze(Cn.fromCssColorString("#9370DB")), Cn.MEDIUMSEAGREEN = Object.freeze(Cn.fromCssColorString("#3CB371")), Cn.MEDIUMSLATEBLUE = Object.freeze(Cn.fromCssColorString("#7B68EE")), Cn.MEDIUMSPRINGGREEN = Object.freeze(Cn.fromCssColorString("#00FA9A")), Cn.MEDIUMTURQUOISE = Object.freeze(Cn.fromCssColorString("#48D1CC")), Cn.MEDIUMVIOLETRED = Object.freeze(Cn.fromCssColorString("#C71585")), Cn.MIDNIGHTBLUE = Object.freeze(Cn.fromCssColorString("#191970")), Cn.MINTCREAM = Object.freeze(Cn.fromCssColorString("#F5FFFA")), Cn.MISTYROSE = Object.freeze(Cn.fromCssColorString("#FFE4E1")), Cn.MOCCASIN = Object.freeze(Cn.fromCssColorString("#FFE4B5")), Cn.NAVAJOWHITE = Object.freeze(Cn.fromCssColorString("#FFDEAD")), Cn.NAVY = Object.freeze(Cn.fromCssColorString("#000080")), Cn.OLDLACE = Object.freeze(Cn.fromCssColorString("#FDF5E6")), Cn.OLIVE = Object.freeze(Cn.fromCssColorString("#808000")), Cn.OLIVEDRAB = Object.freeze(Cn.fromCssColorString("#6B8E23")), Cn.ORANGE = Object.freeze(Cn.fromCssColorString("#FFA500")), Cn.ORANGERED = Object.freeze(Cn.fromCssColorString("#FF4500")), Cn.ORCHID = Object.freeze(Cn.fromCssColorString("#DA70D6")), Cn.PALEGOLDENROD = Object.freeze(Cn.fromCssColorString("#EEE8AA")), Cn.PALEGREEN = Object.freeze(Cn.fromCssColorString("#98FB98")), Cn.PALETURQUOISE = Object.freeze(Cn.fromCssColorString("#AFEEEE")), Cn.PALEVIOLETRED = Object.freeze(Cn.fromCssColorString("#DB7093")), Cn.PAPAYAWHIP = Object.freeze(Cn.fromCssColorString("#FFEFD5")), Cn.PEACHPUFF = Object.freeze(Cn.fromCssColorString("#FFDAB9")), Cn.PERU = Object.freeze(Cn.fromCssColorString("#CD853F")), Cn.PINK = Object.freeze(Cn.fromCssColorString("#FFC0CB")), Cn.PLUM = Object.freeze(Cn.fromCssColorString("#DDA0DD")), Cn.POWDERBLUE = Object.freeze(Cn.fromCssColorString("#B0E0E6")), Cn.PURPLE = Object.freeze(Cn.fromCssColorString("#800080")), Cn.RED = Object.freeze(Cn.fromCssColorString("#FF0000")), Cn.ROSYBROWN = Object.freeze(Cn.fromCssColorString("#BC8F8F")), Cn.ROYALBLUE = Object.freeze(Cn.fromCssColorString("#4169E1")), Cn.SADDLEBROWN = Object.freeze(Cn.fromCssColorString("#8B4513")), Cn.SALMON = Object.freeze(Cn.fromCssColorString("#FA8072")), Cn.SANDYBROWN = Object.freeze(Cn.fromCssColorString("#F4A460")), Cn.SEAGREEN = Object.freeze(Cn.fromCssColorString("#2E8B57")), Cn.SEASHELL = Object.freeze(Cn.fromCssColorString("#FFF5EE")), Cn.SIENNA = Object.freeze(Cn.fromCssColorString("#A0522D")), Cn.SILVER = Object.freeze(Cn.fromCssColorString("#C0C0C0")), Cn.SKYBLUE = Object.freeze(Cn.fromCssColorString("#87CEEB")), Cn.SLATEBLUE = Object.freeze(Cn.fromCssColorString("#6A5ACD")), Cn.SLATEGRAY = Object.freeze(Cn.fromCssColorString("#708090")), Cn.SLATEGREY = Cn.SLATEGRAY, Cn.SNOW = Object.freeze(Cn.fromCssColorString("#FFFAFA")), Cn.SPRINGGREEN = Object.freeze(Cn.fromCssColorString("#00FF7F")), Cn.STEELBLUE = Object.freeze(Cn.fromCssColorString("#4682B4")), Cn.TAN = Object.freeze(Cn.fromCssColorString("#D2B48C")), Cn.TEAL = Object.freeze(Cn.fromCssColorString("#008080")), Cn.THISTLE = Object.freeze(Cn.fromCssColorString("#D8BFD8")), Cn.TOMATO = Object.freeze(Cn.fromCssColorString("#FF6347")), Cn.TURQUOISE = Object.freeze(Cn.fromCssColorString("#40E0D0")), Cn.VIOLET = Object.freeze(Cn.fromCssColorString("#EE82EE")), Cn.WHEAT = Object.freeze(Cn.fromCssColorString("#F5DEB3")), Cn.WHITE = Object.freeze(Cn.fromCssColorString("#FFFFFF")), Cn.WHITESMOKE = Object.freeze(Cn.fromCssColorString("#F5F5F5")), Cn.YELLOW = Object.freeze(Cn.fromCssColorString("#FFFF00")), Cn.YELLOWGREEN = Object.freeze(Cn.fromCssColorString("#9ACD32")), Cn.TRANSPARENT = Object.freeze(new Cn(0, 0, 0, 0));
const Nn = [
	new Wt(),
	new Wt(),
	new Wt()
];
Wt.clone(Wt.UNIT_X, Nn[0]), Wt.clone(Wt.UNIT_Y, Nn[1]), Wt.clone(Wt.UNIT_Z, Nn[2]);
const qn = new Wt(), Pn = new Wt(), Ln = new jn(new Wt(1, 0, 0), 0);
var Fn = class t {
	constructor(t) {
		this.planes = t ?? [];
	}
	static fromBoundingSphere(e, r) {
		if (!Tt(e)) throw new At("boundingSphere is required.");
		Tt(r) || (r = new t());
		const n = Nn.length, o = r.planes;
		o.length = 2 * n;
		const i = e.center, a = e.radius;
		let s = 0;
		for (let t = 0; t < n; ++t) {
			const e = Nn[t];
			let r = o[s], n = o[s + 1];
			Tt(r) || (r = o[s] = new Zt()), Tt(n) || (n = o[s + 1] = new Zt()), Wt.multiplyByScalar(e, -a, qn), Wt.add(i, qn, qn), r.x = e.x, r.y = e.y, r.z = e.z, r.w = -Wt.dot(e, qn), Wt.multiplyByScalar(e, a, qn), Wt.add(i, qn, qn), n.x = -e.x, n.y = -e.y, n.z = -e.z, n.w = -Wt.dot(Wt.negate(e, Pn), qn), s += 2;
		}
		return r;
	}
	computeVisibility(t) {
		if (!Tt(t)) throw new At("boundingVolume is required.");
		const e = this.planes;
		let r = !1;
		for (let n = 0, o = e.length; n < o; ++n) {
			const o = t.intersectPlane(jn.fromCartesian4(e[n], Ln));
			if (o === Fe.OUTSIDE) return Fe.OUTSIDE;
			o === Fe.INTERSECTING && (r = !0);
		}
		return r ? Fe.INTERSECTING : Fe.INSIDE;
	}
	computeVisibilityWithPlaneMask(e, r) {
		if (!Tt(e)) throw new At("boundingVolume is required.");
		if (!Tt(r)) throw new At("parentPlaneMask is required.");
		if (r === t.MASK_OUTSIDE || r === t.MASK_INSIDE) return r;
		let n = t.MASK_INSIDE;
		const o = this.planes;
		for (let i = 0, a = o.length; i < a; ++i) {
			const a = i < 31 ? 1 << i : 0;
			if (i < 31 && 0 === (r & a)) continue;
			const s = e.intersectPlane(jn.fromCartesian4(o[i], Ln));
			if (s === Fe.OUTSIDE) return t.MASK_OUTSIDE;
			s === Fe.INTERSECTING && (n |= a);
		}
		return n;
	}
};
function vn(t) {
	t = t ?? ge.EMPTY_OBJECT, this.left = t.left, this._left = void 0, this.right = t.right, this._right = void 0, this.top = t.top, this._top = void 0, this.bottom = t.bottom, this._bottom = void 0, this.near = t.near ?? 1, this._near = this.near, this.far = t.far ?? 5e8, this._far = this.far, this._cullingVolume = new Fn(), this._orthographicMatrix = new xe();
}
function Dn(t) {
	if (!(Tt(t.right) && Tt(t.left) && Tt(t.top) && Tt(t.bottom) && Tt(t.near) && Tt(t.far))) throw new At("right, left, top, bottom, near, or far parameters are not set.");
	if (t.top !== t._top || t.bottom !== t._bottom || t.left !== t._left || t.right !== t._right || t.near !== t._near || t.far !== t._far) {
		if (t.left > t.right) throw new At("right must be greater than left.");
		if (t.bottom > t.top) throw new At("top must be greater than bottom.");
		if (t.near <= 0 || t.near > t.far) throw new At("near must be greater than zero and less than far.");
		t._left = t.left, t._right = t.right, t._top = t.top, t._bottom = t.bottom, t._near = t.near, t._far = t.far, t._orthographicMatrix = xe.computeOrthographicOffCenter(t.left, t.right, t.bottom, t.top, t.near, t.far, t._orthographicMatrix);
	}
}
Fn.MASK_OUTSIDE = 4294967295, Fn.MASK_INSIDE = 0, Fn.MASK_INDETERMINATE = 2147483647, Object.defineProperties(vn.prototype, { projectionMatrix: { get: function() {
	return Dn(this), this._orthographicMatrix;
} } });
const Bn = new Wt(), Un = new Wt(), Wn = new Wt(), Gn = new Wt();
function kn(t) {
	t = t ?? ge.EMPTY_OBJECT, this._offCenterFrustum = new vn(), this.width = t.width, this._width = void 0, this.aspectRatio = t.aspectRatio, this._aspectRatio = void 0, this.near = t.near ?? 1, this._near = this.near, this.far = t.far ?? 5e8, this._far = this.far;
}
function $n(t) {
	if (!(Tt(t.width) && Tt(t.aspectRatio) && Tt(t.near) && Tt(t.far))) throw new At("width, aspectRatio, near, or far parameters are not set.");
	const e = t._offCenterFrustum;
	if (t.width !== t._width || t.aspectRatio !== t._aspectRatio || t.near !== t._near || t.far !== t._far) {
		if (t.aspectRatio < 0) throw new At("aspectRatio must be positive.");
		if (t.near < 0 || t.near > t.far) throw new At("near must be greater than zero and less than far.");
		t._aspectRatio = t.aspectRatio, t._width = t.width, t._near = t.near, t._far = t.far;
		const r = 1 / t.aspectRatio;
		e.right = .5 * t.width, e.left = -e.right, e.top = r * e.right, e.bottom = -e.top, e.near = t.near, e.far = t.far;
	}
}
vn.prototype.computeCullingVolume = function(t, e, r) {
	if (!Tt(t)) throw new At("position is required.");
	if (!Tt(e)) throw new At("direction is required.");
	if (!Tt(r)) throw new At("up is required.");
	const n = this._cullingVolume.planes, o = this.top, i = this.bottom, a = this.right, s = this.left, c = this.near, l = this.far, u = Wt.cross(e, r, Bn);
	Wt.normalize(u, u);
	const f = Un;
	Wt.multiplyByScalar(e, c, f), Wt.add(t, f, f);
	const h = Wn;
	Wt.multiplyByScalar(u, s, h), Wt.add(f, h, h);
	let p = n[0];
	return Tt(p) || (p = n[0] = new Zt()), p.x = u.x, p.y = u.y, p.z = u.z, p.w = -Wt.dot(u, h), Wt.multiplyByScalar(u, a, h), Wt.add(f, h, h), p = n[1], Tt(p) || (p = n[1] = new Zt()), p.x = -u.x, p.y = -u.y, p.z = -u.z, p.w = -Wt.dot(Wt.negate(u, Gn), h), Wt.multiplyByScalar(r, i, h), Wt.add(f, h, h), p = n[2], Tt(p) || (p = n[2] = new Zt()), p.x = r.x, p.y = r.y, p.z = r.z, p.w = -Wt.dot(r, h), Wt.multiplyByScalar(r, o, h), Wt.add(f, h, h), p = n[3], Tt(p) || (p = n[3] = new Zt()), p.x = -r.x, p.y = -r.y, p.z = -r.z, p.w = -Wt.dot(Wt.negate(r, Gn), h), p = n[4], Tt(p) || (p = n[4] = new Zt()), p.x = e.x, p.y = e.y, p.z = e.z, p.w = -Wt.dot(e, f), Wt.multiplyByScalar(e, l, h), Wt.add(t, h, h), p = n[5], Tt(p) || (p = n[5] = new Zt()), p.x = -e.x, p.y = -e.y, p.z = -e.z, p.w = -Wt.dot(Wt.negate(e, Gn), h), this._cullingVolume;
}, vn.prototype.getPixelDimensions = function(t, e, r, n, o) {
	if (Dn(this), !Tt(t) || !Tt(e)) throw new At("Both drawingBufferWidth and drawingBufferHeight are required.");
	if (t <= 0) throw new At("drawingBufferWidth must be greater than zero.");
	if (e <= 0) throw new At("drawingBufferHeight must be greater than zero.");
	if (!Tt(r)) throw new At("distance is required.");
	if (!Tt(n)) throw new At("pixelRatio is required.");
	if (n <= 0) throw new At("pixelRatio must be greater than zero.");
	if (!Tt(o)) throw new At("A result object is required.");
	const i = n * (this.right - this.left) / t, a = n * (this.top - this.bottom) / e;
	return o.x = i, o.y = a, o;
}, vn.prototype.clone = function(t) {
	return Tt(t) || (t = new vn()), t.left = this.left, t.right = this.right, t.top = this.top, t.bottom = this.bottom, t.near = this.near, t.far = this.far, t._left = void 0, t._right = void 0, t._top = void 0, t._bottom = void 0, t._near = void 0, t._far = void 0, t;
}, vn.prototype.equals = function(t) {
	return Tt(t) && t instanceof vn && this.right === t.right && this.left === t.left && this.top === t.top && this.bottom === t.bottom && this.near === t.near && this.far === t.far;
}, vn.prototype.equalsEpsilon = function(t, e, r) {
	return t === this || Tt(t) && t instanceof vn && Nt.equalsEpsilon(this.right, t.right, e, r) && Nt.equalsEpsilon(this.left, t.left, e, r) && Nt.equalsEpsilon(this.top, t.top, e, r) && Nt.equalsEpsilon(this.bottom, t.bottom, e, r) && Nt.equalsEpsilon(this.near, t.near, e, r) && Nt.equalsEpsilon(this.far, t.far, e, r);
}, kn.packedLength = 4, kn.pack = function(t, e, r) {
	return Rt.typeOf.object("value", t), Rt.defined("array", e), r = r ?? 0, e[r++] = t.width, e[r++] = t.aspectRatio, e[r++] = t.near, e[r] = t.far, e;
}, kn.unpack = function(t, e, r) {
	return Rt.defined("array", t), e = e ?? 0, Tt(r) || (r = new kn()), r.width = t[e++], r.aspectRatio = t[e++], r.near = t[e++], r.far = t[e], r;
}, Object.defineProperties(kn.prototype, {
	projectionMatrix: { get: function() {
		return $n(this), this._offCenterFrustum.projectionMatrix;
	} },
	offCenterFrustum: { get: function() {
		return $n(this), this._offCenterFrustum;
	} }
}), kn.prototype.computeCullingVolume = function(t, e, r) {
	return $n(this), this._offCenterFrustum.computeCullingVolume(t, e, r);
}, kn.prototype.getPixelDimensions = function(t, e, r, n, o) {
	return $n(this), this._offCenterFrustum.getPixelDimensions(t, e, r, n, o);
}, kn.prototype.clone = function(t) {
	return Tt(t) || (t = new kn()), t.aspectRatio = this.aspectRatio, t.width = this.width, t.near = this.near, t.far = this.far, t._aspectRatio = void 0, t._width = void 0, t._near = void 0, t._far = void 0, this._offCenterFrustum.clone(t._offCenterFrustum), t;
}, kn.prototype.equals = function(t) {
	return !!(Tt(t) && t instanceof kn) && ($n(this), $n(t), this.width === t.width && this.aspectRatio === t.aspectRatio && this._offCenterFrustum.equals(t._offCenterFrustum));
}, kn.prototype.equalsEpsilon = function(t, e, r) {
	return !!(Tt(t) && t instanceof kn) && ($n(this), $n(t), Nt.equalsEpsilon(this.width, t.width, e, r) && Nt.equalsEpsilon(this.aspectRatio, t.aspectRatio, e, r) && this._offCenterFrustum.equalsEpsilon(t._offCenterFrustum, e, r));
};
var Vn = class t {
	constructor(t) {
		this._ellipsoid = t ?? Ve.WGS84, this._semimajorAxis = this._ellipsoid.maximumRadius, this._oneOverSemimajorAxis = 1 / this._semimajorAxis;
	}
	get ellipsoid() {
		return this._ellipsoid;
	}
	static mercatorAngleToGeodeticLatitude(t) {
		return Nt.PI_OVER_TWO - 2 * Math.atan(Math.exp(-t));
	}
	static geodeticLatitudeToMercatorAngle(e) {
		e > t.MaximumLatitude ? e = t.MaximumLatitude : e < -t.MaximumLatitude && (e = -t.MaximumLatitude);
		const r = Math.sin(e);
		return .5 * Math.log((1 + r) / (1 - r));
	}
	project(e, r) {
		const n = this._semimajorAxis, o = e.longitude * n, i = t.geodeticLatitudeToMercatorAngle(e.latitude) * n, a = e.height;
		return Tt(r) ? (r.x = o, r.y = i, r.z = a, r) : new Wt(o, i, a);
	}
	unproject(e, r) {
		if (!Tt(e)) throw new At("cartesian is required");
		const n = this._oneOverSemimajorAxis, o = e.x * n, i = t.mercatorAngleToGeodeticLatitude(e.y * n), a = e.z;
		return Tt(r) ? (r.longitude = o, r.latitude = i, r.height = a, r) : new Ue(o, i, a);
	}
};
Vn.MaximumLatitude = Vn.mercatorAngleToGeodeticLatitude(Math.PI);
var Yn = class t {
	_lng = 0;
	_lat = 0;
	_alt = 0;
	_heading = 0;
	_pitch = 0;
	_roll = 0;
	_zoom = -1;
	constructor(t, e, r, n, o, i, a) {
		this._lng = t || 0, this._lat = e || 0, this._alt = r || 0, this._heading = n || 0, this._pitch = o || 0, this._roll = i || 0, this._zoom = a || -1;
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
		return t ? Wt.fromDegrees(t.lng, t.lat, t.alt, Ve.WGS84) : Wt.ZERO;
	}
	distance(e) {
		return e && e instanceof t ? Wt.distance(this.transformWGS84ToCartesian(this), this.transformWGS84ToCartesian(e)) : 0;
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
const Hn = {
	MORPHING: 0,
	COLUMBUS_VIEW: 1,
	SCENE2D: 2,
	SCENE3D: 3,
	getMorphTime: function(t) {
		return t === Hn.SCENE3D ? 1 : t !== Hn.MORPHING ? 0 : void 0;
	}
};
Object.freeze(Hn);
const Kn = {}, Zn = new Zt(0, 0, 0, 1);
let Xn = new Zt();
const Qn = new On(), Jn = new Lt(), to = new Lt();
Kn.worldToWindowCoordinates = function(t, e, r) {
	return Kn.worldWithEyeOffsetToWindowCoordinates(t, e, Wt.ZERO, r);
};
const eo = new Zt(), ro = new Wt();
function no(t, e, r, n) {
	const o = r.viewMatrix, i = xe.multiplyByVector(o, Zt.fromElements(t.x, t.y, t.z, 1, eo), eo), a = Wt.multiplyComponents(e, Wt.normalize(i, ro), ro);
	return i.x += e.x + a.x, i.y += e.y + a.y, i.z += a.z, xe.multiplyByVector(r.frustum.projectionMatrix, i, n);
}
const oo = new Ue(Math.PI, Nt.PI_OVER_TWO), io = new Wt(), ao = new Wt();
Kn.worldWithEyeOffsetToWindowCoordinates = function(t, e, r, n) {
	if (!Tt(t)) throw new At("scene is required.");
	if (!Tt(e)) throw new At("position is required.");
	const o = t.frameState, i = Kn.computeActualEllipsoidPosition(o, e, Zn);
	if (!Tt(i)) return;
	const a = t.canvas, s = Qn;
	s.x = 0, s.y = 0, s.width = a.clientWidth, s.height = a.clientHeight;
	const c = t.camera;
	let l = !1;
	if (o.mode === Hn.SCENE2D) {
		const e = t.mapProjection, o = oo, u = e.project(o, io), f = Wt.clone(c.position, ao), h = c.frustum.clone(), p = xe.computeViewportTransformation(s, 0, 1, new xe()), y = c.frustum.projectionMatrix, m = c.positionWC.y, d = Wt.fromElements(Nt.sign(m) * u.x - m, 0, -c.positionWC.x), O = Rr.pointToGLWindowCoordinates(y, p, d);
		if (0 === m || O.x <= 0 || O.x >= a.clientWidth) l = !0;
		else {
			if (O.x > .5 * a.clientWidth) {
				s.width = O.x, c.frustum.right = u.x - m, Xn = no(i, r, c, Xn), Kn.clipToGLWindowCoordinates(s, Xn, Jn), s.x += O.x, c.position.x = -c.position.x;
				const t = c.frustum.right;
				c.frustum.right = -c.frustum.left, c.frustum.left = -t, Xn = no(i, r, c, Xn), Kn.clipToGLWindowCoordinates(s, Xn, to);
			} else {
				s.x += O.x, s.width -= O.x, c.frustum.left = -u.x - m, Xn = no(i, r, c, Xn), Kn.clipToGLWindowCoordinates(s, Xn, Jn), s.x = s.x - s.width, c.position.x = -c.position.x;
				const t = c.frustum.left;
				c.frustum.left = -c.frustum.right, c.frustum.right = -t, Xn = no(i, r, c, Xn), Kn.clipToGLWindowCoordinates(s, Xn, to);
			}
			Wt.clone(f, c.position), c.frustum = h.clone(), ((n = Lt.clone(Jn, n)).x < 0 || n.x > a.clientWidth) && (n.x = to.x);
		}
	}
	if (o.mode !== Hn.SCENE2D || l) {
		if (Xn = no(i, r, c, Xn), Xn.z < 0 && !(c.frustum instanceof kn) && !(c.frustum instanceof vn)) return;
		n = Kn.clipToGLWindowCoordinates(s, Xn, n);
	}
	return n.y = a.clientHeight - n.y, n;
}, Kn.worldToDrawingBufferCoordinates = function(t, e, r) {
	if (Tt(r = Kn.worldToWindowCoordinates(t, e, r))) return Kn.transformWindowToDrawingBuffer(t, r, r);
};
const so = new Wt(), co = new Ue();
Kn.computeActualEllipsoidPosition = function(t, e, r) {
	const n = t.mode;
	if (n === Hn.SCENE3D) return Wt.clone(e, r);
	const o = t.mapProjection, i = o.ellipsoid.cartesianToCartographic(e, co);
	if (!Tt(i)) return;
	if (o.project(i, so), n === Hn.COLUMBUS_VIEW) return Wt.fromElements(so.z, so.x, so.y, r);
	if (n === Hn.SCENE2D) return Wt.fromElements(0, so.x, so.y, r);
	const a = t.morphTime;
	return Wt.fromElements(Nt.lerp(so.z, e.x, a), Nt.lerp(so.x, e.y, a), Nt.lerp(so.y, e.z, a), r);
};
const lo = new Wt(), uo = new Wt(), fo = new xe();
Kn.clipToGLWindowCoordinates = function(t, e, r) {
	return Wt.divideByScalar(e, e.w, lo), xe.computeViewportTransformation(t, 0, 1, fo), xe.multiplyByPoint(fo, lo, uo), Lt.fromCartesian3(uo, r);
}, Kn.transformWindowToDrawingBuffer = function(t, e, r) {
	const n = t.canvas, o = t.drawingBufferWidth / n.clientWidth, i = t.drawingBufferHeight / n.clientHeight;
	return Lt.fromElements(e.x * o, e.y * i, r);
};
const ho = new Zt(), po = new Zt();
Kn.drawingBufferToWorldCoordinates = function(t, e, r, n) {
	const o = t.context.uniformState, i = o.currentFrustum, a = i.x, s = i.y;
	if (t.frameState.useLogDepth) {
		const t = r * o.log2FarDepthFromNearPlusOne;
		r = s * (1 - a / (Math.pow(2, t) - 1 + a)) / (s - a);
	}
	const c = t.view.passState.viewport, l = Zt.clone(Zt.UNIT_W, ho);
	let u;
	l.x = (e.x - c.x) / c.width * 2 - 1, l.y = (e.y - c.y) / c.height * 2 - 1, l.z = 2 * r - 1, l.w = 1;
	let f = t.camera.frustum;
	if (Tt(f.fovy)) {
		u = xe.multiplyByVector(o.inverseViewProjection, l, po);
		const t = 1 / u.w;
		Wt.multiplyByScalar(u, t, u);
	} else {
		const t = f.offCenterFrustum;
		Tt(t) && (f = t), u = po, u.x = .5 * (l.x * (f.right - f.left) + f.left + f.right), u.y = .5 * (l.y * (f.top - f.bottom) + f.bottom + f.top), u.z = .5 * (l.z * (a - s) - a - s), u.w = 1, u = xe.multiplyByVector(o.inverseView, u, u);
	}
	return Wt.fromCartesian4(u, n);
};
const yo = new Wt();
Kn.actualEllipsoidPositionToCartographic = function(t, e, r) {
	if (!Tt(t)) throw new At("frameState is required.");
	if (!Tt(e)) throw new At("position is required.");
	if (t.mode === Hn.SCENE3D) return t.mapProjection.ellipsoid.cartesianToCartographic(e, r);
	const n = Wt.fromElements(e.y, e.z, e.x, yo);
	return t.mapProjection.unproject(n, r);
};
const mo = new Vn();
var Oo = class {
	static transformCartesianToCartographic(t) {
		return Ve.WGS84.cartesianToCartographic(t);
	}
	static transformCartesianToWGS84(t) {
		if (t) {
			let e = Ve.WGS84.cartesianToCartographic(t);
			return new Yn(Nt.toDegrees(e?.longitude || 0), Nt.toDegrees(e?.latitude || 0), e?.height || 0);
		}
		return new Yn(0, 0);
	}
	static transformCartographicToWGS84(t) {
		return t ? new Yn(Nt.toDegrees(t?.longitude || 0), Nt.toDegrees(t?.latitude || 0), t.height || 0) : new Yn(0, 0);
	}
	static transformWGS84ToCartesian(t) {
		return t ? Wt.fromDegrees(t.lng, t.lat, t.alt, Ve.WGS84) : Wt.ZERO;
	}
	static transformWGS84ToCartographic(t) {
		return t ? Ue.fromDegrees(t.lng, t.lat, t.alt) : Ue.ZERO;
	}
	static transformCartesianArrayToWGS84Array(t) {
		return t ? t.map((t) => this.transformCartesianToWGS84(t)) : [];
	}
	static transformWGS84ArrayToCartesianArray(t) {
		return t ? t.map((t) => this.transformWGS84ToCartesian(t)) : [];
	}
	static transformWGS84ToMercator(t) {
		let e = mo.project(Ue.fromDegrees(t.lng, t.lat, t.alt));
		return new Yn(e.x, e.y, e.z);
	}
	static transformMercatorToWGS84(t) {
		let e = mo.unproject(new Wt(t.lng, t.lat, t.alt));
		return new Yn(Nt.toDegrees(e.longitude), Nt.toDegrees(e.latitude), e.height);
	}
	static transformWindowToWGS84(t, e) {
		let r, n = e.scene;
		if (n.mode === Hn.SCENE3D) {
			let e = n.camera.getPickRay(t);
			r = n.globe.pick(e, n);
		} else r = n.camera.pickEllipsoid(t, Ve.WGS84);
		return this.transformCartesianToWGS84(r);
	}
	static transformWGS84ToWindow(t, e) {
		let r = e.scene;
		return Kn.worldToWindowCoordinates(r, this.transformWGS84ToCartesian(t));
	}
}, go = class {
	static parsePosition(t) {
		let e = new Yn();
		if (!t) return e;
		if ("string" == typeof t) e = Yn.fromString(t);
		else if (Array.isArray(t)) e = Yn.fromArray(t);
		else if (Object(t) instanceof Yn) Object(t) instanceof Yn ? e = t : Object(t) instanceof Wt ? e = Oo.transformCartesianToWGS84(t) : Object(t) instanceof Ue && (e = Oo.transformCartographicToWGS84(t));
		else {
			const r = Object(t);
			r.hasOwnProperty("lng") && r.hasOwnProperty("lat") ? e = Yn.fromObject(t) : r.hasOwnProperty("_lng") && r.hasOwnProperty("_lat") && (e = Yn.fromObject2(t));
		}
		return e;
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
		return [(t = this.parsePosition(t)).lng, t.lat];
	}
	static parsePolylineCoordToArray(t) {
		let e = [];
		return (t = this.parsePositions(t)).forEach((t) => {
			e.push([t.lng, t.lat]);
		}), e;
	}
	static parsePolygonCoordToArray(t, e = !1) {
		let r = [];
		return (t = this.parsePositions(t)).forEach((t) => {
			r.push([t.lng, t.lat]);
		}), e && r.length > 0 && r.push(r[0]), [r];
	}
};
function bo(t, e = 100) {
	const r = function(t, e, r = {}) {
		return function(t, e, r, n = {}) {
			const o = [], i = t[0], a = t[1], s = t[2], c = t[3], l = s - i, u = _(e, n.units, "degrees"), f = c - a, h = _(r, n.units, "degrees"), p = Math.floor(Math.abs(l) / u), y = Math.floor(Math.abs(f) / h), m = (f - y * h) / 2;
			let d = i + (l - p * u) / 2;
			for (let O = 0; O < p; O++) {
				let t = a + m;
				for (let e = 0; e < y; e++) {
					const e = A([[
						[d, t],
						[d, t + h],
						[d + u, t + h],
						[d + u, t],
						[d, t]
					]], n.properties);
					n.mask ? zt(n.mask, e) && o.push(e) : o.push(e), t += h;
				}
				d += u;
			}
			return R(o);
		}(t, e, e, r);
	}(v(A(go.parsePolygonCoordToArray(t, !0))), e, { units: "meters" }), n = [], o = [], i = [], a = r.features.length;
	if (a > 0) for (let s = 0; s < a; s++) {
		const t = r.features[s], e = N(Mt(t));
		i.push(e), o.push(Ue.fromDegrees(e[0], e[1]));
		const a = q(t)[0], c = a.length, l = new Array();
		for (let r = 0; r < c - 1; r++) {
			const t = a[r], e = a[r + 1], n = [(t[0] + e[0]) / 2, (t[1] + e[1]) / 2];
			l.push(new Yn(t[0], t[1])), i.push(t), o.push(Ue.fromDegrees(t[0], t[1])), i.push(n), o.push(Ue.fromDegrees(n[0], n[1]));
		}
		const u = a[c - 1];
		l.push(new Yn(u[0], u[1])), n.push(l);
	}
	return {
		cartoArray: o,
		PositionsList: n
	};
}
function wo(t) {
	const e = t.length / 9, r = [];
	for (let n = 0; n < e; n++) {
		const e = 9 * n, o = [];
		for (let r = 0; r < 9; r++) {
			const n = t[e + r];
			o.push(n);
		}
		r.push(o);
	}
	return r;
}
function Eo(t) {
	const e = t;
	let r = [];
	const n = [];
	for (let o = 0; o < e.length; o++) {
		const t = e[o], i = t[0];
		let a = 0, s = 0;
		for (let e = 1; e < t.length - 1; e++) {
			let r = t[e].height - i.height;
			Math.abs(r) > a && (a = r, s = e);
		}
		const c = i, l = t[s], u = Wt.distance(Ue.toCartesian(c), Ue.toCartesian(l)), f = Math.abs(a / u), h = Nt.toDegrees(Math.atan(f)), p = Cn.fromHsl(.6 - h / 90 * .6, 1, .5);
		n.push(p);
		const y = l.longitude - c.longitude, m = l.latitude - c.latitude, d = Nt.toDegrees(Math.atan2(y, m));
		let O = s > 4 ? t[s - 4] : t[s + 4];
		const g = {
			targetPoint: t[s],
			center: i,
			diagonalPoint: O,
			heightDifference: a,
			aspect: d
		};
		r.push(g);
	}
	return {
		instances: r,
		colorList: n
	};
}
p(((t, r) => {
	let n = {};
	for (var o in t) e(n, o, {
		get: t[o],
		enumerable: !0
	});
	return r || e(n, Symbol.toStringTag, { value: "Module" }), n;
})({
	slopeAndAspect1_createGrid: () => bo,
	slopeAndAspect3_GetSquareGroups: () => wo,
	slopeAndAspect3_calculateSlope: () => Eo
}));
