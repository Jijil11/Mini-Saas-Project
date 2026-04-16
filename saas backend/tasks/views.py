from django.db import models
from rest_framework.viewsets import ModelViewSet
from rest_framework import viewsets, permissions, status
from rest_framework.decorators import action
from rest_framework.response import Response
from rest_framework.exceptions import PermissionDenied, ValidationError
from django.contrib.auth import get_user_model
from django.shortcuts import get_object_or_404
from .models import ActivityLog, Project, Story, SubTask, Task, TaskAttachment, TaskComment
from .serializers import ActivityLogSerializer, ProjectSerializer, StorySerializer, SubTaskSerializer, TaskAttachmentSerializer, TaskCommentSerializer, TaskSerializer, UserSimpleSerializer
from django.db.models import Q, Count
from django.db.models.functions import TruncDate
from rest_framework.decorators import api_view

from django.utils.timezone import now, timedelta
from .models import Task

User = get_user_model()


class UserViewSet(viewsets.ReadOnlyModelViewSet):
    queryset = User.objects.all()
    serializer_class = UserSimpleSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    @action(detail=False, methods=['get'], url_path='me')
    def me(self, request):
        serializer = self.get_serializer(request.user)
        return Response(serializer.data)


class ProjectViewSet(viewsets.ModelViewSet):
    serializer_class = ProjectSerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Project.objects.all()

        return (
            Project.objects.filter(owner=self.request.user) |
            Project.objects.filter(members=self.request.user)
        ).distinct()

    def perform_create(self, serializer):
        project = serializer.save(owner=self.request.user)
        project.members.add(self.request.user)

    @action(detail=True, methods=['get'])
    def invite_link(self, request, pk=None):
        project = self.get_object()
        return Response({
            "invite_link": f"http://localhost:5173/invite/{project.invite_token}"
        })

    @action(detail=False, methods=['post'], url_path='join-by-token')
    def join_by_token(self, request):
        token = request.data.get("token")

        try:
            project = Project.objects.get(invite_token=token)
        except Project.DoesNotExist:
            return Response({"error": "Invalid link"}, status=400)

        project.members.add(request.user)

        return Response({
            "project_id": project.id
        })
    @action(detail=True, methods=['post'], url_path='remove-member')
    def remove_member(self, request, pk=None):
        project = self.get_object()
        user_id = request.data.get("user_id")

        if not request.user.is_staff and request.user != project.owner:
            raise PermissionDenied("Not allowed")

        try:
            user = User.objects.get(id=user_id)
            project.members.remove(user)
            return Response({"message": "Member removed"})
        except User.DoesNotExist:
            return Response({"error": "User not found"}, status=404)    


class TaskViewSet(viewsets.ModelViewSet):
    serializer_class = TaskSerializer
    permission_classes = [permissions.IsAuthenticated]
    
    def get_queryset(self):
        user = self.request.user
        project_id = self.request.query_params.get("project")

        queryset = Task.objects.all()

        if project_id:
            try:
                project_id = int(project_id)
                queryset = queryset.filter(project_id=project_id)
            except ValueError:
                pass

        if user.is_staff:
            return queryset

        user_projects = (
            Project.objects.filter(owner=user) |
            Project.objects.filter(members=user)
        )

        return queryset.filter(project__in=user_projects).distinct()
    
    def destroy(self, request, *args, **kwargs):
        if not request.user.is_staff:
            raise PermissionDenied("Only admin can delete tasks")

        return super().destroy(request, *args, **kwargs)

    def perform_create(self, serializer):
        project_id = self.request.data.get("project")
        project = get_object_or_404(Project, id=project_id)

        if not (
            self.request.user == project.owner or
            self.request.user in project.members.all() or
            self.request.user.is_staff
        ):
            raise PermissionDenied("Not allowed")

        serializer.save(
            project=project,
            status=self.request.data.get("status", "backlog")
        )

    def perform_update(self, serializer):
        instance = self.get_object()
        user = self.request.user

        old_status = instance.status
        old_assigned = instance.assigned_to
        old_priority = instance.priority
        old_flag = instance.flag
        
        if 'status' in self.request.data:
            if not (
                user == instance.assigned_to or
                user.is_staff
            ):
                raise PermissionDenied("Only assigned user or admin can change status")

        if 'assigned_to' in self.request.data:
            if not user.is_staff:
                raise PermissionDenied("Only admin can assign tasks")

        updated_task = serializer.save()
        
        if old_status != updated_task.status:
            ActivityLog.objects.create(
                task=instance,
                user=user,
                action="status_changed",
                description=f"{user.username} changed status {old_status} → {updated_task.status}"
            )

        if old_assigned != updated_task.assigned_to:
            ActivityLog.objects.create(
                task=instance,
                user=user,
                action="assignment_changed",
                description=f"{user.username} assigned task to {updated_task.assigned_to}"
            )

        if old_priority != updated_task.priority:
            ActivityLog.objects.create(
                task=instance,
                user=user,
                action="priority_changed",
                description=f"{user.username} changed priority {old_priority} → {updated_task.priority}"
            )

        if old_flag != updated_task.flag:
            ActivityLog.objects.create(
                task=instance,
                user=user,
                action="flag_changed",
                description=f"{user.username} changed flag to {updated_task.flag}"
            )
