from rest_framework import serializers
from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from .models import UserProfile


class LoginSerializer(serializers.Serializer):
    """Serializer for user login with Django sessions."""
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(max_length=128, write_only=True)

    def validate(self, data):
        user = authenticate(**data)
        if user is None:
            raise serializers.ValidationError(
                {'error': {'code': 'AUTHENTICATION_FAILED', 'message': 'Identifiants invalides.'}}
            )
        if not user.is_active:
            raise serializers.ValidationError(
                {'error': {'code': 'ACCOUNT_DISABLED', 'message': 'Ce compte est désactivé.'}}
            )
        # Log the user in to establish session
        login(self.context['request'], user)
        return {'user': user}


class LogoutSerializer(serializers.Serializer):
    """Serializer for user logout with Django sessions."""
    def validate(self, data):
        logout(self.context['request'])
        return {'detail': 'Déconnecté avec succès.'}


class UserMeSerializer(serializers.ModelSerializer):
    """Serializer for retrieving current user information including profile role."""
    role = serializers.CharField(source='profile.role', read_only=True)

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'date_joined',
        ]
        read_only_fields = fields[:]