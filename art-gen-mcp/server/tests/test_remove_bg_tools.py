"""Integration tests for background removal tools.

Tests the three remove-bg tools (remove_background_replicate,
list_remove_bg_models_replicate, get_remove_bg_model_parameters_replicate).
"""

import json
import os
import tempfile
from unittest.mock import AsyncMock, MagicMock, patch

import pytest

from art_gen_mcp.data import REMOVE_BG_MODELS, REMOVE_BG_PARAMETERS
from art_gen_mcp.server import (
    get_remove_bg_model_parameters_replicate,
    list_remove_bg_models_replicate,
    remove_background_replicate,
)


@pytest.fixture
def temp_input_image():
    """Create a temporary input image file for testing."""
    with tempfile.NamedTemporaryFile(mode="wb", suffix=".png", delete=False) as f:
        png_data = (
            b"\x89PNG\r\n\x1a\n\x00\x00\x00\rIHDR\x00\x00\x00\x01\x00\x00\x00\x01"
            b"\x08\x02\x00\x00\x00\x90wS\xde\x00\x00\x00\x0cIDATx\x9cc\x00\x01"
            b"\x00\x00\x05\x00\x01\r\n-\xb4\x00\x00\x00\x00IEND\xaeB`\x82"
        )
        f.write(png_data)
        temp_path = f.name

    yield temp_path

    if os.path.exists(temp_path):
        os.remove(temp_path)


@pytest.fixture
def temp_output_dir():
    """Create a temporary directory for output files."""
    with tempfile.TemporaryDirectory() as tmpdir:
        yield tmpdir


@pytest.fixture
def mock_replicate_remove_bg_generator():
    """Mock the remove-bg generator to avoid real API calls."""
    with patch("art_gen_mcp.server.replicate_remove_bg_generator") as mock_gen:
        yield mock_gen


@pytest.mark.asyncio
async def test_remove_background_basic_success(
    temp_input_image, temp_output_dir, mock_replicate_remove_bg_generator
):
    """Basic background removal with mocked API returns success response."""
    from art_gen_mcp.generators.base import GenerationResult

    output_path = os.path.join(temp_output_dir, "no-bg.png")

    mock_result = GenerationResult(
        success=True,
        model="bria/remove-background",
        prompt="",
        saved_files=[output_path.replace(".png", "_0.png")],
        parameters={},
        input_image=temp_input_image,
    )
    mock_replicate_remove_bg_generator.generate = AsyncMock(return_value=mock_result)

    result = await remove_background_replicate(
        image=temp_input_image,
        model="bria/remove-background",
        output_file_name=output_path,
    )

    response_data = json.loads(result)
    assert response_data["success"] is True
    assert response_data["model"] == "bria/remove-background"
    assert response_data["input_image"] == temp_input_image
    assert len(response_data["saved_files"]) == 1


@pytest.mark.asyncio
async def test_list_remove_bg_models_complete():
    """Model listing returns all catalog models with required fields."""
    result = await list_remove_bg_models_replicate()

    models = json.loads(result)
    assert isinstance(models, list)
    assert len(models) == len(REMOVE_BG_MODELS)

    for model in models:
        assert "model" in model
        assert "description" in model
        assert "cost_per_image" in model
        assert "vendor" in model
        assert isinstance(model["cost_per_image"], (int, float))


@pytest.mark.asyncio
async def test_get_remove_bg_model_parameters_known_model():
    """Parameter discovery returns schema for known model."""
    result = await get_remove_bg_model_parameters_replicate(
        model="bria/remove-background"
    )

    params = json.loads(result)
    assert "model" in params
    assert "parameters" in params
    assert params["model"] == "bria/remove-background"
    assert isinstance(params["parameters"], dict)
    assert "image" in params["parameters"]


@pytest.mark.asyncio
async def test_get_remove_bg_model_parameters_unknown_model():
    """Parameter discovery returns error for unknown model."""
    result = await get_remove_bg_model_parameters_replicate(
        model="unknown/fake-model"
    )

    response = json.loads(result)
    assert "error" in response
    assert "available_models" in response
    assert "Unknown model: unknown/fake-model" in response["error"]
    assert isinstance(response["available_models"], list)


@pytest.mark.asyncio
async def test_missing_input_image_error(temp_output_dir):
    """System returns structured error when input image doesn't exist."""
    from art_gen_mcp.exceptions import FileError

    nonexistent_image = os.path.join(temp_output_dir, "nonexistent.png")
    output_path = os.path.join(temp_output_dir, "output.png")

    with pytest.raises(FileError) as exc_info:
        await remove_background_replicate(
            image=nonexistent_image,
            model="bria/remove-background",
            output_file_name=output_path,
        )

    assert exc_info.value.context.get("path") == nonexistent_image


@pytest.mark.asyncio
async def test_unsupported_image_format(temp_output_dir):
    """System returns error for unsupported image formats."""
    from art_gen_mcp.exceptions import ValidationError

    with tempfile.NamedTemporaryFile(mode="wb", suffix=".bmp", delete=False) as f:
        f.write(b"fake_bmp_data")
        unsupported_image = f.name

    try:
        output_path = os.path.join(temp_output_dir, "output.png")

        with pytest.raises(ValidationError) as exc_info:
            await remove_background_replicate(
                image=unsupported_image,
                model="bria/remove-background",
                output_file_name=output_path,
            )

        error_msg = str(exc_info.value).lower()
        assert "unsupported" in error_msg or "format" in error_msg
    finally:
        if os.path.exists(unsupported_image):
            os.remove(unsupported_image)
