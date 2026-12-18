"use client";

import { useEffect, useRef, useState } from "react";
import { countriesByIso, type Country } from "../data";
import { loadTexture } from "./globeAssets";

type Ring = [number, number][];
export type CountryFeature = {
  properties: { ADMIN: string; ADM0_A3: string };
  geometry: { type: "Polygon"; coordinates: Ring[] } | { type: "MultiPolygon"; coordinates: Ring[][] };
};

const rad = Math.PI / 180;
const width = 1536;
const height = width / 2;

// Project the texture onto the front hemisphere in one draw call. Picking uses
// the same inverse projection, so borders and touch targets stay aligned.
function renderer(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext("webgl2", { antialias: false, depth: false, alpha: true });
  if (!gl) return;
  const program = gl.createProgram()!;
  function attach(type: number, source: string) {
    const shader = gl!.createShader(type)!;
    gl!.shaderSource(shader, source);
    gl!.compileShader(shader);
    gl!.attachShader(program, shader);
    gl!.deleteShader(shader);
  }
  attach(gl.VERTEX_SHADER, `#version 300 es
    out vec2 pos;
    void main() {
      pos = vec2(gl_VertexID == 1 ? 3. : -1., gl_VertexID == 2 ? 3. : -1.);
      gl_Position = vec4(pos, 0., 1.);
    }`);
  attach(gl.FRAGMENT_SHADER, `#version 300 es
    precision highp float;
    in vec2 pos;
    uniform sampler2D earth;
    uniform vec3 view;
    out vec4 color;
    void main() {
      vec2 p = pos / view.z;
      float r = length(p);
      vec3 sky = vec3(.52,.85,.94);
      if (r > 1.) {
        float a = .46 * pow(max(0., 1. - (r - 1.) * 11.), 3.);
        color = vec4(sky * a, a);
        return;
      }
      float z = sqrt(max(0.,1. - dot(p,p)));
      float y = p.y * cos(view.y) + z * sin(view.y);
      float lon = atan(p.x, z * cos(view.y) - p.y * sin(view.y)) + view.x;
      vec2 uv = vec2(.5 + lon / 6.2831853, .5 - asin(clamp(y,-1.,1.)) / 3.14159265);
      vec3 surface = textureLod(earth, uv, 0.).rgb;
      float light = .70 + .36 * z + .13 * p.y - .09 * p.x;
      color = vec4(mix(surface * light, sky, .6 * pow(1. - z, 3.)), 1.);
    }`);
  gl.linkProgram(program);
  if (!gl.getProgramParameter(program, gl.LINK_STATUS)) {
    gl.deleteProgram(program);
    return;
  }
  gl.useProgram(program);
  const view = gl.getUniformLocation(program, "view");
  const texture = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, texture);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return {
    upload(map: HTMLCanvasElement) {
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, map);
    },
    draw(lon: number, lat: number, scale: number) {
      gl.viewport(0, 0, canvas.width, canvas.height);
      gl.uniform3f(view, lon, lat, scale);
      gl.drawArrays(gl.TRIANGLES, 0, 3);
    },
    dispose() {
      gl.deleteTexture(texture);
      gl.deleteProgram(program);
    },
  };
}

function outline({ geometry }: CountryFeature) {
  const path = new Path2D();
  const polygons = geometry.type === "Polygon" ? [geometry.coordinates] : geometry.coordinates;
  for (const polygon of polygons) {
    for (const ring of polygon) {
      ring.forEach(([lon, lat], i) => {
        const x = (lon + 180) * width / 360;
        const y = (90 - lat) * height / 180;
        if (i) path.lineTo(x, y);
        else path.moveTo(x, y);
      });
      path.closePath();
    }
  }
  return path;
}

