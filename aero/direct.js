// Only normalize introductory phrases. The source, citation and chat history stay intact.
export function directAnswer(value,question=''){
 const original=String(value??'').trim();
 if(/\b(?:verbatim|exact (?:wording|quote)|quote|translate|repeat|transcribe|introduce yourself|who are you|what(?:'s| is) your name|start with|begin with)\b/i.test(question)||/^(?:["“‘>`]| {4})/.test(original))return original;
 let s=original;
 const starts=[
  /^(?:sure|certainly|of course|absolutely|great question|happy to help)[!,.:—]+\s*/i,
  /^(?:hello|hey|hi)(?: there)?[!,.]+\s*(?=.{1,})/i,
  /^(?:i(?:['’]m| am)|this is) aero(?:[,\s]+(?:your |the |an? )?(?:ai |virtual )?(?:assistant|guide|bot)(?: for socialmania99)?)?[.!,]\s+/i,
  /^as (?:an? )?(?:ai(?: language model| assistant)?|language model|aero),\s+/i,
  /^here(?:['’]s| is) (?:the|your|a) (?:direct |short |concise )?(?:answer|summary)[.:!]\s+/i,
  /^(?:as per|according to|based on|from|as (?:stated|noted|mentioned|described|explained|indicated|shown|outlined) in)\s+(?:(?:the|this|your|provided|given|attached|uploaded|available|supplied|above|following|research)\s+){0,5}(?:passages?|excerpts?|texts?|documents?|context|sources?|files?|information|material|notes?|evidence|data)(?: (?:provided|above|you (?:provided|shared)))?\s*[,.:—-]\s+/i,
  /^(?:as\s+)?(?:the|this|your)\s+(?:(?:provided|given|uploaded|supplied|attached|above|research)\s+){0,3}(?:passages?|texts?|excerpts?|documents?|context|sources?|files?|material|information)\s+(?:indicate|state|say|mention|show|explain|note|describe|report|tell|confirm|outline)s?(?:\s+(?:us )?that\b)?\s*[,.:—-]?\s+/i,
  /^(?:नमस्ते[!,। ]+)?(?:मैं एयरो हूँ|मैं Aero हूँ|मी एरो आहे|मी Aero आहे)[!।.,\s]+/u,
  /^(?:दिए गए पाठ|दिए गए अंश|दिए गए संदर्भ|इस अनुच्छेद|इस पाठ|इस अंश) के अनुसार[,\s]+/u,
  /^(?:दिलेल्या उताऱ्यानुसार|दिलेल्या मजकुरानुसार|या उताऱ्यानुसार|या मजकुरानुसार)[,\s]+/u
 ];
 for(let i=0;i<5;i++){
  const before=s;
  for(const head of starts)s=s.replace(head,'');
  if(!s||s===before)break;
 }
 s=s.replace(/^(?:the|this)\s+(?:(?:provided|given|research)\s+)?(?:passage|text|document|excerpt|context)\s+(suggests|implies)\s+/i,'Evidence $1 ');
 if(!s.trim()||s===original)return original;
 return s.trim().replace(/^[a-z](?![A-Z0-9_.])/u,c=>c.toUpperCase());
}
