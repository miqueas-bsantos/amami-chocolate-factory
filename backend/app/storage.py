from __future__ import annotations

from io import BytesIO
import os
from dataclasses import dataclass
from functools import lru_cache
from pathlib import Path
from urllib.parse import urlparse

import boto3
from botocore.exceptions import BotoCoreError, ClientError
from dotenv import load_dotenv
from PIL import Image, ImageOps, UnidentifiedImageError


load_dotenv(Path(__file__).resolve().parents[1] / ".env")


class ProductImageStorageError(RuntimeError):
    pass


@dataclass(frozen=True)
class ProductImageSurfaceProfile:
    key: str
    prefix: str
    width: int
    height: int
    quality_label: str


@dataclass(frozen=True)
class StoredProductImageAsset:
    storage_path: str
    public_url: str
    width: int
    height: int


PRODUCT_IMAGE_SURFACE_PROFILES = (
    ProductImageSurfaceProfile("homepage-card", "homepage-card", 352, 306, "responsive"),
    ProductImageSurfaceProfile("detail-hero", "detail-hero", 960, 960, "detail"),
    ProductImageSurfaceProfile("header-thumb", "header-thumb", 96, 96, "thumbnail"),
    ProductImageSurfaceProfile("cart-summary", "cart-summary", 128, 128, "compact"),
    ProductImageSurfaceProfile("manager-table", "manager-table", 72, 72, "thumbnail"),
)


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

    def object_key(self, file_name: str, prefix: str | None = None) -> str:
        root_prefix = self.key_prefix.strip("/")
        nested_prefix = (prefix or "").strip("/")
        parts = [part for part in (root_prefix, nested_prefix, file_name) if part]
        return "/".join(parts)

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


def _store_locally(payload: bytes, file_name: str, product_uploads_dir: Path, prefix: str = "") -> tuple[str, str]:
    try:
        target_dir = product_uploads_dir / prefix if prefix else product_uploads_dir
        target_dir.mkdir(parents=True, exist_ok=True)
        target_path = target_dir / file_name
        target_path.write_bytes(payload)
    except OSError as exc:
        raise ProductImageStorageError("The uploaded image could not be stored locally.") from exc
    path_suffix = f"/{prefix.strip('/')}/{file_name}" if prefix else f"/{file_name}"
    return str(target_path), f"/uploads/products{path_suffix}"


def _store_in_s3(payload: bytes, file_name: str, content_type: str | None, settings: ProductImageStorageSettings, prefix: str = "") -> tuple[str, str]:
    object_key = settings.object_key(file_name, prefix)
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


def _store_product_asset(
    payload: bytes,
    file_name: str,
    content_type: str | None,
    product_uploads_dir: Path,
    prefix: str = "",
) -> tuple[str, str]:
    settings = get_product_image_storage_settings()
    if settings.s3_enabled:
        return _store_in_s3(payload, file_name, content_type, settings, prefix)
    return _store_locally(payload, file_name, product_uploads_dir, prefix)


def _load_source_image(payload: bytes) -> Image.Image:
    try:
        image = Image.open(BytesIO(payload))
        image = ImageOps.exif_transpose(image)
        image.load()
        return image
    except (UnidentifiedImageError, OSError) as exc:
        raise ProductImageStorageError("The uploaded file is not a valid image.") from exc


def _normalized_output_format(image: Image.Image, content_type: str | None, file_name: str) -> tuple[Image.Image, str, str]:
    has_alpha = image.mode in {"RGBA", "LA"} or (image.mode == "P" and "transparency" in image.info)
    suffix = Path(file_name).suffix.lower()
    prefers_png = has_alpha or content_type == "image/png" or suffix == ".png"
    if prefers_png:
        return image.convert("RGBA"), ".png", "image/png"
    return image.convert("RGB"), ".jpg", "image/jpeg"


def _encode_image(image: Image.Image, content_type: str) -> bytes:
    buffer = BytesIO()
    if content_type == "image/png":
        image.save(buffer, format="PNG", optimize=True)
    else:
        image.save(buffer, format="JPEG", quality=90, optimize=True)
    return buffer.getvalue()


def store_product_image_bundle(
    payload: bytes,
    file_name: str,
    content_type: str | None,
    product_uploads_dir: Path,
) -> dict[str, object]:
    source_image = _load_source_image(payload)
    normalized_image, output_suffix, normalized_content_type = _normalized_output_format(source_image, content_type, file_name)
    stem = Path(file_name).stem or "upload"
    normalized_name = f"{stem}{output_suffix}"
    original_payload = _encode_image(normalized_image, normalized_content_type)
    original_storage_path, original_public_url = _store_product_asset(
        original_payload,
        normalized_name,
        normalized_content_type,
        product_uploads_dir,
        "original",
    )

    variants: list[dict[str, object]] = []
    source_width, source_height = normalized_image.size
    for profile in PRODUCT_IMAGE_SURFACE_PROFILES:
        if source_width < profile.width or source_height < profile.height:
            continue

        variant_image = ImageOps.fit(
            normalized_image.copy(),
            (profile.width, profile.height),
            method=Image.Resampling.LANCZOS,
        )
        variant_name = f"{stem}-{profile.key}{output_suffix}"
        variant_payload = _encode_image(variant_image, normalized_content_type)
        variant_storage_path, variant_public_url = _store_product_asset(
            variant_payload,
            variant_name,
            normalized_content_type,
            product_uploads_dir,
            profile.prefix,
        )
        variants.append(
            {
                "surface_key": profile.key,
                "variant_key": profile.key,
                "storage_path": variant_storage_path,
                "public_url": variant_public_url,
                "width": profile.width,
                "height": profile.height,
                "quality_label": profile.quality_label,
            }
        )

    return {
        "file_name": normalized_name,
        "content_type": normalized_content_type,
        "storage_path": original_storage_path,
        "public_url": original_public_url,
        "width": source_width,
        "height": source_height,
        "variants": variants,
    }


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
    return _store_product_asset(payload, file_name, content_type, product_uploads_dir)