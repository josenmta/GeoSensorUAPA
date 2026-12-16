import { test } from 'node:test';
import assert from 'node:assert/strict';
import { distanciaHaversine, estaDentro } from './haversine.ts';

test('mismo punto: distancia 0', () => {
  assert.equal(distanciaHaversine({ lat: 19.45, lng: -70.69 }, { lat: 19.45, lng: -70.69 }), 0);
});

test('un grado de latitud son unos 111.19 km', () => {
  const d = distanciaHaversine({ lat: 0, lng: 0 }, { lat: 1, lng: 0 });
  assert.ok(Math.abs(d - 111_195) < 5);
});

test('dentro y fuera de un radio de 100 m', () => {
  const centro = { lat: 19.45, lng: -70.69 };
  assert.equal(estaDentro({ lat: 19.4505, lng: -70.69 }, centro, 100), true); // ~56 m
  assert.equal(estaDentro({ lat: 19.452, lng: -70.69 }, centro, 100), false); // ~222 m
});
