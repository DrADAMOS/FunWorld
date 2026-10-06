/* Batch 2: offline English gameplay localization for all G1-G4 activities. */
(function(){
'use strict';
const K='funworld_language';
const S=['ar','en'];
const D={
 ar:{back:'رجوع',sound:'الصوت',all:'الكل',puzzles:'ألغاز',brain:'ذكاء',logic:'منطق',board:'لوحية',math:'حساب',language:'لغات',geography:'جغرافيا',time:'وقت',action:'حركة',science:'علوم',strategy:'استراتيجية',creative:'إبداع',memory:'ذاكرة',homeTitle:'عالمُ المرح!',tagline:'ألعاب تعليمية ممتعة… العب وتعلّم!'},
 en:{back:'Back',sound:'Sound',all:'All',puzzles:'Puzzles',brain:'Brain',logic:'Logic',board:'Board',math:'Math',language:'Language',geography:'Geography',time:'Time',action:'Action',science:'Science',strategy:'Strategy',creative:'Creative',memory:'Memory',homeTitle:'FunWorld!',tagline:'Fun educational games… play and learn!'}
};
const M={
'أكمل طلب المصنع':'Complete the factory order','اختر الإجابة الصحيحة':'Choose the correct answer','شغّلت المصنع بالحساب الصحيح!':'You powered the factory with the correct calculation!','التقط هذا الحرف':'Catch this letter','أمسكت الحرف الصحيح!':'You caught the correct letter!','ابنِ نسخة من':'Build a copy of','بنيت الشكل المطابق!':'You built the matching shape!','أين الاختلاف؟':'Where is the difference?','قارن اللوحتين':'Compare the two boards','عينك اكتشفت الاختلاف!':'Your eagle eye found the difference!','ابحث عن اللون':'Find the color','حددت اللون بدقة!':'You identified the color!','رحلة استكشافية ناجحة!':'Successful exploration!','رتّب دورة الماء':'Order the water cycle','اضغط المراحل بالترتيب الصحيح':'Tap the stages in the correct order','أتممت دورة الماء بالترتيب الصحيح!':'You completed the water cycle in the correct order!','لوحة 8×8':'8×8 board','لوحة 6×6':'6×6 board','دور الخصم':'Opponent turn','دورك — الأبيض':'Your turn — White','تابع القفزة بالقطعة نفسها':'Continue jumping with the same piece','حرّك القطع واقفز فوق الخصم — عند الوصول إلى آخر صف تصبح ملكًا':'Move the pieces and jump over the opponent — reaching the last row makes a king','أحسنت! لم يعد للخصم نقلات.':'Well done! The opponent has no moves left.','فزت! لا توجد للخصم نقلات.':'You won! The opponent has no moves.','وصفة رياضية ناجحة!':'Successful math recipe!','اختر عدد القطع الصحيح':'Choose the correct number of pieces','وصل القطار بالترتيب الصحيح!':'The train is in the correct order!','ما الرقم المفقود؟':'What number is missing?','رتّب القطع لصنع المعادلة':'Arrange the pieces to make the equation','بنيت المعادلة الصحيحة!':'You built the correct equation!','اكتشف ترتيب الرمز':'Discover the code order','فتحت القفل بالمنطق!':'You opened the lock with logic!','ما الكلمة؟':'What is the word?','حللت لغز الكلمة!':'You solved the word puzzle!','رتّب الكلمات':'Arrange the words','جملة صحيحة!':'Correct sentence!','ما الحرف الأول من':'What is the first letter of','التقطت الحرف الصحيح!':'You caught the correct letter!','ما الجهاز الوسيط؟':'What is the intermediate device?','وصلت الطاقة بنجاح!':'You connected the energy successfully!','أي اختيار يساعد البيئة؟':'Which choice helps the environment?','اختيار صديق للبيئة!':'Eco-friendly choice!','ما حالتها؟':'What state is it in?','تصنيف علمي صحيح!':'Correct science classification!','اكتشاف جغرافي صحيح!':'Correct geography discovery!','أي معلومة مرتبطة بـ':'Which fact is linked to','معلومة جديدة اكتُشفت!':'New fact discovered!','دوّر القطع حتى يصل الماء من البداية إلى النهاية':'Rotate the pieces until water reaches the end','اضغط القطع لتدويرها وصِل الماء إلى الصنبور':'Tap the pieces to rotate them and connect the water to the tap','وصل الماء إلى النهاية!':'The water reached the end!','طابق الظل':'Match the shadow','أي شكل له الظل نفسه؟':'Which shape has the same shadow?','مطابقة دقيقة!':'Perfect match!','كوّن الهدف بالأشكال الصحيحة':'Build the target with the correct shapes','اختر قطع الهدف بالترتيب':'Choose the target pieces in order','اكتمل الشكل!':'The shape is complete!','لوّن الخلايا حتى تطابق النمط':'Color the cells to match the pattern','رسمت النمط بدقة!':'You matched the pattern perfectly!','استمع إلى الإيقاع ثم أعده':'Listen to the rhythm and repeat it','شاهد الإيقاع ثم اضغط الأزرار بنفس الترتيب':'Watch the rhythm, then press the buttons in the same order','ذاكرة إيقاعية ممتازة!':'Excellent rhythm memory!','أوقف السيارات بالترتيب الصحيح':'Stop the vehicles in the correct order','اضغط المركبات بالترتيب نفسه':'Press the vehicles in the same order','حركة مرور منظّمة!':'Well-organized traffic!','اختر القطع التي تحمل الحمولة':'Choose the pieces that carry the load','الجسر ثابت!':'The bridge is stable!','اكتشف المواد التي يجذبها المغناطيس':'Discover which materials the magnet attracts','هل يجذب المغناطيس هذا الجسم؟':'Does the magnet attract this object?','تجربة علمية ناجحة!':'Successful science experiment!','حل مسار الماء من المصدر إلى البيت':'Solve the water path from the source to the house','أي صمام يفتح المسار الذي يصل الماء إلى البيت؟':'Which valve opens the path to the house?','وصل الماء إلى البيت!':'The water reached the house!','اضبط الوقود والسرعة للهبوط بأمان':'Set the fuel and speed for a safe landing','حساب هبوط ناجح!':'Successful landing calculation!','حوّل الرقم إلى أرقام رومانية':'Convert the number to Roman numerals','ما القيمة بالرومانية؟':'What is the Roman numeral?','تحويل صحيح!':'Correct conversion!','كوّن أربعة متتالية قبل الخصم':'Get four in a row before the opponent','أربع في صف!':'Four in a row!','امزج اللونين للوصول إلى اللون المطلوب':'Mix the two colors to reach the target','ماذا ينتج من مزج':'What results from mixing','خلطة لونية صحيحة!':'Correct color mix!','اختر الموطن المناسب للحيوان':'Choose the animal’s habitat','موطن صحيح!':'Correct habitat!','رتّب الكائنات من المصدر إلى المستهلك':'Order the organisms from source to consumer','رتّب السلسلة من الغذاء إلى المفترس':'Order the chain from food to predator','سلسلة غذائية صحيحة!':'Correct food chain!','رتّب الكواكب من الشمس إلى الخارج':'Order the planets from the Sun outward','رتّب الكواكب من الأقرب إلى الأبعد عن الشمس':'Order the planets from nearest to farthest from the Sun','مدار مرتب!':'Orbit in the correct order!','اقرأ الوقت وحدد الإجابة الصحيحة':'Read the time and choose the correct answer','ما الوقت الذي تشير إليه الساعة؟':'What time does the clock show?','قراءة ممتازة للساعة!':'Excellent clock reading!','اجمع العملات للوصول إلى السعر':'Add the coins to reach the total','حساب نقود صحيح!':'Correct money calculation!','اكتشف الكسر الملوّن':'Find the colored fraction','كسر صحيح!':'Correct fraction!','اختر الوحدة المناسبة للقياس':'Choose the correct unit of measurement','ما الوحدة المناسبة لـ':'What is the correct unit for','اختيار وحدة دقيق!':'Accurate unit choice!','اتبع الاتجاه الصحيح للوصول إلى الهدف':'Follow the correct direction to reach the target','انظر إلى الخريطة: من البوصلة 🧭 إلى النجمة ⭐. في أي اتجاه تقع النجمة؟':'Look at the map: from the compass 🧭 to the star ⭐. Which direction is the star?','اتجاه صحيح!':'Correct direction!','اعثر على العنصر الذي لا ينتمي إلى المجموعة':'Find the item that does not belong','أي عنصر مختلف عن البقية؟':'Which item is different?','عينان حادتان!':'Sharp eyes!','طابق الحيوان مع صوته':'Match the animal with its sound','ما الصوت الشائع المرتبط بـ':'What common sound is associated with','مطابقة صوتية صحيحة!':'Correct sound match!','أكمل النمط الموسيقي':'Complete the musical pattern','أي آلة تكمل النمط؟':'Which instrument completes the pattern?','إيقاع متناسق!':'Harmonious pattern!','المستوى':'Level','تلميح':'Hint','التالي':'Next','إعادة':'Again','الرئيسية':'Home','نجوم':'Stars','صوت':'Sound',
'أحمر':'Red','أصفر':'Yellow','تركوازي':'Turquoise','سماوي':'Sky blue','بنفسجي':'Purple','وردي':'Pink','أخضر':'Green','برتقالي':'Orange','أسود':'Black','أبيض':'White','أزرق':'Blue','أحمر':'Red',
'دائرة':'Circle','مربع':'Square','مثلث':'Triangle','نجمة':'Star','معين':'Diamond','سهم':'Arrow','بيت':'House','صاروخ':'Rocket','سمكة':'Fish','قارب':'Boat','شجرة':'Tree','قلعة':'Castle',
'العراق':'Iraq','مصر':'Egypt','فرنسا':'France','اليابان':'Japan','البرازيل':'Brazil','كندا':'Canada','أستراليا':'Australia','المغرب':'Morocco','الهند':'India','بغداد':'Baghdad','القاهرة':'Cairo','باريس':'Paris','طوكيو':'Tokyo','برازيليا':'Brasília','أوتاوا':'Ottawa','كانبيرا':'Canberra','الرباط':'Rabat',
'آسيا':'Asia','أفريقيا':'Africa','أوروبا':'Europe','أمريكا الجنوبية':'South America','أمريكا الشمالية':'North America','أوقيانوسيا':'Oceania',
'بلاد الرافدين القديمة':'Ancient Mesopotamia','الأهرامات في الجيزة':'Pyramids of Giza','جبل فوجي':'Mount Fuji','غابة الأمازون':'Amazon Rainforest','الحاجز المرجاني العظيم':'Great Barrier Reef','برج إيفل':'Eiffel Tower','مدينة مراكش التاريخية':'Historic Marrakech','تاج محل':'Taj Mahal',
'شمال':'North','شرق':'East','جنوب':'South','غرب':'West','صلب':'Solid','سائل':'Liquid','غاز':'Gas','كم':'km','سم':'cm','كغ':'kg','مل':'mL',
'صحراء':'desert','المناطق القطبية':'polar regions','الماء':'water','السافانا':'savanna','المناطق الرطبة':'wetlands','المحيط':'ocean','الجبال':'mountains',
'بقرة':'cow','قطة':'cat','كلب':'dog','أسد':'lion','طائر':'bird','حصان':'horse','ضفدع':'frog','خروف':'sheep','موو':'moo','مواء':'meow','نباح':'bark','زئير':'roar','زقزقة':'chirp','صهيل':'neigh','نقيق':'croak','ثغاء':'baa',
'عطارد':'Mercury','الزهرة':'Venus','الأرض':'Earth','المريخ':'Mars','المشتري':'Jupiter','زحل':'Saturn','أورانوس':'Uranus','نبتون':'Neptune',
'ماء':'Water','حجر':'Stone','هواء':'Air','ثلج':'Ice','عصير':'Juice','بخار':'Steam','خشب':'Wood','حليب':'Milk','نعم':'Yes','لا':'No',
'إطفاء الضوء غير المستخدم':'Turn off unused lights','إغلاق الصنبور أثناء تنظيف الأسنان':'Turn off the tap while brushing','فرز الورق لإعادة التدوير':'Sort paper for recycling','استخدام حقيبة قابلة لإعادة الاستخدام':'Use a reusable bag','زراعة شجرة':'Plant a tree','المشي لمسافة قصيرة':'Walk short distances',
'ترك الماء جارياً':'Leave the water running','رمي النفايات في الشارع':'Throw litter in the street','ترك الأجهزة تعمل بلا حاجة':'Leave devices running unnecessarily','استخدام البلاستيك أحادي الاستخدام':'Use single-use plastic',
'لوح شمسي':'solar panel','توربين رياح':'wind turbine','توربين مائي':'water turbine','مولد وقود':'fuel generator',
'المصدر':'source','المستهلك':'consumer'
};
const WORD_KEYS=Object.keys(M).sort((a,b)=>b.length-a.length);
const R={};for(const k of WORD_KEYS){if(M[k]&&!Object.prototype.hasOwnProperty.call(R,M[k]))R[M[k]]=k}
const REVERSE_KEYS=Object.keys(R).sort((a,b)=>b.length-a.length);
let l='ar';
try{const v=localStorage.getItem(K);l=S.includes(v)?v:((navigator.language||'').toLowerCase().startsWith('en')?'en':'ar')}catch(e){}
function t(k){return D[l][k]||D.ar[k]||k}
function translateString(s){
 if(!s)return s;
 if(l==='ar'){
   if(Object.prototype.hasOwnProperty.call(R,s))return R[s];
   let out=s;
   for(const k of REVERSE_KEYS)if(out.includes(k))out=out.split(k).join(R[k]);
   return out;
 }
 if(Object.prototype.hasOwnProperty.call(M,s))return M[s];
 let out=s
   .replace(/ما عاصمة (.+)؟/g,'What is the capital of $1?')
   .replace(/(.+) تقع في أي قارة؟/g,'Which continent is $1 in?')
   .replace(/أي دولة عاصمتها (.+)؟/g,'Which country has $1 as its capital?')
   .replace(/أي معلومة مرتبطة بـ (.+)؟/g,'Which fact is linked to $1?')
   .replace(/ما الحرف الأول من «(.+)»؟/g,'What is the first letter of “$1”?')
   .replace(/أين يعيش (.+) غالباً؟/g,'Where does $1 usually live?')
   .replace(/ما الصوت الشائع المرتبط بـ (.+)؟/g,'What common sound is associated with $1?')
   .replace(/ما الوحدة المناسبة لـ «(.+)»؟/g,'What is the correct unit for “$1”?')
   .replace(/فتح الصمام (\d+)/g,'Open valve $1')
   .replace(/اختر الحرف المطلوب/g,'Choose the requested letter')
   .replace(/اختر عدد القطع الصحيح/g,'Choose the correct number of pieces');
 for(const k of WORD_KEYS)if(out.includes(k))out=out.split(k).join(M[k]);
 return out
}
function apply(){
 document.documentElement.lang=l;
 document.documentElement.dir=l==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
 document.querySelectorAll('[data-i18n-aria]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.i18nAria)));
 const count=document.querySelector('[data-fw-activity-count]');if(count){const n=(count.textContent.match(/\\d+/)||['68'])[0];count.textContent=l==='en'?`${n} activities`:`${n} نشاطًا`}
 const b=document.getElementById('langBtn');if(b)b.textContent=l==='ar'?'EN':'ع';
 if(l==='en')translatePage();
}
function translatePage(){
 const root=document.body;if(!root)return;
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){const p=n.parentElement;if(!p||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/i.test(p.tagName))continue;const v=n.nodeValue;const x=translateString(v);if(x!==v)n.nodeValue=x}
 root.querySelectorAll('[aria-label],[title],[placeholder]').forEach(e=>{
   for(const a of ['aria-label','title','placeholder'])if(e.hasAttribute(a)){const v=e.getAttribute(a),x=translateString(v);if(x!==v)e.setAttribute(a,x)}
 });
}
function activityMeta(id){
 const m={fw_math_factory:['Number Factory','Solve the problem'],fw_letter_catcher:['Letter Catcher','Catch the requested letter'],fw_shape_builder:['Shape Builder','Match the requested shape'],fw_spot_difference:['Eagle Eye','Find the difference'],fw_color_detective:['Color Detective','Match the color'],fw_world_explorer_2:['World Explorer 2','Match country facts'],fw_water_cycle:['Water Drop Journey','Order the water cycle'],fw_royal_checkers:['Royal Checkers','Move and capture pieces'],fw_math_bakery:['Math Bakery','Solve the bakery challenge'],fw_number_train:['Number Train','Complete the sequence'],fw_equation_builder:['Equation Builder','Build the equation'],fw_logic_locks:['Logic Locks','Solve the logic puzzle'],fw_word_detective:['Word Detective','Find the word'],fw_sentence_builder:['Sentence Builder','Build a sentence'],fw_sound_letter:['Sound & Letter Hunt','Match sound and letter'],fw_energy_lab:['Energy Lab','Discover energy sources'],fw_eco_builder:['Eco Builder','Choose the eco-friendly solution'],fw_science_sorter:['Science Sorter','Sort the items'],fw_map_explorer:['Map Explorer','Explore the map'],fw_culture_quest:['Culture Quest','Discover cultural facts'],fw_pipe_flow:['Pipe Flow','Connect the route'],fw_shadow_match:['Shadow Match','Match the shadow'],fw_tangram_studio:['Tangram Studio','Build the shape'],fw_pixel_artist:['Pixel Artist','Create the picture'],fw_rhythm_memory:['Rhythm Memory','Remember the rhythm'],fw_traffic_controller:['Traffic Controller','Follow the signal order'],fw_bridge_builder:['Bridge Builder','Build a safe bridge'],fw_magnet_lab:['Magnet Lab','Explore magnetism'],fw_waterworks:['Waterworks','Choose the correct valve'],fw_space_landing:['Space Landing','Calculate the landing fuel'],fw_roman_numbers:['Roman Numbers','Convert the number'],fw_connect_four:['Connect Four Mini','Get four in a row'],fw_color_mixer:['Color Mixer','Mix the colors'],fw_animal_habitat:['Animal Habitat','Find the habitat'],fw_food_chain:['Food Chain','Order the food chain'],fw_solar_system:['Solar System','Order the planets'],fw_clock_workshop:['Clock Workshop','Read the clock'],fw_money_match:['Money Match','Calculate the total'],fw_fraction_pizza:['Fraction Pizza','Find the fraction'],fw_measure_lab:['Measure Lab','Choose the unit'],fw_direction_navigator:['Direction Navigator','Find the direction'],fw_find_intruder:['Find the Intruder','Find the odd one'],fw_animal_facts:['Animal Sounds & Facts','Match the animal sound'],fw_pattern_orchestra:['Pattern Orchestra','Complete the pattern']};
 if(l==='en'&&m[id])return{title:m[id][0],description:m[id][1]};return null
}
function setLanguage(v){if(!S.includes(v)||v===l)return;l=v;try{localStorage.setItem(K,l)}catch(e){}apply();window.dispatchEvent(new CustomEvent('funworld-language-change',{detail:{lang:l}}));if(document.readyState!=='loading')location.reload()}
function observe(){if(!window.MutationObserver||!document.body)return;let timer=0;const mo=new MutationObserver(()=>{if(l!=='en')return;clearTimeout(timer);timer=setTimeout(translatePage,0)});mo.observe(document.body,{childList:true,subtree:true});window.FunWorldI18nObserver=mo}
window.FunWorldI18n={get language(){return l},supported:S,t,setLanguage,apply,activityMeta,translateString,translateText:translateString,translatePage};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{apply();observe()});else{apply();observe()}
})();