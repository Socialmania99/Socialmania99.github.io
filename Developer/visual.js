const paths={quality:'M12 2L3 6c0 9 3 13 9 16 6-3 9-7 9-16ZM8 12l3 3 5-6',
 overview:'M3 3h7v8H3zM14 3h7v5h-7zM3 15h7v6H3zM14 12h7v9h-7z',
 sources:'M4 4v16M8 4v16M12 4v16M16 5l5 14',test:'M8 3h8m-6 0v6L4 19q-1 2 2 2h12q3 0 2-2L14 9V3M8 14h8',
 history:'M3 10a9 9 0 1 1 1 7m-1-13v6h6m3-3v6l3 2',review:'M5 4h14v17H5zM9 4V2h6v2m-7 9 3 3 5-6',
 feedback:'M4 4h16v13H9l-5 4zM8 9h8M8 13h5',
 book:'M12 6C8 3 5 4 2 5v14c3-1 7-2 10 1 3-3 7-2 10-1V5c-3-1-7-2-10 1v14',
 add:'M12 4v16M4 12h16',upload:'M12 16V3m-5 5 5-5 5 5M4 15v5h16v-5',download:'M12 3v13l-5-5m5 5 5-5M4 16v5h16v-5',
 edit:'M5 15 17 3l4 4L9 19l-6 2zM14 6l4 4',trash:'M4 6h16M9 6V3h6v3M6 6l1 15h10l1-15M10 10v7m4-7v7',
 settings:'M3 7h3m4 0h11m-18 10h11m4 0h3M10 7a2 2 0 1 1-4 0 2 2 0 1 1 4 0M18 17a2 2 0 1 1-4 0 2 2 0 1 1 4 0',
 external:'M9 5H4v15h15v-5M13 4h7v7m0-7L10 14', close:'M5 5l14 14M19 5 5 19',
 check:'M4 12l5 5L20 6',sun:'M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0M12 1v2M12 21v2M1 12h2m18 0h2M4 4l1.5 1.5m13 13L20 20M20 4l-1.5 1.5m-13 13L4 20',
 moon:'M20 15A9 9 0 1 1 9 3 9 9 0 0 0 20 15Z', down:'M6 9l6 6 6-6', arrow:'M4 12h16m-6-6 6 6-6 6',
 right:'M9 6l6 6-6 6',left:'M15 6l-6 6 6 6',menu:'M3 5h18M3 12h18M3 19h18',
 file:'M5 3h9l5 5v13H5zM14 3v6h5M9 13h6M9 17h4',
 code:'M7 6l-5 6 5 6M17 6l5 6-5 6M14 3l-4 18',search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0M15 15l6 6',
 layers:'M2 7l10-5 10 5-10 5zM2 12l10 5 10-5M2 17l10 5 10-5',
 spark:'M10 4q1 8 8 9-7 1-8 9-1-8-8-9 7-1 8-9ZM19 2v6m-3-3h6',
 shield:'M12 2L3 6c0 9 3 13 9 16 6-3 9-7 9-16ZM8 12l3 3 5-6',
 lock:'M5 10h14v11H5zM8 10V7a4 4 0 0 1 8 0v3m-4 5v2',refresh:'M20 10a8 8 0 1 0-1 7m1-13v6h-6',
};
export const icon=(type,size=18)=>`<svg width="${size}" height="${size}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${paths[type]}"/></svg>`;
export function waves(canvas){
 if(!canvas)return;
 const c=canvas.getContext('2d');if(!c)return;
 canvas.width=1600;canvas.height=500;
 const glow=c.createLinearGradient(0,0,1600,0);
 for(const [p,col] of [[0,'#267fff00'],[.26,'#267fff99'],[.69,'#20defd'],[1,'#5593ff']])glow.addColorStop(p,col);
 c.strokeStyle=glow;c.fillStyle=glow;
 for(let i=0;i<88;i++){
  const t=i/87;
  c.globalAlpha=.16+.4*Math.pow(Math.cos(t*6),6);
  c.lineWidth=i%6===0?1.3:.7;
  c.beginPath();
  for(let x=0;x<=1600;x+=4){
   const y=284+122*Math.sin(x*.0054+t*2.3-1.35)+66*Math.cos(.009*x-t*1.7)+90*t;
   c.lineTo(x,y);if(x%12===0&&i%4===0)c.fillRect(x,y+16+t*22,2,2);
  }
  c.stroke();
 }
 let seed=831;const rand=()=>((seed=seed*16807%2147483647)/2147483647);
 for(let i=0;i<245;i++){c.globalAlpha=.12+.7*rand();c.beginPath();c.arc(rand()*1600,rand()*500,rand()*2.3,0,7);c.fill()}
}
