import os
import sys
# SpaceDock is installed as a package

project = 'SpaceDock API'
copyright = '2026, SpaceDock Team'
author = 'SpaceDock Team'

extensions = [
    'sphinx.ext.autodoc',
    'sphinx.ext.napoleon',
    'sphinx.ext.viewcode',
    'sphinx.ext.intersphinx',
]

templates_path = ['_templates']
exclude_patterns = ['_build', 'Thumbs.db', '.DS_Store']

html_theme = 'furo'
html_static_path = ['_static']

autodoc_default_options = {
    'members': True,
    'member-order': 'bysource',
    'special-members': '__init__',
}

intersphinx_mapping = {
    'python': ('https://docs.python.org/3/', None),
}