class StoryViewSet(viewsets.ModelViewSet):
    serializer_class = StorySerializer
    permission_classes = [permissions.IsAuthenticated]

    def get_queryset(self):
        if self.request.user.is_staff:
            return Story.objects.all()

        user_projects = Project.objects.filter(owner=self.request.user) | \
                        Project.objects.filter(members=self.request.user)

        return Story.objects.filter(project__in=user_projects).distinct()


class TaskCommentViewSet(ModelViewSet):
    serializer_class = TaskCommentSerializer
    def get_queryset(self):
        user = self.request.user
        task_id = self.request.query_params.get("task")

        queryset = TaskComment.objects.filter(
            Q(task__assigned_to=user) |
            Q(task__project__owner=user) |
            Q(author=user)
        )

        if task_id:
            queryset = queryset.filter(task_id=task_id)

        return queryset.distinct().order_by("-created_at")
        

    def perform_create(self, serializer):
        task = serializer.validated_data["task"]
        user = self.request.user

        if not (
            user == task.assigned_to or
            user.is_staff
        ):
            raise PermissionDenied("Only assigned user or admin can comment")

        comment=serializer.save(author=user)
        
        ActivityLog.objects.create(
            task=comment.task,
            user=user,
            action="comment_added",
            description=f"{user.username} added a comment"
        )

    def perform_update(self, serializer):
        user = self.request.user
        comment = serializer.instance

        if not (
            user == comment.author or
            user.is_staff
        ):
            raise PermissionDenied("Edit not allowed")

        serializer.save()

    def perform_destroy(self, instance):

        user = self.request.user

        if not (
            user == instance.author or
            user.is_staff
        ):
            raise PermissionDenied("Delete not allowed")

        instance.delete()

class TaskAttachmentViewSet(ModelViewSet):
    queryset = TaskAttachment.objects.all()
    serializer_class = TaskAttachmentSerializer

    def perform_create(self, serializer):
        file = self.request.FILES.get("file")

        if file.size > 5 * 1024 * 1024:
            raise ValidationError("File too large (max 5MB)")

        attachment=serializer.save(uploaded_by=self.request.user)
        
        ActivityLog.objects.create(
        task=attachment.task,
        user=self.request.user,
        action="file_uploaded",
        description=f"{self.request.user.username} uploaded {attachment.file.name}"
        )
        
    def perform_destroy(self, instance):
        user = self.request.user

        if not (
            user == instance.uploaded_by or
            user == instance.task.assigned_to or
            user.is_staff
        ):
            raise PermissionDenied("Not allowed to delete this file")

        instance.delete()

class ActivityLogViewSet(ModelViewSet):
    serializer_class = ActivityLogSerializer

    def get_queryset(self):
        project_id = self.request.query_params.get("project")

        queryset = ActivityLog.objects.all()

        if project_id and project_id != "undefined":
            try:
                queryset = queryset.filter(
                    task__project_id=int(project_id)
                )
            except ValueError:
                pass  

        return queryset.order_by("-created_at")
class SubTaskViewSet(ModelViewSet):
    queryset = SubTask.objects.all()
    serializer_class = SubTaskSerializer

    def perform_create(self, serializer):
        task = serializer.validated_data.get("task")

        if not task:
            raise ValidationError("Task is required")

        subtask = serializer.save()

        if self.request.user.is_authenticated:
            ActivityLog.objects.create(
                task=task,
                user=self.request.user,
                action="subtask_created",
                description=f"{self.request.user.username} added a subtask"
            )

    def perform_update(self, serializer):
        subtask = serializer.save()

        if subtask.task and self.request.user.is_authenticated:
            ActivityLog.objects.create(
                task=subtask.task,
                user=self.request.user,
                action="subtask_updated",
                description=f"{self.request.user.username} updated a subtask"
            )
            
@api_view(["GET"])
def project_analytics(request, project_id):
    tasks = Task.objects.filter(project_id=project_id)

    # ✅ TOTAL + COMPLETED
    total = tasks.count()
    completed = tasks.filter(status__iexact="done")

    completion_percentage = (completed.count() / total * 100) if total else 0

    # ✅ ACTIVE USERS
    active_users = (
        tasks.exclude(assigned_to=None)
        .values("assigned_to")
        .distinct()
        .count()
    )

    # ✅ FAST TIMELINE (SINGLE QUERY)
    timeline_qs = (
        completed
        .annotate(date=TruncDate("updated_at"))
        .values("date")
        .annotate(count=Count("id"))
        .order_by("date")
    )

    timeline = [
        {
            "date": item["date"].strftime("%a"),
            "count": item["count"],
        }
        for item in timeline_qs
    ]

    return Response({
        "completed_tasks": completed.count(),
        "active_users": active_users,
        "completion_percentage": round(completion_percentage, 2),
        "timeline": timeline,
    })
            

