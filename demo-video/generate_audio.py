import json
import os
import re
import subprocess
import sys
import time

VOICE = "bn-BD-PradeepNeural"

SCENES = [
    (
        "scene1",
        "স্বাগতম পাড়াশেয়ারে। টেক অ্যারেনা এক্স ভাইব কোডিং চ্যালেঞ্জ সিজন ওয়ানের থিম দুই, কানেক্ট কমিউনিটিজের অধীনে তৈরি একটি স্মার্ট প্রতিবেশী শেয়ারিং প্ল্যাটফর্ম।"
    ),
    (
        "scene2",
        "শহরের প্রতিটি বাসায় ড্রিল মেশিন, গ্লুকোমিটার বা ফোল্ডিং চেয়ারের মতো জিনিস শুধু এক দুই দিনের জন্য কেনা হয়, যা টাকা ও পরিবেশের অপচয় ঘটায়। পাড়াশেয়ার পাড়ার বাসিন্দা, স্থানীয় মিস্ত্রি এবং কমিউনিটি অ্যাডমিনদের একসাথে যুক্ত করে।"
    ),
    (
        "scene3",
        "নিরাপত্তার জন্য রয়েছে এনআইডি ও ফোন ওটিপি ভেরিফিকেশন এবং তিনটি ট্রাস্ট টিয়ার। নতুন ইউজার দেড় হাজার টাকা পর্যন্ত ধার নিতে পারেন, তিনবার সময়মতো ফেরত দিলে অটোমেটিক টিয়ার দুই দশ হাজার টাকা এবং স্কোর নব্বই প্লাস হলে টিয়ার তিন আনলক হয়। হস্তান্তরে থাকে চার ডিজিটের হ্যান্ডওভার ওটিপি।"
    ),
    (
        "scene4",
        "লগইন করলেই সরাসরি আমার প্যানেল ড্যাশবোর্ডে চলে যায়। এখান থেকে ধারের অনুরোধ, ওটিপি যাচাই ও নিজস্ব পোস্ট দেখা যায়। প্রয়োজন বোর্ডে ছবি আপলোড ও এডিট করা যায়, আর রিপেয়ার হাবে যাচাইকৃত মিস্ত্রি বুক করা যায়।"
    ),
    (
        "scene5",
        "প্রতিযোগিতার নিয়ম অনুযায়ী স্বচ্ছতা: আমাদের লগইন, বুকিং, টিয়ার আপগ্রেড, প্রয়োজন বোর্ড, রিপেয়ার হাব, বাংলা ইংরেজি ও ডার্ক মোড পুরোপুরি সচল। তবে স্মার্ট টুল ম্যাচ ফিচারটি কামিং সুন, এবং নোশন সিঙ্ক ও এসএমএস গেটওয়ে লোকাল ডেমো মোডে চলে।"
    ),
    (
        "scene6",
        "পাড়াশেয়ার এখন লাইভ আছে parashare.vercel.app ঠিকানায়। জাজদের পরীক্ষার জন্য দুটি ডেমো অ্যাকাউন্ট ও সম্পূর্ণ সোর্স কোড গিটহাবে দেওয়া আছে। ধন্যবাদ।"
    ),
]


def parse_srt_duration_sec(srt_text: str) -> float:
    matches = re.findall(r"(\d{2}):(\d{2}):(\d{2})[.,](\d{3})", srt_text)
    if not matches:
        return 7.0
    h, m, s, ms = map(int, matches[-1])
    return h * 3600 + m * 60 + s + ms / 1000.0


def main():
    out_dir = os.path.join(os.path.dirname(__file__), "public", "audio")
    os.makedirs(out_dir, exist_ok=True)
    durations = {}

    for name, text in SCENES:
        txt_path = os.path.join(out_dir, f"{name}.txt")
        mp3_path = os.path.join(out_dir, f"{name}.mp3")
        srt_path = os.path.join(out_dir, f"{name}.srt")
        with open(txt_path, "w", encoding="utf-8") as tf:
            tf.write(text)
        if not (os.path.exists(mp3_path) and os.path.exists(srt_path) and os.path.getsize(mp3_path) > 1000):
            for attempt in range(5):
                try:
                    subprocess.run(
                        [
                            sys.executable,
                            "-m",
                            "edge_tts",
                            "--voice",
                            VOICE,
                            "--file",
                            txt_path,
                            "--write-media",
                            mp3_path,
                            "--write-subtitles",
                            srt_path,
                        ],
                        check=True,
                    )
                    break
                except subprocess.CalledProcessError:
                    if attempt == 4:
                        raise
                    time.sleep(4.0)
            time.sleep(2.5)
        with open(srt_path, "r", encoding="utf-8") as sf:
            srt = sf.read()
        dur_sec = parse_srt_duration_sec(srt)
        frames = max(120, int((dur_sec + 0.8) * 30))
        durations[name] = frames
        print(f"{name}: {dur_sec:.2f}s -> {frames} frames")

    durations_path = os.path.join(os.path.dirname(__file__), "src", "durations.json")
    with open(durations_path, "w", encoding="utf-8") as df:
        json.dump(durations, df, indent=2)
    print("Total frames:", sum(durations.values()))


if __name__ == "__main__":
    main()
