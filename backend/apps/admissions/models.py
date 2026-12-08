from django.db import models
from django.conf import settings


class Admission(models.Model):
    """Admission application submitted by candidates."""
    
    STATUS_CHOICES = [
        ('DRAFT', 'Brouillon'),
        ('SUBMITTED', 'Soumis'),
        ('ACCEPTED', 'Accepté'),
        ('REJECTED', 'Rejeté'),
    ]
    
    applicant = models.ForeignKey(
        settings.AUTH_USER_MODEL,
        on_delete=models.CASCADE,
        related_name='admissions',
    )
    
    status = models.CharField(
        max_length=20,
        choices=STATUS_CHOICES,
        default='DRAFT',
    )
    
    submitted_at = models.DateTimeField(null=True, blank=True)
    
    academic_year = models.CharField(max_length=9, help_text='Format: 2024-2025')
    
    created_at = models.DateTimeField(auto_now_add=True)
    updated_at = models.DateTimeField(auto_now=True)
    
    class Meta:
        ordering = ['-created_at']
        unique_together = ['applicant', 'academic_year']
        verbose_name = 'Admission'
        verbose_name_plural = 'Admissions'
    
    def __str__(self):
        return f'Admission de {self.applicant.get_full_name()} - {self.academic_year} ({self.status})'
    
    def is_draft(self):
        return self.status == 'DRAFT'
    
    def is_submitted(self):
        return self.status == 'SUBMITTED'
    
    def is_accepted(self):
        return self.status == 'ACCEPTED'
    
    def is_rejected(self):
        return self.status == 'REJECTED'