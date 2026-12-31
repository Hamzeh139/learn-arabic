# Making the sounds

1. Add your word to `WORDS` in `js/data.js`, fully vowelled, and use its id in a category or letter.
2. Install the voice tools. You need an NVIDIA graphics card with 8 GB, Node.js, ffmpeg and about 16 GB of free space:

   ```
   python3 -m venv venv
   ./venv/bin/pip install torch torchaudio transformers accelerate einops inflect addict wetext pydantic tqdm simplejson sortedcontainers soundfile librosa safetensors sentencepiece huggingface-hub argbind
   ./venv/bin/pip install --no-deps voxcpm==2.0.3
   ./venv/bin/hf download openbmb/VoxCPM2 --local-dir models/voice
   ./venv/bin/hf download NAMAA-Space/Cohere-Speech-Tashkeel-2B --local-dir models/ear
   ```
3. Make the sound. Here for a word with the id `cat`:

   ```
   node tools/list_clips.js > clips.json
   ./venv/bin/python tools/make_audio.py clips.json --models models --work takes --only w/cat,q/cat
   ```

It records each line a few times, listens to every take, records the unclear ones again, and keeps the best.
At the end it lists the clips it is not sure about, so you can listen to those yourself.
The two voices are copied from the short samples in `tools/voices/`. Replace a sample to change the voice.

Prefer a real voice? Record an MP3 and save it over the file, for example `audio/w/cat.mp3`.

When sounds change, raise the number in `?v=2` in `js/audio.js`, and in `zaatar-sounds-2` in both `sw.js` and `js/main.js`, so players get the new ones.
