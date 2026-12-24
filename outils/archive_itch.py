"""Construit l'archive du jeu pour itch.io : dist/deux-yeux-itch.zip.

Seuls les fichiers de web/ suivis par Git y entrent.
Usage : python3 outils/archive_itch.py
"""
import pathlib
import subprocess
import zipfile

RACINE = pathlib.Path(__file__).resolve().parent.parent
SORTIE = RACINE / "dist" / "deux-yeux-itch.zip"


def main():
    suivis = subprocess.run(["git", "ls-files", "web"], cwd=RACINE, capture_output=True, text=True, check=True)
    chemins = sorted(suivis.stdout.splitlines())
    SORTIE.parent.mkdir(exist_ok=True)
    with zipfile.ZipFile(SORTIE, "w", zipfile.ZIP_DEFLATED) as archive:
        for chemin in chemins:
            archive.write(RACINE / chemin, chemin.removeprefix("web/"))  # index.html à la racine de l'archive
    print(f"{SORTIE.relative_to(RACINE)} : {len(chemins)} fichiers, {SORTIE.stat().st_size // 1000} Ko")


if __name__ == "__main__":
    main()