export function MobileGlobe({ features, labels, selected, select, open, onReady, boundaryFailed }: {
  features: CountryFeature[];
  boundaryFailed: boolean;
  labels: Country[];
  selected: Country | null;
  select: (feature: CountryFeature) => void;
  open: (country: Country) => void;
  onReady: () => void;
}) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const markers = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const [earth, setEarth] = useState<HTMLImageElement | null>();
  const pose = useRef({ lon: 4 * rad, lat: 12 * rad, scale: .9 });

  useEffect(() => {
    let active = true;
    loadTexture().then(image => { if (active) setEarth(image); })
      .catch(() => { if (active) setEarth(null); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    const node = canvas.current;
    if (!node || earth === undefined || failed || (!features.length && !boundaryFailed)) return;
    const gpu = renderer(node);
    const map = document.createElement("canvas");
    map.width = width;
    map.height = height;
    const ctx = map.getContext("2d");
    if (!gpu || !ctx) {
      gpu?.dispose();
      const frame = requestAnimationFrame(() => { setFailed(true); onReady(); });
      return () => cancelAnimationFrame(frame);
    }
    ctx.fillStyle = "#103c61";
    ctx.fillRect(0, 0, width, height);
    if (earth) ctx.drawImage(earth, 0, 0);
    const paths = features.map(outline);
    paths.forEach((path, i) => {
      const iso = features[i].properties.ADM0_A3;
      const live = countriesByIso.has(iso);
      ctx.fillStyle = selected?.isoA3 === iso ? "#ff5f7a85" : live ? "#2dc4be54" : earth ? "#676f7726" : "#486675";
      ctx.strokeStyle = live ? "#70f7e1ec" : "#acb3b840";
      ctx.fill(path, "evenodd");
      ctx.stroke(path);
    });
    gpu.upload(map);

    const camera = pose.current;
    if (selected) {
      camera.lon = selected.longitude * rad;
      camera.lat = selected.latitude * rad;
    }
    const motion = matchMedia("(prefers-reduced-motion: reduce)");
    const fingers = new Map<number, PointerEvent>();
    let tap: PointerEvent | undefined;
    let frame = 0;
    let last = performance.now();
    let resume = last;
    function draw() {
      const { lon, lat, scale } = camera;
      gpu!.draw(lon, lat, scale);
      labels.forEach((country, i) => {
        const button = markers.current?.children[i] as HTMLElement | undefined;
        if (!button) return;
        const phi = country.latitude * rad;
        const delta = country.longitude * rad - lon;
        const z = Math.cos(phi) * Math.cos(delta);
        const front = z * Math.cos(lat) + Math.sin(phi) * Math.sin(lat);
        button.hidden = front < .26;
        if (button.hidden) return;
        const x = Math.cos(phi) * Math.sin(delta);
        const y = Math.sin(phi) * Math.cos(lat) - z * Math.sin(lat);
        button.style.left = (1 + x * scale) * 50 + "%";
        button.style.top = (1 - y * scale) * 50 + "%";
      });
    }
    function tick(now: number) {
      if (!motion.matches && !fingers.size && now >= resume && now - last >= 32) {
        camera.lon += Math.min(now - last, 50) * .00003;
        last = now;
        draw();
      }
      if (!motion.matches) frame = requestAnimationFrame(tick);
    }
    function start() {
      cancelAnimationFrame(frame);
      draw();
      if (!selected && !motion.matches) frame = requestAnimationFrame(tick);
    }
    function resize() {
      const side = Math.round(node!.clientWidth * Math.min(devicePixelRatio, 2));
      if (!side) return;
      node!.width = node!.height = side;
      draw();
    }
    const observer = new ResizeObserver(resize);
    observer.observe(node);
    resize();
    start();
    motion.addEventListener("change", start);
    onReady();

    const span = () => {
      const [a, b] = fingers.values();
      return Math.hypot(a.clientX - b.clientX, a.clientY - b.clientY);
    };
    const surface = node.parentElement!;
    let pendingTap: PointerEvent | undefined;
    surface.onpointerdown = e => {
      if (e.button !== 0) return;
      pendingTap = undefined;
      surface.setPointerCapture(e.pointerId);
      fingers.set(e.pointerId, e);
      tap = fingers.size === 1 ? e : undefined;
    };
    surface.onpointermove = e => {
      const old = fingers.get(e.pointerId);
      if (!old) return;
      if (tap && Math.hypot(e.clientX - tap.clientX, e.clientY - tap.clientY) > 6) tap = undefined;
      if (fingers.size === 2) {
        const distance = span();
        fingers.set(e.pointerId, e);
        camera.scale = Math.max(.72, Math.min(3, camera.scale * span() / Math.max(1, distance)));
      } else {
        const sensitivity = 2.8 / (node.clientWidth * camera.scale);
        camera.lon -= (e.clientX - old.clientX) * sensitivity;
        camera.lat = Math.max(-1.52, Math.min(1.52, camera.lat + (e.clientY - old.clientY) * sensitivity));
        fingers.set(e.pointerId, e);
      }
      draw();
    };
    surface.onpointerup = surface.onpointercancel = e => {
      fingers.delete(e.pointerId);
      resume = performance.now() + 1800;
      pendingTap = e.type === "pointerup" ? tap : undefined;
      tap = undefined;
    };
    // Wait for the touch-generated click before opening the full-screen panel.
    // Otherwise that click can land on a destination underneath the finger.
    surface.onclick = e => {
      if (!pendingTap) return;
      const label = pendingTap.target;
      pendingTap = undefined;
      if (label instanceof HTMLButtonElement) {
        if (e.target !== label) label.click();
        return;
      }
      const rect = node.getBoundingClientRect();
      const x = ((e.clientX - rect.left) / rect.width * 2 - 1) / camera.scale;
      const y = (1 - (e.clientY - rect.top) / rect.height * 2) / camera.scale;
      if (x*x + y*y > 1) return;
      const z = Math.sqrt(1 - x*x - y*y);
      const lat = Math.asin(y * Math.cos(camera.lat) + z * Math.sin(camera.lat));
      const lon = camera.lon + Math.atan2(x, z * Math.cos(camera.lat) - y * Math.sin(camera.lat));
      const u = (.5 + lon / (2 * Math.PI)) % 1;
      const index = paths.findIndex(path => ctx.isPointInPath(path, (u < 0 ? u + 1 : u) * width, (.5 - lat / Math.PI) * height, "evenodd"));
      if (index >= 0) select(features[index]);
    };
    return () => {
      cancelAnimationFrame(frame);
      observer.disconnect();
      motion.removeEventListener("change", start);
      surface.onpointerdown = surface.onpointermove = surface.onpointerup = surface.onpointercancel = null;
      surface.onclick = null;
      gpu.dispose();
    };
  }, [earth, features, labels, selected, select, onReady, failed, boundaryFailed]);

  if (failed) return <div className="map-preview" role="img" aria-label="World globe preview" />;
  return <div className="earth-surface">
    <canvas className="mobile-earth" ref={canvas} aria-label="Drag to rotate the globe, pinch to zoom" />
    <div className="earth-markers" ref={markers}>
      {labels.map(country => <button hidden type="button" key={country.id} aria-label={"Explore " + country.name} onClick={() => open(country)}>{country.name}</button>)}
    </div>
  </div>;
}
