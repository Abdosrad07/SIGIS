from rest_framework import permissions


class IsAuthenticatedAndActive(permissions.BasePermission):
    """Custom permission: user must be authenticated and active."""
    message = 'Authentication required or account inactive.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.is_active


class IsAdminUser(permissions.BasePermission):
    """Permission: only admin users can access."""
    message = 'Only administrators can perform this action.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.profile.role == 'ADMIN'


class IsPersonnelOrAbove(permissions.BasePermission):
    """Permission: personnel, enseignant, or admin can access."""
    message = 'Insufficient permissions for this resource.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.profile.role in ['ADMIN', 'PERSONNEL', 'ENSEIGNANT']


class IsEnseignantOrAdmin(permissions.BasePermission):
    """Permission: enseignant or admin can access."""
    message = 'Teaching staff or administrators only.'

    def has_permission(self, request, view):
        if not request.user or not request.user.is_authenticated:
            return False
        return request.user.profile.role in ['ADMIN', 'ENSEIGNANT']


class IsOwnerOrAdmin(permissions.BasePermission):
    """Permission: user can edit own profile, admin can edit any profile."""
    message = 'You can only edit your own profile.'

    def has_object_permission(self, request, view, obj):
        if request.user.profile.role == 'ADMIN':
            return True
        return obj == request.user.profile


class IsOwnerReadOnly(permissions.BasePermission):
    """Permission: user can only read own profile, cannot modify role."""
    message = 'You cannot modify your role via the API.'

    def has_object_permission(self, request, view, obj):
        # Read access: owner or admin
        if request.user.profile.role == 'ADMIN':
            return True
        if obj.user == request.user:
            return True
        return False

    def validate_role_change(self, validated_data, instance):
        """Prevent role modification from frontend."""
        # If role is being provided in the data, reject it
        if 'role' in validated_data:
            raise serializers.ValidationError(
                {'error': {'code': 'ROLE_MODIFICATION_FORBIDDEN', 'message': 'La modification du rôle est interdite.'}}
            )
        return validated_data