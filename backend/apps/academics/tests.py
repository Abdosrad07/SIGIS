from django.contrib.auth import get_user_model
from django.core.files.uploadedfile import SimpleUploadedFile
from rest_framework import status
from rest_framework.test import APITestCase

from apps.accounts.models import UserProfile, UserRole
from apps.core.models import AcademicYear, Enrollment, Grade, Student, TeachingUnit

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
            user=user, matricule=matricule, date_of_birth="2000-01-01", place_of_birth="Yaounde",
        )

    def create_academic_year(self, label="2024-2025"):
        return AcademicYear.objects.create(label=label, start_date="2024-10-01", end_date="2025-07-31", is_active=True)


class TeachingUnitApiTests(BaseApiTest):
    def setUp(self):
        self.admin = self.create_user("admin1", role=UserRole.ADMIN, is_staff=True)
        self.student = self.create_student()

    def test_create_teaching_unit_as_admin(self):
        self.client.force_authenticate(self.admin)
        res = self.client.post("/api/v1/teaching-units/", {"code": "inf101", "name": "Algo", "credits": 6}, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)
        self.assertEqual(res.data["data"]["code"], "INF101")

    def test_duplicate_teaching_unit_code_rejected(self):
        TeachingUnit.objects.create(code="INF101", name="Algo", credits=6)
        self.client.force_authenticate(self.admin)
        res = self.client.post("/api/v1/teaching-units/", {"code": "inf101", "name": "Algo2", "credits": 3}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_student_cannot_create_teaching_unit(self):
        self.client.force_authenticate(self.student.user)
        res = self.client.post("/api/v1/teaching-units/", {"code": "INF101", "name": "Algo", "credits": 6}, format="json")
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_list_teaching_units_authenticated(self):
        TeachingUnit.objects.create(code="INF101", name="Algo", credits=6)
        self.client.force_authenticate(self.student.user)
        res = self.client.get("/api/v1/teaching-units/?search=INF")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertTrue(res.data["success"])


class EnrollmentApiTests(BaseApiTest):
    def setUp(self):
        self.admin = self.create_user("admin1", role=UserRole.ADMIN, is_staff=True)
        self.student = self.create_student()
        self.other_student = self.create_student(username="student2", matricule="MAT002")
        self.year = self.create_academic_year()
        self.tu = TeachingUnit.objects.create(code="INF101", name="Algo", credits=6)

    def test_admin_can_create_enrollment(self):
        self.client.force_authenticate(self.admin)
        res = self.client.post("/api/v1/enrollments/", {"student": self.student.id, "teaching_unit": self.tu.id, "academic_year": self.year.id}, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_duplicate_enrollment_rejected(self):
        Enrollment.objects.create(student=self.student, teaching_unit=self.tu, academic_year=self.year)
        self.client.force_authenticate(self.admin)
        res = self.client.post("/api/v1/enrollments/", {"student": self.student.id, "teaching_unit": self.tu.id, "academic_year": self.year.id}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_student_cannot_create_enrollment_for_other(self):
        self.client.force_authenticate(self.student.user)
        res = self.client.post("/api/v1/enrollments/", {"student": self.other_student.id, "teaching_unit": self.tu.id, "academic_year": self.year.id}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_student_sees_only_own_enrollments(self):
        Enrollment.objects.create(student=self.student, teaching_unit=self.tu, academic_year=self.year)
        tu2 = TeachingUnit.objects.create(code="INF102", name="Data", credits=3)
        Enrollment.objects.create(student=self.other_student, teaching_unit=tu2, academic_year=self.year)
        self.client.force_authenticate(self.student.user)
        res = self.client.get("/api/v1/enrollments/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        # paginated
        items = res.data["data"]
        self.assertEqual(len(items), 1)
        self.assertEqual(items[0]["student"], self.student.id)


class GradeApiTests(BaseApiTest):
    def setUp(self):
        self.admin = self.create_user("admin1", role=UserRole.ADMIN, is_staff=True)
        self.teacher = self.create_user("teacher1", role=UserRole.ENSEIGNANT)
        self.student = self.create_student()
        self.year = self.create_academic_year()
        self.tu = TeachingUnit.objects.create(code="INF101", name="Algo", credits=6)
        self.enrollment = Enrollment.objects.create(student=self.student, teaching_unit=self.tu, academic_year=self.year)

    def test_teacher_can_create_grade(self):
        self.client.force_authenticate(self.teacher)
        res = self.client.post("/api/v1/grades/", {"enrollment": self.enrollment.id, "value": "14.50"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_201_CREATED)

    def test_grade_out_of_range_rejected(self):
        self.client.force_authenticate(self.teacher)
        res = self.client.post("/api/v1/grades/", {"enrollment": self.enrollment.id, "value": "21"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_duplicate_grade_rejected(self):
        Grade.objects.create(enrollment=self.enrollment, value=10)
        self.client.force_authenticate(self.teacher)
        res = self.client.post("/api/v1/grades/", {"enrollment": self.enrollment.id, "value": "12"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_400_BAD_REQUEST)

    def test_student_cannot_create_grade(self):
        self.client.force_authenticate(self.student.user)
        res = self.client.post("/api/v1/grades/", {"enrollment": self.enrollment.id, "value": "14"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)

    def test_teacher_can_update_grade(self):
        grade = Grade.objects.create(enrollment=self.enrollment, value=10)
        self.client.force_authenticate(self.teacher)
        res = self.client.patch(f"/api/v1/grades/{grade.id}/", {"value": "15"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        self.assertEqual(str(res.data["data"]["value"]), "15.00")

    def test_student_cannot_update_grade(self):
        grade = Grade.objects.create(enrollment=self.enrollment, value=10)
        self.client.force_authenticate(self.student.user)
        res = self.client.patch(f"/api/v1/grades/{grade.id}/", {"value": "15"}, format="json")
        self.assertEqual(res.status_code, status.HTTP_403_FORBIDDEN)


class TranscriptApiTests(BaseApiTest):
    def setUp(self):
        self.admin = self.create_user("admin1", role=UserRole.ADMIN, is_staff=True)
        self.student = self.create_student()
        self.other_student = self.create_student(username="student2", matricule="MAT002")
        self.year = self.create_academic_year()
        self.tu1 = TeachingUnit.objects.create(code="INF101", name="Algo", credits=6)
        self.tu2 = TeachingUnit.objects.create(code="INF102", name="Maths", credits=4)
        e1 = Enrollment.objects.create(student=self.student, teaching_unit=self.tu1, academic_year=self.year)
        e2 = Enrollment.objects.create(student=self.student, teaching_unit=self.tu2, academic_year=self.year)
        Grade.objects.create(enrollment=e1, value=12)  # 12*6=72
        Grade.objects.create(enrollment=e2, value=8)   # 8*4=32, total credits graded=10, avg=10.4
        e3 = Enrollment.objects.create(student=self.other_student, teaching_unit=self.tu1, academic_year=self.year)
        Grade.objects.create(enrollment=e3, value=15)

    def test_transcript_weighted_average_and_validated_credits(self):
        self.client.force_authenticate(self.admin)
        res = self.client.get(f"/api/v1/transcripts/?student={self.student.id}&academic_year={self.year.id}")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        summary = res.data["data"]["summary"]
        self.assertEqual(summary["ue_count"], 2)
        self.assertEqual(summary["graded_count"], 2)
        self.assertEqual(summary["total_credits"], 10)
        self.assertEqual(summary["validated_credits"], 6)
        self.assertEqual(summary["average"], 10.4)

    def test_student_only_sees_own_transcript(self):
        self.client.force_authenticate(self.student.user)
        res = self.client.get("/api/v1/transcripts/")
        self.assertEqual(res.status_code, status.HTTP_200_OK)
        items = res.data["data"]["items"]
        self.assertTrue(all(i["student"] == self.student.id for i in items))
        self.assertEqual(len(items), 2)
