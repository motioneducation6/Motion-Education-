// Optional convenience export. The original files also work directly from disk.
import {readFileSync, writeFileSync} from 'node:fs';
const read = name => readFileSync(new URL(name,import.meta.url),'utf8');
const result = read('index.html')
  .replace('<link rel="stylesheet" href="styles.css">', () => '<style>\n'+read('styles.css')+'</style>')
  .replace(/<script src="([\w.-]+)"><\/script>/g, (_,name) => '<script>\n'+read(name)+'</script>');
writeFileSync(new URL('Postlane.html',import.meta.url), result);
console.log('Created Postlane.html');
