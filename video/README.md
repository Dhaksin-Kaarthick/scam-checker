# Ruko demo video

The source of [docs/ruko-demo.mp4](../docs/ruko-demo.mp4), made with [HyperFrames](https://hyperframes.heygen.com).

- `index.html` is the whole video: layout, timing and motion.
- `assets/` holds the recordings of the live app, the Sarvam Bulbul voices, the music and Ruko's fonts (Baloo and Mukta by Ek Type, SIL Open Font License).
- `music.mjs` generates the original music and sound effects: `node music.mjs music.wav`. `assets/music.m4a` is the same track, made smaller.

Run `npm run dev` to preview it, or `npm run render` to make the video.
