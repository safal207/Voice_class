export const notes=[
  {name:['До','C'],midi:60},{name:['Ре','D'],midi:62},{name:['Ми','E'],midi:64},
  {name:['Фа','F'],midi:65},{name:['Соль','G'],midi:67},{name:['Ля','A'],midi:69},{name:['Си','B'],midi:71}
];
export const staffY=index=>110-10*index; // C4 is a ledger line; E4 is the bottom staff line.
export const hz=midi=>440*2**((midi-69)/12);
export const patterns={major:[0,4,7,12,7,4,0],minor:[0,3,7,12,7,3,0],warm:[0,2,4,5,7,5,4,2,0]};
export const intervals=[
  {distance:2,name:['Большая секунда','Major second']},{distance:3,name:['Малая терция','Minor third']},
  {distance:4,name:['Большая терция','Major third']},{distance:7,name:['Чистая квинта','Perfect fifth']},
  {distance:12,name:['Октава','Octave']}
];
export const beatPatterns=[[0,1,2,3],[0,2,3],[0,1,3],[0,2]];
export function gradeTaps(taps,expected,tolerance){
  const remaining=[...taps];let hits=0;
  for(const time of expected){
    const distance=Math.min(...remaining.map(t=>Math.abs(t-time)));
    if(distance<=tolerance){remaining.splice(remaining.findIndex(t=>Math.abs(t-time)===distance),1);hits++;}
  }
  return {hits,extra:remaining.length,pass:hits===expected.length&&remaining.length===0};
}

// Short original drills: neighbouring steps first, then skips and broken chords.
export const phrases=[[0,1,2],[2,1,0,1],[0,2,4,2,0],[1,3,5,3,1],[4,2,3,1,0],[0,3,2,5,6]];
