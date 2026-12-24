"""An invented payment company. It moves no money and knows no real cards."""

from enum import StrEnum


class PracticeCard(StrEnum):
    works = "works"
    refused = "refused"


def charge(card: PracticeCard) -> bool:
    return card is PracticeCard.works
