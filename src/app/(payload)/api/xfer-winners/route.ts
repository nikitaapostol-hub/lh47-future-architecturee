/* ВРЕМЕННО (08.12.2026): выгрузка 22 фото победителей премии для экрана награждения.
   Отдаёт только файлы из списка ниже и только по токену. Удалить после выгрузки. */
import { get } from '@vercel/blob'

const TOKEN = 'vt41C9BvfCwM8JEChrv8pwS5kIubwVGM'
const ALLOW = new Set([
  'award/2026-12-03/IMG_0017-Ro97lHfuXWkbegYt8k6kTZh427h0ML.jpeg',
  'award/2026-12-03/IMG_0020-9tyksMv5zFvaQ0L0DPl5SOXmYDb1NK.jpeg',
  'award/2026-12-03/IMG_0022-9apx5zzaEce8MCBmFuk8qORPdm4y5Z.jpeg',
  'award/2026-12-04/BLOC-LOCATIV-CALARASI-LkHTKenSPi5Sc2oACUQw7MTSiHhGbg.jpg',
  'award/2026-10-21/_1-KrkV22TORsGDhhKB1sKNC7d58SO5QB.jpg',
  'award/2026-10-21/_3-pUHYakkJyilL5JoZrE5Qs1AXIJVAAy.jpg',
  'award/2026-10-21/_3-3wkqd8rFb9IVgnrVnpTS36rZbcNHK4.jpg',
  'award/2026-10-20/R6MB2750-a1WJpy6fSvFlc1xOdFUri8xMYuUvbc.jpeg',
  'award/2026-10-20/R6MB2735-CIOaz1niJIbmXItCZ4CWKmT0KubIn5.jpeg',
  'award/2026-10-20/R6MB2770-YHMbBQVizjfmV4BNEsgjBtBfxOJvUQ.jpeg',
  'award/import/64/coexistence-garden-aranchii-01-81AN0UZBl54BmP3tzjd2O88bXORuHN.jpg',
  'award/import/64/coexistence-garden-aranchii-03-48MegPkdHkLYkgHGU0i9iZagu9czNP.jpg',
  'award/import/64/coexistence-garden-aranchii-12-QA8WLmoEDID4exf8RU3xiSFnBtI8Tv.jpg',
  'award/import/44/HERO_0_1-TSlVZOCVfR7i0ewX5ZRQgtAdkUUmoG.jpg',
  'award/import/44/05_MED_1-gLMNua35mGBcL3hNLUtnreiai30DpN.jpg',
  'award/import/44/DSC_2917-dZMBYgskxWmcjHIWusn4AenUdZlLa5.jpg',
  'award/2026-12-03/CAMERA_1-R8hRrlX1R9shOzedWLz9gKRGwbratq.jpg',
  'award/2026-12-03/CAMERA_8_NIGHT-yQwWpYkKTDpwtoyDtztPvZzvv7ySi1.jpg',
  'award/2026-12-03/CAMERA_10-U9OaDQcBAlbedxnXey7DYbMF42MgEr.jpg',
  'student/2026-10-20/png_vr_copy_3-xO8pp7TeblNjJ3fxSDgOeI0VofmL1p.png',
  'student/2026-10-20/Sala_de_conferinte-P1JIKfC2P3DgsBsCzI9u5nc2dYaogw.png',
  'student/2026-10-20/scari_copy-FlTK4ZyfUEBMaLvuKzOiBoYOmmYc1X.png',
])

export async function GET(request: Request): Promise<Response> {
  const url = new URL(request.url)
  const p = url.searchParams.get('p') || ''
  if (url.searchParams.get('t') !== TOKEN || !ALLOW.has(p)) return new Response('Not found', { status: 404 })
  const res = await get('applications/' + p, { access: 'private' })
  if (!res || res.statusCode !== 200) return new Response('Not found', { status: 404 })
  return new Response(res.stream, {
    headers: { 'Content-Type': res.blob.contentType || 'application/octet-stream', 'Cache-Control': 'private, no-store', 'X-Robots-Tag': 'noindex' },
  })
}
