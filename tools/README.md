# Making the sounds

1. Add your word to `WORDS` in `js/data.js`, fully vowelled, and use its id in a category or letter.
2. Install the voice tool and download the voice (63 MB, not kept in this repository):

   ```
   python3 -m venv venv && ./venv/bin/pip install piper-tts
   ```

   Voice files: `ar_JO-clartts-medium.onnx` and `ar_JO-clartts-medium.onnx.json` from
   https://huggingface.co/rhasspy/piper-voices/tree/main/ar/ar_JO/clartts/medium
3. Make the sound (needs Node.js and ffmpeg). Here for a word with the id `cat`:

   ```
   node tools/list_clips.js > clips.json
   ./venv/bin/python tools/make_audio.py clips.json ar_JO-clartts-medium.onnx audio --only w/cat,q/cat
   ```

`--show` prints how each text will be pronounced without making any sound.
Prefer a real voice? Record an MP3 and save it over the file, for example `audio/w/cat.mp3`.

When sounds change, raise the number in `zaatar-sounds-1` in both `sw.js` and `js/main.js`, so players get the new ones.
