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
'أكمل طلب المصنع':'Complete the factory order','اختر الإجابة الصحيحة':'Choose the correct answer','شغّلت المصنع بالحساب الصحيح!':'You powered the factory with the correct calculation!','التقط هذا الحرف':'Catch this letter','أمسكت الحرف الصحيح!':'You caught the correct letter!','ابنِ نسخة من':'Build a copy of','بنيت الشكل المطابق!':'You built the matching shape!','أين الاختلاف؟':'Where is the difference?','قارن اللوحتين':'Compare the two boards','عينك اكتشفت الاختلاف!':'Your eagle eye found the difference!','ابحث عن اللون':'Find the color','حددت اللون بدقة!':'You identified the color!','رحلة استكشافية ناجحة!':'Successful exploration!','رتّب دورة الماء':'Order the water cycle','اضغط المراحل بالترتيب الصحيح':'Tap the stages in the correct order','أتممت دورة الماء بالترتيب الصحيح!':'You completed the water cycle in the correct order!','لوحة 8×8':'8×8 board','لوحة 6×6':'6×6 board','دور الخصم':'Opponent turn','دورك — الأبيض':'Your turn — White','تابع القفزة بالقطعة نفسها':'Continue jumping with the same piece','حرّك القطع واقفز فوق الخصم — التقط القفزات الإلزامية وتُوَّج ملكًا':'Move the pieces and jump over the opponent — capture mandatory jumps and become a king','حرّك القطع واقفز فوق الخصم — عند الوصول إلى آخر صف تصبح ملكًا':'Move the pieces and jump over the opponent — reaching the last row makes a king','أحسنت! لم يعد للخصم نقلات.':'Well done! The opponent has no moves left.','فزت! لا توجد للخصم نقلات.':'You won! The opponent has no moves.','وصفة رياضية ناجحة!':'Successful math recipe!','اختر عدد القطع الصحيح':'Choose the correct number of pieces','وصل القطار بالترتيب الصحيح!':'The train is in the correct order!','ما الرقم المفقود؟':'What number is missing?','رتّب القطع لصنع المعادلة':'Arrange the pieces to make the equation','بنيت المعادلة الصحيحة!':'You built the correct equation!','اكتشف ترتيب الرمز':'Discover the code order','فتحت القفل بالمنطق!':'You opened the lock with logic!','ما الكلمة؟':'What is the word?','حللت لغز الكلمة!':'You solved the word puzzle!','رتّب الكلمات':'Arrange the words','جملة صحيحة!':'Correct sentence!','ما الحرف الأول من':'What is the first letter of','التقطت الحرف الصحيح!':'You caught the correct letter!','ما الجهاز الوسيط؟':'What is the intermediate device?','وصلت الطاقة بنجاح!':'You connected the energy successfully!','أي اختيار يساعد البيئة؟':'Which choice helps the environment?','اختيار صديق للبيئة!':'Eco-friendly choice!','ما حالتها؟':'What state is it in?','تصنيف علمي صحيح!':'Correct science classification!','اكتشاف جغرافي صحيح!':'Correct geography discovery!','أي معلومة مرتبطة بـ':'Which fact is linked to','معلومة جديدة اكتُشفت!':'New fact discovered!','دوّر القطع حتى يصل الماء من البداية إلى النهاية':'Rotate the pieces until water reaches the end','اضغط القطع لتدويرها وصِل الماء إلى الصنبور':'Tap the pieces to rotate them and connect the water to the tap','وصل الماء إلى النهاية!':'The water reached the end!','طابق الظل':'Match the shadow','أي شكل له الظل نفسه؟':'Which shape has the same shadow?','مطابقة دقيقة!':'Perfect match!','كوّن الهدف بالأشكال الصحيحة':'Build the target with the correct shapes','اختر قطع الهدف بالترتيب':'Choose the target pieces in order','اكتمل الشكل!':'The shape is complete!','لوّن الخلايا حتى تطابق النمط':'Color the cells to match the pattern','رسمت النمط بدقة!':'You matched the pattern perfectly!','استمع إلى الإيقاع ثم أعده':'Listen to the rhythm and repeat it','شاهد الإيقاع ثم اضغط الأزرار بنفس الترتيب':'Watch the rhythm, then press the buttons in the same order','ذاكرة إيقاعية ممتازة!':'Excellent rhythm memory!','أوقف السيارات بالترتيب الصحيح':'Stop the vehicles in the correct order','اضغط المركبات بالترتيب نفسه':'Press the vehicles in the same order','حركة مرور منظّمة!':'Well-organized traffic!','اختر القطع التي تحمل الحمولة':'Choose the pieces that carry the load','الجسر ثابت!':'The bridge is stable!','اكتشف المواد التي يجذبها المغناطيس':'Discover which materials the magnet attracts','هل يجذب المغناطيس هذا الجسم؟':'Does the magnet attract this object?','تجربة علمية ناجحة!':'Successful science experiment!','حل مسار الماء من المصدر إلى البيت':'Solve the water path from the source to the house','أي صمام يفتح المسار الذي يصل الماء إلى البيت؟':'Which valve opens the path to the house?','وصل الماء إلى البيت!':'The water reached the house!','اضبط الوقود والسرعة للهبوط بأمان':'Set the fuel and speed for a safe landing','حساب هبوط ناجح!':'Successful landing calculation!','حوّل الرقم إلى أرقام رومانية':'Convert the number to Roman numerals','ما القيمة بالرومانية؟':'What is the Roman numeral?','تحويل صحيح!':'Correct conversion!','كوّن أربعة متتالية قبل الخصم':'Get four in a row before the opponent','أربع في صف!':'Four in a row!','امزج اللونين للوصول إلى اللون المطلوب':'Mix the two colors to reach the target','ماذا ينتج من مزج':'What results from mixing','خلطة لونية صحيحة!':'Correct color mix!','اختر الموطن المناسب للحيوان':'Choose the animal’s habitat','موطن صحيح!':'Correct habitat!','رتّب الكائنات من المصدر إلى المستهلك':'Order the organisms from source to consumer','رتّب السلسلة من الغذاء إلى المفترس':'Order the chain from food to predator','سلسلة غذائية صحيحة!':'Correct food chain!','رتّب الكواكب من الشمس إلى الخارج':'Order the planets from the Sun outward','رتّب الكواكب من الأقرب إلى الأبعد عن الشمس':'Order the planets from nearest to farthest from the Sun','مدار مرتب!':'Orbit in the correct order!','اقرأ الوقت وحدد الإجابة الصحيحة':'Read the time and choose the correct answer','ما الوقت الذي تشير إليه الساعة؟':'What time does the clock show?','قراءة ممتازة للساعة!':'Excellent clock reading!','اجمع العملات للوصول إلى السعر':'Add the coins to reach the total','حساب نقود صحيح!':'Correct money calculation!','اكتشف الكسر الملوّن':'Find the colored fraction','كسر صحيح!':'Correct fraction!','اختر الوحدة المناسبة للقياس':'Choose the correct unit of measurement','ما الوحدة المناسبة لـ':'What is the correct unit for','اختيار وحدة دقيق!':'Accurate unit choice!','اتبع الاتجاه الصحيح للوصول إلى الهدف':'Follow the correct direction to reach the target','انظر إلى الخريطة: من البوصلة 🧭 إلى النجمة ⭐. في أي اتجاه تقع النجمة؟':'Look at the map: from the compass 🧭 to the star ⭐. Which direction is the star?','اتجاه صحيح!':'Correct direction!','اعثر على العنصر الذي لا ينتمي إلى المجموعة':'Find the item that does not belong','أي عنصر مختلف عن البقية؟':'Which item is different?','عينان حادتان!':'Sharp eyes!','طابق الحيوان مع صوته':'Match the animal with its sound','ما الصوت الشائع المرتبط بـ':'What common sound is associated with','مطابقة صوتية صحيحة!':'Correct sound match!','أكمل النمط الموسيقي':'Complete the musical pattern','أي آلة تكمل النمط؟':'Which instrument completes the pattern?','إيقاع متناسق!':'Harmonious pattern!','المستوى':'Level','تلميح':'Hint','التالي':'Next','إعادة':'Again','الرئيسية':'Home','نجوم':'Stars','صوت':'Sound',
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
Object.assign(M,{
 'ابحث عن الأزواج!':'Find the pairs!','من الشخصية؟':'Who is the character?','هيا نرتب الصورة!':'Let’s arrange the picture!','اختر المستوى ثم رتّب الصورة!':'Choose a level, then arrange the picture!','اختر المستوى ثم ابحث عن الأزواج!':'Choose a level, then find the pairs!','اختر المستوى ثم اعرف الشخصية!':'Choose a level, then identify the character!','3×3 سريع':'3×3 Quick','4×4 أصعب':'4×4 Harder','5×5 تحدٍ كبير':'5×5 Big Challenge','أزواج':'pairs','أسئلة':'questions',
 'مَن أنا؟':'Who am I?','اقرأ الاسم واختر الصورة الصحيحة':'Read the name and choose the correct picture','شخصية أخرى':'Another character','اقلب البطاقات وابحث عن كل شخصية مرتين':'Flip the cards and find each character twice','اضغط على قطعتين لتبديلهما':'Tap two pieces to swap them','مرة أخرى':'Again','القائمة':'Menu','عرفت كل الشخصيات!':'You identified all the characters!','نعم! أنا ':'Yes! I am ','برافو!':'Bravo!',
 'العدّ':'Counting','الحساب':'Math','الحروف':'Letters','الغريب':'Odd One Out','أكمل النمط':'Complete the Pattern','ألوان وأشكال':'Colors and Shapes','رتّب الأرقام':'Order the Numbers','تذكّر الألوان':'Color Memory','فقاعات':'Bubbles',
 'عدّ الأشياء واختر الرقم':'Count the objects and choose the number','جمع وطرح وضرب':'Addition, subtraction and multiplication','تعرّف على حروف العربية':'Learn the Arabic letters','اعثر على الغريب بين الصور':'Find the odd picture','ما الشكل أو الرقم التالي؟':'What comes next?','تعلّم الألوان والأشكال':'Learn colors and shapes','اضغط الأرقام بالترتيب':'Press the numbers in order','شاهد ثم كرّر التسلسل':'Watch and repeat the sequence','فقّع الصور المطلوبة':'Pop the requested pictures',
 'عدّ واختر الرقم الصحيح':'Count and choose the correct number','احسب واختر الناتج':'Calculate and choose the result','اربط الحرف بالصورة':'Match the letter to the picture','اضغط على الصورة الغريبة':'Tap the odd picture','اختر ما يكمل النمط':'Choose what completes the pattern','اختر الإجابة الصحيحة':'Choose the correct answer','اضغط الأرقام بالترتيب المطلوب':'Press the numbers in the requested order','شاهد الألوان ثم كرّرها بنفس الترتيب':'Watch the colors, then repeat them in the same order','فقّع الفقاعات التي تحمل الصورة المطلوبة':'Pop the bubbles carrying the requested picture',
 'من الغريب؟ 🤔':'Which one is odd? 🤔','المستوى':'Level','أحسنت يا بطل!':'Well done, champion!','فتحت المستوى التالي!':'You unlocked the next level!','أنهيت كل المستويات!':'You completed all levels!','هيا نلعب!':'Let’s play!','رتّب الأرقام!':'Order the numbers!','دورك!':'Your turn!','الجولة':'Round','من':'of','شاهد!':'Watch!','حاول مرة أخرى!':'Try again!','فقّع':'Pop','فقط!':'only!',
 'حتى 5':'Up to 5','حتى 7':'Up to 7','حتى 9':'Up to 9','حتى 11':'Up to 11','حتى 13':'Up to 13','حتى 15':'Up to 15',
 'جمع صغير':'Small addition','جمع أكبر':'Larger addition','طرح':'Subtraction','جمع وطرح حتى 20':'Addition and subtraction up to 20','ضرب بسيط':'Simple multiplication','جدول الضرب':'Multiplication table',
 'حرف ← صورة (سهل)':'Letter → picture (easy)','حرف ← صورة':'Letter → picture','صورة ← حرف':'Picture → letter','صورة ← حرف (أصعب)':'Picture → letter (harder)','أكمل الكلمة':'Complete the word',
 '3 صور':'3 pictures','4 صور':'4 pictures','5 صور':'5 pictures','6 صور':'6 pictures',
 'أ ب':'A B','أ ب ج':'A B C','أ أ ب':'A A B','أرقام تزيد':'Increasing numbers','أنماط أطول':'Longer patterns','أرقام تتضاعف':'Doubling numbers',
 'ألوان':'Colors','ألوان أكثر':'More colors','أشكال':'Shapes','أشكال أكثر':'More shapes','دائرة أم مربع؟':'Circle or square?','لون وشكل معاً':'Color and shape together',
 '3 أرقام':'3 numbers','4 أرقام':'4 numbers','5 أرقام':'5 numbers','6 أرقام':'6 numbers','7 أرقام تنازلياً':'7 numbers descending','8 أرقام تنازلياً':'8 numbers descending',
 '3 ألوان':'3 colors','4 ألوان':'4 colors','5 ألوان':'5 colors','6 ألوان':'6 colors','7 ألوان':'7 colors','8 ألوان':'8 colors',
 '7 فقاعات':'7 bubbles','9 فقاعات':'9 bubbles','11 فقاعة':'11 bubbles','13 فقاعة':'13 bubbles','15 فقاعة':'15 bubbles','17 فقاعة':'17 bubbles',
 'بو':'Bo','سالي':'Sally','نيمو':'Nemo','نينجا':'Ninja','إلسا':'Elsa','ديسي':'Daisy','مشمش':'Mishmish','لولو':'Lulu','فوفو':'Fufu','تمّور':'Tammour','رجوع':'Back','البازل':'Puzzle','المطابقة':'Matching','تعادل! لعبة جيدة!':'Draw! Good game!','أحسنت!':'Well done!','رائع!':'Great!','ممتاز!':'Excellent!','يا لك من ذكي!':'You are so smart!','أين ال':'Where is the ','من الأكبر إلى الأصغر':'From largest to smallest','من الأصغر إلى الأكبر':'From smallest to largest','السودوكو':'Sudoku','ألغاز الأرقام والتفكير':'Number and logic puzzles','امْلأْ الشبكةَ بحيث لا تتكرر الأرقامُ في الصفوف والأعمدة والمربعات':'Fill the grid so numbers do not repeat in rows, columns, or boxes','4×4 سهل (4 أرقام)':'4×4 Easy (4 numbers)','4×4 متوسط':'4×4 Medium','4×4 صعب':'4×4 Hard','6×6 سهل (6 أرقام)':'6×6 Easy (6 numbers)','6×6 صعب':'6×6 Hard','9×9 أبطال (سهل)':'9×9 Champion (Easy)','9×9 أبطال (متوسط)':'9×9 Champion (Medium)','9×9 أبطال (تحدٍّ)':'9×9 Champion (Challenge)','🔄 جديد':'🔄 New','💡 تلميح (':'💡 Hint (','برافو! حَلَلْتَ السودوكو بنجاح!':'Bravo! You solved Sudoku successfully!','الشطرنج':'Chess','لعبة الملوك والتفكير الإستراتيجي':'A game of kings and strategic thinking','حرّك قطعك واحمِ ملكك واسقط ملك الخصم!':'Move your pieces, protect your king, and checkmate the opponent!','تعلم القطع (البيادق والفرسان)':'Learn the pieces (pawns and knights)','تعلم القطع (القلعة والوزير)':'Learn the pieces (rook and queen)','شطرنج مصغر 5×5 (سهل)':'Mini Chess 5×5 (Easy)','شطرنج مصغر 5×5 (تحدٍّ)':'Mini Chess 5×5 (Challenge)','كش مات في خطوة (مبتدئ)':'Mate in one (Beginner)','كش مات في خطوة (متقدم)':'Mate in one (Advanced)','شطرنج كامل 8×8 (مستوى 1)':'Full Chess 8×8 (Level 1)','شطرنج كامل 8×8 (مستوى 2)':'Full Chess 8×8 (Level 2)','🔄 إعادة':'🔄 Reset','تعادل (المواجهة الميتة)':'Draw (dead position)','برافو! انتصرت في الشطرنج!':'Bravo! You won the chess game!','+1 ساعة':'+1 hour','+1 دقيقة':'+1 minute','+5 دقائق':'+5 minutes','+15 دقيقة':'+15 minutes','تأكيد الوقت ⏱️':'Confirm time ⏱️','موعد انطلاق القطار':'Train departure time','موعد انطلاق القطار 🚂':'Train departure time 🚂', 'الشطرنج • المستوى':'Chess • Level','السودوكو • المستوى':'Sudoku • Level','تعادل':'Draw','تعادل!':'Draw!','تعادل! لعبة جيدة.':'Draw! Good game.','استمرت اللعبة دون أسر أو ترقية لوقت طويل — تعادل.':'The game continued too long without a capture or promotion — draw.','وجدت':'Found','نعم! أنا':'Yes! I am','! برافو!':'! Bravo!','أين اللون':'Where is the color','كش مات! فاز':'Checkmate! Winner:','كش ملك! دور':'Check! Turn:','دور':'Turn','دور الأبيض':'White turn','دور الأسود':'Black turn','— امْلأ المربعات بالأرقام!':'— Fill the squares with numbers!','• كش مات في خطوة — لغز':'• Mate in one — puzzle','كش مات في خطوة — لغز':'Mate in one — puzzle','برافو! حَلَلْتَ اللغز':'Bravo! You solved puzzle','مرحباً بك مجدداً! واصل حل السودوكو!':'Welcome back! Keep solving Sudoku!','ملاحظات: مفعل':'Notes: On','ملاحظات':'Notes','تراجع':'Undo','جديد':'New','بو يفكر... 💭':'Bo is thinking... 💭','اختر ترقية البيدق':'Choose pawn promotion','كش مات!':'Checkmate!','كش ملك!':'Check!','انتصرت في الشطرنج!':'You won the chess game!','انتصرت في الشطرنج ببراعة!':'You won the chess game brilliantly!','حاول مرة أخرى يا بطل!':'Try again, champion!','حلَلْتَ ألغاز السودوكو بالكامل!':'You solved all the Sudoku puzzles!','حللت لغز الكلمة!':'You solved the word puzzle!','وجدت كل الأزواج!':'You found all the pairs!','ركّبت الصورة كاملة!':'You completed the picture!','واو! الصورة اكتملت!':'Wow! The picture is complete!','عرفت كل الشخصيات!':'You identified all the characters!','أهلاً! اختر لعبة وهيا نلعب':'Hello! Choose a game and let’s play!','هيا نلعب مرة أخرى!':'Let’s play again!','أنت رائع جداً!':'You are amazing!','أنا أحب الخيزران!':'I love bamboo!','ستفوز دائماً بمساعدتي!':'You will always win with my help!','أنا فخور بك يا بطل!':'I am proud of you, champion!','تغلب عليك الخصم هذه المرة. حاول مرة أخرى!':'The opponent beat you this time. Try again!','انتهت الجولة':'Round over','تغلب حارس النجوم الفضائي عليك هذه المرة. حاول مرة أخرى!':'The space star guardian beat you this time. Try again!','تعادل ممتاز! جرّب مرة أخرى.':'Excellent draw! Try again.','اتبع الممرات الخالية للوصول إلى النجمة ⭐':'Follow the open paths to reach the star ⭐','القارة القطبية الجنوبية':'Antarctica','مدرسة':'School','حاسوب':'Computer','مكتبة':'Library','مستشفى':'Hospital','مغامرة':'Adventure','رياضيات':'Math','برمجة':'Programming','معلومات':'Information','مستقبل':'Future','ابتكار':'Innovation','تكنولوجيا':'Technology','مسؤولية':'Responsibility','احتمالات':'Probability','معادلات':'Equations','خوارزمية':'Algorithm','لوحة الألوان':'Color palette','عربة التسوق':'Shopping cart','بيتزا':'Pizza','المسطرة':'Ruler','البداية':'Start','الهدف':'Target','البوصلة':'Compass','ما حالتها؟':'What state is it in?','أي معلومة مرتبطة بـ':'Which fact is linked to','ما الحرف الأول من':'What is the first letter of','أين يعيش':'Where does','ما الصوت الشائع المرتبط بـ':'What common sound is associated with','ما الوحدة المناسبة لـ':'What is the correct unit for','فتح الصمام':'Open valve','يوجد':'There are','معك':'You have','قطعة وتضيف':'pieces and add','قطع. كم يصبح مجموعك؟':'pieces. What is the total?','الحمولة تحتاج إلى':'The load needs','دعامات. كم قطعة تختار؟':'supports. How many pieces do you choose?','وحدات وقود في الخزان، وتحتاج المركبة إلى':'fuel units in the tank, and the vehicle needs','وحدات إضافية للهبوط. كم وحدة تحتاج في المجموع؟':'additional units to land. How many units are needed in total?','التقط هذا الحرف':'Catch this letter','ابحث عن اللون':'Find the color','في أي قارة تقع':'Which continent is','أي دولة عاصمتها':'Which country has','ما عاصمة':'What is the capital of','إلى النجمة':'to the star','القطعة نفسها':'the same piece','المصدر':'Source','المستهلك':'Consumer','المطلوب':'requested','طابق الشكل المطلوب':'Match the target shape','رتّب مراحل دورة الماء':'Order the stages of the water cycle','رتّب دورة الماء':'Order the water cycle','استنتج رمز القفل من الأدلة':'Deduce the lock code from the clues','سفاري الحروف':'Letter Safari','اختر الصورة المناسبة للحرف':'Choose the picture that matches the letter','صيّاد الحروف':'Letter Catcher','رسام البكسل':'Pixel Artist','سلسلة الغذاء':'Food Chain'
});
const WORD_KEYS=Object.keys(M).sort((a,b)=>b.length-a.length);
const R={};
for(const k of WORD_KEYS){if(M[k]&&!Object.prototype.hasOwnProperty.call(R,M[k]))R[M[k]]=k}
const REVERSE_KEYS=Object.keys(R).sort((a,b)=>b.length-a.length);

