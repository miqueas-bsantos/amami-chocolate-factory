from __future__ import annotations

from pathlib import Path

import pytest

from backend.app import database
from backend.app import main
from backend.app import storage


@pytest.fixture(autouse=True)
def isolated_backend_state(monkeypatch, tmp_path):
    test_database_path = tmp_path / "amami.db"
    test_uploads_dir = tmp_path / "uploads"

    monkeypatch.setattr(database, "DATABASE_PATH", test_database_path)
    monkeypatch.setattr(main, "DATABASE_PATH", test_database_path)
    monkeypatch.setattr(main, "UPLOADS_DIR", test_uploads_dir)

    storage.get_product_image_storage_settings.cache_clear()
    yield
    storage.get_product_image_storage_settings.cache_clear()
