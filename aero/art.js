const paths={
panel:'M5 4h14a2 2 0 012 2v12a2 2 0 01-2 2H5a2 2 0 01-2-2V6a2 2 0 012-2zM9 4v16',
plus:'M5 12h14M12 5v14',search:'M18 10a7.5 7.5 0 11-15 0 7.5 7.5 0 1115 0zM16 16l5 5',
image:'M5 3h14a2 2 0 012 2v14a2 2 0 01-2 2H5a2 2 0 01-2-2V5a2 2 0 012-2zM3 17l5-5 4 4 4-5 5 6M11 8a1.5 1.5 0 11-3 0 1.5 1.5 0 113 0',
file:'M14 2H5v20h14V7l-5-5v6h5M9 12h6m-6 4h4', wave:'M3 10v4m4-8v12m5-15v18m5-14v10m4-7v4',
person:'M16 8a4 4 0 11-8 0 4 4 0 118 0M4 21v-2a8 6 0 0116 0v2',
settings:'M10 3h4l.6 2.2 2.1 1.2 2.2-.6 2 3.5-1.6 1.6v2.3l1.6 1.6-2 3.5-2.2-.6-2.1 1.2L14 21h-4l-.6-2.1-2.1-1.2-2.2.6-2-3.5 1.6-1.6v-2.3L3.1 9.3l2-3.5 2.2.6 2.1-1.2zM15 12a3 3 0 11-6 0 3 3 0 116 0',
spark:'M10 3Q11 12 19 12 11 13 10 22 9 13 1 12 9 11 10 3ZM19 1v6m-3-3h6',
down:'M6 9l6 6 6-6',temp:'M9 3a9 9 0 0111 13M18 19l-2 1m-4 1H9l-6 1 1-5m-1-4v-2m1-4 1.5-1.5',moon:'M20.6 14A9 9 0 1110 3.3 7.5 7.5 0 0020.6 14Z',
sun:'M17 12a5 5 0 11-10 0 5 5 0 1110 0M12 1v2m0 18v2M1 12h2m18 0h2M4 4l1.6 1.6M18.4 18.4 20 20M4 20l1.6-1.6M18.4 5.6 20 4',
external:'M6 18 18 6m-11 0h11v11',x:'m6 6 12 12M6 18 18 6',clip:'M20 11l-9 9a5.65 5.65 0 01-8-8l10-10a4 4 0 116 6L9 18a2.12 2.12 0 01-3-3l9-9',
tools:'M3 7h4m5 0h9M3 17h9m5 0h4M12 7a2.5 2.5 0 11-5 0 2.5 2.5 0 115 0m5 10a2.5 2.5 0 11-5 0 2.5 2.5 0 115 0',
mic:'M9 5a3 3 0 016 0v7a3 3 0 01-6 0ZM5 11v1a7 7 0 0014 0v-1m-7 8v3',send:'M12 20V4m-7 7 7-7 7 7',
pen:'M4 16 16.5 3.5a3 3 0 014 4L8 20l-6 2zM14 6l4 4',code:'M7 6l-6 6 6 6m10-12 6 6-6 6M14 3l-4 18',
bulb:'M9 17c0-4-4-4-4-9a7 7 0 0114 0c0 5-4 5-4 9zM10 21h4',
copy:'M9 9h11v12H9zM15 6V3H3v12h3',more:'M5 12h.1m6.9 0h.1m6.9 0h.1',stop:'M6 6h12v12H6z',
download:'M12 2v13l5-5m-5 5-5-5M3 16v5h18v-5',trash:'M3 5h18M9 5V2h6v3M5 5l1 16h12l1-16M10 10v6m4-6v6',retry:'M3 4v6h6M3 10a9 9 0 111 7',
check:'M4 12l5 5L20 6',book:'M2 5q5-2 10 1 5-3 10-1v14q-5-2-10 1-5-3-10-1zM12 6v14'
};
export function icon(k){
 const n=document.createElementNS('http://www.w3.org/2000/svg','svg');
 for(const [name,v] of Object.entries({viewBox:'0 0 24 24',fill:'none',stroke:'currentColor','stroke-width':k==='more'?3:1.7,'stroke-linecap':'round','stroke-linejoin':'round','aria-hidden':true}))n.setAttribute(name,v);
 const p=document.createElementNS(n.namespaceURI,'path');p.setAttribute('d',paths[k]);n.append(p);return n
}
export function decorate(){
 document.querySelectorAll('[data-i]').forEach(el=>{el.prepend(icon(el.dataset.i));if(el.title)el.setAttribute('aria-label',el.title)});
 const silk=document.querySelector('#silk');
 let s='<defs><linearGradient id="flow"><stop stop-color="#5cb9ff"/><stop offset=".24" stop-color="#7b87ff"/><stop offset=".48" stop-color="#ab9eff" stop-opacity=".09"/><stop offset=".72" stop-color="#8189ff"/><stop offset="1" stop-color="#bd74fa"/></linearGradient></defs>';
 for(let i=0;i<52;i++){
  const t=i/51;
  s+=`<path d="M -50 ${90+125*t} C 145 ${320-210*t} 288 ${-14+48*t} 485 ${95+74*t} S 790 ${198-144*t} 973 ${128+25*t} S 1260 ${-20+265*t} 1440 ${80+57*t}" stroke="url(#flow)" stroke-width=".85" opacity="${.12+.22*Math.sin(t*Math.PI)}" fill="none"/>`;
 }
 silk.innerHTML=s;
}
