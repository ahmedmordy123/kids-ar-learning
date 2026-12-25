import asyncio
import hashlib
import json
import os
from pathlib import Path

import edge_tts

VOICE = "ar-EG-SalmaNeural"
RATE = "-4%"
PITCH = "+3Hz"

OUT_DIR = Path(__file__).resolve().parent.parent / "public" / "audio" / "eg"
OUT_DIR.mkdir(parents=True, exist_ok=True)

# Exact phrases spoken across Grade 1-3, Flashcards, Praise, Retry, and UI
PHRASES = [
    # Praise & Retry
    "برافو يا بطل!",
    "شاطر جدًا!",
    "هايل يا نجم!",
    "ممتاز! إجابة صح!",
    "الله عليك! كمل كده!",
    "قريب أوي! جرب تاني",
    "حاول مرة كمان يا بطل!",
    "فكر شوية وشوف التلميح",
    "الوقت خلص، بص على التلميح وجرب تجاوب!",
    "برافو يا بطل! كسبت 3 عملات!",
    "حاول تاني!",

    # Counting prompt (explicit Egyptian phonetic diacritics so "قدامك" sounds natural)
    (
        "عدّ الأشكال اللي قدامك، واصطاد البالونة اللي عليها الرقم الصح!",
        "عِدّ الأشكال اللّي أُدَّامَك، واصطاد البالونة اللّي عليها الرقم الصح!"
    ),

    # Duel Arena (2-player Star Blaster battle)
    "أهلًا بيكم في ساحة التحدي! مين أسرع بطل؟",
    "ضربة جامدة! كسرت درع المنافس!",
    "خلي بالك! المنافس ضرب درعك!",
    "تجميد! جمّدت المنافس تلات ثواني!",
    "اللاعب الأول هو البطل! ألف مبروك!",
    "اللاعب التاني هو البطل! ألف مبروك!",

    # Grade 1 Shapes
    "دَوَّر بالكاميرا واصطاد الكرة الحمرا!",
    "دَوَّر بالكاميرا واصطاد المكعب الأزرق!",
    "دَوَّر بالكاميرا واصطاد الهرم الأصفر!",
    "دَوَّر بالكاميرا واصطاد الأسطوانة الخضرا!",
    "دَوَّر بالكاميرا واصطاد النجمة الدهبية!",
    "دَوَّر بالكاميرا واصطاد المخروط البنفسجي!",

    # Grade 1 Arabic
    "كلمة أسد بتبدأ بحرف إيه؟",
    "كلمة بطة بتبدأ بحرف إيه؟",
    "كلمة تفاحة بتبدأ بحرف إيه؟",
    "كلمة جمل بتبدأ بحرف إيه؟",
    "كلمة سمكة بتبدأ بحرف إيه؟",
    "كلمة شمس بتبدأ بحرف إيه؟",
    "كلمة قمر بتبدأ بحرف إيه؟",
    "كلمة موزة بتبدأ بحرف إيه؟",
    "كلمة نجمة بتبدأ بحرف إيه؟",
    "كلمة وردة بتبدأ بحرف إيه؟",

    # Grade 1 English prompts
    "فين التفاحة بالإنجليزي؟ Apple",
    "فين القطة بالإنجليزي؟ Cat",
    "فين الشمس بالإنجليزي؟ Sun",
    "فين الكلب بالإنجليزي؟ Dog",
    "فين السمكة بالإنجليزي؟ Fish",
    "فين العربية بالإنجليزي؟ Car",
    "فين النجمة بالإنجليزي؟ Star",
    "فين الكتاب بالإنجليزي؟ Book",
    "فين الموزة بالإنجليزي؟ Banana",
    "فين البيت بالإنجليزي؟ House",

    # Grade 2 English prompts
    "يعني إيه أسد بالإنجليزي؟",
    "يعني إيه عصفور بالإنجليزي؟",
    "يعني إيه شجرة بالإنجليزي؟",
    "يعني إيه اللون الأحمر بالإنجليزي؟",
    "يعني إيه اللون الأزرق بالإنجليزي؟",
    "يعني إيه اللون الأخضر بالإنجليزي؟",
    "يعني إيه قلم بالإنجليزي؟",
    "يعني إيه شنطة بالإنجليزي؟",
    "يعني إيه لبن بالإنجليزي؟",
    "يعني إيه كرة بالإنجليزي؟",

    # Grade 3 Science
    "إيه هو أقرب كوكب للشمس؟",
    "أي كوكب بنسميه الكوكب الأحمر؟",
    "إيه هو المصدر الرئيسي للضوء على الأرض؟",
    "النبات بيصنع أكله في أي جزء؟",
    "لما المية تتجمد بتتحول لحالة إيه؟",
    "إيه العضو اللي بيضخ الدم في الجسم كله؟",
    "أي حيوان بيتنفس تحت المية بالخياشيم؟",
    "الأسبوع فيه كام يوم؟",

    # Grade 3 English
    "يعني إيه كبير بالإنجليزي؟",
    "يعني إيه صغير بالإنجليزي؟",
    "يعني إيه سخن بالإنجليزي؟",
    "يعني إيه بارد بالإنجليزي؟",
    "يعني إيه سريع بالإنجليزي؟",
    "يعني إيه بطيء بالإنجليزي؟",
    "يعني إيه سعيد بالإنجليزي؟",
    "يعني إيه الليل بالإنجليزي؟",

    # Flashcard facts
    "تفاحة! التفاح غني بالفيتامينات والألياف وبيساعد الجسم يفضل نشيط وصحي كل يوم!",
    "قطة! القطة حيوان أليف ذكي، تقدر تسمع أصوات خفيفة جدًا وتنام ساعات طويلة عشان تستريح.",
    "شمس! الشمس نجم ضخم بيِدّي الأرض الضوء والدفء ويساعد النباتات تكبر وتطلع الأكسجين.",
    "عربية! العربية وسيلة مواصلات لها 4 عجلات، ودايمًا لازم نربط حزام الأمان وإحنا راكبينها!",
    "بيت! البيت هو المكان الدافئ اللي بيجمع العيلة ويحمينا من الحر والبرد والمطر.",
    "نجمة! النجوم بتلمع في السماء بالليل لأنها كرات ضخمة من الغاز الساخن المضيء بعيد جدًا عننا.",

    # Victory cheers
    "برافو يا بطل! خلصت المرحلة وكسبت تلات نجوم!",
    "برافو يا بطل! خلصت المرحلة وكسبت نجمتين!",
    "برافو يا بطل! خلصت المرحلة وكسبت نجمة!",
]

