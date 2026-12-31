from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from django.test import override_settings
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import UserProfile, UserRole
from apps.core.models import AcademicYear, Document, Enrollment, Grade, Student, TeachingUnit

User = get_user_model()


class BaseApiTest(APITestCase):
    def create_user(self, username, role=None, **kwargs):
        user = User.objects.create_user(username=username, password="Pass12345!", **kwargs)
        if role is not None:
            UserProfile.objects.update_or_create(user=user, defaults={"role": role})
        return user

    def create_student(self, username="student1", matricule="MAT001"):
        user = self.create_user(username=username, role=UserRole.ETUDIANT, first_name="Stu", last_name="Dent")
        return Student.objects.create(
            user=user,
            matricule=matricule,
            date_of_birth="2000-01-01",
            place_of_birth="Yaounde",
        )

    def create_academic_year(self, label="2024-2025"):
        return AcademicYear.objects.create(label=label, start_date="2024-10-01", end_date="2025-07-31", is_active=True)


class DocumentApiTests(BaseApiTest):
    def setUp(self):
        self.student = self.create_student()
        self.other_student = self.create_student(username="student2", matricule="MAT002")
        self.admin = self.create_user("admin1", role=UserRole.ADMIN, is_staff=True)

    def test_student_can_upload_own_document(self):
        self.client.force_authenticate(user=self.student.user)
        f = SimpleUploadedFile("piece.pdf", b"%PDF-1.4 test", content_type="application/pdf")
        res = self.client.post("/api/v1/documents/", {"student": self.student.id, "title": "Releve", "file": f}, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertTrue(res.data["success"])
        self.assertEqual(res.data["data"]["student"], self.student.id)

    def test_student_cannot_upload_for_other_student(self):
        self.client.force_authenticate(user=self.student.user)
        f = SimpleUploadedFile("piece.pdf", b"%PDF-1.4 test", content_type="application/pdf")
        res = self.client.post("/api/v1/documents/", {"student": self.other_student.id, "title": "Releve", "file": f}, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)
        self.assertFalse(res.data["success"])

    def test_invalid_file_extension_rejected(self):
        self.client.force_authenticate(user=self.student.user)
        f = SimpleUploadedFile("piece.txt", b"hello", content_type="text/plain")
        res = self.client.post("/api/v1/documents/", {"student": self.student.id, "title": "Releve", "file": f}, format="multipart")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_student_cannot_read_other_student_document(self):
        doc = Document.objects.create(student=self.other_student, title="Secret", file=SimpleUploadedFile("a.pdf", b"%PDF-1.4", content_type="application/pdf"))
        self.client.force_authenticate(user=self.student.user)
        res = self.client.get(f"/api/v1/documents/{doc.id}/")
        self.assertEqual(res.status_code, status.HTTP_404_NOT_FOUND)

    def test_owner_can_download_own_document(self):
        doc = Document.objects.create(student=self.student, title="Mine", file=SimpleUploadedFile("a.pdf", b"%PDF-1.4", content_type="application/pdf"))
        self.client.force_authenticate(user=self.student.user)
        res = self.client.get(f"/api/v1/documents/{doc.id}/download/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)

    def test_other_student_cannot_download_document(self):
        doc = Document.objects.create(student=self.other_student, title="Secret", file=SimpleUploadedFile("a.pdf", b"%PDF-1.4", content_type="application/pdf"))
        self.client.force_authenticate(user=self.student.user)
        res = self.client.get(f"/api/v1/documents/{doc.id}/download/")
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)
