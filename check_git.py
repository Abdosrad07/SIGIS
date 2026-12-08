import git
repo = git.Repo(r'd:\\GitHub\\SIGIS')
print('Current branch:', repo.head.ref.name)
print('Branches:', [b.name for b in repo.branches])
print('Is clean (dirty):', repo.is_dirty())
print('Untracked files:', repo.untracked_files)