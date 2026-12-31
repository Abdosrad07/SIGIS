from django.contrib.auth import authenticate, login, logout
from django.contrib.auth.models import User
from rest_framework import serializers


class LoginSerializer(serializers.Serializer):
    """Serializer for user login with Django sessions."""
    username = serializers.CharField(max_length=150)
    password = serializers.CharField(max_length=128, write_only=True)

    def validate(self, attrs):
        request = self.context.get('request')
        user = authenticate(request=request, username=attrs.get('username'), password=attrs.get('password'))
        if user is None:
            raise serializers.ValidationError('Identifiants invalides.')
        if not user.is_active:
            raise serializers.ValidationError('Ce compte est désactivé.')
        login(request, user)
        return {'user': user}


class LogoutSerializer(serializers.Serializer):
    """Serializer for user logout with Django sessions."""

    def validate(self, attrs):
        request = self.context.get('request')
        if request is None or not request.user.is_authenticated:
            raise serializers.ValidationError('Aucun utilisateur authentifié.')
        logout(request)
        return {}


class UserMeSerializer(serializers.ModelSerializer):
    """Serializer for retrieving current user information including profile role."""
    role = serializers.SerializerMethodField()

    class Meta:
        model = User
        fields = [
            'id', 'username', 'email', 'first_name', 'last_name',
            'role', 'date_joined',
        ]
        read_only_fields = fields

    def get_role(self, obj):
        profile = getattr(obj, 'profile', None)
        return getattr(profile, 'role', None)
