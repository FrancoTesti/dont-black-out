import * as THREE from 'three';

let cachedGradientMap: THREE.DataTexture | null = null;

/**
 * Shared 4-band gradient texture for crisp comic/cel-shaded lighting
 * inspired by Telltale-style graphics.
 */
export function getToonGradientMap(): THREE.DataTexture {
  if (cachedGradientMap) return cachedGradientMap;

  const colors = new Uint8Array([
    55, 55, 65, 255,
    120, 120, 132, 255,
    195, 195, 205, 255,
    255, 255, 255, 255,
  ]);

  const texture = new THREE.DataTexture(colors, 4, 1, THREE.RGBAFormat);
  texture.minFilter = THREE.NearestFilter;
  texture.magFilter = THREE.NearestFilter;
  texture.generateMipmaps = false;
  texture.needsUpdate = true;

  cachedGradientMap = texture;
  return texture;
}

export const INK_COLOR = '#090712';
