from rest_framework import filters, permissions, viewsets
from .models import Job
from .serializers import JobSerializer


class JobViewSet(viewsets.ModelViewSet):
    serializer_class = JobSerializer
    permission_classes = [permissions.IsAuthenticated]
    filter_backends = [filters.SearchFilter]
    search_fields = ["company", "role"]

    def get_queryset(self):
        jobs = Job.objects.filter(user=self.request.user).order_by("-applied_date")
        status = self.request.query_params.get("status")
        if status:
            jobs = jobs.filter(status=status)
        return jobs

    def perform_create(self, serializer):
        serializer.save(user=self.request.user)

from rest_framework import generics
from .serializers import RegisterSerializer


class RegisterView(generics.CreateAPIView):
    serializer_class = RegisterSerializer
    permission_classes = [permissions.AllowAny]