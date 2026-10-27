var n$b, t$b, r$a, u$8, f$7, o$c, e$d, l$c, c$c, a$d, s$d, h$a = {}, p$d = [], v$4 = /^m(i|n|o|s|text|space)$/, y$8 = Array.isArray, d$c = p$d.slice, w$a = Object.assign;
function _$2(n2) {
  n2 && n2.parentNode && n2.remove();
}
function g$9(n2, t2, i2) {
  var r2, u2, f2, o2 = {}, e2 = arguments.length;
  for (f2 in t2) "key" == f2 ? r2 = t2[f2] : "ref" == f2 && "function" != typeof n2 ? u2 = t2[f2] : o2[f2] = t2[f2];
  return e2 > 2 && (o2.children = e2 > 3 ? d$c.call(arguments, 2) : i2), b$a(n2, o2, r2, u2, null);
}
function k$9(n2, t2, i2) {
  var r2, u2, f2, o2 = w$a({}, n2.props), e2 = arguments.length;
  for (f2 in t2) "key" == f2 ? r2 = t2[f2] : "ref" == f2 && "function" != typeof n2.type ? u2 = t2[f2] : o2[f2] = t2[f2];
  return e2 > 2 && (o2.children = e2 > 3 ? d$c.call(arguments, 2) : i2), b$a(n2.type, o2, void 0 !== r2 ? r2 : n2.key, void 0 !== u2 ? u2 : n2.ref, null);
}
function b$a(i2, r2, u2, f2, o2) {
  var e2 = { type: i2, props: r2, key: u2, ref: f2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: o2 || ++t$b, __i: -1, __u: 0 };
  return !o2 && n$b.vnode && n$b.vnode(e2), e2;
}
function m$d() {
  return { current: null };
}
function M$3(n2) {
  return n2.children;
}
function $$3(n2, t2) {
  this.props = n2, this.context = t2, this.__g = 0;
}
function x$6(n2, t2) {
  if (null == t2) return n2.__ ? x$6(n2.__, n2.__i + 1) : null;
  for (var i2; t2 < n2.__k.length; t2++) if ((i2 = n2.__k[t2]) && i2.__e) return i2.__e;
  return "function" != typeof n2.type || n2.props.__P ? null : x$6(n2);
}
function S$5(n2) {
  if ((n2 = n2.__) && n2.__c && !n2.props.__P) return n2.__e = null, n2.__k.some(function(t2) {
    return t2 && (n2.__e = t2.__e);
  }), S$5(n2);
}
function C$3(t2) {
  (8 & t2.__g || !(t2.__g |= 8) || !r$a.push(t2) || f$7++) && u$8 == n$b.debounceRendering || ((u$8 = n$b.debounceRendering) || queueMicrotask)(j$3);
}
function j$3() {
  var t2, i2, u2, e2, l2, c2, a2, s2, h2;
  try {
    for (i2 = 1; r$a.length; ) r$a.length > i2 && r$a.sort(o$c), t2 = r$a.shift(), i2 = r$a.length, 8 & t2.__g && (e2 = void 0, l2 = void 0, c2 = (l2 = (u2 = t2).__v).__e, a2 = [], s2 = [], (h2 = u2.__P) && ((e2 = w$a({ constructor: void 0 }, l2)).__v = l2.__v + 1, n$b.vnode && n$b.vnode(e2), N$7(h2, e2, l2, u2.__n, h2.namespaceURI, 32 & l2.__u ? [c2] : null, a2, c2 || x$6(l2), 32 & l2.__u, s2), e2.__v = l2.__v, e2.__.__k[e2.__i] = e2, z$4(a2, e2, s2), l2.__ = l2.__e = null, e2.__e != c2 && S$5(e2)));
  } finally {
    r$a.length = f$7 = 0;
  }
}
function L$5(n2, t2, i2, r2, u2, f2, o2, e2, l2, c2, a2) {
  var s2, v2, y2, d2, w2, _2, g2 = r2.__k || p$d, k2 = t2.length;
  for (l2 = H$3(i2, t2, g2, l2, k2), s2 = 0; s2 < k2; s2++) null != (y2 = i2.__k[s2]) && (v2 = ~y2.__i && g2[y2.__i] || h$a, y2.__i = s2, _2 = N$7(n2, y2, v2, u2, f2, o2, e2, l2, c2, a2), d2 = y2.__e, (v2.ref != y2.ref || 8 & v2.__u) && (v2.ref && D$6(v2.ref, null, y2, v2), y2.ref && a2.push(y2.ref, y2.__c || d2, y2)), w2 = w2 || d2, 4 & y2.__u ? (l2 = I$4(y2, l2, n2, !v2.__v), v2.__e && (v2.__e = null)) : "function" == typeof y2.type && void 0 !== _2 ? l2 = _2 : d2 && (l2 = d2.nextSibling), y2.__u &= -7);
  return i2.__e = w2, l2;
}
function H$3(n2, t2, i2, r2, u2) {
  var f2, o2, e2, l2, c2, a2, s2, h2, p2, v2, d2 = i2.length, w2 = d2, _2 = 0, g2 = false, k2 = n2.__k = Array(u2);
  for (f2 = 0; f2 < u2; f2++) null != (o2 = t2[f2]) && "boolean" != typeof o2 && "function" != typeof o2 ? ("object" != typeof o2 || o2.constructor == String ? o2 = k2[f2] = b$a(null, o2) : y$8(o2) ? o2 = k2[f2] = b$a(M$3, { children: o2 }) : void 0 === o2.constructor && o2.__b ? o2 = k2[f2] = b$a(o2.type, o2.props, o2.key, o2.ref, o2.__v) : k2[f2] = o2, l2 = f2 + _2, o2.__ = n2, o2.__b = n2.__b + 1, e2 = null, ~(c2 = o2.__i = O$4(o2, i2, l2, w2)) && (w2--, (e2 = i2[c2]) && (e2.__u |= 2)), e2 && e2.__v ? (o2.__u |= 2, c2 == l2 - 1 ? _2-- : c2 == l2 + 1 ? _2++ : c2 != l2 && (c2 > l2 ? _2-- : _2++, g2 = true)) : (~c2 || (u2 > d2 ? _2-- : u2 < d2 && _2++), "function" != typeof o2.type && (o2.__u |= 4))) : k2[f2] = null;
  if (g2) {
    for (a2 = [], s2 = [], f2 = 0; f2 < u2; f2++) if ((o2 = k2[f2]) && 2 & o2.__u) {
      for (h2 = 0, p2 = a2.length; h2 < p2; ) a2[v2 = h2 + p2 >> 1] < o2.__i ? h2 = v2 + 1 : p2 = v2;
      a2[h2] = o2.__i, s2[f2] = h2 + 1;
    }
    for (_2 = a2.length; f2--; ) s2[f2] && (s2[f2] == _2 ? _2-- : k2[f2].__u |= 4);
  }
  if (w2) for (f2 = 0; f2 < d2; f2++) !(e2 = i2[f2]) || 2 & e2.__u || (e2.__e == r2 && (r2 = x$6(e2)), E$2(e2, e2));
  return r2;
}
function I$4(n2, t2, i2, r2) {
  var u2, f2, o2;
  if ("function" == typeof n2.type) {
    if (n2.props.__P) return t2;
    if (u2 = n2.__k) for (f2 = 0; f2 < u2.length; f2++) u2[f2] && (u2[f2].__ = n2, t2 = I$4(u2[f2], t2, i2, false));
    return t2;
  }
  for (t2 && !t2.parentNode && (t2 = x$6(n2)) && !t2.parentNode && (t2 = null), o2 = t2; o2 && 8 == o2.nodeType; ) o2 = o2.nextSibling;
  for (n2.__e != o2 && (!r2 && i2.moveBefore && n2.__e.parentNode ? i2.moveBefore(n2.__e, t2) : i2.insertBefore(n2.__e, t2 || null)), t2 = n2.__e; (t2 = t2 && t2.nextSibling) && 8 == t2.nodeType; ) ;
  return t2;
}
function A$7(n2, t2) {
  return t2 = t2 || [], null != n2 && "boolean" != typeof n2 && (y$8(n2) ? n2.some(function(n3) {
    A$7(n3, t2);
  }) : t2.push(n2)), t2;
}
function O$4(n2, t2, i2, r2) {
  var u2, f2, o2, e2 = n2.key, l2 = n2.type, c2 = t2[i2], a2 = c2 && !(2 & c2.__u);
  if (null === c2 && null == e2 || a2 && e2 == c2.key && l2 == c2.type) return i2;
  if (r2 > (a2 ? 1 : 0)) {
    for (u2 = i2 - 1, f2 = i2 + 1; u2 >= 0 || f2 < t2.length; ) if ((c2 = t2[o2 = u2 >= 0 ? u2-- : f2++]) && !(2 & c2.__u) && e2 == c2.key && l2 == c2.type) return o2;
  }
  return -1;
}
function P$6(n2, t2, i2) {
  null == i2 && (i2 = ""), "-" == t2[0] ? n2.setProperty(t2, i2) : n2[t2] = i2;
}
function T$7(n2, t2, i2, r2, u2) {
  var f2, o2;
  n: if ("style" == t2) if ("string" == typeof i2) n2.style.cssText = i2;
  else {
    if ("string" == typeof r2 && (n2.style.cssText = r2 = ""), r2) for (t2 in r2) i2 && t2 in i2 || P$6(n2.style, t2, "");
    if (i2) for (t2 in i2) r2 && i2[t2] == r2[t2] || P$6(n2.style, t2, i2[t2]);
  }
  else if ("o" == t2[0] && "n" == t2[1]) (n2.__e || (n2.__e = {}))[t2] = i2, i2 && r2 || (o2 = a$d[t2] || (a$d[t2] = q$3(t2)), (n2.__a || (n2.__a = {}))[t2] = c$c, f2 = t2 != (t2 = t2.replace(l$c, "$1")), (t2 = t2.slice(2))[0] < "a" && (t2 = t2.toLowerCase()), i2 ? n2.addEventListener(t2, o2, f2) : n2.removeEventListener(t2, o2, f2));
  else {
    if ("http://www.w3.org/2000/svg" == u2) t2 = t2.replace(/xlink(H|:h)/, "h").replace(/sName$/, "s");
    else if ("width" != t2 && "height" != t2 && "href" != t2 && "list" != t2 && "form" != t2 && "tabIndex" != t2 && "download" != t2 && "rowSpan" != t2 && "colSpan" != t2 && "role" != t2 && "popover" != t2 && t2 in n2) try {
      n2[t2] = null == i2 ? "" : i2;
      break n;
    } catch (n3) {
    }
    "function" == typeof i2 || (null == i2 || false === i2 && "-" != t2[4] ? n2.removeAttribute(t2) : n2.setAttribute(t2, "popover" == t2 && 1 == i2 ? "" : i2));
  }
}
function q$3(t2) {
  return function(i2) {
    if (this.__e) {
      var r2 = this.__e[t2];
      if (null == i2[e$d]) i2[e$d] = c$c++;
      else if (i2[e$d] < this.__a[t2]) return;
      return r2(n$b.event ? n$b.event(i2) : i2);
    }
  };
}
function N$7(t2, i2, r2, u2, f2, o2, e2, l2, c2, a2) {
  var s2, h2, v2, d2, g2, k2, b2, m2, S2, C2, j2, H2, I2, A2, O2, P2, T2, q2, N2, z2, D2 = i2.type;
  if (void 0 !== i2.constructor) return null;
  if (128 & r2.__u && (c2 = 32 & r2.__u, s2 = r2.__c.__z)) {
    if (i2.__u |= c2, h2 = o2 = [], 8 == s2.nodeType) for (v2 = 1, d2 = s2.nextSibling; d2; d2 = d2.nextSibling) {
      if (8 == d2.nodeType) {
        if (d2.data.startsWith("$s")) v2++;
        else if (d2.data.startsWith("/$s") && !--v2) break;
      }
      o2.push(d2);
    }
    else o2.push(s2);
    l2 = o2[0];
  }
  (s2 = n$b.__b) && s2(i2);
  n: if ("function" == typeof D2) {
    g2 = e2.length;
    try {
      if (C2 = i2.props, j2 = (s2 = D2.prototype) && s2.render, H2 = (s2 = D2.contextType) && u2[s2.__c], I2 = s2 ? H2 ? H2.props.value : s2.__ : u2, r2.__c ? 2 & (k2 = i2.__c = r2.__c).__g && (k2.__g |= 1) : (j2 ? i2.__c = k2 = new D2(C2, I2) : (i2.__c = k2 = new $$3(C2, I2), k2.constructor = D2, k2.render = F$4), H2 && H2.sub(k2), k2.state || (k2.state = {}), k2.__n = u2, k2.__g |= 8, k2.__h = [], k2.__k = []), j2 && (k2.__s || (k2.__s = k2.state), D2.getDerivedStateFromProps && (k2.__s == k2.state && (k2.__s = w$a({}, k2.__s)), w$a(k2.__s, D2.getDerivedStateFromProps(C2, k2.__s)))), b2 = k2.props, m2 = k2.state, k2.__v = i2, r2.__c) {
        if (j2 && !D2.getDerivedStateFromProps && C2 !== b2 && k2.componentWillReceiveProps && k2.componentWillReceiveProps(C2, I2), i2.__v == r2.__v && !(8 & k2.__g) || !(4 & k2.__g) && k2.shouldComponentUpdate && false === k2.shouldComponentUpdate(C2, k2.__s, I2)) {
          i2.__v != r2.__v && (k2.props = C2, k2.state = k2.__s, k2.__g &= -9), i2.__e = r2.__e, i2.__k = r2.__k, i2.__k.some(function(n2) {
            n2 && (n2.__ = i2);
          }), p$d.push.apply(k2.__h, k2.__k), k2.__k = [], k2.__h.length && e2.push(k2), l2 = x$6(r2);
          break n;
        }
        k2.componentWillUpdate && k2.componentWillUpdate(C2, k2.__s, I2), j2 && k2.componentDidUpdate && k2.__h.push(function() {
          k2.componentDidUpdate(b2, m2, S2);
        });
      } else j2 && !D2.getDerivedStateFromProps && k2.componentWillMount && k2.componentWillMount(), j2 && k2.componentDidMount && k2.__h.push(k2.componentDidMount);
      if (k2.context = I2, k2.props = C2, k2.__P = t2, k2.__g &= -5, A2 = n$b.__r, O2 = 0, j2) k2.state = k2.__s, k2.__g &= -9, A2 && A2(i2), s2 = k2.render(k2.props, k2.state, k2.context), p$d.push.apply(k2.__h, k2.__k), k2.__k = [];
      else do {
        k2.__g &= -9, A2 && A2(i2), s2 = k2.render(k2.props, k2.state, k2.context), k2.state = k2.__s;
      } while (8 & k2.__g && ++O2 < 25);
      k2.state = k2.__s, k2.getChildContext && (u2 = w$a({}, u2, k2.getChildContext())), j2 && r2.__c && k2.getSnapshotBeforeUpdate && (S2 = k2.getSnapshotBeforeUpdate(b2, m2)), P2 = s2 && s2.type === M$3 && null == s2.key ? s2.props.children : s2, C2.__P && (s2 = l2, f2 = (t2 = C2.__P).namespaceURI, c2 = o2 = null, r2.props && r2.props.__P != t2 && (r2.__k.some(function(n2) {
        n2 && E$2(n2, n2);
      }), r2.__k = null), l2 = r2.__k ? x$6(r2, 0) : null), l2 = L$5(t2, y$8(P2) ? P2 : [P2], i2, r2, u2, f2, o2, e2, l2, c2, a2), C2.__P && (i2.__e = null, l2 = s2), i2.__u &= -161, 128 & r2.__u && (k2.__z = null), h2 && h2.some(_$2), k2.__h.length && e2.push(k2), 1 & k2.__g && (k2.__g &= -4);
    } catch (t3) {
      if (e2.length = g2, i2.__v = null, c2 || o2) if (t3.then) {
        if (T2 = 0, i2.__u |= c2 ? 160 : 128, o2) {
          for (~(N2 = o2.indexOf(l2 || void 0)) || (N2 = o2.length); (z2 = o2[N2 - 1]) && 8 == z2.nodeType; ) N2--;
          for (; N2 < o2.length; N2++) if (z2 = o2[N2]) {
            if (o2[N2] = null, 8 == z2.nodeType) {
              if (z2.data.startsWith("$s")) T2++ || (q2 = z2);
              else if (T2 && z2.data.startsWith("/$s") && !--T2) {
                l2 = z2;
                break;
              }
            } else if (!T2) break;
          }
        }
        if (!q2) {
          for (; l2 && 8 == l2.nodeType && l2.nextSibling; ) l2 = l2.nextSibling;
          q2 = l2;
        }
        i2.__c.__z || (i2.__c.__z = q2), i2.__e = l2;
      } else o2 && o2.some(_$2);
      else i2.__e = r2.__e;
      i2.__k || (i2.__k = r2.__k || []), t3.then || V$2(i2), n$b.__e(t3, i2, r2);
    }
  } else l2 = i2.__e = B$6(r2.__e, i2, r2, u2, f2, o2, e2, c2, a2, t2);
  return (s2 = n$b.diffed) && s2(i2), 128 & i2.__u ? void 0 : l2;
}
function V$2(n2) {
  n2 && (n2.__c && (n2.__c.__g |= 4), n2.__k && n2.__k.some(V$2));
}
function z$4(t2, i2, r2) {
  for (var u2 = 0; u2 < r2.length; ) D$6(r2[u2++], r2[u2++], r2[u2++]);
  n$b.__c && n$b.__c(i2, t2), t2.some(function(i3) {
    try {
      t2 = i3.__h, i3.__h = [], t2.some(function(n2) {
        n2.call(i3);
      });
    } catch (t3) {
      n$b.__e(t3, i3.__v);
    }
  });
}
function B$6(t2, i2, r2, u2, f2, o2, e2, l2, c2, a2) {
  var s2, p2, w2, g2, k2, b2, m2, M2, $2, S2 = r2.props || h$a, C2 = i2.props, j2 = i2.type;
  if ("svg" == j2 ? f2 = "http://www.w3.org/2000/svg" : "math" == j2 ? f2 = "http://www.w3.org/1998/Math/MathML" : f2 || (f2 = "http://www.w3.org/1999/xhtml"), o2) {
    for (s2 = 0; s2 < o2.length; s2++) if ((k2 = o2[s2]) && (j2 ? k2.localName == j2 : 3 == k2.nodeType)) {
      t2 = k2, o2[s2] = null;
      break;
    }
  }
  if (!t2) {
    if (M2 = a2.ownerDocument || document, !j2) return M2.createTextNode(C2);
    t2 = M2.createElementNS(f2, j2, C2.is && C2), l2 && (n$b.__m && n$b.__m(i2, o2), l2 = false), o2 = null;
  }
  if (j2) {
    if (a2 = "template" == j2 ? t2.content : t2, o2 = "textarea" == j2 && null != C2.defaultValue ? null : o2 && d$c.call(a2.childNodes), !l2 && o2) for (S2 = {}, s2 = 0; s2 < t2.attributes.length; s2++) S2[(k2 = t2.attributes[s2]).name] = k2.value;
    for (s2 in S2) k2 = S2[s2], "dangerouslySetInnerHTML" == s2 ? w2 = k2 : "children" == s2 || s2 in C2 || "value" == s2 && "defaultValue" in C2 || "checked" == s2 && "defaultChecked" in C2 || T$7(t2, s2, null, k2, f2);
    for (s2 in $2 = 1 & r2.__u, C2) k2 = C2[s2], "children" == s2 ? g2 = k2 : "dangerouslySetInnerHTML" == s2 ? p2 = k2 : "value" == s2 ? b2 = k2 : "checked" == s2 ? m2 = k2 : l2 && "function" != typeof k2 || !(S2[s2] !== k2 || $2 && null != k2) || T$7(t2, s2, k2, S2[s2], f2);
    p2 ? (l2 || w2 && (p2.__html == w2.__html || p2.__html == t2.innerHTML) || (t2.innerHTML = p2.__html), i2.__k = []) : (w2 && (t2.textContent = ""), ("foreignObject" == j2 || "http://www.w3.org/1998/Math/MathML" == f2 && v$4.test(j2)) && (f2 = "http://www.w3.org/1999/xhtml"), L$5(a2, y$8(g2) ? g2 : [g2], i2, r2, u2, f2, o2, e2, o2 ? o2[0] : r2.__k && x$6(r2, 0), l2, c2), o2 && o2.some(_$2)), l2 && "textarea" != j2 || (s2 = "value", "progress" == j2 && null == b2 ? t2.removeAttribute(s2) : null == b2 || b2 === t2[s2] && ("progress" != j2 || b2) || T$7(t2, s2, b2, S2[s2], f2), s2 = "checked", null != m2 && m2 != t2[s2] && T$7(t2, s2, m2, S2[s2], f2));
  } else S2 === C2 || l2 && t2.data == C2 || (t2.data = C2);
  return t2;
}
function D$6(t2, i2, r2, u2) {
  try {
    "function" == typeof t2 ? i2 ? i2.__x = t2(i2) || 1 : u2 && (u2 = u2.__c || u2.__e) && (i2 = u2.__x) && (u2.__x = null, "function" == typeof i2 ? i2() : t2(null)) : t2.current = i2;
  } catch (t3) {
    n$b.__e(t3, r2);
  }
}
function E$2(t2, i2, r2) {
  var u2, f2;
  if (n$b.unmount && n$b.unmount(t2), !(u2 = t2.ref) || u2.current && u2.current != t2.__e || D$6(u2, null, i2, t2), u2 = t2.__c) {
    if (u2.componentWillUnmount) try {
      u2.componentWillUnmount();
    } catch (t3) {
      n$b.__e(t3, i2);
    }
    u2.__P = u2.__n = null;
  }
  if (u2 = t2.__k) for (f2 = 0; f2 < u2.length; f2++) u2[f2] && E$2(u2[f2], i2, "function" != typeof t2.type || r2 && !t2.props.__P);
  (u2 = t2.__e) && (r2 || _$2(u2), u2.__e && (u2.__e = null)), t2.__e = t2.__c = t2.__ = null;
}
function F$4(n2, t2, i2) {
  return this.constructor(n2, i2);
}
function G$4(t2, i2) {
  var r2, u2, f2, o2;
  n$b.__ && n$b.__(t2, i2), 9 == i2.nodeType && (i2 = i2.documentElement), u2 = (r2 = t2 && 32 & t2.__u) ? null : i2.__k, i2.__k = b$a(M$3, { children: [t2] }), f2 = [], o2 = [], N$7(i2, i2.__k, u2 || h$a, h$a, i2.namespaceURI, u2 ? null : i2.firstChild ? d$c.call(i2.childNodes) : null, f2, u2 ? u2.__e : i2.firstChild, r2, o2), z$4(f2, i2.__k, o2), i2.__k.props.children = null;
}
function J$3(n2, t2) {
  n2 && "object" == typeof n2 && (n2.__u |= 32), G$4(n2, t2);
}
function K$3(n2) {
  function t2(n3) {
    var i2, r2;
    return this.getChildContext || (i2 = /* @__PURE__ */ new Set(), (r2 = {})[t2.__c] = this, this.getChildContext = function() {
      return r2;
    }, this.shouldComponentUpdate = function(n4) {
      this.props.value != n4.value && i2.forEach(function(n5) {
        n5.__g |= 4, C$3(n5);
      });
    }, this.sub = function(n4) {
      i2.add(n4);
      var t3 = n4.componentWillUnmount;
      n4.componentWillUnmount = function() {
        i2.delete(n4), t3 && t3.call(n4);
      };
    }), n3.children;
  }
  return t2.__c = "__cC" + s$d++, t2.__ = n2, t2.Provider = (t2.Consumer = function(n3, t3) {
    return n3.children(t3);
  }).contextType = t2, t2;
}
function Q$2(n2) {
  return n2.children;
}
function R$5(n2, t2) {
  return b$a(Q$2, { __P: t2, children: n2 });
}
n$b = { __e: function(n2, t2, i2, r2) {
  for (var u2, o2, e2; t2 = t2.__; ) if ((u2 = t2.__c) && !(1 & u2.__g)) {
    u2.__g |= 4;
    try {
      if ((o2 = u2.constructor) && o2.getDerivedStateFromError && (u2.setState(o2.getDerivedStateFromError(n2)), e2 = 8 & u2.__g), u2.componentDidCatch && (u2.componentDidCatch(n2, r2 || {}), e2 = 8 & u2.__g), e2) return void (u2.__g |= 2);
    } catch (t3) {
      n2 = t3, e2 = 0;
    }
  }
  throw f$7 = 0, n2;
} }, t$b = 0, $$3.prototype.setState = function(n2, t2) {
  var i2 = this.__s;
  i2 && i2 != this.state || (i2 = this.__s = w$a({}, this.state)), "function" == typeof n2 && (n2 = n2(w$a({}, i2), this.props)), n2 && (w$a(i2, n2), this.__v && (t2 && this.__k.push(t2), C$3(this)));
}, $$3.prototype.forceUpdate = function(n2) {
  this.__v && (this.__g |= 4, n2 && this.__h.push(n2), C$3(this));
}, $$3.prototype.render = M$3, r$a = [], f$7 = 0, o$c = function(n2, t2) {
  return n2.__v.__b - t2.__v.__b;
}, e$d = /* @__PURE__ */ Symbol(), l$c = /(PointerCapture)$|Capture$/i, c$c = 0, a$d = {}, s$d = 0;
var o$b = 0;
function u$7(t2, e2, n2, f2, u2, i2) {
  e2 || (e2 = {});
  var a2, c2, l2 = e2;
  if ("ref" in l2 && "function" != typeof t2) for (c2 in l2 = {}, e2) "ref" == c2 ? a2 = e2[c2] : l2[c2] = e2[c2];
  var p2 = { type: t2, props: l2, key: n2, ref: a2, __k: null, __: null, __b: 0, __e: null, __c: null, constructor: void 0, __v: --o$b, __i: -1, __u: 0 };
  return n$b.vnode && n$b.vnode(p2), p2;
}
var t$a, r$9, u$6, i$c, o$a = Object.is, f$6 = 0, c$b = [], e$c = [], a$c = n$b, v$3 = a$c.__b, l$b = a$c.__r, m$c = a$c.diffed, s$c = a$c.__c, h$9 = a$c.unmount, p$c = a$c.__;
function y$7(n2, t2) {
  a$c.__h && a$c.__h(r$9, n2, f$6 || t2), f$6 = 0;
  var u2 = r$9.__H || (r$9.__H = { __: [], __h: [] });
  return n2 >= u2.__.length && u2.__.push({}), u2.__[n2];
}
function d$b(n2) {
  return f$6 = 1, _$1(G$3, n2);
}
function _$1(n2, u2, i2) {
  var f2 = y$7(t$a++, 2);
  if (f2.t = n2, !f2.__c && (f2.__ = [i2 ? i2(u2) : G$3(void 0, u2), function(n3) {
    var t2 = f2.__N ? f2.__N[0] : f2.__[0], r2 = f2.t(t2, n3);
    o$a(t2, r2) || (f2.__N = [r2, f2.__[1]], f2.__c.setState({}));
  }], f2.__c = r$9, !r$9.__f)) {
    r$9.__f = true;
    var c2 = r$9.shouldComponentUpdate;
    r$9.shouldComponentUpdate = function(n3, t2, r2) {
      var u3 = this.__H;
      if (!u3) return true;
      var i3 = false, f3 = this.props != n3;
      if (u3.__.some(function(n4) {
        n4.__N && (i3 = true, o$a(n4.__[0], n4.__N[0]) || (f3 = true));
      }), c2) {
        var e2 = c2.call(this, n3, t2, r2);
        return i3 ? e2 || f3 : e2;
      }
      return !i3 || f3;
    };
  }
  return f2.__;
}
function A$6(n2, u2) {
  var i2 = y$7(t$a++, 3);
  !a$c.__s && E$1(i2.__H, u2) && (i2.__P = true, i2.__ = n2, i2.u = u2, r$9.__H.__h.push(i2));
}
function F$3(n2, u2) {
  var i2 = y$7(t$a++, 4);
  !a$c.__s && E$1(i2.__H, u2) && (i2.__P = false, i2.__ = n2, i2.u = u2, r$9.__h.push(i2));
}
function T$6(n2) {
  return f$6 = 5, b$9(function() {
    return { current: n2 };
  }, []);
}
function q$2(n2, t2, r2) {
  f$6 = 6, F$3(function() {
    if ("function" == typeof n2) {
      var r3 = n2(t2());
      return function() {
        n2(null), r3 && "function" == typeof r3 && r3();
      };
    }
    if (n2) return n2.current = t2(), function() {
      return n2.current = null;
    };
  }, null == r2 ? r2 : r2.concat(n2));
}
function b$9(n2, r2) {
  var u2 = y$7(t$a++, 7);
  return E$1(u2.__H, r2) && (u2.__ = n2(), u2.__H = r2), u2.__;
}
function j$2(n2, t2) {
  return f$6 = 8, b$9(function() {
    return n2;
  }, t2);
}
function w$9(n2) {
  var u2 = r$9.context[n2.__c], i2 = y$7(t$a++, 9);
  return i2.c = n2, u2 ? (null == i2.__ && (i2.__ = true, u2.sub(r$9)), u2.props.value) : n2.__;
}
function x$5(n2, t2) {
  a$c.useDebugValue && a$c.useDebugValue(t2 ? t2(n2) : n2);
}
function P$5() {
  var n2 = y$7(t$a++, 11);
  if (!n2.__) {
    for (var u2 = r$9.__v; !u2.__m && u2.__; ) u2 = u2.__;
    var i2 = u2.__m || (u2.__m = [0, 0]);
    n2.__ = "P" + i2[0] + "-" + i2[1]++;
  }
  return n2.__;
}
function g$8() {
  var n2;
  do {
    for (; n2 = e$c.shift(); ) try {
      C$2(n2);
    } catch (t3) {
      a$c.__e(t3, { __: (n2 = n2.__P) && n2.__v });
    }
    for (; n2 = c$b.shift(); ) {
      var t2 = n2.__H;
      if (n2.__P && t2) try {
        t2.__h.some(C$2), t2.__h.some(D$5), t2.__h = [];
      } catch (r2) {
        t2.__h = [], a$c.__e(r2, n2.__v);
      }
    }
  } while (e$c.length);
}
a$c.__b = function(n2) {
  r$9 = null, v$3 && v$3(n2);
}, a$c.__ = function(n2, t2) {
  n2 && t2.__k && t2.__k.__m && (n2.__m = t2.__k.__m), p$c && p$c(n2, t2);
}, a$c.__r = function(n2) {
  l$b && l$b(n2), t$a = 0;
  var i2 = (r$9 = n2.__c).__H;
  i2 && (u$6 == r$9 ? r$9.__h = [] : (i2.__h.some(C$2), i2.__h.some(D$5), t$a = 0), i2.__h = [], i2.__.some(function(n3) {
    n3.__N && (n3.__ = n3.__N), n3.u = n3.__N = void 0;
  })), u$6 = r$9;
}, a$c.diffed = function(n2) {
  m$c && m$c(n2);
  var t2 = n2.__c;
  t2 && t2.__H && (t2.__H.__h.length && B$5(c$b.push(t2)), t2.__H.__.some(function(n3) {
    n3.u && (n3.__H = n3.u);
  })), u$6 = r$9 = null;
}, a$c.__c = function(n2, t2) {
  t2.some(function(n3) {
    try {
      n3.__h.some(C$2), n3.__h = n3.__h.filter(function(n4) {
        return !n4.__ || D$5(n4);
      });
    } catch (r2) {
      t2.some(function(n4) {
        n4.__h && (n4.__h = []);
      }), t2 = [], a$c.__e(r2, n3.__v);
    }
  }), s$c && s$c(n2, t2);
}, a$c.unmount = function(n2) {
  h$9 && h$9(n2);
  var t2, r2, u2 = n2.__c;
  u2 && u2.__H && (u2.__H.__.some(function(u3) {
    try {
      if (u3.__P && u3.__c) {
        if (void 0 === r2) {
          for (r2 = n2.__; r2 && (!r2.__c || !r2.__c.__P); ) r2 = r2.__;
          r2 = r2 && r2.__c;
        }
        u3.__P = r2, B$5(e$c.push(u3));
      } else C$2(u3);
    } catch (n3) {
      t2 = n3;
    }
  }), u2.__H = void 0, t2 && a$c.__e(t2, u2.__v));
};
var k$8 = "function" == typeof requestAnimationFrame;
function z$3(n2) {
  var t2, r2 = function() {
    clearTimeout(u2), k$8 && cancelAnimationFrame(t2), setTimeout(n2);
  }, u2 = setTimeout(r2, 35);
  k$8 && (t2 = requestAnimationFrame(r2));
}
function B$5(n2) {
  1 != n2 && i$c == a$c.requestAnimationFrame || ((i$c = a$c.requestAnimationFrame) || z$3)(g$8);
}
function C$2(n2) {
  var t2 = r$9, u2 = n2.__c;
  "function" == typeof u2 && (n2.__c = void 0, u2()), r$9 = t2;
}
function D$5(n2) {
  var t2 = r$9;
  n2.__c = n2.__(), r$9 = t2;
}
function E$1(n2, t2) {
  return !n2 || n2.length != t2.length || t2.some(function(t3, r2) {
    return !o$a(t3, n2[r2]);
  });
}
function G$3(n2, t2) {
  return "function" == typeof t2 ? t2(n2) : t2;
}
var S$4 = function(t2, e2, r2) {
  return null == t2 ? null : A$7(A$7(t2).map(e2.bind(r2)));
}, C$1 = { map: S$4, forEach: S$4, count: function(t2) {
  return t2 ? A$7(t2).length : 0;
}, only: function(t2) {
  var e2 = A$7(t2);
  if (1 != e2.length) throw "Children.only";
  return e2[0];
}, toArray: A$7 }, w$8 = Object.assign;
function R$4(n2, t2) {
  for (var e2 in n2) if ("__source" != e2 && n2[e2] !== t2[e2]) return true;
  for (var r2 in t2) if ("__source" != r2 && !(r2 in n2)) return true;
  return false;
}
var x$4 = /^(-|f[lo].*[^se]$|g.{5,}[^ps]$|z|o[pr]|(W.{5})?[lL]i.*(t|mp)$|an|(bo|s).{4}Im|sca|m.{6}[ds]|ta|c.*[st]$|wido|ini)/;
function O$3() {
  function n2(n3, t2) {
    this.props = n3, this.context = t2;
  }
  return (n2.prototype = new $$3()).isPureReactComponent = true, n2.prototype.shouldComponentUpdate = function(n3, t2) {
    return R$4(this.props, n3) || R$4(this.state, t2);
  }, n2;
}
var I$3 = /* @__PURE__ */ O$3(), j$1 = /* @__PURE__ */ Symbol.for("react.forward_ref");
function k$7(n2) {
  function t2(t3) {
    var e2 = w$8({}, t3);
    return delete e2.ref, n2(e2, t3.ref || null);
  }
  return t2.$$typeof = j$1, t2.render = n2, t2.prototype.isReactComponent = true, t2.displayName = "ForwardRef(" + (n2.displayName || n2.name) + ")", t2;
}
function M$2(n2) {
  n2();
}
function D$4(n2) {
  return n2;
}
function F$2() {
  return [false, M$2];
}
var L$4 = F$3;
function N$6(n2) {
  var t2 = T$6(n2);
  return t2.current = n2, function() {
    return t2.current.apply(void 0, arguments);
  };
}
function A$5(n2, t2) {
  function r2(n3) {
    var e2 = this.props.ref;
    return e2 != n3.ref && e2 && ("function" == typeof e2 ? e2(null) : e2.current = null), t2 ? !t2(this.props, n3) || e2 != n3.ref : R$4(this.props, n3);
  }
  function u2(t3) {
    return this.shouldComponentUpdate = r2, g$9(n2, t3);
  }
  return u2.displayName = "Memo(" + (n2.displayName || n2.name) + ")", u2.prototype.isReactComponent = true, u2.type = n2, u2;
}
function U$1(n2, t2) {
  var e2 = R$5(n2, t2);
  return e2.containerInfo = t2, e2;
}
var V$1, T$5, W$1, P$4 = /* @__PURE__ */ Symbol.for("react.element"), $$2 = /^(?:accent|alignment|arabic|baseline|cap|clip(?!PathU)|color|dominant|fill|flood|font|glyph(?!R)|horiz|image(?!S)|letter|lighting|marker(?!H|W|U)|overline|paint|pointer|shape|stop|strikethrough|stroke|text(?!L)|transform|underline|unicode|units|v|vector|vert|word|writing|x(?!C))[A-Z]/, z$2 = /[A-Z0-9]/g, H$2 = typeof document < "u", Z$1 = /* @__PURE__ */ X$1(function(n2, t2, e2) {
  var r2 = n$b.__s || T$5 ? (e2 || t2)() : t2(), i2 = d$b({ t: { __: r2, u: t2 } }), o2 = i2[0].t, f2 = i2[1];
  return F$3(function() {
    o2.__ = r2, o2.u = t2, B$4(o2) && f2({ t: o2 });
  }, [n2, r2, t2]), A$6(function() {
    return B$4(o2) && f2({ t: o2 }), n2(function() {
      B$4(o2) && f2({ t: o2 });
    });
  }, [n2]), r2;
});
function B$4(n2) {
  try {
    return !Object.is(n2.__, n2.u());
  } catch (n3) {
    return true;
  }
}
var Y$2 = function(n2) {
  return /fil|che|rad/.test(n2);
};
function q$1(n2, t2, e2) {
  return null == t2.__k && (t2.textContent = ""), G$4(n2, t2), "function" == typeof e2 && e2(), n2 ? n2.__c : null;
}
function G$2(n2, t2, e2) {
  return J$3(n2, t2), "function" == typeof e2 && e2(), n2 ? n2.__c : null;
}
$$3.prototype.isReactComponent = true, ["componentWillMount", "componentWillReceiveProps", "componentWillUpdate"].forEach(function(n2) {
  Object.defineProperty($$3.prototype, n2, { configurable: true, get: function() {
    return this["UNSAFE_" + n2];
  }, set: function(t2) {
    Object.defineProperty(this, n2, { configurable: true, writable: true, value: t2 });
  } });
});
var J$2 = n$b.event;
n$b.event = function(n2) {
  return J$2 && (n2 = J$2(n2)), n2.persist = function() {
  }, n2.isPropagationStopped = function() {
    return this.cancelBubble;
  }, n2.isDefaultPrevented = function() {
    return this.defaultPrevented;
  }, n2.nativeEvent = n2;
};
var K$2 = { configurable: true, get: function() {
  return this.class;
} }, Q$1 = n$b.vnode;
function X$1(n2) {
  if (!W$1) {
    W$1 = true;
    var t2 = n$b.__r;
    n$b.__r = function(n3) {
      t2 && t2(n3), 32 & n3.__u && (T$5 = n3), V$1 = n3.__c;
    };
    var e2 = n$b.diffed;
    n$b.diffed = function(n3) {
      e2 && e2(n3), V$1 = null, T$5 == n3 && (T$5 = null);
    };
  }
  return n2;
}
n$b.vnode = function(t2) {
  if ("string" == typeof t2.type) !(function(t3) {
    var e3 = t3.props, r3 = t3.type, u2 = {}, i2 = -1 == r3.indexOf("-");
    for (var o2 in e3) {
      var f2 = e3[o2];
      if (!("value" == o2 && "defaultValue" in e3 && null == f2 || H$2 && "children" == o2 && "noscript" == r3 || "class" == o2 || "className" == o2)) {
        if ("style" == o2 && "object" == typeof f2) {
          var c2 = void 0;
          for (var a2 in f2) "number" != typeof f2[a2] || x$4.test(a2) || (c2 || (c2 = f2 = w$8({}, f2)), f2[a2] += "px");
        } else if ("defaultValue" == o2 && "value" in e3 && null == e3.value) o2 = "value";
        else if ("download" == o2 && true === f2) f2 = "";
        else if ("translate" == o2 && "no" === f2) f2 = false;
        else if ("o" == o2[0] && "n" == o2[1]) {
          var l2 = o2.toLowerCase();
          "ondoubleclick" == l2 ? o2 = "ondblclick" : "onchange" != l2 || "input" != r3 && "textarea" != r3 || Y$2(e3.type) ? "onfocus" == l2 ? o2 = "onfocusin" : "onblur" == l2 && (o2 = "onfocusout") : l2 = o2 = "oninput", "oninput" == l2 && u2[o2 = l2] && (o2 = "oninputCapture");
        } else i2 && $$2.test(o2) ? o2 = o2.replace(z$2, "-$&").toLowerCase() : null === f2 && (f2 = void 0);
        u2[o2] = f2;
      }
    }
    "select" == r3 && (u2.multiple && Array.isArray(u2.value) && (u2.value = A$7(e3.children).forEach(function(n2) {
      n2.props.selected = -1 != u2.value.indexOf(n2.props.value);
    })), null != u2.defaultValue && (u2.value = A$7(e3.children).forEach(function(n2) {
      n2.props.selected = u2.multiple ? -1 != u2.defaultValue.indexOf(n2.props.value) : u2.defaultValue == n2.props.value;
    }))), e3.class && !e3.className ? (u2.class = e3.class, Object.defineProperty(u2, "className", K$2)) : e3.className && (u2.class = u2.className = e3.className), t3.props = u2;
  })(t2);
  else if ("function" == typeof t2.type && ("ref" in t2.props && "prototype" in t2.type && t2.type.prototype.render && (t2.ref = t2.props.ref, delete t2.props.ref), t2.type.defaultProps)) {
    var e2 = w$8({}, t2.props);
    for (var r2 in t2.type.defaultProps) void 0 === e2[r2] && (e2[r2] = t2.type.defaultProps[r2]);
    t2.props = e2;
  }
  t2.ref && !("ref" in t2.props) && Object.defineProperty(t2.props, "ref", { value: t2.ref, configurable: true, writable: true }), t2.$$typeof = P$4, Q$1 && Q$1(t2);
};
var nn = /* @__PURE__ */ X$1(function(n2) {
  if (n2.then) {
    if ("fulfilled" == n2.status) return n2.value;
    if ("rejected" == n2.status) throw n2.reason;
    throw n2.status || (n2.status = "pending", n2.then(function(t3) {
      n2.status = "fulfilled", n2.value = t3;
    }, function(t3) {
      n2.status = "rejected", n2.reason = t3;
    })), n2;
  }
  var t2 = n2.__c, e2 = V$1.__n[t2];
  return e2 ? (V$1[t2] || (V$1[t2] = true, e2.sub(V$1)), e2.props.value) : n2.__;
}), tn = { ReactCurrentDispatcher: { current: { readContext: nn, useCallback: j$2, useContext: w$9, useDebugValue: x$5, useDeferredValue: D$4, useEffect: A$6, useId: P$5, useImperativeHandle: q$2, useInsertionEffect: L$4, useLayoutEffect: F$3, useMemo: b$9, useReducer: _$1, useRef: T$6, useState: d$b, useSyncExternalStore: Z$1, useTransition: F$2 } } };
function en(n2, t2, e2) {
  if (n2) {
    var r2 = n2.__c && n2.__c.__H;
    r2 && (r2.__.forEach(function(n3) {
      null != n3.__P && ("function" == typeof n3.__c && n3.__c(), n3.__c = n3.__H = void 0);
    }), r2.__h = n2.__c.__h = []), "string" == typeof n2.type && (n2.__u |= 8), null != (n2 = w$8({ constructor: void 0 }, n2)).__c && (n2.__c.__P == e2 && (n2.__c.__P = t2), n2.__c.__g |= 4, n2.__c = n2.ref = null), n2.__k = n2.__k && n2.__k.map(function(n3) {
      return en(n3, t2, e2);
    });
  }
  return n2;
}
function rn(n2, t2, e2) {
  return n2 && e2 && ("string" == typeof n2.type && (n2.__u |= 1), n2.__v = null, n2.__k = n2.__k && n2.__k.map(function(n3) {
    return rn(n3, t2, e2);
  }), n2.__c && n2.__c.__P == t2 && (n2.__e && e2.appendChild(n2.__e), n2.__c.__g |= 4, n2.__c.__P = e2)), n2;
}
function un() {
  function n2() {
    this.__u = 0, this.i = null, this.__b = null;
  }
  return (function() {
    var n3 = n$b.__e;
    n$b.__e = function(t3, e2, r2, u2) {
      if (t3.then) {
        for (var i2, o2 = e2; o2 = o2.__; ) if ((i2 = o2.__c) && i2.__c) return r2 && !r2.__c && (e2.__c.__H = void 0), i2.__c(t3, e2);
      }
      n3(t3, e2, r2, u2);
    };
    var t2 = n$b.unmount;
    n$b.unmount = function(n4) {
      var e2 = n4.__c;
      e2 && e2.__R && e2.__R(), t2 && t2(n4);
    };
  })(), (n2.prototype = new $$3()).__c = function(n3, t2) {
    var e2 = this, r2 = t2.__c;
    null == this.i && (this.i = []), this.i.push(r2);
    var u2 = false, i2 = function() {
      !u2 && e2.__P && (u2 = true, r2.__R = null, f2());
    };
    r2.__R = i2;
    var o2 = r2.__P;
    r2.__P = null;
    var f2 = function() {
      if (!--e2.__u) {
        if (e2.state.__a) {
          var n4 = e2.state.__a;
          e2.__v.__k[0] = rn(n4, n4.__c.__P, n4.__c.__O);
        }
        var t3;
        for (e2.setState({ __a: e2.__b = null }); t3 = e2.i.pop(); ) t3.__P = o2, t3.forceUpdate();
      }
    };
    this.__u++ || 32 & t2.__u || this.setState({ __a: this.__b = this.__v.__k[0] }), n3.then(i2, i2);
  }, n2.prototype.componentWillUnmount = function() {
    this.i = [], this.state.__a && (this.__v.__k[0] = this.state.__a);
  }, n2.prototype.render = function(n3, t2) {
    if (this.__b) {
      if (this.__v.__k) {
        var r2 = document.createElement("div"), u2 = this.__v.__k[0].__c;
        this.__v.__k[0] = en(this.__b, r2, u2.__O = u2.__P);
      }
      this.__b = null;
    }
    return [g$9(M$3, null, t2.__a ? null : n3.children), t2.__a && g$9(M$3, null, n3.fallback)];
  }, n2;
}
var on = /* @__PURE__ */ un();
function fn(n2) {
  var t2, r2, u2, i2 = null;
  function o2(o3) {
    if (t2 || (t2 = n2()).then(function(n3) {
      n3 && (i2 = n3.default || n3), u2 = true;
    }, function(n3) {
      r2 = n3, u2 = true;
    }), r2) throw r2;
    if (!u2) throw t2;
    return i2 ? g$9(i2, o3) : null;
  }
  return o2.displayName = "Lazy", o2;
}
function an(n2) {
  return g$9.bind(null, n2);
}
function ln(n2) {
  return !!n2 && n2.$$typeof === P$4;
}
function sn(n2) {
  return ln(n2) && n2.type == M$3;
}
function vn(n2) {
  return !!n2 && "string" == typeof n2.displayName && 0 == n2.displayName.indexOf("Memo(");
}
function hn(n2) {
  return ln(n2) ? k$9.apply(null, arguments) : n2;
}
function dn(n2) {
  return !!n2.__k && (G$4(null, n2), true);
}
function pn(n2) {
  return n2 && (n2.__v && n2.__v.__e || 1 == n2.nodeType && n2) || null;
}
var mn = function(n2, t2) {
  var e2, r2 = n$b.debounceRendering;
  n$b.debounceRendering = function(n3) {
    e2 = n3;
  };
  try {
    var i2 = n2(t2);
    return e2 && e2(), i2;
  } finally {
    n$b.debounceRendering = r2;
  }
};
function yn(n2, t2) {
  return n2(t2);
}
var _n = { useState: d$b, useId: P$5, useReducer: _$1, useEffect: A$6, useLayoutEffect: F$3, useInsertionEffect: L$4, useTransition: F$2, useDeferredValue: D$4, useSyncExternalStore: Z$1, useEffectEvent: N$6, startTransition: M$2, useRef: T$6, useImperativeHandle: q$2, useMemo: b$9, useCallback: j$2, useContext: w$9, use: nn, useDebugValue: x$5, version: "19.0.0", Children: C$1, render: q$1, hydrate: G$2, unmountComponentAtNode: dn, createPortal: U$1, createElement: g$9, createContext: K$3, createFactory: an, cloneElement: hn, createRef: m$d, Fragment: M$3, isValidElement: ln, isElement: ln, isFragment: sn, isMemo: vn, findDOMNode: pn, Component: $$3, PureComponent: I$3, memo: A$5, forwardRef: k$7, flushSync: mn, unstable_batchedUpdates: yn, StrictMode: M$3, Suspense: on, lazy: fn, __SECRET_INTERNALS_DO_NOT_USE_OR_YOU_WILL_BE_FIRED: tn };
function getDefaultExportFromCjs(x2) {
  return x2 && x2.__esModule && Object.prototype.hasOwnProperty.call(x2, "default") ? x2["default"] : x2;
}
var classnames = { exports: {} };
var hasRequiredClassnames;
function requireClassnames() {
  if (hasRequiredClassnames) return classnames.exports;
  hasRequiredClassnames = 1;
  (function(module) {
    (function() {
      var hasOwn = {}.hasOwnProperty;
      function classNames() {
        var classes = "";
        for (var i2 = 0; i2 < arguments.length; i2++) {
          var arg = arguments[i2];
          if (arg) {
            classes = appendClass(classes, parseValue(arg));
          }
        }
        return classes;
      }
      function parseValue(arg) {
        if (typeof arg === "string" || typeof arg === "number") {
          return arg;
        }
        if (typeof arg !== "object") {
          return "";
        }
        if (Array.isArray(arg)) {
          return classNames.apply(null, arg);
        }
        if (arg.toString !== Object.prototype.toString && !arg.toString.toString().includes("[native code]")) {
          return arg.toString();
        }
        var classes = "";
        for (var key in arg) {
          if (hasOwn.call(arg, key) && arg[key]) {
            classes = appendClass(classes, key);
          }
        }
        return classes;
      }
      function appendClass(value, newClass) {
        if (!newClass) {
          return value;
        }
        if (value) {
          return value + " " + newClass;
        }
        return value + newClass;
      }
      if (module.exports) {
        classNames.default = classNames;
        module.exports = classNames;
      } else {
        window.classNames = classNames;
      }
    })();
  })(classnames);
  return classnames.exports;
}
var classnamesExports = requireClassnames();
const I$2 = /* @__PURE__ */ getDefaultExportFromCjs(classnamesExports);
var s$b = 3.5;
function c$a(t2) {
  const n2 = typeof t2 == "string" ? t2.trim() : t2, r2 = typeof n2 == "string" ? Number(n2 || NaN) : n2;
  return typeof r2 == "number" && Number.isFinite(r2) && r2 >= 0 ? r2 : s$b;
}
function g$7(t2) {
  const n2 = c$a(t2) / s$b;
  return (r2) => Math.round(r2 * n2 * 100) / 100;
}
function e$b(t2, n2) {
  return t2 == null ? n2 : typeof t2 == "number" ? Number.isFinite(t2) && t2 >= 0 ? t2 : n2 : t2.trim() === "" ? n2 : t2;
}
function N$5(t2) {
  const {
    color: n2 = "#2A2A2A",
    strokeWidth: r2 = 3.5,
    fill: f2 = "none",
    title: p2,
    size: u2,
    width: m2,
    height: h2,
    ...d2
  } = t2, o2 = { ...d2 }, i2 = e$b(u2, 24);
  return o2.width = e$b(m2, i2), o2.height = e$b(h2, i2), o2.fill = f2, o2.stroke = n2, o2.strokeWidth = c$a(r2), o2;
}
const e$a = "animal-background-tX6OV", a$b = "animal-bg-sweet-corner-dilg5", g$6 = "animal-bg-coffee-break-D3-Ac", o$9 = "animal-bg-grid-pQnHh", n$a = "animal-bg-default-5auWm", t$9 = "animal-bg-dots-dark-green-jt1MF", b$8 = "animal-bg-dots-pink-YD1yu", s$a = "animal-bg-dots-purple-SpcFE", l$a = "animal-bg-dots-blue-OFDDu", r$8 = "animal-bg-dots-yellow-IDtej", i$b = "animal-bg-dots-orange-GuHLH", d$a = "animal-bg-dots-teal-YybV2", m$b = "animal-bg-dots-green-LXTsl", D$3 = "animal-bg-dots-red-Vq6Za", c$9 = "animal-bg-dots-lime-green-gTs-T", k$6 = "animal-bg-dots-yellow-green-K00B2", p$b = "animal-bg-dots-brown-0eRe7", u$5 = "animal-bg-dots-warm-peach-pink-OcXqR", w$7 = "animal-bg-dots-gray-Do1kL", f$5 = "animal-bg-sprinkles-IgYnr", y$6 = {
  background: e$a,
  "bg-sweet-corner": "animal-bg-sweet-corner-dilg5",
  bgSweetCorner: a$b,
  "bg-coffee-break": "animal-bg-coffee-break-D3-Ac",
  bgCoffeeBreak: g$6,
  "bg-grid": "animal-bg-grid-pQnHh",
  bgGrid: o$9,
  "bg-default": "animal-bg-default-5auWm",
  bgDefault: n$a,
  "bg-dots-dark-green": "animal-bg-dots-dark-green-jt1MF",
  bgDotsDarkGreen: t$9,
  "bg-dots-pink": "animal-bg-dots-pink-YD1yu",
  bgDotsPink: b$8,
  "bg-dots-purple": "animal-bg-dots-purple-SpcFE",
  bgDotsPurple: s$a,
  "bg-dots-blue": "animal-bg-dots-blue-OFDDu",
  bgDotsBlue: l$a,
  "bg-dots-yellow": "animal-bg-dots-yellow-IDtej",
  bgDotsYellow: r$8,
  "bg-dots-orange": "animal-bg-dots-orange-GuHLH",
  bgDotsOrange: i$b,
  "bg-dots-teal": "animal-bg-dots-teal-YybV2",
  bgDotsTeal: d$a,
  "bg-dots-green": "animal-bg-dots-green-LXTsl",
  bgDotsGreen: m$b,
  "bg-dots-red": "animal-bg-dots-red-Vq6Za",
  bgDotsRed: D$3,
  "bg-dots-lime-green": "animal-bg-dots-lime-green-gTs-T",
  bgDotsLimeGreen: c$9,
  "bg-dots-yellow-green": "animal-bg-dots-yellow-green-K00B2",
  bgDotsYellowGreen: k$6,
  "bg-dots-brown": "animal-bg-dots-brown-0eRe7",
  bgDotsBrown: p$b,
  "bg-dots-warm-peach-pink": "animal-bg-dots-warm-peach-pink-OcXqR",
  bgDotsWarmPeachPink: u$5,
  "bg-dots-gray": "animal-bg-dots-gray-Do1kL",
  bgDotsGray: w$7,
  "bg-sprinkles": "animal-bg-sprinkles-IgYnr",
  bgSprinkles: f$5
};
const I$1 = "";
const P$3 = "";
const g$5 = {
  "sweet-corner": I$1,
  "coffee-break": P$3
}, i$a = ({ type: o2 = "default", className: t2, children: a2, style: n2, ...s2 }) => {
  const c2 = [y$6.background, y$6[`bg-${o2}`], t2].filter(Boolean).join(" "), r2 = g$5[o2];
  return /* @__PURE__ */ u$7(
    "div",
    {
      className: c2,
      style: { ...r2 ? { backgroundImage: `url(${r2})` } : null, ...n2 },
      ...s2,
      children: a2
    }
  );
};
i$a.displayName = "Background";
const n$9 = "animal-btn-QoKe1", t$8 = "animal-btn-small-6Srsd", a$a = "animal-btn-middle-zEXqv", b$7 = "animal-btn-large-k9IvA", l$9 = "animal-btn-default-L7yE6", i$9 = "animal-btn-primary-9tMG9", o$8 = "animal-btn-dashed-wzZ-i", m$a = "animal-btn-text-Tope4", s$9 = "animal-btn-link-pURnf", d$9 = "animal-btn-danger-zQ4kF", e$9 = "animal-btn-ghost-Ykty4", c$8 = "animal-btn-block-MC4pp", g$4 = "animal-btn-loading-PfXLM", r$7 = "animal-btn-loading-icon--9ayl", p$a = "animal-animal-btn-spin-Wj1X-", k$5 = "animal-btn-icon-P5CS9", y$5 = {
  btn: n$9,
  "btn-small": "animal-btn-small-6Srsd",
  btnSmall: t$8,
  "btn-middle": "animal-btn-middle-zEXqv",
  btnMiddle: a$a,
  "btn-large": "animal-btn-large-k9IvA",
  btnLarge: b$7,
  "btn-default": "animal-btn-default-L7yE6",
  btnDefault: l$9,
  "btn-primary": "animal-btn-primary-9tMG9",
  btnPrimary: i$9,
  "btn-dashed": "animal-btn-dashed-wzZ-i",
  btnDashed: o$8,
  "btn-text": "animal-btn-text-Tope4",
  btnText: m$a,
  "btn-link": "animal-btn-link-pURnf",
  btnLink: s$9,
  "btn-danger": "animal-btn-danger-zQ4kF",
  btnDanger: d$9,
  "btn-ghost": "animal-btn-ghost-Ykty4",
  btnGhost: e$9,
  "btn-block": "animal-btn-block-MC4pp",
  btnBlock: c$8,
  "btn-loading": "animal-btn-loading-PfXLM",
  btnLoading: g$4,
  "btn-loading-icon": "animal-btn-loading-icon--9ayl",
  btnLoadingIcon: r$7,
  "animal-btn-spin": "animal-animal-btn-spin-Wj1X-",
  animalBtnSpin: p$a,
  "btn-icon": "animal-btn-icon-P5CS9",
  btnIcon: k$5
};
var h$8 = k$7((r2, e2) => {
  const i2 = !!(r2.title || r2["aria-label"] || r2.role);
  return g$7(r2.strokeWidth), /* @__PURE__ */ u$7(
    "svg",
    {
      ref: e2,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: r2.title ? "img" : void 0,
      "aria-hidden": i2 ? void 0 : true,
      ...N$5(r2),
      children: [
        r2.title ? /* @__PURE__ */ u$7("title", { children: r2.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "24", r: "15", fill: "#F4A6A4" }),
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "24", r: "6", fill: "#FFFFFF" }),
        /* @__PURE__ */ u$7("rect", { x: "17", y: "13", width: "4.5", height: "1.8", rx: "0.9", transform: "rotate(25 19 14)", fill: "#E9C46A" }),
        /* @__PURE__ */ u$7("rect", { x: "27", y: "12", width: "4.5", height: "1.8", rx: "0.9", transform: "rotate(-20 29 13)", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("rect", { x: "32", y: "19", width: "4.5", height: "1.8", rx: "0.9", transform: "rotate(45 34 20)", fill: "#264653" }),
        /* @__PURE__ */ u$7("rect", { x: "13", y: "22", width: "4.5", height: "1.8", rx: "0.9", transform: "rotate(-35 15 23)", fill: "#E9C46A" }),
        /* @__PURE__ */ u$7("rect", { x: "30", y: "30", width: "4.5", height: "1.8", rx: "0.9", transform: "rotate(15 32 31)", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("rect", { x: "17", y: "31", width: "4.5", height: "1.8", rx: "0.9", transform: "rotate(60 19 32)", fill: "#264653" })
      ]
    }
  );
});
h$8.displayName = "DonutIcon";
const h$7 = ({
  type: e2 = "default",
  size: l2 = "middle",
  danger: r2 = false,
  ghost: c2 = false,
  block: i2 = false,
  loading: s2 = false,
  disabled: b2 = false,
  icon: o2,
  htmlType: m2 = "button",
  children: a2,
  className: d2,
  ...f2
}) => {
  const p2 = [
    y$5.btn,
    y$5[`btn-${e2}`],
    y$5[`btn-${l2}`],
    r2 && y$5["btn-danger"],
    c2 && y$5["btn-ghost"],
    i2 && y$5["btn-block"],
    s2 && y$5["btn-loading"],
    d2
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ u$7("button", { type: m2, className: p2, disabled: b2, ...f2, children: [
    s2 ? /* @__PURE__ */ u$7("span", { className: y$5["btn-icon"], "aria-hidden": true, children: /* @__PURE__ */ u$7(h$8, { size: 28, color: "currentColor", className: y$5["btn-loading-icon"] }) }) : o2 && /* @__PURE__ */ u$7("span", { className: y$5["btn-icon"], children: o2 }),
    a2 && /* @__PURE__ */ u$7("span", { children: a2 })
  ] });
};
h$7.displayName = "Button";
const a$9 = "animal-card-DJ515", p$9 = "animal-card-dashed-fqnm1", e$8 = "animal-card-hoverable-RF-YV", r$6 = "animal-card-app-pink-3Eo8d", n$8 = "animal-card-purple-Gq7sR", t$7 = "animal-card-app-blue-GHH1a", l$8 = "animal-card-app-yellow-DWB-L", c$7 = "animal-card-app-orange-V5yD7", d$8 = "animal-card-app-teal-R5kFG", i$8 = "animal-card-app-green-xlNUs", m$9 = "animal-card-app-red-DzE0l", o$7 = "animal-card-lime-green-KiJbe", s$8 = "animal-card-yellow-green-4c-lF", w$6 = "animal-card-brown-hLCrx", g$3 = "animal-card-warm-peach-pink-RlSVo", u$4 = "animal-pattern-default-w-ord", A$4 = "animal-pattern-app-pink--UNSj", k$4 = "animal-pattern-purple-uTyc6", b$6 = "animal-pattern-app-blue-KIXQM", h$6 = "animal-pattern-app-yellow-K9MwO", G$1 = "animal-pattern-app-orange-QdKbc", P$2 = "animal-pattern-app-teal-bRRLd", y$4 = "animal-pattern-app-green-FKDYa", R$3 = "animal-pattern-app-red--c4q5", D$2 = "animal-pattern-lime-green-z13TC", Y$1 = "animal-pattern-yellow-green-Cgkp8", f$4 = "animal-pattern-brown-2fhlx", B$3 = "animal-pattern-warm-peach-pink-EXPaC", K$1 = {
  card: a$9,
  "card-dashed": "animal-card-dashed-fqnm1",
  cardDashed: p$9,
  "card-hoverable": "animal-card-hoverable-RF-YV",
  cardHoverable: e$8,
  "card-app-pink": "animal-card-app-pink-3Eo8d",
  cardAppPink: r$6,
  "card-purple": "animal-card-purple-Gq7sR",
  cardPurple: n$8,
  "card-app-blue": "animal-card-app-blue-GHH1a",
  cardAppBlue: t$7,
  "card-app-yellow": "animal-card-app-yellow-DWB-L",
  cardAppYellow: l$8,
  "card-app-orange": "animal-card-app-orange-V5yD7",
  cardAppOrange: c$7,
  "card-app-teal": "animal-card-app-teal-R5kFG",
  cardAppTeal: d$8,
  "card-app-green": "animal-card-app-green-xlNUs",
  cardAppGreen: i$8,
  "card-app-red": "animal-card-app-red-DzE0l",
  cardAppRed: m$9,
  "card-lime-green": "animal-card-lime-green-KiJbe",
  cardLimeGreen: o$7,
  "card-yellow-green": "animal-card-yellow-green-4c-lF",
  cardYellowGreen: s$8,
  "card-brown": "animal-card-brown-hLCrx",
  cardBrown: w$6,
  "card-warm-peach-pink": "animal-card-warm-peach-pink-RlSVo",
  cardWarmPeachPink: g$3,
  "pattern-default": "animal-pattern-default-w-ord",
  patternDefault: u$4,
  "pattern-app-pink": "animal-pattern-app-pink--UNSj",
  patternAppPink: A$4,
  "pattern-purple": "animal-pattern-purple-uTyc6",
  patternPurple: k$4,
  "pattern-app-blue": "animal-pattern-app-blue-KIXQM",
  patternAppBlue: b$6,
  "pattern-app-yellow": "animal-pattern-app-yellow-K9MwO",
  patternAppYellow: h$6,
  "pattern-app-orange": "animal-pattern-app-orange-QdKbc",
  patternAppOrange: G$1,
  "pattern-app-teal": "animal-pattern-app-teal-bRRLd",
  patternAppTeal: P$2,
  "pattern-app-green": "animal-pattern-app-green-FKDYa",
  patternAppGreen: y$4,
  "pattern-app-red": "animal-pattern-app-red--c4q5",
  patternAppRed: R$3,
  "pattern-lime-green": "animal-pattern-lime-green-z13TC",
  patternLimeGreen: D$2,
  "pattern-yellow-green": "animal-pattern-yellow-green-Cgkp8",
  patternYellowGreen: Y$1,
  "pattern-brown": "animal-pattern-brown-2fhlx",
  patternBrown: f$4,
  "pattern-warm-peach-pink": "animal-pattern-warm-peach-pink-EXPaC",
  patternWarmPeachPink: B$3
};
const i$7 = ({
  type: r2 = "default",
  color: e2 = "default",
  pattern: d2 = "none",
  hoverable: s2 = false,
  children: o2,
  className: t2,
  style: l2,
  ...n2
}) => {
  const c2 = [
    K$1.card,
    r2 === "dashed" && K$1["card-dashed"],
    e2 !== "default" && K$1[`card-${e2}`],
    d2 !== "none" && K$1[`pattern-${d2}`],
    s2 && K$1["card-hoverable"],
    t2
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ u$7("div", { className: c2, style: l2, ...n2, children: o2 });
};
i$7.displayName = "Card";
const a$8 = "animal-checkboxGroup-q3P6l", l$7 = "animal-horizontal-fBBSw", c$6 = "animal-vertical-klL45", s$7 = "animal-checkboxItem-DxKFM", e$7 = "animal-small-2wCHI", n$7 = "animal-label-L0ila", i$6 = "animal-middle-VUB-E", o$6 = "animal-large-QQxPe", m$8 = "animal-cbx-r-W7r", t$6 = "animal-splash-95w6m", b$5 = "animal-check-aNoPL", h$5 = "animal-animal-cbx-splash-dEVmu", d$7 = "animal-checked-S7gPe", r$5 = "animal-disabled-zDC-1", x$3 = "animal-groupDisabled-LvBFd", p$8 = {
  checkboxGroup: a$8,
  horizontal: l$7,
  vertical: c$6,
  checkboxItem: s$7,
  small: e$7,
  label: n$7,
  middle: i$6,
  large: o$6,
  cbx: m$8,
  splash: t$6,
  check: b$5,
  "animal-cbx-splash": "animal-animal-cbx-splash-dEVmu",
  animalCbxSplash: h$5,
  checked: d$7,
  disabled: r$5,
  groupDisabled: x$3
};
const w$5 = ({
  value: t2,
  defaultValue: u2 = [],
  options: b2,
  size: p2 = "middle",
  disabled: n2 = false,
  direction: x2 = "horizontal",
  onChange: o2,
  className: k2,
  style: f2
}) => {
  const [N2, g2] = d$b(u2), r2 = t2 !== void 0, a2 = r2 ? t2 : N2, v2 = `animal-cbx-${P$5().replace(/:/g, "")}`, C2 = j$2(
    (s2, d2) => {
      if (n2 || d2) return;
      const l2 = a2.includes(s2) ? a2.filter((i2) => i2 !== s2) : [...a2, s2];
      r2 || g2(l2), o2?.(l2);
    },
    [n2, a2, r2, o2]
  );
  return /* @__PURE__ */ u$7(
    "div",
    {
      role: "group",
      className: I$2(
        p$8.checkboxGroup,
        p$8[x2],
        { [p$8.groupDisabled]: n2 },
        k2
      ),
      style: f2,
      children: b2.map((s2, d2) => {
        const l2 = a2.includes(s2.value), i2 = n2 || s2.disabled, I2 = `${v2}-${d2}`;
        return /* @__PURE__ */ u$7(
          "label",
          {
            className: I$2(p$8.checkboxItem, p$8[p2], {
              [p$8.checked]: l2,
              [p$8.disabled]: i2
            }),
            children: [
              /* @__PURE__ */ u$7("span", { className: p$8.cbx, children: [
                /* @__PURE__ */ u$7(
                  "input",
                  {
                    id: I2,
                    type: "checkbox",
                    checked: l2,
                    disabled: i2,
                    onChange: () => C2(s2.value, s2.disabled)
                  }
                ),
                /* @__PURE__ */ u$7("span", { className: p$8.splash, "aria-hidden": "true" }),
                /* @__PURE__ */ u$7("svg", { className: p$8.check, fill: "none", viewBox: "0 0 15 14", height: 14, width: 15, children: /* @__PURE__ */ u$7("path", { d: "M2 8.36364L6.23077 12L13 2" }) })
              ] }),
              /* @__PURE__ */ u$7("span", { className: p$8.label, children: s2.label })
            ]
          },
          String(s2.value)
        );
      })
    }
  );
};
w$5.displayName = "Checkbox";
const e$6 = ({ type: r2 = "default", children: o2, className: a2, style: s2, forceAll: i2 = true }) => {
  const n2 = [
    "animal-cursor",
    i2 ? "animal-cursor--force" : "animal-cursor--scoped",
    r2 === "raindrop" && "animal-cursor--raindrop",
    a2
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ u$7("div", { className: n2, style: s2, children: o2 });
};
e$6.displayName = "Cursor";
const r$4 = "animal-wrapper-IRrhj", a$7 = "animal-wrapper-disabled-MWwHK", p$7 = "animal-input-12WUn", e$5 = "animal-wrapper-no-shadow-WP9Gk", n$6 = "animal-wrapper-small-mWvja", w$4 = "animal-wrapper-middle-zXqMR", l$6 = "animal-wrapper-large-RrYM4", i$5 = "animal-wrapper-error-W-VRo", o$5 = "animal-wrapper-warning-miO7A", m$7 = "animal-prefix-g8f1R", s$6 = "animal-suffix-o7ywP", d$6 = "animal-clear-HuR2N", t$5 = {
  wrapper: r$4,
  "wrapper-disabled": "animal-wrapper-disabled-MWwHK",
  wrapperDisabled: a$7,
  input: p$7,
  "wrapper-no-shadow": "animal-wrapper-no-shadow-WP9Gk",
  wrapperNoShadow: e$5,
  "wrapper-small": "animal-wrapper-small-mWvja",
  wrapperSmall: n$6,
  "wrapper-middle": "animal-wrapper-middle-zXqMR",
  wrapperMiddle: w$4,
  "wrapper-large": "animal-wrapper-large-RrYM4",
  wrapperLarge: l$6,
  "wrapper-error": "animal-wrapper-error-W-VRo",
  wrapperError: i$5,
  "wrapper-warning": "animal-wrapper-warning-miO7A",
  wrapperWarning: o$5,
  prefix: m$7,
  suffix: s$6,
  clear: d$6
};
const O$2 = ({
  size: w2 = "middle",
  prefix: s2,
  suffix: p2,
  allowClear: v2 = false,
  status: a2,
  shadow: h2 = false,
  disabled: l2 = false,
  className: b2,
  value: o2,
  defaultValue: I2,
  onChange: i2,
  onClear: c2,
  clearAriaLabel: N2 = "清除",
  ...y2
}) => {
  const [C2, u2] = d$b(I2 ?? ""), n2 = o2 !== void 0, d2 = n2 ? o2 : C2, m2 = T$6(null), V2 = j$2(
    (t2) => {
      n2 || u2(t2.target.value), i2?.(t2);
    },
    [n2, i2]
  ), j2 = j$2(() => {
    n2 || u2(""), c2?.();
    const t2 = m2.current;
    if (t2) {
      Object.getOwnPropertyDescriptor(
        window.HTMLInputElement.prototype,
        "value"
      )?.set?.call(t2, "");
      const x2 = new Event("input", { bubbles: true });
      t2.dispatchEvent(x2);
    }
  }, [n2, c2]), g2 = [
    t$5.wrapper,
    t$5[`wrapper-${w2}`],
    a2 && t$5[`wrapper-${a2}`],
    l2 && t$5["wrapper-disabled"],
    !h2 && t$5["wrapper-no-shadow"],
    b2
  ].filter(Boolean).join(" ");
  return /* @__PURE__ */ u$7("span", { className: g2, children: [
    s2 && /* @__PURE__ */ u$7("span", { className: t$5.prefix, children: s2 }),
    /* @__PURE__ */ u$7(
      "input",
      {
        ref: m2,
        className: t$5.input,
        disabled: l2,
        value: d2,
        onChange: V2,
        "aria-invalid": a2 === "error" ? "true" : void 0,
        ...y2
      }
    ),
    v2 && d2 && !l2 && /* @__PURE__ */ u$7("button", { type: "button", className: t$5.clear, onClick: j2, "aria-label": N2, children: "×" }),
    p2 && /* @__PURE__ */ u$7("span", { className: t$5.suffix, children: p2 })
  ] });
};
O$2.displayName = "Input";
const a$6 = "animal-mask-hAWeP", l$5 = "animal-modal-d0zyM", o$4 = "animal-modalGame-PfHbW", e$4 = "animal-modalClipped-7IuAw", m$6 = "animal-gameClipped-WhWVl", d$5 = "animal-header-udOSi", t$4 = "animal-title-s6pv3", i$4 = "animal-body--aiyx", n$5 = "animal-footer-9Ib-a", s$5 = {
  mask: a$6,
  modal: l$5,
  modalGame: o$4,
  modalClipped: e$4,
  gameClipped: m$6,
  header: d$5,
  title: t$4,
  body: i$4,
  footer: n$5
};
const p$6 = (r2) => r2 == null || typeof r2 == "boolean" ? 0 : typeof r2 == "string" || typeof r2 == "number" ? String(r2).length : Array.isArray(r2) ? r2.reduce((t2, u2) => t2 + p$6(u2), 0) : _n.isValidElement(r2) ? p$6(r2.props.children) : 0, a$5 = (r2, t2, u2 = "tw") => {
  if (t2.stopped || r2 == null || typeof r2 == "boolean") return null;
  if (typeof r2 == "string" || typeof r2 == "number") {
    const n2 = String(r2);
    if (t2.remaining >= n2.length)
      return t2.remaining -= n2.length, n2;
    const e2 = n2.slice(0, t2.remaining);
    return t2.remaining = 0, t2.stopped = true, e2;
  }
  if (Array.isArray(r2))
    return r2.map((n2, e2) => /* @__PURE__ */ u$7(_n.Fragment, { children: a$5(n2, t2, `${u2}-${e2}`) }, `${u2}-${e2}`));
  if (_n.isValidElement(r2)) {
    const n2 = r2.props, e2 = a$5(n2.children, t2, u2);
    return _n.cloneElement(r2, void 0, e2);
  }
  return null;
}, b$4 = ({ children: r2, speed: t2 = 90, trigger: u2, autoPlay: n2 = true, onDone: e2 }) => {
  const i2 = b$9(() => p$6(r2), [r2]), [f2, s2] = d$b(n2 ? 0 : i2), l2 = T$6(null);
  return A$6(() => {
    if (l2.current && window.clearInterval(l2.current), !n2) {
      s2(i2);
      return;
    }
    if (s2(0), i2 !== 0)
      return l2.current = window.setInterval(() => {
        s2((o2) => o2 >= i2 ? (l2.current && window.clearInterval(l2.current), o2) : o2 + 1);
      }, t2), () => {
        l2.current && window.clearInterval(l2.current);
      };
  }, [i2, t2, u2, n2]), A$6(() => {
    i2 > 0 && f2 >= i2 && e2?.();
  }, [f2, i2]), /* @__PURE__ */ u$7(M$3, { children: a$5(r2, { remaining: f2, stopped: false }) });
};
b$4.displayName = "Typewriter";
const z$1 = [
  "a[href]",
  "area[href]",
  "button:not([disabled])",
  'input:not([disabled]):not([type="hidden"])',
  "select:not([disabled])",
  "textarea:not([disabled])",
  '[tabindex]:not([tabindex="-1"])',
  "audio[controls]",
  "video[controls]",
  '[contenteditable]:not([contenteditable="false"])'
].join(","), N$4 = (t2) => Array.from(t2.querySelectorAll(z$1)).filter(
  (n2) => !n2.hasAttribute("disabled") && n2.getAttribute("aria-hidden") !== "true"
), H$1 = () => /* @__PURE__ */ u$7("svg", { style: { position: "absolute", width: 0, height: 0 }, "aria-hidden": true, children: /* @__PURE__ */ u$7("clipPath", { id: "animal-modal-clip", clipPathUnits: "objectBoundingBox", children: /* @__PURE__ */ u$7("path", { d: "M0.501,0.005 L0.501,0.005 L0.523,0.005 L0.549,0.006 C0.704,0.01,0.796,0.017,0.825,0.027 L0.827,0.028 C0.872,0.045,0.939,0.044,0.978,0.17 C1,0.254,1,0.365,0.99,0.505 L0.988,0.513 C0.979,0.558,0.971,0.598,0.965,0.633 C0.956,0.689,0.979,0.77,0.964,0.865 C0.953,0.928,0.921,0.966,0.869,0.979 C0.821,0.986,0.773,0.992,0.726,0.995 L0.712,0.996 L0.694,0.997 C0.648,1,0.586,1,0.507,1 L0.501,1 L0.464,1 C0.385,1,0.325,0.998,0.283,0.995 C0.234,0.992,0.184,0.987,0.133,0.979 C0.081,0.966,0.05,0.928,0.039,0.865 C0.023,0.77,0.047,0.689,0.037,0.633 C0.031,0.595,0.023,0.552,0.013,0.505 C-0.006,0.365,-0.002,0.254,0.024,0.17 C0.064,0.045,0.13,0.045,0.174,0.028 L0.175,0.028 C0.204,0.017,0.303,0.009,0.474,0.005 L0.501,0.005" }) }) }), J$1 = ({
  open: t2,
  variant: n2 = "game",
  title: d2,
  width: j2 = 520,
  maskClosable: h2 = true,
  footer: m2,
  onClose: a2,
  onOk: B2,
  children: b2,
  className: P2,
  typeSpeed: A2 = 80,
  typewriter: F2 = true,
  maskStyle: T2
}) => {
  const [D2, I2] = d$b(0);
  A$6(() => {
    t2 && I2((r2) => r2 + 1);
  }, [t2]);
  const f2 = T$6(null), p2 = T$6(null);
  A$6(() => {
    if (!t2) return;
    p2.current = document.activeElement ?? null;
    const r2 = window.setTimeout(() => {
      const i2 = f2.current;
      if (!i2) return;
      (N$4(i2)[0] ?? i2).focus();
    }, 0);
    return () => {
      window.clearTimeout(r2), p2.current?.focus?.();
    };
  }, [t2]), A$6(() => {
    if (!t2) return;
    const r2 = (i2) => {
      if (i2.key === "Escape") {
        a2?.();
        return;
      }
      if (i2.key !== "Tab") return;
      const l2 = f2.current;
      if (!l2) return;
      const s2 = N$4(l2);
      if (s2.length === 0) {
        i2.preventDefault(), l2.focus();
        return;
      }
      const L2 = s2[0], k2 = s2[s2.length - 1], c2 = document.activeElement;
      i2.shiftKey ? (c2 === L2 || !l2.contains(c2)) && (i2.preventDefault(), k2.focus()) : (c2 === k2 || !l2.contains(c2)) && (i2.preventDefault(), L2.focus());
    };
    return document.addEventListener("keydown", r2), () => document.removeEventListener("keydown", r2);
  }, [t2, a2]), A$6(() => (t2 && (document.body.style.overflow = "hidden"), () => {
    document.body.style.overflow = "";
  }), [t2]);
  const M2 = j$2(() => {
    h2 && a2?.();
  }, [h2, a2]), R2 = j$2((r2) => {
    r2.stopPropagation();
  }, []), C2 = `animal-modal-${P$5().replace(/:/g, "")}`, g2 = `${C2}-title`, v2 = `${C2}-body`;
  if (!t2) return null;
  const S2 = /* @__PURE__ */ u$7(M$3, { children: [
    /* @__PURE__ */ u$7(h$7, { type: "primary", onClick: a2, children: "取消" }),
    /* @__PURE__ */ u$7(h$7, { type: "primary", onClick: B2, children: "确定" })
  ] }), K2 = /* @__PURE__ */ u$7(e$6, { children: /* @__PURE__ */ u$7("div", { className: s$5.mask, style: T2, onClick: M2, children: /* @__PURE__ */ u$7(
    "div",
    {
      ref: f2,
      className: [s$5.modal, n2 === "game" ? s$5.modalGame : "", P2].filter(Boolean).join(" "),
      style: { width: j2 },
      onClick: R2,
      role: "dialog",
      "aria-modal": "true",
      "aria-labelledby": d2 ? g2 : void 0,
      "aria-describedby": v2,
      tabIndex: -1,
      children: [
        n2 === "game" && /* @__PURE__ */ u$7(H$1, {}),
        /* @__PURE__ */ u$7(
          "div",
          {
            className: [s$5.modalClipped, n2 === "game" ? s$5.gameClipped : ""].filter(Boolean).join(" "),
            children: [
              d2 && /* @__PURE__ */ u$7("div", { className: s$5.header, children: d2 && /* @__PURE__ */ u$7("div", { className: s$5.title, id: g2, children: d2 }) }),
              /* @__PURE__ */ u$7("div", { className: s$5.body, id: v2, children: F2 ? /* @__PURE__ */ u$7(b$4, { speed: A2, trigger: D2, children: b2 }) : b2 }),
              m2 !== null && /* @__PURE__ */ u$7("div", { className: s$5.footer, children: m2 === void 0 ? S2 : m2 })
            ]
          }
        )
      ]
    }
  ) }) });
  return U$1(K2, document.body);
};
J$1.displayName = "Modal";
function createRoot(container) {
  return {
    // eslint-disable-next-line
    render: function(children) {
      q$1(children, container);
    },
    // eslint-disable-next-line
    unmount: function() {
      dn(container);
    }
  };
}
const o$3 = "animal-notificationRoot-RORJk", t$3 = "animal-position-top-Hkkt-", i$3 = "animal-position-topLeft-T7X0s", n$4 = "animal-position-topRight-C6bwu", a$4 = "animal-position-bottom-GDfu0", m$5 = "animal-position-bottomLeft-38ui4", l$4 = "animal-position-bottomRight-qzpny", p$5 = "animal-notification-IdTYg", s$4 = "animal-clickable-JQ1wh", e$3 = "animal-type-success-YK9DN", c$5 = "animal-iconWrap-H2lSM", f$3 = "animal-type-info-vUAM1", r$3 = "animal-type-warning-jCRuT", b$3 = "animal-type-error-BMpa7", u$3 = "animal-body-yQbOe", y$3 = "animal-title-4-Xls", g$2 = "animal-description-migZA", R$2 = "animal-btnSlot-YauXn", T$4 = "animal-close-pi6S6", d$4 = "animal-placement-top--vluo", B$2 = "animal-animal-notification-slide-from-top-D6Hp6", h$4 = "animal-leaving-W-u5i", k$3 = "animal-animal-notification-slide-out-top-nw25h", S$3 = "animal-placement-bottom-uT9X5", L$3 = "animal-animal-notification-rise-from-bottom-BUMCQ", N$3 = "animal-animal-notification-sink-out-bottom-qzQK9", w$3 = {
  notificationRoot: o$3,
  "position-top": "animal-position-top-Hkkt-",
  positionTop: t$3,
  "position-topLeft": "animal-position-topLeft-T7X0s",
  positionTopLeft: i$3,
  "position-topRight": "animal-position-topRight-C6bwu",
  positionTopRight: n$4,
  "position-bottom": "animal-position-bottom-GDfu0",
  positionBottom: a$4,
  "position-bottomLeft": "animal-position-bottomLeft-38ui4",
  positionBottomLeft: m$5,
  "position-bottomRight": "animal-position-bottomRight-qzpny",
  positionBottomRight: l$4,
  notification: p$5,
  clickable: s$4,
  "type-success": "animal-type-success-YK9DN",
  typeSuccess: e$3,
  iconWrap: c$5,
  "type-info": "animal-type-info-vUAM1",
  typeInfo: f$3,
  "type-warning": "animal-type-warning-jCRuT",
  typeWarning: r$3,
  "type-error": "animal-type-error-BMpa7",
  typeError: b$3,
  body: u$3,
  title: y$3,
  description: g$2,
  btnSlot: R$2,
  close: T$4,
  "placement-top": "animal-placement-top--vluo",
  placementTop: d$4,
  "animal-notification-slide-from-top": "animal-animal-notification-slide-from-top-D6Hp6",
  animalNotificationSlideFromTop: B$2,
  leaving: h$4,
  "animal-notification-slide-out-top": "animal-animal-notification-slide-out-top-nw25h",
  animalNotificationSlideOutTop: k$3,
  "placement-bottom": "animal-placement-bottom-uT9X5",
  placementBottom: S$3,
  "animal-notification-rise-from-bottom": "animal-animal-notification-rise-from-bottom-BUMCQ",
  animalNotificationRiseFromBottom: L$3,
  "animal-notification-sink-out-bottom": "animal-animal-notification-sink-out-bottom-qzQK9",
  animalNotificationSinkOutBottom: N$3
};
const y$2 = 250, N$2 = {
  success: /* @__PURE__ */ u$7("svg", { viewBox: "0 0 24 24", width: "1em", height: "1em", "aria-hidden": true, children: /* @__PURE__ */ u$7(
    "path",
    {
      d: "M5 12.5l4.5 4.5L19 7.5",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "3",
      strokeLinecap: "round",
      strokeLinejoin: "round"
    }
  ) }),
  info: /* @__PURE__ */ u$7("svg", { viewBox: "0 0 24 24", width: "1em", height: "1em", "aria-hidden": true, children: [
    /* @__PURE__ */ u$7("circle", { cx: "12", cy: "7", r: "1.6", fill: "currentColor" }),
    /* @__PURE__ */ u$7("path", { d: "M12 11v7", fill: "none", stroke: "currentColor", strokeWidth: "3", strokeLinecap: "round" })
  ] }),
  warning: /* @__PURE__ */ u$7("svg", { viewBox: "0 0 24 24", width: "1em", height: "1em", "aria-hidden": true, children: [
    /* @__PURE__ */ u$7("path", { d: "M12 4l9.5 16.5h-19z", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinejoin: "round" }),
    /* @__PURE__ */ u$7("path", { d: "M12 10v4M12 16.5v.01", fill: "none", stroke: "currentColor", strokeWidth: "2.5", strokeLinecap: "round" })
  ] }),
  error: /* @__PURE__ */ u$7("svg", { viewBox: "0 0 24 24", width: "1em", height: "1em", "aria-hidden": true, children: /* @__PURE__ */ u$7(
    "path",
    {
      d: "M6.5 6.5l11 11M17.5 6.5l-11 11",
      fill: "none",
      stroke: "currentColor",
      strokeWidth: "3",
      strokeLinecap: "round"
    }
  ) })
}, T$3 = ({ item: e2, onRemove: a2 }) => {
  const [o2, h2] = d$b(false), t2 = T$6(null), l2 = T$6(null), s2 = _n.useCallback(() => {
    o2 || h2(true);
  }, [o2]);
  A$6(() => {
    if (!(!e2.duration || e2.duration <= 0))
      return t2.current = window.setTimeout(() => {
        s2();
      }, e2.duration * 1e3), () => {
        t2.current !== null && (window.clearTimeout(t2.current), t2.current = null);
      };
  }, [e2.duration, s2]), A$6(() => {
    if (o2)
      return l2.current = window.setTimeout(() => {
        a2(e2.key), e2.onClose?.();
      }, y$2), () => {
        l2.current !== null && (window.clearTimeout(l2.current), l2.current = null);
      };
  }, [o2, e2.key, e2.onClose, a2]);
  const k2 = (i2) => {
    i2.stopPropagation(), s2();
  }, p2 = () => {
    e2.onClick && e2.onClick();
  }, f2 = I$2(
    w$3.notification,
    w$3[`type-${e2.type}`],
    w$3[`placement-${e2.placement}`],
    o2 && w$3.leaving,
    !!e2.onClick && w$3.clickable,
    e2.className
  ), v2 = e2.icon ?? N$2[e2.type];
  return /* @__PURE__ */ u$7(
    "div",
    {
      className: f2,
      style: e2.style,
      onClick: p2,
      role: e2.onClick ? "button" : void 0,
      tabIndex: e2.onClick ? 0 : void 0,
      onKeyDown: (i2) => {
        e2.onClick && (i2.key === "Enter" || i2.key === " ") && (i2.preventDefault(), e2.onClick());
      },
      "data-notification-key": e2.key,
      children: [
        /* @__PURE__ */ u$7("div", { className: w$3.iconWrap, "aria-hidden": true, children: v2 }),
        /* @__PURE__ */ u$7("div", { className: w$3.body, children: [
          /* @__PURE__ */ u$7("div", { className: w$3.title, children: e2.message }),
          e2.description !== void 0 && e2.description !== null && /* @__PURE__ */ u$7("div", { className: w$3.description, children: e2.description })
        ] }),
        e2.btn && /* @__PURE__ */ u$7("div", { className: w$3.btnSlot, children: e2.btn }),
        /* @__PURE__ */ u$7("button", { type: "button", className: w$3.close, "aria-label": "close", onClick: k2, children: e2.closeIcon ?? /* @__PURE__ */ u$7("span", { "aria-hidden": true, children: "×" }) })
      ]
    }
  );
};
const p$4 = 4.5, R$1 = {
  top: "top",
  topLeft: "top",
  topRight: "top",
  bottom: "bottom",
  bottomLeft: "bottom",
  bottomRight: "bottom"
}, O$1 = ["top", "topLeft", "topRight", "bottom", "bottomLeft", "bottomRight"];
let n$3 = [], l$3 = 0;
const c$4 = /* @__PURE__ */ new Set();
let d$3 = null, m$4 = null;
const x$2 = (t2) => (c$4.add(t2), () => {
  c$4.delete(t2);
}), A$3 = () => n$3, S$2 = () => [], T$2 = () => {
  if (m$4 || typeof document > "u") return;
  const t2 = document.createElement("div");
  t2.setAttribute("data-animal-notification-root", ""), t2.className = w$3.notificationRoot, document.body.appendChild(t2), d$3 = t2, m$4 = createRoot(d$3), m$4.render(/* @__PURE__ */ u$7(D$1, {}));
}, k$2 = () => {
  m$4 || typeof document > "u" || T$2();
}, D$1 = () => {
  const t2 = Z$1(x$2, A$3, S$2);
  return /* @__PURE__ */ u$7(L$2, { items: t2 });
}, L$2 = ({ items: t2 }) => {
  const r2 = j$2((o2) => {
    const e2 = n$3.filter((i2) => i2.key !== o2);
    e2.length !== n$3.length && (n$3 = e2, c$4.forEach((i2) => i2()));
  }, []);
  return /* @__PURE__ */ u$7(M$3, { children: O$1.map((o2) => {
    const e2 = t2.filter((i2) => i2.position === o2);
    return e2.length === 0 ? null : /* @__PURE__ */ u$7("div", { className: I$2(w$3[`position-${o2}`]), "data-position": o2, children: e2.map((i2) => /* @__PURE__ */ u$7(T$3, { item: i2, onRemove: r2 }, i2.key)) }, o2);
  }) });
}, v$2 = (t2, r2) => {
  const o2 = typeof t2 == "string" ? { message: t2 } : { ...t2 }, e2 = o2.position ?? "top";
  return l$3 += 1, {
    ...o2,
    type: r2,
    key: o2.key ?? `animal-notification-${Date.now()}-${l$3}`,
    position: e2,
    placement: R$1[e2],
    duration: o2.duration ?? p$4,
    createdAt: Date.now()
  };
}, a$3 = (t2, r2 = "info") => {
  if (typeof document > "u") return;
  const o2 = v$2(t2, r2);
  if (o2.key) {
    const e2 = n$3.findIndex((i2) => i2.key === o2.key);
    if (e2 !== -1) {
      const i2 = n$3.slice();
      i2[e2] = o2, n$3 = i2, c$4.forEach((h2) => h2());
      return;
    }
  }
  n$3 = [...n$3, o2], c$4.forEach((e2) => e2()), k$2();
}, w$2 = (t2) => {
  let r2 = [];
  if (t2) {
    r2 = n$3.filter((e2) => e2.key === t2);
    const o2 = n$3.filter((e2) => e2.key !== t2);
    if (o2.length === n$3.length) return;
    n$3 = o2;
  } else {
    if (n$3.length === 0)
      return;
    r2 = n$3.slice(), n$3 = [];
  }
  c$4.forEach((o2) => o2()), r2.forEach((o2) => o2.onClose?.());
}, s$3 = ((t2) => a$3(t2, "info"));
s$3.open = (t2) => a$3(t2, "info");
s$3.success = (t2) => a$3(t2, "success");
s$3.info = (t2) => a$3(t2, "info");
s$3.warning = (t2) => a$3(t2, "warning");
s$3.error = (t2) => a$3(t2, "error");
s$3.destroy = w$2;
const M$1 = s$3;
const a$2 = "animal-radioGroup-J1a5S", l$2 = "animal-horizontal-DOVJ9", i$2 = "animal-vertical-fBz4U", s$2 = "animal-radioItem-nzJp0", n$2 = "animal-small-bKLJe", o$2 = "animal-label-4sFiA", c$3 = "animal-middle-F-4OZ", e$2 = "animal-large-cB3ul", d$2 = "animal-cbx-4s--B", t$2 = "animal-splash-gCU-H", m$3 = "animal-check--tFZL", r$2 = "animal-animal-radio-splash-Mj7UU", h$3 = "animal-checked-t-CwE", p$3 = "animal-disabled-Uthn7", b$2 = "animal-groupDisabled-DfMed", u$2 = {
  radioGroup: a$2,
  horizontal: l$2,
  vertical: i$2,
  radioItem: s$2,
  small: n$2,
  label: o$2,
  middle: c$3,
  large: e$2,
  cbx: d$2,
  splash: t$2,
  check: m$3,
  "animal-radio-splash": "animal-animal-radio-splash-Mj7UU",
  animalRadioSplash: r$2,
  checked: h$3,
  disabled: p$3,
  groupDisabled: b$2
};
const S$1 = ({
  value: b2,
  defaultValue: N2,
  options: s2,
  size: y2 = "middle",
  disabled: c2 = false,
  direction: R2 = "horizontal",
  onChange: p2,
  className: A2,
  style: C2
}) => {
  const [E2, F2] = d$b(N2), o2 = b2 !== void 0, d2 = o2 ? b2 : E2, g2 = `animal-radio-${P$5().replace(/:/g, "")}`, v2 = T$6([]), [u2, f2] = d$b(() => {
    const e2 = s2.findIndex((a2) => a2.value === d2);
    return e2 >= 0 ? e2 : 0;
  });
  A$6(() => {
    const e2 = s2.findIndex((a2) => a2.value === d2);
    e2 >= 0 && f2(e2);
  }, [d2]);
  const r2 = b$9(() => s2.map((e2, a2) => ({ opt: e2, idx: a2 })).filter(({ opt: e2 }) => !c2 && !e2.disabled).map(({ idx: e2 }) => e2), [s2, c2]), h2 = b$9(() => r2.indexOf(u2), [r2, u2]), m2 = j$2(
    (e2, a2) => {
      c2 || a2 || (o2 || F2(e2), p2?.(e2));
    },
    [c2, o2, p2]
  ), L2 = j$2(
    (e2) => {
      if (r2.length === 0) return;
      let a2 = -1;
      switch (e2.key) {
        case "ArrowRight":
        case "ArrowDown":
          e2.preventDefault(), a2 = (h2 + 1) % r2.length;
          break;
        case "ArrowLeft":
        case "ArrowUp":
          e2.preventDefault(), a2 = (h2 - 1 + r2.length) % r2.length;
          break;
        case "Home":
          e2.preventDefault(), a2 = 0;
          break;
        case "End":
          e2.preventDefault(), a2 = r2.length - 1;
          break;
        default:
          return;
      }
      if (a2 >= 0) {
        const t2 = r2[a2];
        f2(t2), m2(s2[t2].value, s2[t2].disabled), v2.current[t2]?.focus();
      }
    },
    [r2, h2, s2, m2]
  );
  return /* @__PURE__ */ u$7(
    "div",
    {
      className: I$2(
        u$2.radioGroup,
        u$2[R2],
        { [u$2.groupDisabled]: c2 },
        A2
      ),
      style: C2,
      role: "radiogroup",
      onKeyDown: L2,
      children: s2.map((e2, a2) => {
        const t2 = d2 === e2.value, i2 = c2 || e2.disabled, $2 = a2 === u2 && !i2, j2 = `${g2}-${a2}`;
        return /* @__PURE__ */ u$7(
          "label",
          {
            className: I$2(u$2.radioItem, u$2[y2], {
              [u$2.checked]: t2,
              [u$2.disabled]: i2
            }),
            children: [
              /* @__PURE__ */ u$7("span", { className: u$2.cbx, children: [
                /* @__PURE__ */ u$7(
                  "input",
                  {
                    id: j2,
                    ref: (B2) => {
                      v2.current[a2] = B2;
                    },
                    type: "radio",
                    name: g2,
                    checked: t2,
                    disabled: i2,
                    tabIndex: $2 ? 0 : -1,
                    onChange: () => m2(e2.value, e2.disabled),
                    onFocus: () => {
                      i2 || f2(a2);
                    }
                  }
                ),
                /* @__PURE__ */ u$7("span", { className: u$2.splash, "aria-hidden": "true" }),
                /* @__PURE__ */ u$7("svg", { className: u$2.check, fill: "none", viewBox: "0 0 15 14", height: 14, width: 15, children: /* @__PURE__ */ u$7("path", { d: "M2 8.36364L6.23077 12L13 2" }) })
              ] }),
              /* @__PURE__ */ u$7("span", { className: u$2.label, children: e2.label })
            ]
          },
          String(e2.value)
        );
      })
    }
  );
};
S$1.displayName = "Radio";
const o$1 = "animal-tag-xuymV", l$1 = "animal-size-small-6UPtL", a$1 = "animal-size-medium-QFQ9g", e$1 = "animal-size-large-2nm0l", r$1 = "animal-variant-solid-0X2Yn", n$1 = "animal-variant-outlined-jdW6P", i$1 = "animal-variant-dashed-Xpoo7", p$2 = "animal-variant-soft-xTrNB", c$2 = "animal-color-app-pink-solid-JHC8z", d$1 = "animal-color-purple-solid-yC2IQ", s$1 = "animal-color-app-blue-solid-pmvrD", t$1 = "animal-color-app-yellow-solid-vBtSC", m$2 = "animal-color-app-orange-solid-u4WoC", u$1 = "animal-color-app-teal-solid-Yv33L", h$2 = "animal-color-app-green-solid-nKiIo", w$1 = "animal-color-app-red-solid--5agc", f$2 = "animal-color-lime-green-solid-v8y-m", g$1 = "animal-color-yellow-green-solid-TLxCS", S = "animal-color-brown-solid-njCCg", A$2 = "animal-color-warm-peach-pink-solid-Veu93", k$1 = "animal-color-app-pink-soft-2mFMQ", O = "animal-color-purple-soft-3zWt4", P$1 = "animal-color-app-blue-soft-lf1Vj", y$1 = "animal-color-app-yellow-soft-O10zi", b$1 = "animal-color-app-orange-soft-S1hYw", D = "animal-color-app-teal-soft-WIR5z", B$1 = "animal-color-app-green-soft-GjH-8", G = "animal-color-app-red-soft-Y-8lp", z = "animal-color-lime-green-soft-NAm8e", Y = "animal-color-yellow-green-soft-oPnNW", v$1 = "animal-color-brown-soft-n08Ez", L$1 = "animal-color-warm-peach-pink-soft-tVZVH", T$1 = "animal-color-app-pink-outlined-Bzqly", Q = "animal-color-app-pink-dashed-r7whf", W = "animal-color-purple-outlined-DaYTe", C = "animal-color-purple-dashed-dLmK4", R = "animal-color-app-blue-outlined-6JKt8", x$1 = "animal-color-app-blue-dashed-nDcln", I = "animal-color-app-yellow-outlined-PT4-Q", K = "animal-color-app-yellow-dashed-XTU3S", V = "animal-color-app-orange-outlined-RoMiG", j = "animal-color-app-orange-dashed-wQQwZ", H = "animal-color-app-teal-outlined-3y1dI", M = "animal-color-app-teal-dashed-9rb-b", N$1 = "animal-color-app-green-outlined-B5qGu", U = "animal-color-app-green-dashed-sSQk9", X = "animal-color-app-red-outlined-f9SSO", Z = "animal-color-app-red-dashed-HlBwO", q = "animal-color-lime-green-outlined-Zk-i-", F$1 = "animal-color-lime-green-dashed-YSRT-", J = "animal-color-yellow-green-outlined-rx5UA", E = "animal-color-yellow-green-dashed-wOBQy", _ = "animal-color-brown-outlined-MPfGR", $$1 = "animal-color-brown-dashed-Lc40I", oo = "animal-color-warm-peach-pink-outlined-OKUK2", lo = "animal-color-warm-peach-pink-dashed-BY1t1", ao = "animal-text-yNNgQ", eo = "animal-close-nqpzO", ro = "animal-is-clickable-7yOsz", no = "animal-is-disabled-X70B-", io = {
  tag: o$1,
  "size-small": "animal-size-small-6UPtL",
  sizeSmall: l$1,
  "size-medium": "animal-size-medium-QFQ9g",
  sizeMedium: a$1,
  "size-large": "animal-size-large-2nm0l",
  sizeLarge: e$1,
  "variant-solid": "animal-variant-solid-0X2Yn",
  variantSolid: r$1,
  "variant-outlined": "animal-variant-outlined-jdW6P",
  variantOutlined: n$1,
  "variant-dashed": "animal-variant-dashed-Xpoo7",
  variantDashed: i$1,
  "variant-soft": "animal-variant-soft-xTrNB",
  variantSoft: p$2,
  "color-app-pink-solid": "animal-color-app-pink-solid-JHC8z",
  colorAppPinkSolid: c$2,
  "color-purple-solid": "animal-color-purple-solid-yC2IQ",
  colorPurpleSolid: d$1,
  "color-app-blue-solid": "animal-color-app-blue-solid-pmvrD",
  colorAppBlueSolid: s$1,
  "color-app-yellow-solid": "animal-color-app-yellow-solid-vBtSC",
  colorAppYellowSolid: t$1,
  "color-app-orange-solid": "animal-color-app-orange-solid-u4WoC",
  colorAppOrangeSolid: m$2,
  "color-app-teal-solid": "animal-color-app-teal-solid-Yv33L",
  colorAppTealSolid: u$1,
  "color-app-green-solid": "animal-color-app-green-solid-nKiIo",
  colorAppGreenSolid: h$2,
  "color-app-red-solid": "animal-color-app-red-solid--5agc",
  colorAppRedSolid: w$1,
  "color-lime-green-solid": "animal-color-lime-green-solid-v8y-m",
  colorLimeGreenSolid: f$2,
  "color-yellow-green-solid": "animal-color-yellow-green-solid-TLxCS",
  colorYellowGreenSolid: g$1,
  "color-brown-solid": "animal-color-brown-solid-njCCg",
  colorBrownSolid: S,
  "color-warm-peach-pink-solid": "animal-color-warm-peach-pink-solid-Veu93",
  colorWarmPeachPinkSolid: A$2,
  "color-app-pink-soft": "animal-color-app-pink-soft-2mFMQ",
  colorAppPinkSoft: k$1,
  "color-purple-soft": "animal-color-purple-soft-3zWt4",
  colorPurpleSoft: O,
  "color-app-blue-soft": "animal-color-app-blue-soft-lf1Vj",
  colorAppBlueSoft: P$1,
  "color-app-yellow-soft": "animal-color-app-yellow-soft-O10zi",
  colorAppYellowSoft: y$1,
  "color-app-orange-soft": "animal-color-app-orange-soft-S1hYw",
  colorAppOrangeSoft: b$1,
  "color-app-teal-soft": "animal-color-app-teal-soft-WIR5z",
  colorAppTealSoft: D,
  "color-app-green-soft": "animal-color-app-green-soft-GjH-8",
  colorAppGreenSoft: B$1,
  "color-app-red-soft": "animal-color-app-red-soft-Y-8lp",
  colorAppRedSoft: G,
  "color-lime-green-soft": "animal-color-lime-green-soft-NAm8e",
  colorLimeGreenSoft: z,
  "color-yellow-green-soft": "animal-color-yellow-green-soft-oPnNW",
  colorYellowGreenSoft: Y,
  "color-brown-soft": "animal-color-brown-soft-n08Ez",
  colorBrownSoft: v$1,
  "color-warm-peach-pink-soft": "animal-color-warm-peach-pink-soft-tVZVH",
  colorWarmPeachPinkSoft: L$1,
  "color-app-pink-outlined": "animal-color-app-pink-outlined-Bzqly",
  colorAppPinkOutlined: T$1,
  "color-app-pink-dashed": "animal-color-app-pink-dashed-r7whf",
  colorAppPinkDashed: Q,
  "color-purple-outlined": "animal-color-purple-outlined-DaYTe",
  colorPurpleOutlined: W,
  "color-purple-dashed": "animal-color-purple-dashed-dLmK4",
  colorPurpleDashed: C,
  "color-app-blue-outlined": "animal-color-app-blue-outlined-6JKt8",
  colorAppBlueOutlined: R,
  "color-app-blue-dashed": "animal-color-app-blue-dashed-nDcln",
  colorAppBlueDashed: x$1,
  "color-app-yellow-outlined": "animal-color-app-yellow-outlined-PT4-Q",
  colorAppYellowOutlined: I,
  "color-app-yellow-dashed": "animal-color-app-yellow-dashed-XTU3S",
  colorAppYellowDashed: K,
  "color-app-orange-outlined": "animal-color-app-orange-outlined-RoMiG",
  colorAppOrangeOutlined: V,
  "color-app-orange-dashed": "animal-color-app-orange-dashed-wQQwZ",
  colorAppOrangeDashed: j,
  "color-app-teal-outlined": "animal-color-app-teal-outlined-3y1dI",
  colorAppTealOutlined: H,
  "color-app-teal-dashed": "animal-color-app-teal-dashed-9rb-b",
  colorAppTealDashed: M,
  "color-app-green-outlined": "animal-color-app-green-outlined-B5qGu",
  colorAppGreenOutlined: N$1,
  "color-app-green-dashed": "animal-color-app-green-dashed-sSQk9",
  colorAppGreenDashed: U,
  "color-app-red-outlined": "animal-color-app-red-outlined-f9SSO",
  colorAppRedOutlined: X,
  "color-app-red-dashed": "animal-color-app-red-dashed-HlBwO",
  colorAppRedDashed: Z,
  "color-lime-green-outlined": "animal-color-lime-green-outlined-Zk-i-",
  colorLimeGreenOutlined: q,
  "color-lime-green-dashed": "animal-color-lime-green-dashed-YSRT-",
  colorLimeGreenDashed: F$1,
  "color-yellow-green-outlined": "animal-color-yellow-green-outlined-rx5UA",
  colorYellowGreenOutlined: J,
  "color-yellow-green-dashed": "animal-color-yellow-green-dashed-wOBQy",
  colorYellowGreenDashed: E,
  "color-brown-outlined": "animal-color-brown-outlined-MPfGR",
  colorBrownOutlined: _,
  "color-brown-dashed": "animal-color-brown-dashed-Lc40I",
  colorBrownDashed: $$1,
  "color-warm-peach-pink-outlined": "animal-color-warm-peach-pink-outlined-OKUK2",
  colorWarmPeachPinkOutlined: oo,
  "color-warm-peach-pink-dashed": "animal-color-warm-peach-pink-dashed-BY1t1",
  colorWarmPeachPinkDashed: lo,
  text: ao,
  close: eo,
  "is-clickable": "animal-is-clickable-7yOsz",
  isClickable: ro,
  "is-disabled": "animal-is-disabled-X70B-",
  isDisabled: no
};
const x = {
  small: io["size-small"],
  medium: io["size-medium"],
  large: io["size-large"]
}, A$1 = {
  solid: io["variant-solid"],
  outlined: io["variant-outlined"],
  dashed: io["variant-dashed"],
  soft: io["variant-soft"]
}, $ = (e2, n2) => e2 === "default" ? "" : n2 === "solid" ? io[`color-${e2}-solid`] || io[`color-${e2}`] : io[`color-${e2}-${n2}`] || io[`color-${e2}`], v = ({
  children: e2,
  size: n2 = "medium",
  variant: l2 = "soft",
  color: g2 = "default",
  closable: h2 = false,
  onClose: i2,
  onClick: r2,
  disabled: a2 = false,
  className: N2,
  style: c2
}) => {
  const S2 = j$2(
    (s2) => {
      s2.stopPropagation(), !a2 && i2?.(s2);
    },
    [a2, i2]
  ), m2 = j$2(
    (s2) => {
      a2 || r2?.(s2);
    },
    [a2, r2]
  ), u2 = !!r2 && !a2, f2 = I$2(
    io.tag,
    x[n2],
    A$1[l2],
    $(g2, l2),
    a2 && io["is-disabled"],
    u2 && io["is-clickable"],
    N2
  ), d2 = /* @__PURE__ */ u$7(M$3, { children: [
    /* @__PURE__ */ u$7("span", { className: io.text, children: e2 }),
    h2 && /* @__PURE__ */ u$7(
      "button",
      {
        type: "button",
        className: io.close,
        "aria-label": "close",
        onClick: S2,
        disabled: a2,
        children: "×"
      }
    )
  ] });
  return u2 ? /* @__PURE__ */ u$7(
    "span",
    {
      className: f2,
      style: c2,
      onClick: m2,
      role: "button",
      tabIndex: 0,
      onKeyDown: (s2) => {
        (s2.key === "Enter" || s2.key === " ") && (s2.preventDefault(), m2(s2));
      },
      children: d2
    }
  ) : /* @__PURE__ */ u$7("span", { className: f2, style: c2, children: d2 });
};
v.displayName = "Tag";
const o = "animal-title-3j08r", l = "animal-ribbon-S4CL0", a = "animal-ribbonText-FUXBT", n = "animal-ribbonBack-cW93o", r = "animal-ribbonBackLeft-TZiON", c$1 = "animal-ribbonBackRight-AipiN", e = "animal-ribbonFold-qTBSV", i = "animal-ribbonFoldLeft-gVuCs", p$1 = "animal-ribbonFoldRight-94--n", t = "animal-ribbonFront-qihIp", b = "animal-layer-bqKhN", m$1 = "animal-layerFront-3DCJ-", s = "animal-tab-9tdIL", k = "animal-tabText-4dty4", d = "animal-color-app-pink-m6nip", g = "animal-color-purple-atkjz", B = "animal-color-app-blue-Y3iTY", w = "animal-color-app-yellow-JDjDu", F = "animal-color-app-orange-NmeMm", A = "animal-color-app-teal-QdItW", T = "animal-color-app-green-E-Bfq", u = "animal-color-app-red-Bn9jO", y = "animal-color-lime-green-TD3ck", h$1 = "animal-color-yellow-green-KnmJ5", L = "animal-color-brown-Xr3XB", f$1 = "animal-color-warm-peach-pink-4dp6n", P = {
  title: o,
  ribbon: l,
  ribbonText: a,
  ribbonBack: n,
  ribbonBackLeft: r,
  ribbonBackRight: c$1,
  ribbonFold: e,
  ribbonFoldLeft: i,
  ribbonFoldRight: p$1,
  ribbonFront: t,
  layer: b,
  layerFront: m$1,
  tab: s,
  tabText: k,
  "color-app-pink": "animal-color-app-pink-m6nip",
  colorAppPink: d,
  "color-purple": "animal-color-purple-atkjz",
  colorPurple: g,
  "color-app-blue": "animal-color-app-blue-Y3iTY",
  colorAppBlue: B,
  "color-app-yellow": "animal-color-app-yellow-JDjDu",
  colorAppYellow: w,
  "color-app-orange": "animal-color-app-orange-NmeMm",
  colorAppOrange: F,
  "color-app-teal": "animal-color-app-teal-QdItW",
  colorAppTeal: A,
  "color-app-green": "animal-color-app-green-E-Bfq",
  colorAppGreen: T,
  "color-app-red": "animal-color-app-red-Bn9jO",
  colorAppRed: u,
  "color-lime-green": "animal-color-lime-green-TD3ck",
  colorLimeGreen: y,
  "color-yellow-green": "animal-color-yellow-green-KnmJ5",
  colorYellowGreen: h$1,
  "color-brown": "animal-color-brown-Xr3XB",
  colorBrown: L,
  "color-warm-peach-pink": "animal-color-warm-peach-pink-4dp6n",
  colorWarmPeachPink: f$1
};
const c = {
  small: 14,
  middle: 20,
  large: 28
}, m = ({
  children: t2,
  fontSize: i2,
  color: e2
}) => /* @__PURE__ */ u$7(
  "span",
  {
    className: I$2(P.ribbon, e2 && e2 !== "default" && P[`color-${e2}`]),
    style: { fontSize: `${i2}px` },
    children: [
      /* @__PURE__ */ u$7("span", { className: I$2(P.ribbonBack, P.ribbonBackLeft), "aria-hidden": true }),
      /* @__PURE__ */ u$7("span", { className: I$2(P.ribbonBack, P.ribbonBackRight), "aria-hidden": true }),
      /* @__PURE__ */ u$7("span", { className: I$2(P.ribbonFold, P.ribbonFoldLeft), "aria-hidden": true }),
      /* @__PURE__ */ u$7("span", { className: I$2(P.ribbonFold, P.ribbonFoldRight), "aria-hidden": true }),
      /* @__PURE__ */ u$7("span", { className: P.ribbonFront, "aria-hidden": true }),
      /* @__PURE__ */ u$7("span", { className: P.ribbonText, children: t2 })
    ]
  }
), p = ({
  children: t2,
  fontSize: i2,
  color: e2
}) => /* @__PURE__ */ u$7(
  "span",
  {
    className: I$2(P.layer, e2 && e2 !== "default" && P[`color-${e2}`]),
    style: { fontSize: `${i2}px` },
    children: /* @__PURE__ */ u$7("span", { className: P.layerFront, children: t2 })
  }
), N = ({
  children: t2,
  fontSize: i2,
  color: e2
}) => /* @__PURE__ */ u$7(
  "span",
  {
    className: I$2(P.tab, e2 && e2 !== "default" && P[`color-${e2}`]),
    style: { fontSize: `${i2}px` },
    children: /* @__PURE__ */ u$7("span", { className: P.tabText, children: t2 })
  }
), f = {
  ribbon: m,
  layer: p,
  tab: N
}, h = ({
  children: t2,
  size: i2 = "middle",
  color: e2 = "default",
  variant: r2 = "ribbon",
  className: l2,
  style: o2
}) => {
  const b2 = f[r2];
  return /* @__PURE__ */ u$7("span", { className: I$2(P.title, l2), style: o2, children: /* @__PURE__ */ u$7(b2, { fontSize: c[i2], color: e2, children: t2 }) });
};
h.displayName = "Title";
const FIELD_DEFINITIONS = [
  { key: "creditCode", label: "统一社会信用代码" },
  { key: "companyName", label: "公司名称" },
  { key: "fullName", label: "姓名" },
  { key: "idNumber", label: "身份证号" },
  { key: "bankCard", label: "银行卡号" },
  { key: "account", label: "账号" },
  { key: "mobile", label: "手机号" },
  { key: "email", label: "邮箱" },
  { key: "landline", label: "固定电话" },
  { key: "address", label: "地址" },
  { key: "postalCode", label: "邮政编码" }
];
const FIELD_KEYS = FIELD_DEFINITIONS.map(function(definition) {
  return definition.key;
});
function getFieldLabel(fieldKey) {
  const definition = FIELD_DEFINITIONS.find(function(item) {
    return item.key === fieldKey;
  });
  return definition ? definition.label : fieldKey;
}
function createEmptyProfile() {
  return Object.fromEntries(
    FIELD_KEYS.map(function(fieldKey) {
      return [fieldKey, ""];
    })
  );
}
function normalizeProfile(profile) {
  const nextProfile = createEmptyProfile();
  FIELD_KEYS.forEach(function(fieldKey) {
    const value = profile && typeof profile[fieldKey] === "string" ? profile[fieldKey] : "";
    nextProfile[fieldKey] = String(value || "");
  });
  return nextProfile;
}
function formatProfileForCopy(profile) {
  const normalized = normalizeProfile(profile);
  return FIELD_DEFINITIONS.map(function(definition) {
    return definition.label + "：" + normalized[definition.key];
  }).join("\n");
}
const GENERATED_PROFILES_STORAGE_KEY = "ctdp.generatedProfiles.v1";
const FAVORITE_PROFILES_STORAGE_KEY = "ctdp.favoriteProfiles.v1";
const MAX_GENERATED_RECORDS = 30;
function getStorageArea$2(env) {
  try {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) return chrome.storage.local;
  } catch (_error) {
  }
  return null;
}
function readStorageValue$1(storageArea, key) {
  if (!storageArea) return Promise.resolve(void 0);
  return new Promise(function(resolve) {
    storageArea.get([key], function(result) {
      resolve(result ? result[key] : void 0);
    });
  });
}
function writeStorageValue(storageArea, key, value) {
  if (!storageArea) return Promise.resolve();
  return new Promise(function(resolve) {
    storageArea.set({ [key]: value }, function() {
      resolve();
    });
  });
}
function normalizeTimestamp(value) {
  const raw = String(value || "").trim();
  return /^\d+$/.test(raw) ? raw : "0";
}
function normalizeId(value) {
  const raw = String(value || "").trim();
  return raw || "record-0";
}
function createId(now, random) {
  return String(now) + "-" + Math.floor(random() * 1e6).toString(36);
}
function createUniqueId(now, random, usedIds) {
  const baseId = createId(now, random);
  let id = baseId;
  for (let suffix = 1; usedIds.has(id); suffix += 1) id = baseId + "-" + suffix;
  usedIds.add(id);
  return id;
}
function collectIds(entries) {
  return new Set(entries.map(function(entry) {
    return entry.id;
  }));
}
function normalizeScopeKey(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (!normalized) return "";
  if (normalized.includes("://")) return "";
  if (/[/?#]/.test(normalized)) return "";
  if (!/^[a-z0-9.\-:]+$/i.test(normalized)) return "";
  return normalized;
}
function normalizeGeneratedProfilesMap(rawValue) {
  if (!rawValue || typeof rawValue !== "object" || Array.isArray(rawValue)) return {};
  const nextMap = {};
  Object.entries(rawValue).forEach(function([scope, entries]) {
    const normalizedScope = normalizeScopeKey(scope);
    if (!normalizedScope || !Array.isArray(entries)) return;
    nextMap[normalizedScope] = entries.filter(function(entry) {
      return !!entry && typeof entry === "object" && !Array.isArray(entry);
    }).map(function(entry) {
      const current = entry;
      return {
        createdAt: normalizeTimestamp(current.createdAt),
        id: normalizeId(current.id),
        profile: normalizeProfile(current.profile)
      };
    }).sort(function(left, right) {
      return Number(right.createdAt) - Number(left.createdAt);
    }).slice(0, MAX_GENERATED_RECORDS);
  });
  return nextMap;
}
function normalizeFavoriteProfilesMap(rawValue) {
  if (!rawValue || typeof rawValue !== "object" || Array.isArray(rawValue)) return {};
  const nextMap = {};
  Object.entries(rawValue).forEach(function([scope, entries]) {
    const normalizedScope = normalizeScopeKey(scope);
    if (!normalizedScope || !Array.isArray(entries)) return;
    nextMap[normalizedScope] = entries.filter(function(entry) {
      return !!entry && typeof entry === "object" && !Array.isArray(entry);
    }).map(function(entry) {
      const current = entry;
      const createdAt = normalizeTimestamp(current.createdAt);
      const updatedAt = normalizeTimestamp(current.updatedAt || current.createdAt);
      return {
        createdAt,
        id: normalizeId(current.id),
        name: String(current.name || "").trim() || "常用数据",
        note: String(current.note || "").trim(),
        profile: normalizeProfile(current.profile),
        updatedAt
      };
    });
  });
  return nextMap;
}
function isSameProfile(left, right) {
  return FIELD_KEYS.every(function(fieldKey) {
    return left[fieldKey] === right[fieldKey];
  });
}
async function readGeneratedProfilesMap(env) {
  return normalizeGeneratedProfilesMap(await readStorageValue$1(getStorageArea$2(), GENERATED_PROFILES_STORAGE_KEY));
}
async function readFavoriteProfilesMap(env) {
  return normalizeFavoriteProfilesMap(await readStorageValue$1(getStorageArea$2(), FAVORITE_PROFILES_STORAGE_KEY));
}
async function writeFavoriteProfilesMap(nextMap, env) {
  await writeStorageValue(getStorageArea$2(), FAVORITE_PROFILES_STORAGE_KEY, nextMap);
}
async function readGeneratedProfiles(scope, env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope) return [];
  const records = await readGeneratedProfilesMap();
  return records[normalizedScope] ? records[normalizedScope].slice() : [];
}
async function readFavoriteProfiles(scope, env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope) return [];
  const favoritesMap = await readFavoriteProfilesMap();
  return favoritesMap[normalizedScope] ? favoritesMap[normalizedScope].slice() : [];
}
async function reorderFavoriteProfiles(scope, orderedIds, env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope) return [];
  const favoritesMap = await readFavoriteProfilesMap();
  const currentEntries = favoritesMap[normalizedScope] ? favoritesMap[normalizedScope].slice() : [];
  const entriesById = new Map(currentEntries.map(function(entry) {
    return [entry.id, entry];
  }));
  const nextEntries = [];
  orderedIds.forEach(function(id) {
    const entry = entriesById.get(id);
    if (!entry) return;
    nextEntries.push(entry);
    entriesById.delete(id);
  });
  favoritesMap[normalizedScope] = nextEntries.concat(Array.from(entriesById.values()));
  await writeFavoriteProfilesMap(favoritesMap);
  return favoritesMap[normalizedScope].slice();
}
async function createFavoriteProfile(scope, input, env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope) {
    throw new Error("Invalid scope");
  }
  const normalizedProfile = normalizeProfile(input.profile);
  const favoritesMap = await readFavoriteProfilesMap();
  const currentEntries = favoritesMap[normalizedScope] ? favoritesMap[normalizedScope].slice() : [];
  const existingFavorite = currentEntries.find(function(entry2) {
    return isSameProfile(entry2.profile, normalizedProfile);
  });
  if (existingFavorite) return existingFavorite;
  const now = Date.now();
  const random = Math.random;
  const entry = {
    createdAt: String(now),
    id: createId(now, random),
    name: String(input.name || "").trim() || "常用数据",
    note: String(input.note || "").trim(),
    profile: normalizedProfile,
    updatedAt: String(now)
  };
  favoritesMap[normalizedScope] = [entry].concat(currentEntries);
  await writeFavoriteProfilesMap(favoritesMap);
  return entry;
}
async function updateFavoriteProfile(scope, id, input, env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope || !id) return null;
  const now = Date.now();
  const favoritesMap = await readFavoriteProfilesMap();
  const currentEntries = favoritesMap[normalizedScope] ? favoritesMap[normalizedScope].slice() : [];
  const entryIndex = currentEntries.findIndex(function(entry) {
    return entry.id === id;
  });
  if (entryIndex === -1) return null;
  const currentEntry = currentEntries[entryIndex];
  if (!currentEntry) return null;
  const nextEntry = {
    createdAt: currentEntry.createdAt,
    id: currentEntry.id,
    name: String(input.name || "").trim() || currentEntry.name,
    note: Object.prototype.hasOwnProperty.call(input, "note") ? String(input.note || "").trim() : currentEntry.note,
    profile: normalizeProfile(input.profile),
    updatedAt: String(now)
  };
  currentEntries[entryIndex] = nextEntry;
  favoritesMap[normalizedScope] = currentEntries;
  await writeFavoriteProfilesMap(favoritesMap);
  return nextEntry;
}
async function deleteFavoriteProfile(scope, id, env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope || !id) return false;
  const favoritesMap = await readFavoriteProfilesMap();
  const currentEntries = favoritesMap[normalizedScope] ? favoritesMap[normalizedScope].slice() : [];
  const nextEntries = currentEntries.filter(function(entry) {
    return entry.id !== id;
  });
  if (nextEntries.length === currentEntries.length) return false;
  favoritesMap[normalizedScope] = nextEntries;
  await writeFavoriteProfilesMap(favoritesMap);
  return true;
}
async function createFavoriteFromHistory(scope, historyId, name = "", env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope || !historyId) return null;
  const records = await readGeneratedProfiles(normalizedScope);
  const historyEntry = records.find(function(entry) {
    return entry.id === historyId;
  });
  if (!historyEntry) return null;
  return createFavoriteProfile(normalizedScope, { name, profile: historyEntry.profile });
}
async function listScopeSummaries(env) {
  const generatedMap = await readGeneratedProfilesMap();
  const favoriteMap = await readFavoriteProfilesMap();
  return Array.from(new Set(Object.keys(generatedMap).concat(Object.keys(favoriteMap)))).sort().map(function(scope) {
    return {
      favorites: (favoriteMap[scope] || []).length,
      history: (generatedMap[scope] || []).length,
      scope
    };
  });
}
async function copyFavoriteToScopes(scope, favoriteId, targetScopes, env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope || !favoriteId) return null;
  const favoritesMap = await readFavoriteProfilesMap();
  const source = (favoritesMap[normalizedScope] || []).find(function(entry) {
    return entry.id === favoriteId;
  });
  if (!source) return null;
  const targets = Array.from(new Set(targetScopes.map(normalizeScopeKey))).filter(function(target) {
    return !!target && target !== normalizedScope;
  });
  const now = Date.now();
  const random = Math.random;
  const results = targets.map(function(target) {
    const currentEntries = favoritesMap[target] ? favoritesMap[target].slice() : [];
    const exists = currentEntries.some(function(entry) {
      return isSameProfile(entry.profile, source.profile);
    });
    if (exists) return { scope: target, status: "duplicate" };
    const copied = {
      createdAt: String(now),
      id: createUniqueId(now, random, collectIds(currentEntries)),
      name: source.name,
      note: source.note,
      profile: normalizeProfile(source.profile),
      updatedAt: String(now)
    };
    favoritesMap[target] = [copied].concat(currentEntries);
    return { scope: target, status: "created" };
  });
  if (results.some(function(result) {
    return result.status === "created";
  })) {
    await writeFavoriteProfilesMap(favoritesMap);
  }
  return results;
}
async function importFavoriteProfiles(scope, inputs, env) {
  const normalizedScope = normalizeScopeKey(scope);
  if (!normalizedScope) throw new Error("Invalid scope");
  const favoritesMap = await readFavoriteProfilesMap();
  const currentEntries = favoritesMap[normalizedScope] ? favoritesMap[normalizedScope].slice() : [];
  const now = Date.now();
  const random = Math.random;
  const created = [];
  const usedIds = collectIds(currentEntries);
  let skipped = 0;
  inputs.forEach(function(input) {
    const profile = normalizeProfile(input.profile);
    const exists = currentEntries.concat(created).some(function(entry) {
      return isSameProfile(entry.profile, profile);
    });
    if (exists) {
      skipped += 1;
      return;
    }
    created.push({
      createdAt: String(now),
      id: createUniqueId(now, random, usedIds),
      name: String(input.name || "").trim() || "常用数据",
      note: String(input.note || "").trim(),
      profile,
      updatedAt: String(now)
    });
  });
  if (created.length) {
    favoritesMap[normalizedScope] = currentEntries.concat(created);
    await writeFavoriteProfilesMap(favoritesMap);
  }
  return { created, skipped };
}
const DATA_MANAGER_PAGE_PATH = "data-manager.html";
function normalizeDataManagerView(value) {
  const normalized = String(value || "").trim().toLowerCase();
  if (normalized === "history" || normalized === "systems") return normalized;
  return "favorites";
}
function normalizeSystemId(value) {
  const normalized = String(value || "").trim().toLowerCase();
  return /^[a-z0-9-]+$/.test(normalized) ? normalized : "";
}
function parseDataManagerPageLocation(search) {
  const params = typeof search === "string" ? new URLSearchParams(search) : search;
  return {
    scope: normalizeScopeKey(params.get("scope") || ""),
    view: normalizeDataManagerView(params.get("view")),
    systemId: normalizeSystemId(params.get("system"))
  };
}
function buildDataManagerPageUrl(baseUrl, scope, view, systemId) {
  const url = new URL(DATA_MANAGER_PAGE_PATH, baseUrl);
  const normalizedScope = normalizeScopeKey(scope);
  const normalizedView = normalizeDataManagerView(view);
  const normalizedSystemId = normalizeSystemId(systemId);
  if (normalizedScope) {
    url.searchParams.set("scope", normalizedScope);
  } else {
    url.searchParams.delete("scope");
  }
  url.searchParams.set("view", normalizedView);
  if (normalizedSystemId) url.searchParams.set("system", normalizedSystemId);
  return url.toString();
}
async function copyText(text2) {
  try {
    await navigator.clipboard.writeText(text2);
    return true;
  } catch (_error) {
    const textarea = document.createElement("textarea");
    textarea.value = text2;
    textarea.setAttribute("readonly", "");
    textarea.style.position = "fixed";
    textarea.style.opacity = "0";
    document.body.appendChild(textarea);
    textarea.select();
    let copied = false;
    try {
      copied = document.execCommand("copy");
    } catch (_execError) {
      copied = false;
    }
    textarea.remove();
    return copied;
  }
}
const FIELD_GROUPS = [
  { title: "个人", fields: ["fullName", "idNumber", "mobile", "email"] },
  { title: "账户", fields: ["bankCard", "account"] },
  { title: "企业", fields: ["companyName", "creditCode"] },
  { title: "联系地址", fields: ["landline", "address", "postalCode"] }
];
const DISPLAY_FIELD_ORDER = FIELD_GROUPS.flatMap(function(group) {
  return group.fields;
});
const COLUMN_PREFERENCES_STORAGE_KEY = "ctdp.dataManagerColumns.v1";
const DEFAULT_COLUMNS = {
  favorites: ["fullName", "idNumber", "mobile", "companyName"],
  history: ["fullName", "idNumber", "mobile", "email", "companyName"]
};
const MONOSPACE_FIELDS = /* @__PURE__ */ new Set([
  "creditCode",
  "idNumber",
  "bankCard",
  "account",
  "mobile",
  "landline",
  "postalCode"
]);
function isMonospaceField(fieldKey) {
  return MONOSPACE_FIELDS.has(fieldKey);
}
function sortColumns(columns) {
  return DISPLAY_FIELD_ORDER.filter(function(fieldKey) {
    return columns.includes(fieldKey);
  });
}
function toggleColumn(columns, fieldKey) {
  if (columns.includes(fieldKey)) {
    return columns.length > 1 ? columns.filter(function(item) {
      return item !== fieldKey;
    }) : columns;
  }
  return sortColumns(columns.concat(fieldKey));
}
function normalizeColumnPreferences(rawValue) {
  const source = rawValue && typeof rawValue === "object" && !Array.isArray(rawValue) ? rawValue : {};
  function readColumns(view) {
    const value = source[view];
    if (!Array.isArray(value)) return DEFAULT_COLUMNS[view].slice();
    const columns = sortColumns(value.filter(function(item) {
      return typeof item === "string" && FIELD_KEYS.includes(item);
    }));
    return columns.length ? columns : DEFAULT_COLUMNS[view].slice();
  }
  return { favorites: readColumns("favorites"), history: readColumns("history") };
}
function formatDisplayTime(value) {
  const timestamp = Number(value);
  if (!Number.isFinite(timestamp) || timestamp <= 0) return "时间未知";
  return new Date(timestamp).toLocaleString("zh-CN");
}
function moveId(ids, id, targetId, placeBefore) {
  if (id === targetId) return ids;
  const next = ids.filter(function(item) {
    return item !== id;
  });
  const targetIndex = next.indexOf(targetId);
  if (targetIndex < 0) return ids;
  next.splice(placeBefore ? targetIndex : targetIndex + 1, 0, id);
  return next;
}
function shiftId(ids, id, offset) {
  const currentIndex = ids.indexOf(id);
  const nextIndex = currentIndex + offset;
  if (currentIndex < 0 || nextIndex < 0 || nextIndex >= ids.length) return null;
  const next = ids.slice();
  next.splice(currentIndex, 1);
  next.splice(nextIndex, 0, id);
  return next;
}
const DEFAULT_FAVORITE_NAME = "常用数据";
function getCustomFavoriteName(name) {
  const trimmed = String(name || "").trim();
  return trimmed === DEFAULT_FAVORITE_NAME ? "" : trimmed;
}
function getFavoriteTitle(entry) {
  return getCustomFavoriteName(entry.name) || entry.profile.fullName || "未命名数据";
}
function tokenizeQuery(query) {
  return String(query || "").toLowerCase().split(/\s+/).filter(Boolean);
}
function matchesQuery(profile, extraTexts, query) {
  const tokens = tokenizeQuery(query);
  if (!tokens.length) return true;
  const haystack = FIELD_KEYS.map(function(fieldKey) {
    return profile[fieldKey];
  }).concat(extraTexts).join("\n").toLowerCase();
  return tokens.every(function(token) {
    return haystack.includes(token);
  });
}
function splitHighlight(text2, query) {
  const value = String(text2 || "");
  const tokens = tokenizeQuery(query);
  if (!value || !tokens.length) return [{ text: value, match: false }];
  const lower = value.toLowerCase();
  const marks = new Array(value.length).fill(false);
  tokens.forEach(function(token) {
    let index = lower.indexOf(token);
    while (index >= 0) {
      for (let offset = 0; offset < token.length; offset += 1) marks[index + offset] = true;
      index = lower.indexOf(token, index + token.length);
    }
  });
  const segments = [];
  for (let index = 0; index < value.length; index += 1) {
    const match = !!marks[index];
    const last = segments[segments.length - 1];
    if (last && last.match === match) {
      last.text += value[index];
    } else {
      segments.push({ text: value[index] || "", match });
    }
  }
  return segments;
}
const EXPORT_FILE_TYPE = "place-fill-data-records";
const EXPORT_FILE_VERSION = 1;
function buildExportPayload(scope, favorites, now) {
  return {
    type: EXPORT_FILE_TYPE,
    version: EXPORT_FILE_VERSION,
    scope,
    exportedAt: now.toISOString(),
    favorites: favorites.map(function(entry) {
      return { name: entry.name, note: entry.note, profile: normalizeProfile(entry.profile) };
    })
  };
}
function pad2(value) {
  return String(value).padStart(2, "0");
}
function buildExportFileName(scope, now) {
  const stamp = String(now.getFullYear()) + pad2(now.getMonth() + 1) + pad2(now.getDate());
  return "place-fill-" + (scope.replace(/[^a-z0-9._-]/gi, "-") || "data") + "-favorites-" + stamp + ".json";
}
function parseImportPayload(text2) {
  let raw;
  try {
    raw = JSON.parse(String(text2 || "").replace(/^﻿/, ""));
  } catch (_error) {
    return { ok: false, error: "文件不是有效的 JSON" };
  }
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) {
    return { ok: false, error: "文件格式不正确，请选择数据管理页导出的文件" };
  }
  const payload = raw;
  if (payload.type !== EXPORT_FILE_TYPE || !Array.isArray(payload.favorites)) {
    return { ok: false, error: "文件格式不正确，请选择数据管理页导出的文件" };
  }
  const favorites = payload.favorites.filter(function(item) {
    return !!item && typeof item === "object" && !Array.isArray(item);
  }).map(function(item) {
    return {
      name: String(item.name || "").trim(),
      note: String(item.note || "").trim(),
      profile: normalizeProfile(item.profile)
    };
  }).filter(function(item) {
    return FIELD_KEYS.some(function(fieldKey) {
      return item.profile[fieldKey] !== "";
    });
  });
  if (!favorites.length) return { ok: false, error: "文件中没有可导入的常用数据" };
  return { ok: true, sourceScope: normalizeScopeKey(String(payload.scope || "")), favorites };
}
function planImport(existing, incoming) {
  const toCreate = [];
  let duplicates = 0;
  incoming.forEach(function(item) {
    const seen = existing.some(function(entry) {
      return isSameProfile(entry.profile, item.profile);
    }) || toCreate.some(function(entry) {
      return isSameProfile(entry.profile, item.profile);
    });
    if (seen) {
      duplicates += 1;
    } else {
      toCreate.push(item);
    }
  });
  return { toCreate, duplicates };
}
const GENERIC_TITLES = ["vite app", "react app", "vue app", "document", "untitled"];
const FILE_SCOPE = "file:local";
const SCOPE_PREFIXES = ["system:", "host:", "legacy:", "file:"];
const IPV4_PATTERN = /^\d{1,3}(?:\.\d{1,3}){3}$/;
const LOCAL_HOSTNAMES = ["localhost", "127.0.0.1", "[::1]", "::1", "0.0.0.0"];
function normalizeHostname(hostname) {
  return String(hostname || "").trim().toLowerCase();
}
function classifyHost(hostname) {
  const host = normalizeHostname(hostname);
  if (!host) {
    return "none";
  }
  if (LOCAL_HOSTNAMES.indexOf(host) !== -1 || host.endsWith(".localhost")) {
    return "local";
  }
  if (IPV4_PATTERN.test(host) || host.indexOf(":") !== -1) {
    return "ip";
  }
  return "domain";
}
function encodeHostname(hostname) {
  const host = normalizeHostname(hostname);
  if (host.indexOf(":") === -1 && host.charAt(0) !== "[") {
    return host;
  }
  const bare = host.replace(/^\[/, "").replace(/\]$/, "");
  return "v6-" + bare.replace(/:/g, "-");
}
function getFallbackScope(info) {
  const kind = classifyHost(info.hostname);
  if (kind === "none") {
    return FILE_SCOPE;
  }
  const encoded = encodeHostname(info.hostname);
  if (kind === "local" && info.port) {
    return "host:" + encoded + ":" + info.port;
  }
  return "host:" + encoded;
}
function buildSystemScope(id) {
  return "system:" + id;
}
function parseScopeKey(scope) {
  const text2 = String(scope || "");
  if (text2.startsWith("file://")) return null;
  for (const prefix of SCOPE_PREFIXES) {
    if (text2.startsWith(prefix)) {
      return { kind: prefix.slice(0, -1), value: text2.slice(prefix.length) };
    }
  }
  return null;
}
function isGenericTitle(title) {
  const normalized = String(title || "").trim().toLowerCase();
  return normalized === "" || GENERIC_TITLES.indexOf(normalized) !== -1;
}
function findOwningSystem(systems, hostname, port) {
  const local = classifyHost(hostname) === "local";
  const encoded = encodeHostname(hostname);
  const owners = systems.filter(function(system) {
    return system.environments.some(function(environment) {
      return encodeHostname(environment.hostname) === encoded && (!local || (environment.port || "") === port);
    });
  });
  return owners.length === 1 ? owners[0] : null;
}
function parseScopeInput(input, currentScope, systems = []) {
  const raw = String(input || "").trim();
  if (!raw) return { scope: "", error: "请输入域名或网址" };
  let url = null;
  try {
    url = new URL(/^[a-z][a-z0-9+.-]*:\/\//i.test(raw) ? raw : "http://" + raw);
  } catch (_error) {
    url = null;
  }
  const hostname = url ? normalizeScopeKey(url.hostname) : "";
  if (!url || !hostname || !hostname.includes(".") && classifyHost(hostname) !== "local") {
    return { scope: "", error: "请输入有效的域名，例如 test.example.com" };
  }
  const owner = findOwningSystem(systems, hostname, url.port);
  const scope = owner ? buildSystemScope(owner.id) : getFallbackScope({ protocol: url.protocol, hostname, port: url.port });
  if (scope === normalizeScopeKey(currentScope)) return { scope: "", error: "不能复制到当前站点" };
  return { scope, error: "" };
}
const TARGET_KIND_ORDER = ["system", "host", "file"];
function targetKindRank(scope) {
  const rank = TARGET_KIND_ORDER.indexOf(parseScopeKey(scope)?.kind || "host");
  return rank === -1 ? TARGET_KIND_ORDER.length : rank;
}
function buildCopyTargets(summaries, systems, currentScope) {
  const byScope = /* @__PURE__ */ new Map();
  summaries.forEach(function(summary) {
    byScope.set(summary.scope, summary);
  });
  systems.forEach(function(system) {
    const scope = buildSystemScope(system.id);
    if (!byScope.has(scope)) byScope.set(scope, { scope, favorites: 0, history: 0 });
  });
  return Array.from(byScope.values()).filter(function(summary) {
    return summary.scope !== currentScope && parseScopeKey(summary.scope)?.kind !== "legacy";
  }).sort(function(left, right) {
    return targetKindRank(left.scope) - targetKindRank(right.scope);
  });
}
function summarizeCopyResults(results, formatLabel = function(scope) {
  return scope;
}) {
  const created = results.filter(function(result) {
    return result.status === "created";
  });
  const skipped = results.filter(function(result) {
    return result.status === "duplicate";
  });
  const skippedNames = skipped.length > 2 ? skipped.slice(0, 2).map(function(result) {
    return formatLabel(result.scope);
  }).join("、") + " 等 " + skipped.length + " 个站点" : skipped.map(function(result) {
    return formatLabel(result.scope);
  }).join("、");
  if (!created.length) {
    return { message: skippedNames + " 已存在相同数据，未重复复制", tone: "warning" };
  }
  const base = "已复制到 " + created.length + " 个站点";
  return skipped.length ? { message: base + "；" + skippedNames + " 已存在相同数据，已跳过", tone: "success" } : { message: base, tone: "success" };
}
const DELETED_SYSTEM_LABEL = "已删除的系统";
const LOCAL_FILE_LABEL = "本地文件";
function formatScopeLabel(scope, systems) {
  const parsed = parseScopeKey(scope);
  if (!parsed) return scope;
  if (parsed.kind === "system") {
    const system = systems.find(function(item) {
      return item.id === parsed.value;
    });
    if (!system) return DELETED_SYSTEM_LABEL;
    return system.name.trim() || "未命名系统";
  }
  if (parsed.kind === "legacy") return parsed.value + "（旧数据）";
  if (parsed.kind === "file") return LOCAL_FILE_LABEL;
  return parsed.value;
}
const SYSTEM_PROFILES_STORAGE_KEY = "ctdp.systemProfiles.v1";
const SITE_FEATURE_STORAGE_KEY = "ctdp.siteFeatureEnabled.v1";
const OVERRIDES_STORAGE_KEY = "ctdp.smartFillOverrides.v1";
function getStorageArea$1(env) {
  try {
    if (typeof chrome !== "undefined" && chrome.storage && chrome.storage.local) return chrome.storage.local;
  } catch (_error) {
  }
  return null;
}
function readStorageValue(env, key) {
  const storageArea = getStorageArea$1();
  if (!storageArea) return Promise.resolve(void 0);
  return new Promise(function(resolve) {
    storageArea.get([key], function(result) {
      resolve(result ? result[key] : void 0);
    });
  });
}
function generateId(env) {
  if (env && typeof env.createId === "function") return env.createId();
  let raw = "";
  try {
    if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") raw = crypto.randomUUID();
  } catch (_error) {
  }
  if (!raw) raw = Date.now().toString(36) + "-" + Math.floor(Math.random() * 1e9).toString(36);
  return raw.toLowerCase().replace(/[^a-z0-9-]/g, "");
}
function asRecord(value) {
  return value && typeof value === "object" && !Array.isArray(value) ? value : {};
}
function text(value) {
  return typeof value === "string" ? value : "";
}
function normalizeEnvironment(raw) {
  const record = asRecord(raw);
  const hostname = text(record.hostname).trim().toLowerCase();
  if (!hostname) return null;
  const query = {};
  Object.entries(asRecord(record.query)).forEach(function([key, value]) {
    if (typeof value === "string") query[key] = value;
  });
  return {
    id: text(record.id),
    hostname,
    port: text(record.port),
    query,
    lastPath: text(record.lastPath),
    autoAdded: record.autoAdded === true,
    createdAt: Number(record.createdAt) || 0
  };
}
function normalizeAnomaly(raw) {
  const record = asRecord(raw);
  const titleSystemId = text(record.titleSystemId);
  const url = text(record.url);
  if (!titleSystemId || !url) return null;
  return { titleSystemId, url, at: Number(record.at) || 0 };
}
function normalizeSystemProfile(raw) {
  const record = asRecord(raw);
  const id = text(record.id).trim();
  if (!id) return null;
  const environments = (Array.isArray(record.environments) ? record.environments : []).map(normalizeEnvironment).filter(function(item) {
    return item !== null;
  });
  const anomalies = (Array.isArray(record.anomalies) ? record.anomalies : []).map(normalizeAnomaly).filter(function(item) {
    return item !== null;
  });
  return {
    id,
    name: text(record.name),
    titles: (Array.isArray(record.titles) ? record.titles : []).filter(function(item) {
      return typeof item === "string";
    }),
    environments,
    anomalies,
    createdAt: Number(record.createdAt) || 0,
    updatedAt: Number(record.updatedAt) || 0
  };
}
async function readSystems(env) {
  const stored = await readStorageValue(env, SYSTEM_PROFILES_STORAGE_KEY);
  if (!Array.isArray(stored)) return [];
  return stored.map(normalizeSystemProfile).filter(function(item) {
    return item !== null;
  });
}
const SYSTEM_STATUS_LABELS = {
  enabled: "启用",
  disabled: "已停用",
  anomaly: "异常"
};
const HOSTNAME_PATTERN = /^(?:\[[0-9a-f:]+\]|[a-z0-9](?:[a-z0-9.-]*[a-z0-9])?)$/;
const PORT_PATTERN = /^\d{1,5}$/;
function getSystemStatus(system, enabledMap) {
  if (system.anomalies.length > 0) return "anomaly";
  return enabledMap["system:" + system.id] === true ? "enabled" : "disabled";
}
function getSystemRouteParam(view, selectedSystemId, pendingRouteSystemId) {
  if (view !== "systems") return "";
  return selectedSystemId || pendingRouteSystemId || "";
}
function formatEnvironmentHost(environment) {
  return environment.hostname + (environment.port ? ":" + environment.port : "");
}
function matchesSystemQuery(system, query) {
  const tokens = tokenizeQuery(query);
  if (!tokens.length) return true;
  const haystack = [system.name].concat(system.titles).concat(
    system.environments.map(function(environment) {
      return formatEnvironmentHost(environment);
    })
  ).join("\n").toLowerCase();
  return tokens.every(function(token) {
    return haystack.includes(token);
  });
}
function countAnnotationsBySystem(overrides) {
  const counts = {};
  if (!overrides || typeof overrides !== "object" || Array.isArray(overrides)) return counts;
  const prefix = "system:";
  Object.keys(overrides).forEach(function(key) {
    if (!key.startsWith(prefix)) return;
    const end = key.indexOf("::");
    if (end <= prefix.length) return;
    const id = key.slice(prefix.length, end);
    counts[id] = (counts[id] || 0) + 1;
  });
  return counts;
}
function getDeleteTargets(system) {
  const scopes = [];
  system.environments.forEach(function(environment) {
    const scope = getFallbackScope({ hostname: environment.hostname, port: environment.port });
    if (!scopes.includes(scope)) scopes.push(scope);
  });
  if (!scopes.length) scopes.push(FILE_SCOPE);
  return scopes.map(function(scope) {
    return { scope, label: formatScopeLabel(scope, []) };
  });
}
function createEnvironmentDraft(environment) {
  return {
    id: environment ? environment.id : "",
    hostname: environment ? environment.hostname : "",
    port: environment ? environment.port : "",
    lastPath: environment ? environment.lastPath : "",
    query: environment ? Object.keys(environment.query).map(function(key) {
      return { key, value: environment.query[key] || "" };
    }) : [],
    autoAdded: environment ? environment.autoAdded : false,
    createdAt: environment ? environment.createdAt : 0
  };
}
function createBlankEnvironmentDraft() {
  return createEnvironmentDraft(null);
}
function createSystemDraft(system) {
  if (!system) return { name: "", titles: [], environments: [createEnvironmentDraft(null)] };
  return {
    name: system.name,
    titles: system.titles.slice(),
    environments: system.environments.map(createEnvironmentDraft)
  };
}
function cleanTitles(titles) {
  const result = [];
  titles.forEach(function(title) {
    const value = title.trim();
    if (value && !result.includes(value)) result.push(value);
  });
  return result;
}
function cleanLastPath(value) {
  return value.trim().replace(/^\/+|\/+$/g, "");
}
function cleanQuery(rows) {
  return rows.map(function(row) {
    return { key: row.key.trim(), value: row.value.trim() };
  }).filter(function(row) {
    return row.key !== "" || row.value !== "";
  });
}
function validateSystemDraft(draft) {
  if (!draft.name.trim()) return "请填写系统名称";
  const generic = cleanTitles(draft.titles).find(isGenericTitle);
  if (generic) return "「" + generic + "」属于通用标题，不能作为标题关键词";
  if (!draft.environments.length) return "至少需要一条环境记录";
  for (let index = 0; index < draft.environments.length; index += 1) {
    const environment = draft.environments[index];
    const label = "环境 " + (index + 1);
    const hostname = environment.hostname.trim().toLowerCase();
    if (!hostname) return label + " 的 hostname 不能为空";
    if (!HOSTNAME_PATTERN.test(hostname)) return label + " 的 hostname 无效，请只填写主机名，例如 test.example.com";
    const port = environment.port.trim();
    if (port && !PORT_PATTERN.test(port)) return label + " 的端口必须是数字";
    if (cleanLastPath(environment.lastPath).includes("/")) return label + " 的末端 path 只需填写最后一段";
    const seen = /* @__PURE__ */ new Set();
    for (const row of cleanQuery(environment.query)) {
      if (!row.key) return label + " 的标识参数缺少参数名";
      if (seen.has(row.key)) return label + " 的参数名「" + row.key + "」重复";
      seen.add(row.key);
    }
  }
  return "";
}
function buildSystemFromDraft(draft, existing, options = {}) {
  const createId2 = options.createId || generateId;
  const now = (options.now || Date.now)();
  return {
    id: existing ? existing.id : createId2(),
    name: draft.name.trim(),
    titles: cleanTitles(draft.titles),
    environments: draft.environments.map(function(environment) {
      const query = {};
      cleanQuery(environment.query).forEach(function(row) {
        query[row.key] = row.value;
      });
      const isNew = !environment.id;
      return {
        id: isNew ? createId2() : environment.id,
        hostname: environment.hostname.trim().toLowerCase(),
        port: environment.port.trim(),
        query,
        lastPath: cleanLastPath(environment.lastPath),
        autoAdded: isNew ? false : environment.autoAdded,
        createdAt: isNew ? now : environment.createdAt
      };
    }),
    anomalies: existing ? existing.anomalies : [],
    createdAt: existing ? existing.createdAt : now,
    updatedAt: existing ? existing.updatedAt : now
  };
}
function canonicalDraft(draft) {
  return JSON.stringify({
    name: draft.name.trim(),
    titles: cleanTitles(draft.titles),
    environments: draft.environments.map(function(environment) {
      return {
        id: environment.id,
        hostname: environment.hostname.trim().toLowerCase(),
        port: environment.port.trim(),
        lastPath: cleanLastPath(environment.lastPath),
        query: cleanQuery(environment.query)
      };
    })
  });
}
function isSameSystemDraft(left, right) {
  return canonicalDraft(left) === canonicalDraft(right);
}
var BASE_STROKE_WIDTH = 3.5;
function resolveStrokeWidth(strokeWidth) {
  const raw = typeof strokeWidth === "string" ? strokeWidth.trim() : strokeWidth;
  const n2 = typeof raw === "string" ? Number(raw || NaN) : raw;
  return typeof n2 === "number" && Number.isFinite(n2) && n2 >= 0 ? n2 : BASE_STROKE_WIDTH;
}
function scaledStroke(strokeWidth) {
  const scale = resolveStrokeWidth(strokeWidth) / BASE_STROKE_WIDTH;
  return (designed) => Math.round(designed * scale * 100) / 100;
}
function safeDimension(value, fallback) {
  if (value === void 0 || value === null) return fallback;
  if (typeof value === "number") return Number.isFinite(value) && value >= 0 ? value : fallback;
  return value.trim() === "" ? fallback : value;
}
function normalizeIconProps(props) {
  const {
    color = "#2A2A2A",
    strokeWidth = 3.5,
    fill = "none",
    title,
    size,
    width,
    height,
    ...rest
  } = props;
  const svgProps = { ...rest };
  const resolved = safeDimension(size, 24);
  svgProps.width = safeDimension(width, resolved);
  svgProps.height = safeDimension(height, resolved);
  svgProps.fill = fill;
  svgProps.stroke = color;
  svgProps.strokeWidth = resolveStrokeWidth(strokeWidth);
  return svgProps;
}
var AlertCircleIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "24", r: "17", fill: "none", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("path", { d: "M24 14 L24 27", fill: "none", stroke: "#E76F51", strokeWidth: sw(4) }),
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "33", r: "2.2", fill: "#E76F51" })
      ]
    }
  );
});
AlertCircleIcon.displayName = "AlertCircleIcon";
var ClockIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "24", r: "18", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("path", { d: "M24 24 L24 13", stroke: "#FFFFFF", strokeWidth: sw(3) }),
        /* @__PURE__ */ u$7("path", { d: "M24 24 L33 28", stroke: "#FFFFFF", strokeWidth: sw(3) }),
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "24", r: "2", fill: "#2A2A2A" })
      ]
    }
  );
});
ClockIcon.displayName = "ClockIcon";
var CloseIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "24", r: "17", fill: "#FAEDCD" }),
        /* @__PURE__ */ u$7("path", { d: "M17 17 L 31 31", stroke: "#E76F51", strokeWidth: sw(4.5) }),
        /* @__PURE__ */ u$7("path", { d: "M31 17 L 17 31", stroke: "#E76F51", strokeWidth: sw(4.5) })
      ]
    }
  );
});
CloseIcon.displayName = "CloseIcon";
var CopyIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("rect", { x: "14", y: "13", width: "20", height: "22", rx: "3", fill: "#FAEDCD", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("rect", { x: "10", y: "9", width: "20", height: "22", rx: "3", fill: "#FFFFFF", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("line", { x1: "15", y1: "16", x2: "25", y2: "16", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("line", { x1: "15", y1: "22", x2: "25", y2: "22", stroke: "#2A2A2A", strokeWidth: sw(3.5) })
      ]
    }
  );
});
CopyIcon.displayName = "CopyIcon";
var DownloadIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("path", { d: "M24 8 L24 32", stroke: "#2A2A2A", strokeWidth: sw(4) }),
        /* @__PURE__ */ u$7("path", { d: "M14 24 L24 34 L34 24", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("rect", { x: "8", y: "38", width: "32", height: "6", rx: "2", fill: "#E76F51" })
      ]
    }
  );
});
DownloadIcon.displayName = "DownloadIcon";
var EllipsisIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "12", cy: "24", r: "3", fill: "#2A2A2A" }),
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "24", r: "3", fill: "#2A2A2A" }),
        /* @__PURE__ */ u$7("circle", { cx: "36", cy: "24", r: "3", fill: "#2A2A2A" })
      ]
    }
  );
});
EllipsisIcon.displayName = "EllipsisIcon";
var GlobeIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "21", r: "14", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("ellipse", { cx: "24", cy: "21", rx: "6", ry: "14", stroke: "#2A2A2A", strokeWidth: sw(2), fill: "none" }),
        /* @__PURE__ */ u$7("path", { d: "M10 21 L 38 21", stroke: "#2A2A2A", strokeWidth: sw(2) }),
        /* @__PURE__ */ u$7("path", { d: "M17 13 C 19 10 24 10 25 13 C 23 15 19 16 17 13 Z", fill: "#588157" }),
        /* @__PURE__ */ u$7("path", { d: "M26 27 C 28 25 32 26 31 29 C 29 31 25 30 26 27 Z", fill: "#588157" }),
        /* @__PURE__ */ u$7("path", { d: "M24 35 L 24 39", stroke: "#2A2A2A", strokeWidth: sw(3) }),
        /* @__PURE__ */ u$7("path", { d: "M15 42 L 33 42", stroke: "#2A2A2A", strokeWidth: sw(3.5) })
      ]
    }
  );
});
GlobeIcon.displayName = "GlobeIcon";
var MenuIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("line", { x1: "10", y1: "15", x2: "38", y2: "15", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("line", { x1: "10", y1: "24", x2: "38", y2: "24", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("line", { x1: "14", y1: "33", x2: "34", y2: "33", stroke: "#2A2A2A", strokeWidth: sw(3.5) })
      ]
    }
  );
});
MenuIcon.displayName = "MenuIcon";
var MonitorIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("rect", { x: "5", y: "9", width: "38", height: "26", rx: "4", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("path", { d: "M12 17 L21 17", stroke: "#FAEDCD", strokeWidth: sw(3) }),
        /* @__PURE__ */ u$7("path", { d: "M12 24 L27 24", stroke: "#FAEDCD", strokeWidth: sw(3) }),
        /* @__PURE__ */ u$7("path", { d: "M24 35 L24 41", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("path", { d: "M17 41 L31 41", strokeWidth: sw(3.5) })
      ]
    }
  );
});
MonitorIcon.displayName = "MonitorIcon";
var PencilIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("path", { d: "M13 31 L 31 13 L 35 17 L 17 35 Z", fill: "#E9C46A" }),
        /* @__PURE__ */ u$7("path", { d: "M13 31 L 7 41 L 17 35 Z", fill: "#FAEDCD" }),
        /* @__PURE__ */ u$7("path", { d: "M9.5 38.5 L 7 41 L 10.5 39.5 Z", fill: "#2A2A2A" }),
        /* @__PURE__ */ u$7("path", { d: "M31 13 L 35 9 L 39 13 L 35 17 Z", fill: "#F4A6A4" }),
        /* @__PURE__ */ u$7("path", { d: "M31 13 L 35 17", stroke: "#2A2A2A", strokeWidth: sw(2) })
      ]
    }
  );
});
PencilIcon.displayName = "PencilIcon";
var PlusIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "24", cy: "24", r: "17", fill: "#E9C46A" }),
        /* @__PURE__ */ u$7("path", { d: "M24 15 L 24 33", stroke: "#2A2A2A", strokeWidth: sw(4.5) }),
        /* @__PURE__ */ u$7("path", { d: "M15 24 L 33 24", stroke: "#2A2A2A", strokeWidth: sw(4.5) })
      ]
    }
  );
});
PlusIcon.displayName = "PlusIcon";
var RefreshIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("path", { d: "M11 16.5 A 15 15 0 0 1 37 16.5", fill: "none", stroke: "#2A9D8F", strokeWidth: sw(4.5) }),
        /* @__PURE__ */ u$7("path", { d: "M40.7 23 L33 18.8 L41 14.2 Z", fill: "#E76F51", strokeWidth: sw(3) }),
        /* @__PURE__ */ u$7("path", { d: "M37 31.5 A 15 15 0 0 1 11 31.5", fill: "none", stroke: "#2A9D8F", strokeWidth: sw(4.5) }),
        /* @__PURE__ */ u$7("path", { d: "M7.3 25 L15 29.2 L7 33.8 Z", fill: "#E76F51", strokeWidth: sw(3) })
      ]
    }
  );
});
RefreshIcon.displayName = "RefreshIcon";
var SearchIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "20", cy: "20", r: "12", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("circle", { cx: "20", cy: "20", r: "6", fill: "#FFFFFF" }),
        /* @__PURE__ */ u$7("path", { d: "M30 30 L42 42", stroke: "#2A2A2A", strokeWidth: sw(4.5) })
      ]
    }
  );
});
SearchIcon.displayName = "SearchIcon";
var ShareIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("circle", { cx: "13", cy: "24", r: "5.5", fill: "#E76F51" }),
        /* @__PURE__ */ u$7("circle", { cx: "33", cy: "11", r: "5.5", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("circle", { cx: "33", cy: "37", r: "5.5", fill: "#E9C46A" }),
        /* @__PURE__ */ u$7("path", { d: "M17.5 21.5 L 28.5 14", stroke: "#2A2A2A", strokeWidth: sw(2.5) }),
        /* @__PURE__ */ u$7("path", { d: "M17.5 26.5 L 28.5 34", stroke: "#2A2A2A", strokeWidth: sw(2.5) })
      ]
    }
  );
});
ShareIcon.displayName = "ShareIcon";
var SlidersIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("line", { x1: "6", y1: "15", x2: "42", y2: "15", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("line", { x1: "6", y1: "24", x2: "42", y2: "24", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("line", { x1: "6", y1: "33", x2: "42", y2: "33", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("circle", { cx: "16", cy: "15", r: "4.6", fill: "#E76F51" }),
        /* @__PURE__ */ u$7("circle", { cx: "32", cy: "24", r: "4.6", fill: "#2A9D8F" }),
        /* @__PURE__ */ u$7("circle", { cx: "20", cy: "33", r: "4.6", fill: "#E9C46A" })
      ]
    }
  );
});
SlidersIcon.displayName = "SlidersIcon";
var StarIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("path", { d: "M24 6 L29 18 L42 19 L32 28 L35 41 L24 34 L13 41 L16 28 L6 19 L19 18 Z", fill: "#E9C46A" }),
        /* @__PURE__ */ u$7("circle", { cx: "20", cy: "22", r: "1.3", fill: "#2A2A2A" }),
        /* @__PURE__ */ u$7("circle", { cx: "28", cy: "22", r: "1.3", fill: "#2A2A2A" })
      ]
    }
  );
});
StarIcon.displayName = "StarIcon";
var TrashIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("path", { d: "M10 16 L38 16 L36 42 L12 42 Z", fill: "#E76F51" }),
        /* @__PURE__ */ u$7("path", { d: "M18 16 L18 10 L30 10 L30 16", fill: "#F4A6A4" }),
        /* @__PURE__ */ u$7("path", { d: "M6 16 L42 16", stroke: "#2A2A2A", strokeWidth: sw(3.5) }),
        /* @__PURE__ */ u$7("path", { d: "M19 22 L19 36", stroke: "#2A2A2A", strokeWidth: sw(2.5) }),
        /* @__PURE__ */ u$7("path", { d: "M29 22 L29 36", stroke: "#2A2A2A", strokeWidth: sw(2.5) })
      ]
    }
  );
});
TrashIcon.displayName = "TrashIcon";
var UploadIcon = k$7((props, ref) => {
  const labelled = Boolean(props.title || props["aria-label"] || props.role);
  const sw = scaledStroke(props.strokeWidth);
  return /* @__PURE__ */ u$7(
    "svg",
    {
      ref,
      viewBox: "0 0 48 48",
      xmlns: "http://www.w3.org/2000/svg",
      fill: "none",
      strokeLinecap: "round",
      strokeLinejoin: "round",
      role: props.title ? "img" : void 0,
      "aria-hidden": labelled ? void 0 : true,
      ...normalizeIconProps(props),
      children: [
        props.title ? /* @__PURE__ */ u$7("title", { children: props.title }) : null,
        /* @__PURE__ */ u$7("path", { d: "M24 16 L24 40", stroke: "#2A2A2A", strokeWidth: sw(4) }),
        /* @__PURE__ */ u$7("path", { d: "M14 24 L24 14 L34 24", fill: "#E76F51" }),
        /* @__PURE__ */ u$7("rect", { x: "8", y: "38", width: "32", height: "6", rx: "2", fill: "#2A9D8F" })
      ]
    }
  );
});
UploadIcon.displayName = "UploadIcon";
const ICONS = {
  "alert": AlertCircleIcon,
  "clock": ClockIcon,
  "close": CloseIcon,
  "columns": SlidersIcon,
  "copy": CopyIcon,
  "download": DownloadIcon,
  "drag": MenuIcon,
  "edit": PencilIcon,
  "globe": GlobeIcon,
  "more": EllipsisIcon,
  "plus": PlusIcon,
  "random": RefreshIcon,
  "search": SearchIcon,
  "share": ShareIcon,
  "star": StarIcon,
  "system": MonitorIcon,
  "trash": TrashIcon,
  "upload": UploadIcon
};
function Icon(props) {
  const Component = ICONS[props.name];
  return /* @__PURE__ */ u$7("span", { class: "dm-icon" + (props.class ? " " + props.class : ""), "data-icon": props.name, "aria-hidden": "true", children: /* @__PURE__ */ u$7(Component, { size: props.size || 18, color: "currentColor", fill: props.fill }) });
}
const VIEWPORT_MARGIN = 8;
function Popover(props) {
  const [open, setOpen] = d$b(false);
  const [position, setPosition] = d$b(null);
  const rootRef = T$6(null);
  const triggerRef = T$6(null);
  const panelRef = T$6(null);
  F$3(function() {
    if (!open) {
      setPosition(null);
      return;
    }
    const trigger = triggerRef.current;
    const panel = panelRef.current;
    if (!trigger || !panel) return;
    const triggerRect = trigger.getBoundingClientRect();
    const panelRect = panel.getBoundingClientRect();
    const spaceBelow = window.innerHeight - triggerRect.bottom;
    const top = spaceBelow < panelRect.height + VIEWPORT_MARGIN && triggerRect.top > panelRect.height + VIEWPORT_MARGIN ? triggerRect.top - panelRect.height - 6 : triggerRect.bottom + 6;
    const left = Math.max(VIEWPORT_MARGIN, Math.min(triggerRect.right - panelRect.width, window.innerWidth - panelRect.width - VIEWPORT_MARGIN));
    setPosition({ top, left });
  }, [open]);
  A$6(function() {
    if (!open) return;
    function handlePointerDown(event) {
      if (rootRef.current && !rootRef.current.contains(event.target)) setOpen(false);
    }
    function handleViewportChange(event) {
      if (panelRef.current && event.target instanceof Node && panelRef.current.contains(event.target)) return;
      setOpen(false);
    }
    document.addEventListener("pointerdown", handlePointerDown);
    window.addEventListener("resize", handleViewportChange);
    document.addEventListener("scroll", handleViewportChange, true);
    return function() {
      document.removeEventListener("pointerdown", handlePointerDown);
      window.removeEventListener("resize", handleViewportChange);
      document.removeEventListener("scroll", handleViewportChange, true);
    };
  }, [open]);
  function close() {
    setOpen(false);
    triggerRef.current?.focus();
  }
  return /* @__PURE__ */ u$7(
    "div",
    {
      ref: rootRef,
      class: "dm-popover-root",
      onClick: function(event) {
        event.stopPropagation();
      },
      onKeyDown: function(event) {
        if (event.key !== "Escape" || !open) return;
        event.stopPropagation();
        close();
      },
      children: [
        /* @__PURE__ */ u$7(
          "button",
          {
            ref: triggerRef,
            type: "button",
            class: props.triggerClass || "dm-ghost-btn",
            "aria-label": props.label,
            title: props.label,
            "aria-expanded": open,
            onClick: function() {
              setOpen(!open);
            },
            children: props.trigger
          }
        ),
        open ? /* @__PURE__ */ u$7(
          "div",
          {
            ref: panelRef,
            class: "dm-popover",
            style: position ? { top: position.top + "px", left: position.left + "px" } : { visibility: "hidden" },
            children: props.children(close)
          }
        ) : null
      ]
    }
  );
}
function ColumnPicker(props) {
  const options = DISPLAY_FIELD_ORDER.map(function(fieldKey) {
    const checked = props.columns.includes(fieldKey);
    return { label: getFieldLabel(fieldKey), value: fieldKey, disabled: checked && props.columns.length === 1 };
  });
  return /* @__PURE__ */ u$7(
    Popover,
    {
      label: "选择显示的列",
      trigger: /* @__PURE__ */ u$7(M$3, { children: [
        /* @__PURE__ */ u$7(Icon, { name: "columns" }),
        "列"
      ] }),
      children: function() {
        return /* @__PURE__ */ u$7("div", { class: "dm-column-picker", children: [
          /* @__PURE__ */ u$7("div", { class: "dm-popover-title", children: "显示的列" }),
          /* @__PURE__ */ u$7(
            w$5,
            {
              className: "dm-check-list",
              size: "small",
              direction: "vertical",
              options,
              value: props.columns,
              onChange: function(values) {
                const toggled = DISPLAY_FIELD_ORDER.find(function(fieldKey) {
                  return values.includes(fieldKey) !== props.columns.includes(fieldKey);
                });
                if (toggled) props.onChange(toggleColumn(props.columns, toggled));
              }
            }
          ),
          /* @__PURE__ */ u$7("div", { class: "dm-popover-foot", children: /* @__PURE__ */ u$7(h$7, { type: "link", size: "small", onClick: function() {
            props.onChange(props.defaultColumns.slice());
          }, children: "恢复默认" }) })
        ] });
      }
    }
  );
}
function Dialog(props) {
  return /* @__PURE__ */ u$7(
    J$1,
    {
      open: true,
      title: props.title,
      width: props.wide ? 640 : 480,
      typewriter: false,
      className: "dm-dialog",
      onClose: props.onClose,
      footer: props.footer ? /* @__PURE__ */ u$7("div", { class: "dm-dialog-foot", children: props.footer }) : null,
      children: [
        props.description ? /* @__PURE__ */ u$7("p", { class: "dm-dialog-desc", children: props.description }) : null,
        props.children ? /* @__PURE__ */ u$7("div", { class: "dm-dialog-body", children: props.children }) : null
      ]
    }
  );
}
function CopyToSitesDialog(props) {
  const [sites, setSites] = d$b(null);
  const [selected, setSelected] = d$b([]);
  const [filter, setFilter] = d$b("");
  const [manualInput, setManualInput] = d$b("");
  const [manualError, setManualError] = d$b("");
  const [submitting, setSubmitting] = d$b(false);
  A$6(function() {
    void listScopeSummaries().then(function(summaries) {
      setSites(buildCopyTargets(summaries, props.systems, props.scope));
    }, function() {
      setSites(buildCopyTargets([], props.systems, props.scope));
    });
  }, [props.scope]);
  const keyword = filter.trim().toLowerCase();
  const visibleSites = (sites || []).filter(function(site) {
    return !keyword || site.scope.includes(keyword) || formatScopeLabel(site.scope, props.systems).toLowerCase().includes(keyword);
  });
  function addManualSite() {
    const parsed = parseScopeInput(manualInput, props.scope, props.systems);
    if (parsed.error) {
      setManualError(parsed.error);
      return;
    }
    setSites(function(current) {
      const list = current || [];
      return list.some(function(site) {
        return site.scope === parsed.scope;
      }) ? list : list.concat({ favorites: 0, history: 0, scope: parsed.scope });
    });
    setSelected(function(current) {
      return current.includes(parsed.scope) ? current : current.concat(parsed.scope);
    });
    setFilter("");
    setManualInput("");
    setManualError("");
  }
  async function submit() {
    if (!selected.length || submitting) return;
    setSubmitting(true);
    try {
      await props.onConfirm(selected);
    } finally {
      setSubmitting(false);
    }
  }
  return /* @__PURE__ */ u$7(
    Dialog,
    {
      title: "复制「" + props.title + "」到其他站点",
      description: "将写入目标站点的常用数据；目标站点已有相同数据时会跳过。",
      onClose: props.onClose,
      footer: /* @__PURE__ */ u$7(M$3, { children: [
        /* @__PURE__ */ u$7(h$7, { onClick: props.onClose, children: "取消" }),
        /* @__PURE__ */ u$7(h$7, { type: "primary", disabled: !selected.length || submitting, onClick: function() {
          void submit();
        }, children: selected.length ? "复制到 " + selected.length + " 个站点" : "选择目标站点" })
      ] }),
      children: /* @__PURE__ */ u$7("div", { class: "dm-site-picker", children: [
        /* @__PURE__ */ u$7(
          O$2,
          {
            type: "search",
            size: "small",
            className: "dm-search",
            shadow: true,
            value: filter,
            placeholder: "筛选站点",
            "aria-label": "筛选站点",
            prefix: /* @__PURE__ */ u$7(Icon, { name: "search", class: "dm-search-icon" }),
            allowClear: true,
            clearAriaLabel: "清空筛选",
            onClear: function() {
              setFilter("");
            },
            onChange: function(event) {
              setFilter(event.currentTarget.value);
            }
          }
        ),
        /* @__PURE__ */ u$7("div", { class: "dm-site-list", role: "group", "aria-label": "目标站点", children: [
          sites === null ? /* @__PURE__ */ u$7("p", { class: "dm-site-empty", children: "正在读取站点…" }) : null,
          sites !== null && !visibleSites.length ? /* @__PURE__ */ u$7("p", { class: "dm-site-empty", children: sites.length ? "没有匹配的站点" : "还没有其他站点的数据，可在下方手动添加。" }) : null,
          visibleSites.length ? /* @__PURE__ */ u$7(
            w$5,
            {
              className: "dm-check-list",
              direction: "vertical",
              value: selected,
              options: visibleSites.map(function(site) {
                return {
                  value: site.scope,
                  label: /* @__PURE__ */ u$7("span", { class: "dm-site-option", title: site.scope, children: [
                    /* @__PURE__ */ u$7("span", { class: "dm-site-option-name", children: formatScopeLabel(site.scope, props.systems) }),
                    /* @__PURE__ */ u$7("span", { class: "dm-site-option-meta", children: [
                      "常用 ",
                      site.favorites,
                      " · 记录 ",
                      site.history
                    ] })
                  ] })
                };
              }),
              onChange: function(values) {
                setSelected(values.map(String));
              }
            }
          ) : null
        ] }),
        /* @__PURE__ */ u$7("div", { class: "dm-form-field", children: [
          /* @__PURE__ */ u$7("span", { class: "dm-form-label", children: "其他站点" }),
          /* @__PURE__ */ u$7("div", { class: "dm-inline-form", children: [
            /* @__PURE__ */ u$7(
              O$2,
              {
                className: "dm-field-input",
                shadow: true,
                size: "small",
                status: manualError ? "warning" : void 0,
                value: manualInput,
                placeholder: "输入域名或粘贴网址",
                "aria-label": "输入其他站点",
                "aria-describedby": manualError ? "dm-manual-site-error" : void 0,
                onChange: function(event) {
                  setManualInput(event.currentTarget.value);
                  setManualError("");
                },
                onKeyDown: function(event) {
                  if (event.key !== "Enter") return;
                  event.preventDefault();
                  addManualSite();
                }
              }
            ),
            /* @__PURE__ */ u$7(h$7, { size: "small", icon: /* @__PURE__ */ u$7(Icon, { name: "plus" }), onClick: addManualSite, children: "添加" })
          ] }),
          manualError ? /* @__PURE__ */ u$7("span", { id: "dm-manual-site-error", class: "dm-field-warning", children: [
            /* @__PURE__ */ u$7(Icon, { name: "alert" }),
            manualError
          ] }) : null
        ] })
      ] })
    }
  );
}
function DeleteSystemDialog(props) {
  const targets = getDeleteTargets(props.system);
  const [selected, setSelected] = d$b(targets[0]?.scope || "");
  const [submitting, setSubmitting] = d$b(false);
  async function submit() {
    if (!selected || submitting) return;
    setSubmitting(true);
    try {
      await props.onConfirm(selected);
    } finally {
      setSubmitting(false);
    }
  }
  return /* @__PURE__ */ u$7(
    Dialog,
    {
      title: "删除系统「" + (props.system.name || "未命名系统") + "」",
      description: "系统记录将被删除，它的常用数据、生成记录、字段标注和开关会退回到下面选中的站点，之后可继续使用或手动清理。",
      onClose: props.onClose,
      footer: /* @__PURE__ */ u$7(M$3, { children: [
        /* @__PURE__ */ u$7(h$7, { onClick: props.onClose, children: "取消" }),
        /* @__PURE__ */ u$7(h$7, { type: "primary", danger: true, disabled: !selected || submitting, onClick: function() {
          void submit();
        }, children: "删除系统" })
      ] }),
      children: /* @__PURE__ */ u$7("div", { class: "dm-radio-list", children: /* @__PURE__ */ u$7(
        S$1,
        {
          direction: "vertical",
          value: selected,
          options: targets.map(function(target) {
            return {
              value: target.scope,
              label: /* @__PURE__ */ u$7("span", { class: "dm-site-option", title: target.scope, children: [
                /* @__PURE__ */ u$7("span", { class: "dm-site-option-name", children: target.label }),
                /* @__PURE__ */ u$7("span", { class: "dm-site-option-meta", children: "退回此站点" })
              ] })
            };
          }),
          onChange: function(value) {
            setSelected(String(value));
          }
        }
      ) })
    }
  );
}
function EmptyState(props) {
  return /* @__PURE__ */ u$7(i$7, { type: "dashed", className: "dm-empty-state", children: [
    /* @__PURE__ */ u$7("span", { class: "dm-empty-icon", children: /* @__PURE__ */ u$7(Icon, { name: props.icon, size: 32 }) }),
    /* @__PURE__ */ u$7("h2", { children: props.title }),
    /* @__PURE__ */ u$7("p", { children: props.description }),
    props.children
  ] });
}
function checkWith(validator, message) {
  return function(value, api) {
    const validate = api[validator];
    if (typeof validate !== "function") return "";
    return validate(value) ? "" : message;
  };
}
function checkPattern(pattern, message) {
  return function(value) {
    return pattern.test(value) ? "" : message;
  };
}
const RULES = {
  bankCard: checkWith("validateBankCardNumber", "银行卡号应为 16–19 位数字且通过 Luhn 校验"),
  creditCode: checkWith("validateUnifiedSocialCreditCode", "统一社会信用代码格式或校验位不正确"),
  email: checkPattern(/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "邮箱格式不正确"),
  idNumber: checkWith("validateChineseIdNumber", "身份证号格式、出生日期或校验位不正确"),
  landline: checkPattern(/^0\d{2,3}-?\d{7,8}$/, "固定电话应形如 021-68881234"),
  mobile: checkPattern(/^1[3-9]\d{9}$/, "手机号应为以 1 开头的 11 位数字"),
  postalCode: checkPattern(/^\d{6}$/, "邮政编码应为 6 位数字")
};
function getFieldWarning(fieldKey, value, api) {
  const trimmed = String(value || "").trim();
  if (!trimmed) return "";
  const rule = RULES[fieldKey];
  return rule ? rule(trimmed, api) : "";
}
function getGeneratorsApi() {
  return typeof window !== "undefined" && window.ChromeTestDataGenerators || {};
}
function generateFieldValue(fieldKey, api = getGeneratorsApi()) {
  return typeof api.generateFieldValue === "function" ? String(api.generateFieldValue(fieldKey) || "") : "";
}
function generateRandomProfile(api = getGeneratorsApi()) {
  return normalizeProfile(Object.fromEntries(FIELD_KEYS.map(function(fieldKey) {
    return [fieldKey, generateFieldValue(fieldKey, api)];
  })));
}
function IconButton(props) {
  return /* @__PURE__ */ u$7(
    h$7,
    {
      type: "text",
      size: "small",
      className: "dm-icon-btn" + (props.tone ? " is-" + props.tone : ""),
      "aria-label": props.label,
      title: props.label,
      disabled: props.disabled,
      icon: /* @__PURE__ */ u$7(Icon, { name: props.icon, fill: props.tone === "accent" && props.icon === "star" ? "#f5c31c" : void 0 }),
      onClick: function(event) {
        event.stopPropagation();
        props.onClick();
      }
    }
  );
}
function DrawerShell(props) {
  return /* @__PURE__ */ u$7("aside", { class: "dm-drawer", "aria-label": props.eyebrow + "详情", children: [
    /* @__PURE__ */ u$7("header", { class: "dm-drawer-head", children: [
      /* @__PURE__ */ u$7("div", { class: "dm-drawer-heading", children: [
        /* @__PURE__ */ u$7("span", { class: "dm-drawer-eyebrow", children: [
          props.eyebrow,
          props.badge ? /* @__PURE__ */ u$7(v, { size: "small", color: "app-yellow", className: "dm-badge", children: props.badge }) : null
        ] }),
        /* @__PURE__ */ u$7("h2", { class: "dm-drawer-title", title: props.title, children: props.title }),
        props.subtitle ? /* @__PURE__ */ u$7("p", { class: "dm-drawer-subtitle", children: props.subtitle }) : null
      ] }),
      /* @__PURE__ */ u$7(IconButton, { icon: "close", label: "关闭详情", onClick: props.onClose })
    ] }),
    /* @__PURE__ */ u$7("div", { class: "dm-drawer-body", children: props.children }),
    props.footer ? /* @__PURE__ */ u$7("footer", { class: "dm-drawer-foot", children: props.footer }) : null
  ] });
}
function ProfileDetails(props) {
  return /* @__PURE__ */ u$7(M$3, { children: FIELD_GROUPS.map(function(group) {
    return /* @__PURE__ */ u$7("section", { class: "dm-detail-group", children: [
      /* @__PURE__ */ u$7("h3", { class: "dm-detail-group-title", children: group.title }),
      /* @__PURE__ */ u$7("dl", { class: "dm-detail-list", children: group.fields.map(function(fieldKey) {
        const value = props.profile[fieldKey];
        return /* @__PURE__ */ u$7("div", { class: "dm-detail-row", children: [
          /* @__PURE__ */ u$7("dt", { children: getFieldLabel(fieldKey) }),
          /* @__PURE__ */ u$7("dd", { children: value ? /* @__PURE__ */ u$7(
            "button",
            {
              type: "button",
              class: "dm-detail-value" + (isMonospaceField(fieldKey) ? " is-mono" : ""),
              title: "点击复制",
              onClick: function() {
                props.onCopyField(fieldKey, value);
              },
              children: [
                /* @__PURE__ */ u$7("span", { children: value }),
                /* @__PURE__ */ u$7(Icon, { name: "copy", class: "dm-copy-cell-icon" })
              ]
            }
          ) : /* @__PURE__ */ u$7("span", { class: "dm-cell-empty", children: "—" }) })
        ] }, fieldKey);
      }) })
    ] }, group.title);
  }) });
}
const NOTE_MAX_LENGTH = 120;
const NAME_MAX_LENGTH$1 = 40;
function createInitialDraft(entry) {
  return {
    name: entry ? getCustomFavoriteName(entry.name) : "",
    note: entry ? entry.note : "",
    profile: normalizeProfile(entry ? entry.profile : void 0)
  };
}
function isSameDraft(left, right) {
  return left.name.trim() === right.name.trim() && left.note.trim() === right.note.trim() && isSameProfile(normalizeProfile(left.profile), normalizeProfile(right.profile));
}
function FavoriteEditor(props) {
  const initialDraft = b$9(function() {
    return createInitialDraft(props.entry);
  }, [props.entry ? props.entry.id : ""]);
  const [draft, setDraft] = d$b(initialDraft);
  const [duplicate, setDuplicate] = d$b(null);
  const [saving, setSaving] = d$b(false);
  const formRef = T$6(null);
  const bannerRef = T$6(null);
  const generatorsApi = getGeneratorsApi();
  const canGenerate = typeof generatorsApi.generateFieldValue === "function";
  const dirty = !isSameDraft(draft, initialDraft);
  const hasValue = FIELD_KEYS.some(function(fieldKey) {
    return draft.profile[fieldKey].trim() !== "";
  });
  const formId = "dm-favorite-editor";
  F$3(function() {
    props.onDirtyChange(dirty);
  }, [dirty]);
  A$6(function() {
    return function() {
      props.onDirtyChange(false);
    };
  }, []);
  A$6(function() {
    formRef.current?.querySelector("input")?.focus();
  }, []);
  A$6(function() {
    if (duplicate) bannerRef.current?.scrollIntoView({ block: "nearest", behavior: "smooth" });
  }, [duplicate]);
  A$6(function() {
    function handleKeydown(event) {
      if (event.key.toLowerCase() !== "s" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
    document.addEventListener("keydown", handleKeydown);
    return function() {
      document.removeEventListener("keydown", handleKeydown);
    };
  }, []);
  function updateDraft(patch) {
    setDuplicate(null);
    setDraft(function(current) {
      return { ...current, ...patch };
    });
  }
  function updateField(fieldKey, value) {
    setDuplicate(null);
    setDraft(function(current) {
      return { ...current, profile: { ...current.profile, [fieldKey]: value } };
    });
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (!hasValue || saving) return;
    const profile = normalizeProfile(Object.fromEntries(FIELD_KEYS.map(function(fieldKey) {
      return [fieldKey, draft.profile[fieldKey].trim()];
    })));
    const existing = props.favorites.find(function(entry) {
      return (!props.entry || entry.id !== props.entry.id) && isSameProfile(entry.profile, profile);
    });
    if (existing) {
      setDuplicate(existing);
      return;
    }
    setSaving(true);
    try {
      await props.onSave({ name: draft.name.trim() || DEFAULT_FAVORITE_NAME, note: draft.note.trim(), profile });
    } finally {
      setSaving(false);
    }
  }
  return /* @__PURE__ */ u$7(
    DrawerShell,
    {
      eyebrow: props.entry ? "编辑常用数据" : "新增常用数据",
      title: props.entry ? getFavoriteTitle(props.entry) : "新的常用数据",
      subtitle: props.entry ? "" : "仅保存到当前站点，格式问题只做提示，不影响保存。",
      onClose: props.onCancel,
      footer: /* @__PURE__ */ u$7(M$3, { children: [
        /* @__PURE__ */ u$7("span", { class: "dm-drawer-foot-hint", children: hasValue ? "⌘/Ctrl + S 保存" : "至少填写一个字段" }),
        /* @__PURE__ */ u$7("span", { class: "dm-drawer-foot-spacer" }),
        /* @__PURE__ */ u$7(h$7, { onClick: props.onCancel, children: "取消" }),
        /* @__PURE__ */ u$7(h$7, { type: "primary", htmlType: "submit", form: formId, disabled: !hasValue || saving, children: "保存" })
      ] }),
      children: /* @__PURE__ */ u$7(
        "form",
        {
          id: formId,
          ref: formRef,
          class: "dm-editor",
          onSubmit: function(event) {
            void handleSubmit(event);
          },
          children: [
            props.entry && props.liveEntry === null ? /* @__PURE__ */ u$7("div", { class: "dm-banner is-warning", role: "status", children: [
              /* @__PURE__ */ u$7(Icon, { name: "alert" }),
              /* @__PURE__ */ u$7("span", { class: "dm-banner-text", children: "这组数据已在其他页面被删除，保存后将重新创建。" })
            ] }) : null,
            props.entry && props.liveEntry && props.liveEntry.updatedAt !== props.entry.updatedAt ? /* @__PURE__ */ u$7("div", { class: "dm-banner is-info", role: "status", children: [
              /* @__PURE__ */ u$7(Icon, { name: "alert" }),
              /* @__PURE__ */ u$7("span", { class: "dm-banner-text", children: "这组数据已在其他页面更新，保存将覆盖那次修改。" }),
              props.onLoadLatest ? /* @__PURE__ */ u$7(h$7, { type: "link", size: "small", onClick: props.onLoadLatest, children: "载入最新" }) : null
            ] }) : null,
            duplicate ? /* @__PURE__ */ u$7("div", { ref: bannerRef, class: "dm-banner is-warning", role: "alert", children: [
              /* @__PURE__ */ u$7(Icon, { name: "alert" }),
              /* @__PURE__ */ u$7("span", { class: "dm-banner-text", children: [
                "已存在相同数据「",
                getFavoriteTitle(duplicate),
                "」，未重复保存。"
              ] }),
              /* @__PURE__ */ u$7(h$7, { type: "link", size: "small", onClick: function() {
                props.onShowExisting(duplicate.id);
              }, children: "查看" })
            ] }) : null,
            /* @__PURE__ */ u$7("section", { class: "dm-detail-group", children: [
              /* @__PURE__ */ u$7("h3", { class: "dm-detail-group-title", children: "基本信息" }),
              /* @__PURE__ */ u$7("label", { class: "dm-form-field", children: [
                /* @__PURE__ */ u$7("span", { class: "dm-form-label", children: "名称" }),
                /* @__PURE__ */ u$7(
                  O$2,
                  {
                    className: "dm-field-input",
                    shadow: true,
                    type: "text",
                    maxLength: NAME_MAX_LENGTH$1,
                    value: draft.name,
                    placeholder: "如：主账号；留空则显示姓名",
                    onChange: function(event) {
                      updateDraft({ name: event.currentTarget.value });
                    }
                  }
                )
              ] }),
              /* @__PURE__ */ u$7("label", { class: "dm-form-field", children: [
                /* @__PURE__ */ u$7("span", { class: "dm-form-label", children: "备注" }),
                /* @__PURE__ */ u$7(
                  "textarea",
                  {
                    class: "dm-input dm-textarea",
                    rows: 2,
                    maxLength: NOTE_MAX_LENGTH,
                    value: draft.note,
                    placeholder: "记录这组数据的用途",
                    onInput: function(event) {
                      updateDraft({ note: event.currentTarget.value });
                    }
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u$7("div", { class: "dm-editor-tools", children: [
              /* @__PURE__ */ u$7("span", { class: "dm-detail-group-title", children: "字段" }),
              canGenerate ? /* @__PURE__ */ u$7(h$7, { type: "dashed", size: "small", icon: /* @__PURE__ */ u$7(Icon, { name: "random" }), onClick: function() {
                updateDraft({ profile: generateRandomProfile(generatorsApi) });
              }, children: "整组随机生成" }) : null
            ] }),
            FIELD_GROUPS.map(function(group) {
              return /* @__PURE__ */ u$7("section", { class: "dm-detail-group is-compact", children: [
                /* @__PURE__ */ u$7("h3", { class: "dm-detail-group-title", children: group.title }),
                group.fields.map(function(fieldKey) {
                  const value = draft.profile[fieldKey];
                  const warning = getFieldWarning(fieldKey, value, generatorsApi);
                  const warningId = "dm-warning-" + fieldKey;
                  return /* @__PURE__ */ u$7("div", { class: "dm-form-field", children: [
                    /* @__PURE__ */ u$7("label", { class: "dm-form-label", for: "dm-field-" + fieldKey, children: getFieldLabel(fieldKey) }),
                    /* @__PURE__ */ u$7(
                      O$2,
                      {
                        className: "dm-field-input",
                        shadow: true,
                        id: "dm-field-" + fieldKey,
                        type: "text",
                        status: warning ? "warning" : void 0,
                        value,
                        placeholder: "填写" + getFieldLabel(fieldKey),
                        "aria-describedby": warning ? warningId : void 0,
                        onChange: function(event) {
                          updateField(fieldKey, event.currentTarget.value);
                        },
                        suffix: canGenerate ? /* @__PURE__ */ u$7(
                          "button",
                          {
                            type: "button",
                            class: "dm-input-addon",
                            "aria-label": "随机生成" + getFieldLabel(fieldKey),
                            title: "随机生成" + getFieldLabel(fieldKey),
                            onClick: function() {
                              updateField(fieldKey, generateFieldValue(fieldKey, generatorsApi));
                            },
                            children: /* @__PURE__ */ u$7(Icon, { name: "random" })
                          }
                        ) : null
                      }
                    ),
                    warning ? /* @__PURE__ */ u$7("span", { id: warningId, class: "dm-field-warning", children: [
                      /* @__PURE__ */ u$7(Icon, { name: "alert" }),
                      warning
                    ] }) : null
                  ] }, fieldKey);
                })
              ] }, group.title);
            })
          ]
        }
      )
    }
  );
}
function Highlight(props) {
  return /* @__PURE__ */ u$7(M$3, { children: splitHighlight(props.text, props.query).map(function(segment, index) {
    return segment.match ? /* @__PURE__ */ u$7("mark", { class: "dm-mark", children: segment.text }, index) : segment.text;
  }) });
}
function FieldCell(props) {
  if (!props.value) return /* @__PURE__ */ u$7("span", { class: "dm-cell-empty", children: "—" });
  return /* @__PURE__ */ u$7(
    "button",
    {
      type: "button",
      class: "dm-copy-cell" + (isMonospaceField(props.fieldKey) ? " is-mono" : ""),
      title: props.value + "（点击复制）",
      onClick: function(event) {
        event.stopPropagation();
        props.onCopy(props.fieldKey, props.value);
      },
      children: [
        /* @__PURE__ */ u$7("span", { class: "dm-copy-cell-text", children: /* @__PURE__ */ u$7(Highlight, { text: props.value, query: props.query }) }),
        /* @__PURE__ */ u$7(Icon, { name: "copy", class: "dm-copy-cell-icon" })
      ]
    }
  );
}
function MoreMenu(props) {
  return /* @__PURE__ */ u$7(Popover, { label: props.label, triggerClass: "dm-icon-btn", trigger: /* @__PURE__ */ u$7(Icon, { name: "more" }), children: function(close) {
    return /* @__PURE__ */ u$7("div", { class: "dm-menu", role: "menu", children: props.items.map(function(item) {
      return /* @__PURE__ */ u$7(
        "button",
        {
          type: "button",
          role: "menuitem",
          class: "dm-menu-item" + (item.danger ? " is-danger" : ""),
          onClick: function() {
            close();
            item.onSelect();
          },
          children: [
            /* @__PURE__ */ u$7(Icon, { name: item.icon }),
            item.label
          ]
        },
        item.label
      );
    }) });
  } });
}
function FavoritesTable(props) {
  const [dragOrder, setDragOrder] = d$b(null);
  const draggedIdRef = T$6(null);
  const pendingFocusIdRef = T$6(null);
  const tableRef = T$6(null);
  const entriesById = new Map(props.entries.map(function(entry) {
    return [entry.id, entry];
  }));
  const orderedEntries = (dragOrder || props.entries.map(function(entry) {
    return entry.id;
  })).map(function(id) {
    return entriesById.get(id);
  }).filter(function(entry) {
    return !!entry;
  });
  A$6(function() {
    const focusId = pendingFocusIdRef.current;
    if (!focusId) return;
    pendingFocusIdRef.current = null;
    tableRef.current?.querySelector('.dm-drag-handle[data-id="' + CSS.escape(focusId) + '"]')?.focus();
  }, [props.entries]);
  function finishDrag(commit) {
    const order = dragOrder;
    draggedIdRef.current = null;
    setDragOrder(null);
    if (commit && order) props.onReorder(order);
  }
  return /* @__PURE__ */ u$7("div", { class: "dm-table-shell", children: /* @__PURE__ */ u$7("table", { ref: tableRef, class: "dm-table dm-favorites-table", children: [
    /* @__PURE__ */ u$7("thead", { children: /* @__PURE__ */ u$7("tr", { children: [
      /* @__PURE__ */ u$7("th", { class: "dm-col-handle", "aria-label": "排序" }),
      /* @__PURE__ */ u$7("th", { children: "名称" }),
      props.columns.map(function(fieldKey) {
        return /* @__PURE__ */ u$7("th", { children: getFieldLabel(fieldKey) }, fieldKey);
      }),
      /* @__PURE__ */ u$7("th", { class: "dm-col-actions", children: "操作" })
    ] }) }),
    /* @__PURE__ */ u$7(
      "tbody",
      {
        onDragOver: function(event) {
          const draggedId = draggedIdRef.current;
          if (!draggedId) return;
          event.preventDefault();
          const row = event.target?.closest("tr[data-favorite-id]");
          const targetId = row?.getAttribute("data-favorite-id");
          if (!row || !targetId || targetId === draggedId) return;
          const rect = row.getBoundingClientRect();
          const placeBefore = event.clientY < rect.top + rect.height / 2;
          setDragOrder(function(current) {
            return moveId(current || orderedEntries.map(function(entry) {
              return entry.id;
            }), draggedId, targetId, placeBefore);
          });
        },
        onDrop: function(event) {
          if (!draggedIdRef.current) return;
          event.preventDefault();
          finishDrag(true);
        },
        children: orderedEntries.map(function(entry) {
          const customName = getCustomFavoriteName(entry.name);
          return /* @__PURE__ */ u$7(
            "tr",
            {
              "data-favorite-id": entry.id,
              tabIndex: 0,
              class: [
                "dm-row",
                props.selectedId === entry.id ? "is-selected" : "",
                dragOrder && draggedIdRef.current === entry.id ? "is-dragging" : ""
              ].join(" ").trim(),
              onClick: function() {
                props.onSelect(entry.id);
              },
              onKeyDown: function(event) {
                if (event.key === "Enter" && event.target === event.currentTarget) props.onSelect(entry.id);
              },
              children: [
                /* @__PURE__ */ u$7("td", { class: "dm-col-handle", children: /* @__PURE__ */ u$7(
                  "button",
                  {
                    type: "button",
                    class: "dm-drag-handle",
                    draggable: props.sortable,
                    disabled: !props.sortable,
                    "data-id": entry.id,
                    "aria-label": "拖动排序",
                    title: props.sortable ? "拖动排序（也可使用上下方向键）" : "搜索时不可排序",
                    onClick: function(event) {
                      event.stopPropagation();
                    },
                    onDragStart: function(event) {
                      draggedIdRef.current = entry.id;
                      setDragOrder(props.entries.map(function(item) {
                        return item.id;
                      }));
                      if (event.dataTransfer) {
                        event.dataTransfer.effectAllowed = "move";
                        event.dataTransfer.setData("text/plain", entry.id);
                      }
                    },
                    onDragEnd: function() {
                      if (draggedIdRef.current) finishDrag(false);
                    },
                    onKeyDown: function(event) {
                      if (event.key !== "ArrowUp" && event.key !== "ArrowDown") return;
                      const ids = props.entries.map(function(item) {
                        return item.id;
                      });
                      const next = shiftId(ids, entry.id, event.key === "ArrowUp" ? -1 : 1);
                      if (!next) return;
                      event.preventDefault();
                      pendingFocusIdRef.current = entry.id;
                      props.onReorder(next);
                    },
                    children: /* @__PURE__ */ u$7(Icon, { name: "drag" })
                  }
                ) }),
                /* @__PURE__ */ u$7("td", { children: /* @__PURE__ */ u$7("div", { class: "dm-title-cell", children: [
                  /* @__PURE__ */ u$7("span", { class: "dm-title-text" + (customName ? "" : " is-fallback"), children: /* @__PURE__ */ u$7(Highlight, { text: getFavoriteTitle(entry), query: props.query }) }),
                  entry.note ? /* @__PURE__ */ u$7("span", { class: "dm-title-note", title: entry.note, children: /* @__PURE__ */ u$7(Highlight, { text: entry.note, query: props.query }) }) : null
                ] }) }),
                props.columns.map(function(fieldKey) {
                  return /* @__PURE__ */ u$7("td", { children: /* @__PURE__ */ u$7(FieldCell, { fieldKey, value: entry.profile[fieldKey], query: props.query, onCopy: props.onCopyField }) }, fieldKey);
                }),
                /* @__PURE__ */ u$7("td", { class: "dm-col-actions", children: /* @__PURE__ */ u$7("div", { class: "dm-row-actions", children: [
                  /* @__PURE__ */ u$7(IconButton, { icon: "copy", label: "复制整组", onClick: function() {
                    props.onCopyAll(entry.id);
                  } }),
                  /* @__PURE__ */ u$7(IconButton, { icon: "edit", label: "编辑", onClick: function() {
                    props.onEdit(entry.id);
                  } }),
                  /* @__PURE__ */ u$7(
                    MoreMenu,
                    {
                      label: "更多操作",
                      items: [
                        { icon: "share", label: "复制到其他站点", onSelect: function() {
                          props.onCopyToSites(entry.id);
                        } },
                        { icon: "trash", label: "删除", danger: true, onSelect: function() {
                          props.onDelete(entry.id);
                        } }
                      ]
                    }
                  )
                ] }) })
              ]
            },
            entry.id
          );
        })
      }
    )
  ] }) });
}
const APP_LOGO_PATH = "assets/app-icons/icon-128.png";
function getLogoUrl() {
  return typeof chrome !== "undefined" && chrome.runtime?.getURL ? chrome.runtime.getURL(APP_LOGO_PATH) : "";
}
function Header(props) {
  const scopeLabel = props.scope ? formatScopeLabel(props.scope, props.systems) : "";
  return /* @__PURE__ */ u$7("header", { class: "dm-header", children: [
    /* @__PURE__ */ u$7("div", { class: "dm-header-brand", children: [
      /* @__PURE__ */ u$7("img", { class: "dm-header-logo", src: getLogoUrl(), alt: "" }),
      /* @__PURE__ */ u$7("h1", { class: "dm-header-title", children: /* @__PURE__ */ u$7(h, { size: "middle", color: "app-green", children: "数据管理" }) }),
      props.scope ? /* @__PURE__ */ u$7("span", { class: "dm-site-chip", title: "当前站点：" + scopeLabel, children: /* @__PURE__ */ u$7(v, { color: "app-teal", variant: "soft", children: [
        /* @__PURE__ */ u$7(Icon, { name: "globe", size: 16 }),
        /* @__PURE__ */ u$7("span", { class: "dm-site-chip-text", children: scopeLabel })
      ] }) }) : null
    ] }),
    /* @__PURE__ */ u$7("div", { class: "dm-header-actions", children: props.children })
  ] });
}
function HistoryTable(props) {
  return /* @__PURE__ */ u$7("div", { class: "dm-table-shell", children: /* @__PURE__ */ u$7("table", { class: "dm-table dm-history-table", children: [
    /* @__PURE__ */ u$7("thead", { children: /* @__PURE__ */ u$7("tr", { children: [
      /* @__PURE__ */ u$7("th", { children: "生成时间" }),
      props.columns.map(function(fieldKey) {
        return /* @__PURE__ */ u$7("th", { children: getFieldLabel(fieldKey) }, fieldKey);
      }),
      /* @__PURE__ */ u$7("th", { class: "dm-col-actions", children: "操作" })
    ] }) }),
    /* @__PURE__ */ u$7("tbody", { children: props.entries.map(function(entry) {
      return /* @__PURE__ */ u$7(
        "tr",
        {
          tabIndex: 0,
          class: "dm-row" + (props.selectedId === entry.id ? " is-selected" : "") + (props.freshIds.has(entry.id) ? " is-fresh" : ""),
          onClick: function() {
            props.onSelect(entry.id);
          },
          onKeyDown: function(event) {
            if (event.key === "Enter" && event.target === event.currentTarget) props.onSelect(entry.id);
          },
          children: [
            /* @__PURE__ */ u$7("td", { class: "dm-cell-time", children: [
              formatDisplayTime(entry.createdAt),
              props.favoritedIds.has(entry.id) ? /* @__PURE__ */ u$7(v, { size: "small", color: "app-yellow", className: "dm-badge", children: "已收藏" }) : null
            ] }),
            props.columns.map(function(fieldKey) {
              return /* @__PURE__ */ u$7("td", { children: /* @__PURE__ */ u$7(FieldCell, { fieldKey, value: entry.profile[fieldKey], query: props.query, onCopy: props.onCopyField }) }, fieldKey);
            }),
            /* @__PURE__ */ u$7("td", { class: "dm-col-actions", children: /* @__PURE__ */ u$7("div", { class: "dm-row-actions", children: [
              props.favoritedIds.has(entry.id) ? /* @__PURE__ */ u$7(IconButton, { icon: "star", label: "已收藏，查看常用数据", tone: "accent", onClick: function() {
                props.onFavorite(entry.id);
              } }) : /* @__PURE__ */ u$7(IconButton, { icon: "star", label: "收藏", onClick: function() {
                props.onFavorite(entry.id);
              } }),
              /* @__PURE__ */ u$7(IconButton, { icon: "copy", label: "复制整组", onClick: function() {
                props.onCopy(entry.id);
              } })
            ] }) })
          ]
        },
        entry.id
      );
    }) })
  ] }) });
}
const PREVIEW_LIMIT = 5;
function ImportDialog(props) {
  const [submitting, setSubmitting] = d$b(false);
  const count = props.toCreate.length;
  const description = count ? "将导入 " + count + " 条常用数据" + (props.duplicates ? "，" + props.duplicates + " 条与已有数据重复将跳过" : "") + "。" : "文件中的 " + props.duplicates + " 条数据都已存在，没有需要导入的新数据。";
  async function submit() {
    if (!count || submitting) return;
    setSubmitting(true);
    try {
      await props.onConfirm();
    } finally {
      setSubmitting(false);
    }
  }
  return /* @__PURE__ */ u$7(
    Dialog,
    {
      title: "导入常用数据",
      description,
      onClose: props.onClose,
      footer: count ? /* @__PURE__ */ u$7(M$3, { children: [
        /* @__PURE__ */ u$7(h$7, { onClick: props.onClose, children: "取消" }),
        /* @__PURE__ */ u$7(h$7, { type: "primary", disabled: submitting, onClick: function() {
          void submit();
        }, children: [
          "导入 ",
          count,
          " 条"
        ] })
      ] }) : /* @__PURE__ */ u$7(h$7, { type: "primary", onClick: props.onClose, children: "知道了" }),
      children: /* @__PURE__ */ u$7("div", { class: "dm-import-summary", children: [
        /* @__PURE__ */ u$7("div", { class: "dm-import-meta", children: [
          /* @__PURE__ */ u$7("span", { children: "文件" }),
          /* @__PURE__ */ u$7("span", { class: "dm-import-meta-value", title: props.fileName, children: props.fileName })
        ] }),
        props.sourceScope && props.sourceScope !== props.scope ? /* @__PURE__ */ u$7("p", { class: "dm-banner is-info", children: [
          "文件导出自 ",
          formatScopeLabel(props.sourceScope, props.systems),
          "，将导入到当前站点 ",
          formatScopeLabel(props.scope, props.systems),
          "。"
        ] }) : null,
        count ? /* @__PURE__ */ u$7("ul", { class: "dm-import-preview", children: [
          props.toCreate.slice(0, PREVIEW_LIMIT).map(function(item, index) {
            return /* @__PURE__ */ u$7("li", { children: [
              /* @__PURE__ */ u$7("span", { class: "dm-import-preview-title", children: getFavoriteTitle(item) }),
              /* @__PURE__ */ u$7("span", { class: "dm-import-preview-meta", children: item.profile.mobile || item.profile.idNumber || item.profile.companyName })
            ] }, index);
          }),
          count > PREVIEW_LIMIT ? /* @__PURE__ */ u$7("li", { class: "dm-import-preview-more", children: [
            "以及另外 ",
            count - PREVIEW_LIMIT,
            " 条"
          ] }) : null
        ] }) : null
      ] })
    }
  );
}
const SEARCH_INPUT_ID = "dm-search-input";
function SearchBox(props) {
  return /* @__PURE__ */ u$7(
    O$2,
    {
      id: SEARCH_INPUT_ID,
      type: "search",
      className: "dm-search",
      shadow: true,
      size: "small",
      value: props.value,
      placeholder: props.placeholder || "搜索姓名、手机号、身份证…",
      "aria-label": props.label || "搜索数据",
      prefix: /* @__PURE__ */ u$7(Icon, { name: "search", class: "dm-search-icon" }),
      suffix: props.value ? null : /* @__PURE__ */ u$7("kbd", { class: "dm-kbd", "aria-hidden": "true", children: "/" }),
      allowClear: true,
      clearAriaLabel: "清空搜索",
      onClear: function() {
        props.onChange("");
      },
      onChange: function(event) {
        props.onChange(event.currentTarget.value);
      },
      onKeyDown: function(event) {
        if (event.key === "Escape" && props.value) {
          event.stopPropagation();
          props.onChange("");
        }
      }
    }
  );
}
function SystemAnomalies(props) {
  const { system } = props;
  if (!system.anomalies.length) return null;
  function titleSystemName(id) {
    const found = props.systems.find(function(item) {
      return item.id === id;
    });
    return found ? found.name || "未命名系统" : DELETED_SYSTEM_LABEL;
  }
  return /* @__PURE__ */ u$7("section", { class: "dm-detail-group", children: [
    /* @__PURE__ */ u$7("h3", { class: "dm-detail-group-title", children: "异常提醒" }),
    /* @__PURE__ */ u$7("div", { class: "dm-banner is-warning dm-anomaly-banner", role: "alert", children: [
      /* @__PURE__ */ u$7(Icon, { name: "alert" }),
      /* @__PURE__ */ u$7("span", { class: "dm-banner-text", children: "以下页面所在的域名属于本系统，但页面标题命中了其他系统，可能需要调整归属。" }),
      /* @__PURE__ */ u$7(h$7, { type: "link", size: "small", onClick: function() {
        props.onDismiss(system.id);
      }, children: "忽略" })
    ] }),
    /* @__PURE__ */ u$7("ul", { class: "dm-anomaly-list", children: system.anomalies.map(function(anomaly) {
      return /* @__PURE__ */ u$7("li", { class: "dm-anomaly-item", children: [
        /* @__PURE__ */ u$7("span", { class: "dm-anomaly-title", children: [
          "标题命中「",
          titleSystemName(anomaly.titleSystemId),
          "」"
        ] }),
        /* @__PURE__ */ u$7("span", { class: "dm-anomaly-url", title: anomaly.url, children: anomaly.url }),
        /* @__PURE__ */ u$7("span", { class: "dm-anomaly-time", children: formatDisplayTime(String(anomaly.at)) })
      ] }, anomaly.titleSystemId + anomaly.url);
    }) })
  ] });
}
const NAME_MAX_LENGTH = 40;
function SystemEditor(props) {
  const initialDraft = b$9(function() {
    return createSystemDraft(props.entry);
  }, [props.entry ? props.entry.id + ":" + props.entry.updatedAt : ""]);
  const [draft, setDraft] = d$b(initialDraft);
  const [saving, setSaving] = d$b(false);
  const formRef = T$6(null);
  const dirty = !isSameSystemDraft(draft, initialDraft);
  const problem = validateSystemDraft(draft);
  const formId = "dm-system-editor";
  F$3(function() {
    props.onDirtyChange(dirty);
  }, [dirty]);
  A$6(function() {
    return function() {
      props.onDirtyChange(false);
    };
  }, []);
  A$6(function() {
    formRef.current?.querySelector("input")?.focus();
  }, []);
  A$6(function() {
    function handleKeydown(event) {
      if (event.key.toLowerCase() !== "s" || !(event.metaKey || event.ctrlKey)) return;
      event.preventDefault();
      formRef.current?.requestSubmit();
    }
    document.addEventListener("keydown", handleKeydown);
    return function() {
      document.removeEventListener("keydown", handleKeydown);
    };
  }, []);
  function updateTitles(update) {
    setDraft(function(current) {
      return { ...current, titles: update(current.titles) };
    });
  }
  function updateEnvironment(index, patch) {
    setDraft(function(current) {
      return {
        ...current,
        environments: current.environments.map(function(environment, position) {
          return position === index ? { ...environment, ...patch } : environment;
        })
      };
    });
  }
  async function handleSubmit(event) {
    event.preventDefault();
    if (problem || saving) return;
    setSaving(true);
    try {
      await props.onSave(draft);
    } finally {
      setSaving(false);
    }
  }
  return /* @__PURE__ */ u$7(
    DrawerShell,
    {
      eyebrow: props.entry ? "编辑系统" : "新增系统",
      title: props.entry ? props.entry.name || "未命名系统" : "新的系统",
      subtitle: props.entry ? "ID " + props.entry.id : "填写名称和至少一条环境记录；保存后页面按环境匹配到该系统。",
      onClose: props.onCancel,
      footer: /* @__PURE__ */ u$7(M$3, { children: [
        /* @__PURE__ */ u$7("span", { class: "dm-drawer-foot-hint", children: problem || "⌘/Ctrl + S 保存" }),
        /* @__PURE__ */ u$7("span", { class: "dm-drawer-foot-spacer" }),
        /* @__PURE__ */ u$7(h$7, { onClick: props.onCancel, children: "取消" }),
        /* @__PURE__ */ u$7(h$7, { type: "primary", htmlType: "submit", form: formId, disabled: !!problem || saving, children: "保存" })
      ] }),
      children: /* @__PURE__ */ u$7(
        "form",
        {
          id: formId,
          ref: formRef,
          class: "dm-editor",
          onSubmit: function(event) {
            void handleSubmit(event);
          },
          children: [
            props.entry && props.liveEntry === null ? /* @__PURE__ */ u$7("div", { class: "dm-banner is-warning", role: "status", children: [
              /* @__PURE__ */ u$7(Icon, { name: "alert" }),
              /* @__PURE__ */ u$7("span", { class: "dm-banner-text", children: "这个系统已在其他页面被删除，保存后将重新创建。" })
            ] }) : null,
            props.entry && props.liveEntry && props.liveEntry.updatedAt !== props.entry.updatedAt ? /* @__PURE__ */ u$7("div", { class: "dm-banner is-info", role: "status", children: [
              /* @__PURE__ */ u$7(Icon, { name: "alert" }),
              /* @__PURE__ */ u$7("span", { class: "dm-banner-text", children: "这个系统已在其他页面更新，保存将覆盖那次修改。" }),
              props.onLoadLatest ? /* @__PURE__ */ u$7(h$7, { type: "link", size: "small", onClick: props.onLoadLatest, children: "载入最新" }) : null
            ] }) : null,
            props.notice,
            /* @__PURE__ */ u$7("section", { class: "dm-detail-group", children: [
              /* @__PURE__ */ u$7("h3", { class: "dm-detail-group-title", children: "基本信息" }),
              /* @__PURE__ */ u$7("label", { class: "dm-form-field", children: [
                /* @__PURE__ */ u$7("span", { class: "dm-form-label", children: "名称" }),
                /* @__PURE__ */ u$7(
                  O$2,
                  {
                    className: "dm-field-input",
                    shadow: true,
                    type: "text",
                    maxLength: NAME_MAX_LENGTH,
                    value: draft.name,
                    placeholder: "如：客户管理系统",
                    onChange: function(event) {
                      const value = event.currentTarget.value;
                      setDraft(function(current) {
                        return { ...current, name: value };
                      });
                    }
                  }
                )
              ] })
            ] }),
            /* @__PURE__ */ u$7("section", { class: "dm-detail-group is-compact", children: [
              /* @__PURE__ */ u$7("h3", { class: "dm-detail-group-title", children: "标题关键词" }),
              /* @__PURE__ */ u$7("p", { class: "dm-form-hint", children: "页面标题包含任一关键词时归入该系统。「Vite App」等通用标题不能作为关键词。" }),
              draft.titles.map(function(title, index) {
                return /* @__PURE__ */ u$7("div", { class: "dm-row-field", children: [
                  /* @__PURE__ */ u$7(
                    O$2,
                    {
                      className: "dm-field-input",
                      shadow: true,
                      type: "text",
                      value: title,
                      placeholder: "如：客户管理",
                      "aria-label": "标题关键词 " + (index + 1),
                      onChange: function(event) {
                        const value = event.currentTarget.value;
                        updateTitles(function(titles) {
                          return titles.map(function(item, position) {
                            return position === index ? value : item;
                          });
                        });
                      }
                    }
                  ),
                  /* @__PURE__ */ u$7(
                    IconButton,
                    {
                      icon: "close",
                      label: "删除关键词",
                      onClick: function() {
                        updateTitles(function(titles) {
                          return titles.filter(function(_item, position) {
                            return position !== index;
                          });
                        });
                      }
                    }
                  )
                ] }, index);
              }),
              /* @__PURE__ */ u$7("div", { children: /* @__PURE__ */ u$7(h$7, { type: "dashed", size: "small", icon: /* @__PURE__ */ u$7(Icon, { name: "plus" }), onClick: function() {
                updateTitles(function(titles) {
                  return titles.concat("");
                });
              }, children: "添加关键词" }) })
            ] }),
            /* @__PURE__ */ u$7("section", { class: "dm-detail-group is-compact", children: [
              /* @__PURE__ */ u$7("h3", { class: "dm-detail-group-title", children: "环境" }),
              draft.environments.map(function(environment, index) {
                const prefix = "dm-env-" + index;
                return /* @__PURE__ */ u$7("div", { class: "dm-env-card", "data-env-index": index, children: [
                  /* @__PURE__ */ u$7("div", { class: "dm-env-card-head", children: [
                    /* @__PURE__ */ u$7("span", { class: "dm-env-card-title", children: [
                      "环境 ",
                      index + 1,
                      environment.autoAdded ? /* @__PURE__ */ u$7(v, { size: "small", color: "app-blue", className: "dm-badge", children: "自动" }) : null
                    ] }),
                    /* @__PURE__ */ u$7(
                      IconButton,
                      {
                        icon: "trash",
                        label: "删除环境 " + (index + 1),
                        tone: "danger",
                        onClick: function() {
                          setDraft(function(current) {
                            return {
                              ...current,
                              environments: current.environments.filter(function(_item, position) {
                                return position !== index;
                              })
                            };
                          });
                        }
                      }
                    )
                  ] }),
                  /* @__PURE__ */ u$7("div", { class: "dm-env-grid", children: [
                    /* @__PURE__ */ u$7("div", { class: "dm-form-field", children: [
                      /* @__PURE__ */ u$7("label", { class: "dm-form-label", for: prefix + "-host", children: "hostname" }),
                      /* @__PURE__ */ u$7(
                        O$2,
                        {
                          className: "dm-field-input",
                          shadow: true,
                          id: prefix + "-host",
                          type: "text",
                          value: environment.hostname,
                          placeholder: "如：localhost 或 test.example.com",
                          onChange: function(event) {
                            updateEnvironment(index, { hostname: event.currentTarget.value });
                          }
                        }
                      )
                    ] }),
                    /* @__PURE__ */ u$7("div", { class: "dm-form-field", children: [
                      /* @__PURE__ */ u$7("label", { class: "dm-form-label", for: prefix + "-port", children: "端口" }),
                      /* @__PURE__ */ u$7(
                        O$2,
                        {
                          className: "dm-field-input",
                          shadow: true,
                          id: prefix + "-port",
                          type: "text",
                          inputMode: "numeric",
                          value: environment.port,
                          placeholder: "可留空",
                          onChange: function(event) {
                            updateEnvironment(index, { port: event.currentTarget.value });
                          }
                        }
                      )
                    ] }),
                    /* @__PURE__ */ u$7("div", { class: "dm-form-field is-wide", children: [
                      /* @__PURE__ */ u$7("label", { class: "dm-form-label", for: prefix + "-path", children: "末端 path（可选）" }),
                      /* @__PURE__ */ u$7(
                        O$2,
                        {
                          className: "dm-field-input",
                          shadow: true,
                          id: prefix + "-path",
                          type: "text",
                          value: environment.lastPath,
                          placeholder: "URL 路径的最后一段，如 login；留空则不参与匹配",
                          onChange: function(event) {
                            updateEnvironment(index, { lastPath: event.currentTarget.value });
                          }
                        }
                      )
                    ] })
                  ] }),
                  /* @__PURE__ */ u$7("div", { class: "dm-form-field", children: [
                    /* @__PURE__ */ u$7("span", { class: "dm-form-label", children: "标识参数（可选）" }),
                    environment.query.map(function(row, rowIndex) {
                      return /* @__PURE__ */ u$7("div", { class: "dm-query-row", children: [
                        /* @__PURE__ */ u$7(
                          O$2,
                          {
                            className: "dm-field-input",
                            shadow: true,
                            type: "text",
                            value: row.key,
                            placeholder: "参数名",
                            "aria-label": "环境 " + (index + 1) + " 参数名 " + (rowIndex + 1),
                            onChange: function(event) {
                              const value = event.currentTarget.value;
                              updateEnvironment(index, {
                                query: environment.query.map(function(item, position) {
                                  return position === rowIndex ? { ...item, key: value } : item;
                                })
                              });
                            }
                          }
                        ),
                        /* @__PURE__ */ u$7("span", { class: "dm-query-equals", "aria-hidden": "true", children: "=" }),
                        /* @__PURE__ */ u$7(
                          O$2,
                          {
                            className: "dm-field-input",
                            shadow: true,
                            type: "text",
                            value: row.value,
                            placeholder: "值",
                            "aria-label": "环境 " + (index + 1) + " 参数值 " + (rowIndex + 1),
                            onChange: function(event) {
                              const value = event.currentTarget.value;
                              updateEnvironment(index, {
                                query: environment.query.map(function(item, position) {
                                  return position === rowIndex ? { ...item, value } : item;
                                })
                              });
                            }
                          }
                        ),
                        /* @__PURE__ */ u$7(
                          IconButton,
                          {
                            icon: "close",
                            label: "删除参数",
                            onClick: function() {
                              updateEnvironment(index, {
                                query: environment.query.filter(function(_item, position) {
                                  return position !== rowIndex;
                                })
                              });
                            }
                          }
                        )
                      ] }, rowIndex);
                    }),
                    /* @__PURE__ */ u$7("div", { children: /* @__PURE__ */ u$7(h$7, { type: "dashed", size: "small", icon: /* @__PURE__ */ u$7(Icon, { name: "plus" }), onClick: function() {
                      updateEnvironment(index, { query: environment.query.concat({ key: "", value: "" }) });
                    }, children: "添加参数" }) })
                  ] })
                ] }, index);
              }),
              /* @__PURE__ */ u$7("div", { children: /* @__PURE__ */ u$7(h$7, { type: "dashed", size: "small", icon: /* @__PURE__ */ u$7(Icon, { name: "plus" }), onClick: function() {
                setDraft(function(current) {
                  return { ...current, environments: current.environments.concat(createBlankEnvironmentDraft()) };
                });
              }, children: "添加环境" }) })
            ] })
          ]
        }
      )
    }
  );
}
const STATUS_COLORS = {
  enabled: "app-green",
  disabled: "default",
  anomaly: "app-orange"
};
function SystemsTable(props) {
  return /* @__PURE__ */ u$7("div", { class: "dm-table-shell", children: /* @__PURE__ */ u$7("table", { class: "dm-table dm-systems-table", children: [
    /* @__PURE__ */ u$7("thead", { children: /* @__PURE__ */ u$7("tr", { children: [
      /* @__PURE__ */ u$7("th", { children: "名称" }),
      /* @__PURE__ */ u$7("th", { children: "ID" }),
      /* @__PURE__ */ u$7("th", { class: "dm-col-number", children: "环境" }),
      /* @__PURE__ */ u$7("th", { children: "状态" }),
      /* @__PURE__ */ u$7("th", { class: "dm-col-number", children: "常用" }),
      /* @__PURE__ */ u$7("th", { class: "dm-col-number", children: "记录" }),
      /* @__PURE__ */ u$7("th", { class: "dm-col-number", children: "标注" }),
      /* @__PURE__ */ u$7("th", { class: "dm-col-actions", children: "操作" })
    ] }) }),
    /* @__PURE__ */ u$7("tbody", { children: props.systems.map(function(system) {
      const status = getSystemStatus(system, props.enabledMap);
      const stats = props.stats[system.id] || { favorites: 0, history: 0, annotations: 0 };
      return /* @__PURE__ */ u$7(
        "tr",
        {
          "data-system-id": system.id,
          tabIndex: 0,
          class: "dm-row" + (props.selectedId === system.id ? " is-selected" : ""),
          onClick: function() {
            props.onSelect(system.id);
          },
          onKeyDown: function(event) {
            if (event.key === "Enter" && event.target === event.currentTarget) props.onSelect(system.id);
          },
          children: [
            /* @__PURE__ */ u$7("td", { children: /* @__PURE__ */ u$7("div", { class: "dm-title-cell", children: [
              /* @__PURE__ */ u$7("span", { class: "dm-title-text", children: /* @__PURE__ */ u$7(Highlight, { text: system.name || "未命名系统", query: props.query }) }),
              system.titles.length ? /* @__PURE__ */ u$7("span", { class: "dm-title-note", title: system.titles.join("、"), children: /* @__PURE__ */ u$7(Highlight, { text: system.titles.join("、"), query: props.query }) }) : null
            ] }) }),
            /* @__PURE__ */ u$7("td", { children: /* @__PURE__ */ u$7("div", { class: "dm-id-cell", children: [
              /* @__PURE__ */ u$7("span", { class: "dm-cell-value is-mono", title: system.id, children: system.id }),
              /* @__PURE__ */ u$7(IconButton, { icon: "copy", label: "复制系统 ID", onClick: function() {
                props.onCopyId(system.id);
              } })
            ] }) }),
            /* @__PURE__ */ u$7("td", { class: "dm-col-number", children: system.environments.length }),
            /* @__PURE__ */ u$7("td", { children: /* @__PURE__ */ u$7(v, { size: "small", variant: "soft", color: STATUS_COLORS[status], className: "dm-status", children: SYSTEM_STATUS_LABELS[status] }) }),
            /* @__PURE__ */ u$7("td", { class: "dm-col-number", children: stats.favorites }),
            /* @__PURE__ */ u$7("td", { class: "dm-col-number", children: stats.history }),
            /* @__PURE__ */ u$7("td", { class: "dm-col-number", children: stats.annotations }),
            /* @__PURE__ */ u$7("td", { class: "dm-col-actions", children: /* @__PURE__ */ u$7("div", { class: "dm-row-actions", children: /* @__PURE__ */ u$7(IconButton, { icon: "trash", label: "删除", tone: "danger", onClick: function() {
              props.onDelete(system.id);
            } }) }) })
          ]
        },
        system.id
      );
    }) })
  ] }) });
}
const VIEW_LABELS = {
  favorites: "常用数据",
  history: "生成记录",
  systems: "系统标注"
};
function Toolbar(props) {
  const views = Object.keys(VIEW_LABELS);
  return /* @__PURE__ */ u$7("div", { class: "dm-toolbar", children: [
    /* @__PURE__ */ u$7("div", { class: "dm-tabs", role: "tablist", "aria-label": "数据管理视图", children: views.map(function(item) {
      const active = item === props.view;
      return /* @__PURE__ */ u$7(
        "button",
        {
          type: "button",
          class: "dm-tab",
          role: "tab",
          "data-view": item,
          "aria-selected": active,
          tabIndex: active ? 0 : -1,
          onClick: function() {
            props.onViewChange(item);
          },
          onKeyDown: function(event) {
            if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
            event.preventDefault();
            const offset = event.key === "ArrowLeft" ? -1 : 1;
            const next = views[(views.indexOf(item) + offset + views.length) % views.length];
            if (!next) return;
            props.onViewChange(next);
            event.currentTarget.parentElement?.querySelector('[data-view="' + next + '"]')?.focus();
          },
          children: [
            /* @__PURE__ */ u$7("span", { class: "dm-tab-dot", "aria-hidden": "true", children: active ? "●" : "○" }),
            VIEW_LABELS[item],
            /* @__PURE__ */ u$7("span", { class: "dm-tab-count", children: props.counts[item] })
          ]
        },
        item
      );
    }) }),
    /* @__PURE__ */ u$7("div", { class: "dm-toolbar-right", children: [
      props.hint ? /* @__PURE__ */ u$7("span", { class: "dm-toolbar-hint", children: props.hint }) : null,
      props.children
    ] })
  ] });
}
function getStorageArea() {
  try {
    return typeof chrome !== "undefined" && chrome.storage && chrome.storage.local ? chrome.storage.local : null;
  } catch (_error) {
    return null;
  }
}
function useColumnPreferences() {
  const [columns, setColumns] = d$b(normalizeColumnPreferences(DEFAULT_COLUMNS));
  A$6(function() {
    const storageArea = getStorageArea();
    if (!storageArea) return;
    storageArea.get([COLUMN_PREFERENCES_STORAGE_KEY], function(result) {
      setColumns(normalizeColumnPreferences(result ? result[COLUMN_PREFERENCES_STORAGE_KEY] : void 0));
    });
  }, []);
  const setViewColumns = j$2(function(view, nextColumns) {
    setColumns(function(current) {
      const next = normalizeColumnPreferences({ ...current, [view]: nextColumns });
      getStorageArea()?.set({ [COLUMN_PREFERENCES_STORAGE_KEY]: next });
      return next;
    });
  }, []);
  return { columns, setViewColumns };
}
function useConfirm() {
  const [pending, setPending] = d$b(null);
  const confirm = j$2(function(options) {
    return new Promise(function(resolve) {
      setPending({ ...options, resolve });
    });
  }, []);
  function settle(confirmed) {
    if (!pending) return;
    pending.resolve(confirmed);
    setPending(null);
  }
  const confirmDialog = pending ? /* @__PURE__ */ u$7(
    Dialog,
    {
      title: pending.title,
      description: pending.description,
      onClose: function() {
        settle(false);
      },
      footer: /* @__PURE__ */ u$7(M$3, { children: [
        /* @__PURE__ */ u$7(h$7, { onClick: function() {
          settle(false);
        }, children: pending.cancelLabel || "取消" }),
        /* @__PURE__ */ u$7(h$7, { type: "primary", danger: pending.danger, onClick: function() {
          settle(true);
        }, children: pending.confirmLabel || "确定" })
      ] })
    }
  ) : null;
  return { confirm, confirmDialog };
}
const FRESH_HIGHLIGHT_MS = 2400;
function useRecords(scope) {
  const [records, setRecords] = d$b({ favorites: [], history: [], loaded: false });
  const [freshHistoryIds, setFreshHistoryIds] = d$b(/* @__PURE__ */ new Set());
  const knownHistoryIdsRef = T$6(null);
  const freshTimerRef = T$6(null);
  const latestRequestRef = T$6(0);
  const reload = j$2(async function() {
    if (!scope) {
      setRecords({ favorites: [], history: [], loaded: true });
      return;
    }
    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;
    const [favorites, history] = await Promise.all([readFavoriteProfiles(scope), readGeneratedProfiles(scope)]);
    if (requestId !== latestRequestRef.current) return;
    const knownIds = knownHistoryIdsRef.current;
    const freshIds = knownIds ? history.filter(function(entry) {
      return !knownIds.has(entry.id);
    }).map(function(entry) {
      return entry.id;
    }) : [];
    knownHistoryIdsRef.current = new Set(history.map(function(entry) {
      return entry.id;
    }));
    setRecords({ favorites, history, loaded: true });
    if (freshIds.length) {
      setFreshHistoryIds(new Set(freshIds));
      if (freshTimerRef.current) window.clearTimeout(freshTimerRef.current);
      freshTimerRef.current = window.setTimeout(function() {
        setFreshHistoryIds(/* @__PURE__ */ new Set());
        freshTimerRef.current = null;
      }, FRESH_HIGHLIGHT_MS);
    }
  }, [scope]);
  const setFavorites = j$2(function(entries) {
    setRecords(function(current) {
      return { ...current, favorites: entries };
    });
  }, []);
  A$6(function() {
    void reload();
  }, [reload]);
  A$6(function() {
    if (!scope || typeof chrome === "undefined" || !chrome.storage || !chrome.storage.onChanged) return;
    function handleChange(changes, areaName) {
      if (areaName !== "local") return;
      if (!changes[FAVORITE_PROFILES_STORAGE_KEY] && !changes[GENERATED_PROFILES_STORAGE_KEY]) return;
      void reload();
    }
    chrome.storage.onChanged.addListener(handleChange);
    return function() {
      chrome.storage.onChanged.removeListener(handleChange);
    };
  }, [scope, reload]);
  A$6(function() {
    return function() {
      if (freshTimerRef.current) window.clearTimeout(freshTimerRef.current);
    };
  }, []);
  return { ...records, freshHistoryIds, reload, setFavorites };
}
function normalizeResult(response, fallbackMessage) {
  if (!response || typeof response !== "object") return { ok: false, message: fallbackMessage };
  const record = response;
  if (record.ok === true) return { ok: true };
  return { ok: false, message: typeof record.message === "string" && record.message ? record.message : fallbackMessage };
}
function createSystemCommands(send) {
  function run(message, fallbackMessage) {
    return send(message).then(
      function(response) {
        return normalizeResult(response, fallbackMessage);
      },
      function() {
        return { ok: false, message: fallbackMessage };
      }
    );
  }
  return {
    save(system) {
      return run({ type: "save-system", system }, "保存失败，请重试");
    },
    remove(id, targetScope) {
      return run({ type: "delete-system", id, targetScope }, "删除失败，请重试");
    },
    dismiss(systemId) {
      return run({ type: "dismiss-anomalies", systemId }, "操作失败，请重试");
    }
  };
}
function sendRuntimeMessage(message) {
  return new Promise(function(resolve) {
    try {
      chrome.runtime.sendMessage(message, function(response) {
        resolve(chrome.runtime.lastError ? null : response);
      });
    } catch (_error) {
      resolve(null);
    }
  });
}
const systemCommands = createSystemCommands(sendRuntimeMessage);
const WATCHED_KEYS = [
  SYSTEM_PROFILES_STORAGE_KEY,
  SITE_FEATURE_STORAGE_KEY,
  OVERRIDES_STORAGE_KEY,
  FAVORITE_PROFILES_STORAGE_KEY,
  GENERATED_PROFILES_STORAGE_KEY
];
function readEnabledMap(value) {
  const map = {};
  if (!value || typeof value !== "object" || Array.isArray(value)) return map;
  Object.entries(value).forEach(function([scope, enabled]) {
    if (typeof enabled === "boolean") map[scope] = enabled;
  });
  return map;
}
function useSystems() {
  const [state, setState] = d$b({ systems: [], enabledMap: {}, stats: {}, loaded: false });
  const latestRequestRef = T$6(0);
  const reload = j$2(async function() {
    const requestId = latestRequestRef.current + 1;
    latestRequestRef.current = requestId;
    const [systems, enabled, overrides, summaries] = await Promise.all([
      readSystems(),
      readStorageValue(void 0, SITE_FEATURE_STORAGE_KEY),
      readStorageValue(void 0, OVERRIDES_STORAGE_KEY),
      listScopeSummaries()
    ]);
    if (requestId !== latestRequestRef.current) return;
    const annotations = countAnnotationsBySystem(overrides);
    const summaryByScope = new Map(summaries.map(function(summary) {
      return [summary.scope, summary];
    }));
    const stats = {};
    systems.forEach(function(system) {
      const summary = summaryByScope.get("system:" + system.id);
      stats[system.id] = {
        favorites: summary ? summary.favorites : 0,
        history: summary ? summary.history : 0,
        annotations: annotations[system.id] || 0
      };
    });
    setState({ systems, enabledMap: readEnabledMap(enabled), stats, loaded: true });
  }, []);
  A$6(function() {
    void reload();
  }, [reload]);
  A$6(function() {
    if (typeof chrome === "undefined" || !chrome.storage || !chrome.storage.onChanged) return;
    function handleChange(changes, areaName) {
      if (areaName !== "local") return;
      if (!WATCHED_KEYS.some(function(key) {
        return !!changes[key];
      })) return;
      void reload();
    }
    chrome.storage.onChanged.addListener(handleChange);
    return function() {
      chrome.storage.onChanged.removeListener(handleChange);
    };
  }, [reload]);
  const save = j$2(async function(system) {
    const result = await systemCommands.save(system);
    if (result.ok) await reload();
    return result;
  }, [reload]);
  const remove = j$2(async function(id, targetScope) {
    const result = await systemCommands.remove(id, targetScope);
    if (!result.ok) throw new Error(result.message);
    await reload();
  }, [reload]);
  const dismiss = j$2(async function(id) {
    const result = await systemCommands.dismiss(id);
    if (!result.ok) throw new Error(result.message);
    await reload();
  }, [reload]);
  return { ...state, reload, save, remove, dismiss };
}
const TOAST_DURATION_SECONDS = 2.4;
const TOAST_KEY = "dm-toast";
const NOTIFICATION_TYPES = {
  info: "info",
  success: "success",
  warning: "warning",
  danger: "error"
};
function useToast() {
  const showToast = j$2(function(message, tone = "info") {
    M$1.open({
      key: TOAST_KEY,
      message,
      type: NOTIFICATION_TYPES[tone],
      duration: TOAST_DURATION_SECONDS,
      position: "top"
    });
  }, []);
  return { showToast };
}
function App() {
  const route = b$9(function() {
    return parseDataManagerPageLocation(window.location.search);
  }, []);
  const scope = route.scope;
  const [view, setView] = d$b(route.view);
  const [query, setQuery] = d$b("");
  const [drawer, setDrawer] = d$b(null);
  const [copyTargetId, setCopyTargetId] = d$b(null);
  const [deleteSystemId, setDeleteSystemId] = d$b(null);
  const routeSystemHandledRef = T$6(false);
  const [importPreview, setImportPreview] = d$b(null);
  const importInputRef = T$6(null);
  const editorDirtyRef = T$6(false);
  const records = useRecords(scope);
  const systemsState = useSystems();
  const { columns, setViewColumns } = useColumnPreferences();
  const { showToast } = useToast();
  const { confirm, confirmDialog } = useConfirm();
  const visibleFavorites = records.favorites.filter(function(entry) {
    return matchesQuery(entry.profile, [getFavoriteTitle(entry), entry.note], query);
  });
  const visibleHistory = records.history.filter(function(entry) {
    return matchesQuery(entry.profile, [formatDisplayTime(entry.createdAt)], query);
  });
  const visibleSystems = systemsState.systems.filter(function(system) {
    return matchesSystemQuery(system, query);
  });
  const favoriteIdByHistoryId = /* @__PURE__ */ new Map();
  records.history.forEach(function(historyEntry) {
    const favorite = records.favorites.find(function(entry) {
      return isSameProfile(entry.profile, historyEntry.profile);
    });
    if (favorite) favoriteIdByHistoryId.set(historyEntry.id, favorite.id);
  });
  const favoritedHistoryIds = new Set(favoriteIdByHistoryId.keys());
  const copyTarget = copyTargetId ? records.favorites.find(function(entry) {
    return entry.id === copyTargetId;
  }) || null : null;
  const drawerFavoriteId = drawer && (drawer.mode === "edit" || drawer.mode === "view" && drawer.view === "favorites") ? drawer.id : null;
  const drawerFavorite = drawerFavoriteId ? records.favorites.find(function(entry) {
    return entry.id === drawerFavoriteId;
  }) || null : null;
  const drawerHistory = drawer && drawer.mode === "view" && drawer.view === "history" ? records.history.find(function(entry) {
    return entry.id === drawer.id;
  }) || null : null;
  const editingSystemId = drawer && drawer.mode === "system-edit" && drawer.snapshot ? drawer.snapshot.id : null;
  const editingSystemLive = editingSystemId ? systemsState.systems.find(function(system) {
    return system.id === editingSystemId;
  }) || null : void 0;
  const deleteSystemTarget = deleteSystemId ? systemsState.systems.find(function(system) {
    return system.id === deleteSystemId;
  }) || null : null;
  const selectedSystemId = editingSystemId;
  const systemRouteParam = getSystemRouteParam(
    view,
    selectedSystemId,
    routeSystemHandledRef.current ? "" : route.systemId
  );
  A$6(function() {
    if (!window.history || typeof window.history.replaceState !== "function") return;
    window.history.replaceState(null, "", buildDataManagerPageUrl(window.location.href, scope, view, systemRouteParam));
  }, [scope, view, systemRouteParam]);
  A$6(function() {
    if (routeSystemHandledRef.current || !route.systemId || route.view !== "systems" || !systemsState.loaded) return;
    routeSystemHandledRef.current = true;
    const target = systemsState.systems.find(function(system) {
      return system.id === route.systemId;
    });
    if (target) {
      setDrawer({ mode: "system-edit", snapshot: target });
    } else {
      showToast("没有找到要管理的系统，可能已被删除", "warning");
    }
  }, [systemsState.loaded]);
  A$6(function() {
    function handleKeydown(event) {
      if (event.defaultPrevented || confirmDialog || copyTarget || importPreview || deleteSystemTarget) return;
      const target = event.target;
      const typing = !!target && (target.tagName === "INPUT" || target.tagName === "TEXTAREA" || target.isContentEditable);
      if (event.key === "/" && !typing && (scope || view === "systems")) {
        event.preventDefault();
        document.getElementById(SEARCH_INPUT_ID)?.focus();
        return;
      }
      if (event.key === "Escape" && drawer) {
        event.preventDefault();
        void changeDrawer(null);
      }
    }
    document.addEventListener("keydown", handleKeydown);
    return function() {
      document.removeEventListener("keydown", handleKeydown);
    };
  });
  A$6(function() {
    function handleBeforeUnload(event) {
      if (!editorDirtyRef.current) return;
      event.preventDefault();
      event.returnValue = "";
    }
    window.addEventListener("beforeunload", handleBeforeUnload);
    return function() {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, []);
  async function runSafely(task) {
    try {
      await task();
    } catch (_error) {
      showToast("操作失败，请重试", "danger");
    }
  }
  async function changeDrawer(next) {
    const editing = drawer && (drawer.mode === "edit" || drawer.mode === "create" || drawer.mode === "system-edit");
    if (editing && editorDirtyRef.current) {
      const discard = await confirm({
        title: "放弃未保存的修改？",
        description: "当前编辑的内容尚未保存，离开后将丢失。",
        confirmLabel: "放弃修改",
        cancelLabel: "继续编辑",
        danger: true
      });
      if (!discard) return false;
    }
    editorDirtyRef.current = false;
    setDrawer(next);
    return true;
  }
  async function copyProfile(profile) {
    if (await copyText(formatProfileForCopy(profile))) {
      showToast("已复制整组数据", "success");
    } else {
      showToast("自动复制失败，请手动复制", "warning");
    }
  }
  async function copyField(fieldKey, value) {
    if (await copyText(value)) {
      showToast("已复制" + getFieldLabel(fieldKey), "success");
    } else {
      showToast("自动复制失败，请手动复制", "warning");
    }
  }
  function handleCopyField(fieldKey, value) {
    void copyField(fieldKey, value);
  }
  function toggleRow(rowView, id) {
    const isOpen = drawer && drawer.mode === "view" && drawer.view === rowView && drawer.id === id;
    void changeDrawer(isOpen ? null : { mode: "view", view: rowView, id });
  }
  async function handleSave(draft) {
    if (!drawer || drawer.mode !== "edit" && drawer.mode !== "create") return;
    try {
      const updated = drawer.mode === "edit" ? await updateFavoriteProfile(scope, drawer.id, draft) : null;
      if (updated) {
        showToast("常用数据已更新", "success");
        editorDirtyRef.current = false;
        setDrawer({ mode: "view", view: "favorites", id: updated.id });
      } else {
        const created = await createFavoriteProfile(scope, draft);
        showToast("已新增常用数据", "success");
        editorDirtyRef.current = false;
        setDrawer({ mode: "view", view: "favorites", id: created.id });
      }
      await records.reload();
    } catch (_error) {
      showToast("保存失败，请重试", "danger");
    }
  }
  async function handleDelete(id) {
    const entry = records.favorites.find(function(item) {
      return item.id === id;
    });
    if (!entry) return;
    const confirmed = await confirm({
      title: "删除常用数据",
      description: "确认删除「" + getFavoriteTitle(entry) + "」？删除后无法恢复。",
      confirmLabel: "删除",
      danger: true
    });
    if (!confirmed) return;
    await deleteFavoriteProfile(scope, id);
    if (drawerFavoriteId === id) setDrawer(null);
    await records.reload();
    showToast("已删除常用数据", "success");
  }
  async function handleReorder(orderedIds) {
    records.setFavorites(await reorderFavoriteProfiles(scope, orderedIds));
    showToast("常用数据顺序已保存", "success");
  }
  async function handleHistoryFavorite(id) {
    const favoriteId = favoriteIdByHistoryId.get(id);
    if (favoriteId) {
      if (!await changeDrawer({ mode: "view", view: "favorites", id: favoriteId })) return;
      setQuery("");
      setView("favorites");
      return;
    }
    const created = await createFavoriteFromHistory(scope, id);
    if (!created) return;
    await records.reload();
    showToast("已收藏为常用数据", "success");
  }
  async function copySystemId(id) {
    if (await copyText(id)) {
      showToast("已复制系统 ID", "success");
    } else {
      showToast("自动复制失败，请手动复制", "warning");
    }
  }
  async function handleSaveSystem(draft) {
    if (!drawer || drawer.mode !== "system-edit") return;
    try {
      const snapshot = drawer.snapshot;
      const live = snapshot ? systemsState.systems.find(function(system) {
        return system.id === snapshot.id;
      }) || snapshot : null;
      const built = buildSystemFromDraft(draft, live);
      const result = await systemsState.save(built);
      if (!result.ok) {
        showToast(result.message || "保存失败，请重试", "danger");
        return;
      }
      showToast(snapshot ? "系统已更新" : "已新增系统", "success");
      editorDirtyRef.current = false;
      setDrawer(null);
    } catch (_error) {
      showToast("保存失败，请重试", "danger");
    }
  }
  async function handleDeleteSystem(targetScope) {
    const target = deleteSystemTarget;
    if (!target) return;
    try {
      await systemsState.remove(target.id, targetScope);
      if (selectedSystemId === target.id) {
        editorDirtyRef.current = false;
        setDrawer(null);
      }
      setDeleteSystemId(null);
      showToast("已删除系统，数据已退回「" + formatScopeLabel(targetScope, []) + "」", "success");
    } catch (_error) {
      showToast("删除失败，请重试", "danger");
    }
  }
  async function handleCopyToSites(targetScopes) {
    if (!copyTarget) return;
    try {
      const results = await copyFavoriteToScopes(scope, copyTarget.id, targetScopes);
      if (!results) {
        showToast("这组常用数据已不存在", "warning");
      } else {
        const summary = summarizeCopyResults(results, function(target) {
          return formatScopeLabel(target, systemsState.systems);
        });
        showToast(summary.message, summary.tone);
      }
      setCopyTargetId(null);
    } catch (_error) {
      showToast("复制失败，请重试", "danger");
    }
  }
  function handleExport() {
    if (!records.favorites.length) return;
    const now = /* @__PURE__ */ new Date();
    const blob = new Blob([JSON.stringify(buildExportPayload(scope, records.favorites, now), null, 2)], {
      type: "application/json"
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = buildExportFileName(scope, now);
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(function() {
      URL.revokeObjectURL(url);
    }, 1e3);
    showToast("已导出 " + records.favorites.length + " 条常用数据", "success");
  }
  async function handleImportFile(file) {
    const parsed = parseImportPayload(await file.text());
    if (!parsed.ok) {
      showToast(parsed.error, "danger");
      return;
    }
    const plan = planImport(records.favorites, parsed.favorites);
    setImportPreview({ fileName: file.name, sourceScope: parsed.sourceScope, ...plan });
  }
  async function confirmImport() {
    if (!importPreview) return;
    try {
      const result = await importFavoriteProfiles(scope, importPreview.toCreate);
      setImportPreview(null);
      await records.reload();
      showToast(
        "已导入 " + result.created.length + " 条常用数据" + (result.skipped ? "，跳过 " + result.skipped + " 条重复数据" : ""),
        "success"
      );
    } catch (_error) {
      showToast("导入失败，请重试", "danger");
    }
  }
  function startEdit(entry) {
    void changeDrawer({ mode: "edit", id: entry.id, snapshot: entry });
  }
  function openCreate() {
    void changeDrawer({ mode: "create" });
  }
  function openCreateSystem() {
    void changeDrawer({ mode: "system-edit", snapshot: null });
  }
  function startEditSystem(system) {
    void changeDrawer({ mode: "system-edit", snapshot: system });
  }
  function renderNoMatch() {
    return /* @__PURE__ */ u$7(EmptyState, { icon: "search", title: "没有匹配的数据", description: "没有找到包含「" + query.trim() + "」的数据。", children: /* @__PURE__ */ u$7(h$7, { onClick: function() {
      setQuery("");
    }, children: "清空搜索" }) });
  }
  function renderDrawer() {
    if (!drawer) return null;
    if (drawer.mode === "system-edit") {
      const snapshot = drawer.snapshot;
      return /* @__PURE__ */ u$7(
        SystemEditor,
        {
          entry: snapshot,
          liveEntry: snapshot ? editingSystemLive : void 0,
          onLoadLatest: function() {
            if (editingSystemLive) {
              editorDirtyRef.current = false;
              setDrawer({ mode: "system-edit", snapshot: editingSystemLive });
            }
          },
          onCancel: function() {
            void changeDrawer(null);
          },
          onSave: handleSaveSystem,
          onDirtyChange: function(dirty) {
            editorDirtyRef.current = dirty;
          },
          notice: editingSystemLive ? /* @__PURE__ */ u$7(
            SystemAnomalies,
            {
              system: editingSystemLive,
              systems: systemsState.systems,
              onDismiss: function(id) {
                void runSafely(function() {
                  return systemsState.dismiss(id);
                });
              }
            }
          ) : null
        },
        snapshot ? "edit-" + snapshot.id + "-" + snapshot.updatedAt : "create-system"
      );
    }
    if (drawer.mode === "create" || drawer.mode === "edit") {
      const snapshot = drawer.mode === "edit" ? drawer.snapshot : null;
      return /* @__PURE__ */ u$7(
        FavoriteEditor,
        {
          entry: snapshot,
          liveEntry: snapshot ? drawerFavorite : void 0,
          onLoadLatest: function() {
            if (drawerFavorite) {
              editorDirtyRef.current = false;
              setDrawer({ mode: "edit", id: drawerFavorite.id, snapshot: drawerFavorite });
            }
          },
          favorites: records.favorites,
          onCancel: function() {
            void changeDrawer(drawer.mode === "edit" ? { mode: "view", view: "favorites", id: drawer.id } : null);
          },
          onSave: handleSave,
          onDirtyChange: function(dirty) {
            editorDirtyRef.current = dirty;
          },
          onShowExisting: function(id) {
            void changeDrawer({ mode: "view", view: "favorites", id });
          }
        },
        snapshot ? "edit-" + snapshot.id + "-" + snapshot.updatedAt : "create"
      );
    }
    if (drawerFavorite) {
      const entry = drawerFavorite;
      return /* @__PURE__ */ u$7(
        DrawerShell,
        {
          eyebrow: "常用数据",
          title: getFavoriteTitle(entry),
          subtitle: entry.note,
          onClose: function() {
            void changeDrawer(null);
          },
          footer: /* @__PURE__ */ u$7(M$3, { children: [
            /* @__PURE__ */ u$7(h$7, { icon: /* @__PURE__ */ u$7(Icon, { name: "copy" }), onClick: function() {
              void copyProfile(entry.profile);
            }, children: "复制整组" }),
            /* @__PURE__ */ u$7(h$7, { icon: /* @__PURE__ */ u$7(Icon, { name: "edit" }), onClick: function() {
              startEdit(entry);
            }, children: "编辑" }),
            /* @__PURE__ */ u$7(h$7, { icon: /* @__PURE__ */ u$7(Icon, { name: "share" }), onClick: function() {
              setCopyTargetId(entry.id);
            }, children: "复制到其他站点" }),
            /* @__PURE__ */ u$7("span", { class: "dm-drawer-foot-spacer" }),
            /* @__PURE__ */ u$7(
              IconButton,
              {
                icon: "trash",
                label: "删除",
                tone: "danger",
                onClick: function() {
                  void runSafely(function() {
                    return handleDelete(entry.id);
                  });
                }
              }
            )
          ] }),
          children: /* @__PURE__ */ u$7(ProfileDetails, { profile: entry.profile, onCopyField: handleCopyField })
        }
      );
    }
    if (drawerHistory) {
      const entry = drawerHistory;
      const favorited = favoritedHistoryIds.has(entry.id);
      return /* @__PURE__ */ u$7(
        DrawerShell,
        {
          eyebrow: "生成记录",
          badge: favorited ? "已收藏" : "",
          title: entry.profile.fullName || "生成记录",
          subtitle: "生成于 " + formatDisplayTime(entry.createdAt),
          onClose: function() {
            void changeDrawer(null);
          },
          footer: /* @__PURE__ */ u$7(M$3, { children: [
            /* @__PURE__ */ u$7(h$7, { icon: /* @__PURE__ */ u$7(Icon, { name: "copy" }), onClick: function() {
              void copyProfile(entry.profile);
            }, children: "复制整组" }),
            /* @__PURE__ */ u$7(h$7, { icon: /* @__PURE__ */ u$7(Icon, { name: "star" }), onClick: function() {
              void runSafely(function() {
                return handleHistoryFavorite(entry.id);
              });
            }, children: favorited ? "查看常用数据" : "收藏" })
          ] }),
          children: /* @__PURE__ */ u$7(ProfileDetails, { profile: entry.profile, onCopyField: handleCopyField })
        }
      );
    }
    return null;
  }
  function renderSystemsWorkspace() {
    if (!systemsState.loaded) return null;
    if (!systemsState.systems.length) {
      return /* @__PURE__ */ u$7(
        EmptyState,
        {
          icon: "system",
          title: "还没有系统",
          description: "在目标网站打开 place-fill 并开启智能功能后，会自动记录系统；也可以手动新增，把多个环境归到同一个系统。",
          children: /* @__PURE__ */ u$7(h$7, { type: "primary", icon: /* @__PURE__ */ u$7(Icon, { name: "plus" }), onClick: openCreateSystem, children: "新增系统" })
        }
      );
    }
    if (!visibleSystems.length) return renderNoMatch();
    return /* @__PURE__ */ u$7(
      SystemsTable,
      {
        systems: visibleSystems,
        enabledMap: systemsState.enabledMap,
        stats: systemsState.stats,
        query,
        selectedId: selectedSystemId,
        onSelect: function(id) {
          const system = systemsState.systems.find(function(item) {
            return item.id === id;
          });
          if (!system || editingSystemId === id) {
            void changeDrawer(null);
          } else {
            startEditSystem(system);
          }
        },
        onCopyId: function(id) {
          void copySystemId(id);
        },
        onDelete: setDeleteSystemId
      }
    );
  }
  function renderWorkspace() {
    if (view === "systems") return renderSystemsWorkspace();
    if (!scope) {
      return /* @__PURE__ */ u$7(
        EmptyState,
        {
          icon: "globe",
          title: "未指定站点",
          description: "数据按站点隔离保存。请在目标网站打开 place-fill 面板，点击「数据管理」进入对应站点的数据。"
        }
      );
    }
    if (!records.loaded) return null;
    if (view === "history") {
      if (!records.history.length) {
        return /* @__PURE__ */ u$7(
          EmptyState,
          {
            icon: "clock",
            title: "还没有生成记录",
            description: "在当前站点的插件面板里生成数据后，记录会出现在这里，可复制或收藏为常用数据。"
          }
        );
      }
      if (!visibleHistory.length) return renderNoMatch();
      return /* @__PURE__ */ u$7(
        HistoryTable,
        {
          entries: visibleHistory,
          columns: columns.history,
          query,
          selectedId: drawerHistory ? drawerHistory.id : null,
          onSelect: function(id) {
            toggleRow("history", id);
          },
          onCopyField: handleCopyField,
          favoritedIds: favoritedHistoryIds,
          freshIds: records.freshHistoryIds,
          onFavorite: function(id) {
            void runSafely(function() {
              return handleHistoryFavorite(id);
            });
          },
          onCopy: function(id) {
            const entry = records.history.find(function(item) {
              return item.id === id;
            });
            if (entry) void copyProfile(entry.profile);
          }
        }
      );
    }
    if (!records.favorites.length) {
      return /* @__PURE__ */ u$7(
        EmptyState,
        {
          icon: "star",
          title: "还没有常用数据",
          description: "常用数据可在填表时优先推荐。你可以手动新增，或从生成记录中收藏。",
          children: /* @__PURE__ */ u$7(h$7, { type: "primary", icon: /* @__PURE__ */ u$7(Icon, { name: "plus" }), onClick: openCreate, children: "新增常用数据" })
        }
      );
    }
    if (!visibleFavorites.length) return renderNoMatch();
    return /* @__PURE__ */ u$7(
      FavoritesTable,
      {
        entries: visibleFavorites,
        columns: columns.favorites,
        query,
        selectedId: drawerFavoriteId,
        sortable: !query.trim(),
        onSelect: function(id) {
          toggleRow("favorites", id);
        },
        onCopyField: handleCopyField,
        onCopyAll: function(id) {
          const entry = records.favorites.find(function(item) {
            return item.id === id;
          });
          if (entry) void copyProfile(entry.profile);
        },
        onEdit: function(id) {
          const entry = records.favorites.find(function(item) {
            return item.id === id;
          });
          if (entry) startEdit(entry);
        },
        onCopyToSites: setCopyTargetId,
        onDelete: function(id) {
          void runSafely(function() {
            return handleDelete(id);
          });
        },
        onReorder: function(orderedIds) {
          void runSafely(function() {
            return handleReorder(orderedIds);
          });
        }
      }
    );
  }
  return /* @__PURE__ */ u$7(i$a, { type: "default", className: "dm-app", children: [
    /* @__PURE__ */ u$7(Header, { scope, systems: systemsState.systems, children: [
      view === "systems" ? /* @__PURE__ */ u$7(h$7, { type: "primary", icon: /* @__PURE__ */ u$7(Icon, { name: "plus" }), onClick: openCreateSystem, children: "新增系统" }) : null,
      scope && view === "favorites" ? /* @__PURE__ */ u$7(M$3, { children: [
        /* @__PURE__ */ u$7(h$7, { type: "text", icon: /* @__PURE__ */ u$7(Icon, { name: "upload" }), title: "从导出的 JSON 文件导入常用数据", onClick: function() {
          importInputRef.current?.click();
        }, children: "导入" }),
        /* @__PURE__ */ u$7(h$7, { type: "text", icon: /* @__PURE__ */ u$7(Icon, { name: "download" }), title: "导出当前站点的常用数据", disabled: !records.favorites.length, onClick: handleExport, children: "导出" }),
        /* @__PURE__ */ u$7(h$7, { type: "primary", icon: /* @__PURE__ */ u$7(Icon, { name: "plus" }), onClick: openCreate, children: "新增" }),
        /* @__PURE__ */ u$7(
          "input",
          {
            ref: importInputRef,
            type: "file",
            accept: ".json,application/json",
            hidden: true,
            onChange: function(event) {
              const input = event.currentTarget;
              const file = input.files && input.files[0];
              input.value = "";
              if (file) void runSafely(function() {
                return handleImportFile(file);
              });
            }
          }
        )
      ] }) : null
    ] }),
    /* @__PURE__ */ u$7(
      Toolbar,
      {
        view,
        counts: {
          favorites: records.favorites.length,
          history: records.history.length,
          systems: systemsState.systems.length
        },
        hint: view === "history" ? "仅保留最近 " + MAX_GENERATED_RECORDS + " 条" : "",
        onViewChange: function(nextView) {
          if (nextView === view) return;
          void changeDrawer(null).then(function(changed) {
            if (!changed) return;
            if (nextView === "systems" || view === "systems") setQuery("");
            setView(nextView);
            void records.reload();
          });
        },
        children: [
          scope || view === "systems" ? /* @__PURE__ */ u$7(
            SearchBox,
            {
              value: query,
              onChange: setQuery,
              placeholder: view === "systems" ? "搜索系统名称、关键词、域名…" : void 0,
              label: view === "systems" ? "搜索系统" : void 0
            }
          ) : null,
          scope && view !== "systems" ? /* @__PURE__ */ u$7(
            ColumnPicker,
            {
              columns: columns[view],
              defaultColumns: DEFAULT_COLUMNS[view],
              onChange: function(nextColumns) {
                setViewColumns(view, nextColumns);
              }
            }
          ) : null
        ]
      }
    ),
    /* @__PURE__ */ u$7("div", { class: "dm-body", children: [
      /* @__PURE__ */ u$7("section", { class: "dm-main", role: "tabpanel", "aria-label": VIEW_LABELS[view], children: renderWorkspace() }),
      renderDrawer()
    ] }),
    copyTarget ? /* @__PURE__ */ u$7(
      CopyToSitesDialog,
      {
        scope,
        systems: systemsState.systems,
        title: getFavoriteTitle(copyTarget),
        onClose: function() {
          setCopyTargetId(null);
        },
        onConfirm: handleCopyToSites
      }
    ) : null,
    importPreview ? /* @__PURE__ */ u$7(
      ImportDialog,
      {
        scope,
        systems: systemsState.systems,
        ...importPreview,
        onClose: function() {
          setImportPreview(null);
        },
        onConfirm: confirmImport
      }
    ) : null,
    deleteSystemTarget ? /* @__PURE__ */ u$7(
      DeleteSystemDialog,
      {
        system: deleteSystemTarget,
        onClose: function() {
          setDeleteSystemId(null);
        },
        onConfirm: handleDeleteSystem
      }
    ) : null,
    confirmDialog
  ] });
}
const mountNode = document.getElementById("app");
if (mountNode) G$4(/* @__PURE__ */ u$7(App, {}), mountNode);
