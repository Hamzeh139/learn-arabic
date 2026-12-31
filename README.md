# يَلَّا زَعْتَر! · Yalla Zaatar!

**Play now: https://hamzeh139.github.io/learn-arabic/**

A free, funny game for children (about 3 to 8) to learn Arabic letters, words and animals with
Zaatar, a very hungry camel who owns four legs and only one sock.

![Yalla Zaatar](img/share.png)

## What is inside

- **28 letter lessons.** Meet the letter, see its shapes, trace it with a finger, pop its balloons, feed Zaatar.
- **35 animals** in four places. Tap once for the name, twice for a joke.
- **10 word groups:** colours, numbers, food, body, family, home, clothes, nature, things that go, greetings.
- **5 mini-games:** Balloons, Hungry Zaatar, Memory, Word builder, Who said that?
- **It remembers who is playing.** Each child picks an animal (a name is optional) and keeps their own letters, dates and stickers.
  Everything stays on the device: nothing is sent anywhere.
- **Rewards:** collect dates, buy Zaatar silly clothes, fill the sticker book.
- **Everything is spoken in Arabic,** with 534 sound files that work on every device. Each animal has its own voice.
- No ads, no accounts, no tracking. Works offline after the first visit.

Grown-ups: press and hold the gear on the home screen for settings, each child's progress and a list to hear every word.
On an iPad or iPhone, use Share, then "Add to Home Screen", and play from that icon. Safari can forget a website's saved progress after about a week without playing.

## Run it on your computer

Open `index.html` in a browser, or run `python3 -m http.server` in this folder and visit http://localhost:8000.
There is nothing to install or build.

## Change it

All letters, words, jokes and phrases are in [`js/data.js`](js/data.js).
To add a word with its sound, see [`tools/README.md`](tools/README.md). The plan behind the game is in [`PLAN.md`](PLAN.md).

## Credits

- Voices: computer-made with [VoxCPM2](https://huggingface.co/openbmb/VoxCPM2) (Apache 2.0). Every clip was checked by a listening program,
  [Cohere-Speech-Tashkeel](https://huggingface.co/NAMAA-Space/Cohere-Speech-Tashkeel-2B) (Apache 2.0).
- Real recordings from Wikimedia Commons, trimmed and evened out. The changed versions here keep the same licences:
  [cat](https://commons.wikimedia.org/wiki/File:Maullido_de_gata_hembra_joven.ogg) by George Miquilena (CC0),
  [dog](https://commons.wikimedia.org/wiki/File:Barking_of_a_dog.ogg) by Amada44 ([CC BY-SA 3.0](https://creativecommons.org/licenses/by-sa/3.0/)),
  [cow](https://commons.wikimedia.org/wiki/File:Single_Cow_Moo.ogg) and [frog](https://commons.wikimedia.org/wiki/File:Single_Frog_Croak.oga) by MichaeltheFox8621 ([CC BY-SA 4.0](https://creativecommons.org/licenses/by-sa/4.0/)),
  [rooster](https://commons.wikimedia.org/wiki/File:Small_rooster_crowing.ogg) by alys (public domain),
  [elephant](https://commons.wikimedia.org/wiki/File:Elephant_voice_-_trumpeting.ogg) by தகவலுழவன் (CC0) and
  [burp](https://commons.wikimedia.org/wiki/File:Burp.ogg) by ezwa (public domain).
- Letters: Noto Naskh Arabic and Noto Kufi Arabic, SIL Open Font License (see `fonts/`).
- Pictures of things are your device's own emoji. Zaatar is drawn in code.
