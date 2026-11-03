"""Reads the text on an uploaded student ID card and checks that the PRN printed on it
matches the PRN typed in the registration form. The image is NOT saved."""
import io
import re

from fastapi import HTTPException

from . import config

MAX_IMAGE_BYTES = 5 * 1024 * 1024
MAX_SIDE = 1800            # larger photos are scaled down (faster OCR)

# Letters that OCR often confuses with digits. Both sides are normalised the same way.
_CONFUSABLE = str.maketrans({"O": "0", "I": "1", "L": "1", "S": "5", "B": "8", "Z": "2"})


def normalize(text: str) -> str:
    """UPPER-case, keep only letters/digits, treat look-alike characters as equal."""
    return re.sub(r"[^A-Z0-9]", "", (text or "").upper()).translate(_CONFUSABLE)


def _raw(text: str) -> str:
    return re.sub(r"[^A-Z0-9]", "", (text or "").upper())


def prn_in_text(prn: str, lines: list[str]) -> bool:
    """True if the entered PRN appears on the card (spaces, dashes and case are ignored).
    The PRN must not be only a part of a longer number (e.g. '722456' inside '7224567890')."""
    wanted = normalize(prn)
    if len(wanted) < 5:
        return False
    raw_lines = [_raw(line) for line in lines]
    # the whole card, once with a break between lines and once without
    for raw in ("|".join(raw_lines), "".join(raw_lines)):
        translated = raw.translate(_CONFUSABLE)
        start = translated.find(wanted)
        while start != -1:
            end = start + len(wanted)
            before_ok = start == 0 or not raw[start - 1].isdigit()
            after_ok = end >= len(raw) or not raw[end].isdigit()
            if before_ok and after_ok:
                return True
            start = translated.find(wanted, start + 1)
    return False


_engine = None


def _read_lines(image) -> list[str]:
    """Run OCR. Uses RapidOCR (pip only); falls back to Tesseract if that is what is installed."""
    global _engine
    try:
        import numpy as np
        if _engine is None:
            from rapidocr_onnxruntime import RapidOCR
            _engine = RapidOCR()
        result, _ = _engine(np.array(image))
        return [item[1] for item in (result or [])]
    except ImportError:
        pass
    try:
        import pytesseract
        return pytesseract.image_to_string(image).splitlines()
    except ImportError:
        raise HTTPException(status_code=503, detail="The ID card reader is not installed on the server. "
                                                    "Run: pip install -r requirements.txt")


def verify_prn_on_id_card(data: bytes, prn: str) -> None:
    """Raises HTTPException if the PRN on the ID card does not match. Returns None when it matches."""
    if config.ID_CHECK_MODE == "skip":          # only for testing without OCR installed
        return
    if not data:
        raise HTTPException(status_code=400, detail="Please upload a photo of your ID card.")
    if len(data) > MAX_IMAGE_BYTES:
        raise HTTPException(status_code=400, detail="Image size cannot exceed 5 MB.")

    try:
        from PIL import Image, ImageOps
        image = Image.open(io.BytesIO(data))
        image.load()
        image = ImageOps.exif_transpose(image).convert("RGB")
    except HTTPException:
        raise
    except Exception:
        raise HTTPException(status_code=400, detail="The uploaded file is not a valid image. "
                                                    "Please upload a JPG or PNG photo of your ID card.")

    image.thumbnail((MAX_SIDE, MAX_SIDE))

    found_text = False
    # pass 1: the photo as it is;  pass 2: higher contrast (helps with dim photos)
    for attempt in (image, ImageOps.autocontrast(image.convert("L")).convert("RGB")):
        try:
            lines = _read_lines(attempt)
        except HTTPException:
            raise
        except Exception:
            lines = []
        if lines:
            found_text = True
        if prn_in_text(prn, lines):
            return

    if not found_text:
        raise HTTPException(status_code=400, detail="We could not read any text on the image. Please upload a "
                                                    "clear, well-lit, straight photo of your ID card.")
    raise HTTPException(status_code=400, detail="The PRN printed on your ID card does not match the PRN you "
                                                "entered. Check the PRN, or upload a clearer photo of your own ID card.")
