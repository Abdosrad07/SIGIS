from django.conf import settings
from django.db import models


class UserRole(models.TextChoices):
    ADMIN = 'ADMIN', 'Administrateur'
    PERSONNEL = 'PERSONNEL', 'Personnel'
    ENSEIGNANT = 'ENSEIGNANT', 'Enseignant'
    ETUDIANT = 'ETUDIANT', 'Etudiant'


class UserProfile(models.Model):
    """Profile model associated with Django's built-in User model."""
    user = models.OneToOneField(
        settings.AUTH_USER_MODEL,
        on_delete=models.PROTECT,
        related_name='profile',
    )
    role = models.CharField(
        max_length=20,
        choices=UserRole.choices,
        default=UserRole.ETUDIANT,
    )
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)

    class Meta:
        ordering = ['role', 'user__last_name', 'user__first_name']

    def __str__(self):
        return f'{self.user.get_full_name()} ({self.get_role_display()})'

    @property
    def is_admin(self):
        return self.role == self.Role.ADMIN

    @property
    def is_personnel(self):
        return self.role == self.Role.PERSONNEL

    @property
    def is_enseignant(self):
        return self.role == self.Role.ENSEIGNANT

    @property
    def is_etudiant(self):
        return self.role == self.Role.ETUDIANT