from django.urls import path, include
from rest_framework.routers import DefaultRouter
from .views import ActivityLogViewSet, StoryViewSet, SubTaskViewSet, TaskAttachmentViewSet, TaskCommentViewSet, TaskViewSet, ProjectViewSet, UserViewSet, project_analytics

router = DefaultRouter()

router.register(r'tasks', TaskViewSet, basename='task')
router.register(r'projects', ProjectViewSet, basename='project')
router.register(r'stories', StoryViewSet,basename='story')
router.register(r'users', UserViewSet, basename='user')
router.register(r'comments', TaskCommentViewSet,basename='comment')
router.register(r"attachments", TaskAttachmentViewSet)
router.register(r"activities", ActivityLogViewSet,basename="activity")
router.register(r"subtasks", SubTaskViewSet,basename="subtask")

urlpatterns = [
    path('', include(router.urls)),
 path('analytics/<int:project_id>/', project_analytics),
]