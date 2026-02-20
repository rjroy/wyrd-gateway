"""Tests for Replicate background removal generation.

This module tests the ReplicateRemoveBgGenerator class, covering:
- Successful background removal with single file output
- Input validation (missing image, model, output)
- API error handling
- Extension correction to .png
"""

import os
from unittest.mock import MagicMock

import pytest

from art_gen_mcp.exceptions import GenerationError, ValidationError
from art_gen_mcp.generators.replicate_remove_bg import ReplicateRemoveBgGenerator


class TestReplicateRemoveBgGenerator:
    """Test suite for ReplicateRemoveBgGenerator."""

    @pytest.mark.asyncio
    async def test_generate_success(
        self, mock_replicate_client, temp_dir, temp_image_file
    ):
        """Test successful background removal with FileOutput."""
        # PNG magic bytes for output
        png_data = b"\x89PNG\r\n\x1a\n" + b"\x00" * 100
        mock_output = MagicMock()
        mock_output.read = MagicMock(return_value=png_data)

        generator = ReplicateRemoveBgGenerator(mock_replicate_client, temp_dir)
        mock_replicate_client.async_run.return_value = mock_output

        result = await generator.generate(
            image=temp_image_file,
            model="bria/remove-background",
            output_file_name="no-bg.png",
        )

        # Verify API was called
        mock_replicate_client.async_run.assert_called_once()
        call_args = mock_replicate_client.async_run.call_args
        assert call_args[0][0] == "bria/remove-background"
        assert "image" in call_args[1]["input"]

        # Verify result
        assert result.success is True
        assert result.model == "bria/remove-background"
        assert result.prompt == ""
        assert result.input_image == temp_image_file
        assert len(result.saved_files) == 1
        assert result.saved_files[0].endswith(".png")

        # Verify file was created
        assert os.path.exists(result.saved_files[0])

    @pytest.mark.asyncio
    async def test_generate_with_parameters(
        self, mock_replicate_client, temp_dir, temp_image_file
    ):
        """Test that additional parameters are passed through to the API."""
        png_data = b"\x89PNG\r\n\x1a\n" + b"\x00" * 100
        mock_output = MagicMock()
        mock_output.read = MagicMock(return_value=png_data)

        generator = ReplicateRemoveBgGenerator(mock_replicate_client, temp_dir)
        mock_replicate_client.async_run.return_value = mock_output

        result = await generator.generate(
            image=temp_image_file,
            model="bria/remove-background",
            output_file_name="no-bg.png",
            parameters={"preserve_alpha": True},
        )

        call_args = mock_replicate_client.async_run.call_args
        assert call_args[1]["input"]["preserve_alpha"] is True
        assert result.parameters == {"preserve_alpha": True}

    @pytest.mark.asyncio
    async def test_extension_corrected_to_png(
        self, mock_replicate_client, temp_dir, temp_image_file
    ):
        """Test that non-.png extensions are corrected to .png."""
        png_data = b"\x89PNG\r\n\x1a\n" + b"\x00" * 100
        mock_output = MagicMock()
        mock_output.read = MagicMock(return_value=png_data)

        generator = ReplicateRemoveBgGenerator(mock_replicate_client, temp_dir)
        mock_replicate_client.async_run.return_value = mock_output

        result = await generator.generate(
            image=temp_image_file,
            model="bria/remove-background",
            output_file_name="output.jpg",
        )

        assert result.success is True
        assert len(result.saved_files) == 1
        assert result.saved_files[0].endswith(".png")

    @pytest.mark.asyncio
    async def test_validate_missing_image(self, mock_replicate_client, temp_dir):
        """Test validation error when image is missing."""
        generator = ReplicateRemoveBgGenerator(mock_replicate_client, temp_dir)

        with pytest.raises(ValidationError) as exc_info:
            await generator.generate(
                image="",
                model="bria/remove-background",
                output_file_name="output.png",
            )

        assert "image is required" in exc_info.value.message
        assert exc_info.value.context["parameter"] == "image"
        mock_replicate_client.async_run.assert_not_called()

    @pytest.mark.asyncio
    async def test_validate_missing_model(self, mock_replicate_client, temp_dir):
        """Test validation error when model is missing."""
        generator = ReplicateRemoveBgGenerator(mock_replicate_client, temp_dir)

        with pytest.raises(ValidationError) as exc_info:
            await generator.generate(
                image="/some/image.png",
                model="",
                output_file_name="output.png",
            )

        assert "model is required" in exc_info.value.message
        assert exc_info.value.context["parameter"] == "model"
        mock_replicate_client.async_run.assert_not_called()

    @pytest.mark.asyncio
    async def test_validate_missing_output(self, mock_replicate_client, temp_dir):
        """Test validation error when output_file_name is missing."""
        generator = ReplicateRemoveBgGenerator(mock_replicate_client, temp_dir)

        with pytest.raises(ValidationError) as exc_info:
            await generator.generate(
                image="/some/image.png",
                model="bria/remove-background",
                output_file_name="",
            )

        assert "output_file_name is required" in exc_info.value.message
        assert exc_info.value.context["parameter"] == "output_file_name"
        mock_replicate_client.async_run.assert_not_called()

    @pytest.mark.asyncio
    async def test_api_error_handling(
        self, mock_replicate_client, temp_dir, temp_image_file
    ):
        """Test handling of Replicate API errors."""
        generator = ReplicateRemoveBgGenerator(mock_replicate_client, temp_dir)
        mock_replicate_client.async_run.side_effect = RuntimeError("API rate limit exceeded")

        with pytest.raises(GenerationError) as exc_info:
            await generator.generate(
                image=temp_image_file,
                model="bria/remove-background",
                output_file_name="output.png",
            )

        error = exc_info.value
        assert "Replicate API call failed" in error.message
        assert error.context["operation"] == "replicate_api_call"
        assert error.context["model"] == "bria/remove-background"
        assert isinstance(error.cause, RuntimeError)

    @pytest.mark.asyncio
    async def test_collision_avoidance(
        self, mock_replicate_client, temp_dir, temp_image_file
    ):
        """Test that files don't overwrite existing files."""
        png_data = b"\x89PNG\r\n\x1a\n" + b"\x00" * 100
        mock_output = MagicMock()
        mock_output.read = MagicMock(return_value=png_data)

        generator = ReplicateRemoveBgGenerator(mock_replicate_client, temp_dir)
        mock_replicate_client.async_run.return_value = mock_output

        result1 = await generator.generate(
            image=temp_image_file,
            model="bria/remove-background",
            output_file_name="image.png",
        )

        result2 = await generator.generate(
            image=temp_image_file,
            model="bria/remove-background",
            output_file_name="image.png",
        )

        assert result1.saved_files[0] != result2.saved_files[0]
        assert os.path.exists(result1.saved_files[0])
        assert os.path.exists(result2.saved_files[0])
