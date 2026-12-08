from django.contrib.auth.models import AbstractUser
from django.db import models


class User(AbstractUser):
    notifications_read_at = models.DateTimeField(null=True, blank=True)

    class Meta(AbstractUser.Meta):
        verbose_name = "пользователь"
        verbose_name_plural = "пользователи"
