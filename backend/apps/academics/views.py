from django.db import IntegrityError
from django.db.models import Q
from rest_framework import generics, status
from rest_framework.exceptions import PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.models import Enrollment, Grade, TeachingUnit
from apps.core.pagination import StandardResultsSetPagination
from .serializers import EnrollmentSerializer, GradeSerializer, TeachingUnitSerializer


def _is_staff_like(user):
    profile = getattr(user, "profile", None)
    role = getattr(profile, "role", None)
    return bool(user and user.is_authenticated and (user.is_staff or user.is_superuser or role in ("ADMIN", "PERSONNEL", "ENSEIGNANT")))


def _is_teacher_or_admin(user):
    profile = getattr(user, "profile", None)
    role = getattr(profile, "role", None)
    return bool(user and user.is_authenticated and (user.is_staff or user.is_superuser or role in ("ADMIN", "ENSEIGNANT")))


class StaffWriteOrAuthenticatedReadMixin:
    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [IsAuthenticated()]
        return [IsAuthenticated()]

    def _ensure_staff_write(self, request):
        if request.method not in ("GET", "HEAD", "OPTIONS") and not _is_staff_like(request.user):
            raise PermissionDenied("Vous n'avez pas la permission d'effectuer cette action.")


class TeachingUnitListCreateView(StaffWriteOrAuthenticatedReadMixin, generics.ListCreateAPIView):
    serializer_class = TeachingUnitSerializer
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        qs = TeachingUnit.objects.all().order_by("code")
        code = self.request.query_params.get("code")
        if code:
            qs = qs.filter(code__icontains=code)
        name = self.request.query_params.get("name")
        if name:
            qs = qs.filter(name__icontains=name)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(Q(code__icontains=search) | Q(name__icontains=search))
        return qs

    def list(self, request, *args, **kwargs):
        self._ensure_staff_write(request)
        queryset = self.filter_queryset(self.get_queryset())
        page = self.paginate_queryset(queryset)
        if page is not None:
            serializer = self.get_serializer(page, many=True)
            return self.get_paginated_response(serializer.data)
        serializer = self.get_serializer(queryset, many=True)
        return Response({"success": True, "data": serializer.data, "meta": {}})

    def create(self, request, *args, **kwargs):
        self._ensure_staff_write(request)
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            self.perform_create(serializer)
        except IntegrityError:
            return Response({"success": False, "error": {"code": "CONFLICT", "message": "Ce code d'UE existe deja.", "fields": {"code": ["Ce code d'UE existe deja."]}}, "meta": {}}, status=status.HTTP_409_CONFLICT)
        return Response({"success": True, "data": serializer.data, "meta": {}}, status=status.HTTP_201_CREATED)


class TeachingUnitDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = TeachingUnitSerializer
    queryset = TeachingUnit.objects.all().order_by("code")

    def get_permissions(self):
        return [IsAuthenticated()]

    def retrieve(self, request, *args, **kwargs):
        return Response({"success": True, "data": self.get_serializer(self.get_object()).data, "meta": {}})

    def patch(self, request, *args, **kwargs):
        if not _is_staff_like(request.user):
            raise PermissionDenied("Vous n'avez pas la permission d'effectuer cette action.")
        kwargs["partial"] = True
        return self.update(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        if not _is_staff_like(request.user):
            raise PermissionDenied("Vous n'avez pas la permission d'effectuer cette action.")
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        try:
            self.perform_update(serializer)
        except IntegrityError:
            return Response({"success": False, "error": {"code": "CONFLICT", "message": "Ce code d'UE existe deja.", "fields": {"code": ["Ce code d'UE existe deja."]}}, "meta": {}}, status=status.HTTP_409_CONFLICT)
        return Response({"success": True, "data": serializer.data, "meta": {}})


class EnrollmentListCreateView(generics.ListCreateAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        qs = Enrollment.objects.select_related("student", "student__user", "teaching_unit", "academic_year").all().order_by("-id")
        user = self.request.user
        if not _is_staff_like(user):
            qs = qs.filter(student__user=user)
        student_id = self.request.query_params.get("student")
        if student_id:
            qs = qs.filter(student_id=student_id)
        academic_year = self.request.query_params.get("academic_year")
        if academic_year:
            qs = qs.filter(academic_year_id=academic_year)
        teaching_unit = self.request.query_params.get("teaching_unit")
        if teaching_unit:
            qs = qs.filter(teaching_unit_id=teaching_unit)
        return qs

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        student = serializer.validated_data.get("student")
        if not _is_staff_like(request.user) and getattr(student, "user_id", None) != request.user.id:
            raise PermissionDenied("Vous ne pouvez inscrire que votre propre dossier.")
        try:
            self.perform_create(serializer)
        except IntegrityError:
            return Response({"success": False, "error": {"code": "CONFLICT", "message": "Cet etudiant est deja inscrit a cette UE pour cette annee academique.", "fields": {}}, "meta": {}}, status=status.HTTP_409_CONFLICT)
        return Response({"success": True, "data": serializer.data, "meta": {}}, status=status.HTTP_201_CREATED)


class EnrollmentDetailView(generics.RetrieveAPIView):
    serializer_class = EnrollmentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Enrollment.objects.select_related("student", "student__user", "teaching_unit", "academic_year").all()
        if not _is_staff_like(self.request.user):
            qs = qs.filter(student__user=self.request.user)
        return qs

    def retrieve(self, request, *args, **kwargs):
        return Response({"success": True, "data": self.get_serializer(self.get_object()).data, "meta": {}})


class GradeListCreateView(generics.ListCreateAPIView):
    serializer_class = GradeSerializer
    pagination_class = StandardResultsSetPagination

    def get_permissions(self):
        if self.request.method in ("GET", "HEAD", "OPTIONS"):
            return [IsAuthenticated()]
        # creation/modification of grades reserved to teacher/admin (and staff-like)
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = Grade.objects.select_related("enrollment", "enrollment__student", "enrollment__student__user", "enrollment__teaching_unit", "enrollment__academic_year").all().order_by("-updated_at")
        user = self.request.user
        if not _is_staff_like(user):
            qs = qs.filter(enrollment__student__user=user)
        enrollment_id = self.request.query_params.get("enrollment")
        if enrollment_id:
            qs = qs.filter(enrollment_id=enrollment_id)
        student_id = self.request.query_params.get("student")
        if student_id:
            qs = qs.filter(enrollment__student_id=student_id)
        academic_year = self.request.query_params.get("academic_year")
        if academic_year:
            qs = qs.filter(enrollment__academic_year_id=academic_year)
        return qs

    def create(self, request, *args, **kwargs):
        if not _is_teacher_or_admin(request.user):
            raise PermissionDenied("Seuls les enseignants ou administrateurs autorises peuvent saisir des notes.")
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        try:
            self.perform_create(serializer)
        except IntegrityError:
            return Response({"success": False, "error": {"code": "CONFLICT", "message": "Une note existe deja pour cette inscription.", "fields": {"enrollment": ["Une note existe deja pour cette inscription."]}}, "meta": {}}, status=status.HTTP_409_CONFLICT)
        return Response({"success": True, "data": serializer.data, "meta": {}}, status=status.HTTP_201_CREATED)


class GradeDetailView(generics.RetrieveUpdateAPIView):
    serializer_class = GradeSerializer

    def get_permissions(self):
        return [IsAuthenticated()]

    def get_queryset(self):
        qs = Grade.objects.select_related("enrollment", "enrollment__student", "enrollment__student__user", "enrollment__teaching_unit", "enrollment__academic_year").all()
        if not _is_staff_like(self.request.user):
            qs = qs.filter(enrollment__student__user=self.request.user)
        return qs

    def retrieve(self, request, *args, **kwargs):
        return Response({"success": True, "data": self.get_serializer(self.get_object()).data, "meta": {}})

    def patch(self, request, *args, **kwargs):
        if not _is_teacher_or_admin(request.user):
            raise PermissionDenied("Seuls les enseignants ou administrateurs autorises peuvent modifier des notes.")
        kwargs["partial"] = True
        return self.update(request, *args, **kwargs)

    def update(self, request, *args, **kwargs):
        if not _is_teacher_or_admin(request.user):
            raise PermissionDenied("Seuls les enseignants ou administrateurs autorises peuvent modifier des notes.")
        partial = kwargs.pop("partial", False)
        instance = self.get_object()
        serializer = self.get_serializer(instance, data=request.data, partial=partial)
        serializer.is_valid(raise_exception=True)
        try:
            self.perform_update(serializer)
        except IntegrityError:
            return Response({"success": False, "error": {"code": "CONFLICT", "message": "Conflit lors de la mise a jour de la note.", "fields": {}}, "meta": {}}, status=status.HTTP_409_CONFLICT)
        return Response({"success": True, "data": serializer.data, "meta": {}})


class TranscriptListView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request):
        qs = Enrollment.objects.select_related(
            "student", "student__user", "teaching_unit", "academic_year", "grade"
        ).all().order_by("student__matricule", "teaching_unit__code")

        user = request.user
        if not _is_staff_like(user):
            qs = qs.filter(student__user=user)

        student_id = request.query_params.get("student")
        if student_id:
            qs = qs.filter(student_id=student_id)
        academic_year = request.query_params.get("academic_year")
        if academic_year:
            qs = qs.filter(academic_year_id=academic_year)

        items = []
        total_points = 0.0
        total_credits = 0
        validated_credits = 0
        graded_count = 0

        for enrollment in qs:
            grade = getattr(enrollment, "grade", None)
            value = float(grade.value) if grade else None
            credits = int(enrollment.teaching_unit.credits or 0)
            passed = value is not None and value >= 10
            if value is not None:
                graded_count += 1
                total_points += value * credits
                total_credits += credits
                if passed:
                    validated_credits += credits
            items.append({
                "enrollment_id": enrollment.id,
                "student": enrollment.student_id,
                "student_matricule": enrollment.student.matricule,
                "teaching_unit": enrollment.teaching_unit_id,
                "teaching_unit_code": enrollment.teaching_unit.code,
                "teaching_unit_name": enrollment.teaching_unit.name,
                "academic_year": enrollment.academic_year_id,
                "academic_year_label": enrollment.academic_year.label,
                "credits": credits,
                "grade": value,
                "passed": passed,
            })

        average = round(total_points / total_credits, 2) if total_credits > 0 else None
        summary = {
            "ue_count": len(items),
            "graded_count": graded_count,
            "total_credits": total_credits,
            "validated_credits": validated_credits,
            "average": average,
        }
        return Response({"success": True, "data": {"summary": summary, "items": items}, "meta": {}})
