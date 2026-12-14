# HomeTrainer contributor checklist

## Add voice clips with every exercise

In the same change as a new exercise, add prerecorded clips of its localized
name and first form tip for every trainer in both Korean and English. Repeat
this if the name or first tip changes in either language. Missing clips may
leave the app using the device voice or leave the cue unheard.

With a free, no-billing Gemini key set as `GEMINI_API_KEY` (see `env.example`;
never commit the key), run:

```sh
npm run voices -- --trainer=all --lang=all
npm run voices -- --trainer=all --lang=all --dry-run
```

Commit the new WAV files and updated manifests under `public/voices/` with the
exercise change. Before merging, check that the dry run reports `0 to go` for
every trainer and language. Play the new cues and check the wording and trainer
voice. Do not treat browser speech fallback as recorded coverage.

See [coach voice packs](docs/voice-coach.md), [voice configuration](voices.config.mjs),
and the [exercise checklist](README.md#adding-an-exercise).
