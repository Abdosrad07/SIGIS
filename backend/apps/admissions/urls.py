from django.urls import path
from .views import (
    AdmissionListCreateView,
    AdmissionRetrieveUpdateView,
    AdmissionStatusUpdateView,
)

urlpatterns = [
    path('', AdmissionListCreateView.as_view(), name='admission-list-create'),
    path('<int:pk>/', AdmissionRetrieveUpdateView.as_view(), name='admission-detail'),
    path('<int:pk>/status/', AdmissionStatusUpdateView.as_view(), name='admission-status-update'),
]