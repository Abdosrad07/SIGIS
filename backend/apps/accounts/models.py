from django.conf import settings
from django.db import models
from django.db.models.signals import post_save
from django.dispatch import receiver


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
        return f'{self.user.get_full_name() or self.user.username} ({self.get_role_display()})'

    @property
    def is_admin(self):
        return self.role == UserRole.ADMIN

    @property
    def is_personnel(self):
        return self.role == UserRole.PERSONNEL

    @property
    def is_enseignant(self):
        return self.role == UserRole.ENSEIGNANT

    @property
    def is_etudiant(self):
        return self.role == UserRole.ETUDIANT


@receiver(post_save, sender=settings.AUTH_USER_MODEL)
def create_user_profile(sender, instance, created, **kwargs):
    if created:
        UserProfile.objects.get_or_create(user=instance)
