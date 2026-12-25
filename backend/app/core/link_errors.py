from app.core.link_policy import LinkState


class LinkNotFoundError(Exception):
    def __init__(self) -> None:
        super().__init__("Short link not found.")


class LinkForbiddenError(Exception):
    def __init__(self) -> None:
        super().__init__("You do not own this short link.")


class LinkGoneError(Exception):
    def __init__(self, reason: LinkState) -> None:
        self.reason = reason
        super().__init__(f"Short link is gone: {reason.value}.")
