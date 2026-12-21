// Original vector covers. The generated SVG uses only fixed shapes and colours.
(function () {
  'use strict';
  const repeat = (n, draw) => Array.from({length:n}, (_,i) => draw(i)).join('');
  const rings = (cx,cy,first,gap,n) => repeat(n, i =>
    '<circle cx="'+cx+'" cy="'+cy+'" r="'+(first+i*gap)+'" />');
  const petals = (n,rx,ry) => repeat(n,i =>
    '<ellipse cy="-36" rx="'+rx+'" ry="'+ry+'" transform="rotate('+(i*360/n)+')"/>');
  const svg = (background,body) => '<svg viewBox="0 0 320 200" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">'+
    '<rect width="320" height="200" fill="'+background+'"/>'+body+'</svg>';
  const art = {
    Track: svg('#FF653C',
      '<g transform="rotate(-19 160 100)">'+
      '<path fill="#FFB076" d="M-80 -60H400V37H-80z"/>'+
      '<path d="M-40 251C43 251 12 120 154 120H400" fill="none" stroke="#B13934" stroke-width="35"/>'+
      '<g fill="none" stroke="#FFEECF" stroke-width="3">'+
      repeat(7,i=>'<path d="M-40 '+(140+i*37)+'C'+(5+12*i)+' '+(140+i*37)+' '+(-14+18*i)+' '+(-9+i*37)+' 154 '+(-9+i*37)+'H400"/>')+
      '</g><path fill="#263037" d="M61 269Q95 212 172 212H396V292Z"/>'+
      '<g fill="#FFF5D9" font-family="Arial,sans-serif" font-weight="900" font-size="31" font-style="italic">'+
      repeat(5,i=>'<text x="'+(219-11*i)+'" y="'+(21+i*37)+'">'+(i+1)+'</text>')+
      '</g><path d="M166 -15l-50 188m57-188-50 188" stroke="#FFF1D9" stroke-width="3"/></g>'),
    Layers: svg('#CBC1FF',
      '<circle cx="260" cy="46" r="77" fill="#A394FF"/>'+
      '<g fill="none" stroke="#241955" stroke-width="2">'+rings(22,204,14,9,9)+'</g>'+
      '<g transform="translate(174 136) rotate(-10) skewX(14)">'+
      ['#20173C','#5745EA','#FFFFFF','#CCFF71'].map((fill,i)=>
        '<path d="M-104 '+(-22*i)+'l87-47 120 21-87 51z" fill="'+fill+'" stroke="#21183D" stroke-width="4" stroke-linejoin="round"/>').join('')+
      '<path d="M-33 -75 7 -96 43 -90 3 -69z" fill="#231849"/></g>'+
      '<path d="M59 26v34m-17-17h34m194 94v45m-23-23h46" stroke="#21183D" stroke-width="4"/>'),
    Lens: svg('#FFC1CE',
      '<path d="M-20 201 320 49v170H0Z" fill="#FF785A"/>'+
      '<circle cx="263" cy="123" r="74" fill="#FFB684"/>'+
      '<g transform="translate(152 104) rotate(-14)">'+
      '<rect x="-112" y="-54" width="224" height="120" rx="15" fill="#461D39"/>'+
      '<rect x="-112" y="-54" width="220" height="111" rx="12" fill="#F65B47" stroke="#231C32" stroke-width="5"/>'+
      '<path d="M-80 -54v-12h37v12m68 0v-14h52v14" fill="#201C34"/>'+
      '<path d="M-110 -14h218v55h-218z" fill="#201C34"/>'+
      '<g transform="translate(-21 0)"><circle r="66" fill="#231D37"/><circle r="60" fill="#FFF1D7"/>'+
      '<circle r="51" fill="#221D33"/><circle r="40" fill="#776BE8"/><circle r="33" fill="#281B50"/>'+
      '<circle r="21" fill="#100E21"/><circle cx="12" cy="-17" r="10" fill="#FFCCDE"/>'+
      '<circle cx="-9" cy="18" r="4" fill="#FFFFFF"/></g>'+
      '<rect x="59" y="-39" width="36" height="15" rx="4" fill="#FFEDCD"/><circle cx="80" cy="8" r="7" fill="#FFB852"/></g>'+
      '<path d="m247 13 6 19 19 6-19 6-6 19-6-19-19-6 19-6z" fill="#FFFBE7"/>'),
    Court: svg('#3B9D79',
      '<path fill="#146954" d="M-40 95L340 5v210H-40Z"/>'+
      '<g stroke="#E9FDDC" fill="none" stroke-width="6"><path d="M-40 96 365 0M71 -30l40 245m114-254 41 245M74 8l167-42M-40 201 370 96"/></g>'+
      '<ellipse cx="172" cy="142" rx="57" ry="32" transform="rotate(-19 172 142)" fill="#083E32" opacity=".75"/>'+
      '<g transform="translate(146 90) rotate(-34)"><circle r="57" fill="#D9F548"/>'+
      '<path d="M-55 13A57 57 0 0 0 55 -15Q27 55 -55 13Z" fill="#B6D332"/>'+
      '<path d="M-31 -45C-2 -19 -2 19 -31 45M31 -45C2 -19 2 19 31 45" stroke="#FFFFE9" fill="none" stroke-width="7"/></g>'),
    Signal: svg('#FFE074',
      '<path d="M0 170 320 45v155H0Z" fill="#F5AC44"/>'+
      '<g transform="translate(143 104) rotate(-17)">'+
      '<path d="M-41 21h31l9 56h-27z" fill="#242048"/>'+
      '<path d="M-65 -31h38L65 -64V64L-27 31H-65a24 24 0 0 1-24-24V-7a24 24 0 0 1 24-24" fill="#FAF3DB" stroke="#231C42" stroke-width="4"/>'+
      '<path d="M-27 31H-65a24 24 0 0 1-24-24V-7a24 24 0 0 1 24-24H-27z" fill="#5B51E9" stroke="#231C42" stroke-width="4"/>'+
      '<ellipse cx="65" rx="30" ry="65" fill="#29234C"/><ellipse cx="70" rx="20" ry="55" fill="#5D50DF"/>'+
      '<path d="M116 0h31m-40 -34 27-17m-27 85 27 17" stroke="#231C42" stroke-width="8" stroke-linecap="round"/></g>'),
    Summit: svg('#FFAD76',
      '<circle cx="209" cy="76" r="52" fill="#FFEBAC"/>'+
      '<path d="M0 96 40 66 64 81 110 46 149 86 193 69 235 93 274 61 320 90V200H0" fill="#EF6954"/>'+
      '<path d="M0 77 28 63 85 109 132 92 179 123 200 109 229 116 318 62 320 200H0" fill="#AD4A57"/>'+
      '<path d="M0 139 73 102 118 131 146 120 205 160 314 108 320 200H0" fill="#48345A"/>'+
      '<path d="m0 161 55-27 61 34 79 14 46-37 26 5 53-42v92H0" fill="#191E3A"/>'+
      '<path d="M136 21q7 0 11 5 4-6 10-7m-91 8q7 0 11 5 4-6 10-7m2 16q6 0 10 4 5-5 10-6" fill="none" stroke="#2D2040" stroke-width="2.5"/>'),
    Bloom: svg('#242033','<g transform="translate(91 95)" fill="#F985CC">'+petals(14,17,60)+
      '<circle r="31" fill="#242033"/></g><g transform="translate(267 156)" fill="#C9FA69">'+petals(8,32,61)+
      '<circle r="23" fill="#FA8934"/></g><circle cx="220" cy="35" r="20" fill="#8E84F9"/>')
  };
  window.postArt = name => Object.hasOwn(art,name) ? art[name] : '';
})();
