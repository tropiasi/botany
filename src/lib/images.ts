/**
 * Botanical photography is loaded from Wikipedia / Wikimedia Commons (freely licensed).
 * Lead images for all species are resolved in a single CORS-enabled API request,
 * then cached in LocalStorage for a week. If the network or an image fails,
 * components fall back to generated botanical artwork.
 */
import { useEffect, useState } from 'react';
import { SPECIES } from '../data/species';

const CACHE_KEY = 'botany:images:v2';
const TTL = 7 * 24 * 3600 * 1000;

type ImageMap = Record<string, string>; // species id -> url

let memory: ImageMap | null = null;
let inflight: Promise<ImageMap> | null = null;
const listeners = new Set<(m: ImageMap) => void>();

function readCache(): ImageMap | null {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const { at, map } = JSON.parse(raw) as { at: number; map: ImageMap };
    if (Date.now() - at > TTL || !map || !Object.keys(map).length) return null;
    return map;
  } catch {
    return null;
  }
}

async function resolveImages(): Promise<ImageMap> {
  const titles = SPECIES.map((s) => s.wiki);
  const url =
    'https://en.wikipedia.org/w/api.php?action=query&format=json&formatversion=2&origin=*' +
    '&redirects=1&prop=pageimages&piprop=thumbnail&pithumbsize=1280&titles=' +
    encodeURIComponent(titles.join('|'));
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Image lookup failed: ${res.status}`);
  const data = await res.json();
  const q = data.query ?? {};
  // Map requested title -> final page title through normalization & redirects.
  const hop = new Map<string, string>();
  for (const n of q.normalized ?? []) hop.set(n.from, n.to);
  for (const r of q.redirects ?? []) hop.set(r.from, r.to);
  const finalTitle = (t: string) => {
    let cur = t;
    for (let i = 0; i < 4 && hop.has(cur); i++) cur = hop.get(cur)!;
    return cur;
  };
  const byTitle = new Map<string, string>();
  for (const p of q.pages ?? []) if (p.thumbnail?.source) byTitle.set(p.title, p.thumbnail.source);
  const map: ImageMap = {};
  for (const s of SPECIES) {
    const src = byTitle.get(finalTitle(s.wiki));
    if (src) map[s.id] = src;
  }
  return map;
}

function load(): Promise<ImageMap> {
  if (memory) return Promise.resolve(memory);
  const cached = readCache();
  if (cached) {
    memory = cached;
    return Promise.resolve(cached);
  }
  if (!inflight) {
    inflight = resolveImages()
      .then((map) => {
        memory = map;
        try {
          localStorage.setItem(CACHE_KEY, JSON.stringify({ at: Date.now(), map }));
        } catch {
          /* storage full: ignore */
        }
        listeners.forEach((l) => l(map));
        return map;
      })
      .catch(() => {
        memory = {};
        return {};
      });
  }
  return inflight;
}

export function useSpeciesImage(speciesId: string | undefined): string | undefined {
  const [map, setMap] = useState<ImageMap | null>(memory ?? readCache());
  useEffect(() => {
    let alive = true;
    const l = (m: ImageMap) => alive && setMap(m);
    listeners.add(l);
    load().then(l);
    return () => {
      alive = false;
      listeners.delete(l);
    };
  }, []);
  return speciesId && map ? map[speciesId] : undefined;
}
