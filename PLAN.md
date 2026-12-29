# يَلَّا زَعْتَر! · Yalla Zaatar!

The plan for a funny Arabic learning game for children aged about 3 to 8.

## The idea

**Zaatar (زَعْتَر)** is a goofy camel with buck teeth and a big appetite. He is always hungry,
he burps, he sneezes, and he owns four legs but only one sock. The child helps him cross the
desert by learning Arabic letters and words.

Children come back for Zaatar. The Arabic comes along for the ride.

## Rules the game follows

1. **Everything speaks.** A child who cannot read yet can play alone. Every letter, word and
   question is spoken in Arabic, with real sound files that work on every device.
2. **Mistakes are funny, never sad.** No red crosses, no lost lives, no timers. A wrong balloon
   farts away across the sky, and Zaatar spits out the wrong food. Then you try again.
3. **Nothing is locked.** A glowing letter shows what to do next, but any letter can be opened.
4. **Big fingers welcome.** Large buttons, one thing to do at a time.
5. **Safe for children.** No ads, no accounts, no tracking, no outside links in the play area.
   Progress stays on the device.
6. **Works anywhere.** Phone, tablet or computer, and offline after the first visit.

## The world

| Place | What the child does |
| --- | --- |
| **The letter caravan** (الْحُرُوف) | 28 letters, each a two-minute lesson |
| **The animals** (الْحَيَوَانَات) | Farm, wild and sea. Tap an animal to hear its name and its silly line |
| **The word market** (الْكَلِمَات) | Colours, numbers, food, body, family, home, clothes, nature, vehicles, greetings |
| **The game tent** (الْأَلْعَاب) | Five mini-games that mix everything learned |
| **Zaatar's wardrobe** (الْخِزَانَة) | Spend dates on hats, glasses and a moustache. Sticker book |

## A letter lesson

1. **Meet it.** The letter has googly eyes. Poke it and it says its name. Three words with pictures.
2. **Its costumes.** Arabic letters change shape at the start, middle and end of a word. In the
   game, letters "hold hands" with their neighbours, and six shy letters never hold the next hand.
3. **Write it.** Zaatar shows the stroke, then the child traces it with a finger.
4. **Pop it.** Pop only the balloons that carry the letter.
5. **Feed Zaatar.** Which picture starts with this letter? Zaatar eats it. Even if it is a house.

Reward: dates to spend, and a sticker for the sticker book.

## The mini-games

- **Balloons:** hear a letter, pop it.
- **Memory:** match each picture to its written word.
- **Hungry Zaatar:** he asks for a food in Arabic, the child feeds him.
- **Word builder:** put the letters in order, then watch them join hands.
- **Who said that?** Hear a silly animal sound, find the animal.

## How it is made

- Plain HTML, CSS and JavaScript. Nothing to install or build, so GitHub Pages can host it for free.
- All letters, words and jokes live in `js/data.js`. Adding a word means adding one line there and
  running the sound script in `tools/`.
- The camel is hand-drawn in code (SVG), so he can chew, blink, change colour and wear hats.

## For grown-ups

Hold the gear button for two seconds to open the parents' corner: English help on or off, sound
effects on or off, progress, a list to hear every word, and a reset.
