from __future__ import annotations

import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlparse

import boto3
from botocore.exceptions import BotoCoreError, ClientError
from dotenv import load_dotenv


load_dotenv(Path(__file__).resolve().parents[1] / ".env")


class ProductImageStorageError(RuntimeError):
    pass


@dataclass(frozen=True)
class ProductImageStorageSettings:
    bucket_name: str | None
    region: str | None
    endpoint_url: str | None
    public_base_url: str | None
    key_prefix: str
    object_acl: str | None

    @property
    def s3_enabled(self) -> bool:
        return bool(self.bucket_name)

    def object_key(self, file_name: str) -> str:
        prefix = self.key_prefix.strip("/")
        return f"{prefix}/{file_name}" if prefix else file_name

    def public_url_for(self, object_key: str) -> str:
        if self.public_base_url:
            return f"{self.public_base_url.rstrip('/')}/{object_key}"
        if self.region and self.region != "us-east-1":
            return f"https://{self.bucket_name}.s3.{self.region}.amazonaws.com/{object_key}"
        return f"https://{self.bucket_name}.s3.amazonaws.com/{object_key}"


def load_product_image_storage_settings() -> ProductImageStorageSettings:
    bucket_name = os.getenv("AWS_S3_BUCKET_NAME", "").strip() or None
    public_base_url = os.getenv("AWS_S3_PUBLIC_BASE_URL", "").strip() or None
    region = os.getenv("AWS_S3_REGION", "").strip() or None
    endpoint_url = os.getenv("AWS_S3_ENDPOINT_URL", "").strip() or None
    key_prefix = os.getenv("AWS_S3_KEY_PREFIX", "products").strip() or "products"
    object_acl = os.getenv("AWS_S3_OBJECT_ACL", "").strip() or None
    return ProductImageStorageSettings(
        bucket_name=bucket_name,
        region=region,
        endpoint_url=endpoint_url,
        public_base_url=public_base_url,
        key_prefix=key_prefix,
        object_acl=object_acl,
    )


@lru_cache(maxsize=1)
def get_product_image_storage_settings() -> ProductImageStorageSettings:
    return load_product_image_storage_settings()


def _store_locally(payload: bytes, file_name: str, product_uploads_dir: Path) -> tuple[str, str]:
    try:
        target_path = product_uploads_dir / file_name
        target_path.write_bytes(payload)
    except OSError as exc:
        raise ProductImageStorageError("The uploaded image could not be stored locally.") from exc
    return str(target_path), f"/uploads/products/{file_name}"


def _store_in_s3(payload: bytes, file_name: str, content_type: str | None, settings: ProductImageStorageSettings) -> tuple[str, str]:
    object_key = settings.object_key(file_name)
    put_kwargs = {"Body": payload}
    if content_type:
        put_kwargs["ContentType"] = content_type
    if settings.object_acl:
        put_kwargs["ACL"] = settings.object_acl

    resource_kwargs = {}
    if settings.region:
        resource_kwargs["region_name"] = settings.region
    if settings.endpoint_url:
        resource_kwargs["endpoint_url"] = settings.endpoint_url

    try:
        boto3.resource("s3", **resource_kwargs).Bucket(settings.bucket_name).put_object(Key=object_key, **put_kwargs)
    except (BotoCoreError, ClientError) as exc:
        raise ProductImageStorageError("The uploaded image could not be stored in S3.") from exc

    return f"s3://{settings.bucket_name}/{object_key}", settings.public_url_for(object_key)


def delete_product_image_asset(storage_path: str) -> None:
    if not storage_path:
        return

    if storage_path.startswith("s3://"):
        parsed = urlparse(storage_path)
        bucket_name = parsed.netloc
        object_key = parsed.path.lstrip("/")
        settings = get_product_image_storage_settings()
        resource_kwargs = {}
        if settings.region:
            resource_kwargs["region_name"] = settings.region
        if settings.endpoint_url:
            resource_kwargs["endpoint_url"] = settings.endpoint_url
        try:
            boto3.resource("s3", **resource_kwargs).Object(bucket_name, object_key).delete()
        except (BotoCoreError, ClientError) as exc:
            raise ProductImageStorageError("The stored image could not be deleted from S3.") from exc
        return

    try:
        Path(storage_path).unlink(missing_ok=True)
    except OSError as exc:
        raise ProductImageStorageError("The stored image could not be deleted locally.") from exc


def store_product_image(
    payload: bytes,
    file_name: str,
    content_type: str | None,
    product_uploads_dir: Path,
) -> tuple[str, str]:
    settings = get_product_image_storage_settings()
    if settings.s3_enabled:
        return _store_in_s3(payload, file_name, content_type, settings)
    return _store_locally(payload, file_name, product_uploads_dir)