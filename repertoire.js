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
export const groups=['Originals','Idle & listening','Thinking & processing','Positive & happy','Helpful & greetings','Confused & questioning','Sad & frustrated','Playful & surprises'];
export const library=tricks.map(([id,label,quip],i)=>({id,label,quip,group:0,seconds:id==='launch'?6.2:periods[id],score:classics[i]}));
let group=0;
function add(id,label,seconds,score,quip){library.push({id,label,seconds,score,quip,group})}
group++;
add('hover','Gentle Hover',2,'0s50 4s57 8s62 12s57','Four pixels above sea level.');
add('blink','Slow Blink',4.2,'0s59 6s66 10t72 11p71 14s62','Just resting my pixels.');
add('double','Double Blink',3.1,'0p71 4s64 7t68 7.5p74 8.6t68 9p77 13s65','I saw that. Twice.');
add('beacon','Antenna Pulse',3,'0s57 3u66 7b76 10s69 13d64','Sending a little light your way.');
add('curious','Curious Tilt',3.4,'0p60 3p64 6u69 8b76 12d71 14p62','Wait, how did you do that?');
add('ears','Ears Perk Up',2.8,'0s55 3t69 4u67 6p76 9p78 12t63 13d67','Both receivers are listening.');
add('gaze','Scanning Gaze',3.8,'0p64 3t76 6u66 8p71 10t76 13d71','Reading between the lines.');
add('sway','Subtle Sway',3.2,'0s55 4p67 8s60 12p64','My balance sensor likes this.');
add('shimmer','Screen Shimmer',3.6,'0s67 3b74 5b78 7b81 9b86 12s74','Freshly polished.');
add('nod','Micro-Nod',2.6,'0s60 3k54 4p67 9k57 10p69 14s64','Go on. I’m listening.');
add('yawn','Yawn & Stretch',5.4,'0w47 3v50 5u55 8s70 10d64 12h59 13h61 15p57','One big stretch before the next build.');
add('zzz','Sleep Mode (Zzz)',5.2,'0d64 3s55 6w41 8b67 11s52 14w46','Do not disturb. Dream in progress.');
add('wake','Wake-Up Jolt',3.2,'0s42 3t60 4u60 5b83 6t76 7t82 10p72 13s64','I’m up! Did I miss a release?');
add('cursor','Looking at Cursor',3.7,'0p62 4s66 7t74 9p71 13s62','Move your pointer. I’ll follow.');
add('dream','Daydreaming',5.8,'0s60 3b76 6s64 10b79 13b83','Do clouds have storage limits?');
group++;
add('spinner','Loading Spinner Eyes',2.4,'0p60 2p62 4p64 6p67 8p69 10p72 12p74 14p76','Still loading my best answer.');
add('gears','Gear Turning',3.5,'0g42 2t64 4t60 6t67 8g47 10t62 12t58 14t65','Two gears, one big idea.');
add('data','Juggling Data',2.7,'0a67 2a72 4a79 6a76 8a81 10a74 12a71 14a64','Please do not unplug the data.');
add('chin','Chin Scratch',3.8,'0s55 4h62 5t59 7h64 8t62 10h66 13u67','That deserves a second thought.');
add('spark','Brain Spark',2.9,'0s49 3n72 4z61 7z74 9n68 11z66 13b83','A connection just clicked.');
add('matrix','Matrix Scroll',3.1,'0a50 1t69 3t71 4a55 5t62 6t65 8a57 9t76 11t72 12a62 14t70 15t62','Fluent in ones and zeroes.');
add('buffer','Buffer Bounce',1.95,'0p60 3d64 4k40 7u55 10p72 12k47 14u59','Buffer full. Spring loaded.');
add('lens','Magnifying Scan',3.3,'0t58 3u55 5s72 8b78 11d76 14t57','Enhance… just a little closer.');
add('focus','Deep Focus Squint',4.1,'0s45 3g52 6s57 9u54 12s64 14t62','One task. All cores.');
add('idea','Idea Lightbulb',3.65,'0p59 3p63 6u67 7b83 8b90 11s78 14p71','I’ve got it!');
add('files','File Flipping',2.5,'0h58 1w58 4h62 5w62 8h65 9w65 12h69 13w69','It’s always in the last folder.');
add('timer','Hourglass Flip',4.8,'0t75 2t72 4w52 5d69 7t75 9t72 11t75 12w54 13u59 15b79','Turning time around.');
add('math','Calculating',3.2,'0a62 2p66 4a69 6p74 8a73 10p71 12a69 14b81','Carrying the one.');
add('cloud','Cloud Sync',3.6,'0u50 3u55 6u62 9u67 12b79 14b86','Sending a few bytes upstairs.');
add('radar','Radar Sweep',3.4,'0b83 2p83 5s59 8b78 10p78 13s54','One friendly signal detected.');
group++;
add('jump','Joyful Jump',2.35,'0d60 2k42 4u60 7b79 9b83 12k42 13p67','That’s worth a jump!');
add('hearts','Heart Eyes',2.8,'0k44 1k48 3b76 6s72 8k47 9k51 11b83 14s76','Sending you two little hearts.');
add('party','Confetti Pop',3.5,'0u57 3k50 3n69 4p79 5t74 6t82 7p83 9t72 12b86','A tiny party for a big win.');
add('clap','Clapping Hands',2.4,'0p67 2h67 2.2t59 6h69 6.2t60 10h71 10.2t62 14h75 14.2t64','Round of applause!');
add('thumb','Thumbs Up',2.65,'0p64 3u64 6b79 8p83 12s71 14d69','Looks good to me.');
add('spin','Victory Spin',3.3,'0k45 2w55 5u60 8w67 10b76 12p79 14b84','Full circle. Full marks.');
add('stars','Starstruck',3.15,'0b86 2b78 4b83 7b90 9b81 12b88 14p76','You just made my day.');
add('blush','Blushing Cheeks',3.75,'0p65 3p69 6v72 8v74 11s69 14p65','That’s just my cooling light. Honest.');
add('excited','Excited Vibrate',1.85,'0g57 2t76 4u67 6t79 8g64 10t83 12u72 14t86','Too excited to sit still!');
add('five','High Five',2.9,'0p66 3u59 6w60 7h82 7.2k50 8b85 12s73','Up high!');
add('wink','Wink & Finger Gun',3.25,'0p69 3v74 6t76 7u76 8b88 12p71 14d69','That one’s for you.');
add('groove','Happy Dance',3,'0k38 1a60 2h70 4k40 5p67 6h70 8k38 9a69 10h71 12k42 13p76 14h73','New moves. Same little feet.');
add('cup','Trophy Hold',4,'0p60 2p64 4p67 6l72 7l76 9l79 11b84 13b91','We take home the cup!');
add('aura','Sparkle Aura',3.85,'0b79 2b86 5b83 8b88 10b76 13b90 15b81','A little extra shine.');
add('hug','Warm Hug',4.25,'0s53 2s60 5w62 8s65 10v69 12s72 14d67','One warm hug, on the house.');
group++;
add('greeting','Friendly Wave',3.05,'0u60 2v69 5v74 8v71 11v76 14p67','Hello from this side of the screen!');
add('hat','Tip of the Hat',3.6,'0p55 3t64 5w57 7p74 10b78 13w48 14t64','At your service.');
add('salute','Salute',2.55,'0t55 2h63 4l62 6l69 10s74 13h66 14k50','Ready when you are.');
add('guide','Pointing Guide',3.45,'0p60 3p65 5u69 7b81 10p76 13p72','The little grid opens all my moves.');
add('bow','Bow',3.95,'0s64 3d64 5s59 8b71 11u55 13s67','Thank you for stopping by.');
add('gift','Present Gift',3.4,'0p60 2p67 5w67 7b79 9p76 11b83 14p72','A little something for you.');
add('call','Megaphone Call',3.2,'0p54 3l60 5l67 7l72 10v64 11v69 13s60','Can you hear me in the back?');
add('list','Checklist Tick',4.2,'0h59 3t71 3.4p74 7t74 7.4p78 11t78 11.4p81 14b86','Three for three. Done!');
add('shield','Shield Guard',3.7,'0k40 2u47 4g54 7s66 10b78 13d54','I’ve got you covered.');
add('lantern','Lantern Light',4.7,'0s54 3b66 6s61 9b73 12s66 14p78','A little light for late nights.');
add('boost','Rocket Boost',3.75,'0g35 3n44 5k40 5w51 6u43 9s67 11n49 14d55','Short trip to the stratosphere.');
add('doors','Door Open Gesture',4.15,'0t50 2k42 4w53 6u50 8s69 10b76 12w56 15t50','Come on in!');
add('shake','Handshake',3.55,'0p65 3w54 5k49 7v67 9k51 11v72 14d67','Pleased to meet you.');
add('bell','Bell Ring',2.75,'0w60 2b81 2.1b88 6b78 6.1b85 10b81 10.1b88 14b78','Your friendly reminder.');
add('compass','Compass Spin',4.5,'0t72 2t76 4w57 6u65 8t79 10t83 12b86 14p74','Found our heading.');
group++;
add('question','Question Mark Pop',3.6,'0p62 3v66 5u68 7b80 11p76 14v69','Did I miss a step?');
add('shrug','Shrug',3.15,'0p55 3u58 6v66 8v62 11d67 14p58','Your guess is as good as mine.');
add('brow','One Eyebrow Raise',3.35,'0s57 3p62 6u64 8v70 12d67 14t55','Are you sure about that?');
add('scratch','Head Scratch',4.55,'0p61 3h72 5t69 6h68 8t65 9h62 11t60 13d63','Now where did I put that thought?');
add('spirals','Dizzy Spiral Eyes',3.05,'0u64 2p78 4d78 6p68 8u60 10p74 12d74 14p64','Everything’s going in circles.');
add('lag','Lagging Stutter',2.8,'0p64 3g51 4g51 4.6t64 8s64 11g47 12g47 12.6t62','I’m back. I’m back.');
add('missing','404 Blink',3.25,'0a60 2t76 4a54 6t67 8a60 10t76 12d65 14t61','Other eye not found.');
add('map','Lost Map',5.35,'0h57 2p62 4p67 6p61 8w60 10d70 12v55 14u62','Was the map upside down?');
add('knot','Tangled Wires',3.65,'0t58 3u58 5g60 8z58 10g64 12d76 13u67 14p81','That cable was straight a second ago.');
add('read','Squinting at Text',4.1,'0p55 3u50 6s62 8t71 10t74 12d67 14p64','Could you zoom in just a bit?');
add('choice','Flip-Flop',2.6,'0p64 2t71 4p69 6t74 8p62 10t69 12p67 14t72','This one? Or that one?');
add('fuzz','Static Fuzz',3.15,'0s54 3n69 4z67 5n62 8p66 10n76 11g56 12n72 14b78','Is this thing on?');
add('hang','Upside-Down Hang',4.6,'0w61 2d76 5p60 7u67 10v62 13u56 15w60','The view is pretty good from here.');
add('echo','Echo Listen',4.15,'0v67 3v74 6p74 9s74 12p67 14s67','Hello… hello…');
add('orbit','Puzzled Orbit',3.75,'0p60 2p64 4p67 6p71 8t78 10d76 12k42 14p57','That was supposed to stay in orbit.');
group++;
add('slump','Sad Slump',4.4,'0s62 3d64 6s58 9s53 12w48 14p50','I could use a minute.');
add('tear','Single Tear',4.05,'0s59 4b76 7d72 10p62 11k47 13b69','Just a little condensation.');
add('hot','System Overheat',3.5,'0g47 3g52 4n58 6w70 8n62 10w74 13d64','My fans are working overtime.');
add('glitch','Glitch Shake',2.85,'0a55 2z58 3t74 4g43 7a67 10z61 11t71 12g50 14p62','A small technical hiccup.');
add('palm','Facepalm',4.2,'0s53 3w62 5h58 5.2k42 7d60 10w45 13p53','I left the bug in the fix.');
add('gasp','Shocked Gasp',3.15,'0s57 2w69 4u78 5v84 8s73 11d71 14p60','Wait. WHAT?');
add('off','Power Down',4.8,'0s62 3g55 5d69 7d57 8t40 13u45 15p67','Going dark… rebooting.');
add('grump','Grumpy Cross-Arms',3.4,'0g45 3h57 4k40 7k40 9g43 10k38 13k40','I’m still waiting.');
add('break','Broken Heart',4.45,'0k46 1k42 3b76 5t83 6z62 8d64 12s52 14p55','I’ll put the pieces back together.');
add('alarm','Alarm Flash',3,'0u64 2d72 4u64 6d72 8u67 10d75 12u67 14d75','Something needs attention.');
add('sweat','Sweat Drop',3.55,'0v62 4p68 7d76 10p55 12k52 14s60','That was close.');
add('cold','Shivering Cold',2.75,'0t74 1t78 2t74 4h72 5h74 7s69 9t78 10t81 11t78 13h74 14h76','Who turned down the thermostat?');
add('flat','Deflate',4.65,'0s66 2d64 4w62 6d51 8g39 11w55 13u53 15p69','Filling up on fresh air.');
add('bonk','Bonk',3.25,'0p57 2u64 4k48 4.1t78 5d77 8p65 10p62 13v55','Ceiling detected.');
add('rain','Rain Cloud',5.2,'0w52 2t74 3b66 4h69 6t79 7p72 9t69 10h74 11p66 13t72 14w55','Local forecast, one tiny cloud.');
group++;
add('peek','Peek-a-Boo',4,'0p64 3w54 5t76 7v69 9h63 11u65 12v76 14b83','There you are!');
add('shades','Sunglasses Drop',3.75,'0k42 2d79 4t66 5g46 8p60 9p64 10p67 12k40 14w55','Brightness under control.');
add('coffee','Coffee Sip',4.95,'0p54 2t71 5w65 7v58 8k52 10u67 11t72 12t74 13t78 14t83','Running on espresso.');
add('juggle','Juggling',3.15,'0p64 2.66p69 5.33p73 8p76 10.66p73 13.33p69','Three glowing orbs. Two hands.');
add('phones','Music Vibe',3.75,'0k39 0p57 2h70 3p64 4k40 5p67 6h72 7p69 8k38 9p72 10h70 11p71 12k38 13p67 14h72 15p64','Headphones on. World out.');
add('vanish','Ninja Vanish',4.6,'0s54 3h58 4w70 6p79 8h62 10w66 12u62 14t69','You didn’t see that.');
add('sneeze','Sneeze',3.9,'0w57 3u61 5v68 7n80 7.1k43 8d70 11w49 14p67','Achoo! Dust in the ports.');
add('moon','Moonwalk',3.85,'0k38 2h67 3g45 4k42 6h71 7g48 8k38 10h67 11g50 12k42 14h70 15g48','One small slide for a bot.');
add('corn','Popcorn Munch',3.3,'0p67 2t74 4p79 6n66 7k54 10t69 12n58 13k49 15p64','I brought snacks.');
add('plane','Paper Airplane',5.25,'0h61 2h68 4h72 6t76 8w66 10u62 13s79','Cleared for takeoff.');
add('balloon','Balloon Float',5.7,'0s55 3w60 6u62 8b76 11s67 14d69','Lighter than air.');
add('ghost','Ghost Boo',3.65,'0w41 2s48 4u52 7v60 9v55 11d59 13s48','Boo! Was that convincing?');
add('selfie','Selfie Snap',4.35,'0p69 3p69 6p76 8t84 8.3h71 9k54 11b81 13p76','Say cheese!');
add('bubble','Sleeping Bubble',4.85,'0w42 4s52 7u52 10b74 11t83 14s57','Dreaming in bubbles.');
add('cape','Hero Cape',4.9,'0l50 2l57 4l62 7l66 8w62 10l69 13b81','Ready to save the day.');
add('pixels','Pixel Dissolve',4.6,'0a72 2a69 3a67 4z69 6a60 8t57 10a64 12a69 13a72 14b84','Every pixel accounted for.');
add('cat','Cat Ears Pop',3.45,'0t76 2u76 4b86 6v74 7d76 10v79 12p76 14t71','Purrfectly calibrated.');
add('mic','Drop the Mic',4.25,'0k40 2p57 4v62 6w52 8d74 10k34 10.1n59 11h60 14s45','That’s all, folks.');
export const lookup=Object.fromEntries(library.map(e=>[e.id,e]));
