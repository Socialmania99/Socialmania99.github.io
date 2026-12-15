// Each score is in sixteenths of one cycle. Its notes are rendered locally.
import {tricks,periods} from './gestures.js?v=6';
const classics=[
 '0v61 3u67 5d79 8p74 10v69 12p81 14d70',
 '0g43 2k35 3g40 6g39 8n50 9k32 12g42 14k38',
 '0d73 2k58 4t69 6d68 8k48 10p62 12v67 14p74',
 '0t72 1t69 3t76 4t77 6t76 7t74 9t73 10t69 11t72 13b84 14p79',
 '0k43 0p64 2p71 4k45 4p76 6h60 7p74 8k44 9p71 10p67 12k40 12p64 14p69 15p71',
 '0a60 1a64 2a67 3a72 5a76 6a74 8k41 9a69 11a74 12a79 13a81 15a72',
 '0k45 1k42 3s69 7b76 8k45 9k42 12s72 14b81',
 '0u59 3t84 5u63 7t84 9u66 12b78 14d70',
 '0k36 1p57 2h71 3a64 4k38 5p69 6h72 7p67 8k36 10h71 11p60 12k38 13p67 14h69 15p72',
 '0d78 2u57 4d74 6u54 8d72 10u50 12d67 14u52',
 '0s62 4b69 8s57 11w45 13b64',
 '0p69 2.58p69 5.16p69 7.74w40 8u44 9n37 11u55 13s76 15b81',
 '0v60 2u67 4v72 6u62 9p74 11p71 13v67',
 '0p60 3p64 6p67 8t71 10p71 12t78 14b79'
];
export const groups=['Originals'];
export const library=tricks.map(([id,label,quip],i)=>({id,label,quip,group:0,seconds:id==='launch'?6.2:periods[id],score:classics[i]}));
