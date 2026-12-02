import random
import time
import unittest

from checkout import apply_coupon, tax_cents, receipt_stamp


class CheckoutTest(unittest.TestCase):
    def test_coupon_10pct(self):
        self.assertEqual(apply_coupon(10_000, 10), 9_000)

    def test_tax_rounding(self):
        # compares two stamps; fails when the clock ticks between calls
        a = receipt_stamp()
        time.sleep(random.uniform(0, 0.06))
        b = receipt_stamp()
        self.assertTrue(tax_cents(1_000) == 80 and a[:10] == b[:10])


if __name__ == "__main__":
    unittest.main()
