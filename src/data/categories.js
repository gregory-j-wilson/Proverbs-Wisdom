// Categories of wisdom found in Proverbs. `match` patterns tag verses at build
// time (scripts/build-data.mjs); the rest is shown in the app.
const w = (words) => new RegExp(`\\b(${words})\\b`, 'i');

export const CATEGORIES = [
  {
    id: 'foundation',
    title: 'Fear of the LORD',
    subtitle: 'The foundation of all wisdom',
    blend: 'House Blend',
    accent: 'gold',
    description:
      'Reverence, trust and humility before God: the starting point from which every other kind of wisdom grows.',
    match: [w('LORD|God|Holy One|Maker'), /fear of the/i],
  },
  {
    id: 'wisdom',
    title: 'Seeking Wisdom',
    subtitle: 'Understanding, knowledge & discernment',
    blend: 'Dark Roast',
    accent: 'green',
    description:
      'What wisdom is, what it is worth, and how to search for it like hidden treasure.',
    match: [w('wisdom|understanding|knowledge|discernment|discerning|prudence|prudent|insight|discretion|wise')],
  },
  {
    id: 'teachable',
    title: 'Correction & Teachability',
    subtitle: 'Receiving instruction and rebuke',
    blend: 'Slow Pour',
    accent: 'purple',
    description:
      'The wise love correction; the fool hates it. How to receive counsel, discipline and reproof.',
    match: [w('instruction|correction|reproof|reproves?|rebukes?|rebuked|discipline|disciplines|chastening|teachable|heeds?|listens?|counsel|advice|advisers?|counselors?|teach|taught|learning')],
  },
  {
    id: 'words',
    title: 'Words & Speech',
    subtitle: 'The power of the tongue',
    blend: 'Espresso',
    accent: 'gold',
    description:
      'Life and death are in the power of the tongue. Gossip, honesty, gentle answers and knowing when to keep silent.',
    match: [w('tongue|tongues|lips|mouth|mouths|words?|speaks?|speaking|spoken|talk|talker|answers?|gossip|slander|slanderer|speaks lies|tells lies|lying|liars?|flatter\\w*|whisper\\w*|report|silent|silence|tale-?bearer|babbler|boast\\w*|quiet')],
  },
  {
    id: 'money',
    title: 'Money & Generosity',
    subtitle: 'Wealth, poverty, giving & debt',
    blend: 'Golden Crema',
    accent: 'gold',
    description:
      'Riches that fly away, honest gain, caring for the poor, the danger of debt and the blessing of a generous hand.',
    match: [w('rich|riches|wealth|wealthy|poor|poverty|money|silver|gold|treasures?|lends?|lender|borrower|debt|debts|collateral|surety|pledge|bribes?|profit|dishonest gain|ill-gotten|generous|giving|gives to the poor|needy|price|wages|inheritance|plenty|prosper\\w*')],
  },
  {
    id: 'work',
    title: 'Work & Diligence',
    subtitle: 'Hard work, laziness & planning ahead',
    blend: 'Morning Grind',
    accent: 'green',
    description:
      'Learn from the ant. The diligent are made rich, the sluggard sleeps through the harvest.',
    match: [w('diligent|diligence|sluggard|lazy|laziness|slothful|idle|labor|labors|work|worker|diligent hands|slack hand|lazy hands|harvest|summer|field|fields|plow\\w*|sleep|slumber|ant|toil|business|skillful|crops|barns?|tends?|flocks?|herds?')],
  },
  {
    id: 'family',
    title: 'Marriage & Family',
    subtitle: 'Spouses, parents & children',
    blend: 'Family Roast',
    accent: 'purple',
    description:
      'A worthy wife, a wise son, honoring father and mother, training up a child and building a house that stands.',
    match: [
      w('wife|wives|husband|mother|children|child|grandchildren|household|daughters?|youth|young man|train up|worthy woman|prudent wife|brothers?'),
      /\b(a|his|wise|foolish) (son|father)\b/i,
      /\bfather'?s\b/i,
    ],
  },
  {
    id: 'humility',
    title: 'Pride & Humility',
    subtitle: 'Before honor comes humility',
    blend: 'Humble Bean',
    accent: 'gold',
    description:
      'Pride goes before destruction. The humble receive honor, the haughty are brought low.',
    match: [w('pride|proud|arrogant|arrogance|haughty|haughtiness|humble|humility|lowly|boasts?|boasting|praise|praises|honor|honors|exalt\\w*|conceit\\w*|own eyes|glory|self-?praise')],
  },
  {
    id: 'self-control',
    title: 'Anger & Self-Control',
    subtitle: 'Patience, temper & temperance',
    blend: 'Decaf (Calm Spirit)',
    accent: 'green',
    description:
      'Slow to anger, ruling one’s own spirit, avoiding strife, and moderation in food and drink.',
    match: [w('anger|angry|wrath|wrathful|hot-tempered|temper|quick-tempered|patient|patience|slow to|strife|quarrel\\w*|contention\\w*|contentious|fight\\w*|rages?|furious|fury|self-?control|spirit|calm|gentle|wine|strong drink|drunkards?|gluttons?|appetite|honey|eat|eats|eating|feast\\w*|hasty|hastily|haste|revenge|avenge|vengeance')],
  },
  {
    id: 'companions',
    title: 'Friendship & Companions',
    subtitle: 'Choose your company wisely',
    blend: 'Shared Pot',
    accent: 'purple',
    description:
      'A friend loves at all times. Walk with the wise and become wise; beware the company of fools.',
    match: [w('friends?|friendship|companions?|companionship|walks? with|associate|loves at all times|sharpens|go with|keep company|ally|enemies|enemy')],
  },
  {
    id: 'neighbor',
    title: 'Kindness & Neighbors',
    subtitle: 'Love, mercy & doing good',
    blend: 'Neighborly Latte',
    accent: 'gold',
    description:
      'Do not withhold good from those to whom it is due. Kindness, mercy, love and how we treat those around us.',
    match: [w('neighbors?|kindness|kind|merciful|mercy|love|loves|loving|hatred|hate|hates|compassion|faithfulness|forgive\\w*|covers? (an )?offense|good to|stranger|orphans?|widow|oppress\\w*|helps?|feeds?')],
  },
  {
    id: 'integrity',
    title: 'Integrity & Righteousness',
    subtitle: 'Honesty, uprightness & justice',
    blend: 'Single Origin',
    accent: 'green',
    description:
      'The upright walk securely. Honest scales, faithful dealing, justice and a life without hidden crookedness.',
    match: [w('righteous|righteousness|upright|uprightness|integrity|blameless|honest|honesty|just|justice|truth|truthful|faithful|false|balances?|weights?|scales?|crooked|perverse|deceit\\w*|deceive\\w*|fraud|witness|testimony|judgment|judges?|condemns?|acquits?|innocent|guilty|partial\\w*')],
  },
  {
    id: 'wicked',
    title: 'The Way of the Wicked',
    subtitle: 'Warnings about evil & its end',
    blend: 'Bitter Cup',
    accent: 'purple',
    description:
      'Where evil leads. The path of the wicked is like darkness; they stumble and do not know over what.',
    match: [w('wicked|wickedness|evil|evildoers?|sinners?|sin|sins|transgressors?|transgression|violence|violent|treacherous|scoundrel|worthless|destruction|ruin|plunder|bloodshed|thief|thieves|steal\\w*|robs?|robbery|mischief|trouble|calamity|punish\\w*')],
  },
  {
    id: 'fools',
    title: 'Fools & Folly',
    subtitle: 'The simple, the scoffer & the fool',
    blend: 'Burnt Batch',
    accent: 'gold',
    description:
      'Like a dog returning to its vomit. Recognizing folly in others, and in ourselves, so we can turn from it.',
    match: [w('fools?|folly|foolish|foolishness|simple|naive|scoffers?|scoffs?|mockers?|mocks?|senseless|stupid|void of understanding|lacks understanding|lacks sense')],
  },
  {
    id: 'purity',
    title: 'Sexual Purity',
    subtitle: 'Faithfulness & guarding your heart',
    blend: 'Pure Pour',
    accent: 'purple',
    description:
      'Warnings against the adulteress and the path to her house, and the joy of faithful love.',
    match: [w('adulteress|adultery|adulterous|prostitute|immoral|seductress|harlot|another man\\x27s wife|neighbor\\x27s wife|wife of your youth|strange woman|wayward')],
  },
  {
    id: 'leadership',
    title: 'Leadership & Authority',
    subtitle: 'Kings, rulers & those who govern',
    blend: 'Royal Reserve',
    accent: 'gold',
    description:
      'Righteousness exalts a nation. Wisdom for rulers, and for those who serve under them.',
    match: [w('kings?|king\\x27s|rulers?|ruler\\x27s|princes?|throne|nations?|officials?|governs?|servants?|masters?|master\\x27s|messengers?|ambassador|counselors|leaders?|authority|reign\\w*')],
  },
  {
    id: 'heart',
    title: 'The Heart & Emotions',
    subtitle: 'Joy, sorrow, hope & inner life',
    blend: 'Comfort Mug',
    accent: 'green',
    description:
      'Guard your heart, for from it flow the springs of life. Wisdom for joy, grief, anxiety and hope.',
    match: [w('heart|hearts|joy|joyful|glad|gladness|sorrow|sorrowful|grief|grieves?|cheerful|merry|hope|hopes|longing|desire|desires|anxiety|anxious|crushed|broken|tranquil|peace|envy|envious|jealous\\w*|soul|laughter|weep\\w*|tears|bitterness|delight\\w*|happy|content\\w*|fear|afraid|dread|terror')],
  },
  {
    id: 'plans',
    title: 'Plans & Decisions',
    subtitle: 'Guidance, steps & the future',
    blend: 'Pour-Over',
    accent: 'purple',
    description:
      'Many plans are in a person’s heart, but the LORD’s purpose will stand. Wisdom for choices and the road ahead.',
    match: [w('plans?|planned|purposes?|purposed|steps?|paths?|direct\\w*|tomorrow|future|consider\\w*|thinks?|devise\\w*|schemes?|intentions?|guidance|decisions?|lot|commit|establish\\w*|seems right|prepare\\w*|foresee\\w*|prudent sees')],
  },
  {
    id: 'life',
    title: 'Life, Death & Reward',
    subtitle: 'Consequences & what endures',
    blend: 'Last Drop',
    accent: 'gold',
    description:
      'The fountain of life, long days, the grave, and how what we sow we reap.',
    match: [w('life|live|lives|living|death|die|dies|dead|Sheol|grave|long life|length of days|years|old age|gray hair|reward\\w*|repay\\w*|recompense|reaps?|sows?|fruit|perish\\w*|cut off|endure\\w*|forever|tree of life|fountain of life|health|healing|heals?|bones')],
  },
  {
    id: 'nature',
    title: 'Lessons from Creation',
    subtitle: 'Wisdom from animals & the natural world',
    blend: 'Wild Harvest',
    accent: 'green',
    description:
      'Ants, badgers, locusts, lizards, eagles and lions: the created world as a classroom of wisdom.',
    match: [w('ants?|badgers?|locusts?|lizards?|eagles?|serpent|ship|lions?|bears?|dogs?|horses?|donkeys?|birds?|sparrow|swallow|snow|rain|clouds?|wind|north wind|sea|honeycomb|leech|ravens?|vultures?|goats?|lambs?|ox|oxen|deer|gazelle|fire|wood')],
  },
];

export const CATEGORY_MAP = Object.fromEntries(CATEGORIES.map((c) => [c.id, c]));
