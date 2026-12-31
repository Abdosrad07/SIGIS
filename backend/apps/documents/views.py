from django.http import FileResponse
from django.shortcuts import get_object_or_404
from rest_framework import generics, status
from rest_framework.exceptions import NotFound, PermissionDenied
from rest_framework.permissions import IsAuthenticated
from rest_framework.response import Response
from rest_framework.views import APIView

from apps.core.models import Document
from apps.core.pagination import StandardResultsSetPagination
from .serializers import DocumentSerializer


def _is_staff_like(user):
    profile = getattr(user, "profile", None)
    role = getattr(profile, "role", None)
    return bool(user and user.is_authenticated and (user.is_staff or user.is_superuser or role in ("ADMIN", "PERSONNEL", "ENSEIGNANT")))


def _is_owner(user, doc):
    return getattr(getattr(user, "student_profile", None), "id", None) == doc.student_id


class DocumentListCreateView(generics.ListCreateAPIView):
    serializer_class = DocumentSerializer
    permission_classes = [IsAuthenticated]
    pagination_class = StandardResultsSetPagination

    def get_queryset(self):
        qs = Document.objects.select_related("student", "student__user").all().order_by("-uploaded_at", "-id")
        user = self.request.user
        if not _is_staff_like(user):
            qs = qs.filter(student__user=user)
        student_id = self.request.query_params.get("student")
        if student_id:
            qs = qs.filter(student_id=student_id)
        search = self.request.query_params.get("search")
        if search:
            qs = qs.filter(title__icontains=search)
        return qs

    def create(self, request, *args, **kwargs):
        serializer = self.get_serializer(data=request.data)
        serializer.is_valid(raise_exception=True)
        student = serializer.validated_data["student"]
        if not _is_staff_like(request.user) and student.user_id != request.user.id:
            raise PermissionDenied("Vous ne pouvez deposer un document que pour votre propre dossier.")
        self.perform_create(serializer)
        return Response({"success": True, "data": serializer.data, "meta": {}}, status=status.HTTP_201_CREATED)


class DocumentDetailView(generics.RetrieveAPIView):
    serializer_class = DocumentSerializer
    permission_classes = [IsAuthenticated]

    def get_queryset(self):
        qs = Document.objects.select_related("student", "student__user").all()
        if not _is_staff_like(self.request.user):
            qs = qs.filter(student__user=self.request.user)
        return qs

    def retrieve(self, request, *args, **kwargs):
        instance = self.get_object()
        serializer = self.get_serializer(instance)
        return Response({"success": True, "data": serializer.data, "meta": {}})


class DocumentDownloadView(APIView):
    permission_classes = [IsAuthenticated]

    def get(self, request, pk):
        doc = get_object_or_404(Document.objects.select_related("student", "student__user"), pk=pk)
        if not (_is_staff_like(request.user) or _is_owner(request.user, doc)):
            raise PermissionDenied("Acces interdit a ce document.")
        if not doc.file:
            raise NotFound("Fichier introuvable.")
        try:
            handle = doc.file.open("rb")
        except FileNotFoundError as exc:
            raise NotFound("Fichier introuvable.") from exc
        filename = doc.file.name.rsplit("/", 1)[-1]
        return FileResponse(handle, as_attachment=True, filename=filename)
