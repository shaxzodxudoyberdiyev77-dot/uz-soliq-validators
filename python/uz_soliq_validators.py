"""Zero-dependency validators for Uzbekistan tax and banking identifiers."""

from datetime import date
import re

_PINFL_WEIGHTS = (7, 3, 1)

_CENTURY_GENDER = {
    "1": (1800, "male"),
    "2": (1800, "female"),
    "3": (1900, "male"),
    "4": (1900, "female"),
    "5": (2000, "male"),
    "6": (2000, "female"),
}


def _normalize(value: str) -> str:
    return re.sub(r"\s+", "", str(value or "").strip())


def compute_pinfl_check_digit(first13: str) -> int:
    s = _normalize(first13)
    if not re.fullmatch(r"\d{13}", s):
        raise ValueError("first13 must contain exactly 13 digits")
    total = sum(int(ch) * _PINFL_WEIGHTS[i % 3] for i, ch in enumerate(s))
    return total % 10


def parse_pinfl(pinfl: str) -> dict:
    s = _normalize(pinfl)
    if not re.fullmatch(r"\d{14}", s):
        return {"valid": False, "reason": "PINFL must contain exactly 14 digits"}

    meta = _CENTURY_GENDER.get(s[0])
    if meta is None:
        return {"valid": False, "reason": "First digit must be between 1 and 6"}

    century, gender = meta
    day = int(s[1:3])
    month = int(s[3:5])
    year = century + int(s[5:7])

    try:
        dob = date(year, month, day)
    except ValueError:
        return {"valid": False, "reason": "Invalid birth date encoded in PINFL"}

    if int(s[13]) != compute_pinfl_check_digit(s[:13]):
        return {"valid": False, "reason": "Invalid PINFL check digit"}

    return {
        "valid": True,
        "gender": gender,
        "birth_date": dob.isoformat(),
        "region_code": s[7:10],
    }


def validate_pinfl(pinfl: str) -> bool:
    return parse_pinfl(pinfl)["valid"]


def validate_inn(inn: str) -> bool:
    """Validate Uzbekistan 9-digit INN (STIR) format."""
    s = _normalize(inn)
    if not re.fullmatch(r"\d{9}", s):
        return False
    if len(set(s)) == 1:
        return False
    return True


def parse_mxik(mxik: str) -> dict:
    s = _normalize(mxik)
    if not re.fullmatch(r"\d{17}", s):
        return {"valid": False, "reason": "MXIK (IKPU) must contain exactly 17 digits"}
    return {
        "valid": True,
        "group": s[0:3],
        "class_code": s[3:5],
        "position": s[5:7],
        "subposition": s[7:10],
        "brand": s[10:13],
        "attribute": s[13:17],
    }


def validate_mxik(mxik: str) -> bool:
    return parse_mxik(mxik)["valid"]


def validate_mfo(mfo: str) -> bool:
    s = _normalize(mfo)
    return bool(re.fullmatch(r"\d{5}", s)) and s != "00000"


def parse_bank_account(account: str) -> dict:
    s = _normalize(account)
    if not re.fullmatch(r"\d{20}", s):
        return {"valid": False, "reason": "Bank account must contain exactly 20 digits"}
    return {
        "valid": True,
        "balance_account": s[0:5],
        "currency_code": s[5:8],
        "control_key": s[8],
        "client_code": s[9:17],
        "sequence_number": s[17:20],
    }


def validate_bank_account(account: str) -> bool:
    return parse_bank_account(account)["valid"]
