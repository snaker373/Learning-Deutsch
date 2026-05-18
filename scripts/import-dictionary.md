# Расширение словаря до 10 000+ слов

Текущая seed-база (`backend/src/main/resources/data/words.json`) содержит ~350
тщательно подобранных слов с примерами, артиклями, формами глаголов, темами
и частотностью. Этого хватает для отличного демо.

Если хочешь масштабировать до 10–100k слов — **не скрапь woerter.ru** (нарушение ToS).
Вот легальные источники с открытыми лицензиями.

## Открытые источники

| Источник | Лицензия | Слов | Что есть |
|---|---|---|---|
| [Goethe-Zertifikat A1/A2/B1 wordlists](https://www.goethe.de/) | Публичные PDF | ~4 400 | Уровень CEFR |
| [Wiktionary German Frequency lists](https://en.wiktionary.org/wiki/Wiktionary:Frequency_lists#German) | CC-BY-SA | 10–100k | Лемма + частота |
| [Leipzig Corpora](https://wortschatz.uni-leipzig.de/de/download) | CC-BY | ~1M | Леммы, частота, примеры |
| [FreeDict de-ru](https://freedict.org/freedict-database.html) | GPL | ~80k | Немецко-русские пары |
| [Tatoeba](https://tatoeba.org/) | CC-BY 2.0 | ~миллион | Параллельные предложения |

## Как импортировать

JSON формат, который понимает `WordSeedLoader`:

```json
{
  "lemma": "Haus",
  "article": "das",
  "pos": "NOUN",
  "level": "A1",
  "translation": "дом",
  "plural": "Häuser",
  "forms": null,
  "frequency": 80,
  "example": "Das Haus ist neu.",
  "exampleRu": "Дом новый.",
  "topic": "home"
}
```

### Пример скрипта (Python)

```python
# pip install requests pandas
import json, csv, requests

# Скачиваем Leipzig top 10k
url = "https://wortschatz.uni-leipzig.de/de/download/German"
# (или скачай файл вручную и положи рядом)

words = []
with open("deu_news_2023_10K-words.txt", encoding="utf-8") as f:
    next(f)  # header
    for line in f:
        rank, lemma, freq = line.strip().split("\t")
        # Грубое определение уровня по рангу
        rank = int(rank)
        if   rank < 500:    level = "A1"
        elif rank < 1500:   level = "A2"
        elif rank < 3000:   level = "B1"
        elif rank < 6000:   level = "B2"
        elif rank < 10000:  level = "C1"
        else:               level = "C2"

        # POS-теггинг — через spacy (de_core_news_sm) или прямо в Leipzig API
        # Здесь упрощённо: только леммы
        words.append({
            "lemma": lemma,
            "pos": "NOUN" if lemma[0].isupper() else "VERB",  # эвристика
            "level": level,
            "translation": "",  # заполнить через DeepL / FreeDict
            "frequency": rank,
            "example": "",     # заполнить через Tatoeba API
            "topic": None
        })

with open("words.json", "w", encoding="utf-8") as f:
    json.dump(words, f, ensure_ascii=False, indent=2)
```

### Перевод и примеры

Для качественных переводов и примеров рекомендуется один из:

1. **DeepL API** (500k символов/мес бесплатно, [deepl.com/pro-api](https://www.deepl.com/pro-api))
2. **FreeDict** (офлайн, но скудные переводы)
3. **OpenAI GPT-4o-mini** (`~$0.15 за 1M токенов`) — лучший вариант для контекстных
   переводов и примеров. Можно сделать batch-обработку.

Пример промпта для batch-перевода:

```python
prompt = f"""Для немецкого слова '{lemma}' (часть речи: {pos}) дай:
1. Русский перевод (1-3 синонима через запятую)
2. Артикль если существительное (der/die/das)
3. Множественное число для существительных
4. Основные формы для глаголов (Präsens 3sg, Präteritum, Perfekt)
5. Простой пример на немецком A1/A2 уровня
6. Перевод примера на русский
7. Тему из списка: family, food, work, travel, home...

Ответь JSON в один объект."""
```

### Загрузка в БД

После того как `words.json` готов:

```bash
# 1. Положи JSON в backend/src/main/resources/data/words.json (заменив старый)
cp words.json Learning-Deutsch/backend/src/main/resources/data/words.json

# 2. Очисти БД (это снова запустит seed на старте)
docker compose exec postgres psql -U ld_user -d learning_deutsch -c "TRUNCATE words;"

# 3. Перезапусти backend
docker compose restart backend
```

`WordSeedLoader` найдёт пустую таблицу и заполнит её из JSON. Для 10k слов это
займёт ~5 секунд, для 100k — ~1 минуту.

### Альтернатива: COPY напрямую в Postgres

Для очень больших объёмов (>50k) быстрее через `COPY`:

```sql
\COPY words(lemma, article, pos, level, translation, plural, forms, frequency, example, example_ru, topic)
FROM 'words.csv' DELIMITER ',' CSV HEADER ENCODING 'UTF8';
```

UUID для `id` сгенерится автоматически (`@GeneratedValue` совместим с `gen_random_uuid()`).

## Юридическое замечание

⚠️ **Не скрапь:** woerter.ru, dict.cc (без API-ключа), reverso, linguee — у всех
есть ToS, запрещающий автоматический сбор. Это юридический риск + блокировки IP.

✅ **Можно:** Wiktionary, Tatoeba, Leipzig, DeepL API, OpenAI API, FreeDict — у
всех явные открытые лицензии или легальные API.
