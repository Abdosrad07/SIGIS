from rest_framework import permissions


class IsOwner(permissions.BasePermission):
    """Only the owner can access the object."""

    def has_object_permission(self, request, view, obj):
        return getattr(obj, 'applicant_id', None) == request.user.id


class IsStaffOrReadOnly(permissions.BasePermission):
    """Staff can write, others read only their own objects."""

    def has_permission(self, request, view):
        if request.method in permissions.SAFE_METHODS:
            return bool(request.user and request.user.is_authenticated)
        return bool(request.user and (request.user.is_staff or request.user.is_superuser))

    def has_object_permission(self, request, view, obj):
        if request.user and (request.user.is_staff or request.user.is_superuser):
            return True
        if request.method in permissions.SAFE_METHODS:
            return getattr(obj, 'applicant_id', None) == request.user.id
        return False


class IsStaffWrite(permissions.BasePermission):
    """Only staff/superuser or admin/personnel profile can write."""

    def has_permission(self, request, view):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_staff or user.is_superuser:
            return True
        profile = getattr(user, 'profile', None)
        return bool(profile and profile.role in ('ADMIN', 'PERSONNEL'))


class IsOwnerOrStaff(permissions.BasePermission):
    """Owner or staff/admin/personnel can access."""

    def has_object_permission(self, request, view, obj):
        user = request.user
        if not user or not user.is_authenticated:
            return False
        if user.is_staff or user.is_superuser:
            return True
        profile = getattr(user, 'profile', None)
        if profile and profile.role in ('ADMIN', 'PERSONNEL'):
            return True
        return getattr(obj, 'applicant_id', None) == user.id
