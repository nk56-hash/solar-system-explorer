import tracks from './journey.json';
export {tracks};
export const readPref=(key,defaultValue)=>{ try{return localStorage.getItem('solar.v2.'+key)??defaultValue}catch{return defaultValue} };
export function remember(key,value){try{localStorage.setItem('solar.v2.'+key,value)}catch{}}
export const params=new URLSearchParams(location.search);
export let lang=(params.get('lang')||readPref('lang','en'))==='hi'?'hi':'en';
export const tr=(en,hi)=>lang==='hi'?hi:en;
export const nameOf=n=>tr(n,tracks.intro[n]?.label||n);
export function language(value){lang=value==='hi'?'hi':'en';document.documentElement.lang=lang; remember('lang',lang)}
document.documentElement.lang=lang;
const stars='अकर्नार|एल्डेबरान|रिगेल|कैपेला|बेटेलजूस|कैनोपस|सिरियस|अधारा|कैस्टर|प्रोसायन|पोलक्स|रेगुलस|एक्रक्स|गैक्रक्स|मिमोसा|स्पाइका|हदार|आर्कटूरस|टोलीमैन|रिगिल केन्टॉरस|अन्तारिस|वेगा|अल्टेयर|डेनेब|फ़ोमलहॉट'.split('|')
export const starName=(s,i)=>tr(s,stars[i]||'तारा');
const units={days:'दिन',hours:'घंटे',years:'वर्ष',h:'घंटे',min:'मिनट',Earth:'पृथ्वी के',about:'लगभग'};
export const period=s=>tr(s,s.replace(/\(sunrise to sunrise\)/g,'(एक सूर्योदय से दूसरे तक)').replace(/\b\w+\b/g,k=>units[k]||k));
export const description={Haumea:'यह लगभग चार घंटे में घूमता है।',Makemake:'वरुण से परे एक बर्फ़ीला पिंड।',Eris:'प्लूटो जितना बड़ा बौना ग्रह।',
 Sun:'सूर्य के भीतर लगभग तेरह लाख पृथ्वियाँ समा सकती हैं।',
 Mercury:'यहाँ एक सूर्योदय से दूसरे तक दो साल बीत जाते हैं।',
 Venus:'इतनी गर्मी कि सीसा भी पिघल जाए।',Earth:'अभी तक हमें यहीं जीवन मिला है।',
 Mars:'ओलिंपस मॉन्स की ऊँचाई एवरेस्ट से लगभग ढाई गुनी है।',Jupiter:'इसमें 1,300 से भी ज़्यादा पृथ्वियाँ समा सकती हैं।',
 Saturn:'इसका औसत घनत्व पानी से भी कम है।',Uranus:'सूर्य का चक्कर लगाते समय यह करवट लेकर घूमता है।',Neptune:'यहाँ की हवाएँ पृथ्वी पर ध्वनि की गति से भी तेज़ हैं।',
 Pluto:'बर्फ़ का एक विशाल मैदान दिल जैसा दिखता है।',Ceres:'क्षुद्रग्रहों की पट्टी का सबसे बड़ा पिंड।',"Halley's Comet":'लगभग 76 साल में एक बार सूर्य के पास आता है।',
 Moon:'अंतरिक्ष यात्रियों के पैरों के निशान यहाँ लाखों साल रह सकते हैं।',Io:'यहाँ कई ज्वालामुखी सक्रिय हैं।',Europa:'बर्फ़ के नीचे महासागर हो सकता है।',Ganymede:'इस चाँद का आकार बुध ग्रह से भी बड़ा है।',Titan:'यहाँ मीथेन की बारिश होती है और झीलें भी हैं।',Enceladus:'यह अंतरिक्ष में बर्फ़ के फव्वारे छोड़ता है।',Triton:'यह वरुण की घूर्णन दिशा के विपरीत परिक्रमा करता है।'
};
export const facts={Haumea:'तेज़ी से घूमने वाला लंबा बौना ग्रह।',Makemake:'काइपर पट्टी का बर्फ़ीला बौना ग्रह।',Eris:'इसकी खोज से ग्रह की परिभाषा बदलने में मदद मिली।',
 Sun:['विषुवत रेखा पर लगभग 25 दिन में एक चक्कर पूरा करता है।','सौरमंडल के कुल द्रव्यमान का 99% से अधिक सूर्य में है।'],
 Mercury:'सूर्य के सबसे पास का ग्रह।',Venus:'सबसे गर्म ग्रह। यह उलटी दिशा में घूमता है।',Earth:'हमारा घर। मॉडल में दिन और रात समझाए गए हैं।',Mars:'यहाँ ओलिंपस मॉन्स नाम का विशाल ज्वालामुखी है।',
 Jupiter:'सबसे बड़ा ग्रह। इसका लाल धब्बा एक भीषण तूफ़ान है; इसके हल्के छल्ले भी हैं।',Saturn:'इसके छल्ले अधिकतर बर्फ़ के टुकड़ों से बने हैं।',Uranus:'इसकी धुरी इतनी झुकी है कि यह करवट लेकर घूमता दिखता है।',Neptune:'सूर्य से सबसे दूर का ग्रह। यहाँ तेज़ हवाएँ और हल्के छल्ले हैं।',
 Pluto:'एक बौना ग्रह।',Ceres:'क्षुद्रग्रहों की पट्टी में एक बौना ग्रह।',"Halley's Comet":'1986 में यह सूर्य के सबसे पास आया था। यहाँ इसकी पूँछ केवल समझाने के लिए दिखाई गई है।',
 Moon:'इसका लगभग एक ही हिस्सा हमेशा पृथ्वी की तरफ रहता है।',Io:'सौरमंडल में सबसे अधिक ज्वालामुखी गतिविधि यहीं देखी गई है।',Europa:'इसकी बर्फ़ के नीचे महासागर होने की संभावना है।',Ganymede:'सौरमंडल का सबसे बड़ा चाँद।',Titan:'घना वायुमंडल और तरल मीथेन की झीलें हैं।',Enceladus:'दक्षिणी ध्रुव से बर्फ़ के कण बाहर निकलते हैं।',Triton:'वरुण जिस ओर घूमता है, यह उसके विपरीत परिक्रमा करता है।'
};
export const ui={
  in:['Zoom in','पास जाएँ'],out:['Zoom out','दूर जाएँ'],mode:['Move','खिसकाएँ'],guide:['How to use','कैसे चलाएँ'],show:['Show controls','बटन दिखाएँ'],
  mPlanets:['Destinations','गंतव्य'],all:['Whole system','पूरा सौरमंडल'],mView:['View','दृश्य'],orbits:['Orbits','कक्षाएँ'],names:['Names','नाम'],cons:['Constellations','तारामंडल'],true:['True scale','वास्तविक अनुपात'],speed:['Speed of time','समय की चाल'],now:['Today','आज'],music:['Music','संगीत'],clean:['Clean view','बटन छिपाएँ'],
  bPlanets:['Planets ▴','ग्रह ▴'],bView:['View ▴','दृश्य ▴'],tour:['Tour','सैर'],howto:['How to use','कैसे चलाएँ'],bAudio:['Sound ▴','ध्वनि ▴'],mAudio:['Sound and language','ध्वनि और भाषा'],
  voice:['Voice','आवाज़'],fx:['Effects','ध्वनि प्रभाव'],cc:['Captions','उपशीर्षक'],again:['Replay','फिर सुनें'],start:['Take a tour','सैर शुरू करें'],freely:['Explore freely','खुद घूमें'],back:['Previous','पिछला'],next:['Next','अगला'],repeat:['Replay','फिर से'],exit:['Exit tour','सैर छोड़ें'],change:['Change language','भाषा बदलें'],demo:['Show me','दिखाओ'],find:['Find Earth','पृथ्वी ढूँढ़ो']
};
export const headings=[['Sun and planets','सूर्य और ग्रह'],['Small worlds','छोटे पिंड'],['Moons','उपग्रह'],['Show','दिखाएँ'],['Time','समय'],['More','और विकल्प']];
export const speeds=[['Calm speed','धीमी चाल'],['Real time','वास्तविक समय'],['Faster','तेज़'],['Very fast','बहुत तेज़']];
export const HindiHelp=[['पास और दूर','दो उँगलियों से या माउस के पहिए से'],['तुरंत पास जाएँ','दो बार दबाएँ'],['घुमाएँ','एक उँगली या तीर वाली कुंजियों से'],['खिसकाएँ','दो उँगलियों से या दायाँ बटन दबाकर खींचें'],['देखें','ग्रह या उसके नाम को चुनें'],['साफ़ दृश्य','एच कुंजी दबाएँ']];
