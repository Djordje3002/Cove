/** Bundle the static GitHub Pages entry point for offline use. */
import {readFileSync, writeFileSync} from 'node:fs'

const read = (file, encoding = 'utf8') => readFileSync(new URL(file, import.meta.url), encoding)
const inlineCSS = file => read(file).replace(/url\(([^)]+\.jpg)\)/g,
  (_, image) => 'url(data:image/jpeg;base64,' + read(image, 'base64') + ')')
const html = read('index.html')
  .replace(/<link rel="stylesheet" href="([^"]+)">/g, (_, file) => '<style>' + inlineCSS(file.split('?')[0]) + '</style>')
  .replace(/<script src="([^"]+)"><\/script>/g, (_, file) => '<script>' + read(file.split('?')[0]) + '</script>')
  .replace('href="water.jpg"', () => 'href="data:image/jpeg;base64,' + read('water.jpg','base64') + '"')
  .replace(/src="([^"]+\.jpg)"/g, (_, file) => 'src="data:image/jpeg;base64,' + read(file, 'base64') + '"')

writeFileSync('Cove.html', html)
console.log('Created Cove.html')
