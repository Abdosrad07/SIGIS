from rest_framework import serializers

from apps.core.models import AcademicYear, Admission


class AdmissionListSerializer(serializers.ModelSerializer):
    """Serializer for admission list view."""

    applicant_name = serializers.CharField(source='applicant.get_full_name', read_only=True)
    academic_year_label = serializers.CharField(source='academic_year.label', read_only=True)

    class Meta:
        model = Admission
        fields = [
            'id',
            'applicant',
            'applicant_name',
            'academic_year',
            'academic_year_label',
            'status',
            'submitted_at',
        ]
        read_only_fields = fields


class AdmissionDetailSerializer(serializers.ModelSerializer):
    """Serializer for admission detail view."""

    applicant_name = serializers.CharField(source='applicant.get_full_name', read_only=True)
    academic_year_label = serializers.CharField(source='academic_year.label', read_only=True)

    class Meta:
        model = Admission
        fields = [
            'id',
            'applicant',
            'applicant_name',
            'academic_year',
            'academic_year_label',
            'status',
            'submitted_at',
        ]
        read_only_fields = fields


class AdmissionCreateSerializer(serializers.ModelSerializer):
    """Serializer for admission creation."""

    class Meta:
        model = Admission
        fields = ['academic_year']

    def validate(self, attrs):
        request = self.context.get('request')
        if request is None or not request.user.is_authenticated:
            raise serializers.ValidationError('Authentification requise.')

        attrs['applicant'] = request.user
        academic_year = attrs.get('academic_year')
        if academic_year and Admission.objects.filter(applicant=request.user, academic_year=academic_year).exists():
            raise serializers.ValidationError(
                {'non_field_errors': ["Une admission existe déjà pour cette année académique."]}
            )
        return attrs


class AdmissionStatusUpdateSerializer(serializers.ModelSerializer):
    """Serializer for status update (staff/admin only)."""

    class Meta:
        model = Admission
        fields = ['status']

    def validate_status(self, value):
        instance = self.instance
        if not instance:
            raise serializers.ValidationError('Instance admission requise.')

        current_status = instance.status
        new_status = value
        valid_transitions = {
            'DRAFT': ['SUBMITTED'],
            'SUBMITTED': ['ACCEPTED', 'REJECTED'],
            'ACCEPTED': [],
            'REJECTED': [],
        }

        allowed_transitions = valid_transitions.get(current_status, [])
        if new_status not in allowed_transitions:
            raise serializers.ValidationError(
                f"Transition de statut invalide : {current_status} -> {new_status}."
            )
        return value
