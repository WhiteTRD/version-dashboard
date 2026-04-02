"""
Grand Archive — Article Preparation Pipeline (Skill: Prepare Files)

Reads CSV with airwar.ru articles, filters by:
  1. Not already covered (cross-reference with catalog)
  2. Has 15+ photos on the page
  3. Article text <= 50000 chars

For each qualifying article: parses text + downloads photos.

Usage: python prepare_articles.py [--limit N] [--dry-run]
"""

import csv
import json
import os
import sys
import re
import urllib.request

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJECT_DIR = os.path.dirname(SCRIPT_DIR)
DATA_DIR = os.path.join(PROJECT_DIR, "data")
OUTPUT_DIR = r"C:\Users\vanya\OneDrive\Desktop\youtube\video\all video\NEW"

CSV_PATH = r"C:\Users\vanya\OneDrive\Desktop\youtube\video\18k-0-1960.csv"
CATALOG_PATH = os.path.join(DATA_DIR, "catalog-the-grand-archive.json")

HEADERS = {"User-Agent": "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36"}
MAX_CHARS = 50000
MIN_PHOTOS = 15


def fetch(url, binary=False):
    req = urllib.request.Request(url, headers=HEADERS)
    with urllib.request.urlopen(req, timeout=30) as resp:
        data = resp.read()
        if binary:
            return data
        return data.decode("windows-1251", errors="replace")


def load_covered_aircraft():
    """Load list of already-covered aircraft from catalog."""
    if not os.path.exists(CATALOG_PATH):
        return set()
    with open(CATALOG_PATH, "r", encoding="utf-8") as f:
        catalog = json.load(f)
    names = set()
    for entry in catalog.get("aircraft_covered", []):
        name = entry["aircraft"].lower()
        names.add(name)
        # Also add common short forms
        for part in name.split("/"):
            names.add(part.strip().lower())
    return names


def extract_aircraft_name(title):
    """Extract aircraft name from airwar.ru page title."""
    # Title format: "Уголок неба ¦ Aircraft Name"
    if "¦" in title:
        return title.split("¦", 1)[1].strip()
    return title.strip()


def normalize_name(name):
    """Normalize aircraft name for comparison (Unicode fractions, punctuation)."""
    import unicodedata
    # Replace Unicode fractions with decimal forms (before removing dots)
    fraction_map = {"½": ".5", "⅓": ".33", "¼": ".25", "¾": ".75"}
    for frac, repl in fraction_map.items():
        name = name.replace(frac, repl)
    # Normalize unicode (accents etc)
    name = unicodedata.normalize("NFKD", name)
    # Remove punctuation variations: dashes become spaces
    for ch in "-/":
        name = name.replace(ch, " ")
    # Collapse whitespace
    return " ".join(name.lower().split())


def is_already_covered(aircraft_name, covered):
    """Check if this aircraft was already covered on the channel."""
    name_norm = normalize_name(aircraft_name)
    for covered_name in covered:
        covered_norm = normalize_name(covered_name)
        if covered_norm in name_norm or name_norm in covered_norm:
            return True
    return False


def count_photos_on_page(html):
    """Count aircraft photos on the page (JPGs from /idop/, excluding color schemes)."""
    imgs = re.findall(r'src="([^"]+)"', html, re.I)
    count = 0
    seen = set()
    for src in imgs:
        if "/nd/" in src or "flags_small" in src:
            continue
        if any(x in src for x in ["cdn", "luxcdn", "acint", "adlook", "hotlog", "yandex", "sape", "google"]):
            continue
        if not src.endswith(".jpg"):
            continue
        if "/idop/" not in src and "/image/i/" not in src:
            continue
        basename = src.split("/")[-1]
        if re.search(r"-c\d", basename):
            continue
        full_src = src.replace("_small", "")
        if full_src not in seen:
            seen.add(full_src)
            count += 1
    return count


def load_csv():
    """Load and parse the CSV file."""
    rows = []
    with open(CSV_PATH, encoding="utf-8") as f:
        reader = csv.DictReader(f)
        for r in reader:
            url = r.get("url", "").strip()
            if not url:
                continue
            try:
                chars = int(r.get("num_chars_nospace", "0").strip())
            except ValueError:
                continue
            title = r.get("title", "").strip()
            year = r.get("year", "").strip()
            rows.append({
                "url": url,
                "chars": chars,
                "title": title,
                "year": year,
                "aircraft": extract_aircraft_name(title),
            })
    return rows


