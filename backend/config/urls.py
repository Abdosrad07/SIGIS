"""
URL configuration for config project.
"""
from django.conf import settings
from django.conf.urls.static import static
from django.contrib import admin
from django.urls import include, path

from apps.core.views import HealthView

urlpatterns = [
    path('admin/', admin.site.urls),
    path('api/v1/health/', HealthView.as_view(), name='api-health'),
    path('api/v1/auth/', include(('apps.accounts.urls', 'accounts'), namespace='accounts')),
    path('api/v1/users/', include(('apps.accounts.urls', 'accounts_users'), namespace='users')),
    path('api/v1/admissions/', include(('apps.admissions.urls', 'admissions'), namespace='admissions')),
    # Developer B endpoints
    path('api/v1/', include('apps.documents.urls')),
    path('api/v1/', include('apps.academics.urls')),
]

if settings.DEBUG:
    urlpatterns += static(settings.MEDIA_URL, document_root=settings.MEDIA_ROOT)