function escapeRegex(s){return String(s).replace(/[.*+?^${}()|[\]\\]/g,'\\$&')}
function replaceWholeToken(s,map,keys){
 let out=String(s??'');
 for(const k of keys){
  if(!k)continue;
  const re=new RegExp('(^|[^\\u0600-\\u06FF\\p{L}\\p{N}])('+escapeRegex(k)+')(?=$|[^\\u0600-\\u06FF\\p{L}\\p{N}])','gu');
  out=out.replace(re,(m,prefix)=>prefix+map[k]);
 }
 return out;
}
function replaceSafeArabicTokens(s){return replaceWholeToken(s,M,WORD_KEYS)}
function replaceSafeEnglishTokens(s){return replaceWholeToken(s,R,REVERSE_KEYS)}

let l='ar';
try{const v=localStorage.getItem(K);l=S.includes(v)?v:'ar'}catch(e){}
function t(k){return D[l][k]||D.ar[k]||k}
function translateString(s){
 if(s==null||s==='')return s;
 const input=String(s);
 if(l==='ar'){if(Object.prototype.hasOwnProperty.call(R,input))return R[input];return replaceSafeEnglishTokens(input)}
 if(Object.prototype.hasOwnProperty.call(M,input))return M[input];
 let out=input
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
   .replace(/اختر عدد القطع الصحيح/g,'Choose the correct number of pieces')
   .replace(/أكمل المجموع (\d+)/g,'Complete the total $1')
   .replace(/ما الوقت الذي تشير إليه الساعة؟/g,'What time does the clock show?');
 return out;
}
function apply(){
 document.documentElement.lang=l;document.documentElement.dir=l==='ar'?'rtl':'ltr';
 document.querySelectorAll('[data-i18n]').forEach(e=>e.textContent=t(e.dataset.i18n));
 document.querySelectorAll('[data-i18n-aria]').forEach(e=>e.setAttribute('aria-label',t(e.dataset.i18nAria)));
 const count=document.querySelector('[data-fw-activity-count]');if(count){const n=(count.textContent.match(/\d+/)||['68'])[0];count.textContent=l==='en'?n+' activities':n+' نشاطًا'}
 const b=document.getElementById('langBtn');if(b)b.textContent=l==='ar'?'EN':'ع';
 if(l==='en')translatePage();
}
function translatePage(){
 const root=document.body;if(!root)return;
 // Keep each original Arabic string so language changes work in both
 // directions. Without this cache, translated English text survives when
 // translateString() does not have an exact reverse dictionary entry.
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const nodes=[];while(walker.nextNode())nodes.push(walker.currentNode);
 for(const n of nodes){
  const p=n.parentElement;
  if(!p||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/i.test(p.tagName))continue;
  if(!Object.prototype.hasOwnProperty.call(n,'__fwOriginalText'))n.__fwOriginalText=n.nodeValue;
  const original=n.__fwOriginalText;
  const next=l==='ar'?original:translateString(original);
  if(n.nodeValue!==next)n.nodeValue=next;
 }
 root.querySelectorAll('[aria-label],[title],[placeholder]').forEach(e=>{
  for(const a of ['aria-label','title','placeholder']){
   if(!e.hasAttribute(a))continue;
   const key='__fwOriginal_'+a;
   if(!Object.prototype.hasOwnProperty.call(e,key))e[key]=e.getAttribute(a);
   const original=e[key];
   const next=l==='ar'?original:translateString(original);
   if(e.getAttribute(a)!==next)e.setAttribute(a,next);
  }
 });
}
function activityMeta(id){
 const m={fw_math_factory:['Number Factory','Solve the problem'],fw_letter_catcher:['Letter Catcher','Catch the requested letter'],fw_shape_builder:['Shape Builder','Match the requested shape'],fw_spot_difference:['Eagle Eye','Find the difference'],fw_color_detective:['Color Detective','Match the color'],fw_world_explorer_2:['World Explorer 2','Match country facts'],fw_water_cycle:['Water Drop Journey','Order the water cycle'],fw_royal_checkers:['Royal Checkers','Move and capture pieces'],fw_math_bakery:['Math Bakery','Solve the bakery challenge'],fw_number_train:['Number Train','Complete the sequence'],fw_equation_builder:['Equation Builder','Build the equation'],fw_logic_locks:['Logic Locks','Solve the logic puzzle'],fw_word_detective:['Word Detective','Find the word'],fw_sentence_builder:['Sentence Builder','Build a sentence'],fw_sound_letter:['Sound & Letter Hunt','Match sound and letter'],fw_energy_lab:['Energy Lab','Discover energy sources'],fw_eco_builder:['Eco Builder','Choose the eco-friendly solution'],fw_science_sorter:['Science Sorter','Sort the items'],fw_map_explorer:['Map Explorer','Explore the map'],fw_culture_quest:['Culture Quest','Discover cultural facts'],fw_pipe_flow:['Pipe Flow','Connect the route'],fw_shadow_match:['Shadow Match','Match the shadow'],fw_tangram_studio:['Tangram Studio','Build the shape'],fw_pixel_artist:['Pixel Artist','Create the picture'],fw_rhythm_memory:['Rhythm Memory','Remember the rhythm'],fw_traffic_controller:['Traffic Controller','Follow the signal order'],fw_bridge_builder:['Bridge Builder','Build a safe bridge'],fw_magnet_lab:['Magnet Lab','Explore magnetism'],fw_waterworks:['Waterworks','Choose the correct valve'],fw_space_landing:['Space Landing','Calculate the landing fuel'],fw_roman_numbers:['Roman Numbers','Convert the number'],fw_connect_four:['Connect Four Mini','Get four in a row'],fw_color_mixer:['Color Mixer','Mix the colors'],fw_animal_habitat:['Animal Habitat','Find the habitat'],fw_food_chain:['Food Chain','Order the food chain'],fw_solar_system:['Solar System','Order the planets'],fw_clock_workshop:['Clock Workshop','Read the clock'],fw_money_match:['Money Match','Calculate the total'],fw_fraction_pizza:['Fraction Pizza','Find the fraction'],fw_measure_lab:['Measure Lab','Choose the unit'],fw_direction_navigator:['Direction Navigator','Find the direction'],fw_find_intruder:['Find the Intruder','Find the odd one'],fw_animal_facts:['Animal Sounds & Facts','Match the animal sound'],fw_pattern_orchestra:['Pattern Orchestra','Complete the pattern'],
fw_mancala:['Mancala','Play Mancala against the computer'],fw_letter_tracing:['Letter Tracing','Trace letters with your finger'],fw_color_by_number:['Color by Number','Color each region by its number'],fw_human_body:['Human Body','Match body parts with their functions'],fw_tower_of_hanoi:['Tower of Hanoi','Move disks to the final peg'],
fw_shape_match:['Shape Match','Choose the shape matching the target'],fw_number_sequence:['Number Sequence','Find the next number in the sequence'],fw_word_scramble:['Word Scramble','Choose the correctly ordered word'],
'world-explorer':['World Explorer','Explore the interactive world map'],
asia:['Asia','Explore Asia'],
africa:['Africa','Explore Africa'],
europe:['Europe','Explore Europe'],
'north-america':['North America','Explore North America'],
'south-america':['South America','Explore South America'],
oceania:['Oceania','Explore Oceania'],
antarctica:['Antarctica','Explore Antarctica']};
 if(l==='en'&&m[id])return{title:m[id][0],description:m[id][1]};return null
}
function setLanguage(v){if(!S.includes(v)||v===l)return;l=v;try{localStorage.setItem(K,l)}catch(e){}apply();window.dispatchEvent(new CustomEvent('funworld-language-change',{detail:{lang:l}}));if(document.readyState!=='loading')location.reload()}
// The application shell owns the language button's click handler. Do not bind
// a second capture-phase handler here: two handlers toggle the language twice
// in Android WebView and can leave the app in the original language.

