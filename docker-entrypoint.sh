#!/bin/sh
set -eu

cd /opt/spacedock

# Runtime config is generated from the container environment on every start.
# Backend and Celery can start together against the same source bind mount, so
# copy example INI files atomically and only when a local copy is absent.
copy_if_missing() {
    source_file=$1
    target_file=$2

    if [ ! -f "$source_file" ]; then
        echo "Required template not found: $source_file" >&2
        exit 1
    fi

    if [ ! -f "$target_file" ]; then
        temporary_file="${target_file}.$$"
        cp "$source_file" "$temporary_file"
        mv -f "$temporary_file" "$target_file"
    fi
}

copy_if_missing logging.ini.example logging.ini
copy_if_missing alembic.ini.example alembic.ini

python3 /opt/spacedock/generate_config.py >/dev/null
exec "$@"
