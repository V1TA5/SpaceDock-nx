import os
from pathlib import Path
from shutil import move

import pyclamd

from .config import _cfg, _cfgb, _cfgi, site_logger
from .objects import User
from .email import send_mod_locked
from .notification import send_change_notifications

clam_daemon = None


def file_contains_malware(where: str) -> bool:
    """Return True for malware; reject uploads if scanning is unavailable and fail-open is off."""
    global clam_daemon

    host = _cfg('clamav-host')
    fail_open = _cfgb('clamav-fail-open', True)

    if not host:
        message = 'ClamAV host is not configured; cannot scan %s'
        if fail_open:
            site_logger.warning(message, where)
            return False
        site_logger.error(message, where)
        raise RuntimeError('Antivirus scan unavailable; upload rejected.')

    try:
        if not clam_daemon:
            clam_daemon = pyclamd.ClamdNetworkSocket(
                host=host,
                port=_cfgi('clamav-port', 3310),
            )
        result = clam_daemon.scan_file(where)
        if result:
            site_logger.error('ClamAV says %s contains malware', where)
            return True
    except Exception as exc:
        # Do not keep a stale socket after ClamAV restarts or drops the connection.
        clam_daemon = None
        if fail_open:
            site_logger.error(
                'Failed to connect to ClamAV; development fail-open is enabled for %s',
                where,
                exc_info=True,
            )
            return False
        site_logger.error(
            'Failed to connect to ClamAV; rejecting upload because fail-open is disabled',
            exc_info=True,
        )
        raise RuntimeError('Antivirus scan unavailable; upload rejected.') from exc

    return False


def quarantine_malware(path: str) -> None:
    quarantine_folder = _cfg('clamav-quarantine-folder')
    if quarantine_folder:
        target_dir = Path(quarantine_folder)
        target_dir.mkdir(parents=True, exist_ok=True)
        move(path, target_dir / Path(path).name)
    else:
        os.remove(path)


def punish_malware(user: User) -> None:
    # Lock all of this author's mods.
    for other_mod in user.mods:
        if not other_mod.locked:
            other_mod.locked = True
            other_mod.published = False
            other_mod.locked_by = None
            other_mod.lock_reason = 'Malware detected in upload'
            send_mod_locked(other_mod, user)
            send_change_notifications(other_mod, 'locked', True)
