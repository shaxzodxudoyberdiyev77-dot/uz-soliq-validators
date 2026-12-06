import unittest
from uz_soliq_validators import (
    compute_pinfl_check_digit,
    parse_pinfl,
    validate_pinfl,
    validate_inn,
    parse_mxik,
    validate_mxik,
    validate_mfo,
    parse_bank_account,
    validate_bank_account,
)


def make_pinfl(first13: str) -> str:
    return f"{first13}{compute_pinfl_check_digit(first13)}"


class TestUzSoliqValidators(unittest.TestCase):
    def test_pinfl(self):
        p = make_pinfl("3150592101001")
        parsed = parse_pinfl(p)
        self.assertTrue(parsed["valid"])
        self.assertEqual(parsed["gender"], "male")
        self.assertEqual(parsed["birth_date"], "1992-05-15")
        self.assertFalse(validate_pinfl(p[:13] + str((int(p[13]) + 1) % 10)))
        self.assertFalse(validate_pinfl(make_pinfl("6290203202003")))

    def test_inn(self):
        self.assertTrue(validate_inn("300000001"))
        self.assertFalse(validate_inn("111111111"))
        self.assertFalse(validate_inn("12345"))

    def test_mxik_and_bank(self):
        self.assertTrue(validate_mxik("01234567890123456"))
        self.assertEqual(parse_mxik("01234567890123456")["group"], "012")
        self.assertTrue(validate_mfo("01018"))
        self.assertFalse(validate_mfo("00000"))
        self.assertTrue(validate_bank_account("20208000100000001001"))
        self.assertEqual(parse_bank_account("20208000100000001001")["currency_code"], "000")


if __name__ == "__main__":
    unittest.main()
