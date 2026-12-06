# EBC Media Team Wrapped 2026

A full-screen, WhatsApp Status inspired story experience built with HTML, CSS and vanilla JavaScript.

## Run it
Open `index.html` in a modern browser, or run a local server from this folder:

```bash
python -m http.server 8000
```

Then visit `http://localhost:8000`.

## Experience
- Full-screen story slides with tap buttons, keyboard navigation and swipe navigation.
- Rounded controls and colourful Christmas inspired visual styling.
- Personal member lookup with message rank, share of group messages, emoji count and voice note count.
- Personal Wrapped card download as PNG and copyable stats.
- Playful awards based on the supplied WhatsApp text export.
- Original festive instrumental notes generated locally using Web Audio after the user starts the experience. No third party song recording is embedded.

## Data notes
The supplied export contains 2,844 authored messages across 22 distinct WhatsApp display names, from 28 August 2025 to 5 December 2026. Names are kept exactly as exported, so different spellings or capitalisations remain separate entries.

Emoji counts count emoji characters typed in message bodies. WhatsApp reaction events are not present in this text export, so reaction counts cannot be calculated from this file. Voice note counts use exported PTT and OPUS attachment markers. Sweet talk is a playful keyword match for a small set of affectionate and appreciation phrases, not a judgement about anyone.

All award categories and winners are calculated from the export. Some labels are humorous interpretations of the counts.
