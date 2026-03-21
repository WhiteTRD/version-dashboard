---
name: prepare-article
description: Парсить статті з airwar.ru для каналу Grand Archive. Фільтрує CSV (не покриті літаки, 15+ фото, до 50000 символів), витягує чистий текст з абзацами та завантажує фото літаків. Використовуй коли потрібно підготувати матеріал для нового відео.
---

# Prepare Article — Grand Archive Pipeline

Скіл підготовки матеріалів для відео на каналі The Grand Archive.

## Що робить

1. Читає CSV з airwar.ru статтями (`C:\Users\vanya\OneDrive\Desktop\youtube\video\18k-0-1960.csv`)
2. Фільтрує: виключає вже покриті літаки (з `data/catalog-the-grand-archive.json`)
3. Перевіряє кожну сторінку: потрібно 15+ фото літаків
4. Відсіює статті з більше 50000 символів
5. Для кожної підходящої статті:
   - Парсить чистий текст з правильними абзацами → `output/<slug>/article.txt`
   - Завантажує повнорозмірні фото літаків (без іконок, без кольорових схем, без креслень) → `output/<slug>/photos/`

## Як запускати

### Dry-run (перевірити фільтр, нічого не завантажувати):
```bash
cd "C:/Users/vanya/OneDrive/Desktop/Version"
PYTHONIOENCODING=utf-8 python3 scripts/prepare_articles.py --dry-run --limit=10
```

### Підготувати N статей:
```bash
cd "C:/Users/vanya/OneDrive/Desktop/Version"
PYTHONIOENCODING=utf-8 python3 scripts/prepare_articles.py --limit=5
```

### Спарсити одну конкретну статтю:
```bash
cd "C:/Users/vanya/OneDrive/Desktop/Version"
python3 scripts/parse_airwar.py "http://www.airwar.ru/enc/fww2/p40b.html" output/p40b
```

## Аргумент $ARGUMENTS

Якщо користувач передає аргумент:
- Число (наприклад `5`) → запусти з `--limit=5`
- `dry` або `dry-run` → запусти з `--dry-run --limit=10`
- URL airwar.ru → запусти parse_airwar.py на цю конкретну URL
- Назва літака → знайди його в CSV та спарси

## Результат

Після виконання повідом:
- Скільки статей пройшло фільтр
- Для кожної: назва літака, кількість символів, кількість фото
- Шлях до output директорії

## Файли скрипту

- `scripts/prepare_articles.py` — основний пайплайн (фільтрація + парсинг)
- `scripts/parse_airwar.py` — парсер однієї статті airwar.ru
- `data/catalog-the-grand-archive.json` — каталог вже покритих літаків
