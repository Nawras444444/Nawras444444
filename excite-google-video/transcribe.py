# Word-level timestamps for the voice-over (whisper medium, Arabic).
import json, sys, whisper
m = whisper.load_model(sys.argv[2] if len(sys.argv) > 2 else 'medium')
r = m.transcribe(sys.argv[1], language='ar', word_timestamps=True, condition_on_previous_text=False)
words = [{'w': w['word'].strip(), 's': round(w['start'], 2), 'e': round(w['end'], 2)} for seg in r['segments'] for w in seg['words']]
json.dump({'text': r['text'], 'words': words}, open('assets/words.json', 'w'), ensure_ascii=False, indent=0)
print(r['text'])
