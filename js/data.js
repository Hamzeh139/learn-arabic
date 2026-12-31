/* Yalla Zaatar! - everything the game teaches lives here.
   To add a word: add it to WORDS, use its id in a category (or a letter),
   then run the two commands in tools/README.md to create its sound. */
(function (root) {
  'use strict';

  // id: [Arabic, how to say it, English, picture]
  const WORDS = {
    // animals
    lion: ['أَسَد', 'asad', 'lion', '🦁'],
    rabbit: ['أَرْنَب', 'arnab', 'rabbit', '🐰'],
    duck: ['بَطَّة', 'battah', 'duck', '🦆'],
    crocodile: ['تِمْسَاح', 'timsaah', 'crocodile', '🐊'],
    fox: ['ثَعْلَب', 'tha‘lab', 'fox', '🦊'],
    bull: ['ثَوْر', 'thawr', 'bull', '🐂'],
    camel: ['جَمَل', 'jamal', 'camel', '🐪'],
    horse: ['حِصَان', 'hisaan', 'horse', '🐴'],
    whale: ['حُوت', 'huut', 'whale', '🐳'],
    sheep: ['خَرُوف', 'kharuuf', 'sheep', '🐑'],
    bear: ['دُبّ', 'dubb', 'bear', '🐻'],
    chicken: ['دَجَاجَة', 'dajaajah', 'chicken', '🐔'],
    rooster: ['دِيك', 'diik', 'rooster', '🐓'],
    wolf: ['ذِئْب', 'dhi’b', 'wolf', '🐺'],
    giraffe: ['زَرَافَة', 'zaraafah', 'giraffe', '🦒'],
    fish: ['سَمَكَة', 'samakah', 'fish', '🐟'],
    turtle: ['سُلَحْفَاة', 'sulahfaah', 'turtle', '🐢'],
    frog: ['ضِفْدَع', 'difda‘', 'frog', '🐸'],
    peacock: ['طَاوُوس', 'taawuus', 'peacock', '🦚'],
    gazelle: ['ظَبْي', 'dhaby', 'gazelle', '🦌'],
    bird: ['عُصْفُور', '‘usfuur', 'little bird', '🐦'],
    spider: ['عَنْكَبُوت', '‘ankabuut', 'spider', '🕷️'],
    gorilla: ['غُورِيلَا', 'ghuuriilaa', 'gorilla', '🦍'],
    elephant: ['فِيل', 'fiil', 'elephant', '🐘'],
    butterfly: ['فَرَاشَة', 'faraashah', 'butterfly', '🦋'],
    cat: ['قِطَّة', 'qittah', 'cat', '🐱'],
    monkey: ['قِرْد', 'qird', 'monkey', '🐵'],
    dog: ['كَلْب', 'kalb', 'dog', '🐶'],
    bee: ['نَحْلَة', 'nahlah', 'bee', '🐝'],
    cow: ['بَقَرَة', 'baqarah', 'cow', '🐮'],
    goat: ['مَاعِز', 'maa‘iz', 'goat', '🐐'],
    snake: ['ثُعْبَان', 'thu‘baan', 'snake', '🐍'],
    dolphin: ['دُلْفِين', 'dulfiin', 'dolphin', '🐬'],
    octopus: ['أُخْطُبُوط', 'ukhtubuut', 'octopus', '🐙'],
    crab: ['سَلْطَعُون', 'salta‘uun', 'crab', '🦀'],
    shark: ['قِرْش', 'qirsh', 'shark', '🦈'],
    penguin: ['بِطْرِيق', 'bitriiq', 'penguin', '🐧'],
    ant: ['نَمْلَة', 'namlah', 'ant', '🐜'],
    snail: ['حَلَزُون', 'halazuun', 'snail', '🐌'],
    owl: ['بُومَة', 'buumah', 'owl', '🦉'],

    // food
    pineapple: ['أَنَانَاس', 'anaanaas', 'pineapple', '🍍'],
    orange: ['بُرْتُقَال', 'burtuqaal', 'orange', '🍊'],
    apple: ['تُفَّاحَة', 'tuffaahah', 'apple', '🍎'],
    carrot: ['جَزَر', 'jazar', 'carrots', '🥕'],
    milk: ['حَلِيب', 'haliib', 'milk', '🥛'],
    bread: ['خُبْز', 'khubz', 'bread', '🍞'],
    cucumber: ['خِيَار', 'khiyaar', 'cucumber', '🥒'],
    corn: ['ذُرَة', 'dhurah', 'corn', '🌽'],
    grapes: ['عِنَب', '‘inab', 'grapes', '🍇'],
    strawberry: ['فَرَاوِلَة', 'faraawilah', 'strawberry', '🍓'],
    cake: ['كَعْكَة', 'ka‘kah', 'cake', '🎂'],
    lemon: ['لَيْمُون', 'laymuun', 'lemon', '🍋'],
    meat: ['لَحْم', 'lahm', 'meat', '🍖'],
    banana: ['مَوْز', 'mawz', 'bananas', '🍌'],
    pumpkin: ['يَقْطِين', 'yaqtiin', 'pumpkin', '🎃'],
    cheese: ['جُبْن', 'jubn', 'cheese', '🧀'],
    egg: ['بَيْضَة', 'baydah', 'egg', '🥚'],
    watermelon: ['بِطِّيخ', 'bittiikh', 'watermelon', '🍉'],
    water: ['مَاء', 'maa’', 'water', '💧'],
    honey: ['عَسَل', '‘asal', 'honey', '🍯'],
    rice: ['أَرُزّ', 'aruzz', 'rice', '🍚'],
    pizza: ['بِيتْزَا', 'biitzaa', 'pizza', '🍕'],
    icecream: ['مُثَلَّجَات', 'muthallajaat', 'ice cream', '🍦'],

    // things
    house: ['بَيْت', 'bayt', 'house', '🏠'],
    crown: ['تَاج', 'taaj', 'crown', '👑'],
    snow: ['ثَلْج', 'thalj', 'snow', '❄️'],
    mountain: ['جَبَل', 'jabal', 'mountain', '⛰️'],
    bike: ['دَرَّاجَة', 'darraajah', 'bicycle', '🚲'],
    robot: ['رُوبُوت', 'ruubuut', 'robot', '🤖'],
    wind: ['رِيح', 'riih', 'wind', '🌬️'],
    flower: ['زَهْرَة', 'zahrah', 'flower', '🌼'],
    boat: ['زَوْرَق', 'zawraq', 'little boat', '🛶'],
    car: ['سَيَّارَة', 'sayyaarah', 'car', '🚗'],
    sun: ['شَمْس', 'shams', 'sun', '🌞'],
    tree: ['شَجَرَة', 'shajarah', 'tree', '🌳'],
    truck: ['شَاحِنَة', 'shaahinah', 'truck', '🚚'],
    rocket: ['صَارُوخ', 'saaruukh', 'rocket', '🚀'],
    box: ['صُنْدُوق', 'sunduuq', 'box', '📦'],
    soap: ['صَابُون', 'saabuun', 'soap', '🧼'],
    light: ['ضَوْء', 'daw’', 'light', '💡'],
    plane: ['طَائِرَة', 'taa’irah', 'plane', '✈️'],
    drum: ['طَبْل', 'tabl', 'drum', '🥁'],
    envelope: ['ظَرْف', 'dharf', 'envelope', '✉️'],
    cloud: ['غَيْمَة', 'ghaymah', 'cloud', '☁️'],
    guitar: ['غِيتَار', 'ghiitaar', 'guitar', '🎸'],
    moon: ['قَمَر', 'qamar', 'moon', '🌝'],
    book: ['كِتَاب', 'kitaab', 'book', '📖'],
    key: ['مِفْتَاح', 'miftaah', 'key', '🔑'],
    umbrella: ['مِظَلَّة', 'midhallah', 'umbrella', '☂️'],
    star: ['نَجْمَة', 'najmah', 'star', '⭐'],
    glasses: ['نَظَّارَة', 'nadhdhaarah', 'glasses', '👓'],
    phone: ['هَاتِف', 'haatif', 'phone', '📱'],
    gift: ['هَدِيَّة', 'hadiyyah', 'gift', '🎁'],
    crescent: ['هِلَال', 'hilaal', 'crescent moon', '🌙'],
    rose: ['وَرْدَة', 'wardah', 'rose', '🌹'],
    yacht: ['يَخْت', 'yakht', 'yacht', '🛥️'],

    // body
    arm: ['ذِرَاع', 'dhiraa‘', 'arm', '💪'],
    tooth: ['ضِرْس', 'dirs', 'tooth', '🦷'],
    nail: ['ظُفْر', 'dhufr', 'fingernail', '💅'],
    eye: ['عَيْن', '‘ayn', 'eye', '👁️'],
    tongue: ['لِسَان', 'lisaan', 'tongue', '👅'],
    face: ['وَجْه', 'wajh', 'face', '😀'],
    hand: ['يَد', 'yad', 'hand', '✋'],
    nose: ['أَنْف', 'anf', 'nose', '👃'],
    ear: ['أُذُن', 'udhun', 'ear', '👂'],
    mouth: ['فَم', 'fam', 'mouth', '👄'],
    foot: ['قَدَم', 'qadam', 'foot', '🦶'],

    // family
    man: ['رَجُل', 'rajul', 'man', '👨'],
    boy: ['وَلَد', 'walad', 'boy', '👦'],
    father: ['أَب', 'ab', 'father', '👨'],
    mother: ['أُمّ', 'umm', 'mother', '👩'],
    brother: ['أَخ', 'akh', 'brother', '👦'],
    sister: ['أُخْت', 'ukht', 'sister', '👧'],
    grandpa: ['جَدّ', 'jadd', 'grandpa', '👴'],
    grandma: ['جَدَّة', 'jaddah', 'grandma', '👵'],
    baby: ['رَضِيع', 'radii‘', 'baby', '👶'],
    family: ['عَائِلَة', '‘aa’ilah', 'family', '👨‍👩‍👧‍👦'],

    // home
    door: ['بَاب', 'baab', 'door', '🚪'],
    bed: ['سَرِير', 'sariir', 'bed', '🛏️'],
    chair: ['كُرْسِيّ', 'kursii', 'chair', '🪑'],
    clock: ['سَاعَة', 'saa‘ah', 'clock', '⏰'],
    tv: ['تِلْفَاز', 'tilfaaz', 'television', '📺'],
    bath: ['حَمَّام', 'hammaam', 'bathroom', '🛁'],
    spoon: ['مِلْعَقَة', 'mil‘aqah', 'spoon', '🥄'],

    // clothes
    shirt: ['قَمِيص', 'qamiis', 'shirt', '👕'],
    trousers: ['بِنْطَال', 'bintaal', 'trousers', '👖'],
    dress: ['فُسْتَان', 'fustaan', 'dress', '👗'],
    shoe: ['حِذَاء', 'hidhaa’', 'shoe', '👟'],
    cap: ['قُبَّعَة', 'qubba‘ah', 'hat', '🧢'],
    socks: ['جَوَارِب', 'jawaarib', 'socks', '🧦'],
    coat: ['مِعْطَف', 'mi‘taf', 'coat', '🧥'],

    // outside
    rain: ['مَطَر', 'matar', 'rain', '🌧️'],
    sea: ['بَحْر', 'bahr', 'sea', '🌊'],
    rainbow: ['قَوْسُ قُزَح', 'qawsu quzah', 'rainbow', '🌈', { def: 'قَوْسُ قُزَح' }],
    bus: ['حَافِلَة', 'haafilah', 'bus', '🚌'],
    train: ['قِطَار', 'qitaar', 'train', '🚂'],
    ship: ['سَفِينَة', 'safiinah', 'ship', '🚢'],

    // greetings
    hello: ['مَرْحَبًا', 'marhaban', 'hello', '👋', { phrase: 1 }],
    salaam: ['السَّلَامُ عَلَيْكُمْ', 'as-salaamu ‘alaykum', 'peace be upon you', '🤝', { phrase: 1 }],
    thanks: ['شُكْرًا', 'shukran', 'thank you', '🙏', { phrase: 1 }],
    yes: ['نَعَم', 'na‘am', 'yes', '👍', { phrase: 1 }],
    no: ['لَا', 'laa', 'no', '👎', { phrase: 1 }],
    morning: ['صَبَاحُ الْخَيْرِ', 'sabaahu l-khayr', 'good morning', '🌅', { phrase: 1 }],
    sorry: ['عُذْرًا', '‘udhran', 'sorry', '😅', { phrase: 1 }],
    iloveyou: ['أُحِبُّكُمْ', 'uhibbukum', 'I love you all', '❤️', { phrase: 1 }],

    // colours: picture is the paint colour
    red: ['أَحْمَر', 'ahmar', 'red', '#E5383B', { color: 1 }],
    blue: ['أَزْرَق', 'azraq', 'blue', '#2A7DE1', { color: 1 }],
    yellow: ['أَصْفَر', 'asfar', 'yellow', '#FFD023', { color: 1 }],
    green: ['أَخْضَر', 'akhdar', 'green', '#1FA35B', { color: 1 }],
    orangec: ['بُرْتُقَالِيّ', 'burtuqaalii', 'orange', '#FF8A1F', { color: 1 }],
    purple: ['بَنَفْسَجِيّ', 'banafsajii', 'purple', '#8347C9', { color: 1 }],
    pink: ['وَرْدِيّ', 'wardii', 'pink', '#FF7EB6', { color: 1 }],
    brown: ['بُنِّيّ', 'bunnii', 'brown', '#8A5230', { color: 1 }],
    black: ['أَسْوَد', 'aswad', 'black', '#2B2430', { color: 1 }],
    white: ['أَبْيَض', 'abyad', 'white', '#FFFFFF', { color: 1 }],

    // numbers: picture is the number itself
    n1: ['وَاحِد', 'waahid', 'one', 1, { num: 1 }],
    n2: ['اِثْنَان', 'ithnaan', 'two', 2, { num: 1 }],
    n3: ['ثَلَاثَة', 'thalaathah', 'three', 3, { num: 1 }],
    n4: ['أَرْبَعَة', 'arba‘ah', 'four', 4, { num: 1 }],
    n5: ['خَمْسَة', 'khamsah', 'five', 5, { num: 1 }],
    n6: ['سِتَّة', 'sittah', 'six', 6, { num: 1 }],
    n7: ['سَبْعَة', 'sab‘ah', 'seven', 7, { num: 1 }],
    n8: ['ثَمَانِيَة', 'thamaaniyah', 'eight', 8, { num: 1 }],
    n9: ['تِسْعَة', 'tis‘ah', 'nine', 9, { num: 1 }],
    n10: ['عَشَرَة', '‘asharah', 'ten', 10, { num: 1 }],
  };

  // [id, letter, Arabic name, name in English letters, sound hint, three words]
  const LETTERS = [
    ['alif', 'ا', 'أَلِف', 'alif', 'a, like “apple”', ['lion', 'rabbit', 'pineapple']],
    ['ba', 'ب', 'بَاء', 'baa’', 'b, like “ball”', ['duck', 'house', 'orange']],
    ['ta', 'ت', 'تَاء', 'taa’', 't, like “tent”', ['apple', 'crown', 'crocodile']],
    ['tha', 'ث', 'ثَاء', 'thaa’', 'th, like “three”', ['fox', 'snow', 'bull']],
    ['jim', 'ج', 'جِيم', 'jiim', 'j, like “jam”', ['camel', 'carrot', 'mountain']],
    ['hha', 'ح', 'حَاء', 'haa’', 'a breathy h, like fogging up a window', ['horse', 'whale', 'milk']],
    ['kha', 'خ', 'خَاء', 'khaa’', 'kh, like a sleepy snore', ['sheep', 'bread', 'cucumber']],
    ['dal', 'د', 'دَال', 'daal', 'd, like “door”', ['bear', 'chicken', 'bike']],
    ['dhal', 'ذ', 'ذَال', 'dhaal', 'th, like “this”', ['wolf', 'corn', 'arm']],
    ['ra', 'ر', 'رَاء', 'raa’', 'a rolled r, like a purring cat', ['robot', 'man', 'wind']],
    ['zay', 'ز', 'زَاي', 'zaay', 'z, like “zebra”', ['giraffe', 'flower', 'boat']],
    ['sin', 'س', 'سِين', 'siin', 's, like “sun”', ['fish', 'car', 'turtle']],
    ['shin', 'ش', 'شِين', 'shiin', 'sh, like “ship”', ['sun', 'tree', 'truck']],
    ['sad', 'ص', 'صَاد', 'saad', 'a big, heavy s', ['rocket', 'box', 'soap']],
    ['dad', 'ض', 'ضَاد', 'daad', 'a big, heavy d', ['frog', 'tooth', 'light']],
    ['tta', 'ط', 'طَاء', 'taa’', 'a big, heavy t', ['plane', 'peacock', 'drum']],
    ['zza', 'ظ', 'ظَاء', 'dhaa’', 'a big, heavy th', ['envelope', 'gazelle', 'nail']],
    ['ayn', 'ع', 'عَيْن', '‘ayn', 'a squeeze deep in the throat', ['grapes', 'bird', 'eye']],
    ['ghayn', 'غ', 'غَيْن', 'ghayn', 'gh, like gargling water', ['gorilla', 'cloud', 'guitar']],
    ['fa', 'ف', 'فَاء', 'faa’', 'f, like “fish”', ['elephant', 'butterfly', 'strawberry']],
    ['qaf', 'ق', 'قَاف', 'qaaf', 'a k from way back in the throat', ['cat', 'monkey', 'moon']],
    ['kaf', 'ك', 'كَاف', 'kaaf', 'k, like “kite”', ['dog', 'book', 'cake']],
    ['lam', 'ل', 'لَام', 'laam', 'l, like “lemon”', ['lemon', 'tongue', 'meat']],
    ['mim', 'م', 'مِيم', 'miim', 'm, like “moon”', ['banana', 'key', 'umbrella']],
    ['nun', 'ن', 'نُون', 'nuun', 'n, like “nose”', ['bee', 'star', 'glasses']],
    ['ha', 'ه', 'هَاء', 'haa’', 'h, like “hat”', ['phone', 'gift', 'crescent']],
    ['waw', 'و', 'وَاو', 'waaw', 'w, like “wow”', ['rose', 'face', 'boy']],
    ['ya', 'ي', 'يَاء', 'yaa’', 'y, like “yes”', ['hand', 'pumpkin', 'yacht']],
  ];

  // Letters that never hold the hand of the next letter
  const SHY = ['ا', 'د', 'ذ', 'ر', 'ز', 'و'];

  // [word id, what it says, English]. Each animal has its own voice in audio/a/
  const HABITATS = [
    { id: 'farm', ar: 'الْمَزْرَعَة', en: 'Farm', icon: '🚜', animals: [
      ['cat', 'مِيَاوْ! مِيَاوْ!', 'Miaow! Miaow!'],
      ['dog', 'هَوْ هَوْ!', 'Woof woof!'],
      ['cow', 'مُووو! مُووو!', 'Moooo!'],
      ['sheep', 'مَاعْ! مَاعْ!', 'Baaa! Baaa!'],
      ['horse', 'هِي هِي هِي!', 'Neigh hee hee!'],
      ['chicken', 'قَاقْ قَاقْ قَاقْ!', 'Bawk bawk bawk!'],
      ['rooster', 'كُوكُو كُوكُو!', 'Cock-a-doodle-doo!'],
      ['duck', 'وَاكْ وَاكْ وَاكْ!', 'Quack quack quack!'],
      ['rabbit', 'أُحِبُّ الْجَزَر!', 'I love carrots!'],
      ['goat', 'مِيعْ! مِيعْ!', 'Meh! Meh!'],
    ] },
    { id: 'wild', ar: 'الْغَابَة', en: 'Wild', icon: '🌴', animals: [
      ['lion', 'أَنَا الْمَلِك!', 'I am the king!'],
      ['elephant', 'أَنْفِي طَوِيل!', 'My nose is long!'],
      ['monkey', 'أُرِيدُ مَوْزَة!', 'I want a banana!'],
      ['giraffe', 'رَقَبَتِي طَوِيلَة!', 'My neck is long!'],
      ['wolf', 'عَوُووو! عَوُووو!', 'Awoooo!'],
      ['bear', 'أُحِبُّ الْعَسَل!', 'I love honey!'],
      ['camel', 'أَنَا أَجْمَلُ مِنْ زَعْتَر!', 'I am prettier than Zaatar!'],
      ['snake', 'هِسّ! هِسّ! هِسّ!', 'Hiss hiss hiss!'],
      ['crocodile', 'أَيْنَ فُرْشَاةُ أَسْنَانِي؟', 'Where is my toothbrush?'],
    ] },
    { id: 'sea', ar: 'الْبَحْر', en: 'Sea', icon: '🌊', animals: [
      ['fish', 'بُلُوبْ بُلُوبْ بُلُوبْ!', 'Blub blub blub!'],
      ['whale', 'أَنَا لَسْتُ سَمَكَة!', 'I am NOT a fish!'],
      ['dolphin', 'هَيَّا نَلْعَب!', 'Let’s play!'],
      ['octopus', 'عِنْدِي ثَمَانِي أَذْرُع!', 'I have eight arms!'],
      ['turtle', 'أَنَا سَرِيعَةٌ جِدًّا!', 'I am very fast!'],
      ['crab', 'تِكْ تِكْ تِكْ!', 'Click click click!'],
      ['shark', 'أَنَا لَطِيف!', 'I am nice!'],
      ['penguin', 'الْجَوُّ بَارِد!', 'It is cold!'],
    ] },
    { id: 'garden', ar: 'الْحَدِيقَة', en: 'Garden', icon: '🌷', animals: [
      ['bee', 'زِزّ! زِزّ! زِزّ!', 'Bzz bzz bzz!'],
      ['butterfly', 'أَنَا كُنْتُ دُودَة!', 'I used to be a worm!'],
      ['frog', 'نَقْ نَقْ نَقْ!', 'Ribbit ribbit!'],
      ['bird', 'زَقْ زَقْ زَقْ!', 'Tweet tweet tweet!'],
      ['ant', 'أَنَا قَوِيَّة!', 'I am strong!'],
      ['spider', 'أَيْنَ أَحْذِيَتِي الثَّمَانِيَة؟', 'Where are my eight shoes?'],
      ['snail', 'أَنَا قَادِم! أَنَا قَادِم!', 'I’m coming! I’m coming!'],
      ['owl', 'هُو هُو! هُو هُو!', 'Hoo hoo!'],
    ] },
  ];

  // Real recordings (audio/r/). These animals make their true sound before they talk.
  const REAL = ['cat', 'dog', 'cow', 'rooster', 'elephant', 'frog'];
  const lineOf = id => REAL.includes(id) ? ['r/' + id, 180, 'a/' + id] : ['a/' + id];

  const CATEGORIES = [
    { id: 'colors', ar: 'الْأَلْوَان', en: 'Colours', icon: '🎨', words: ['red', 'blue', 'yellow', 'green', 'orangec', 'purple', 'pink', 'brown', 'black', 'white'] },
    { id: 'numbers', ar: 'الْأَرْقَام', en: 'Numbers', icon: '🔢', words: ['n1', 'n2', 'n3', 'n4', 'n5', 'n6', 'n7', 'n8', 'n9', 'n10'] },
    { id: 'food', ar: 'الطَّعَام', en: 'Food', icon: '🍉', words: ['bread', 'milk', 'cheese', 'egg', 'apple', 'banana', 'watermelon', 'strawberry', 'water', 'honey', 'rice', 'icecream'] },
    { id: 'body', ar: 'الْجِسْم', en: 'Body', icon: '👃', words: ['face', 'eye', 'nose', 'ear', 'mouth', 'tongue', 'tooth', 'hand', 'arm', 'foot'] },
    { id: 'family', ar: 'الْعَائِلَة', en: 'Family', icon: '👵', words: ['mother', 'father', 'sister', 'brother', 'grandma', 'grandpa', 'baby', 'family'] },
    { id: 'home', ar: 'الْبَيْت', en: 'Home', icon: '🏠', words: ['house', 'door', 'bed', 'chair', 'clock', 'tv', 'bath', 'spoon', 'key', 'phone'] },
    { id: 'clothes', ar: 'الْمَلَابِس', en: 'Clothes', icon: '👕', words: ['shirt', 'trousers', 'dress', 'shoe', 'cap', 'socks', 'coat', 'glasses'] },
    { id: 'nature', ar: 'الطَّبِيعَة', en: 'Nature', icon: '🌈', words: ['sun', 'moon', 'star', 'cloud', 'rain', 'rainbow', 'tree', 'flower', 'sea', 'mountain'] },
    { id: 'go', ar: 'الْمُوَاصَلَات', en: 'Things that go', icon: '🚗', words: ['car', 'bus', 'train', 'plane', 'bike', 'ship', 'rocket', 'truck'] },
    { id: 'hello', ar: 'التَّحِيَّات', en: 'Greetings', icon: '👋', words: ['hello', 'salaam', 'morning', 'thanks', 'yes', 'no', 'sorry', 'iloveyou'] },
  ];

  // Foods Zaatar asks for in the Hungry game, and things he should not eat (but would)
  const MENU = ['apple', 'orange', 'pineapple', 'carrot', 'bread', 'cucumber', 'corn', 'grapes', 'strawberry', 'cake', 'lemon', 'cheese', 'egg', 'watermelon', 'pizza', 'honey', 'rice', 'icecream'];
  const NOT_FOOD = ['shoe', 'socks', 'robot', 'car', 'soap', 'chair', 'phone', 'guitar', 'umbrella', 'drum'];

  // Short words for the word builder
  const BUILD = ['door', 'house', 'moon', 'camel', 'dog', 'sun', 'banana', 'eye', 'whale', 'elephant', 'bear', 'crown', 'grapes', 'bread', 'mountain', 'rooster', 'milk', 'book', 'lion', 'honey', 'sea', 'monkey', 'fox'];

  // id: [Arabic, English]
  const PHRASES = {
    hi: ['مَرْحَبًا! أَنَا زَعْتَر!', 'Hello! I am Zaatar!'],
    yalla: ['يَلَّا!', 'Let’s go!'],
    // choosing who plays
    b_who: ['مَنْ يَلْعَبُ مَعِي؟', 'Who is playing with me?'],
    b_pick: ['هَيَّا نَخْتَارُ صُورَة!', 'Let’s choose a picture!'],
    b_new: ['عِنْدِي صَدِيقٌ جَدِيد!', 'I have a new friend!'],
    b_back: ['مَرْحَبًا! اِشْتَقْتُ إِلَيْك!', 'Hello! I missed you!'],
    // when you poke Zaatar at home
    j_hungry: ['أَنَا جَائِع!', 'I am hungry!'],
    j_tickle: ['لَا تُدَغْدِغْنِي!', 'Don’t tickle me!'],
    j_hump: ['هَلْ هَذَا سَنَامٌ أَمْ جَبَل؟', 'Is this a hump or a mountain?'],
    j_sock: ['أَيْنَ جَوْرَبِي؟', 'Where is my sock?'],
    j_legs: ['عِنْدِي أَرْبَعُ أَرْجُل، وَجَوْرَبٌ وَاحِد!', 'I have four legs and one sock!'],
    j_sneeze: ['آآتْشُو!', 'Achoo!'],
    j_dates: ['أُحِبُّ التَّمْرَ كَثِيرًا!', 'I love dates so much!'],
    j_pretty: ['أَنَا جَمِيلٌ جِدًّا!', 'I am very beautiful!'],
    j_ate: ['مَنْ أَكَلَ طَعَامِي؟ أَنَا!', 'Who ate my food? Me!'],
    j_sleep: ['أُرِيدُ أَنْ أَنَام!', 'I want to sleep!'],
    // cheering
    y_bravo: ['أَحْسَنْت!', 'Well done!'],
    y_great: ['رَائِع!', 'Wonderful!'],
    y_super: ['مُمْتَاز!', 'Excellent!'],
    y_wow: ['يَا سَلَام!', 'Wow!'],
    y_masha: ['مَا شَاءَ اللّٰه!', 'Masha’Allah!'],
    y_yum: ['لَذِيذ!', 'Yummy!'],
    y_mabruk: ['مَبْرُوك!', 'Congratulations!'],
    // trying again
    n_oops: ['أُوبْس!', 'Oops!'],
    n_again: ['مَرَّةً أُخْرَى!', 'One more time!'],
    n_notthis: ['لَا! لَيْسَ هَذَا!', 'No! Not this one!'],
    n_close: ['قَرِيبٌ جِدًّا!', 'So close!'],
    n_yuck: ['يَع! يَع!', 'Yuck! Yuck!'],
    // what to do
    d_write: ['هَيَّا نَكْتُب!', 'Let’s write!'],
    d_play: ['هَيَّا نَلْعَب!', 'Let’s play!'],
    d_count: ['هَيَّا نَعُدّ!', 'Let’s count!'],
    d_shapes: ['الْحُرُوفُ تُحِبُّ الْأَصْدِقَاء!', 'Letters love friends!'],
    d_who: ['مَنْ قَالَ هَذَا؟', 'Who said that?'],
    d_word: ['مَا هَذِهِ الْكَلِمَة؟', 'What is this word?'],
    d_pairs: ['أَيْنَ الصَّدِيقَان؟', 'Where are the two friends?'],
    d_hungry: ['أَنَا جَائِعٌ جِدًّا!', 'I am very hungry!'],
    // wardrobe
    w_look: ['كَيْفَ أَبْدُو؟', 'How do I look?'],
    w_star: ['أَنَا نَجْم!', 'I am a star!'],
    w_poor: ['أُرِيدُ تَمْرًا أَكْثَر!', 'I need more dates!'],
    w_thanks: ['تَمْرٌ لِي؟ شُكْرًا!', 'Dates for me? Thank you!'],
  };

  /* Every sound file the game needs: folder/name -> Arabic text */
  function clips() {
    const out = {};
    for (const id in WORDS) {
      const [ar, , , , o = {}] = WORDS[id];
      out['w/' + id] = ar;
      if (o.phrase) continue;
      out['q/' + id] = o.num ? 'أَيْنَ الرَّقْمُ ' + ar + '؟'
        : o.color ? 'أَيْنَ اللَّوْنُ الْ' + ar + '؟'
        : 'أَيْنَ ' + (o.def || 'الْ' + ar) + '؟';
    }
    for (const id of MENU) out['m/' + id] = 'أُرِيدُ ' + WORDS[id][0] + '!';
    for (const [id, , name] of LETTERS) {
      out['l/' + id] = name;
      out['li/' + id] = 'هَذَا حَرْفُ الْ' + name + '!';
      out['lq/' + id] = 'أَيْنَ حَرْفُ الْ' + name + '؟';
      out['ls/' + id] = 'مَاذَا يَبْدَأُ بِحَرْفِ الْ' + name + '؟';
    }
    for (const h of HABITATS) for (const [id, line] of h.animals) out['a/' + id] = line;
    for (const id in PHRASES) out['p/' + id] = PHRASES[id][0];
    return out;
  }

  // Every sound file, for saving offline
  const files = () => Object.keys(clips()).concat(REAL.map(id => 'r/' + id), 'r/burp');

  const DATA = { files, lineOf, WORDS, LETTERS, SHY, HABITATS, CATEGORIES, MENU, NOT_FOOD, BUILD, PHRASES, clips };
  root.YZ = Object.assign(root.YZ || {}, { data: DATA });
  if (typeof module !== 'undefined') module.exports = DATA;
})(typeof window !== 'undefined' ? window : globalThis);
