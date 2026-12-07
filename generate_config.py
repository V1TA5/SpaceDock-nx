#!/usr/bin/env python3
"""Generate config.ini at container startup from runtime environment variables."""

import json
import os
import tempfile


def get_env(name, default=''):
    return os.environ.get(name, default)


def to_bool(value):
    return value.lower() in ('true', '1', 'yes')


def ini_escape(value):
    """Escape a runtime value for ConfigParser interpolation and line parsing."""
    return str(value).replace('\r', ' ').replace('\n', ' ').replace('%', '%%')


def generate_config():
    environment = get_env('ENVIRONMENT', 'dev')
    site_name = get_env('SITE_NAME', 'Spacedock.Info')
    caption = get_env('CAPTION', 'A community modding site for Kerbal Space Program')
    support_mail = get_env('SUPPORT_MAIL', 'support@spacedock.info')
    activation_mail = get_env('ACTIVATION_MAIL', '')
    source_code = get_env('SOURCE_CODE', 'https://github.com/KSP-SpaceDock/SpaceDock')

    support_channels_raw = get_env('SUPPORT_CHANNELS', '')
    if support_channels_raw:
        try:
            support_channels = json.dumps(json.loads(support_channels_raw))
        except json.JSONDecodeError:
            support_channels = '{"Discord": "https://discord.gg/htPQYqC"}'
    else:
        support_channels = '{"Discord": "https://discord.gg/htPQYqC"}'

    values = {
        'donation_link': get_env('DONATION_LINK', ''),
        'donation_header_link': 'true' if to_bool(get_env('DONATION_HEADER_LINK', 'false')) else 'false',
        'registration': 'true' if to_bool(get_env('REGISTRATION', 'true')) else 'false',
        'ksp_game_id': get_env('KSP_GAME_ID', ''),
        'ksp2_game_id': get_env('KSP2_GAME_ID', ''),
        'thumbnail_size': get_env('THUMBNAIL_SIZE', '320x195'),
        'thumbnail_quality': get_env('THUMBNAIL_QUALITY', '80'),
        'protocol': get_env('PROTOCOL', 'http'),
        'domain': get_env('DOMAIN', 'localhost:5080'),
        'secret_key': get_env('SECRET_KEY', 'development-only-secret'),
        'cdn_domain': get_env('CDN_DOMAIN', ''),
        'cdn_internal': get_env('CDN_INTERNAL', ''),
        'use_x_accel': get_env('USE_X_ACCEL', 'false'),
        'smtp_host': get_env('SMTP_HOST', ''),
        'smtp_port': get_env('SMTP_PORT', ''),
        'smtp_user': get_env('SMTP_USER', ''),
        'smtp_password': get_env('SMTP_PASSWORD', ''),
        'smtp_tls': 'true' if to_bool(get_env('SMTP_TLS', 'false')) else 'false',
        'error_to': get_env('ERROR_TO', ''),
        'error_from': get_env('ERROR_FROM', ''),
        'connection_string': get_env('CONNECTION_STRING', 'postgresql://postgres:dev@db:5432/spacedock'),
        'redis_connection': get_env('REDIS_CONNECTION', 'redis://redis:6379/0'),
        'storage': get_env('STORAGE', '/opt/spacedock/storage'),
        'hook_secret': get_env('HOOK_SECRET', ''),
        'hook_repository': get_env('HOOK_REPOSITORY', 'KSP-SpaceDock/SpaceDock'),
        'hook_branch': get_env('HOOK_BRANCH', 'master'),
        'restart_command': get_env('RESTART_COMMAND', 'systemd-restart.sh'),
        'project_wonderful_id': get_env('PROJECT_WONDERFUL_ID', ''),
        'google_analytics_id': get_env('GOOGLE_ANALYTICS_ID', ''),
        'google_analytics_domain': get_env('GOOGLE_ANALYTICS_DOMAIN', ''),
        'disqus_id': get_env('DISQUS_ID', ''),
        'profile_dir': get_env('PROFILE_DIR', ''),
        'profile_threshold_ms': get_env('PROFILE_THRESHOLD_MS', ''),
        'requests_per_profile': get_env('REQUESTS_PER_PROFILE', ''),
        'clamav_host': get_env('CLAMAV_HOST', ''),
        'clamav_port': get_env('CLAMAV_PORT', ''),
        'clamav_quarantine_folder': get_env('CLAMAV_QUARANTINE_FOLDER', ''),
        'clamav_fail_open': 'true' if to_bool(get_env('CLAMAV_FAIL_OPEN', 'true')) else 'false',
    }

    config = f"""[meta]
environment={ini_escape(environment)}

[{ini_escape(environment)}]
site-name={ini_escape(site_name)}
caption={ini_escape(caption)}
support-mail={ini_escape(support_mail)}
activation-mail={ini_escape(activation_mail)}
source-code={ini_escape(source_code)}
support-channels={ini_escape(support_channels)}
donation-link={ini_escape(values['donation_link'])}
donation-header-link={ini_escape(values['donation_header_link'])}
registration={ini_escape(values['registration'])}
ksp-game-id={ini_escape(values['ksp_game_id'])}
ksp2-game-id={ini_escape(values['ksp2_game_id'])}
thumbnail_size={ini_escape(values['thumbnail_size'])}
thumbnail_quality={ini_escape(values['thumbnail_quality'])}
protocol={ini_escape(values['protocol'])}
domain={ini_escape(values['domain'])}
secret-key={ini_escape(values['secret_key'])}
cdn-domain={ini_escape(values['cdn_domain'])}
cdn-internal={ini_escape(values['cdn_internal'])}
use-x-accel={ini_escape(values['use_x_accel'])}
smtp-host={ini_escape(values['smtp_host'])}
smtp-port={ini_escape(values['smtp_port'])}
smtp-user={ini_escape(values['smtp_user'])}
smtp-password={ini_escape(values['smtp_password'])}
smtp-tls={ini_escape(values['smtp_tls'])}
error-to={ini_escape(values['error_to'])}
error-from={ini_escape(values['error_from'])}
connection-string={ini_escape(values['connection_string'])}
redis-connection={ini_escape(values['redis_connection'])}
storage={ini_escape(values['storage'])}
hook_secret={ini_escape(values['hook_secret'])}
hook_repository={ini_escape(values['hook_repository'])}
hook_branch={ini_escape(values['hook_branch'])}
restart_command={ini_escape(values['restart_command'])}
project_wonderful_id={ini_escape(values['project_wonderful_id'])}
google_analytics_id={ini_escape(values['google_analytics_id'])}
google_analytics_domain={ini_escape(values['google_analytics_domain'])}
disqus_id={ini_escape(values['disqus_id'])}
profile-dir={ini_escape(values['profile_dir'])}
profile-threshold-ms={ini_escape(values['profile_threshold_ms'])}
requests-per-profile={ini_escape(values['requests_per_profile'])}
clamav-host={ini_escape(values['clamav_host'])}
clamav-port={ini_escape(values['clamav_port'])}
clamav-quarantine-folder={ini_escape(values['clamav_quarantine_folder'])}
clamav-fail-open={ini_escape(values['clamav_fail_open'])}
"""
    return config


def write_config(path='config.ini'):
    """Atomically write runtime config with private permissions.

    Backend and Celery share the development source bind mount and can start
    together. Atomic replacement prevents either process from reading a
    partially-written config file.
    """
    directory = os.path.dirname(os.path.abspath(path))
    fd, temporary_path = tempfile.mkstemp(prefix='.config.ini.', suffix='.tmp', dir=directory)
    try:
        with os.fdopen(fd, 'w', encoding='utf-8') as config_file:
            config_file.write(generate_config())
            config_file.flush()
            os.fsync(config_file.fileno())
        os.chmod(temporary_path, 0o600)
        os.replace(temporary_path, path)
    finally:
        if os.path.exists(temporary_path):
            os.unlink(temporary_path)


if __name__ == '__main__':
    write_config()
