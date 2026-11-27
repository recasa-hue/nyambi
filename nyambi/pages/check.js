const fs = require('fs');
const src = fs.readFileSync('d:/wirdasporto/27 Nov/nyambi/js/app.js', 'utf8');
const lines = src.split('\n');
lines.forEach((l, i) => {
  if (l.includes('``')) console.log('L'+(i+1)+':', l.substring(0,180));
});
