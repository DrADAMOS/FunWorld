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
    '🚪':'objects/door','door':'objects/door',
    '🚗':'vehicles/car','car':'vehicles/car',
    '🚲':'vehicles/bicycle','bicycle':'vehicles/bicycle',
    '🏖️':'places/beach','beach':'places/beach',
    '🏔️':'places/mountains','mountains':'places/mountains',
    '🌊':'places/river','river':'places/river',
    // non-raster tokens use the deterministic SVG fallback below
    '🦊':'fallback:fox','fox':'fallback:fox','🐻':'fallback:bear','bear':'fallback:bear',
    '🐶':'fallback:dog','dog':'fallback:dog','🐱':'fallback:cat','cat':'fallback:cat',
    '🐧':'fallback:penguin','penguin':'fallback:penguin','🐋':'fallback:whale','whale':'fallback:whale',
    '🐸':'fallback:frog','frog':'fallback:frog','🐭':'fallback:mouse','mouse':'fallback:mouse',
    '🐯':'fallback:tiger','tiger':'fallback:tiger','🐵':'fallback:monkey','monkey':'fallback:monkey',
    '🐨':'fallback:koala','koala':'fallback:koala','🐼':'fallback:panda','panda':'fallback:panda',
    '🦄':'fallback:unicorn','unicorn':'fallback:unicorn','🦉':'fallback:owl','owl':'fallback:owl',
    '🐟':'fallback:fish','fish':'fallback:fish','🐬':'fallback:fish','🦭':'fallback:fish',
    '🌙':'fallback:moon','moon':'fallback:moon','☀️':'fallback:sun','sun':'fallback:sun',
    '⭐':'fallback:star','star':'fallback:star','☁️':'fallback:cloud','cloud':'fallback:cloud',
    '🌧️':'fallback:rain','rain':'fallback:rain','🌸':'fallback:flower','flower':'fallback:flower',
    '🌹':'fallback:rose','rose':'fallback:rose','🌷':'fallback:tulip','tulip':'fallback:tulip',
    '🌻':'fallback:sunflower','sunflower':'fallback:sunflower','🌿':'fallback:leaf','leaf':'fallback:leaf',
    '🌱':'fallback:grass','grass':'fallback:grass','🌾':'fallback:wheat','wheat':'fallback:wheat',
    '🌽':'fallback:corn','corn':'fallback:corn','🍕':'fallback:pizza','pizza':'fallback:pizza',
    '🍐':'fallback:pear','pear':'fallback:pear','🍒':'fallback:cherry','cherry':'fallback:cherry',
    '🍓':'fallback:strawberry','strawberry':'fallback:strawberry','🍉':'fallback:watermelon','watermelon':'fallback:watermelon',
    '🥕':'fallback:carrot','carrot':'fallback:carrot','🥖':'fallback:bread','bread':'fallback:bread',
    '🥝':'fallback:kiwi','kiwi':'fallback:kiwi','🚀':'fallback:rocket','rocket':'fallback:rocket',
    '🚌':'fallback:bus','bus':'fallback:bus'
  };

  const esc=s=>String(s??'').replace(/[&<>"]/g,m=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[m]));
  const colors={fox:'#E97832',bear:'#8A5A3B',dog:'#B98B5A',cat:'#8D8D8D',penguin:'#33415C',
    fish:'#45A9C7',whale:'#4B7DBA',frog:'#62B85A',mouse:'#9B8E9A',tiger:'#E6A43A',
    monkey:'#9A6848',koala:'#9BA6A6',panda:'#FFFFFF',unicorn:'#D8B4FE',eagle:'#6D5845',
    owl:'#8A6A4A',seagull:'#F5F5F5',sun:'#FFD34D',moon:'#A99BFF',star:'#FFD34D',
    cloud:'#FFFFFF',rain:'#58C9E8',flower:'#FF8FB1',rose:'#E8483F',tulip:'#FF8FB1',
    sunflower:'#FFD34D',grass:'#7ED957',leaf:'#63B35A',wheat:'#E5B94C',corn:'#F2C94C',
    apple:'#E8483F',grapes:'#7B4BB7',banana:'#FFD34D',orange:'#FF9F43',pear:'#A9C66B',cherry:'#E8483F',strawberry:'#E8483F',watermelon:'#7ED957',
    carrot:'#F28C28',pizza:'#FF9F43',bread:'#D7A66A',kiwi:'#7AAE3B',ball:'#45C4B0',
    rocket:'#9B7BFF',bus:'#FFD34D',train:'#E8483F',ambulance:'#FFFFFF',taxi:'#FFD34D',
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
      if(k==='grapes') body='<circle cx="43" cy="35" r="9" fill="#7B4BB7"/><circle cx="57" cy="35" r="9" fill="#7B4BB7"/><circle cx="36" cy="49" r="9" fill="#7B4BB7"/><circle cx="50" cy="49" r="9" fill="#7B4BB7"/><circle cx="64" cy="49" r="9" fill="#7B4BB7"/><circle cx="43" cy="63" r="9" fill="#7B4BB7"/><circle cx="57" cy="63" r="9" fill="#7B4BB7"/><circle cx="50" cy="77" r="9" fill="#7B4BB7"/><path d="M50 27q3-12 12-16M50 24q-12-7-20 1 11 5 20-1z" fill="none" stroke="#3E7D38" stroke-width="5" stroke-linecap="round"/>
      if(k==='lion') body='<circle cx="50" cy="52" r="30" fill="#D99A45" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="29" r="25" fill="#C47A32" stroke="#33305A" stroke-width="4"/><circle cx="41" cy="45" r="4" fill="#33305A"/><circle cx="59" cy="45" r="4" fill="#33305A"/><path d="M42 57Q50 65 58 57" fill="none" stroke="#33305A" stroke-width="3" stroke-linecap="round"/>';
      if(k==='bird') body='<ellipse cx="48" cy="56" rx="28" ry="22" fill="#58AEE8" stroke="#33305A" stroke-width="4"/><circle cx="57" cy="45" r="17" fill="#58AEE8" stroke="#33305A" stroke-width="4"/><path d="M72 46l18 7-18 7z" fill="#FF9F43" stroke="#33305A" stroke-width="3"/><circle cx="61" cy="42" r="4" fill="#33305A"/><path d="M27 55L8 43v25z" fill="#45C4B0" stroke="#33305A" stroke-width="3"/>';
      if(k==='fox') body='<path d="M25 42L22 17 40 28Q50 22 60 28L78 17 75 42Q79 68 50 78Q21 68 25 42Z" fill="#E97832" stroke="#33305A" stroke-width="4"/><path d="M31 57Q50 72 69 57" fill="#FFF2DD" stroke="#33305A" stroke-width="3"/><circle cx="40" cy="44" r="4" fill="#33305A"/><circle cx="60" cy="44" r="4" fill="#33305A"/><path d="M47 53l3 3 3-3" fill="#33305A"/>';
      if(k==='bear') body='<circle cx="31" cy="29" r="13" fill="#8A5A3B" stroke="#33305A" stroke-width="4"/><circle cx="69" cy="29" r="13" fill="#8A5A3B" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="54" r="29" fill="#8A5A3B" stroke="#33305A" stroke-width="4"/><ellipse cx="50" cy="62" rx="14" ry="10" fill="#D9B08C"/><circle cx="40" cy="49" r="4" fill="#33305A"/><circle cx="60" cy="49" r="4" fill="#33305A"/><circle cx="50" cy="61" r="4" fill="#33305A"/>';
      if(k==='frog') body='<ellipse cx="50" cy="60" rx="30" ry="23" fill="#62B85A" stroke="#33305A" stroke-width="4"/><circle cx="36" cy="38" r="12" fill="#62B85A" stroke="#33305A" stroke-width="4"/><circle cx="64" cy="38" r="12" fill="#62B85A" stroke="#33305A" stroke-width="4"/><circle cx="36" cy="38" r="4" fill="#33305A"/><circle cx="64" cy="38" r="4" fill="#33305A"/><path d="M35 62Q50 74 65 62" fill="none" stroke="#33305A" stroke-width="4"/>';
      if(k==='sheep') body='<ellipse cx="50" cy="58" rx="31" ry="23" fill="#FFF" stroke="#33305A" stroke-width="4"/><circle cx="32" cy="48" r="12" fill="#FFF" stroke="#33305A" stroke-width="4"/><circle cx="68" cy="48" r="12" fill="#FFF" stroke="#33305A" stroke-width="4"/><ellipse cx="50" cy="63" rx="14" ry="10" fill="#777" stroke="#33305A" stroke-width="3"/><circle cx="44" cy="48" r="4" fill="#33305A"/><circle cx="56" cy="48" r="4" fill="#33305A"/>';
      if(k==='horse'||k==='camel'||k==='giraffe'||k==='elephant') body='<ellipse cx="50" cy="60" rx="29" ry="24" fill="'+c+'" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="39" r="19" fill="'+c+'" stroke="#33305A" stroke-width="4"/><circle cx="43" cy="36" r="4" fill="#33305A"/><circle cx="57" cy="36" r="4" fill="#33305A"/><path d="M42 48Q50 54 58 48" fill="none" stroke="#33305A" stroke-width="3"/>';
      if(k==='penguin') body='<ellipse cx="50" cy="58" rx="29" ry="34" fill="#33305A" stroke="#33305A" stroke-width="4"/><ellipse cx="50" cy="64" rx="20" ry="25" fill="#FFF"/><circle cx="41" cy="43" r="4" fill="#FFF"/><circle cx="59" cy="43" r="4" fill="#FFF"/><path d="M45 51 L55 51 L50 57Z" fill="#FF9F43"/>';
      if(k==='fish'||k==='whale') body='<ellipse cx="48" cy="52" rx="30" ry="20" fill="'+c+'" stroke="#33305A" stroke-width="4"/><path d="M75 52 L94 38 L94 66Z" fill="'+c+'" stroke="#33305A" stroke-width="4"/><circle cx="37" cy="47" r="4" fill="#33305A"/>';
    } else {
      body='<circle cx="50" cy="50" r="32" fill="'+c+'" stroke="#33305A" stroke-width="4"/><path d="M30 55 Q50 72 70 55" fill="none" stroke="#33305A" stroke-width="4" stroke-linecap="round"/><circle cx="39" cy="44" r="4" fill="#33305A"/><circle cx="61" cy="44" r="4" fill="#33305A"/>';
      if(k==='rocket') body='<path d="M50 12 Q72 28 65 65 L50 82 35 65 Q28 28 50 12Z" fill="'+c+'" stroke="#33305A" stroke-width="4"/><circle cx="50" cy="38" r="8" fill="#FFF"/><path d="M43 72 L50 92 57 72" fill="#FF9F43" stroke="#33305A" stroke-width="3"/>';
      if(k==='bus') body='<rect x="17" y="28" width="66" height="42" rx="8" fill="'+c+'" stroke="#33305A" stroke-width="4"/><rect x="25" y="36" width="18" height="13" fill="#FFF"/><rect x="47" y="36" width="28" height="13" fill="#FFF"/><circle cx="32" cy="73" r="7" fill="#33305A"/><circle cx="68" cy="73" r="7" fill="#33305A"/>';
    }
    return '<svg class="fw-picture-svg fw-picture-fallback" viewBox="0 0 100 100" role="img" aria-label="'+esc(label||id)+'" xmlns="http://www.w3.org/2000/svg">'+body+'</svg>';
  }

  function picture(id,label,options){
    const token=String(id??'');
    const path=map[token]||map[token.trim()];
    const cls='fw-picture';
    if(path && !path.startsWith('fallback:')){
      const alt=esc(label||token);
      return '<img class="'+cls+'" loading="lazy" decoding="async" alt="'+alt+'" src="'+ROOT+path+'.webp" onerror="this.replaceWith(FunWorld.art.fallback('+JSON.stringify(token)+','+JSON.stringify(label||token)+'))">';
    }
    const fallbackId=path&&path.startsWith('fallback:')?path.slice(9):token;
    return fallback(fallbackId,label);
  }

  const api={picture,fallback,resolve:(id)=>map[String(id??'')]||null,catalog:Object.values(map)};
  FunWorld.art=api;
  document.documentElement.classList.add('funworld-art-ready');
})();