# Dynamic math tokens (Egyptian spoken pronunciation)
MATH_TOKENS = {
    "plus": "زائد",
    "minus": "ناقص",
    "times": "في",
    "divide": "على",
    "eq_q": "يساوي كام؟",
    "n0": "صفر",
    "n1": "واحد",
    "n2": "اتنين",
    "n3": "تلاتة",
    "n4": "أربعة",
    "n5": "خمسة",
    "n6": "ستة",
    "n7": "سبعة",
    "n8": "تمانية",
    "n9": "تسعة",
    "n10": "عشرة",
    "n11": "حداشر",
    "n12": "اتناشر",
    "n13": "تلتاشر",
    "n14": "أربعتاشر",
    "n15": "خمستاشر",
    "n16": "ستاشر",
    "n17": "سبعتاشر",
    "n18": "تمنتاشر",
    "n19": "تسعتاشر",
    "n20": "عشرين",
}


def key_for_text(text: str) -> str:
    return "p_" + hashlib.sha1(text.encode("utf-8")).hexdigest()[:12]


FORCE_OVERWRITE = {
    "عدّ الأشكال اللي قدامك، واصطاد البالونة اللي عليها الرقم الصح!",
}


async def synth_one(sem: asyncio.Semaphore, text: str, filename: str, force: bool = False):
    path = OUT_DIR / filename
    if not force and path.exists() and path.stat().st_size > 500:
        return True
    async with sem:
        for attempt in range(3):
            try:
                comm = edge_tts.Communicate(text, voice=VOICE, rate=RATE, pitch=PITCH)
                await comm.save(str(path))
                return True
            except Exception as exc:
                if attempt == 2:
                    print(f"FAIL {filename} ({text}): {exc}")
                    return False
                await asyncio.sleep(1.0)
    return False


async def main():
    sem = asyncio.Semaphore(5)
    manifest = {"voice": VOICE, "phrases": {}, "math": {}}

    tasks = []
    for item in PHRASES:
        if isinstance(item, tuple):
            manifest_key, tts_text = item
        else:
            manifest_key, tts_text = item, item
        fname = f"{key_for_text(manifest_key)}.mp3"
        manifest["phrases"][manifest_key] = f"./audio/eg/{fname}"
        tasks.append(synth_one(sem, tts_text, fname, force=(manifest_key in FORCE_OVERWRITE)))

    for token, spoken in MATH_TOKENS.items():
        fname = f"math_{token}.mp3"
        manifest["math"][token] = f"./audio/eg/{fname}"
        tasks.append(synth_one(sem, spoken, fname))

    results = await asyncio.gather(*tasks)
    ok_count = sum(1 for r in results if r)
    manifest_path = OUT_DIR / "manifest.json"
    manifest_path.write_text(json.dumps(manifest, ensure_ascii=False, indent=2), encoding="utf-8")
    print(f"DONE: {ok_count}/{len(results)} Egyptian neural clips saved to {OUT_DIR}")


if __name__ == "__main__":
    asyncio.run(main())