function observe(){
  if(!window.MutationObserver||!document.body)return;

  let timer=0;
  const pending=new Set();

  function queue(node){
    if(node)pending.add(node);
    clearTimeout(timer);
    timer=setTimeout(flush,0);
  }

  function translateNode(node){
    if(!node)return;

    if(node.nodeType===Node.TEXT_NODE){
      const p=node.parentElement;
      if(!p||/^(SCRIPT|STYLE|NOSCRIPT|TEXTAREA)$/i.test(p.tagName))return;
      const v=node.nodeValue;
      const x=translateString(v);
      if(x!==v)node.nodeValue=x;
      return;
    }

    if(node.nodeType!==Node.ELEMENT_NODE)return;

    const el=node;

    for(const a of ['aria-label','title','placeholder']){
      if(el.hasAttribute(a)){
        const v=el.getAttribute(a);
        const x=translateString(v);
        if(x!==v)el.setAttribute(a,x);
      }
    }

    const walker=document.createTreeWalker(el,NodeFilter.SHOW_TEXT);
    const nodes=[];
    while(walker.nextNode())nodes.push(walker.currentNode);
    for(const n of nodes)translateNode(n);
  }

  function flush(){
    timer=0;
    if(!pending.size)return;

    const nodes=[...pending];
    pending.clear();

    for(const node of nodes)translateNode(node);
  }

  const mo=new MutationObserver(mutations=>{
    for(const m of mutations){
      if(m.type==='childList'){
        for(const n of m.addedNodes)queue(n);
      }else if(m.type==='characterData'){
        queue(m.target);
      }else if(m.type==='attributes'){
        queue(m.target);
      }
    }
  });

  mo.observe(document.body,{
    childList:true,
    subtree:true,
    characterData:true,
    attributes:true,
    attributeFilter:['aria-label','title','placeholder']
  });

  window.FunWorldI18nObserver=mo;
}
window.FunWorldI18n={get language(){return l},supported:S,t,setLanguage,apply,activityMeta,translateString,translateText:translateString,translatePage};
if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',()=>{apply();observe()});else{apply();observe()}
})();