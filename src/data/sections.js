// Section headings for the chapter view: chapter -> [[startVerse, heading], ...]
export const SECTIONS = {
  1: [[1, 'The Purpose of Proverbs'], [8, 'Listen to Your Parents'], [10, 'Do Not Walk with Sinners'], [20, 'Wisdom Calls Aloud']],
  2: [[1, 'The Value of Wisdom'], [16, 'Protection from the Adulteress'], [20, 'Walk in the Way of the Good']],
  3: [[1, 'Trust in the LORD'], [13, 'The Blessings of Wisdom'], [27, 'Do Good to Your Neighbor']],
  4: [[1, 'A Father’s Instruction'], [10, 'Two Paths'], [20, 'Guard Your Heart']],
  5: [[1, 'Warning Against Adultery'], [15, 'Rejoice in the Wife of Your Youth']],
  6: [[1, 'Free Yourself from Debt'], [6, 'Learn from the Ant'], [12, 'The Worthless Person'], [16, 'Seven Things the LORD Hates'], [20, 'Warning Against Adultery']],
  7: [[1, 'Keep My Words'], [6, 'The Young Man and the Adulteress'], [24, 'Her House Is the Way to Sheol']],
  8: [[1, 'Wisdom’s Call'], [22, 'Wisdom at Creation'], [32, 'Blessed Are Those Who Listen']],
  9: [[1, 'Wisdom’s Feast'], [7, 'The Mocker and the Wise'], [13, 'The Woman of Folly']],
  10: [[1, 'The Proverbs of Solomon']],
  16: [[1, 'The LORD Directs Our Steps'], [10, 'Wisdom for Kings'], [16, 'Better Than Gold']],
  22: [[1, 'Proverbs of Solomon (continued)'], [17, 'The Words of the Wise']],
  23: [
    [1, 'Dining with a Ruler'], [4, 'Do Not Wear Yourself Out to Be Rich'], [6, 'The Stingy Host'],
    [10, 'Ancient Boundaries'], [12, 'Correction and a Wise Heart'], [17, 'Do Not Envy Sinners'],
    [19, 'Gluttons and Drunkards'], [22, 'Listen to Your Father and Mother'], [26, 'My Son, Give Me Your Heart'],
    [29, 'Who Has Woe?'],
  ],
  24: [
    [1, 'Do Not Envy the Wicked'], [3, 'By Wisdom a House Is Built'], [10, 'Rescue the Perishing'],
    [13, 'Wisdom Is Sweet as Honey'], [15, 'The Righteous Rise Again'], [17, 'When Your Enemy Falls'],
    [23, 'More Sayings of the Wise'], [30, 'The Field of the Sluggard'],
  ],
  25: [[1, 'More Proverbs of Solomon'], [2, 'Before Kings'], [8, 'Settling Disputes'], [11, 'A Word Fitly Spoken']],
  26: [[1, 'About Fools'], [13, 'The Sluggard'], [17, 'Meddling, Strife and Deceit']],
  27: [[23, 'Know Well Your Flocks']],
  30: [
    [1, 'The Words of Agur'], [7, 'Two Things I Ask'], [10, 'Sayings of Agur'], [15, 'Never Satisfied'],
    [18, 'Too Wonderful for Me'], [21, 'What the Earth Cannot Bear'], [24, 'Small but Exceedingly Wise'],
    [29, 'Stately in Their Stride'], [32, 'If You Have Been Foolish'],
  ],
  31: [[1, 'The Words of King Lemuel'], [10, 'The Worthy Woman']],
};

// In the collection chapters, add an unlabeled break where the topic shifts:
// a verse sharing no category with the previous one, at least 3 verses after
// the last break.
const AUTO = new Set([10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 25, 26, 27, 28, 29]);

export function sectionBreaks(chapter, verses) {
  const headings = new Map(SECTIONS[chapter] || []);
  const breaks = new Map(); // verse -> heading string ('' = unlabeled break)
  let last = 1;
  verses.forEach((v, i) => {
    if (headings.has(v.v)) {
      breaks.set(v.v, headings.get(v.v));
      last = v.v;
      return;
    }
    if (!AUTO.has(chapter) || i === 0) return;
    // Stay inside labeled sections that are short passages.
    const prev = verses[i - 1];
    const shares = v.cats.some((c) => prev.cats.includes(c));
    if (!shares && v.v - last >= 3) {
      breaks.set(v.v, '');
      last = v.v;
    }
  });
  return breaks;
}
