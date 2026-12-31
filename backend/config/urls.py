from django.contrib import admin
from django.urls import include, path

from apps.accounts.views import LoginView, LogoutView, UserMeView
from apps.core.api_views import (
    DashboardView,
    DocumentDetailView,
    DocumentDownloadView,
    DocumentListCreateView,
    EnrollmentDetailView,
    EnrollmentListCreateView,
    GradeDetailView,
    GradeListCreateView,
    StudentListCreateView,
    StudentRecordListCreateView,
    TeachingUnitDetailView,
    TeachingUnitListCreateView,
    TranscriptListView,
)
from apps.core.views import HealthView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/health/', HealthView.as_view(), name='api-health'),
    path('api/v1/auth/login/', LoginView.as_view(), name='api-auth-login'),
    path('api/v1/auth/logout/', LogoutView.as_view(), name='api-auth-logout'),
    path('api/v1/users/me/', UserMeView.as_view(), name='api-users-me'),
    path('api/v1/admissions/', include('apps.admissions.urls')),
    path('api/v1/students/', StudentListCreateView.as_view(), name='api-students'),
    path('api/v1/student-records/', StudentRecordListCreateView.as_view(), name='api-student-records'),
    path('api/v1/documents/', DocumentListCreateView.as_view(), name='api-documents'),
    path('api/v1/documents/<int:pk>/', DocumentDetailView.as_view(), name='api-document-detail'),
    path('api/v1/documents/<int:pk>/download/', DocumentDownloadView.as_view(), name='api-document-download'),
    path('api/v1/teaching-units/', TeachingUnitListCreateView.as_view(), name='api-teaching-units'),
    path('api/v1/teaching-units/<int:pk>/', TeachingUnitDetailView.as_view(), name='api-teaching-unit-detail'),
    path('api/v1/enrollments/', EnrollmentListCreateView.as_view(), name='api-enrollments'),
    path('api/v1/enrollments/<int:pk>/', EnrollmentDetailView.as_view(), name='api-enrollment-detail'),
    path('api/v1/grades/', GradeListCreateView.as_view(), name='api-grades'),
    path('api/v1/grades/<int:pk>/', GradeDetailView.as_view(), name='api-grade-detail'),
    path('api/v1/transcripts/', TranscriptListView.as_view(), name='api-transcripts'),
    path('api/v1/dashboard/', DashboardView.as_view(), name='api-dashboard'),
]
