import os
from getpass import getpass

from django.core.management.base import BaseCommand, CommandError

from accounts.models import User


class Command(BaseCommand):
    help = "Create or update an admin user securely using arguments, env vars, or interactive prompt."

    def add_arguments(self, parser):
        parser.add_argument("--email", type=str, help="Admin email address")
        parser.add_argument("--name", type=str, default="Maharob Hossain", help="Admin full name")
        parser.add_argument("--password", type=str, help="Admin password (optional; prompts if omitted)")

    def handle(self, *args, **options):
        email = (options.get("email") or os.getenv("ADMIN_EMAIL") or "").strip().lower()
        if not email:
            email = input("Admin email: ").strip().lower()
        if not email:
            raise CommandError("Admin email cannot be empty.")

        full_name = (options.get("name") or "Maharob Hossain").strip()
        password = options.get("password") or os.getenv("ADMIN_PASSWORD")
        if not password:
            password = getpass("Admin password: ")
            confirm = getpass("Confirm password: ")
            if password != confirm:
                raise CommandError("Passwords do not match.")
        if len(password) < 8:
            raise CommandError("Password must be at least 8 characters long.")

        user, created = User.objects.get_or_create(
            email=email,
            defaults={
                "full_name": full_name,
                "is_admin": True,
                "is_staff": True,
                "is_superuser": True,
                "is_active": True,
            },
        )
        if not created:
            user.full_name = full_name
            user.is_admin = True
            user.is_staff = True
            user.is_superuser = True
            user.is_active = True
        user.set_password(password)
        user.save()

        action = "created" if created else "updated"
        self.stdout.write(self.style.SUCCESS(f"Admin user {action}: {user.email}"))
