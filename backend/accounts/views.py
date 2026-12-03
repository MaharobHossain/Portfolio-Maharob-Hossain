from django.conf import settings
from django.middleware.csrf import get_token
from django.utils.decorators import method_decorator
from django.views.decorators.csrf import ensure_csrf_cookie
from rest_framework import status
from rest_framework.permissions import AllowAny
from rest_framework.response import Response
from rest_framework.views import APIView
from rest_framework_simplejwt.exceptions import TokenError
from rest_framework_simplejwt.tokens import RefreshToken

from chat.models import ChatSession
from contact.models import ContactMessage
from projects.models import Project
from services.models import Service
from testimonials.models import Testimonial

from .permissions import IsAdminUserOnly
from .serializers import LoginSerializer, UserSerializer


def set_auth_cookies(response: Response, refresh: RefreshToken) -> None:
    access_max_age = int(settings.SIMPLE_JWT["ACCESS_TOKEN_LIFETIME"].total_seconds())
    refresh_max_age = int(settings.SIMPLE_JWT["REFRESH_TOKEN_LIFETIME"].total_seconds())

    response.set_cookie(
        key=settings.JWT_ACCESS_COOKIE,
        value=str(refresh.access_token),
        max_age=access_max_age,
        httponly=True,
        secure=settings.JWT_COOKIE_SECURE,
        samesite=settings.JWT_COOKIE_SAMESITE,
        path="/",
    )
    response.set_cookie(
        key=settings.JWT_REFRESH_COOKIE,
        value=str(refresh),
        max_age=refresh_max_age,
        httponly=True,
        secure=settings.JWT_COOKIE_SECURE,
        samesite=settings.JWT_COOKIE_SAMESITE,
        path="/",
    )


def clear_auth_cookies(response: Response) -> None:
    response.delete_cookie(settings.JWT_ACCESS_COOKIE, path="/", samesite=settings.JWT_COOKIE_SAMESITE)
    response.delete_cookie(settings.JWT_REFRESH_COOKIE, path="/", samesite=settings.JWT_COOKIE_SAMESITE)


@method_decorator(ensure_csrf_cookie, name="dispatch")
class CsrfTokenView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def get(self, request):
        return Response({"csrfToken": get_token(request)}, status=status.HTTP_200_OK)


@method_decorator(ensure_csrf_cookie, name="dispatch")
class LoginView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        serializer = LoginSerializer(data=request.data, context={"request": request})
        serializer.is_valid(raise_exception=True)
        user = serializer.validated_data["user"]
        refresh = RefreshToken.for_user(user)
        csrf_token = get_token(request)

        response = Response(
            {
                "user": UserSerializer(user).data,
                "csrfToken": csrf_token,
            },
            status=status.HTTP_200_OK,
        )
        set_auth_cookies(response, refresh)
        return response


class RefreshTokenView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        raw_refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE)
        if not raw_refresh:
            return Response({"detail": "Refresh token not found."}, status=status.HTTP_401_UNAUTHORIZED)

        try:
            old_refresh = RefreshToken(raw_refresh)
            user_id = old_refresh.get("user_id")
            from .models import User

            user = User.objects.filter(id=user_id, is_active=True).first()
            if not user or not (user.is_admin or user.is_superuser):
                return Response({"detail": "User not authorized."}, status=status.HTTP_401_UNAUTHORIZED)

            if settings.SIMPLE_JWT.get("ROTATE_REFRESH_TOKENS"):
                if settings.SIMPLE_JWT.get("BLACKLIST_AFTER_ROTATION"):
                    try:
                        old_refresh.blacklist()
                    except AttributeError:
                        pass
                new_refresh = RefreshToken.for_user(user)
            else:
                new_refresh = old_refresh

            response = Response(
                {
                    "detail": "Token refreshed.",
                    "csrfToken": get_token(request),
                },
                status=status.HTTP_200_OK,
            )
            set_auth_cookies(response, new_refresh)
            return response
        except TokenError:
            response = Response({"detail": "Invalid or expired refresh token."}, status=status.HTTP_401_UNAUTHORIZED)
            clear_auth_cookies(response)
            return response


class LogoutView(APIView):
    permission_classes = [AllowAny]
    authentication_classes = []

    def post(self, request):
        raw_refresh = request.COOKIES.get(settings.JWT_REFRESH_COOKIE)
        if raw_refresh:
            try:
                token = RefreshToken(raw_refresh)
                token.blacklist()
            except (TokenError, AttributeError):
                pass
        response = Response({"detail": "Logged out successfully."}, status=status.HTTP_200_OK)
        clear_auth_cookies(response)
        return response


@method_decorator(ensure_csrf_cookie, name="dispatch")
class MeView(APIView):
    permission_classes = [IsAdminUserOnly]

    def get(self, request):
        return Response(
            {
                "user": UserSerializer(request.user).data,
                "csrfToken": get_token(request),
            },
            status=status.HTTP_200_OK,
        )


class DashboardStatsView(APIView):
    permission_classes = [IsAdminUserOnly]

    def get(self, request):
        return Response(
            {
                "total_projects": Project.objects.count(),
                "published_projects": Project.objects.filter(is_published=True).count(),
                "total_services": Service.objects.count(),
                "published_services": Service.objects.filter(is_published=True).count(),
                "total_testimonials": Testimonial.objects.count(),
                "published_testimonials": Testimonial.objects.filter(is_published=True).count(),
                "total_messages": ContactMessage.objects.count(),
                "unread_messages": ContactMessage.objects.filter(is_read=False).count(),
                "total_chats": ChatSession.objects.count(),
                "unread_chats": ChatSession.objects.filter(has_unread_visitor_message=True).count(),
            },
            status=status.HTTP_200_OK,
        )
