#!/usr/bin/env python3
"""
Generate config.ini from environment variables.
Run at Docker build time with all config values as build args.
"""

import os
import json


def get_env(name, default=''):
    """Get env var or return default."""
    return os.environ.get(name, default)


def to_bool(value):
    """Convert string to Python boolean."""
    return value.lower() in ('true', '1', 'yes')


def generate_config():
    """Generate config.ini content from environment variables."""

    # Determine environment section
    environment = get_env('ENVIRONMENT', 'dev')

    # Site settings
    site_name = get_env('SITE_NAME', 'Spacedock.Info')
    caption = get_env('CAPTION', 'A community modding site for Kerbal Space Program')
    support_mail = get_env('SUPPORT_MAIL', 'support@spacedock.info')
    activation_mail = get_env('ACTIVATION_MAIL', '')
    source_code = get_env('SOURCE_CODE', 'https://github.com/KSP-SpaceDock/SpaceDock')

    # Support channels - parse JSON or use default
    support_channels_raw = get_env('SUPPORT_CHANNELS', '')
    if support_channels_raw:
        try:
            support_channels = json.loads(support_channels_raw)
            support_channels = json.dumps(support_channels)
        except json.JSONDecodeError:
            support_channels = '{"Discord": "https://discord.gg/htPQYqC"}'
    else:
        support_channels = '{"Discord": "https://discord.gg/htPQYqC"}'

    donation_link = get_env('DONATION_LINK', '')
    donation_header_link = 'true' if to_bool(get_env('DONATION_HEADER_LINK', 'false')) else 'false'
    registration = 'true' if to_bool(get_env('REGISTRATION', 'true')) else 'false'

    # Game IDs
    ksp_game_id = get_env('KSP_GAME_ID', '')
    ksp2_game_id = get_env('KSP2_GAME_ID', '')

    # Thumbnails
    thumbnail_size = get_env('THUMBNAIL_SIZE', '320x195')
    thumbnail_quality = get_env('THUMBNAIL_QUALITY', '80')

    # Web server
    protocol = get_env('PROTOCOL', 'http')
    domain = get_env('DOMAIN', 'localhost:5080')
    secret_key = get_env('SECRET_KEY', 'hello world')

    # CDN
    cdn_domain = get_env('CDN_DOMAIN', '')
    cdn_internal = get_env('CDN_INTERNAL', '')
    use_x_accel = get_env('USE_X_ACCEL', 'false')

    # SMTP
    smtp_host = get_env('SMTP_HOST', '')
    smtp_port = get_env('SMTP_PORT', '')
    smtp_user = get_env('SMTP_USER', '')
    smtp_password = get_env('SMTP_PASSWORD', '')
    smtp_tls = 'true' if to_bool(get_env('SMTP_TLS', 'false')) else 'false'
    error_to = get_env('ERROR_TO', '')
    error_from = get_env('ERROR_FROM', '')

    # Database - CONNECTION_STRING passed at runtime, not build time
    connection_string = get_env('CONNECTION_STRING', 'postgresql://postgres:somewhatsecretpassword@db/spacedock')

    # Redis
    redis_connection = get_env('REDIS_CONNECTION', 'redis://redis:6379/0')

    # Storage
    storage = get_env('STORAGE', '/opt/spacedock/storage')

    # Automation
    hook_secret = get_env('HOOK_SECRET', '')
    hook_repository = get_env('HOOK_REPOSITORY', 'KSP-SpaceDock/SpaceDock')
    hook_branch = get_env('HOOK_BRANCH', 'master')
    restart_command = get_env('RESTART_COMMAND', 'systemd-restart.sh')

    # Analytics/Ads
    project_wonderful_id = get_env('PROJECT_WONDERFUL_ID', '')
    google_analytics_id = get_env('GOOGLE_ANALYTICS_ID', '')
    google_analytics_domain = get_env('GOOGLE_ANALYTICS_DOMAIN', '')
    disqus_id = get_env('DISQUS_ID', '')

    # Profiling
    profile_dir = get_env('PROFILE_DIR', '')
    profile_threshold_ms = get_env('PROFILE_THRESHOLD_MS', '')
    requests_per_profile = get_env('REQUESTS_PER_PROFILE', '')

    # ClamAV
    clamav_host = get_env('CLAMAV_HOST', '')
    clamav_port = get_env('CLAMAV_PORT', '')
    clamav_quarantine_folder = get_env('CLAMAV_QUARANTINE_FOLDER', '')

    # Generate config.ini content
    config = f"""[meta]
environment={environment}

[{environment}]
site-name={site_name}
caption={caption}
support-mail={support_mail}
activation-mail={activation_mail}
source-code={source_code}
support-channels={support_channels}
donation-link={donation_link}
donation-header-link={donation_header_link}
registration={registration}
ksp-game-id={ksp_game_id}
ksp2-game-id={ksp2_game_id}
thumbnail_size={thumbnail_size}
thumbnail_quality={thumbnail_quality}
protocol={protocol}
domain={domain}
secret-key={secret_key}
cdn-domain={cdn_domain}
cdn-internal={cdn_internal}
use-x-accel={use_x_accel}
smtp-host={smtp_host}
smtp-port={smtp_port}
smtp-user={smtp_user}
smtp-password={smtp_password}
smtp-tls={smtp_tls}
error-to={error_to}
error-from={error_from}
connection-string={connection_string}
redis-connection={redis_connection}
storage={storage}
hook_secret={hook_secret}
hook_repository={hook_repository}
hook_branch={hook_branch}
restart_command={restart_command}
project_wonderful_id={project_wonderful_id}
google_analytics_id={google_analytics_id}
google_analytics_domain={google_analytics_domain}
disqus_id={disqus_id}
profile-dir={profile_dir}
profile-threshold-ms={profile_threshold_ms}
requests-per-profile={requests_per_profile}
clamav-host={clamav_host}
clamav-port={clamav_port}
clamav-quarantine-folder={clamav_quarantine_folder}
"""

    return config


if __name__ == '__main__':
    config_content = generate_config()
    print(config_content)

    # Write to config.ini
    with open('config.ini', 'w') as f:
        f.write(config_content)

    print(f"Config written to config.ini (environment: {get_env('ENVIRONMENT', 'dev')})")
