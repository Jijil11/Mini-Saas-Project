from django.contrib.auth.models import AbstractUser
from django.db import models

class CustomUser(AbstractUser):
    ROLE_CHOICES = (
        ('admin', 'Project Administrator'),
        ('user', 'Team Member'),
    )
    
    email = models.EmailField(unique=True) # Ensure emails are unique for production
    role = models.CharField(
        max_length=10, 
        choices=ROLE_CHOICES, 
        default='user'
    )

    def __str__(self):
        return f"{self.username} ({self.role})"