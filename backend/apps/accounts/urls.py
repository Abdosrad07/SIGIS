from django.urls import path

from .views import LoginView, LogoutView, UserMeView

urlpatterns = [
    path('auth/login/', LoginView.as_view(), name='api-auth-login'),
    path('auth/logout/', LogoutView.as_view(), name='api-auth-logout'),
    path('users/me/', UserMeView.as_view(), name='api-users-me'),
]