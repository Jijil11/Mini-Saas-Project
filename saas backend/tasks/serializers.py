from rest_framework import serializers
from django.contrib.auth import get_user_model
from .models import ActivityLog, Project, Story, SubTask, Task, TaskAttachment, TaskComment,Tag

User = get_user_model()


class UserSimpleSerializer(serializers.ModelSerializer):
    role = serializers.SerializerMethodField()
    class Meta:
        model = User
        fields = ['id', 'username', 'is_staff','role']
        
    def get_role(self, obj):
        return "admin" if obj.is_staff else "user"


class StorySerializer(serializers.ModelSerializer):
    class Meta:
        model = Story
        fields = "__all__"
class SubTaskSerializer(serializers.ModelSerializer):
    class Meta:
        model = SubTask
        fields = "__all__"

class TaskSerializer(serializers.ModelSerializer):
    project_name = serializers.ReadOnlyField(source='project.name')
    assigned_to_username = serializers.ReadOnlyField(source='assigned_to.username')
    tags = serializers.StringRelatedField(many=True, read_only=True)
    subtasks = SubTaskSerializer(many=True, read_only=True)
    completion = serializers.SerializerMethodField()

    class Meta:
        model = Task
        fields = [
            'id', 'title', 'description', 'status',
            'project', 'assigned_to','priority','tags',
            'project_name', 'assigned_to_username', 'created_at','flag','subtasks','completion'
        ]
        read_only_fields = ['created_at']
    def get_completion(self, obj):
        return obj.completion_percentage()


class ProjectSerializer(serializers.ModelSerializer):
    members_details = UserSimpleSerializer(source='members', many=True, read_only=True)

    member_ids = serializers.PrimaryKeyRelatedField(
        many=True,
        queryset=User.objects.all(),
        source='members',
        required=False
    )

    class Meta:
        model = Project
        fields = [
            'id', 'name', 'description',
            'created_at', 'members_details', 'member_ids'
        ]
        read_only_fields = ['created_at']
class TaskCommentSerializer(serializers.ModelSerializer):
    author_name = serializers.ReadOnlyField(source="author.username")

    class Meta:
        model = TaskComment
        fields = [
            "id",
            "task",
            "author",
            "author_name",
            "content",
            "created_at",
            "updated_at",
        ]
        read_only_fields = ["author", "created_at", "updated_at"]
class TaskAttachmentSerializer(serializers.ModelSerializer):
    uploaded_by_name = serializers.ReadOnlyField(source="uploaded_by.username")

    class Meta:
        model = TaskAttachment
        fields = [
            "id",
            "task",
            "file",
            "uploaded_by",
            "uploaded_by_name",
            "created_at",
        ]
        read_only_fields = ["uploaded_by", "created_at"]
        
class ActivityLogSerializer(serializers.ModelSerializer):
    user_name = serializers.ReadOnlyField(source="user.username")
    task_project = serializers.SerializerMethodField()  

    class Meta:
        model = ActivityLog
        fields = [
            "id",
            "task",
            "task_project",
            "user",
            "user_name",
            "action",
            "description",
            "created_at",
        ]

    def get_task_project(self, obj):
        try:
            return obj.task.project.id if obj.task and obj.task.project else None
        except:
            return None
