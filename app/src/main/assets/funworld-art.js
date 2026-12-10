/* FunWorld Art Registry — canonical artwork bridge
 * Raster-first for installed WebP assets, deterministic SVG fallback for tokens
 * not yet backed by raster files. All game modules call FunWorld.art.picture().
 */
(function(){
  'use strict';
  window.FunWorld = window.FunWorld || {};
  const ROOT='art/';
  const map = {
    '🐪':'animals/camel','🐫':'animals/camel','camel':'animals/camel',
    '🦁':'animals/lion','lion':'animals/lion',
    '🐘':'animals/elephant','elephant':'animals/elephant',
    '🦒':'animals/giraffe','giraffe':'animals/giraffe',
    '🦓':'animals/zebra','zebra':'animals/zebra',
    '🐴':'animals/horse','horse':'animals/horse',
    '🐮':'animals/cow','🐄':'animals/cow','cow':'animals/cow',
    '🐑':'animals/sheep','sheep':'animals/sheep',
    '🐐':'animals/goat','goat':'animals/goat',
    '🐰':'animals/rabbit','🐇':'animals/rabbit','rabbit':'animals/rabbit',
    '🦆':'birds/duck','duck':'birds/duck',
    '🦅':'birds/falcon','falcon':'birds/falcon',
    '🐦':'birds/pigeon','pigeon':'birds/pigeon',
    '🐜':'insects/ant','ant':'insects/ant',
    '🐝':'insects/bee','bee':'insects/bee',
    '🦋':'insects/butterfly','butterfly':'insects/butterfly',
    '🐞':'insects/ladybug','ladybug':'insects/ladybug',
    '🌳':'plants/generic_tree','generic_tree':'plants/generic_tree','tree':'plants/generic_tree',
    '🌴':'plants/palm_tree','palm_tree':'plants/palm_tree',
    '🫒':'plants/olive_tree','olive_tree':'plants/olive_tree',
    '🍎':'fruits/apple','apple':'fruits/apple',
    '🍌':'fruits/banana','banana':'fruits/banana',
    '🍊':'fruits/orange','orange':'fruits/orange',
    '🍇':'fruits/grapes','grapes':'fruits/grapes',
    '🏠':'objects/house','house':'objects/house',
    '⚽':'objects/football','football':'objects/football',
    '📖':'objects/book','book':'objects/book',
    '✏️':'objects/pencil','✏':'objects/pencil','pencil':'objects/pencil',
    '🪑':'objects/chair','chair':'objects/chair',
    '🪵':'objects/table','table':'objects/table',
    '🔑':'objects/key','key':'objects/key',
    '🚪':'tools/door','door':'tools/door',
    '🚗':'vehicles/car','car':'vehicles/car',
    '🚲':'vehicles/bicycle','bicycle':'vehicles/bicycle',
    '🏖️':'places/beach','beach':'places/beach',
    '🏔️':'places/mountains','mountains':'places/mountains',
    '🌊':'places/river','river':'places/river',

    // Approved new-designed artwork from the final FunWorld art sheet.
    '🐱':'animals/cat','cat':'animals/cat',
    '🐶':'animals/dog','dog':'animals/dog',
    'bear':'animals/bear','🐻':'animals/bear',
    'robot':'characters/robot','🤖':'characters/robot',
    'moon':'characters/moon','🌙':'characters/moon',
    'sun':'characters/sun','☀️':'characters/sun',
    'drum':'music/drum','🥁':'music/drum',
    'guitar':'music/guitar','🎸':'music/guitar',
    'trumpet':'music/trumpet','🎺':'music/trumpet',
    'piano':'music/piano','🎹':'music/piano',
    'circle':'shapes/circle','🔵':'shapes/circle',
    'square':'shapes/square','🟦':'shapes/square',
    'triangle':'shapes/triangle','🔺':'shapes/triangle',
    'star':'shapes/star','⭐':'shapes/star',
    'ruler':'tools/ruler','📏':'tools/ruler',
    'compass':'tools/compass','🧭':'tools/compass',
    'flower':'plants/flower','🌸':'plants/flower','🌹':'plants/flower','🌷':'plants/flower','🌻':'plants/flower',
        // non-raster tokens use the deterministic SVG fallback below
    '🦊':'fallback:fox','fox':'fallback:fox','🐻':'animals/bear','bear':'animals/bear',
    '🐶':'animals/dog','dog':'animals/dog','🐱':'animals/cat','cat':'animals/cat',
    '🐧':'fallback:penguin','penguin':'fallback:penguin','🐋':'fallback:whale','whale':'fallback:whale',
    '🐸':'fallback:frog','frog':'fallback:frog','🐭':'fallback:mouse','mouse':'fallback:mouse',
    '🐯':'fallback:tiger','tiger':'fallback:tiger','🐵':'fallback:monkey','monkey':'fallback:monkey',
    '🐨':'fallback:koala','koala':'fallback:koala','🐼':'fallback:panda','panda':'fallback:panda',
    '🦄':'fallback:unicorn','unicorn':'fallback:unicorn','🦉':'fallback:owl','owl':'fallback:owl',
    '🐟':'fallback:fish','fish':'fallback:fish','🐬':'fallback:fish','🦭':'fallback:fish',
    '🌙':'characters/moon','moon':'characters/moon','☀️':'characters/sun','sun':'characters/sun',
    '⭐':'shapes/star','star':'shapes/star','☁️':'fallback:cloud','cloud':'fallback:cloud',
    '🌧️':'fallback:rain','rain':'fallback:rain','🌸':'plants/flower','flower':'plants/flower',
    '🌹':'fallback:rose','rose':'fallback:rose','🌷':'fallback:tulip','tulip':'fallback:tulip',
    '🌻':'fallback:sunflower','sunflower':'fallback:sunflower','🌿':'fallback:leaf','leaf':'fallback:leaf',
    '🌱':'fallback:grass','grass':'fallback:grass','🌾':'fallback:wheat','wheat':'fallback:wheat',
    '🌽':'fallback:corn','corn':'fallback:corn','🍕':'fallback:pizza','pizza':'fallback:pizza',
    '🍐':'fallback:pear','pear':'fallback:pear','🍒':'fallback:cherry','cherry':'fallback:cherry',
    '🍓':'fallback:strawberry','strawberry':'fallback:strawberry','🍉':'fallback:watermelon','watermelon':'fallback:watermelon',
    '🥕':'fallback:carrot','carrot':'fallback:carrot','🥖':'fallback:bread','bread':'fallback:bread',
    '🥝':'fallback:kiwi','kiwi':'fallback:kiwi','🚀':'fallback:rocket','rocket':'fallback:rocket',
    '🚌':'fallback:bus','bus':'fallback:bus',
    '🧪':'fallback:flask','flask':'fallback:flask','🎨':'fallback:palette','palette':'fallback:palette',
    '🧑':'fallback:person','person':'fallback:person','🦗':'fallback:cricket','cricket':'fallback:cricket','🐺':'fallback:wolf','wolf':'fallback:wolf',
    '🛒':'fallback:cart','cart':'fallback:cart','📏':'tools/ruler','ruler':'tools/ruler','🧭':'tools/compass','compass':'tools/compass',
    '🥁':'music/drum','drum':'music/drum','🎺':'music/trumpet','trumpet':'music/trumpet','🎸':'music/guitar','guitar':'music/guitar',
    '🎻':'fallback:violin','violin':'fallback:violin','🎹':'music/piano','piano':'music/piano','❓':'fallback:question','question':'fallback:question',
    '🔺':'shapes/triangle','triangle':'shapes/triangle','🔵':'fallback:blue_circle','circle':'shapes/circle',
    '🔴':'fallback:red_circle','🟡':'fallback:yellow_circle','🟢':'fallback:green_circle','green_circle':'fallback:green_circle',
    '🟣':'fallback:purple_circle','🟠':'fallback:orange_circle','⭐':'fallback:star','star':'fallback:star',
    '❤️':'fallback:heart',
    '🏠':'objects/house','house':'objects/house','🤖':'characters/robot','robot':'characters/robot','✈️':'fallback:plane','plane':'fallback:plane',
    '🐳':'fallback:whale','whale':'fallback:whale','🌵':'fallback:cactus','cactus':'fallback:cactus','📘':'fallback:book_blue','book_blue':'fallback:book_blue','📕':'fallback:book_red','book_red':'fallback:book_red'
  };

  const missingRasterPaths = new Set([
    'animals/cat','animals/dog','animals/bear','characters/robot','characters/moon','characters/sun',
    'music/drum','music/guitar','music/trumpet','music/piano','shapes/circle','shapes/square',
    'shapes/triangle','shapes/star','tools/ruler','tools/compass','plants/flower'
  ]);

  const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const colors={fox:'#E97832',bear:'#8A5A3B',dog:'#B98B5A',cat:'#8D8D8D',penguin:'#33415C',
    fish:'#45A9C7',whale:'#4B7DBA',frog:'#62B85A',mouse:'#9B8E9A',tiger:'#E6A43A',
    monkey:'#9A6848',koala:'#9BA6A6',panda:'#FFFFFF',unicorn:'#D8B4FE',eagle:'#6D5845',
    owl:'#8A6A4A',seagull:'#F5F5F5',sun:'#FFD34D',moon:'#A99BFF',star:'#FFD34D',
    cloud:'#FFFFFF',rain:'#58C9E8',flower:'#FF8FB1',rose:'#E8483F',tulip:'#FF8FB1',
    sunflower:'#FFD34D',grass:'#7ED957',leaf:'#63B35A',wheat:'#E5B94C',corn:'#F2C94C',
    apple:'#E8483F',grapes:'#7B4BB7',banana:'#FFD34D',orange:'#FF9F43',pear:'#A9C66B',cherry:'#E8483F',strawberry:'#E8483F',watermelon:'#7ED957',
    carrot:'#F28C28',pizza:'#FF9F43',bread:'#D7A66A',kiwi:'#7AAE3B',ball:'#45C4B0',
    rocket:'#9B7BFF',bus:'#FFD34D',flask:'#58C9E8',palette:'#FF8FB1',person:'#D7A66A',cricket:'#7ED957',wolf:'#777777',cart:'#9B7BFF',ruler:'#58C9E8',compass:'#45C4B0',drum:'#D7A66A',trumpet:'#FFD34D',guitar:'#D7A66A',violin:'#8A5A3B',piano:'#33305A',question:'#9B7BFF',triangle:'#E8483F',circle:'#58C9E8',green_circle:'#62B85A',red_circle:'#E8483F',yellow_circle:'#FFD34D',blue_circle:'#2E86D6',purple_circle:'#9B7BFF',orange_circle:'#FF9F43',heart:'#E8483F',robot:'#9B7BFF',plane:'#58C9E8',cactus:'#62B85A',book_blue:'#58C9E8',book_red:'#E8483F',train:'#E8483F',ambulance:'#FFFFFF',taxi:'#FFD34D',
    ship:'#58C9E8',traffic:'#E8483F',cart:'#9B7BFF',compass:'#45C4B0',ruler:'#58C9E8',
    microscope:'#9B7BFF',magnifier:'#33305A',book2:'#58C9E8',computer:'#58C9E8',
    hospital:'#FFFFFF',school:'#FFD34D',castle:'#9B7BFF',factory:'#9B7BFF'};

  function fallback(id,label){
    const k=String(id).toLowerCase();
    const c=colors[k]||'#58C9E8';
    const animal=['cow','rabbit','duck','fox','bear','dog','cat','penguin','fish','whale','frog','mouse','tiger','monkey','koala','panda','unicorn','eagle','owl','lion','bird','giraffe','horse','sheep','camel','elephant'].includes(k);
    let body='';
    if(animal){
      const dark=k==='penguin'||k==='panda'?'#33305A':'#5B4636';
      body='<ellipse cx="50" cy="58" rx="28" ry="25" fill="'+c+'" stroke="#33305A" stroke-width="4"/>'+
        '<circle cx="38" cy="45" r="5" fill="'+dark+'"/><circle cx="62" cy="45" r="5" fill="'+dark+'"/>'+
        '<path d="M43 60 Q50 67 57 60" fill="none" stroke="#33305A" stroke-width="3" stroke-linecap="round"/>'+
        '<path d="M24 39 Q17 27 28 24" fill="'+c+'" stroke="#33305A" stroke-width="4"/>'+
        '<path d="M76 39 Q83 27 72 24" fill="'+c+'" stroke="#33305A" stroke-width="4"/>';
      if(k==='cow') body='<ellipse cx="50" cy="58" rx="30" ry="25" fill="#FFF" stroke="#33305A" stroke-width="4"/><circle cx="37" cy="48" r="8" fill="#5B4636"/><circle cx="64" cy="60" r="7" fill="#5B4636"/><circle cx="40" cy="43" r="4" fill="#33305A"/><circle cx="60" cy="43" r="4" fill="#33305A"/><ellipse cx="50" cy="67" rx="13" ry="8" fill="#F2B5B5" stroke="#33305A" stroke-width="3"/><circle cx="45" cy="67" r="2" fill="#33305A"/><circle cx="55" cy="67" r="2" fill="#33305A"/><path d="M23 40l-10-8M77 40l10-8" stroke="#33305A" stroke-width="4" stroke-linecap="round"/>';
      if(k==='rabbit') body='<ellipse cx="50" cy="62" rx="25" ry="25" fill="#F4F4F4" stroke="#33305A" stroke-width="4"/><ellipse cx="39" cy="25" rx="8" ry="20" fill="#F4F4F4" stroke="#33305A" stroke-width="4"/><ellipse cx="61" cy="25" rx="8" ry="20" fill="#F4F4F4" stroke="#33305A" stroke-width="4"/><circle cx="41" cy="57" r="4" fill="#33305A"/><circle cx="59" cy="57" r="4" fill="#33305A"/><circle cx="50" cy="64" r="4" fill="#FF8FB1"/>';
      if(k==='duck') body='<ellipse cx="50" cy="60" rx="28" ry="22" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="38" r="18" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><path d="M65 40l18 7-18 7z" fill="#FF9F43" stroke="#33305A" stroke-width="3"/><circle cx="55" cy="34" r="4" fill="#33305A"/><path d="M26 67q-12 8-18 1" fill="none" stroke="#33305A" stroke-width="4"/>';
      if(k==='grapes') body='<circle cx="43" cy="35" r="9" fill="#7B4BB7"/><circle cx="57" cy="35" r="9" fill="#7B4BB7"/><circle cx="36" cy="49" r="9" fill="#7B4BB7"/><circle cx="50" cy="49" r="9" fill="#7B4BB7"/><circle cx="64" cy="49" r="9" fill="#7B4BB7"/><circle cx="43" cy="63" r="9" fill="#7B4BB7"/><circle cx="57" cy="63" r="9" fill="#7B4BB7"/><circle cx="50" cy="77" r="9" fill="#7B4BB7"/><path d="M50 27q3-12 12-16M50 24q-12-7-20 1 11 5 20-1z" fill="none" stroke="#3E7D38" stroke-width="5" stroke-linecap="round"/>'
      if(k==='lion') body='<circle cx="50" cy="52" r="30" fill="#D99A45" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="29" r="25" fill="#C47A32" stroke="#33305A" stroke-width="4"/><circle cx="41" cy="45" r="4" fill="#33305A"/><circle cx="59" cy="45" r="4" fill="#33305A"/><path d="M42 57Q50 65 58 57" fill="none" stroke="#33305A" stroke-width="3" stroke-linecap="round"/>';
      if(k==='bird') body='<ellipse cx="48" cy="56" rx="28" ry="22" fill="#58AEE8" stroke="#33305A" stroke-width="4"/><circle cx="57" cy="45" r="17" fill="#58AEE8" stroke="#33305A" stroke-width="4"/><path d="M72 46l18 7-18 7z" fill="#FF9F43" stroke="#33305A" stroke-width="3"/><circle cx="61" cy="42" r="4" fill="#33305A"/><path d="M27 55L8 43v25z" fill="#45C4B0" stroke="#33305A" stroke-width="3"/>';
      if(k==='fox') body='<path d="M25 42L22 17 40 28Q50 22 60 28L78 17 75 42Q79 68 50 78Q21 68 25 42Z" fill="#E97832" stroke="#33305A" stroke-width="4"/><path d="M31 57Q50 72 69 57" fill="#FFF2DD" stroke="#33305A" stroke-width="3"/><circle cx="40" cy="44" r="4" fill="#33305A"/><circle cx="60" cy="44" r="4" fill="#33305A"/><path d="M47 53l3 3 3-3" fill="#33305A"/>';
      if(k==='bear') body='<circle cx="31" cy="29" r="13" fill="#8A5A3B" stroke="#33305A" stroke-width="4"/><circle cx="69" cy="29" r="13" fill="#8A5A3B" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="54" r="29" fill="#8A5A3B" stroke="#33305A" stroke-width="4"/><ellipse cx="50" cy="62" rx="14" ry="10" fill="#D9B08C"/><circle cx="40" cy="49" r="4" fill="#33305A"/><circle cx="60" cy="49" r="4" fill="#33305A"/><circle cx="50" cy="61" r="4" fill="#33305A"/>';
      if(k==='frog') body='<ellipse cx="50" cy="60" rx="30" ry="23" fill="#62B85A" stroke="#33305A" stroke-width="4"/><circle cx="36" cy="38" r="12" fill="#62B85A" stroke="#33305A" stroke-width="4"/><circle cx="64" cy="38" r="12" fill="#62B85A" stroke="#33305A" stroke-width="4"/><circle cx="36" cy="38" r="4" fill="#33305A"/><circle cx="64" cy="38" r="4" fill="#33305A"/><path d="M35 62Q50 74 65 62" fill="none" stroke="#33305A" stroke-width="4"/>';
      if(k==='sheep') body='<ellipse cx="50" cy="58" rx="31" ry="23" fill="#FFF" stroke="#33305A" stroke-width="4"/><circle cx="32" cy="48" r="12" fill="#FFF" stroke="#33305A" stroke-width="4"/><circle cx="68" cy="48" r="12" fill="#FFF" stroke="#33305A" stroke-width="4"/><ellipse cx="50" cy="63" rx="14" ry="10" fill="#777" stroke="#33305A" stroke-width="3"/><circle cx="44" cy="48" r="4" fill="#33305A"/><circle cx="56" cy="48" r="4" fill="#33305A"/>';
      if(k==='horse') body='<ellipse cx="47" cy="63" rx="28" ry="19" fill="#A86F43" stroke="#33305A" stroke-width="4"/><path d="M65 53Q70 28 57 22Q48 18 42 27L38 48" fill="#A86F43" stroke="#33305A" stroke-width="4"/><path d="M58 24L72 16M62 27L78 23" stroke="#33305A" stroke-width="4" stroke-linecap="round"/><circle cx="57" cy="31" r="3" fill="#33305A"/><path d="M27 75v10M52 78v8" stroke="#33305A" stroke-width="5" stroke-linecap="round"/>';
      if(k==='camel') body='<ellipse cx="49" cy="63" rx="31" ry="18" fill="#C98A4B" stroke="#33305A" stroke-width="4"/><path d="M25 56Q25 32 38 31Q45 30 48 42L56 30Q66 21 72 30L67 55" fill="#C98A4B" stroke="#33305A" stroke-width="4"/><circle cx="64" cy="29" r="3" fill="#33305A"/><path d="M30 77v9M55 78v8" stroke="#33305A" stroke-width="5" stroke-linecap="round"/>';
      if(k==='giraffe') body='<ellipse cx="48" cy="67" rx="27" ry="17" fill="#F2C45C" stroke="#33305A" stroke-width="4"/><path d="M58 60L61 28Q63 16 75 16L82 24 73 34 72 60" fill="#F2C45C" stroke="#33305A" stroke-width="4"/><circle cx="73" cy="24" r="3" fill="#33305A"/><circle cx="55" cy="58" r="5" fill="#A86F43"/><circle cx="40" cy="68" r="5" fill="#A86F43"/><circle cx="58" cy="75" r="4" fill="#A86F43"/><path d="M32 78v8M56 79v7" stroke="#33305A" stroke-width="5" stroke-linecap="round"/>';
      if(k==='elephant') body='<ellipse cx="48" cy="62" rx="30" ry="23" fill="#9FA8B0" stroke="#33305A" stroke-width="4"/><circle cx="69" cy="45" r="18" fill="#9FA8B0" stroke="#33305A" stroke-width="4"/><path d="M79 52Q93 58 84 75Q79 84 73 76" fill="#9FA8B0" stroke="#33305A" stroke-width="4"/><path d="M30 43Q19 36 24 53" fill="#9FA8B0" stroke="#33305A" stroke-width="4"/><circle cx="73" cy="42" r="3" fill="#33305A"/><path d="M35 79v8M57 80v7" stroke="#33305A" stroke-width="5" stroke-linecap="round"/>';
      if(k==='penguin') body='<ellipse cx="50" cy="58" rx="29" ry="34" fill="#33305A" stroke="#33305A" stroke-width="4"/><ellipse cx="50" cy="64" rx="20" ry="25" fill="#FFF"/><circle cx="41" cy="43" r="4" fill="#FFF"/><circle cx="59" cy="43" r="4" fill="#FFF"/><path d="M45 51 L55 51 L50 57Z" fill="#FF9F43"/>';
      if(k==='fish'||k==='whale') body='<ellipse cx="48" cy="52" rx="30" ry="20" fill="'+c+'" stroke="#33305A" stroke-width="4"/><path d="M75 52 L94 38 L94 66Z" fill="'+c+'" stroke="#33305A" stroke-width="4"/><circle cx="37" cy="47" r="4" fill="#33305A"/>';
    }
    if(k==='apple') body='<path d="M50 31Q38 18 25 29 10 43 23 68 34 89 50 74 66 89 77 68 90 43 75 29 62 18 50 31Z" fill="#E8483F" stroke="#33305A" stroke-width="4"/><path d="M50 29Q48 16 58 10" fill="none" stroke="#33305A" stroke-width="4" stroke-linecap="round"/><path d="M55 16Q67 10 73 17 62 22 55 16Z" fill="#62B85A" stroke="#33305A" stroke-width="3"/>';
    if(k==='book') body='<path d="M14 24Q31 17 50 28V78Q31 67 14 74Z" fill="#58C9E8" stroke="#33305A" stroke-width="4"/><path d="M86 24Q69 17 50 28V78Q69 67 86 74Z" fill="#58C9E8" stroke="#33305A" stroke-width="4"/><path d="M50 28V78" stroke="#33305A" stroke-width="4"/>';
    if(k==='banana') body='<path d="M20 27Q43 78 79 67 57 91 31 65 18 51 20 27Z" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><path d="M20 27l-4-7M79 67l7 1" stroke="#33305A" stroke-width="5" stroke-linecap="round"/>';
    if(k==='grapes') body='<circle cx="43" cy="35" r="9" fill="#7B4BB7"/><circle cx="57" cy="35" r="9" fill="#7B4BB7"/><circle cx="36" cy="49" r="9" fill="#7B4BB7"/><circle cx="50" cy="49" r="9" fill="#7B4BB7"/><circle cx="64" cy="49" r="9" fill="#7B4BB7"/><circle cx="43" cy="63" r="9" fill="#7B4BB7"/><circle cx="57" cy="63" r="9" fill="#7B4BB7"/><circle cx="50" cy="77" r="9" fill="#7B4BB7"/><path d="M50 27q3-12 12-16M50 24q-12-7-20 1 11 5 20-1z" fill="none" stroke="#3E7D38" stroke-width="5" stroke-linecap="round"/>';
    if(k==='sun') body='<circle cx="50" cy="50" r="22" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><path d="M50 8v15M50 77v15M8 50h15M77 50h15M20 20l11 11M69 69l11 11M80 20L69 31M31 69L20 80" stroke="#FFD34D" stroke-width="7" stroke-linecap="round"/>';
    if(k==='moon') body='<path d="M69 18Q42 25 42 51 42 73 67 79 47 91 28 75 11 60 20 38 28 19 50 13 61 10 69 18Z" fill="#A99BFF" stroke="#33305A" stroke-width="4"/>';
    if(k==='rocket') body='<path d="M50 10Q72 25 65 64L50 83 35 64Q28 25 50 10Z" fill="#9B7BFF" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="38" r="9" fill="#FFF" stroke="#33305A" stroke-width="3"/><path d="M40 66L28 78M60 66l12 12M43 72l7 20 7-20" fill="#FF9F43" stroke="#33305A" stroke-width="3"/>';
    if(k==='plane') body='<path d="M10 49h31L51 17h10L58 49h28l5 7-31 5v19H50V61L18 56z" fill="#58C9E8" stroke="#33305A" stroke-width="4" stroke-linejoin="round"/>';
    if(k==='robot') body='<rect x="24" y="30" width="52" height="42" rx="10" fill="#9B7BFF" stroke="#33305A" stroke-width="4"/><rect x="32" y="39" width="36" height="22" rx="5" fill="#FFF"/><circle cx="42" cy="50" r="4" fill="#33305A"/><circle cx="58" cy="50" r="4" fill="#33305A"/><path d="M42 57h16M50 30V20M46 20h8" stroke="#33305A" stroke-width="4" stroke-linecap="round"/>';
    if(k==='fish') body='<ellipse cx="48" cy="53" rx="30" ry="20" fill="#45A9C7" stroke="#33305A" stroke-width="4"/><path d="M76 53L95 38V68Z" fill="#45A9C7" stroke="#33305A" stroke-width="4"/><path d="M48 34L58 20 65 38" fill="#58C9E8" stroke="#33305A" stroke-width="3"/><circle cx="38" cy="48" r="4" fill="#33305A"/>';
    if(k==='star') body='<path d="M50 10L61 38 91 40 68 58 75 88 50 72 25 88 32 58 9 40 39 38Z" fill="#FFD34D" stroke="#33305A" stroke-width="4"/>';
    if(k==='book_blue') body='<path d="M14 24Q31 17 50 28V78Q31 67 14 74Z" fill="#58C9E8" stroke="#33305A" stroke-width="4"/><path d="M86 24Q69 17 50 28V78Q69 67 86 74Z" fill="#58C9E8" stroke="#33305A" stroke-width="4"/>';
    if(k==='flask') body='<path d="M42 15h16v25l18 31q3 7-6 7H30q-9 0-6-7l18-31z" fill="#FFF" stroke="#33305A" stroke-width="4"/><path d="M35 58h30l7 13q2 4-4 4H32q-6 0-4-4z" fill="#58C9E8"/><path d="M42 15h16" stroke="#33305A" stroke-width="6" stroke-linecap="round"/>';
    if(k==='palette') body='<path d="M50 18C30 18 18 31 18 48c0 17 12 30 29 30h9c5 0 8-3 8-7 0-4-3-7-7-7h-3c-7 0-10-4-10-9 0-7 8-8 14-8 11 0 16-6 16-13 0-10-11-16-24-16z" fill="#FF8FB1" stroke="#33305A" stroke-width="4"/><circle cx="36" cy="42" r="4" fill="#E8483F"/><circle cx="47" cy="32" r="4" fill="#FFD34D"/><circle cx="60" cy="34" r="4" fill="#58C9E8"/>';
    if(k==='person') body='<circle cx="50" cy="28" r="13" fill="#D7A66A" stroke="#33305A" stroke-width="4"/><path d="M30 82Q31 52 50 52t20 30" fill="#58C9E8" stroke="#33305A" stroke-width="4"/><path d="M38 58L24 72M62 58l14 14" stroke="#33305A" stroke-width="5" stroke-linecap="round"/>';
    if(k==='cricket') body='<ellipse cx="52" cy="58" rx="16" ry="28" fill="#7ED957" stroke="#33305A" stroke-width="4"/><circle cx="52" cy="30" r="10" fill="#7ED957" stroke="#33305A" stroke-width="4"/><path d="M40 45L20 32M40 56L16 50M40 67L18 76M64 45l20-13M64 56l24-6M64 67l22 9" stroke="#33305A" stroke-width="3" stroke-linecap="round"/>';
    if(k==='wolf') body='<path d="M25 42L22 17 40 29Q50 23 60 29L78 17 75 42Q79 69 50 78Q21 69 25 42Z" fill="#777" stroke="#33305A" stroke-width="4"/><path d="M31 57Q50 72 69 57" fill="#EEE" stroke="#33305A" stroke-width="3"/><circle cx="40" cy="44" r="4" fill="#33305A"/><circle cx="60" cy="44" r="4" fill="#33305A"/><path d="M47 53l3 3 3-3" fill="#33305A"/>';
    if(k==='cart') body='<path d="M18 22h12l7 36h39l8-25H32" fill="none" stroke="#33305A" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/><path d="M39 58h39" stroke="#9B7BFF" stroke-width="10"/><circle cx="43" cy="76" r="6" fill="#33305A"/><circle cx="72" cy="76" r="6" fill="#33305A"/>';
    if(k==='ruler') body='<rect x="20" y="30" width="60" height="40" rx="5" fill="#58C9E8" stroke="#33305A" stroke-width="4"/>'+Array.from({length:6},(_,i)=>'<path d="M'+(29+i*9)+' 30v'+(i%2?12:18)+'" stroke="#33305A" stroke-width="3"/>').join('');
    if(k==='compass') body='<circle cx="50" cy="50" r="32" fill="#FFF" stroke="#33305A" stroke-width="5"/><path d="M50 24l8 26-8 26-8-26z" fill="#E8483F" stroke="#33305A" stroke-width="3"/><path d="M24 50h52M50 24v52" stroke="#33305A" stroke-width="2"/><circle cx="50" cy="50" r="5" fill="#FFD34D" stroke="#33305A" stroke-width="2"/>';
    if(k==='drum') body='<ellipse cx="50" cy="45" rx="30" ry="12" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><path d="M20 45v25q30 18 60 0V45" fill="#D7A66A" stroke="#33305A" stroke-width="4"/><path d="M25 18l15 18M75 18L60 36" stroke="#33305A" stroke-width="4" stroke-linecap="round"/>';
    if(k==='trumpet') body='<path d="M18 48h42l18-12v28L60 52H18z" fill="#FFD34D" stroke="#33305A" stroke-width="4"/><circle cx="24" cy="48" r="8" fill="#FFF" stroke="#33305A" stroke-width="4"/>';
    if(k==='guitar') body='<path d="M42 24h16v28c13 2 17 15 8 23-9 8-20 1-16-9-4 10-17 12-23 4-6-8 1-18 11-18V24z" fill="#D7A66A" stroke="#33305A" stroke-width="4"/><path d="M50 25v39" stroke="#33305A" stroke-width="2"/>';
    if(k==='violin') body='<path d="M45 15h10v22q12 8 0 16v22H45V53q-12-8 0-16z" fill="#8A5A3B" stroke="#33305A" stroke-width="4"/><path d="M50 15V8" stroke="#33305A" stroke-width="4"/>';
    if(k==='piano') body='<rect x="18" y="28" width="64" height="44" rx="5" fill="#33305A" stroke="#33305A" stroke-width="4"/><path d="M25 36h50v28H25z" fill="#FFF"/>'+Array.from({length:6},(_,i)=>'<path d="M'+(32+i*7)+' 36v28" stroke="#33305A" stroke-width="2"/>').join('');
    if(k==='question') body='<circle cx="50" cy="50" r="32" fill="#9B7BFF" stroke="#33305A" stroke-width="4"/><text x="50" y="67" text-anchor="middle" font-size="48" font-weight="900" fill="#FFF">?</text>';
    if(k==='triangle') body='<path d="M50 15L84 78H16Z" fill="#E8483F" stroke="#33305A" stroke-width="4"/>';
    if(k==='circle') body='<circle cx="50" cy="50" r="30" fill="#58C9E8" stroke="#33305A" stroke-width="4"/>';
    if(['red_circle','yellow_circle','blue_circle','green_circle','purple_circle','orange_circle'].includes(k)) body='<circle cx="50" cy="50" r="30" fill="'+c+'" stroke="#33305A" stroke-width="4"/>';
    if(k==='heart') body='<path d="M50 84 17 52Q7 39 18 27 31 14 50 34 69 14 82 27 93 39 83 52Z" fill="'+c+'" stroke="#33305A" stroke-width="4" stroke-linejoin="round"/>';
    if(k==='robot') body='<rect x="25" y="30" width="50" height="42" rx="10" fill="#9B7BFF" stroke="#33305A" stroke-width="4"/><circle cx="40" cy="50" r="5" fill="#FFF"/><circle cx="60" cy="50" r="5" fill="#FFF"/><path d="M42 61h16M50 30V20" stroke="#33305A" stroke-width="4" stroke-linecap="round"/>';
    if(k==='plane') body='<path d="M15 48h28L52 18h10L58 48h25l4 6-29 4v20H50V59l-31-5z" fill="#58C9E8" stroke="#33305A" stroke-width="4" stroke-linejoin="round"/>';
    if(k==='cactus') body='<path d="M43 78V35q0-12 9-12t9 12v10h8v-8q0-7 7-7t7 7v17q0 9-9 9H61v15zM43 51H31v-8q0-7-7-7t-7 7v15q0 9 9 9h17z" fill="#62B85A" stroke="#33305A" stroke-width="4"/>';
    if(k==='book_blue') body='<path d="M18 24q16-6 32 4v48q-16-10-32-4zM82 24q-16-6-32 4v48q16-10 32-4z" fill="#58C9E8" stroke="#33305A" stroke-width="4"/>';
    if(k==='book_red') body='<path d="M18 24q16-6 32 4v48q-16-10-32-4zM82 24q-16-6-32 4v48q16-10 32-4z" fill="#E8483F" stroke="#33305A" stroke-width="4"/>';
    if(!body) body='<circle cx="50" cy="50" r="32" fill="'+c+'" stroke="#33305A" stroke-width="4"/><path d="M30 55 Q50 72 70 55" fill="none" stroke="#33305A" stroke-width="4" stroke-linecap="round"/><circle cx="39" cy="44" r="4" fill="#33305A"/><circle cx="61" cy="44" r="4" fill="#33305A"/>';
    if(k==='rocket') body='<path d="M50 12 Q72 28 65 65 L50 82 35 65 Q28 28 50 12Z" fill="'+c+'" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="38" r="8" fill="#FFF"/><path d="M43 72 L50 92 57 72" fill="#FF9F43" stroke="#33305A" stroke-width="3"/>';
      if(k==='bus') body='<rect x="17" y="28" width="66" height="42" rx="8" fill="'+c+'" stroke="#33305A" stroke-width="4"/><rect x="25" y="36" width="18" height="13" fill="#FFF"/><rect x="47" y="36" width="28" height="13" fill="#FFF"/><circle cx="32" cy="73" r="7" fill="#33305A"/><circle cx="68" cy="73" r="7" fill="#33305A"/>';
    return '<svg class="fw-picture-svg fw-picture-fallback" viewBox="0 0 100 100" role="img" aria-label="'+esc(label||id)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  }

  function picture(id,label,options){
    const token=String(id??'');
    const path=map[token]||map[token.trim()];
    const cls='fw-picture';
    if(path && !path.startsWith('fallback:') && !missingRasterPaths.has(path)){
      const alt=esc(label||token);
      return '<img class="'+cls+'" loading="lazy" decoding="async" alt="'+alt+'" src="'+ROOT+path+'.webp" onerror="this.outerHTML=FunWorld.art.fallback('+esc(JSON.stringify(token))+','+esc(JSON.stringify(label||token))+')">';
    }
    const fallbackId=path&&path.startsWith('fallback:')?path.slice(9):missingRasterPaths.has(path)?token:path||token;
    return fallback(fallbackId,label);
  }

  function isIllustrationToken(token){
    return !!map[token]||/[\u{1F000}-\u{1FAFF}\u{2600}-\u{27BF}\u{2B00}-\u{2BFF}]/u.test(token);
  }

  function renderChoice(value,translate){
    const token=String(value??'');
    return isIllustrationToken(token)?picture(token,token):
      (typeof translate==='function'?translate(token):token);
  }

  function renderTextSequence(value){
    return String(value??'').replace(/\S+/gu,token=>
      isIllustrationToken(token)?picture(token,token):token);
  }

  const api={picture,fallback,renderChoice,renderTextSequence,resolve:(id)=>map[String(id??'')]||null,catalog:Object.values(map)};
  FunWorld.art=api;
  document.documentElement.classList.add('funworld-art-ready');
})();
