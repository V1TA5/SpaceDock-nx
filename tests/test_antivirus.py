"""Tests for SpaceDock/antivirus.py."""
import pytest

from SpaceDock import antivirus


def test_file_contains_malware_missing_daemon_fail_open(monkeypatch):
    """Development can proceed when ClamAV is not configured."""
    monkeypatch.setattr(antivirus, 'clam_daemon', None)
    monkeypatch.setattr(antivirus, '_cfg', lambda key: '' if key == 'clamav-host' else None)
    monkeypatch.setattr(antivirus, '_cfgb', lambda key, default=False: True)

    assert antivirus.file_contains_malware('/tmp/test_file.txt') is False


def test_file_contains_malware_missing_daemon_fail_closed(monkeypatch):
    """Production rejects uploads when no ClamAV host is configured."""
    monkeypatch.setattr(antivirus, 'clam_daemon', None)
    monkeypatch.setattr(antivirus, '_cfg', lambda key: '' if key == 'clamav-host' else None)
    monkeypatch.setattr(antivirus, '_cfgb', lambda key, default=False: False)

    with pytest.raises(RuntimeError, match='Antivirus scan unavailable'):
        antivirus.file_contains_malware('/tmp/test_file.txt')


def test_file_contains_malware_daemon_failure_fail_closed(monkeypatch):
    """Production rejects uploads when the configured ClamAV daemon is down."""
    class BrokenDaemon:
        def scan_file(self, _path):
            raise OSError('ClamAV is down')

    monkeypatch.setattr(antivirus, 'clam_daemon', BrokenDaemon())
    monkeypatch.setattr(antivirus, '_cfg', lambda key: 'clamav' if key == 'clamav-host' else None)
    monkeypatch.setattr(antivirus, '_cfgb', lambda key, default=False: False)

    with pytest.raises(RuntimeError, match='Antivirus scan unavailable'):
        antivirus.file_contains_malware('/tmp/test_file.txt')


def test_quarantine_uses_configured_folder(monkeypatch, tmp_path):
    source = tmp_path / 'upload.bin'
    source.write_bytes(b'test')
    quarantine = tmp_path / 'quarantine'
    monkeypatch.setattr(
        antivirus,
        '_cfg',
        lambda key: str(quarantine) if key == 'clamav-quarantine-folder' else None,
    )

    antivirus.quarantine_malware(str(source))

    assert not source.exists()
    assert (quarantine / 'upload.bin').read_bytes() == b'test'


def test_stale_daemon_is_cleared_after_connection_failure(monkeypatch):
    """A dead ClamAV socket must not poison later scan attempts."""
    class BrokenDaemon:
        def scan_file(self, _path):
            raise OSError('ClamAV disconnected')

    monkeypatch.setattr(antivirus, 'clam_daemon', BrokenDaemon())
    monkeypatch.setattr(antivirus, '_cfg', lambda key: 'clamav' if key == 'clamav-host' else None)
    monkeypatch.setattr(antivirus, '_cfgb', lambda key, default=False: False)

    with pytest.raises(RuntimeError, match='Antivirus scan unavailable'):
        antivirus.file_contains_malware('/tmp/test_file.txt')

    assert antivirus.clam_daemon is None
