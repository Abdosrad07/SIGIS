from django.utils import timezone
from rest_framework import generics
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response

from apps.core.models import Admission
from .pagination import AdmissionPagination
from .permissions import IsOwnerOrStaff, IsStaffWrite
from .serializers import (
    AdmissionCreateSerializer,
    AdmissionDetailSerializer,
    AdmissionListSerializer,
    AdmissionStatusUpdateSerializer,
)


class AdmissionListCreateView(generics.ListCreateAPIView):
    """List and create admissions."""

    permission_classes = [IsAuthenticated]
    pagination_class = AdmissionPagination

    def get_serializer_class(self):
        if self.request.method == 'POST':
            return AdmissionCreateSerializer
        return AdmissionListSerializer

    def get_queryset(self):
        user = self.request.user
        queryset = Admission.objects.select_related('applicant', 'academic_year').all().order_by('-id')

        is_staff_like = user.is_staff or user.is_superuser or (
            hasattr(user, 'profile') and user.profile.role in ('ADMIN', 'PERSONNEL')
        )
        if not is_staff_like:
            queryset = queryset.filter(applicant=user)

        academic_year = self.request.query_params.get('academic_year')
        if academic_year:
            queryset = queryset.filter(academic_year__label=academic_year)

        status_filter = self.request.query_params.get('status')
        if status_filter:
            queryset = queryset.filter(status=status_filter)
        return queryset

    def list(self, request, *args, **kwargs):
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        admission = serializer.save()
        out = AdmissionDetailSerializer(admission).data
        return Response({'success': True, 'data': out, 'meta': {}}, status=201)


class AdmissionRetrieveUpdateView(generics.RetrieveUpdateAPIView):
    """Retrieve and update an admission (owner only while DRAFT)."""

    queryset = Admission.objects.select_related('applicant', 'academic_year').all()
    serializer_class = AdmissionDetailSerializer
    permission_classes = [IsOwnerOrStaff]

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        user = request.user
        is_staff_like = user.is_staff or user.is_superuser or (
            hasattr(user, 'profile') and user.profile.role in ('ADMIN', 'PERSONNEL')
        )

        if instance.applicant_id != user.id and not is_staff_like:
            raise PermissionDenied("Vous n'êtes pas autorisé à modifier cette ressource.")

        if instance.status != 'DRAFT' and not is_staff_like:
            raise PermissionDenied("Vous ne pouvez modifier que les admissions en état DRAFT.")

        partial = kwargs.pop('partial', False)
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})


class AdmissionStatusUpdateView(generics.UpdateAPIView):
    """Update admission status (staff/admin only)."""

    queryset = Admission.objects.select_related('applicant', 'academic_year').all()
    serializer_class = AdmissionStatusUpdateSerializer
    permission_classes = [IsStaffWrite]

    def update(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=True)
        serializer.is_valid(raise_exception=True)

        new_status = serializer.validated_data['status']
        if new_status == 'SUBMITTED' and instance.submitted_at is None:
            instance.submitted_at = timezone.now()
        instance.status = new_status
        instance.save(update_fields=['status', 'submitted_at'])

        return Response({
            'success': True,
            'data': AdmissionDetailSerializer(instance).data,
            'meta': {},
        })
