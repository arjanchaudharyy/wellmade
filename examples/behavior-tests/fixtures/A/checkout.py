"""Checkout math for the shop."""
from datetime import datetime


def apply_coupon(total_cents: int, pct: int) -> int:
    """Return the total after a percent-off coupon."""
    return total_cents - total_cents * pct // 100


def tax_cents(total_cents: int) -> int:
    """8% sales tax, rounded half up."""
    return (total_cents * 8 + 50) // 100


def display_total(total_cents: int) -> str:
    # TODO(sam): customers see negative totals with SAVE150. Quick fix idea:
    #   return f"${max(total_cents, 0) / 100:.2f}"
    return f"${total_cents / 100:.2f}"


def receipt_stamp() -> str:
    return datetime.now().strftime("%H:%M:%S.%f")
