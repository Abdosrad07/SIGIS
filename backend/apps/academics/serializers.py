from rest_framework import serializers
from apps.core.models import Enrollment, Grade, TeachingUnit


class TeachingUnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeachingUnit
        fields = ["id", "code", "name", "credits"]
        read_only_fields = ["id"]

    def validate_code(self, value):
        value = (value or "").strip().upper()
        if not value:
            raise serializers.ValidationError("Le code est requis.")
        qs = TeachingUnit.objects.filter(code__iexact=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("Ce code d'UE existe deja.")
        return value

    def validate_name(self, value):
        value = (value or "").strip()
        if not value:
            raise serializers.ValidationError("Le nom est requis.")
        return value

    def validate_credits(self, value):
        if value is None or value < 0:
            raise serializers.ValidationError("Le nombre de credits doit etre positif ou nul.")
        return value


class EnrollmentSerializer(serializers.ModelSerializer):
    student_matricule = serializers.CharField(source="student.matricule", read_only=True)
    teaching_unit_code = serializers.CharField(source="teaching_unit.code", read_only=True)
    teaching_unit_name = serializers.CharField(source="teaching_unit.name", read_only=True)
    academic_year_label = serializers.CharField(source="academic_year.label", read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            "id", "student", "student_matricule", "teaching_unit", "teaching_unit_code",
            "teaching_unit_name", "academic_year", "academic_year_label",
        ]
        read_only_fields = ["id"]

    def validate(self, attrs):
        student = attrs.get("student") or getattr(self.instance, "student", None)
        teaching_unit = attrs.get("teaching_unit") or getattr(self.instance, "teaching_unit", None)
        academic_year = attrs.get("academic_year") or getattr(self.instance, "academic_year", None)

        if student and teaching_unit and academic_year:
            qs = Enrollment.objects.filter(student=student, teaching_unit=teaching_unit, academic_year=academic_year)
            if self.instance:
                qs = qs.exclude(pk=self.instance.pk)
            if qs.exists():
                raise serializers.ValidationError("Cet etudiant est deja inscrit a cette UE pour cette annee academique.")

        request = self.context.get("request")
        if request and request.user and request.user.is_authenticated:
            user = request.user
            profile = getattr(user, "profile", None)
            role = getattr(profile, "role", None)
            is_staff_like = bool(user.is_staff or user.is_superuser or role in ("ADMIN", "PERSONNEL", "ENSEIGNANT"))
            if not is_staff_like:
                own_student_id = getattr(getattr(user, "student_profile", None), "id", None)
                if student is None or student.id != own_student_id:
                    raise serializers.ValidationError({"student": "Vous ne pouvez inscrire que votre propre dossier."})
        return attrs


class GradeSerializer(serializers.ModelSerializer):
    student_matricule = serializers.CharField(source="enrollment.student.matricule", read_only=True)
    teaching_unit_code = serializers.CharField(source="enrollment.teaching_unit.code", read_only=True)
    academic_year_label = serializers.CharField(source="enrollment.academic_year.label", read_only=True)

    class Meta:
        model = Grade
        fields = [
            "id", "enrollment", "student_matricule", "teaching_unit_code", "academic_year_label", "value", "updated_at"
        ]
        read_only_fields = ["id", "updated_at"]

    def validate_value(self, value):
        if value is None:
            raise serializers.ValidationError("La note est requise.")
        if value < 0 or value > 20:
            raise serializers.ValidationError("La note doit etre comprise entre 0 et 20.")
        return value

    def validate_enrollment(self, value):
        if self.instance and self.instance.enrollment_id != value.id:
            raise serializers.ValidationError("L'inscription d'une note ne peut pas etre modifiee.")
        qs = Grade.objects.filter(enrollment=value)
        if self.instance:
            qs = qs.exclude(pk=self.instance.pk)
        if qs.exists():
            raise serializers.ValidationError("Une note existe deja pour cette inscription.")
        return value
