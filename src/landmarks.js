// These assemblies sit on the cover, on the perimeter or above the walkable deck.
// Moving parts live outside the rigid rooftop batches.
const machines = [];
function rotor(x, y, z, spin, axis = "y") {
  const model = group(scene, x, y, z);
  machines.push({ model, spin, axis });
  return model;
}
function landmark(i, g, light) {
  const z = roofZ(i),
    config = districts[i];
  switch (config.label) {
    case "MARKET": {
      const lantern = flat(0xff451a, 3.1);
      for (let lane of [-12, -4, 4, 12]) {
        let last;
        for (let k = -10; k <= 10; k++) {
          const x = k * 2.14,
            y = 6.1 + k * k * 0.028 + 0.7 * Math.sin(lane);
          const p = V(x, y, lane);
          if (last) rod(g, carbon, last, p, 0.027, 5);
          last = p;
          const m = k % 3 === 0 ? amber : k % 3 === 1 ? light : lantern;
          cyl(g, carbon, x, y - 0.47, lane, 0.19, 1.02);
          cyl(g, m, x, y - 0.5, lane, 0.303, 0.7, "y", 10);
          for (let j = -1; j <= 1; j += 2) cyl(g, carbon, x, y - 0.5 + j * 0.304, lane, 0.317, 0.039);
          if (k % 4 === 0) glow(g, 0xff643a, x, y - 0.46, lane, 2.5, 2, 0.64);
        }
        for (let s of [-1, 1]) cyl(g, steel, 21.45 * s, 4.8, lane, 0.15, 9.6);
      }
      for (const [x, d, w, l, h, type] of config.cover) {
        if (type !== 2) continue;
        for (let s of [-1, 1]) cyl(g, steel, x + s * (w * 0.5 - 0.21), 2, d, 0.071, 4);
        for (let k = 0; k < 10; k++)
          box(
            g,
            k % 2 ? ivory : paint,
            x + (w * (k - 4.5)) / 10,
            3.87,
            d,
            w * 0.108,
            0.083,
            l + 0.65,
          ).rotation.x = 0.17;
        box(g, carbon, x, 3.34, d + l * 0.54, w * 0.76, 0.72, 0.085);
        stencil(g, "OPEN", light, x, 3.34, d + l * 0.54 + 0.071, 0.462);
      }
      break;
    }
    case "FREIGHT": {
      for (let side of [-1, 1]) {
        let base = group(g, side * 21.67, 0, side * 9);
        box(base, paint, 0, 6, 0, 0.55, 12, 1.1);
        for (let j = -1; j <= 1; j += 2) {
          box(base, slate, 0, 5, j * 0.39, 0.64, 10, 0.12);
          rod(base, steel, V(0, 12, j * 0.34), V(-side * 12, 9, j * 0.34), 0.075);
        }
        box(base, paint, -side * 9, 9, 0, 22, 1.1, 1.18);
        box(base, amber, -side * 9, 8.4, 0, 21, 0.088, 0.98);
        for (let k = 0; k < 19; k++)
          box(base, carbon, -side * k, 9, 0.606, 0.26, 1.36, 0.12).rotation.z = k % 2 ? 0.73 : -0.73;
        let pod = group(base, -side * 13, 6.35, 0);
        shell(pod, side > 0 ? paint : steel, 0, 0, 0, 6, 2.27, 2.37, 0.18);
        for (let k = -6; k <= 6; k++) box(pod, slate, k * 0.425, 0, 0, 0.102, 2.12, 2.41);
        for (let s of [-1, 1]) {
          rod(pod, carbon, V(s * 2.7, 1, 0), V(s, 2.18, 0), 0.052);
          box(pod, ember, s * 2.81, 0, 0, 0.085, 2.34, 2.42);
        }
        glyph(pod, white, 0, 0, 1.25, 1.27);
      }
      break;
    }
    case "ARRAY": {
      for (const [x, d, w, l, h, type] of config.cover) {
        if (type !== 1 || w < 4) continue;
        const height = h + 2;
        cyl(g, steel, x, height - 1, d, 0.23, 2);
        const pivot = rotor(x, height, z + d, 0.47 + x * 0.016);
        const dish = group(pivot);
        dish.rotation.x = 0.77;
        const n = 22;
        for (let k = 0; k < n; k++) {
          const a = group(dish);
          a.rotation.y = (TAU * k) / n;
          rod(a, ceramic, V(0, 0, 0), V(0, 0.73, 2.39), 0.074);
          rod(
            a,
            light,
            V(0, 0.73, 2.39),
            V(2.39 * Math.sin(TAU / n), 0.73, 2.39 * Math.cos(TAU / n)),
            0.062,
          );
        }
        cyl(dish, carbon, 0, 1, 0, 0.106, 2);
        cyl(dish, white, 0, 2.01, 0, 0.215, 0.29);
        bake(pivot, false);
      }
      for (let k = 0; k < 3; k++) {
        const ring = rotor(0, 11 + k * 1.2, z, (k % 2 ? -0.48 : 0.44) * (k + 1));
        for (let j = 0; j < 16; j++) {
          const band = group(ring);
          band.rotation.y = (j * TAU) / 16;
          box(band, j % 4 === 0 ? light : steel, 0, 0, 5 + k * 0.74, 1.89 + k * 0.26, 0.27, 0.24);
        }
        bake(ring, false);
      }
      break;
    }
    case "GARDEN": {
      const blossoms = [
        standard(0xc94093, 0.1, 0.83),
        standard(0xff8697, 0.08, 0.85),
        standard(0x872864, 0.18, 0.64),
      ];
      const crown = new T.IcosahedronGeometry(1, 1);
      for (const [x, d, w, l, h, type] of config.cover) {
        if (type !== 0) continue;
        const trunk = group(g, x, h, d);
        cyl(trunk, carbon, 0, 1.34, 0, 0.228, 2.82);
        cyl(trunk, light, 0, 0.31, 0, 0.255, 0.08);
        for (let k = 0; k < 8; k++) {
          const a = k * 2.4,
            r = 0.88 + rand() * 1.35;
          const end = V(Math.sin(a) * r, 2.75 + rand() * 1.27, Math.cos(a) * r);
          rod(trunk, carbon, V(0, 0.82 + rand(), 0), end, 0.12);
          for (let j = 0; j < 6; j++) {
            const p = end.clone().add(V(rand() * 1.8 - 0.9, rand() - 0.33, rand() * 1.8 - 0.9));
            const shape = mesh(trunk, crown, blossoms[(k + j) % 3], p.x, p.y, p.z, 1.18, 0.68, 1.09);
            shape.rotation.y = rand() * PI;
            box(trunk, j % 2 ? light : white, p.x, p.y - 0.71, p.z, 0.063, 0.063, 0.063);
          }
          if (k % 3 === 0) {
            cyl(trunk, rubber, end.x, end.y - 0.85, end.z, 0.015, 1.8);
            cyl(trunk, light, end.x, end.y - 1.56, end.z, 0.11, 0.57);
          }
        }
      }
      break;
    }
    case "TRANSIT": {
      for (let j = -15; j <= 15; j += 5) {
        for (let s of [-1, 1]) {
          const points = [V(s * 21.67, 0, j), V(s * 21.67, 5, j), V(s * 12, 11, j), V(0, 11, j)];
          for (let k = 1; k < 4; k++) {
            rod(g, steel, points[k - 1], points[k], 0.53);
            rod(
              g,
              j % 2 ? light : blue,
              points[k - 1].clone().add(V(-0.23 * s, -0.34, 0.41)),
              points[k].clone().add(V(-0.23 * s, -0.34, 0.41)),
              0.1,
            );
          }
          box(g, carbon, s * 21.92, 2.6, j, 0.51, 5.2, 4.99);
          for (let k = 0; k < 3; k++) box(g, ice, s * 21.56, 1.2 + k * 0.18, j, 0.082, 0.058, 4.68);
        }
      }
      for (let k = -3; k <= 3; k++) {
        box(g, slate, k * 2.71, 11.57, 0, 2.68, 0.22, 33);
        box(g, k % 2 ? blue : light, k * 2.71, 10.46, 0, 0.115, 0.128, 33);
      }
      for (let k = 0; k < 4; k++) {
        const iris = rotor(0, 6.9, z - 20, (k % 2 ? 0.51 : -0.37) * (k + 1), "z");
        for (let j = 0; j < 20; j++) {
          const face = group(iris);
          face.rotation.z = (j * TAU) / 20;
          box(face, j % 4 === 0 ? white : light, 0, 2 + k * 0.364, 0, 0.48, 0.117, 0.2);
        }
        bake(iris, false);
      }
      break;
    }
  }
}
