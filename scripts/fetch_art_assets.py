#!/usr/bin/env python3
"""
scripts/fetch_art_assets.py
Downloads pre-rendered WebP assets from a remote cloud storage bucket
directly into app/src/main/assets/art/ following the canonical catalog structure.

Requirements:
    Python 3.x standard library only.
"""

import os
import sys
import argparse
import urllib.request
import urllib.error

CATALOG = {
    "camel": "animals/camel.webp",
    "lion": "animals/lion.webp",
    "elephant": "animals/elephant.webp",
    "giraffe": "animals/giraffe.webp",
    "zebra": "animals/zebra.webp",
    "horse": "animals/horse.webp",
    "cow": "animals/cow.webp",
    "sheep": "animals/sheep.webp",
    "goat": "animals/goat.webp",
    "rabbit": "animals/rabbit.webp",
    "duck": "birds/duck.webp",
    "falcon": "birds/falcon.webp",
    "pigeon": "birds/pigeon.webp",
    "bee": "insects/bee.webp",
    "butterfly": "insects/butterfly.webp",
    "ladybug": "insects/ladybug.webp",
    "ant": "insects/ant.webp",
    "palm_tree": "plants/palm_tree.webp",
    "olive_tree": "plants/olive_tree.webp",
    "generic_tree": "plants/generic_tree.webp",
    "apple": "fruits/apple.webp",
    "banana": "fruits/banana.webp",
    "orange": "fruits/orange.webp",
    "grapes": "fruits/grapes.webp",
    "house": "objects/house.webp",
    "football": "objects/football.webp",
    "book": "objects/book.webp",
    "pencil": "objects/pencil.webp",
    "chair": "objects/chair.webp",
    "table": "objects/table.webp",
    "key": "objects/key.webp",
    "door": "objects/door.webp",
    "car": "vehicles/car.webp",
    "bicycle": "vehicles/bicycle.webp",
    "beach": "places/beach.webp",
    "mountains": "places/mountains.webp",
    "river": "places/river.webp",
}

DEFAULT_TARGET_DIR = os.path.join("app", "src", "main", "assets", "art")


def is_valid_webp(filepath: str) -> bool:
    if not os.path.exists(filepath) or os.path.getsize(filepath) < 12:
        return False
    with open(filepath, "rb") as f:
        header = f.read(12)
    return header[:4] == b"RIFF" and header[8:12] == b"WEBP"


def download_file(url: str, dest_path: str, auth_token: str = None, retries: int = 3) -> bool:
    headers = {"User-Agent": "FunWorld-Asset-Ingestion/1.0"}
    if auth_token:
        headers["Authorization"] = f"Bearer {auth_token}"

    for attempt in range(1, retries + 1):
        req = urllib.request.Request(url, headers=headers)
        tmp_path = dest_path + ".part"
        try:
            with urllib.request.urlopen(req, timeout=20) as response:
                if response.status != 200:
                    raise urllib.error.HTTPError(
                        url, response.status, f"HTTP {response.status}", response.headers, None
                    )
                os.makedirs(os.path.dirname(dest_path), exist_ok=True)
                with open(tmp_path, "wb") as out_file:
                    while True:
                        chunk = response.read(1024 * 128)
                        if not chunk:
                            break
                        out_file.write(chunk)

            if not is_valid_webp(tmp_path):
                raise ValueError("downloaded file is not a valid RIFF/WEBP file")

            os.replace(tmp_path, dest_path)
            return True

        except urllib.error.HTTPError as e:
            print(f"[-] HTTP Error {e.code} for {url}")
        except urllib.error.URLError as e:
            print(f"[-] Network error for {url}: {e.reason}")
        except Exception as e:
            print(f"[-] Attempt {attempt}/{retries}: {e}")
        finally:
            if os.path.exists(tmp_path):
                os.remove(tmp_path)

        if attempt < retries:
            import time
            time.sleep(min(2 ** (attempt - 1), 4))

    return False


def main():
    parser = argparse.ArgumentParser(
        description="Ingest FunWorld WebP assets from a public/private HTTP storage bucket."
    )
    parser.add_argument("--base-url", required=True)
    parser.add_argument("--target-dir", default=DEFAULT_TARGET_DIR)
    parser.add_argument("--token", default=None)
    parser.add_argument("--force", action="store_true")
    args = parser.parse_args()

    base_url = args.base_url.rstrip("/")
    target_dir = args.target_dir

    print("=== FunWorld Asset Ingestion ===")
    print(f"Source Base: {base_url}")
    print(f"Destination: {target_dir}")
    print(f"Catalog Size: {len(CATALOG)} items\n")

    success_count = skipped_count = failed_count = 0

    for asset_id, rel_path in CATALOG.items():
        dest_path = os.path.join(target_dir, rel_path)
        remote_url = f"{base_url}/{rel_path}"

        if not args.force and os.path.exists(dest_path) and is_valid_webp(dest_path):
            print(f"[SKIP] {asset_id} ({rel_path}) already exists.")
            skipped_count += 1
            continue

        print(f"[FETCH] {asset_id} -> {rel_path}...", end=" ", flush=True)
        if download_file(remote_url, dest_path, args.token):
            print(f"OK ({os.path.getsize(dest_path) / 1024:.1f} KB)")
            success_count += 1
        else:
            print("FAILED")
            failed_count += 1

    print("\n=== Ingestion Complete ===")
    print(f"Downloaded: {success_count}")
    print(f"Skipped:    {skipped_count}")
    print(f"Failed:     {failed_count}")

    if failed_count:
        print("\nMissing assets will continue using the SVG fallback.")
        return 1

    print("\nAll assets verified and ready for Android assets packaging.")
    return 0


if __name__ == "__main__":
    sys.exit(main())
