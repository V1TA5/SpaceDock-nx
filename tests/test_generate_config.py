"""Tests for runtime config generation."""

from configparser import ConfigParser

from generate_config import generate_config, write_config


def test_percent_values_round_trip_through_configparser(monkeypatch):
    monkeypatch.setenv("SECRET_KEY", "dev%secret%value")
    monkeypatch.setenv("CONNECTION_STRING", "postgresql://user:p%40ss@db:5432/spacedock")

    parser = ConfigParser()
    parser.read_string(generate_config())

    assert parser.get("dev", "secret-key") == "dev%secret%value"
    assert parser.get("dev", "connection-string") == "postgresql://user:p%40ss@db:5432/spacedock"


def test_newlines_in_values_cannot_inject_ini_options(monkeypatch):
    monkeypatch.setenv("SITE_NAME", "SpaceDock\nsecret-key=overwritten")

    parser = ConfigParser()
    parser.read_string(generate_config())

    assert parser.get("dev", "site-name") == "SpaceDock secret-key=overwritten"
    assert parser.get("dev", "secret-key") == "development-only-secret"


def test_config_file_is_written_atomically_with_private_permissions(tmp_path, monkeypatch):
    monkeypatch.chdir(tmp_path)
    monkeypatch.setenv("SECRET_KEY", "dev-secret")

    write_config()

    config_path = tmp_path / "config.ini"
    assert config_path.exists()
    assert config_path.stat().st_mode & 0o777 == 0o600
    assert not list(tmp_path.glob(".config.ini.*.tmp"))
    parser = ConfigParser()
    parser.read(config_path)
    assert parser.get("dev", "secret-key") == "dev-secret"
