"""ClamAV integration. Uploads fail closed when scanning is unavailable."""

import os
from pathlib import Path
from shutil import move
from typing import Optional

import pyclamd

from .config import _cfg, _cfgi, site_logger
from .objects import User
from .email import send_mod_locked
from .notification import send_change_notifications


class AntivirusUnavailable(RuntimeError):
    """Raised when ClamAV cannot complete a file scan."""


clam_daemon: Optional[pyclamd.ClamdNetworkSocket] = None


def file_contains_malware(where: str) -> bool:
    """Return True for infected files; raise if a scan cannot be completed."""
    global clam_daemon
    try:
        if clam_daemon is None:
            clam_daemon = pyclamd.ClamdNetworkSocket(
                host=_cfg('clamav-host'),
                port=_cfgi('clamav-port', 3310),
            )
        result = clam_daemon.scan_file(where)
        if result:
            site_logger.error('ClamAV detected malware in %s', where)
            return True
        return False
    except Exception as exc:
        clam_daemon = None
        site_logger.exception('ClamAV scan failed for %s', where)
        raise AntivirusUnavailable('ClamAV scan could not be completed') from exc


def quarantine_malware(path: str) -> None:
    """Move infected data out of public storage; delete it if quarantine fails."""
    quarantine_folder = _cfg('clamav-quarantine-folder')
    if quarantine_folder:
        destination_dir = Path(quarantine_folder)
        try:
            destination_dir.mkdir(parents=True, exist_ok=True)
            move(path, destination_dir / Path(path).name)
            return
        except Exception:
            site_logger.exception('Unable to quarantine infected file: %s', path)
    try:
        os.remove(path)
    except FileNotFoundError:
        pass


def punish_malware(user: User) -> None:
    """Lock all mods belonging to a confirmed malware uploader."""
    for other_mod in user.mods:
        if not other_mod.locked:
            other_mod.locked = True
            other_mod.published = False
            other_mod.locked_by = None
            other_mod.lock_reason = 'Malware detected in upload'
            send_mod_locked(other_mod, user)
            send_change_notifications(other_mod, 'locked', True)
