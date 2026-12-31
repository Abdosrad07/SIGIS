from django.db.models import Q
from django.http import FileResponse
from rest_framework import generics, status
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from .models import Document, Enrollment, Grade, Student, TeachingUnit
from .serializers import (
    DocumentSerializer,
    EnrollmentSerializer,
    GradeSerializer,
    StudentSerializer,
    TeachingUnitSerializer,
)


def _is_staff_like(user):
    profile = getattr(user, 'profile', None)
    return bool(
        user and user.is_authenticated and (
            user.is_staff or user.is_superuser or (profile and profile.role in ('ADMIN', 'PERSONNEL', 'ENSEIGNANT'))
        )
    )


class IsStaffOrAdmin(IsAuthenticated):
    def has_permission(self, request, view):
        if not super().has_permission(request, view):
            return False
        return _is_staff_like(request.user)


class StaffWriteOrAuthenticatedReadMixin:
    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [IsAuthenticated()]
        return [IsStaffOrAdmin()]


class StudentListCreateView(StaffWriteOrAuthenticatedReadMixin, generics.ListCreateAPIView):
    serializer_class = StudentSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Student.objects.select_related('user').all().order_by('matricule')
        if not _is_staff_like(user):
            qs = qs.filter(user=user)
        return qs

    def list(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_queryset(), many=True)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({'success': True, 'data': serializer.data, 'meta': {}}, status=status.HTTP_201_CREATED)


class StudentRecordListCreateView(StudentListCreateView):
    """Alias métier 'dossiers étudiants' basé sur le profil Student."""


class DocumentListCreateView(StaffWriteOrAuthenticatedReadMixin, generics.ListCreateAPIView):
    serializer_class = DocumentSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Document.objects.select_related('student', 'student__user').all().order_by('-uploaded_at')
        if not _is_staff_like(user):
            qs = qs.filter(student__user=user)
        student_id = self.request.query_params.get('student')
        if student_id:
            qs = qs.filter(student_id=student_id)
        return qs

    def list(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_queryset(), many=True)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        # Un étudiant ne peut déposer que pour son propre dossier
        student = serializer.validated_data.get('student')
        if not _is_staff_like(request.user) and student.user_id != request.user.id:
            raise PermissionDenied("Vous ne pouvez déposer un document que pour votre propre dossier.")
        self.perform_create(serializer)
        return Response({'success': True, 'data': serializer.data, 'meta': {}}, status=status.HTTP_201_CREATED)


class DocumentDetailView(generics.RetrieveAPIView):
    serializer_class = DocumentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Document.objects.select_related('student', 'student__user').all()
        if not _is_staff_like(self.request.user):
            qs = qs.filter(student__user=self.request.user)
        return qs

    def retrieve(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_object())
        return Response({'success': True, 'data': serializer.data, 'meta': {}})


class DocumentDownloadView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        try:
            doc = Document.objects.select_related('student', 'student__user').get(pk=pk)
        except Document.DoesNotExist as exc:
            raise NotFound('Document introuvable.') from exc
        if not _is_staff_like(request.user) and doc.student.user_id != request.user.id:
            raise PermissionDenied('Accès interdit à ce document.')
        if not doc.file:
            raise NotFound('Fichier introuvable.')
        return FileResponse(doc.file.open('rb'), as_attachment=True, filename=doc.file.name.split('/')[-1])


class TeachingUnitListCreateView(StaffWriteOrAuthenticatedReadMixin, generics.ListCreateAPIView):
    serializer_class = TeachingUnitSerializer

    def get_queryset(self):
        qs = TeachingUnit.objects.all().order_by('code')
        code = self.request.query_params.get('code')
        if code:
            qs = qs.filter(code__icontains=code)
        return qs

    def list(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_queryset(), many=True)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({'success': True, 'data': serializer.data, 'meta': {}}, status=status.HTTP_201_CREATED)


class TeachingUnitDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = TeachingUnitSerializer
    queryset = TeachingUnit.objects.all().order_by('code')

    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [IsAuthenticated()]
        return [IsStaffOrAdmin()]

    def retrieve(self, request, *args, **kwargs):
        return Response({'success': True, 'data': self.get_serializer(self.get_object()).data, 'meta': {}})

    def patch(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})


