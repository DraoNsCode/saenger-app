import test from 'node:test';
import assert from 'node:assert/strict';
import { geraetVon } from '../js/startbildschirm.js';

const iphone = (version, browser = `Version/${version}`) => `Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) ${browser} Mobile/15E148 Safari/604.1`;

// Wortlaut und Zeichen der Menüs: Apples Benutzerhandbuch für iOS 26 und 27 (js/startbildschirm.js)
test('Startbildschirm: Gerät und Menüzeichen je Safari', () => {
  assert.deepEqual(geraetVon(iphone('18.6')), { system: 'iphone', menue: null, alt: true });
  assert.deepEqual(geraetVon(iphone('26.0')), { system: 'iphone', menue: 'mehr', alt: false });
  assert.deepEqual(geraetVon(iphone('27.1')), { system: 'iphone', menue: 'seitenmenue', alt: false });
  assert.deepEqual(geraetVon(iphone('', 'CriOS/140.0')), { system: 'iphone', menue: null, alt: false }, 'Chrome auf dem iPhone');
  const mac = 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Safari/605.1.15';
  assert.equal(geraetVon(mac, 5).system, 'ipad', 'das iPad gibt sich als Mac aus');
  assert.equal(geraetVon(mac, 0).system, null, 'am Mac kein Hinweis');
  assert.equal(geraetVon('Mozilla/5.0 (Linux; Android 10; K) Chrome/140.0.0.0 Mobile Safari/537.36').system, 'android');
  assert.equal(geraetVon('Mozilla/5.0 (Windows NT 10.0; Win64; x64) Chrome/140.0.0.0 Safari/537.36').system, null);
});
