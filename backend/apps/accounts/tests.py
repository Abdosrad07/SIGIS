from django.contrib.auth.models import User
from django.test import TestCase
from rest_framework import status
from rest_framework.test import APIClient, APITestCase

from .serializers import LoginSerializer, LogoutSerializer


class LoginSerializerTest(APITestCase):
    """Test LoginSerializer."""

    def setUp(self):
        self.user = User.objects.create_user(
            username='loginuser',
            email='login@example.com',
            password='loginpassword123',
        )

    def test_login_valid_credentials(self):
        """Test login with valid credentials."""
        factory = APIClient()
        # Build a request with session
        from django.test import RequestFactory
        from django.contrib.sessions.middleware import SessionMiddleware

        rf = RequestFactory()
        request = rf.post('/api/v1/auth/login/')
        middleware = SessionMiddleware(lambda req: None)
        middleware.process_request(request)
        request.session.save()

        serializer = LoginSerializer(data={'username': 'loginuser', 'password': 'loginpassword123'}, context={'request': request})
        self.assertTrue(serializer.is_valid(), serializer.errors)
        self.assertEqual(serializer.validated_data['user'].username, 'loginuser')

    def test_login_invalid_credentials(self):
        """Test login with invalid credentials."""
        from django.test import RequestFactory
        from django.contrib.sessions.middleware import SessionMiddleware

        rf = RequestFactory()
        request = rf.post('/api/v1/auth/login/')
        middleware = SessionMiddleware(lambda req: None)
        middleware.process_request(request)
        request.session.save()

        serializer = LoginSerializer(data={'username': 'loginuser', 'password': 'wrongpassword'}, context={'request': request})
        self.assertFalse(serializer.is_valid())
        self.assertIn('non_field_errors', serializer.errors)


class LogoutSerializerTest(APITestCase):
    """Test LogoutSerializer."""

    def setUp(self):
        self.user = User.objects.create_user(
            username='logoutuser',
            email='logout@example.com',
            password='logoutpassword123',
        )

    def test_logout_authenticated_user(self):
        """Test logout for authenticated user."""
        from django.test import RequestFactory
        from django.contrib.sessions.middleware import SessionMiddleware

        rf = RequestFactory()
        request = rf.post('/api/v1/auth/logout/')
        middleware = SessionMiddleware(lambda req: None)
        middleware.process_request(request)
        request.session.save()
        request.user = self.user

        serializer = LogoutSerializer(data={}, context={'request': request})
        self.assertTrue(serializer.is_valid(), serializer.errors)


class LoginViewTest(APITestCase):
    """Test LoginView."""

    def setUp(self):
        self.user = User.objects.create_user(
            username='viewloginuser',
            email='viewlogin@example.com',
            password='viewloginpassword123',
        )
        self.client = APIClient()

    def test_login_success(self):
        """Test successful login returns success format."""
        response = self.client.post('/api/v1/auth/login/', {
            'username': 'viewloginuser',
            'password': 'viewloginpassword123',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertIn('user', response.data['data'])
        self.assertEqual(response.data['meta'], {})

    def test_login_invalid_credentials(self):
        """Test login with invalid credentials returns error."""
        response = self.client.post('/api/v1/auth/login/', {
            'username': 'viewloginuser',
            'password': 'wrongpassword',
        }, format='json')
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class LogoutViewTest(APITestCase):
    """Test LogoutView."""

    def setUp(self):
        self.user = User.objects.create_user(
            username='viewlogoutuser',
            email='viewlogout@example.com',
            password='viewlogoutpassword123',
        )
        self.client = APIClient()

    def test_logout_success(self):
        """Test successful logout."""
        self.client.login(username='viewlogoutuser', password='viewlogoutpassword123')
        response = self.client.post('/api/v1/auth/logout/', {}, format='json')
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])


class PermissionTests(TestCase):
    """Test custom permissions."""

    def setUp(self):
        self.admin_user = User.objects.create_user(username='adminuser', password='adminpassword123')
        self.admin_user.profile.role = 'ADMIN'
        self.admin_user.profile.save()

        self.personnel_user = User.objects.create_user(username='personneluser', password='personnelpassword123')
        self.personnel_user.profile.role = 'PERSONNEL'
        self.personnel_user.profile.save()

        self.etudiant_user = User.objects.create_user(username='etudiantuser', password='etudiantpassword123')
        self.etudiant_user.profile.role = 'ETUDIANT'
        self.etudiant_user.profile.save()

    def test_is_admin_user_permission(self):
        from .permissions import IsAdminUser
        from django.test import RequestFactory
        permission = IsAdminUser()
        rf = RequestFactory()
        request = rf.get('/')
        request.user = self.admin_user
        self.assertTrue(permission.has_permission(request, None))
        request.user = self.personnel_user
        self.assertFalse(permission.has_permission(request, None))

    def test_is_owner_or_admin(self):
        from .permissions import IsOwnerOrAdmin
        from django.test import RequestFactory
        permission = IsOwnerOrAdmin()
        rf = RequestFactory()
        request = rf.get('/')

        request.user = self.admin_user
        self.assertTrue(permission.has_object_permission(request, None, self.etudiant_user.profile))

        request.user = self.etudiant_user
        self.assertTrue(permission.has_object_permission(request, None, self.etudiant_user.profile))
