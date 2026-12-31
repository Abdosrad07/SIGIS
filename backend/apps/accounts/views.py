from rest_framework.views import APIView
from rest_framework.response import Response
from rest_framework import status
from rest_framework.authentication import SessionAuthentication
from rest_framework.permissions import AllowAny, IsAuthenticated

from .serializers import LoginSerializer, LogoutSerializer, UserMeSerializer


class LoginView(APIView):
    """POST /api/v1/auth/login/ - Authenticate user and establish session."""
    authentication_classes = [SessionAuthentication]
    permission_classes = [AllowAny]

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={'request': request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data['user']
        return Response(
            {
                'success': True,
                'data': {'user': UserMeSerializer(user).data},
                'meta': {},
            },
            status=status.HTTP_200_OK,
        )


class LogoutView(APIView):
    """POST /api/v1/auth/logout/ - Log out user and invalidate session."""
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]

    def post(self, request):
        serializer = LogoutSerializer(data={}, context={'request': request})
        serializer.is_valid(raise_exception=True)
        return Response({'success': True, 'data': {}, 'meta': {}}, status=status.HTTP_200_OK)


class UserMeView(APIView):
    """GET /api/v1/users/me/ - Retrieve current user profile information."""
    authentication_classes = [SessionAuthentication]
    permission_classes = [IsAuthenticated]

    def get(self, request):
        return Response(
            {
                'success': True,
                'data': UserMeSerializer(request.user).data,
                'meta': {},
            },
            status=status.HTTP_200_OK,
        )
