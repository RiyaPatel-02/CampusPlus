"""Sends the OTP e-mail. EMAIL_MODE=console prints the OTP in the server terminal instead."""
import smtplib
import ssl
from email.message import EmailMessage

from . import config


def send_otp_email(to_email: str, name: str, otp: str, purpose_text: str) -> None:
    if config.EMAIL_MODE != "smtp":
        print("\n" + "=" * 56)
        print(f"  CAMPUSPLUS OTP  ({purpose_text})")
        print(f"  To : {name} <{to_email}>")
        print(f"  OTP: {otp}   (valid {config.OTP_EXPIRY_MINUTES} minutes)")
        print("=" * 56 + "\n", flush=True)
        return

    msg = EmailMessage()
    msg["Subject"] = f"CampusPlus verification code: {otp}"
    msg["From"] = config.SMTP_FROM or config.SMTP_USER
    msg["To"] = to_email
    msg.set_content(
        f"Hello {name},\n\n"
        f"Your CampusPlus OTP for {purpose_text} is:\n\n    {otp}\n\n"
        f"It is valid for {config.OTP_EXPIRY_MINUTES} minutes. Do not share it with anyone.\n\n"
        "If you did not request this, you can ignore this e-mail.\n\n- CampusPlus"
    )
    if config.SMTP_PORT == 465:
        with smtplib.SMTP_SSL(config.SMTP_HOST, config.SMTP_PORT,
                              context=ssl.create_default_context(), timeout=20) as server:
            server.login(config.SMTP_USER, config.SMTP_PASSWORD)
            server.send_message(msg)
    else:
        with smtplib.SMTP(config.SMTP_HOST, config.SMTP_PORT, timeout=20) as server:
            server.starttls(context=ssl.create_default_context())
            server.login(config.SMTP_USER, config.SMTP_PASSWORD)
            server.send_message(msg)