class EnrollmentListCreateView(StaffWriteOrAuthenticatedReadMixin, generics.ListCreateAPIView):
    serializer_class = EnrollmentSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Enrollment.objects.select_related('student', 'student__user', 'teaching_unit', 'academic_year').all().order_by('-id')
        if not _is_staff_like(user):
            qs = qs.filter(student__user=user)
        student_id = self.request.query_params.get('student')
        if student_id:
            qs = qs.filter(student_id=student_id)
        academic_year = self.request.query_params.get('academic_year')
        if academic_year:
            qs = qs.filter(academic_year_id=academic_year)
        return qs

    def list(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_queryset(), many=True)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        student = serializer.validated_data.get('student')
        if not _is_staff_like(request.user) and student.user_id != request.user.id:
            raise PermissionDenied("Vous ne pouvez inscrire que votre propre dossier.")
        self.perform_create(serializer)
        return Response({'success': True, 'data': serializer.data, 'meta': {}}, status=status.HTTP_201_CREATED)


class EnrollmentDetailView(generics.RetrieveAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Enrollment.objects.select_related('student', 'student__user', 'teaching_unit', 'academic_year').all()
        if not _is_staff_like(self.request.user):
            qs = qs.filter(student__user=self.request.user)
        return qs

    def retrieve(self, request, *args, **kwargs):
        return Response({'success': True, 'data': self.get_serializer(self.get_object()).data, 'meta': {}})


class GradeListCreateView(StaffWriteOrAuthenticatedReadMixin, generics.ListCreateAPIView):
    serializer_class = GradeSerializer

    def get_queryset(self):
        user = self.request.user
        qs = Grade.objects.select_related('enrollment', 'enrollment__student', 'enrollment__student__user').all().order_by('-updated_at')
        if not _is_staff_like(user):
            qs = qs.filter(enrollment__student__user=user)
        enrollment_id = self.request.query_params.get('enrollment')
        if enrollment_id:
            qs = qs.filter(enrollment_id=enrollment_id)
        return qs

    def list(self, request, *args, **kwargs):
        serializer = self.get_serializer(self.get_queryset(), many=True)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        self.perform_create(serializer)
        return Response({'success': True, 'data': serializer.data, 'meta': {}}, status=status.HTTP_201_CREATED)


class GradeDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = GradeSerializer

    def get_permissions(self):
        if self.request.method in ('GET', 'HEAD', 'OPTIONS'):
            return [IsAuthenticated()]
        # modification réservée aux enseignants/admins/personnel
        return [IsStaffOrAdmin()]

    def get_queryset(self):
        qs = Grade.objects.select_related('enrollment', 'enrollment__student', 'enrollment__student__user').all()
        if not _is_staff_like(self.request.user):
            qs = qs.filter(enrollment__student__user=self.request.user)
        return qs

    def retrieve(self, request, *args, **kwargs):
        return Response({'success': True, 'data': self.get_serializer(self.get_object()).data, 'meta': {}})

    def patch(self, request, *args, **kwargs):
        kwargs['partial'] = True
        return self.update(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        partial = kwargs.pop('partial', False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        self.perform_update(serializer)
        return Response({'success': True, 'data': serializer.data, 'meta': {}})


class TranscriptListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        user = request.user
        qs = Enrollment.objects.select_related('student', 'student__user', 'teaching_unit', 'academic_year', 'grade').all()
        if not _is_staff_like(user):
            qs = qs.filter(student__user=user)

        student_id = request.query_params.get('student')
        if student_id:
            qs = qs.filter(student_id=student_id)
        academic_year = request.query_params.get('academic_year')
        if academic_year:
            qs = qs.filter(academic_year_id=academic_year)

        rows = []
        total_points = 0
        total_credits = 0
        validated_credits = 0
        graded_count = 0
        for enrollment in qs:
            grade = getattr(enrollment, 'grade', None)
            value = float(grade.value) if grade else None
            credits = enrollment.teaching_unit.credits or 0
            if value is not None:
                graded_count += 1
                total_points += value * credits
                total_credits += credits
                if value >= 10:
                    validated_credits += credits
            rows.append({
                'enrollment_id': enrollment.id,
                'student': enrollment.student_id,
                'student_matricule': enrollment.student.matricule,
                'teaching_unit': enrollment.teaching_unit.code,
                'teaching_unit_name': enrollment.teaching_unit.name,
                'academic_year': enrollment.academic_year.label,
                'credits': credits,
                'grade': str(grade.value) if grade else None,
            })

        average = round(total_points / total_credits, 2) if total_credits > 0 else None
        summary = {
            'ue_count': len(rows),
            'graded_count': graded_count,
            'total_credits': total_credits,
            'validated_credits': validated_credits,
            'average': average,
        }
        return Response({'success': True, 'data': {'summary': summary, 'items': rows}, 'meta': {}})


class DashboardView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        data = {
            'students': Student.objects.count(),
            'teaching_units': TeachingUnit.objects.count(),
            'enrollments': Enrollment.objects.count(),
            'documents': Document.objects.count(),
            'grades': Grade.objects.count(),
        }
        return Response({'success': True, 'data': data, 'meta': {}})
