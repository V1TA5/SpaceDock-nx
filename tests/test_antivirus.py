"""Tests for fail-closed ClamAV integration."""

import os
import tempfile

import pytest

from SpaceDock import antivirus


def test_scan_raises_when_clamav_unavailable(monkeypatch):
    def unavailable(*args, **kwargs):
        raise OSError('ClamAV unavailable')

    monkeypatch.setattr(antivirus.pyclamd, 'ClamdNetworkSocket', unavailable)
    monkeypatch.setattr(antivirus, 'clam_daemon', None)

    with pytest.raises(antivirus.AntivirusUnavailable):
        antivirus.file_contains_malware('/tmp/does-not-need-to-exist')


def test_quarantine_removes_file_when_no_quarantine_folder(monkeypatch):
    handle, path = tempfile.mkstemp()
    os.close(handle)
    monkeypatch.setattr(antivirus, '_cfg', lambda key: None)

    antivirus.quarantine_malware(path)
    assert not os.path.exists(path)
