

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
        data = {'username': 'loginuser', 'password': 'loginpassword123'}
        serializer = LoginSerializer(data=data, context={'request': self.client})
        self.assertTrue(serializer.is_valid())
        validated_data = serializer.validated_data
        self.assertIsNotNone(validated_data['user'])
        self.assertEqual(validated_data['user'].username, 'loginuser')

    def test_login_invalid_credentials(self):
        """Test login with invalid credentials."""
        data = {'username': 'loginuser', 'password': 'wrongpassword'}
        serializer = LoginSerializer(data=data, context={'request': self.client})
        self.assertFalse(serializer.is_valid())
        self.assertIn('error', serializer.errors)


class LogoutSerializerTest(APITestCase):
    """Test LogoutSerializer."""

    def setUp(self):
        self.user = User.objects.create_user(
            username='logoutuser',
            email='logout@example.com',
            password='logoutpassword123',
        )
        self.client.force_authenticate(user=self.user)

    def test_logout_authenticated_user(self):
        """Test logout for authenticated user."""
        data = {}
        serializer = LogoutSerializer(data=data, context={'request': self.client})
        self.assertTrue(serializer.is_valid())
        validated_data = serializer.validated_data
        self.assertIn('detail', validated_data)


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
        })
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertIn('data', response.data)
        self.assertIn('user', response.data['data'])
        self.assertEqual(response.data['meta'], {})

    def test_login_invalid_credentials(self):
        """Test login with invalid credentials returns error."""
        response = self.client.post('/api/v1/auth/login/', {
            'username': 'viewloginuser',
            'password': 'wrongpassword',
        })
        self.assertEqual(response.status_code, status.HTTP_400_BAD_REQUEST)


class LogoutViewTest(APITestCase):
    """Test LogoutView."""

    def setUp(self):
        self.user = User.objects.create_user(
            username='viewlogoutuser',
            email='viewlogout@example.com',
            password='viewlogoutpassword123',
        )
        self.client.force_authenticate(user=self.user)
        self.client.post('/api/v1/auth/login/', {
            'username': 'viewlogoutuser',
            'password': 'viewlogoutpassword123',
        })

    def test_logout_success(self):
        """Test successful logout."""
        response = self.client.post('/api/v1/auth/logout/', {})
        self.assertEqual(response.status_code, status.HTTP_200_OK)
        self.assertTrue(response.data['success'])
        self.assertEqual(response.data['data'], {})
        self.assertEqual(response.data['meta'], {})



class PermissionTests(TestCase):
    """Test custom permissions."""

    def setUp(self):
        self.admin_user = User.objects.create_user(
            username='adminuser',
            email='admin@example.com',
            password='adminpassword123',
        )
        self.admin_user.profile.role = 'ADMIN'
        self.admin_user.profile.save()

        self.personnel_user = User.objects.create_user(
            username='personneluser',
            email='personnel@example.com',
            password='personnelpassword123',
        )
        self.personnel_user.profile.role = 'PERSONNEL'
        self.personnel_user.profile.save()

        self.enseignant_user = User.objects.create_user(
            username='enseignantuser',
            email='enseignant@example.com',
            password='enseignantpassword123',
        )
        self.enseignant_user.profile.role = 'ENSEIGNANT'
        self.enseignant_user.profile.save()

        self.etudiant_user = User.objects.create_user(
            username='etudiantuser',
            email='etudiant@example.com',
            password='etudiantpassword123',
        )
        self.etudiant_user.profile.role = 'ETUDIANT'
        self.etudiant_user.profile.save()

    def test_is_admin_user_permission(self):
        """Test IsAdminUser permission."""
        from .permissions import IsAdminUser
        permission = IsAdminUser()
        from django.http import HttpRequest
        request = HttpRequest()
        request.user = self.admin_user
        self.assertTrue(permission.has_permission(request, None))
        request.user = self.personnel_user
        self.assertFalse(permission.has_permission(request, None))

    def test_is_owner_or_admin(self):
        """Test IsOwnerOrAdmin permission."""
        from .permissions import IsOwnerOrAdmin
        permission = IsOwnerOrAdmin()
        
        # Admin can edit any profile
        from django.http import HttpRequest
        request = HttpRequest()
        request.user = self.admin_user
        admin_profile = type('obj', (object,), {'user': self.admin_user})()
        self.assertTrue(permission.has_object_permission(request, None, admin_profile))
        
        # Owner can edit own profile
        request.user = self.etudiant_user
        owner_profile = type('obj', (object,), {'user': self.etudiant_user})()
        self.assertTrue(permission.has_object_permission(request, None, owner_profile))