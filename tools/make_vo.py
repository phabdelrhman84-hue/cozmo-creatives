"""يولّد الفويس أوفر لكل مشهد في ريل، وبعدين يقص السكتات.

الاستخدام:  python tools/make_vo.py reels/<اسم-الريل>/scripts/segments.json reels/<اسم-الريل>/public/vo

المحرك بيتحدد لوحده:
- ElevenLabs: لو segments.json فيه "elevenlabs": {"voice_id": "..."} والمتغير ELEVENLABS_API_KEY موجود
- edge-tts (Microsoft، ببلاش): في أي حالة تانية، بالصوت المكتوب في "voice"

مثال segments.json:
{
  "voice": "ar-EG-SalmaNeural",          # احتياطي لو ElevenLabs مش متاح
  "rate": "+5%",
  "elevenlabs": {
    "voice_id": "XXXXXXXXXXXXXXXXXXXX",   # من Voice Library ← الصوت ← Copy voice ID
    "model_id": "eleven_multilingual_v2",
    "stability": 0.45,
    "similarity_boost": 0.8,
    "style": 0.25
  },
  "tempo": 1.0,                           # تسريع بعد التوليد (اختياري)
  "segments": { "hook-a": "...", "cta": "..." }
}
"""
import asyncio
import json
import os
import subprocess
import sys
import urllib.error
import urllib.request

TRIM = (
    "silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.03,"
    "silenceremove=stop_periods=-1:stop_duration=0.22:stop_threshold=-45dB:stop_silence=0.18,"
    "areverse,silenceremove=start_periods=1:start_threshold=-45dB:start_silence=0.05,areverse"
)


def eleven(text: str, cfg: dict, key: str, path: str) -> None:
    body = {
        "text": text,
        "model_id": cfg.get("model_id", "eleven_multilingual_v2"),
        "voice_settings": {
            "stability": cfg.get("stability", 0.45),
            "similarity_boost": cfg.get("similarity_boost", 0.8),
            "style": cfg.get("style", 0.25),
            "use_speaker_boost": True,
        },
    }
    if cfg.get("language_code"):
        body["language_code"] = cfg["language_code"]
    req = urllib.request.Request(
        f"https://api.elevenlabs.io/v1/text-to-speech/{cfg['voice_id']}?output_format=mp3_44100_128",
        data=json.dumps(body).encode("utf-8"),
        headers={"xi-api-key": key, "Content-Type": "application/json", "Accept": "audio/mpeg"},
        method="POST",
    )
    try:
        with urllib.request.urlopen(req, timeout=120) as r, open(path, "wb") as f:
            f.write(r.read())
    except urllib.error.HTTPError as e:
        detail = e.read().decode("utf-8", "replace")[:400]
        sys.exit(f"ElevenLabs error {e.code}: {detail}")


async def edge(text: str, voice: str, rate: str, path: str) -> None:
    import edge_tts

    await edge_tts.Communicate(text, voice, rate=rate).save(path)


def trim_and_tempo(path: str, tempo: float) -> None:
    af = TRIM + (f",atempo={tempo}" if abs(tempo - 1.0) > 1e-3 else "")
    tmp = path[:-4] + ".tmp.mp3"
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", path, "-af", af, tmp], check=True)
    os.replace(tmp, path)


def main(seg_path: str, out_dir: str) -> None:
    with open(seg_path, encoding="utf-8") as f:
        cfg = json.load(f)
    os.makedirs(out_dir, exist_ok=True)
    key = os.environ.get("ELEVENLABS_API_KEY", "").strip()
    el = cfg.get("elevenlabs") or {}
    use_eleven = bool(key and el.get("voice_id"))
    tempo = float(cfg.get("tempo", 1.0 if use_eleven else 1.08))
    print("engine:", "ElevenLabs" if use_eleven else f"edge-tts ({cfg.get('voice')})", "| tempo:", tempo)
    if el.get("voice_id") and not key:
        print("::warning::segments.json فيه ElevenLabs بس ELEVENLABS_API_KEY مش موجود، فهيستخدم edge-tts")

    for sid, text in cfg["segments"].items():
        path = os.path.join(out_dir, f"{sid}.mp3")
        if use_eleven:
            eleven(text, el, key, path)
        else:
            asyncio.run(edge(text, cfg.get("voice", "ar-EG-SalmaNeural"), cfg.get("rate", "+0%"), path))
        trim_and_tempo(path, tempo)
        print("ok", path)


if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
