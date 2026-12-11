/*! 蛇蛇單字冒險 Snake Word Adventure
 *  © 2026 小魚爹學習樂園 All Rights Reserved.
 *  https://nickblog.space | nickpower0511@gmail.com
 *  未經授權禁止複製、修改或散佈。
 */
/* ════════════════════════════════════════════
   levels.js — 單字庫（從英文單字生存遊戲搬移）
   格式統一為 { word, translation, level }
   ════════════════════════════════════════════ */

const Levels = (() => {
  function mk(w, t) { return { word: w, translation: t }; }

  // ── 國小單字（150 題）──
  const elementary = [
    mk('teacher','老師'), mk('student','學生'), mk('doctor','醫生'),
    mk('nurse','護理師'), mk('driver','司機'), mk('farmer','農夫'), mk('cook','廚師'),
    mk('head','頭'), mk('hair','頭髮'), mk('eye','眼睛'), mk('nose','鼻子'),
    mk('mouth','嘴巴'), mk('ear','耳朵'), mk('hand','手'), mk('leg','腿'), mk('foot','腳'),
    mk('hat','帽子'), mk('glasses','眼鏡'), mk('shirt','襯衫'), mk('shorts','短褲'),
    mk('pants','長褲'), mk('skirt','裙子'), mk('dress','洋裝'),
    mk('socks','襪子'), mk('shoes','鞋子'), mk('boots','靴子'),
    mk('bear','熊'), mk('dog','狗'), mk('cat','貓'), mk('bird','鳥'),
    mk('rabbit','兔子'), mk('frog','青蛙'), mk('fish','魚'), mk('chicken','雞'),
    mk('turtle','烏龜'), mk('lion','獅子'), mk('tiger','老虎'), mk('monkey','猴子'),
    mk('giraffe','長頸鹿'), mk('fox','狐狸'), mk('zebra','斑馬'),
    mk('pig','豬'), mk('elephant','大象'),
    mk('pen','筆'), mk('pencil','鉛筆'), mk('eraser','橡皮擦'), mk('ruler','尺'),
    mk('book','書'), mk('bag','袋子'), mk('desk','桌子'), mk('chair','椅子'),
    mk('door','門'), mk('window','窗戶'), mk('sofa','沙發'), mk('bed','床'),
    mk('lamp','燈'), mk('clock','時鐘'), mk('cup','杯子'),
    mk('ball','球'), mk('kite','風箏'), mk('robot','機器人'), mk('map','地圖'), mk('box','箱子'),
    mk('sun','太陽'), mk('cloud','雲'), mk('wind','風'), mk('rain','雨'),
    mk('snow','雪'), mk('flower','花'), mk('tree','樹'), mk('grass','草'), mk('river','河'),
    mk('bike','腳踏車'), mk('car','汽車'), mk('bus','公車'),
    mk('train','火車'), mk('taxi','計程車'),
    mk('cookie','餅乾'), mk('candy','糖果'), mk('hamburger','漢堡'),
    mk('pizza','比薩'), mk('bread','麵包'), mk('cake','蛋糕'),
    mk('rice','飯'), mk('noodles','麵'), mk('egg','蛋'),
    mk('milk','牛奶'), mk('juice','果汁'), mk('water','水'), mk('tea','茶'),
    mk('apple','蘋果'), mk('banana','香蕉'), mk('grape','葡萄'), mk('peach','桃子'),
    mk('salad','沙拉'),
    mk('home','家'), mk('school','學校'), mk('park','公園'), mk('zoo','動物園'),
    mk('kitchen','廚房'), mk('bedroom','臥室'), mk('garden','花園'), mk('store','商店'),
    mk('black','黑色'), mk('white','白色'), mk('red','紅色'), mk('orange','橘色'),
    mk('yellow','黃色'), mk('green','綠色'), mk('blue','藍色'),
    mk('purple','紫色'), mk('pink','粉紅色'), mk('brown','咖啡色'), mk('gray','灰色'),
    mk('run','跑'), mk('walk','走路'), mk('swim','游泳'), mk('jump','跳'),
    mk('dance','跳舞'), mk('sing','唱歌'), mk('write','寫'), mk('read','閱讀'),
    mk('eat','吃'), mk('drink','喝'), mk('smile','微笑'), mk('cry','哭'),
    mk('draw','畫圖'), mk('look','看'), mk('listen','聽'),
    mk('hold','拿'), mk('put','放'), mk('sit','坐'), mk('stand','站'),
    mk('big','大的'), mk('small','小的'), mk('tall','高的'), mk('short','矮的'),
    mk('long','長的'), mk('fast','快的'), mk('slow','慢的'),
    mk('happy','開心的'), mk('sad','傷心的'), mk('angry','生氣的'),
    mk('hot','熱的'), mk('cold','冷的'), mk('clean','乾淨的'), mk('dirty','髒的'),
    mk('hungry','餓的'), mk('tired','累的'), mk('sick','生病的'),
  ].map(q => ({ ...q, level: 'elementary' }));

  // ── 國中單字（150 題）──
  const middle = [
    mk('shoulder','肩膀'), mk('finger','手指'), mk('tooth','牙齒'),
    mk('stomach','胃'), mk('neck','脖子'), mk('knee','膝蓋'), mk('arm','手臂'),
    mk('hear','聽見'), mk('smell','聞'), mk('touch','觸碰'),
    mk('think','思考'), mk('brush','刷'), mk('pick','挑選'), mk('point','指出'),
    mk('talk','談話'), mk('tell','告訴'), mk('share','分享'),
    mk('morning','早晨'), mk('afternoon','下午'), mk('evening','傍晚'),
    mk('yesterday','昨天'), mk('tomorrow','明天'), mk('tonight','今晚'),
    mk('birthday','生日'), mk('holiday','節日'), mk('weekend','週末'),
    mk('spring','春天'), mk('summer','夏天'), mk('autumn','秋天'), mk('winter','冬天'),
    mk('minute','分鐘'), mk('hour','小時'),
    mk('telephone','電話'), mk('fan','電風扇'), mk('refrigerator','冰箱'),
    mk('wall','牆壁'), mk('towel','毛巾'), mk('piano','鋼琴'),
    mk('radio','收音機'), mk('television','電視'), mk('computer','電腦'),
    mk('pork','豬肉'), mk('beef','牛肉'), mk('steak','牛排'),
    mk('sugar','糖'), mk('cheese','起士'), mk('salt','鹽巴'),
    mk('snack','點心'), mk('chocolate','巧克力'), mk('butter','奶油'),
    mk('tomato','番茄'), mk('pineapple','鳳梨'), mk('strawberry','草莓'),
    mk('watermelon','西瓜'), mk('mango','芒果'), mk('guava','芭樂'),
    mk('kiwi','奇異果'), mk('papaya','木瓜'), mk('lemon','檸檬'),
    mk('soup','湯'), mk('spoon','湯匙'), mk('fork','叉子'), mk('knife','刀'), mk('bowl','碗'),
    mk('classroom','教室'), mk('playground','操場'),
    mk('blackboard','黑板'), mk('chalk','粉筆'), mk('notebook','筆記本'),
    mk('homework','家庭作業'), mk('test','測驗'), mk('dictionary','字典'),
    mk('scissors','剪刀'), mk('glue','膠水'),
    mk('pretty','漂亮的'), mk('handsome','英俊的'), mk('strong','強壯的'),
    mk('healthy','健康的'), mk('friendly','友善的'), mk('polite','有禮貌的'),
    mk('shy','害羞的'), mk('lazy','懶惰的'), mk('smart','聰明的'),
    mk('careful','小心的'), mk('honest','誠實的'), mk('brave','勇敢的'),
    mk('curious','好奇的'),
    mk('soccer','足球'), mk('basketball','籃球'), mk('baseball','棒球'),
    mk('tennis','網球'), mk('volleyball','排球'), mk('badminton','羽毛球'),
    mk('game','遊戲'), mk('toy','玩具'), mk('ticket','票'), mk('comic','漫畫'),
    mk('music','音樂'), mk('movie','電影'), mk('hobby','嗜好'),
    mk('waiter','服務生'), mk('waitress','女服務生'), mk('fisherman','漁夫'),
    mk('businessman','商人'), mk('fireman','消防員'), mk('soldier','軍人'),
    mk('singer','歌手'), mk('worker','工人'), mk('writer','作家'), mk('leader','領導人'),
    mk('costume','服裝'), mk('pumpkin','南瓜'), mk('ghost','鬼'),
    mk('mask','面具'), mk('present','禮物'), mk('reindeer','馴鹿'),
    mk('library','圖書館'), mk('bookstore','書店'), mk('museum','博物館'),
    mk('restaurant','餐廳'), mk('hospital','醫院'), mk('office','辦公室'),
    mk('factory','工廠'), mk('church','教堂'), mk('hotel','飯店'),
    mk('bakery','麵包店'), mk('market','市場'), mk('bank','銀行'),
    mk('beach','海灘'), mk('mountain','山'), mk('sea','海洋'),
    mk('island','島'), mk('lake','湖'), mk('rainbow','彩虹'),
    mk('typhoon','颱風'), mk('umbrella','雨傘'), mk('star','星星'),
    mk('airplane','飛機'), mk('ship','船'), mk('truck','卡車'),
    mk('motorcycle','摩托車'), mk('bridge','橋'), mk('station','車站'),
    mk('airport','機場'),
    mk('grandfather','爺爺'), mk('grandmother','奶奶'),
    mk('husband','丈夫'), mk('wife','妻子'), mk('uncle','叔叔'), mk('aunt','阿姨'),
    mk('cousin','表兄弟姊妹'),
  ].map(q => ({ ...q, level: 'middle' }));

  // ── 高中單字（150 題）──
  const high = [
    mk('cloud','雲'), mk('hound','獵犬'), mk('mouth','嘴巴'), mk('house','房子'),
    mk('count','數數'), mk('sound','聲音'), mk('ground','地面'), mk('shout','大喊'),
    mk('about','關於'), mk('bounce','彈跳'), mk('couch','沙發'), mk('loud','大聲'),
    mk('mound','土堆'), mk('out','外面'), mk('round','圓形'), mk('scout','偵察'),
    mk('south','南方'), mk('sprout','芽'), mk('trout','鱒魚'), mk('pout','噘嘴'),
    mk('brown','棕色'), mk('crown','皇冠'), mk('town','城鎮'), mk('down','向下'),
    mk('cow','牛'), mk('owl','貓頭鷹'), mk('drown','溺水'), mk('frown','皺眉'),
    mk('gown','禮服'), mk('howl','嚎叫'), mk('now','現在'), mk('prowl','潛行'),
    mk('vowel','母音'), mk('crowd','人群'), mk('power','力量'),
    mk('oil','油'), mk('coin','硬幣'), mk('boil','煮沸'), mk('voice','聲音'),
    mk('noise','噪音'), mk('point','重點'), mk('choice','選擇'), mk('join','加入'),
    mk('soil','土壤'), mk('foil','鋁箔'), mk('coil','線圈'), mk('spoil','破壞'),
    mk('moist','潮濕'), mk('hoist','吊起'), mk('joint','關節'),
    mk('boy','男孩'), mk('toy','玩具'), mk('enjoy','享受'), mk('annoy','惱怒'),
    mk('royal','皇室'), mk('loyal','忠誠'), mk('deploy','部署'), mk('destroy','毀壞'),
    mk('employ','僱用'), mk('convoy','護衛隊'),
    mk('black','黑色'), mk('blade','刀片'), mk('blend','混合'), mk('blind','盲的'),
    mk('blood','血'), mk('brave','勇敢'), mk('branch','樹枝'), mk('bright','明亮'),
    mk('bring','帶來'), mk('brush','刷'), mk('clamp','夾具'), mk('cliff','懸崖'),
    mk('climb','攀爬'), mk('clock','時鐘'), mk('clown','小丑'), mk('crack','裂縫'),
    mk('crane','起重機'), mk('cream','奶油'), mk('crisp','脆的'), mk('cross','十字'),
    mk('draft','草稿'), mk('drain','排水'), mk('dream','夢想'), mk('drill','鑽孔'),
    mk('drop','掉落'), mk('flag','旗子'), mk('flame','火焰'), mk('flash','閃光'),
    mk('float','漂浮'), mk('floor','地板'), mk('frame','框架'), mk('fresh','新鮮'),
    mk('frost','霜'), mk('glad','高興'), mk('glass','玻璃'), mk('glow','發光'),
    mk('grab','抓'), mk('grape','葡萄'), mk('grin','咧嘴'), mk('grow','生長'),
    mk('place','地方'), mk('plan','計畫'), mk('plant','植物'), mk('play','玩耍'),
    mk('pluck','撥'), mk('price','價格'), mk('pride','驕傲'), mk('print','印刷'),
    mk('probe','探測'), mk('proud','驕傲的'), mk('slam','猛擊'), mk('slap','拍打'),
    mk('slice','切片'), mk('slim','苗條'), mk('spin','旋轉'), mk('spray','噴'),
    mk('spread','展開'), mk('street','街道'), mk('strong','強壯'), mk('string','線'),
    mk('swim','游泳'), mk('swing','盪'), mk('track','追蹤'), mk('trade','貿易'),
    mk('train','火車'), mk('trick','技巧'), mk('trip','旅行'), mk('truck','卡車'),
    mk('twin','雙胞胎'), mk('twist','扭轉'), mk('scale','鱗片'), mk('scan','掃描'),
    mk('scare','嚇'), mk('skull','頭骨'), mk('snake','蛇'), mk('snap','折斷'),
    mk('sneak','偷偷摸摸'), mk('space','太空'), mk('spark','火花'), mk('speak','說話'),
    mk('spend','花費'), mk('split','分裂'), mk('stack','堆疊'), mk('stamp','郵票'),
    mk('stand','站立'), mk('star','星星'), mk('start','開始'), mk('stay','停留'),
    mk('step','步驟'), mk('stone','石頭'),
  ].map(q => ({ ...q, level: 'high' }));

  // ── 多益 600 分（80 題）──
  const toeic600 = [
    mk('manage','管理'), mk('cancel','取消'), mk('pattern','模式'),
    mk('salary','薪水'), mk('travel','旅行'), mk('factory','工廠'),
    mk('package','包裹'), mk('balance','餘額'), mk('damage','損害'), mk('passage','段落'),
    mk('benefit','福利'), mk('section','部門'), mk('rental','租賃'),
    mk('expense','費用'), mk('budget','預算'), mk('vendor','供應商'),
    mk('tender','投標'), mk('method','方法'), mk('vessel','船隻'), mk('effort','努力'),
    mk('discuss','討論'), mk('submit','提交'), mk('exhibit','展覽'),
    mk('district','地區'), mk('digital','數位的'), mk('limit','限制'),
    mk('visit','拜訪'), mk('finish','完成'), mk('system','系統'), mk('signal','信號'),
    mk('charge','收費'), mk('partner','夥伴'), mk('target','目標'),
    mk('market','市場'), mk('parking','停車'),
    mk('report','報告'), mk('export','出口'), mk('import','進口'),
    mk('support','支援'), mk('shortage','短缺'),
    mk('service','服務'), mk('confirm','確認'), mk('purchase','購買'),
    mk('survey','調查'), mk('urgent','緊急的'),
    mk('payment','付款'), mk('contain','包含'), mk('detail','細節'),
    mk('maintain','維持'), mk('explain','解釋'),
    mk('account','帳戶'), mk('amount','金額'), mk('announce','宣布'),
    mk('discount','折扣'), mk('allow','允許'),
    mk('company','公司'), mk('trouble','麻煩'), mk('outcome','結果'),
    mk('function','功能'), mk('customer','顧客'),
    mk('result','結果'), mk('conduct','執行'), mk('product','產品'),
    mk('proposal','提案'), mk('contract','合約'), mk('meeting','會議'),
    mk('process','流程'), mk('receive','收到'), mk('provide','提供'),
    mk('require','需要'), mk('promote','推廣'), mk('involve','涉及'), mk('reduce','減少'),
  ].map(q => ({ ...q, level: 'toeic600' }));

  // ── 多益 999 分（80 題）──
  const toeic999 = [
    mk('abstract','抽象的'), mk('catalyst','催化劑'), mk('paradigm','典範'),
    mk('transaction','交易'), mk('collapse','崩潰'),
    mk('revenue','收益'), mk('delegate','代表'), mk('precedent','先例'),
    mk('prevalent','普遍的'), mk('negligent','疏忽的'),
    mk('implicit','隱含的'), mk('initiative','主動性'), mk('innovative','創新的'),
    mk('integrity','誠信'), mk('implement','實施'),
    mk('arbitrage','套利'), mk('diversify','多元化'), mk('marginal','邊際的'),
    mk('aftermath','後果'), mk('arbitrary','任意的'),
    mk('portfolio','投資組合'), mk('workforce','勞動力'), mk('outperform','表現優於'),
    mk('shortfall','不足額'), mk('enforce','執行'),
    mk('expertise','專業知識'), mk('turbulence','動盪'), mk('assertion','斷言'),
    mk('determine','確定'), mk('personnel','人事'),
    mk('appraisal','評估'), mk('negotiate','談判'), mk('stakeholder','利害關係人'),
    mk('sustain','維持'), mk('complaint','投訴'),
    mk('liability','責任'), mk('viable','可行的'), mk('compliance','合規'),
    mk('supplier','供應商'), mk('identify','識別'),
    mk('protocol','協議'), mk('component','組成'),
    mk('overhead','間接費用'), mk('postpone','延後'),
    mk('fundamental','基本的'), mk('disruption','中斷'),
    mk('redundancy','冗員'), mk('assumption','假設'),
    mk('acquisition','收購'), mk('consecutive','連續的'),
    mk('entrepreneur','創業家'), mk('infrastructure','基礎建設'),
    mk('sustainability','可持續性'), mk('depreciation','折舊'),
    mk('restructure','重組'), mk('confidential','機密的'),
    mk('prerequisite','先決條件'), mk('collaborate','合作'),
    mk('benchmark','基準'), mk('constraint','限制'),
    mk('mitigation','緩解'), mk('volatility','波動性'),
    mk('discrepancy','差異'), mk('contingency','應急計畫'),
    mk('expedite','加速'), mk('incentive','激勵'),
    mk('allocation','分配'), mk('streamline','精簡化'), mk('sustainable','可持續的'),
  ].map(q => ({ ...q, level: 'toeic999' }));

  // Fisher-Yates shuffle
  function shuffle(arr) {
    const a = [...arr];
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // 取得指定難度的單字，去重並隨機排列
  function getWords(level) {
    const bank = { elementary, middle, high, toeic600, toeic999 }[level] || elementary;
    // 過濾掉含空格的單字與重複單字
    const seen = new Set();
    const valid = bank.filter(w => {
      if (w.word.includes(' ') || seen.has(w.word)) return false;
      seen.add(w.word);
      return true;
    });
    return shuffle(valid);
  }

  return { getWords, shuffle };
})();
