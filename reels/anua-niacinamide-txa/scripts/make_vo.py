# يولّد الفويس أوفر بصوت مصري (Microsoft Edge neural) لكل مشهد
# التشغيل: pip install edge-tts  ثم  python make_vo.py segments.json out_folder
import asyncio, json, os, sys
import edge_tts

async def main(seg_path, out_dir):
    cfg = json.load(open(seg_path, encoding="utf-8"))
    os.makedirs(out_dir, exist_ok=True)
    for sid, text in cfg["segments"].items():
        path = os.path.join(out_dir, f"{sid}.mp3")
        await edge_tts.Communicate(text, cfg["voice"], rate=cfg.get("rate", "+0%")).save(path)
        print("ok", path)

asyncio.run(main(sys.argv[1], sys.argv[2]))
