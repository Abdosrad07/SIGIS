from rest_framework import serializers
from django.contrib.auth.models import User

from apps.core.models import AcademicYear, Document, Enrollment, Grade, Student, TeachingUnit


class AcademicYearSerializer(serializers.ModelSerializer):
    class Meta:
        model = AcademicYear
        fields = ['id', 'label', 'start_date', 'end_date', 'is_active']


class StudentSerializer(serializers.ModelSerializer):
    user_username = serializers.CharField(source='user.username', read_only=True)
    full_name = serializers.CharField(source='user.get_full_name', read_only=True)

    class Meta:
        model = Student
        fields = ['id', 'user', 'user_username', 'full_name', 'matricule', 'date_of_birth', 'place_of_birth']
        read_only_fields = ['id']


class DocumentSerializer(serializers.ModelSerializer):
    class Meta:
        model = Document
        fields = ['id', 'student', 'title', 'file', 'uploaded_at']
        read_only_fields = ['id', 'uploaded_at']


class TeachingUnitSerializer(serializers.ModelSerializer):
    class Meta:
        model = TeachingUnit
        fields = ['id', 'code', 'name', 'credits']


class EnrollmentSerializer(serializers.ModelSerializer):
    student_matricule = serializers.CharField(source='student.matricule', read_only=True)
    teaching_unit_code = serializers.CharField(source='teaching_unit.code', read_only=True)
    academic_year_label = serializers.CharField(source='academic_year.label', read_only=True)

    class Meta:
        model = Enrollment
        fields = [
            'id', 'student', 'student_matricule', 'teaching_unit', 'teaching_unit_code',
            'academic_year', 'academic_year_label',
        ]
        read_only_fields = ['id']


class GradeSerializer(serializers.ModelSerializer):
    class Meta:
        model = Grade
        fields = ['id', 'enrollment', 'value', 'updated_at']
        read_only_fields = ['id', 'updated_at']

    def validate_value(self, value):
        if value < 0 or value > 20:
            raise serializers.ValidationError('La note doit être comprise entre 0 et 20.')
        return value
