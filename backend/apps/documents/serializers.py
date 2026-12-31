from rest_framework import serializers
from apps.core.models import Document
from apps.documents.validators import validate_uploaded_document


class DocumentSerializer(serializers.ModelSerializer):
    student_matricule = serializers.CharField(source="student.matricule", read_only=True)
    file_name = serializers.SerializerMethodField()
    download_url = serializers.SerializerMethodField()

    class Meta:
        model = Document
        fields = ["id", "student", "student_matricule", "title", "file", "file_name", "uploaded_at", "download_url"]
        read_only_fields = ["id", "uploaded_at"]

    def get_file_name(self, obj):
        if not obj.file:
            return ""
        return obj.file.name.rsplit("/", 1)[-1]

    def get_download_url(self, obj):
        request = self.context.get("request")
        path = f"/api/v1/documents/{obj.pk}/download/"
        return request.build_absolute_uri(path) if request else path

    def validate_title(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Le titre est requis.")
        if len(value) > 150:
            raise serializers.ValidationError("Le titre est trop long (150 caracteres max).")
        return value

    def validate_file(self, value):
        validate_uploaded_document(value)
        return value

    def validate(self, attrs):
        request = self.context.get("request")
        student = attrs.get("student") or getattr(self.instance, "student", None)
        if not request or not request.user or not request.user.is_authenticated:
            return attrs
        user = request.user
        profile = getattr(user, "profile", None)
        role = getattr(profile, "role", None)
        is_staff_like = bool(user.is_staff or user.is_superuser or role in ("ADMIN", "PERSONNEL", "ENSEIGNANT"))
        if not is_staff_like:
            own_student_id = getattr(getattr(user, "student_profile", None), "id", None)
            if student is None or student.id != own_student_id:
                raise serializers.ValidationError({"student": "Vous ne pouvez deposer un document que pour votre propre dossier."})
        return attrs
