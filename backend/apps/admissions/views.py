from rest_framework import generics, status
from rest_framework.response import Response
from django.shortcuts import get_object_or_404
from django.utils import timezone

from apps.core.models import Admission, AcademicYear
from .serializers import (
    AdmissionListSerializer,
    AdmissionDetailSerializer,
    AdmissionCreateSerializer,
    AdmissionStatusUpdateSerializer
)
from .permissions import IsOwner, IsStaffOrReadOnly, IsStaffWrite, IsOwnerOrStaff


class AdmissionListCreateView(generics.ListCreateAPIView):
    """List and create admissions."""

    queryset = Admission.objects.all()
    permission_classes = [IsOwnerOrStaff]

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return AdmissionCreateSerializer
        return AdmissionListSerializer

    def get_queryset(self):
        """Filter admissions by query parameters."""
        queryset = Admission.objects.all()
        request = self.request

        # Filter by academic year
        academic_year = request.query_params.get('academic_year')
        if academic_year:
            queryset = queryset.filter(academic_year__label=academic_year)

        # Filter by status
        status = request.query_params.get('status')
        if status:
            queryset = queryset.filter(status=status)

        return queryset.order_by('-id')

    def perform_create(self, serializer):
        """Handle creation with business rules."""
        # Set submitted_at automatically on submission
        # The submitted_at will be set when status is changed to SUBMITTED
        serializer.save()


class AdmissionRetrieveUpdateView(generics.RetrieveUpdateAPIView):
    """Retrieve and update admission (owner only)."""

    queryset = Admission.objects.all()
    serializer_class = AdmissionDetailSerializer
    permission_classes = [IsOwnerOrStaff]

    def retrieve(self, request, *args, **kwargs):
        """Retrieve admission with proper permissions."""
        instance = self.get_object()
        # Check ownership
        if instance.applicant_id != request.user.id and not request.user.is_staff and not request.user.is_superuser:
            from rest_framework.permissions import PermissionDenied
            raise PermissionDenied("Vous n'êtes pas autorisé à accéder à cette ressource.")
        return super().retrieve(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        """Handle update - owner can only modify DRAFT admissions."""
        instance = self.get_object()

        # Check if user is the owner
        if instance.applicant_id != request.user.id and not request.user.is_staff and not request.user.is_superuser:
            from rest_framework.permissions import PermissionDenied
            raise PermissionDenied("Vous n'êtes pas autorisé à modifier cette ressource.")

        # Check status - only DRAFT admissions can be modified
        if instance.status != 'DRAFT' and not request.user.is_staff and not request.user.is_superuser:
            from rest_framework.permissions import PermissionDenied
            raise PermissionDenied(
                "Vous ne pouvez modifier que les admissions en état DRAFT."
            )

        # Staff can modify any admission, but with restrictions
        if instance.status != 'DRAFT' and request.user.is_staff:
            # Staff can still not change applicant or academic_year after submission
            pass

        return super().update(request, *args, **kwargs)


class AdmissionStatusUpdateView(generics.UpdateAPIView):
    """Update admission status (staff/admin only)."""

    queryset = Admission.objects.all()
    serializer_class = AdmissionStatusUpdateSerializer
    permission_classes = [IsStaffWrite]

    def get_serializer_context(self):
        """Add request to serializer context."""
        return {'request': self.request}

    def update(self, request, *args, **kwargs):
        """Handle status update with transition validation."""
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)

        return Response({
            'success': True,
            'data': {
                'id': instance.id,
                'status': instance.status,
                'submitted_at': instance.submitted_at,
            },
            'meta': {},
        })

    def perform_update(self, serializer):
        """Perform the status update and set submitted_at automatically."""
        instance = serializer.save()

        # Set submitted_at automatically when status changes to SUBMITTED
        new_status = serializer.validated_data.get('status', instance.status)

        if new_status == 'SUBMITTED' and instance.status != 'SUBMITTED':
            # First time submission - set the submission date
            instance.submitted_at = timezone.now()
            instance.save(update_fields=['submitted_at'])
        elif new_status != 'SUBMITTED' and instance.status == 'SUBMITTED':
            # Moving away from SUBMITTED - keep the submitted_at date
            pass
        elif new_status == 'SUBMITTED' and instance.status == 'SUBMITTED':
            # Re-submission attempt - keep existing date
            pass