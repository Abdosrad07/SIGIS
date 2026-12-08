from rest_framework import permissions


class IsAuthenticated(permissions.BasePermission):
    """Custom permission: user must be authenticated."""

    def has_permission(self, request, view):
        return request.user and request.user.is_authenticated


class IsOwner(permissions.BasePermission):
    """Permission: only the owner of the object can access it."""

    def has_object_permission(self, request, view, obj):
        # Owner can be the applicant (user who created the admission)
        return obj.applicant_id == request.user.id


class IsStaffOrReadOnly(permissions.BasePermission):
    """Permission: staff/superuser can write, others can only read."""

    def has_permission(self, request, view):
        # Read permissions are allowed for any authenticated user
        if request.method in permissions.SAFE_METHODS:
            return request.user and request.user.is_authenticated
        # Write permissions are only for staff/superuser
        return request.user and (request.user.is_staff or request.user.is_superuser)

    def has_object_permission(self, request, view, obj):
        # Staff/superuser can always access
        if request.user and (request.user.is_staff or request.user.is_superuser):
            return True
        # Others can only read their own object
        return obj.applicant_id == request.user.id


class IsStaffWrite(permissions.BasePermission):
    """Permission: only staff/superuser can write/modify status."""

    def has_permission(self, request, view):
        return request.user and (request.user.is_staff or request.user.is_superuser)


class IsOwnerOrStaff(permissions.BasePermission):
    """Permission: owner can edit, staff can fully access."""

    def has_object_permission(self, request, view, obj):
        # Staff/superuser has full access
        if request.user and (request.user.is_staff or request.user.is_superuser):
            return True
        # Owner can view and edit their own DRAFT admissions
        if obj.applicant_id == request.user.id:
            return True
        return False