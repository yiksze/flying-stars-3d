"""Unpack the full-resolution sundial. Only the Python standard library is needed."""
from pathlib import Path
from hashlib import sha256
from lzma import decompress

SRC = Path(__file__).resolve().parent / "models"
EXPECTED = "149bf78a81c03ca07e5761c323889b5b14ed7d813cea0b6ea573b950f34c977d"


def unpack():
    parts = (SRC / f"Sundial.{n}.part" for n in (1, 2))
    model = decompress(b"".join(p.read_bytes() for p in parts))
    if sha256(model).hexdigest() != EXPECTED:
        raise ValueError("Incomplete sample. Download both model parts from the same revision.")
    out = Path("Sundial.glb")
    if out.exists() and out.read_bytes() == model:
        print("Sundial.glb is already present and verified")
        return
    with out.open("xb") as f:
        f.write(model)
    print(f"Saved {out} ({len(model):,} bytes)")


if __name__ == "__main__":
    unpack()