def main():
    limit = None
    dry_run = False
    candidates_mode = False
    urls_file = None
    for arg in sys.argv[1:]:
        if arg == "--dry-run":
            dry_run = True
        elif arg == "--candidates":
            candidates_mode = True
        elif arg.startswith("--urls="):
            urls_file = arg.split("=", 1)[1]
        elif arg.startswith("--limit"):
            limit = int(arg.split("=")[1]) if "=" in arg else int(sys.argv[sys.argv.index(arg) + 1])

    print("=" * 60)
    print("GRAND ARCHIVE — Article Preparation Pipeline")
    print("=" * 60)

    # Load data
    rows = load_csv()
    print(f"CSV loaded: {len(rows)} articles")

    # Step 1: Filter by chars <= MAX_CHARS
    candidates = [r for r in rows if r["chars"] <= MAX_CHARS]
    print(f"Under {MAX_CHARS} chars: {len(candidates)}")

    # --candidates mode: output list for AI review (no Python matching)
    if candidates_mode:
        covered = load_covered_aircraft()
        print(f"\n--- CANDIDATES FOR AI REVIEW ---")
        print(f"Total: {len(candidates)} (under {MAX_CHARS} chars)")
        print(f"Already covered in catalog: {len(covered)} aircraft")
        print(f"\nCandidate aircraft names:")
        for i, r in enumerate(candidates):
            if limit and i >= limit:
                break
            print(f"  {i+1}. {r['aircraft']} | {r['chars']} chars | {r['year']} | {r['url']}")
        return

    # --urls mode: process specific URLs (pre-filtered by AI)
    if urls_file:
        with open(urls_file, "r", encoding="utf-8") as f:
            target_urls = set(line.strip() for line in f if line.strip())
        not_covered = [r for r in candidates if r["url"] in target_urls]
        print(f"Processing {len(not_covered)} pre-approved articles from {urls_file}")
    else:
        # Fallback: basic Python matching
        covered = load_covered_aircraft()
        print(f"Already covered (basic match): {len(covered)} aircraft")
        not_covered = [r for r in candidates if not is_already_covered(r["aircraft"], covered)]
        print(f"Not yet covered: {len(not_covered)}")

    # Step 3: Check each page for photos (requires fetching)
    print(f"\nChecking pages for {MIN_PHOTOS}+ photos...")
    qualified = []

    for i, row in enumerate(not_covered):
        if limit and len(qualified) >= limit:
            break

        try:
            html = fetch(row["url"])
            photo_count = count_photos_on_page(html)
            status = "OK" if photo_count >= MIN_PHOTOS else "SKIP"
            print(f"  [{i+1}/{len(not_covered)}] {status} {row['aircraft']}: {photo_count} photos, {row['chars']} chars")

            if photo_count >= MIN_PHOTOS:
                row["photo_count"] = photo_count
                row["html"] = html
                qualified.append(row)
        except Exception as e:
            print(f"  [{i+1}/{len(not_covered)}] ERROR {row['aircraft']}: {e}")
            continue

    print(f"\nQualified articles: {len(qualified)}")

    if dry_run:
        print("\n--- DRY RUN: Would process ---")
        for r in qualified:
            print(f"  {r['aircraft']} | {r['chars']} chars | {r['photo_count']} photos | {r['url']}")
        return

    # Step 4: Parse and download each qualified article
    # Import parser functions
    sys.path.insert(0, SCRIPT_DIR)
    from parse_airwar import extract_text, extract_images, download_photos

    os.makedirs(OUTPUT_DIR, exist_ok=True)

    # Save qualified list as JSON
    queue_path = os.path.join(OUTPUT_DIR, "queue.json")
    queue_data = []

    for row in qualified:
        aircraft_name = row["aircraft"]
        # Folder structure:
        #   NEW/<Aircraft Name>/
        #     audio/
        #     <Aircraft Name>_images/  (photos)
        #     <Aircraft Name>_script.txt  (article text)
        article_dir = os.path.join(OUTPUT_DIR, aircraft_name)
        audio_dir = os.path.join(article_dir, "audio")
        images_dir = os.path.join(article_dir, f"{aircraft_name}_images")
        script_path = os.path.join(article_dir, f"{aircraft_name}_script.txt")

        print(f"\n--- Processing: {aircraft_name} ---")

        # Extract text
        text = extract_text(row["html"])
        os.makedirs(article_dir, exist_ok=True)
        os.makedirs(audio_dir, exist_ok=True)
        os.makedirs(images_dir, exist_ok=True)
        with open(script_path, "w", encoding="utf-8") as f:
            f.write(text)
        print(f"  Text: {len(text)} chars → {script_path}")

        # Extract and download photos
        photos = extract_images(row["html"], row["url"])
        downloaded = download_photos(photos, images_dir)
        print(f"  Photos: {len(downloaded)}/{len(photos)}")

        queue_data.append({
            "aircraft": aircraft_name,
            "url": row["url"],
            "year": row["year"],
            "chars": row["chars"],
            "photo_count": len(downloaded),
            "text_chars": len(text),
            "output_dir": article_dir,
        })

    # Save queue
    with open(queue_path, "w", encoding="utf-8") as f:
        json.dump(queue_data, f, ensure_ascii=False, indent=2)
    print(f"\nQueue saved: {queue_path} ({len(queue_data)} articles)")
    print("Done!")


if __name__ == "__main__":
    main()
