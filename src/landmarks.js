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

// Each rooftop has one architectural motif repeated at close and skyline scale.
function districtDetails(district, g, light) {
  const brass = standard(0xc3924e, 0.72, 0.33);
  const linen = standard(0xf3d4a6, 0.08, 0.87);
  switch (district.label) {
    case "RELAY":
      for (const s of [-1, 1]) {
        const mast = group(g, s * 22.93, 0, -13);
        for (const side of [-1, 1]) {
          rod(mast, steel, V(1.67 * side, 0, 0), V(0.18 * side, 19, 0), 0.1);
          for (let i = 0; i < 11; i++) {
            const j = 1.67 - i * 0.133;
            rod(mast, carbon, V(j * side, i * 1.7, 0), V((0.133 - j) * side, i * 1.7 + 1.7, 0), 0.072);
          }
        }
        cyl(mast, steel, 0, 19, 0, 0.12, 9);
        for (let k = 0; k < 4; k++) {
          cyl(mast, k === 0 ? light : slate, 0, 15 + k * 1.45, 0, 1.83 - 0.31 * k, 0.15);
        }
        orb(mast, ruby, 0, 23.6, 0, 0.21);
      }
      break;
    case "EXCHANGE":
      for (const s of [-1, 1])
        for (let z of [-10, 0, 10]) {
          const market = group(g, s * 10, 7.36, z);
          market.rotation.y = -s * 0.27;
          box(market, carbon, 0, 0, 0, 9, 1.72, 0.18);
          box(market, light, 0, -0.83, 0.12, 9, 0.05, 0.034);
          for (const x of [-3.6, 3.6]) cyl(market, steel, x, 1.67, 0, 0.04, 1.73);
          for (let k = 0; k < 46; k++) {
            const y = 0.36 * Math.sin(k * 0.24 + z) + 0.11 * Math.cos(k * 1.1);
            box(
              market,
              k % 7 < 4 ? ice : mint,
              k * 0.174 - 3.96,
              y,
              0.127,
              0.083,
              0.115 + 0.18 * Math.abs(Math.sin(k)),
              0.04,
            );
          }
        }
      break;
    case "MARKET":
      for (const s of [-1, 1])
        for (let j = 0; j < 4; j++) {
          const stall = group(g, s * 22.32, 0, j * 8.44 - 12);
          stall.rotation.y = (-s * PI) / 2;
          box(stall, carbon, 0, 2.36, -0.15, 8.3, 4.7, 0.38);
          for (let i = -5; i <= 5; i++) {
            box(stall, i % 2 ? paint : linen, i * 0.75, 5.14, 0.87, 0.74, 0.137, 2.5).rotation.x = 0.26;
            box(stall, i % 2 ? paint : linen, i * 0.75, 4.52, 2, 0.74, 0.57, 0.078);
            for (let k = 0; k < 4; k++)
              box(
                stall,
                (i + k) % 4 === 0 ? amber : brass,
                i * 0.74,
                1.12 + k * 0.81,
                0.013,
                0.65,
                0.72,
                0.08,
              );
          }
          box(stall, slate, 0, 0.92, 0.12, 8.22, 0.184, 0.54);
        }
      break;
    case "FREIGHT":
      for (const s of [-1, 1])
        for (let k = 0; k < 5; k++) {
          const q = group(g, s * 24.4, 0, 7 * k - 14);
          const count = k === 2 ? 4 : (k % 3) + 1;
          for (let j = 0; j < count; j++) {
            box(q, (j + k) % 3 ? paint : steel, 0, 1.49 + j * 3, 0, 4.35, 2.97, 6.92);
            for (let i = -7; i <= 7; i++)
              box(q, carbon, -2.19 * s, 1.49 + j * 3, i * 0.42, 0.14, 2.8, 0.075);
            for (let i of [-1, 1]) box(q, brass, -2.22 * s, 1.49 + j * 3, i * 3.18, 0.12, 2.92, 0.18);
          }
        }
      break;
    case "ARRAY":
      for (let s of [-1, 1])
        for (let k = 0; k < 8; k++) {
          const tile = group(g, s * 23.54, 4.24, k * 4.9 - 17.1);
          tile.rotation.order = "YXZ";
          tile.rotation.y = (-s * PI) / 2;
          tile.rotation.x = -0.48;
          box(tile, obsidian, 0, 0, 0, 4.75, 5.3, 0.23);
          for (let i = -4; i < 5; i++) {
            box(tile, steel, i * 0.52, 0, 0.13, 0.042, 5.26, 0.018);
            box(tile, i === 0 ? light : steel, 0, i * 0.6, 0.13, 4.74, 0.034, 0.018);
          }
        }
      break;
    case "GARDEN": {
      const petal = flat(0xffbdb5, 1.08);
      for (let s of [-1, 1])
        for (let k = 0; k < 4; k++) {
          const a = group(g, s * 22.44, 0, -15 + k * 10);
          a.rotation.y = (-s * PI) / 2;
          for (let b of [-1, 1]) {
            cyl(a, paint, b * 3.35, 3.79, 0, 0.29, 7.65);
            cyl(a, brass, b * 3.35, 1.31, 0, 0.33, 0.72);
          }
          box(a, paint, 0, 6.13, 0, 8.2, 0.46, 0.6);
          box(a, carbon, 0, 7.47, 0, 9.77, 0.61, 0.96);
          box(a, brass, 0, 7.03, 0, 9.55, 0.18, 0.87);
        }
      for (let i = 0; i < 990; i++) {
        const x = Math.sin(i * 13.65) * 16,
          z = Math.cos(i * 4.582) * 18;
        mesh(g, gemGeo, petal, x, 0.026, z, 0.059, 0.012, 0.034).rotation.y = i * 2.4;
      }
      break;
    }
    case "TRANSIT":
      for (let s of [-1, 1])
        for (let k = 0; k < 5; k++) {
          const sign = group(g, s * 14.6, 6.18, k * 7.5 - 15);
          box(sign, carbon, 0, 0, 0, 6.28, 1.45, 0.2);
          stencil(sign, "0" + (5 - k), white, -1.88, 0, 0.13, 0.79);
          for (let j = 0; j < 4; j++)
            for (let v of [-1, 1]) {
              box(
                sign,
                j === 0 ? white : light,
                j * 0.81 - 0.28,
                v * 0.203,
                0.131,
                0.114,
                0.6,
                0.03,
              ).rotation.z = -s * v * 0.68;
            }
          for (let j of [-2, 2]) cyl(sign, steel, j, 1.6, 0, 0.046, 2.42);
        }
      break;
    case "KERNEL":
      for (let s of [-1, 1])
        for (let k = 0; k < 5; k++) {
          const h = 19 - k * 2.5,
            a = group(g, s * (22.68 + k * 0.35), 0, -17 + k * 8);
          for (let j = -2; j <= 2; j++) {
            const peak = h - Math.abs(j) * 1.65;
            box(a, obsidian, 0, 0.5 * peak, j * 0.78, 1.28, peak, 0.74);
            box(a, j === 0 ? light : ember, -0.65 * s, 0.55 * peak, j * 0.78, 0.026, peak * 0.83, 0.041);
            box(a, brass, 0, peak, j * 0.78, 1.31, 0.072, 0.76);
          }
        }
      break;
  }
}
