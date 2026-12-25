import io

import qrcode
from qrcode.constants import ERROR_CORRECT_M


def generate_png(value: str, *, box_size: int = 8) -> bytes:
    code = qrcode.QRCode(
        error_correction=ERROR_CORRECT_M,
        box_size=box_size,
        border=2,
    )
    code.add_data(value)
    code.make(fit=True)
    image = code.make_image(fill_color="black", back_color="white")
    buffer = io.BytesIO()
    image.save(buffer, format="PNG")
    return buffer.getvalue()
