export interface Quote {
  text: string;
  by: string;
}

/**
 * The quote library. One prints each day, and none repeats until all of them have been used.
 * To add your own, copy a line and change it. Keep quotes under about 110 characters so they fit.
 */
export const QUOTES: Quote[] = [
  // Gentle
  { text: 'Only that day dawns to which we are awake.', by: 'Thoreau, Walden' },
  { text: 'The sun is but a morning star.', by: 'Thoreau, Walden' },
  {
    text: "Isn't it nice to think that tomorrow is a new day with no mistakes in it yet?",
    by: 'Anne of Green Gables',
  },
  { text: 'Hope is the thing with feathers.', by: 'Emily Dickinson' },
  { text: 'Where you tend a rose, my lad, a thistle cannot grow.', by: 'The Secret Garden' },
  { text: 'I exist as I am, that is enough.', by: 'Walt Whitman' },
  { text: 'Know your own happiness.', by: 'Sense and Sensibility' },
  { text: 'All shall be well, and all manner of thing shall be well.', by: 'Julian of Norwich' },
  { text: 'If Winter comes, can Spring be far behind?', by: 'Percy Shelley' },
  { text: 'A thing of beauty is a joy for ever.', by: 'John Keats' },
  { text: 'Little by little, the bird builds its nest.', by: 'French proverb' },
  { text: 'What do we live for, if it is not to make life less difficult to each other?', by: 'Middlemarch' },
  { text: 'Love all, trust a few, do wrong to none.', by: 'Shakespeare' },
  // Brave
  { text: 'Though she be but little, she is fierce.', by: 'Shakespeare' },
  { text: 'I am no bird; and no net ensnares me.', by: 'Jane Eyre' },
  { text: 'I am not afraid of storms, for I am learning how to sail my ship.', by: 'Little Women' },
  { text: 'My courage always rises with every attempt to intimidate me.', by: 'Pride and Prejudice' },
  { text: 'I am fearless, and therefore powerful.', by: 'Frankenstein' },
  { text: 'The true courage is in facing danger when you are afraid.', by: 'The Wizard of Oz' },
  { text: 'Courage is resistance to fear, mastery of fear, not absence of fear.', by: 'Mark Twain' },
  { text: 'I am the master of my fate, I am the captain of my soul.', by: 'W. E. Henley' },
  { text: 'We never know how high we are till we are called to rise.', by: 'Emily Dickinson' },
  { text: 'No bird soars too high, if he soars with his own wings.', by: 'William Blake' },
  { text: 'Fortune favours the bold.', by: 'Virgil' },
  // Get moving
  { text: 'To strive, to seek, to find, and not to yield.', by: 'Tennyson, Ulysses' },
  { text: 'Let us, then, be up and doing, with a heart for any fate.', by: 'Longfellow' },
  { text: 'The best way out is always through.', by: 'Robert Frost' },
  { text: 'Nothing great was ever achieved without enthusiasm.', by: 'Emerson' },
  { text: 'Trust thyself: every heart vibrates to that iron string.', by: 'Emerson' },
  { text: 'Our doubts are traitors.', by: 'Shakespeare' },
  { text: 'Fall seven times, stand up eight.', by: 'Japanese proverb' },
  { text: 'Well begun is half done.', by: 'Proverb' },
  { text: 'Simplify, simplify.', by: 'Thoreau, Walden' },
  {
    text: 'Begin at the beginning, and go on till you come to the end: then stop.',
    by: 'Alice in Wonderland',
  },
  // For the scientist
  { text: 'That brain of mine is something more than merely mortal; as time will show.', by: 'Ada Lovelace' },
  { text: 'What is now proved was once only imagined.', by: 'William Blake' },
  { text: 'If I have seen further it is by standing on the shoulders of giants.', by: 'Isaac Newton' },
  { text: 'Chance favours only the prepared mind.', by: 'Louis Pasteur' },
  // Funny
  { text: 'I like work: it fascinates me. I can sit and look at it for hours.', by: 'Three Men in a Boat' },
  {
    text: "I know not all that may be coming, but be it what it will, I'll go to it laughing.",
    by: 'Moby-Dick',
  },
  {
    text: "Why, sometimes I've believed as many as six impossible things before breakfast.",
    by: 'Lewis Carroll',
  },
  { text: 'We are all in the gutter, but some of us are looking at the stars.', by: 'Oscar Wilde' },
  { text: 'I can resist everything except temptation.', by: 'Oscar Wilde' },
  { text: 'Come, Watson, come! The game is afoot.', by: 'Sherlock Holmes' },
];
