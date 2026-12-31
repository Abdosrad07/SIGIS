from django.conf import settings
from django.core.exceptions import ValidationError


def validate_uploaded_document(file):
    """Validate uploaded file size and extension."""
    max_size = getattr(settings, 'DOCUMENT_MAX_UPLOAD_SIZE', 5 * 1024 * 1024)
    allowed_extensions = getattr(settings, 'DOCUMENT_ALLOWED_EXTENSIONS', ['.pdf', '.jpg', '.jpeg', '.png'])
    allowed_mimes = getattr(settings, 'DOCUMENT_ALLOWED_MIME_TYPES', ['application/pdf', 'image/jpeg', 'image/png'])

    if file.size > max_size:
        raise ValidationError(f'Le fichier depasse la taille maximale autorisee ({max_size // (1024 * 1024)} Mo).')

    name = (file.name or '').lower()
    ext = '.' + name.rsplit('.', 1)[-1] if '.' in name else ''
    if ext not in [e.lower() for e in allowed_extensions]:
        raise ValidationError("Extension de fichier non autorisee.")

    content_type = getattr(file, 'content_type', '') or ''
    if allowed_mimes and content_type and content_type not in allowed_mimes:
        raise ValidationError('Type MIME de fichier non autorise.')
    return file
