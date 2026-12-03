from rest_framework.permissions import SAFE_METHODS, BasePermission


def is_portfolio_admin(user) -> bool:
    return bool(user and user.is_authenticated and (user.is_admin or user.is_superuser))


class IsAdminUserOnly(BasePermission):
    """Allow access strictly to authenticated portfolio admin users."""

    def has_permission(self, request, view) -> bool:
        return is_portfolio_admin(request.user)


class IsAdminOrReadOnly(BasePermission):
    """Allow read-only access to anyone, and write access only to admins."""

    def has_permission(self, request, view) -> bool:
        if request.method in SAFE_METHODS:
            return True
        return is_portfolio_admin(request.user)
