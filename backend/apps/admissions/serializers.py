from rest_framework import serializers
from django.conf import settings
from apps.core.models import Admission, AcademicYear


class AdmissionListSerializer(serializers.ModelSerializer):
    """Serializer for admission list view."""

    applicant_name = serializers.CharField(source='applicant.get_full_name', read_only=True)
    academic_year_label = serializers.CharField(source='academic_year.label', read_only=True)

    class Meta:
        model = Admission
        fields = [
            'id', 'applicant', 'applicant_name', 'academic_year',
            'academic_year_label', 'status', 'submitted_at',
        ]
        read_only_fields = fields


class AdmissionDetailSerializer(serializers.ModelSerializer):
    """Serializer for admission detail view."""

    applicant_name = serializers.CharField(source='applicant.get_full_name', read_only=True)
    academic_year_label = serializers.CharField(source='academic_year.label', read_only=True)

    class Meta:
        model = Admission
        fields = [
            'id', 'applicant', 'applicant_name', 'academic_year',
            'academic_year_label', 'status', 'submitted_at',
        ]
        read_only_fields = ['applicant', 'academic_year', 'submitted_at']


class AdmissionCreateSerializer(serializers.ModelSerializer):
    """Serializer for admission creation (candidate only)."""

    class Meta:
        model = Admission
        fields = ['applicant', 'academic_year']
        read_only_fields = ['applicant']

    def validate(self, data):
        """Validate admission creation rules."""
        request = self.context.get('request')
        if not request:
            raise serializers.ValidationError("Request context required")

        applicant = request.user

        # Verify academic year exists
        academic_year_id = data.get('academic_year')
        from apps.core.models import AcademicYear
        try:
            academic_year = AcademicYear.objects.get(id=academic_year_id)
        except Exception:
            raise serializers.ValidationError(
                {'academic_year': 'L\'année académique spécifiée n\'existe pas.'}
            )

        # Candidate can only create one admission per academic year
        if Admission.objects.filter(applicant=applicant, academic_year=academic_year).exists():
            raise serializers.ValidationError(
                {'non_field_errors': 'Vous avez déjà une admission pour cette année académique.'}
            )

        # Set applicant to the current user
        data['applicant'] = applicant
        return data


class AdmissionStatusUpdateSerializer(serializers.ModelSerializer):
    """Serializer for status update (staff/admin only)."""

    class Meta:
        model = Admission
        fields = ['status']
        read_only_fields = ['applicant', 'academic_year', 'submitted_at']

    def validate_status(self, value):
        """Validate status transition rules."""
        instance = self.instance
        if not instance:
            raise serializers.ValidationError("Admission instance required")

        current_status = instance.status
        new_status = value

        # Get the user from context
        request = self.context.get('request')
        if not request:
            raise serializers.ValidationError("Request context required")

        user = request.user

        # Only staff/administrators can change status
        if not user.is_staff and not user.is_superuser:
            raise serializers.ValidationError(
                {'non_field_errors': 'Seul le personnel ou l\'administrateur peut modifier le statut.'}
            )

        # Define valid transitions
        valid_transitions = {
            'DRAFT': ['SUBMITTED'],
            'SUBMITTED': ['ACCEPTED', 'REJECTED'],
            'ACCEPTED': [],
            'REJECTED': [],
        }

        # Check if transition is valid
        allowed_transitions = valid_transitions.get(current_status, [])
        if new_status not in allowed_transitions:
            if current_status == 'DRAFT' and new_status in ['ACCEPTED', 'REJECTED']:
                raise serializers.ValidationError(
                    {'non_field_errors': 'Transition interdite : passage direct vers ACCEPTED ou REJECTED depuis DRAFT.'}
                )
            elif current_status in ['ACCEPTED', 'REJECTED']:
                raise serializers.ValidationError(
                    {'non_field_errors': 'Retour depuis ACCEPTED ou REJECTED vers un autre statut est interdit.'}
                )
            elif new_status == 'SUBMITTED' and current_status == 'DRAFT':
                # This is allowed but should go through proper flow
                pass
            else:
                raise serializers.ValidationError(
                    {'non_field_errors': f'Transition de statut invalide : {current_status} -> {new_status}.'}
                )

        # SUBMITTED -> ACCEPTED or REJECTED: cannot change applicant or academic_year
        if current_status == 'SUBMITTED' and new_status in ['ACCEPTED', 'REJECTED']:
            # These statuses are final, ensure applicant and academic_year are preserved
            pass

        return value
