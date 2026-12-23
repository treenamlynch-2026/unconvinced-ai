export function blend(c, x, y, r, level, allowed) {
  if (!level) return;
  const l = Math.max(0, Math.floor(x - r)),
    t = Math.max(0, Math.floor(y - r)),
    w = Math.min(c.canvas.width, Math.ceil(x + r)) - l,
    h = Math.min(c.canvas.height, Math.ceil(y + r)) - t;
  if (w <= 0 || h <= 0) return;
  const img = c.getImageData(l, t, w, h),
    d = img.data;
  let mass = 0,
    weight = 0,
    R = 0,
    G = 0,
    B = 0;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (allowed && !allowed[(t+j)*c.canvas.width+l+i]) continue;
      let f = 1 - ((l + i + 0.5 - x) ** 2 + (t + j + 0.5 - y) ** 2) / (r * r);
      if (f <= 0) continue;
      let k = (j * w + i) * 4,
        a = d[k + 3] * f * f;
      weight += f * f;
      mass += a;
      R += a * d[k];
      G += a * d[k + 1];
      B += a * d[k + 2];
    }
  if (!mass) return;
  R /= mass;
  G /= mass;
  B /= mass;
  for (let j = 0; j < h; j++)
    for (let i = 0; i < w; i++) {
      if (allowed && !allowed[(t+j)*c.canvas.width+l+i]) continue;
      let f = 1 - ((l + i + 0.5 - x) ** 2 + (t + j + 0.5 - y) ** 2) / (r * r);
      if (f <= 0) continue;
      let k = (j * w + i) * 4,
        m = (f * f * level) / 100,
        keep = d[k + 3] * (1 - m),
        mix = (m * mass) / weight,
        total = keep + mix;
      d[k] = (keep * d[k] + mix * R) / total;
      d[k + 1] = (keep * d[k + 1] + mix * G) / total;
      d[k + 2] = (keep * d[k + 2] + mix * B) / total;
      d[k + 3] = total;
    }
  c.putImageData(img, l, t);
}
