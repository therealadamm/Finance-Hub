// A stand-in 3D car until you add a photo, built from a few measurements (no real model is copied). Drawing only.
export const car3d = (() => {
  const SHAPES = {
    sedan: { L: 4.6, W: .9, r: .33, ax: [.9, 3.53], g: .2,
      deck: [[0,.72],[.35,.83],[1.2,.97],[1.8,1],[3.4,1.02],[4.1,1.06],[4.6,1.0]],
      roof: [[1.22,.94],[1.65,1.16],[2.15,1.38],[2.6,1.455],[3.0,1.44],[3.5,1.33],[4.0,1.12],[4.16,1.03]], top: [2.12, 3.2], quarter: 3.62 },
    hatch: { L: 3.9, W: .86, r: .31, ax: [.76, 3.26], g: .2,
      deck: [[0,.76],[.3,.87],[.9,.99],[1.5,1.02],[3.0,1.06],[3.9,1.04]],
      roof: [[.88,.96],[1.3,1.2],[1.75,1.42],[2.2,1.5],[2.9,1.49],[3.4,1.42],[3.66,1.26],[3.84,1.03]], top: [1.7, 3.4], quarter: 3.16 },
    suv: { L: 4.4, W: .93, r: .37, ax: [.88, 3.5], g: .27,
      deck: [[0,.9],[.3,1.02],[1.0,1.11],[1.7,1.14],[3.4,1.18],[4.4,1.14]],
      roof: [[1.06,1.07],[1.5,1.33],[1.95,1.56],[2.45,1.65],[3.3,1.63],[3.9,1.54],[4.15,1.38],[4.33,1.15]], top: [1.9, 3.85], quarter: 3.56 },
  };
  const hermite = (p) => (x) => {
    let i = 0; while (i < p.length - 2 && x > p[i + 1][0]) i++;
    const m = (k) => { const a = p[Math.max(0, k - 1)], b = p[Math.min(p.length - 1, k + 1)]; return (b[1] - a[1]) / (b[0] - a[0]); };
    const [x0, y0] = p[i], [x1, y1] = p[i + 1], h = x1 - x0, t = Math.min(1, Math.max(0, (x - x0) / h)), t2 = t * t, t3 = t2 * t;
    return (2*t3-3*t2+1)*y0 + (t3-2*t2+t)*h*m(i) + (3*t2-2*t3)*y1 + (t3-t2)*h*m(i+1);
  };
  const el = document.createElement('div');
  let T, ren, scene, cam, holder, paint, mats, yaw = .6, want = null, raf, loading;

  function grid(nx, nu, at, matOf, list) {
    const pos = [], groups = list.map(() => []);
    for (let i = 0; i <= nx; i++) for (let j = 0; j <= nu; j++) pos.push(...at(i / nx, j / nu));
    for (let i = 0; i < nx; i++) for (let j = 0; j < nu; j++) {
      const a = i * (nu + 1) + j, b = a + nu + 1;
      groups[matOf((i + .5) / nx, (j + .5) / nu)].push(a, a + 1, b, b, a + 1, b + 1);
    }
    const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3));
    let s = 0; groups.forEach((x, k) => { g.addGroup(s, x.length, k); s += x.length; });
    g.setIndex(groups.flat()); g.computeVertexNormals();
    return new T.Mesh(g, list);
  }

  function build(kind) {
    const s = SHAPES[kind], car = new T.Group(), deck = hermite(s.deck), roof = hermite(s.roof), { L, W, r } = s, R = r + .065;
    const half = new T.Group();
    const wide = (x) => W * (1 - .13 * Math.pow(Math.abs(x / L - .5) * 2, 5));
    // body: side, shoulder, then across the bonnet and boot
    const E = .3;
    const body = grid(150, 30, (f, u) => {
      // stations bunch up at both ends so the nose and tail round off smoothly
      let x, k = 1; const e = .12;
      if (f < e) { const a = f / e * Math.PI / 2; x = E * (1 - Math.cos(a) ** .5 ); x = E * (1 - Math.pow(Math.cos(a), .5)); k = Math.pow(Math.sin(a), .5); }
      else if (f > 1 - e) { const a = (1 - f) / e * Math.PI / 2; x = L - E * (1 - Math.pow(Math.cos(a), .5)); k = Math.pow(Math.sin(a), .5); }
      else x = E + (L - 2 * E) * (f - e) / (1 - 2 * e);
      let yb = s.g + .03; const yt = deck(x), w = wide(x);
      for (const c of s.ax) { const d = Math.abs(x - c); if (d < R) yb = Math.max(yb, r + Math.sqrt(R * R - d * d)); }
      const ys = yt - .11; let y, z;
      const q0 = (yb - s.g) / (ys - s.g), zb = w * (.93 + .07 * Math.sin(Math.PI * (.12 + .72 * q0)));
      if (u < 2 / 30) { y = yb; z = zb * u * 15; }
      else if (u < .62) { const v = (u - 2 / 30) / (.62 - 2 / 30); y = yb + v * (ys - yb); const q = (y - s.g) / (ys - s.g);
        z = w * (.93 + .07 * Math.sin(Math.PI * (.12 + .72 * q))) + .014 * Math.exp(-(((q - .8) / .07) ** 2)) - .012 * Math.exp(-(((q - .28) / .12) ** 2)); }
      else { const a = (u - .62) / .38 * Math.PI / 2; z = w * .985 * Math.pow(Math.max(0, Math.cos(a)), .55); y = ys + .11 * Math.pow(Math.sin(a), .55); }
      const ym = .56; return [x, ym + (y - ym) * k, z * k];
    }, (f, u) => (u < 2 / 30 ? (f < .12 || f > .88 ? 0 : 1) : u < 4 / 30 ? 1 : 0), [paint, mats.trim]);
    half.add(body);
    // cabin: glass with painted roof and pillars
    const a0 = s.roof[0][0], a1 = s.roof[s.roof.length - 1][0];
    const cabin = grid(64, 26, (f, u) => {
      const x = a0 + (a1 - a0) * f, yt = Math.max(roof(x), deck(x) - .03), yb = deck(x) - .05, h = yt - yb;
      const w = wide(x) * .93, wt = w - .34 * Math.max(0, h - .03); let y, z;
      if (u < .5) { const v = u / .5; y = yb + v * h * .86; z = w + (wt - w) * v * .9; }
      else { const a = (u - .5) / .5 * Math.PI / 2; z = (w + (wt - w) * .9) * Math.pow(Math.max(0, Math.cos(a)), .5); y = yb + h * (.86 + .14 * Math.pow(Math.sin(a), .5)); }
      return [x, y, z];
    }, (f, u) => { const x = a0 + (a1 - a0) * f;
      if (x > s.top[0] && x < s.top[1]) return u > .461 ? 0 : (x > s.quarter ? 0 : 1);
      if (u > .461 && u < .66) return 0;
      return u <= .461 && (x > s.quarter || x < a0 + .3) ? 0 : 1; }, [paint, mats.glass]);
    half.add(cabin);
    half.updateMatrixWorld(true);
    // parts pressed onto the surface by casting rays at it
    const ray = new T.Raycaster();
    const press = (n, m, from, mat, lift = .006) => {
      const pos = [], ok = []; const idx = [];
      for (let i = 0; i <= n; i++) for (let j = 0; j <= m; j++) {
        const { o, d } = from(i / n, j / m); ray.set(new T.Vector3(...o), new T.Vector3(...d));
        const h = ray.intersectObject(body)[0]; ok.push(!!h);
        const p = h ? h.point.addScaledVector(ray.ray.direction, -lift) : new T.Vector3(...o); pos.push(p.x, p.y, p.z);
      }
      for (let i = 0; i < n; i++) for (let j = 0; j < m; j++) { const a = i * (m + 1) + j, b = a + m + 1;
        const at = (k) => pos[k * 3], xs = [at(a), at(b), at(a + 1), at(b + 1)];
        if (ok[a] && ok[b] && ok[a + 1] && ok[b + 1] && Math.max(...xs) - Math.min(...xs) < .22) idx.push(a, a + 1, b, b, a + 1, b + 1); }
      const g = new T.BufferGeometry(); g.setAttribute('position', new T.Float32BufferAttribute(pos, 3)); g.setIndex(idx); g.computeVertexNormals();
      half.add(new T.Mesh(g, mat));
    };
    body.material.forEach((m) => (m.side = T.DoubleSide));
    const nose = s.deck[0][1], tail = s.deck[s.deck.length - 1][1], lerp = (a, b, t) => a + (b - a) * t;
    const front = (z, y) => ({ o: [-1, y, z], d: [1, 0, 0] }), back = (z, y) => ({ o: [L + 1, y, z], d: [-1, 0, 0] }), side = (x, y) => ({ o: [x, y, 2], d: [0, 0, -1] });
    press(14, 3, (i, j) => front(lerp(.44, W * .91, i), nose - .155 + .05 * i + lerp(-.05, .035, j) * (1 - .35 * i)), mats.lamp);
    press(14, 1, (i, j) => front(lerp(.42, W * .91, i), nose - .215 + .06 * i + .016 * j), mats.drl, .01);
    press(8, 4, (i, j) => front(lerp(.001, .5 - .1 * (1 - j), i), lerp(s.g + .16, nose - .2, j)), mats.trim);
    for (let k = 1; k < 5; k++) press(6, 1, (i, j) => front(lerp(.001, .4 + .02 * k, i), lerp(s.g + .16, nose - .2, k / 5) + .009 * j), mats.chrome, .012);
    press(6, 2, (i, j) => front(lerp(.56, .74, i), lerp(s.g + .12, s.g + .23, j)), mats.trim);
    press(16, 2, (i, j) => back(lerp(.001, W * .9, i), tail - .2 + lerp(0, .035 + .05 * i * i, j)), mats.tail);
    press(8, 2, (i, j) => back(lerp(.001, .62, i), lerp(s.g + .17, s.g + .27, j)), mats.trim);
    press(4, 2, (i, j) => back(lerp(.001, .26, i), lerp(tail - .38, tail - .27, j)), mats.plate, .01);
    press(4, 2, (i, j) => front(lerp(.001, .26, i), lerp(s.g + .2, s.g + .31, j)), mats.plate, .018);
    const mid = (s.ax[0] + s.ax[1]) / 2 + .05, by = deck(mid) - .1;
    for (const x of [s.ax[0] + R + .07, mid, s.ax[1] - R + .12]) press(1, 12, (i, j) => side(x + .009 * i, lerp(s.ax[1] - R + .12 === x ? r + R * .9 : s.g + .14, by, j)), mats.seam, .003);
    for (const x of [mid - .24, s.ax[1] - R - .1]) press(5, 2, (i, j) => side(x + .17 * i, by - .09 + .026 * j), mats.chrome, .018);
    press(20, 1, (i, j) => side(lerp(s.ax[0] + R + .04, s.ax[1] - R - .04, i), s.g + .1 + .012 * j), mats.chrome, .008);
    const mirror = new T.Mesh(new T.SphereGeometry(1, 20, 14), paint); mirror.scale.set(.07, .065, .11); mirror.position.set(a0 + .62, deck(a0 + .6) + .06, W * .93 + .09); half.add(mirror);
    car.add(half); const other = half.clone(); other.scale.z = -1; car.add(other);
    // wheels
    const tyre = new T.TorusGeometry(r - .062, .066, 14, 44), rim = new T.CylinderGeometry(r - .1, r - .1, .02, 40), ring = new T.TorusGeometry(r - .095, .012, 8, 44), spoke = new T.BoxGeometry(.036, r - .11, .03), hub = new T.CylinderGeometry(.045, .045, .05, 20), well = new T.CylinderGeometry(R - .005, R - .005, .5, 36);
    for (const x of s.ax) for (const q of [1, -1]) {
      const w = new T.Group(), add = (g, m, f) => { const o = new T.Mesh(g, m); f && f(o); w.add(o); return o; };
      add(tyre, mats.tyre, (o) => o.scale.set(1, 1, 1.5)); add(rim, mats.disc, (o) => (o.rotation.x = Math.PI / 2)); add(ring, mats.rim, (o) => (o.position.z = .06 * q));
      for (let k = 0; k < 5; k++) for (const o2 of [-.13, .13]) { const p = new T.Group(); p.rotation.z = k * Math.PI * 2 / 5 + o2; const b = new T.Mesh(spoke, mats.rim); b.position.set(0, (r - .11) / 2, .055 * q); p.add(b); w.add(p); }
      add(hub, mats.rim, (o) => { o.rotation.x = Math.PI / 2; o.position.z = .05 * q; });
      w.position.set(x, r, q * (W - .115)); car.add(w);
      const h = new T.Mesh(well, mats.dark); h.rotation.x = Math.PI / 2; h.position.set(x, r + .005, q * (W - .4)); car.add(h);
    }
    const floorpan = new T.Mesh(new T.BoxGeometry(L - .5, .3, W * 1.5), mats.dark); floorpan.position.set(L / 2, s.g + .2, 0); car.add(floorpan);
    car.position.x = -L / 2;
    return car;
  }

  function env() {
    const s = new T.Scene(), box = (w, h, d, x, y, z, c) => { const m = new T.Mesh(new T.BoxGeometry(w, h, d), new T.MeshBasicMaterial({ color: c })); m.position.set(x, y, z); s.add(m); };
    s.background = new T.Color(0x15161a);
    const hot = new T.Color(1, .93, .82).multiplyScalar(7), cool = new T.Color(.75, .85, 1).multiplyScalar(2.2);
    for (const z of [-3.4, 0, 3.4]) box(14, .1, .7, 0, 6, z, hot);
    box(.1, 3, 9, 11, 3, 0, cool); box(.1, 2, 7, -11, 2.4, 0, cool); box(12, .5, .1, 0, 1.9, 10, cool); box(12, .5, .1, 0, 1.9, -10, cool); box(40, .1, 40, 0, -3, 0, new T.Color(.05, .05, .055));
    const p = new T.PMREMGenerator(ren), t = p.fromScene(s, .02).texture; p.dispose(); return t;
  }

  function draw() { raf = 0;
    if (want !== null) { yaw += (want - yaw) * .09; if (Math.abs(want - yaw) < .002) want = null; }
    holder.rotation.y = yaw; ren.render(scene, cam); if (want !== null) go(); }
  const go = () => { if (ren && !raf) raf = requestAnimationFrame(draw); };

  function size() { const w = el.clientWidth, h = el.clientHeight; if (!w) return; ren.setSize(w, h, false); cam.aspect = w / h; cam.position.z = 8.7 * Math.max(1, 1.05 / cam.aspect); cam.updateProjectionMatrix(); go(); }

  function start() {
    T = window.THREE;
    try { ren = new T.WebGLRenderer({ antialias: true }); } catch { return false; }
    ren.setPixelRatio(Math.min(devicePixelRatio, 2)); ren.outputEncoding = T.sRGBEncoding; ren.toneMapping = T.ACESFilmicToneMapping; ren.toneMappingExposure = .95;
    el.append(ren.domElement);
    scene = new T.Scene(); scene.background = new T.Color(0x141518); scene.fog = new T.Fog(0x141518, 9, 19); scene.environment = env();
    cam = new T.PerspectiveCamera(33, 1, .1, 60); cam.position.set(0, 1.75, 7.9); cam.lookAt(0, .78, 0);
    const M = (o) => new T.MeshStandardMaterial(o);
    paint = new T.MeshPhysicalMaterial({ color: new T.Color(0x8e9399).convertSRGBToLinear(), metalness: .35, roughness: .42, clearcoat: 1, clearcoatRoughness: .06 });
    mats = { glass: new T.MeshPhysicalMaterial({ color: 0x07090c, metalness: .1, roughness: .05, clearcoat: 1, side: 2 }), trim: M({ color: 0x0c0d0f, roughness: .55, side: 2 }), dark: M({ color: 0x030304, roughness: 1, envMapIntensity: .1 }), tyre: M({ color: 0x0d0d0e, roughness: .85 }), disc: M({ color: 0x1a1b1e, roughness: .6, metalness: .6 }), rim: M({ color: 0xc9ccd1, roughness: .28, metalness: .95 }), chrome: M({ color: 0xbfc3c9, roughness: .2, metalness: 1, side: 2 }), seam: new T.MeshBasicMaterial({ color: 0x08090a, side: 2, transparent: true, opacity: .75 }),
      lamp: new T.MeshPhysicalMaterial({ color: 0xaab4c0, roughness: .12, metalness: .6, clearcoat: 1, side: 2 }), drl: new T.MeshBasicMaterial({ color: 0xfff4dd, side: 2, toneMapped: false }), tail: new T.MeshBasicMaterial({ color: 0xd1261c, side: 2, toneMapped: false }), plate: M({ color: 0x111214, roughness: .5, side: 2 }) };
    holder = new T.Group(); scene.add(holder);
    // the office car park: wet-look floor, painted bay, concrete wall, strip lights
    const floor = new T.Mesh(new T.PlaneGeometry(60, 60), new T.MeshBasicMaterial({ color: 0x2e2f35, transparent: true, opacity: .8 })); floor.rotation.x = -Math.PI / 2; floor.renderOrder = 1; scene.add(floor);
    for (const x of [-3.1, 3.1]) { const l = new T.Mesh(new T.PlaneGeometry(.1, 8), new T.MeshBasicMaterial({ color: 0xb9b3a6 })); l.rotation.x = -Math.PI / 2; l.position.set(x, .004, -.5); l.renderOrder = 2; scene.add(l); }
    const wall = new T.Mesh(new T.PlaneGeometry(60, 9), new T.MeshBasicMaterial({ color: 0x4a4b52 })); wall.position.set(0, 4.5, -6.5); scene.add(wall);
    const band = new T.Mesh(new T.PlaneGeometry(60, .5), new T.MeshBasicMaterial({ color: 0x8a6338 })); band.position.set(0, 1.25, -6.48); scene.add(band);
    for (const x of [-4.6, 4.6]) { const c = new T.Mesh(new T.BoxGeometry(.8, 8, .8), new T.MeshBasicMaterial({ color: 0x25262b })); c.position.set(x, 4, -4.6); scene.add(c); }
    const c = document.createElement('canvas'); c.width = c.height = 128; const x = c.getContext('2d'), g = x.createRadialGradient(64, 64, 10, 64, 64, 64); g.addColorStop(0, 'rgba(0,0,0,.85)'); g.addColorStop(.6, 'rgba(0,0,0,.5)'); g.addColorStop(1, 'rgba(0,0,0,0)'); x.fillStyle = g; x.fillRect(0, 0, 128, 128);
    const sh = new T.Mesh(new T.PlaneGeometry(5.6, 2.7), new T.MeshBasicMaterial({ map: new T.CanvasTexture(c), transparent: true, depthWrite: false })); sh.rotation.x = -Math.PI / 2; sh.position.y = .006; sh.renderOrder = 3; holder.add(sh);
    let px = null; el.addEventListener('pointerdown', (e) => { px = e.clientX; want = null; try { el.setPointerCapture(e.pointerId); } catch {} });
    el.addEventListener('pointermove', (e) => { if (px === null) return; yaw += (e.clientX - px) * .011; px = e.clientX; go(); });
    for (const n of ['pointerup', 'pointercancel']) el.addEventListener(n, () => (px = null));
    const seen = new Set(), fix = (m) => { if (!seen.has(m)) { seen.add(m); m.color.convertSRGBToLinear(); } }; Object.values(mats).forEach(fix); scene.traverse((o) => o.material && fix(o.material)); scene.background.convertSRGBToLinear(); scene.fog.color.convertSRGBToLinear();
    new ResizeObserver(size).observe(el); size(); return true;
  }
  let now, car, twin; const cache = {};
  // The 3D library is big, so it loads only when a car has no photo.
  async function show(host, kind, moving) {
    host.append(el);
    loading ??= new Promise((done, no) => { const s = document.createElement('script'); s.src = 'vendor/three.min.js'; s.onload = done; s.onerror = no; document.head.append(s); }).then(start);
    if (!await loading.catch(() => false)) return; // no WebGL: the bay just stays empty
    if (kind !== now) {
      if (car) holder.remove(car, twin);
      if (!cache[kind]) { const a = build(kind), b = a.clone(); b.scale.y = -1; cache[kind] = [a, b]; }
      [car, twin] = cache[kind]; holder.add(car, twin); now = kind;
      if (moving) { yaw = 1.5; want = .6; }
    }
    size();
  }
  return { show };
})();
