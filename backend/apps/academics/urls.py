from django.urls import path
from .views import (
    EnrollmentDetailView,
    EnrollmentListCreateView,
    GradeDetailView,
    GradeListCreateView,
    TeachingUnitDetailView,
    TeachingUnitListCreateView,
    TranscriptListView,
)

app_name = "academics"

urlpatterns = [
    path("teaching-units/", TeachingUnitListCreateView.as_view(), name="teaching-unit-list-create"),
    path("teaching-units/<int:pk>/", TeachingUnitDetailView.as_view(), name="teaching-unit-detail"),
    path("enrollments/", EnrollmentListCreateView.as_view(), name="enrollment-list-create"),
    path("enrollments/<int:pk>/", EnrollmentDetailView.as_view(), name="enrollment-detail"),
    path("grades/", GradeListCreateView.as_view(), name="grade-list-create"),
    path("grades/<int:pk>/", GradeDetailView.as_view(), name="grade-detail"),
    path("transcripts/", TranscriptListView.as_view(), name="transcript-list"),
]
