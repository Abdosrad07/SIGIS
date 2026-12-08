import os
import sys

# Add the backend directory to the path
sys.path.insert(0, 'd:\\GitHub\\SIGIS\\backend')

os.chdir('d:\\GitHub\\SIGIS\\backend')

import django
django.setup()

# Generate migrations for the accounts app
from django.core.management import call_command
call_command('makemigrations', 'accounts', verbosity=2)

print("Migration creation completed")